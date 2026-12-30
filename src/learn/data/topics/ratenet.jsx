import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CellInputsFigure, CircuitFigure, DecisionFigure, HallFigure, LineAttractorFigure, OscLoopFigure, RateLoopFigure, StateFigure } from '../../components/lesson-labs/ratenet-reading-flow/RntDrawings.jsx';
import { BalanceFigure, CurveFigure, ExperimentFigure, JacobianFigure, LandscapeFigure, OscResultFigure, ParadoxFigure, ParResultFigure, PlaneFigure, PopRateFigure, RingFigure, RingResultFigure, SelfConsFigure, StepResultFigure, SyncFigure } from '../../components/lesson-labs/ratenet-reading-flow/RntFigures.jsx';
import { EyeHoldFigure, FlyRigFigure, NoisyCellFigure, TissueFigure } from '../../components/lesson-labs/ratenet-reading-flow/RntRealDrawings.jsx';
import { PhaseLab, RingLab, StepLab } from '../../components/lesson-labs/ratenet-reading-flow/RntLabs.jsx';
import { Table } from '../../components/lesson-labs/ratenet-reading-flow/RntShared.jsx';
import { ratenet } from '../ratenet-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ratenet/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), odes = topic('ordinary-differential-equations-linear-systems'), dynamics = topic('dynamical-systems-theory-chaos'), workflows = topic('brian2-nengo-neural-simulation-workflows'), popdyn = topic('neural-population-dynamics-latent-state-models'), oscillations = topic('neural-oscillations-attention-in-the-brain'), snn = topic('spiking-neural-networks-snns'), hopfield = topic('modern-hopfield-networks'), hebb = topic('hebbian-learning-synaptic-plasticity'), opto = topic('optogenetics-chemogenetics-and-cell-type-specific-perturbation'), coding = topic('neural-population-coding-tuning-curves'), intervals = topic('hypothesis-testing-confidence-intervals');

/* Every computed number is read from ratenet-results.js and rounded once, here. */
const minus = s => String(s).replace(/-/g, '−');
const f = (v, d = 1) => minus(Number(v).toFixed(d));
const sg = (v, d = 2) => (v > 0 ? '+' : '') + f(v, d);
const pct = (v, d = 1) => f(100 * v, d);
const P = ratenet.par, rows = P.rows, L = ratenet.lines, O = ratenet.osc, S5 = ratenet.step['5.0'], S25 = ratenet.step['2.5'];
const RG = ratenet.ring, H = ratenet.half, B = ratenet.bal, cpu = ratenet.cpu;
const passed = k => (L[k] ? 'passed' : 'failed');
const row = (a, b, c) => rows.find(r => r.dV_EE === a && r.dV_IE === b && r.mu_ext_E === c);
const falls = rows.filter(r => r.dR_I < 0), rises = rows.filter(r => r.dR_I > 0);
const misses = arm => rows.filter(r => Math.sign(r[arm]) !== Math.sign(r.dR_I));
const ownMiss = misses('own'), outMiss = misses('outside');
const lowestFallG = Math.min(...falls.map(r => r.gamma_E)), highestRiseG = Math.max(...rises.map(r => r.gamma_E));
const fallAtLow = falls.find(r => r.gamma_E === lowestFallG), riseAtHigh = rises.find(r => r.gamma_E === highestRiseG);
const sureFallG = Math.min(...rows.filter(r => r.gamma_E > highestRiseG).map(r => r.gamma_E));
const span = (vals, d = 2) => `${f(Math.min(...vals), d)} to ${f(Math.max(...vals), d)}`;
const where = r => <>ΔV<sub>EE</sub> {f(r.dV_EE, 2)}, ΔV<sub>IE</sub> {f(r.dV_IE, 1)}, μ<sub>ext,E</sub> {f(r.mu_ext_E, 0)} mV</>;
const O45 = O['0.45'], O35 = O['0.35'], first45 = O45.rows.find(r => r.tau === O45.model_first);
const ringCell = (u, n) => RG.cells.find(c => c.unevenness === u && c.noise === n);
const halfCells = H.cells.filter(c => c.dt === 0.1).flatMap(c => [1 - c.sim_E / c.formula_E, 1 - c.sim_I / c.formula_I]);
const halfMoved = Math.max(...H.rows.flatMap(r => r.moved));
const bal = B.filter(b => b.tau_syn_I === 1);
const cpuMin = cpu.total / 60;
const D = ratenet.demos;
const tI = D.transient_I.map((_, i) => 800 + 5 * i + 2.5);
const meanI = (lo, hi) => { const v = D.transient_I.filter((_, i) => tI[i] >= lo && tI[i] < hi); return v.reduce((s, x) => s + x, 0) / v.length; };
const trBefore = meanI(800, 1000), trFirst = meanI(1000, 1025), trAfter = meanI(1200, 1600);
const AF = ratenet.after, delayAt = d => AF.delay.find(q => q.delay_ms === d);
const pushAt = (a, b, c) => AF.push.find(q => q.dV_EE === a && q.dV_IE === b && q.mu_ext_E === c);
const pushMiss = ownMiss.map(r => ({ r, q: pushAt(r.dV_EE, r.dV_IE, r.mu_ext_E) }));
const reversed = pushMiss.filter(({ r, q }) => Math.sign(q.linear_dRI_per_mV) === Math.sign(r.dR_I));
const earlier = pushMiss.filter(({ r, q }) => Math.sign(q.linear_dRI_per_mV) !== Math.sign(r.dR_I));
const netE64 = bal[2].ext_E + bal[2].exc_onto_E - bal[2].inh_onto_E;

const parRows = rows.map(r => [`${f(r.dV_EE, 2)} / ${f(r.dV_IE, 1)} / ${f(r.mu_ext_E, 0)}`, `${sg(r.dR_I)} [${sg(r.ci[0])}, ${sg(r.ci[1])}]`, sg(r.own), sg(r.outside), sg(r.weights_only), sg(r.hand), sg(r.carried), f(r.gamma_E, 2)]);
const armRows = [
  ['rate model, network’s own noise', `${P.sign_right.own} of 16`, f(P.rms.own, 3)],
  ['rate model, outside noise only', `${P.sign_right.outside} of 16`, f(P.rms.outside, 3)],
  ['the carried number', `${P.sign_right.carried} of 16`, f(P.rms.carried, 3)],
  ['no change (ΔR_I = 0)', 'no sign', f(P.rms['no change'], 3)],
  ['the weights-only rule', `${P.sign_right.weights_only} of 16 (by construction: never a rise)`, f(P.rms.weights_only, 3)],
  ['the hand rule', `${P.sign_right.hand} of 16 (by construction: never a fall)`, f(P.rms.hand, 3)],
];

const lessonDefinition = {
  title: 'Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors',
  readTime: '~70 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="rnt-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Hodgkin-Huxley & Leaky Integrate-and-Fire Models (the integrator and its rate against current), Spike Trains, Local Field Potentials & Neural Population Activity (the population rate), Ordinary Differential Equations & Linear Systems and Dynamical Systems Theory & Chaos (fixed points, the Jacobian, eigenvalues, nullclines, limit cycles).">Learn how a population of spiking cells becomes one firing rate, when that replacement holds and where it fails; how two such rates, excitatory and inhibitory, settle, ring, oscillate or run away, read from nullclines, fixed points and the Jacobian; why pushing inhibitory cells harder can lower their rate; why balanced inputs are large, not weak; and how a recurrent network holds a value after its input is gone, and how it drifts.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6 and 11; sections 7 to 10 add balance, attractors, advice and limits.</Prose>

<Prose>A patch of cortex holds <strong>excitatory</strong> cells that excite each other and <strong>inhibitory</strong> cells that excite no one and are themselves driven by the excitatory cells. Recording inside cells of cat primary visual cortex, Ozeki and colleagues found that during surround suppression “the inhibition that cells receive is reduced, not increased” <Src id="ozeki">Ozeki et al. 2009</Src>: the cells were quieter, and yet inhibition fell. Their explanation is a network in which “excitatory recurrence alone is strong enough to destabilize visual responses” and “feedback inhibition maintains stability” <Src id="ozeki">Ozeki et al. 2009</Src>. Twelve years earlier, Tsodyks and colleagues had found in a rate model that inhibiting the inhibitory cells from outside can make them fire <em>more</em>, and that this paradox needs the same thing: recurrent excitation strong enough to make the excitatory cells unstable without feedback inhibition <Src id="tsodyks">Tsodyks et al. 1997</Src>.</Prose>

<Prose>So here is the engineer’s question. A light will add a steady depolarisation to the inhibitory cells of a small network, and to them only. Will their rate go up, as one expects, or down? Will the network settle, ring, oscillate or run away? A network of a thousand spiking cells answers each question only when it is run; it cannot be read. <strong>Can two equations, one rate for each population, tell before the experiment, and where do they mislead about the spiking cells they stand for?</strong></Prose>

<TissueFigure />

<Prose>Here is that patch, cut at right angles to the brain’s surface. The amber cells in layer II/III are pyramidal cells, the excitatory ones: each sends its apical dendrite up to the pia and its axon down. The amber arrow from the left cell’s axon to a dendrite of the middle cell is one excitatory cell exciting another. The amber arrows running down end on the two blue basket cells, the inhibitory ones: excitation drives inhibition. The basket cells’ axons curl round the pyramidal cell bodies, which is where they inhibit, and the blunt blue line between the two basket cells is inhibition of inhibitory cells. The glass pipette entering the middle cell is how Ozeki and colleagues recorded, from inside single cells. The fibre above the basket cells is the light of the question: it acts only on cells made to carry a light-sensitive channel, here the basket cells, so the extra drive reaches the inhibitory cells and no others. Four kinds of connection, E onto E, E onto I, I onto E and I onto I: section 3 turns each into one number.</Prose>

<Prose><strong>Nothing on this page is a claim about a patient, a treatment or the safety of any device.</strong> The light is a steady added current in a model. Every number carries one of three marks: <strong>[source: author year]</strong> read in a document, named and linked to the technical references at the end, with its conditions; <strong>[choice]</strong> picked by us; <strong>[ours]</strong> our own arithmetic or simulation. The “network” is a simulated one of ours, never tissue.</Prose>

<Prose><strong>In brief.</strong> We gave the inhibitory cells of our spiking network 1 mV more drive at 16 settings never used for development. Their steady rate fell at {falls.length} and rose at {rises.length}; every change was settled by its 95% interval [ours]. The rate model with the network’s own noise had the sign right at {P.sign_right.own} of 16, the rate model with outside noise only at {P.sign_right.outside}; the outside-noise model was also closer in size ({f(P.rms.outside, 2)} against {f(P.rms.own, 2)} Hz root mean square) [ours]. <strong>The simple rules, named plainly:</strong> the hand rule, “push I and I rises”, was wrong at every fall; the weights-only rule, rates from the wiring alone, said “falls” everywhere and was wrong at every rise, with sizes up to {f(Math.abs(Math.min(...rows.map(r => r.weights_only))), 1)} Hz; “no change at all” was off by {f(P.rms['no change'], 2)} Hz, nearly as close as carrying a number measured on a similar network ({f(P.rms.carried, 2)}). The flip comes where the excitatory cells alone would run away, but in the spiking network it came a little earlier than the rate model puts it; at one setting near the flip a 1 mV push was also too large for the model’s own first-order sign (seen after the final runs). The rate model’s steady rates themselves were not good: with the network’s own noise the inhibitory rate was {pct(P.median_rel_err_own[1])} % off (median), and the outside-noise model’s excitatory rate {pct(P.median_rel_err_outside[0])} % off; line L3 {passed('L3')}. A rate model told us correctly <em>whether</em> a slower inhibitory synapse would make the network oscillate (both at {f(O45.model_first, 0)} ms), not <em>how fast</em>: {f(first45.linear_hz, 1)} Hz from the model against about {f(first45.peak[0], 0)} Hz in the network. With noisy cells the population follows a change of input within about {f(S5.up.tau_fit, 1)} ms, so a rate equation with the membrane’s 20 ms is worse than one with no lag at all. Balanced inputs are large: with 64 times the inputs per cell, each weaker, about {f(bal[2].ext_E + bal[2].exc_onto_E, 0)} mV of excitation met {f(bal[2].inh_onto_E, 0)} mV of inhibition. A ring of 32 rate units held an angle in the dark to within {f(ringCell(0, 0.05).median_abs_drift_10s, 2)}° (median over 20) when its units were even; uneven units let it slide.</Prose>

<HallFigure />

<Prose>One picture to carry along, a <strong>school dining hall at lunch</strong> [every number in it is a choice]. Follow the drawing from the left. The children, outlined in amber, are talking; an arrow from one head to another means that when it is loud a child talks louder to be heard: loud talk spreads, the pyramidal cells exciting each other. The two adults outlined in blue on the right are the supervisors, the basket cells. The amber arrow marked “noise” runs to the upper one: the louder the hall, the more often they hush a table, inhibition driven by excitation. The blunt blue line marked “hush” runs back from the lower one: a hushed table goes quiet for a while. The two supervisors also get in each other’s way (the short blunt line between them). Count loud words per minute and hushes per minute: those are R<sub>E</sub> and R<sub>I</sub>. The cup of coffee beside each supervisor is the light: extra drive to the inhibitory side only.</Prose>

<Prose>With coffee they hush more, the hall gets quieter, and so there is less to hush. If the children would calm down by themselves without supervisors, the quieter hall still needs more hushes than before. But if loud talk would whip itself into a roar without supervisors, the supervisors are holding back a runaway; with coffee the hall settles so much quieter that they end up hushing <em>less</em> than before. The coffee’s effect on the supervisors’ own count depends on the children, not on the coffee. Late supervisors give waves of noise; too few give a roar; a big hall where everyone is pushed hard both ways is set by the balance between them. Where the hall stops: children choose, cells add currents; and the hall remembers nothing, so section 8 leaves it.</Prose>

<H2>{"1. From spikes to a population rate"}</H2>

<Prose>To reason about a network we need something smaller than a thousand voltages. Start with cells that are not connected at all, each the leaky integrate-and-fire cell of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> (threshold θ 20 mV above rest, reset 10 mV, refractory period 2 ms, τ<sub>m</sub> 20 ms for excitatory cells [choice]), each given the same input mean plus its own noise.</Prose>

<NoisyCellFigure />

<Prose>One such cell, drawn as the circuit of that lesson with its input made noisy. On the left the input current, the amber source (labelled under the circuit), its mean μ plus noise, charges the membrane capacitor C<sub>m</sub>; the leak beside it lets the charge run out, with τ<sub>m</sub> = 20 ms. The triangle on the right watches V: when V reaches θ it counts a spike and the reset switch closes, setting V to 10 mV and holding it there for 2 ms. Below, one trace of that cell drawn by the page’s own small simulation [ours]: the mean input, 18 mV, is below θ, yet the noise carries V across θ now and then, and each crossing (an amber tick) is a spike followed by a reset. Twelve such cells, unconnected and each with its own noise, give the raster below.</Prose>

<PopRateFigure />

<Prose>Read the drawing from the top. Each row is one cell; each tick one spike. The dashed line marks the moment the input mean steps up. The time axis is cut into 10 ms bins; under the raster stands each bin’s count over all twelve cells, and under that the <strong>population rate</strong>: count ÷ (cells × bin width), in hertz. The highlighted bin shows one such division. This is the third rate of <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a>: all cells at one moment, not one cell over time. It is a count over cells, not a forecast of any one cell’s spike times. A rate model approximates the population, never the spikes of a single neuron.</Prose>

<Prose>How fast do these cells fire for a given steady input? Without noise the integrator lesson gave the answer, a formula: nothing until the input mean reaches θ, then a rate that rises steeply. Noise changes that, as the trace above showed: a cell whose mean voltage sits below threshold still crosses it now and then.</Prose>

<CurveFigure />

<Prose>The dashed white curve is the noise-free rate of the integrator lesson, zero up to θ (the dashed red line). The two amber curves add input noise σ<sub>in</sub> of 2 and 4 mV: the cell fires below θ, and the sharp corner becomes a smooth bend. This is the <strong>rate curve of a noisy integrator</strong>, R<sub>∞</sub>(μ, σ<sub>in</sub>), the steady rate for input mean μ and white noise σ<sub>in</sub> (in the convention τ<sub>m</sub> dV/dt = −V + μ + σ<sub>in</sub>√τ<sub>m</sub> ξ, with ξ white noise). It is the standard first-passage result, with the limits a and b the reset and the threshold measured in units of the noise:</Prose>

<Equation>{"\\frac{1}{R_\\infty} = t_{ref} + \\tau_m\\sqrt{\\pi}\\int_{a}^{b} e^{u^2}\\,\\bigl(1+\\operatorname{erf} u\\bigr)\\,du"}</Equation>

<Equation>{"a = \\frac{V_{reset}-\\mu}{\\sigma_{in}},\\qquad b = \\frac{\\theta-\\mu}{\\sigma_{in}}"}</Equation>

<Prose>The hollow dots are simulated unconnected cells at σ<sub>in</sub> 4 mV, our program with a time step of 0.1 ms. They sit {pct(Math.min(...halfCells), 1)} to {pct(Math.max(...halfCells), 1)} % below the formula across excitatory and inhibitory cells, most at the lowest rates; halving the step brings them closer [ours]. A step-based simulation finds a threshold crossing late, a little; section 6 keeps that in mind.</Prose>

<H2>{"2. The rate equation, and how fast a population follows"}</H2>

<Prose>The curve gives the steady answer. When the input changes, how fast does the rate follow? The simplest dynamic description is a chain of two parts.</Prose>

<RateLoopFigure />

<Prose>On the left the input mean μ(t) enters the rate curve, which gives the rate the population is pulled towards, its target. The second box, a leak with time constant τ, makes the rate R(t) follow that target with a lag, as sketched below: the target jumps, R rises within about τ. In symbols, the <strong>rate equation</strong>:</Prose>

<Equation>{"\\tau\\,\\frac{dR}{dt} = -R + R_\\infty\\bigl(\\mu(t)\\bigr)"}</Equation>

<Prose>What is τ? A tempting answer is the membrane’s τ<sub>m</sub>, 20 ms: Gerstner and colleagues’ textbook writes the simplest rate model with the membrane time constant and itself points out that such a model responds slowly to a step <Src id="gerstner">Gerstner et al. 2014, section 15.3</Src>. Before trusting either, look at what the cells do.</Prose>

<SyncFigure />

<Prose>The same twenty cells receive the same step at two noise levels. At 4 mV (top) the cells were already firing at scattered times, and the population rate below (1,000 cells, 2 ms bins) steps up within a few milliseconds: the cells are out of step, <strong>asynchronous</strong>. At 1.5 mV (bottom) they were silent before the step, so they all start charging from the same place at the same moment: their first spikes come close together. The population rate climbs, overshoots to {f(Math.max(...D['poprate_1.5']), 0)} Hz in one bin and only then settles near {f(D['poprate_1.5'].slice(-40).reduce((a, v) => a + v, 0) / 40, 0)} Hz [ours]. That shared start is a first trace of <strong>synchrony</strong>, cells firing in step; with less noise or identical cells it becomes repeated volleys. A first-order rate equation rises without overshoot and has no volleys at all: the first place the replacement fails.</Prose>

<StepResultFigure />

<Prose>Now the asynchronous case, measured: 3,000 unconnected cells, five runs averaged, the input mean stepped from 16 to 20 mV at noise 5 mV [ours]. Over the first 100 ms after the step, a rate equation with no lag misses by {f(S5.up.rms_no_lag, 2)} Hz root mean square, the one with τ = τ<sub>m</sub> by {f(S5.up.rms_tau_m, 2)}, and the best τ on this step is {f(S5.up.tau_fit, 1)} ms ({f(S5.up.rms_fit, 2)} Hz). Fitted on the up-step and scored on the step back down, that τ misses by {f(S5.down.rms_with_up_tau, 2)} Hz, against {f(S5.down.rms_no_lag, 2)} for no lag and {f(S5.down.rms_tau_m, 2)} for τ<sub>m</sub>. At 2.5 mV the best τ was {f(S25.up.tau_fit, 1)} ms. Line L5, fixed beforehand (at 5 mV, no lag beats τ<sub>m</sub> both ways and the fitted τ is under 10 ms), {passed('L5')}. So: <strong>with noisy cells the population answers in a few milliseconds, and the membrane’s 20 ms is the wrong lag</strong>. That is the second failure, fast transients, of the form that uses τ<sub>m</sub>.</Prose>

<Prose>In a network the input does not arrive as a clean step: it comes through synapses whose currents decay over a few milliseconds. So in the rest of the page the rate equations use the synaptic decay times as their lags, τ<sub>E</sub> = τ<sub>syn,E</sub> (3 ms) and τ<sub>I</sub> = τ<sub>syn,I</sub> (6 ms) [choice; an assumption tested in section 5]. The third failure needs no experiment: a rate is a mean over cells. A hundred cells at 2 Hz give two spikes per 10 ms bin on average, mostly a count of 0, 1 or 2; at low rates and with few cells there is a count, not a rate.</Prose>

<Prose>Try it: choose the noise and the lag, and watch the miss over the first 100 ms.</Prose>

<StepLab />

<Prose>At either noise level, the miss is smallest for a lag of a few milliseconds and grows steadily towards 20 ms and beyond.</Prose>

<H2>{"3. Two populations wired together"}</H2>

<Prose>Now connect cells: 800 excitatory and 200 inhibitory, the proportions of the network in <a href={workflows}>Brian2, Nengo &amp; Neural Simulation Workflows</a> at a quarter of its size [choice].</Prose>

<CircuitFigure />

<Prose>This is the opening’s slab of cortex with every cell of a kind gathered into one pool: the model’s picture, not the tissue’s. The amber disc stands for all the excitatory cells, the blue disc for all the inhibitory ones, and each of the slab’s four kinds of connection becomes one arrow: E back onto E, E onto I, a blunt line from I onto E and a blunt loop from I onto I. Each arrow is made of many synapses: every cell receives <strong>k<sub>E</sub> = 80</strong> inputs from excitatory cells and <strong>k<sub>I</sub> = 20</strong> from inhibitory cells, drawn at random [choice], and a spike of a cell in population b moves the voltage of a cell in population a by a jump <strong>ΔV<sub>ab</sub></strong> (mV), arriving 1.5 ms late. The subscripts read target first: ΔV<sub>EI</sub> is the jump an inhibitory spike causes in an excitatory cell. Outside drives μ<sub>ext,E</sub> and μ<sub>ext,I</sub>, each with noise σ<sub>ext</sub> = 4 mV, enter from above.</Prose>

<CellInputsFigure />

<Prose>One excitatory cell, close up, drawn as the pyramidal neuron it is: 80 amber synapses on spines along its dendrites, 20 blue ones on its cell body, the start of its axon and the base of its dendrites, where the basket axons of the opening drawing end (a real cell has thousands; the drawing keeps the model’s counts). Each arriving excitatory spike adds a jump that decays over 3 ms, each inhibitory one subtracts a jump that decays over 6 ms; on the right, the excitatory part (above zero), the inhibitory part (below) and their sum, which the voltage integrates. The mean of that sum is what a rate model needs. A train at rate R through one synapse adds, on average, ΔV × τ<sub>m</sub> × R to the input (τ<sub>m</sub> in seconds, R in hertz); k such synapses add k times that. So the <strong>coupling</strong> from population b onto a is</Prose>

<Equation>{"w_{ab} = \\tau_{m,a}\\,\\Delta V_{ab}\\,k_b\\quad(\\text{mV per Hz})"}</Equation>

<Equation>{"\\mu_E = \\mu_{ext,E} + w_{EE}R_E - w_{EI}R_I"}</Equation>

<Equation>{"\\mu_I = \\mu_{ext,I} + w_{IE}R_E - w_{II}R_I"}</Equation>

<Prose>(Couplings are written as positive numbers; the minus sign of inhibition is in μ.) With ΔV<sub>EE</sub> 0.5 mV, for instance, w<sub>EE</sub> = 0.02 × 0.5 × 80 = 0.8 mV per Hz: each extra hertz of excitatory firing raises every excitatory cell’s mean input by 0.8 mV. The <strong>two-rate model</strong> puts this mean into each population’s rate curve:</Prose>

<Equation>{"\\tau_E\\,\\frac{dR_E}{dt} = -R_E + R_{\\infty,E}(\\mu_E,\\sigma_{in,E})"}</Equation>

<Equation>{"\\tau_I\\,\\frac{dR_I}{dt} = -R_I + R_{\\infty,I}(\\mu_I,\\sigma_{in,I})"}</Equation>

<Prose>This is the form Wilson and Cowan introduced for “spatially localized populations containing both excitatory and inhibitory model neurons” <Src id="wilson">Wilson and Cowan 1972</Src>. Their rate curve was a sigmoid, and teaching notebooks such as <a href="#ref-neuromatch">Neuromatch Academy’s</a> use a sigmoid with no units; here the curve is the noisy integrator’s, in hertz and millivolts. The equation is the same; only the curve differs.</Prose>

<Prose>One more ingredient decides whether the model is any good. The noise a cell sees is not only the outside noise: hundreds of random input spikes are noise too. For independent inputs their variance adds (in the limit of instant synapses, which slightly overstates it for our decaying ones):</Prose>

<Equation>{"\\sigma_{in,a}^2 = \\sigma_{ext}^2 + \\tau_{m,a}\\,\\Delta V_{aE}^2\\,k_E R_E + \\tau_{m,a}\\,\\Delta V_{aI}^2\\,k_I R_I"}</Equation>

<Prose>We call the model with this term <strong>the rate model with the network’s own noise</strong>, and the one with σ<sub>ext</sub> alone <strong>the rate model with outside noise</strong>. Both are compared with the network throughout.</Prose>

<StateFigure />

<Prose>What the two programs hold, side by side. The spiking network keeps one array per state variable with an entry for every cell (voltage, the two input currents, a refractory counter; the wiring is a list of targets for each cell, as drawn in the simulation workflows lesson) and one new part: the delay, a ring of 15 spike vectors, so a spike entering now is delivered 15 steps of 0.1 ms later. The rate model holds two numbers. Everything below asks what those two numbers can predict about the thousand.</Prose>

<Program file="lifcurve.py" />

<H2>{"4. Nullclines and fixed points"}</H2>

<Prose>Where does the two-rate model settle? Draw its <strong>phase plane</strong> (reminded from <a href={dynamics}>Dynamical Systems Theory &amp; Chaos</a>): every point is a pair (R<sub>E</sub>, R<sub>I</sub>), and the equations say which way it moves.</Prose>

<PlaneFigure />

<Prose>In the first plane, the amber curve is the <strong>E-nullcline</strong>: the pairs where R<sub>E</sub> stops changing, R<sub>∞,E</sub>(μ<sub>E</sub>) = R<sub>E</sub>. The blue curve is the <strong>I-nullcline</strong>, where R<sub>I</sub> stops changing. Where they cross, both stop: a <strong>fixed point</strong>, here at R<sub>E</sub> {f(D['plane_0.15_0.0'].fixed[0], 2)} and R<sub>I</sub> {f(D['plane_0.15_0.0'].fixed[1], 2)} Hz. The white path starts far from it and runs in. The second plane is the same reading with Wilson and Cowan’s sigmoid at Neuromatch’s default numbers: three crossings, of which the outer two are stable and the middle one a saddle [ours, through the same program]. Whatever the curve, nullclines, crossings and their kinds are read the same way.</Prose>

<SelfConsFigure />

<Prose>Why can there be three crossings? Look at excitatory cells alone. Assume they fire at a rate R; then they receive μ<sub>ext,E</sub> + w<sub>EE</sub>R and fire at the rate the curve gives. A rate is self-consistent where a curve meets the diagonal. Here the outside drive is {f(D.selfcons_mu, 0)} mV, below threshold, so without the loop the cells fire only now and then. With a weak loop (ΔV<sub>EE</sub> 0.1 mV) there is one crossing, at {f(D['selfcons_cross_0.1'][0], 1)} Hz. With stronger loops there are three: at ΔV<sub>EE</sub> 0.2 mV {D['selfcons_cross_0.2'].map(v => f(v, 1)).join(', ')} Hz, at 0.3 mV {D['selfcons_cross_0.3'].map(v => f(v, 1)).join(', ')} Hz [ours] (the enlarged panel shows the two low ones). Low and high are stable, the middle one is not: a little above it the loop gives more than it was assumed, a little below it less. The high one sits near 1/t<sub>ref</sub>, the ceiling of 500 Hz, a model’s ceiling, not a cortical rate. This is <strong>runaway</strong> in a model with a ceiling: a jump from the low state to the high one, or a switch between them.</Prose>

<H2>{"5. Stability from the Jacobian"}</H2>

<Prose>A crossing is a rest point. Is it one the network stays at? Linearise around it: a small change of the rates (δR<sub>E</sub>, δR<sub>I</sub>) grows or shrinks according to the Jacobian, which the dynamical-systems lesson defines (its linear solutions are those of <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a>). Here it is built in three steps.</Prose>

<JacobianFigure />

<Prose>Each table has a row for the population that changes and a column for the population that causes the change. The first holds the couplings with their signs: arrows from E push both populations up (+w<sub>EE</sub>, +w<sub>IE</sub>), arrows from I push both down (−w<sub>EI</sub>, −w<sub>II</sub>). Each is multiplied by the slope of the receiving population’s rate curve, s<sub>a</sub> = dR<sub>∞,a</sub>/dμ. The second table is the leak, a −1 on each population’s own entry: each rate decays towards its target by itself. The third is <strong>the Jacobian 𝒥</strong>: slope × coupling, minus one on the diagonal, divided by the population’s time constant.</Prose>

<Equation>{"\\mathcal{J} = \\begin{pmatrix} (s_E w_{EE}-1)/\\tau_E & -s_E w_{EI}/\\tau_E \\\\ s_I w_{IE}/\\tau_I & (-s_I w_{II}-1)/\\tau_I \\end{pmatrix}"}</Equation>

<Prose>With the network’s own noise the slope × coupling entries are total derivatives; the top-left entry is (Γ<sub>E</sub> − 1)/τ<sub>E</sub>, where <strong>Γ<sub>E</sub></strong> is the <strong>excitatory loop gain</strong>: how many hertz the excitatory rate curve gives back for one extra hertz of excitatory firing. With the network’s own noise, Γ<sub>E</sub> counts both paths, through the mean (s<sub>E</sub>w<sub>EE</sub>) and through the noise the extra firing adds; our programs compute it as the total derivative. If inhibition were frozen, the excitatory cells alone would have the one-number Jacobian (Γ<sub>E</sub> − 1)/τ<sub>E</sub>: they would run away exactly when Γ<sub>E</sub> &gt; 1. A network that is stable even so, held by its inhibition, is called <strong>inhibition-stabilised</strong>.</Prose>

<Prose>For a 2 × 2 Jacobian two numbers decide everything: its trace (the sum of the diagonal) and its determinant. The eigenvalues solve λ² − (tr 𝒥)λ + det 𝒥 = 0, so:</Prose>

<Prose>— det 𝒥 &lt; 0: one eigenvalue positive, one negative, a <strong>saddle</strong>: the network runs away along one direction.<br />— det 𝒥 &gt; 0 and tr 𝒥 &lt; 0: <strong>stable</strong>; a spiral if tr² &lt; 4 det (the rates ring as they settle), a node otherwise.<br />— det 𝒥 &gt; 0 and tr 𝒥 &gt; 0: <strong>unstable</strong>; a spiral grows into an oscillation (a limit cycle past a Hopf point, both named in the dynamical-systems lesson).<br />— tr 𝒥 = 0 with det 𝒥 &gt; 0 is the line on which a spiral changes from stable to unstable.</Prose>

<Prose>The map under the tables is that rule drawn out: trace across, determinant up, the dashed parabola tr² = 4 det separating spirals (inside it) from nodes (outside), and the five numbered regions named in the list below it.</Prose>

<OscLoopFigure />

<Prose>What moves a fixed point across the vertical axis? Slow inhibition, by the loop drawn here. Excitation rises; inhibition follows only after its slow synapse; by then excitation is high, so inhibition overshoots and pushes it down; inhibition then falls late, and excitation rises again. In the Jacobian, a large τ<sub>I</sub> shrinks the inhibitory leak −1/τ<sub>I</sub>, which pushes the trace up towards positive. Try it in the model:</Prose>

<PhaseLab />

<Prose>Start at ΔV<sub>EE</sub> 0.30 and slide the inhibitory synapse up: the path’s spiral loosens and, for strong enough excitation, the fixed point turns unstable and the path circles. Then add drive to I and watch which way the fixed point moves, and how that depends on Γ<sub>E</sub>: the next section is about exactly that. At ΔV<sub>EE</sub> 0.35 and 0.45 the readout also gives the spiking network’s result at the same setting.</Prose>

<Prose>Does the model’s verdict hold for the spiking network? We slowed the network’s inhibitory synapse through 4, 8, 10, 14, 20 and 28 ms at ΔV<sub>EE</sub> 0.35 and 0.45 mV (ΔV<sub>IE</sub> 0.5, μ<sub>ext,E</sub> 20 mV), two seeds each [ours]. The rule for “oscillating”, fixed beforehand: the excitatory population rate in 1 ms bins varies more than 4 times as much as it would for independent Poisson spikes, in both seeds.</Prose>

<OscResultFigure />

<Prose>At ΔV<sub>EE</sub> 0.35 nothing crossed: the model stayed stable at every decay time and the network’s spread stayed between {f(Math.min(...O35.rows.flatMap(r => r.sd)), 2)} and {f(Math.max(...O35.rows.flatMap(r => r.sd)), 2)}. At 0.45 the model’s fixed point first turned unstable at {f(O45.model_first, 0)} ms (largest real part {sg(first45.max_re, 1)} per second) and the network first crossed the rule at {f(O45.network_first, 0)} ms (spread {first45.sd.map(v => f(v, 2)).join(' and ')}). Line L4 (the model’s first unstable setting within one grid step of the network’s) {passed('L4')}. <strong>The frequency is another matter.</strong> At that first unstable setting the model’s eigenvalues turn {f(first45.linear_hz, 1)} times per second; the network’s spectral peak is at {first45.peak.map(v => f(v, 1)).join(' and ')} Hz. Why so far apart? One reason we could test: the rate model has no 1.5 ms delay. Put the network’s delay on every coupling of the linearisation and the frequency at that setting drops from {f(delayAt(0).hz, 1)} Hz to {f(delayAt(1.5).hz, 1)} Hz (and to {f(delayAt(3).hz, 1)} Hz with 3 ms) [ours; seen after the final runs, with <code>after_check.py</code>]. The delay explains part of the gap, not all of it. A second likely reason, that a full rhythm is large and a linearisation describes only small changes near a fixed point, we did not test. The model says whether, not how fast; <a href={oscillations}>Neural Oscillations &amp; Attention in the Brain</a> takes up rhythms.</Prose>

<H2>{"6. The paradox: push the inhibitory cells, and their rate may fall"}</H2>

<Prose>Back to the light on the inhibitory cells. In the two-rate model, extra drive to I changes only the I equation.</Prose>

<CircuitFigure light />

<ParadoxFigure />

<Prose>Both planes are zoomed onto the fixed point, at ΔV<sub>IE</sub> 0.6 and μ<sub>ext,E</sub> 22 mV, computed in the page by the same arithmetic as our programs. The amber E-nullcline does not move: the drive is not in its equation. The blue I-nullcline moves (solid to dashed), so the fixed point must slide along the E-nullcline. If the E-nullcline falls there (top, Γ<sub>E</sub> below 1), the new point has more inhibition. If it rises (bottom, Γ<sub>E</sub> above 1), sliding to less excitation means sliding to <em>less</em> inhibition. Worked out by hand at a stable fixed point, to first order:</Prose>

<Equation>{"\\frac{\\partial R_I}{\\partial \\mu_{ext,I}} = \\frac{s_I\\,(1-\\Gamma_E)}{\\det(1-S)}"}</Equation>

<Equation>{"\\frac{\\partial R_E}{\\partial \\mu_{ext,I}} = \\frac{-\\,s_E s_I w_{EI}}{\\det(1-S)}"}</Equation>

<Equation>{"\\det(1-S) = \\tau_E\\tau_I \\det\\mathcal{J} > 0"}</Equation>

<Prose>Here S is the matrix of slope × coupling, the first table of section 5 with each entry multiplied by its slope. The excitatory rate always falls; the inhibitory rate falls exactly when Γ<sub>E</sub> &gt; 1: the excitatory cells alone would run away [ours: derived here]. Tsodyks and colleagues, who named these “paradoxical effects”, give the same condition for their rate model, written βJ<sub>ee</sub> &gt; 1 with β the slope of the excitatory response function: with weaker recurrent excitation the excitatory cells are stable by themselves and the paradox does not occur, and because β, a slope, changes with the rate, whether the excitatory cells would be stable alone can depend on how active the network is <Src id="tsodyks">Tsodyks et al. 1997</Src>. That is the coffee in the dining hall, now in symbols. Our test program checks the sign rule on a model where it can be worked out exactly.</Prose>

<ExperimentFigure />

<Prose>The experiment, drawn as a timeline: each run discards its first 0.3 s, then counts for 2 s; each setting runs twice with the same seed (the same wiring and the same noise), once without and once with 1 mV more drive to I; the steady response is the difference [choice]. The plot below shows why the steady window matters. Switched on inside one run (four seeds averaged), the drive first lifts the inhibitory rate, {f(trFirst, 2)} Hz over the first 25 ms against {f(trBefore, 2)} before, and then the network settles at {f(trAfter, 2)} Hz from 1200 to 1600 ms [ours]. A short pulse and a steady push can show opposite signs.</Prose>

<Prose>The settings, fixed before any run: ΔV<sub>EE</sub> 0.15, 0.25, 0.35 or 0.45 mV, ΔV<sub>IE</sub> 0.6 or 0.9 mV, μ<sub>ext,E</sub> 19 or 22 mV (16 settings; ΔV<sub>EI</sub> = ΔV<sub>II</sub> = 3 mV, μ<sub>ext,I</sub> 16 mV), four paired seeds each. Development used other settings (ΔV<sub>IE</sub> 0.5, μ<sub>ext,E</sub> 20). Each prediction is told different things:</Prose>

<Prose>— <strong>the hand rule</strong>: “push I, I rises”, by the slope of the I curve × 1 mV (told the I curve only);<br />— <strong>the weights-only rule</strong>: the rates that make every mean input independent of the curves, R = −W⁻¹μ<sub>ext</sub>, with W the signed matrix of couplings (told the wiring only);<br />— <strong>the rate model with outside noise</strong> and <strong>with the network’s own noise</strong>: their fixed points with and without the extra 1 mV (told the wiring and the cell);<br />— <strong>the carried number</strong>: the change measured on the development network with the nearest ΔV<sub>EE</sub> (told one similar run; a tie goes to the larger ΔV<sub>EE</sub>);<br />— <strong>try it</strong>: run the network, or on tissue the experiment; the limit, never ranked.</Prose>

<ParResultFigure />

<Prose>Each panel is one pair of ΔV<sub>IE</sub> and μ<sub>ext,E</sub>; white dots with bars are the network with its 95% t interval over four paired seeds (the interval is explained in <a href={intervals}>Hypothesis Testing &amp; Confidence Intervals</a>; most bars are shorter than the dot); the numbers along the top are the rate model’s Γ<sub>E</sub>, red where it exceeds 1. The hand rule is off the top of every panel ({f(Math.min(...rows.map(r => r.hand)), 2)} to {f(Math.max(...rows.map(r => r.hand)), 2)} Hz).</Prose>

<Table caption="Change of the inhibitory rate (Hz) after 1 mV more drive to I: network mean [95% t interval] and each prediction, with the network-noise model’s loop gain [ours]" headings={['ΔV_EE / ΔV_IE / μ_ext,E (mV)', 'network ΔR_I', 'model, own noise', 'model, outside noise', 'weights-only', 'hand rule', 'carried', 'Γ_E (own noise)']} rows={parRows} limit={16} />

<Table caption="How each prediction did over the 16 settings (all 16 network changes settled) [ours]" headings={['prediction', 'sign right', 'rms error of ΔR_I (Hz)']} rows={armRows} />

<Prose>All 16 network changes were settled: {falls.length} falls, {rises.length} rises. The rate model with the network’s own noise had the sign right at {P.sign_right.own} of 16. It missed at {ownMiss.map((r, i) => <span key={i}>{i ? ' and at ' : ''}{where(r)} ({sg(r.own, 3)} against {sg(r.dR_I, 3)} Hz)</span>)}. The two misses are not the same kind [seen after the final runs, with <code>after_check.py</code>]. {earlier.map(({ r, q }, i) => <span key={`e${i}`}>At {where(r)} (Γ<sub>E</sub> {f(q.gamma_E, 3)}) the model’s own first-order response is {sg(q.linear_dRI_per_mV, 3)} Hz per mV, up, while the network fell: there the network flips earlier than the model. </span>)}{reversed.map(({ r, q }, i) => <span key={`r${i}`}>At {where(r)} (Γ<sub>E</sub> {f(q.gamma_E, 3)}) the model’s first-order response is {sg(q.linear_dRI_per_mV, 3)} Hz per mV, the network’s sign; but 1 mV is not a small push there, and the change per mV goes {Object.entries(q.finite).map(([d, v]) => `${sg(v, 3)} (${d} mV)`).join(', ')}: a finite push near the flip can reverse the model’s first-order sign. </span>)}Line L1 (right sign at every settled setting) <strong>{passed('L1')}</strong>. The rate model with outside noise had {P.sign_right.outside} right (its miss at {outMiss.map((r, i) => <span key={i}>{i ? ', ' : ''}{where(r)}</span>)}) and was closer in size, {f(P.rms.outside, 3)} against {f(P.rms.own, 3)} Hz: line L2 (the network-noise model closest) <strong>{passed('L2')}</strong>, as the development runs had already suggested. The carried number reached {f(P.rms.carried, 3)} Hz, no better than predicting no change at all ({f(P.rms['no change'], 3)}).</Prose>

<Prose><strong>Where the flip is.</strong> Every setting with Γ<sub>E</sub> of at least {f(sureFallG, 3)} fell. Below 1 the network was ahead of the model: it fell at Γ<sub>E</sub> {f(lowestFallG, 3)} ({where(fallAtLow)}) and still rose at {f(highestRiseG, 3)} ({where(riseAtHigh)}). So in the spiking network the paradox starts a little before the model’s Γ<sub>E</sub> reaches 1. The first-order rule is exact for the model and a small push; for our network the model’s Γ<sub>E</sub> is an estimate, not the network’s own loop gain.</Prose>

<Prose><strong>The steady rates themselves.</strong> The model with the network’s own noise put the excitatory rate within {pct(P.median_rel_err_own[0])} % (median over 16) but the inhibitory rate {pct(P.median_rel_err_own[1])} % off, too high everywhere; the outside-noise model was {pct(P.median_rel_err_outside[0])} % and {pct(P.median_rel_err_outside[1])} % off; the development networks’ mean rates, carried over unchanged, were {pct(P.median_rel_err_dev_mean[0])} % and {pct(P.median_rel_err_dev_mean[1])} % off. Line L3 (the noise term within 20 % on both and better in at least 12 settings) <strong>{passed('L3')}</strong>: it was better in {P.own_better_rates_count}. The noise term fixes the excitatory level and overstates the inhibitory rate. A likely reason is the instant-synapse noise formula, which is too large for filtered synapses, but we did not test that with a separate run.</Prose>

<Prose>For the engineer: before driving inhibitory cells, ask whether the excitatory cells alone would run away. If they would, expect the steady inhibitory rate to fall, and read that fall as evidence of the regime, not as a failed stimulation; expect it a little before a rate model’s estimate says so. Read the steady window, not the first tens of milliseconds.</Prose>

<H2>{"7. Balance: large inputs that cancel"}</H2>

<Prose>Why would real cortex sit in the regime where the excitatory cells alone would run away? Because its inputs are many and strong. van Vreeswijk and Sompolinsky showed that in large networks of excitatory and inhibitory cells a balance “emerges naturally”, the network “exhibits a linear response, despite the highly nonlinear dynamics of single neurons”, and its dynamics are “strongly chaotic” <Src id="vvs">van Vreeswijk and Sompolinsky 1996</Src>.</Prose>

<Prose>The argument fits in a line. Give each cell k inputs, each of size proportional to 1/√k. The excitation onto a cell then grows like √k, and so does the inhibition, while their random fluctuations stay of fixed size. A cell can fire at a moderate rate only if the difference stays finite: for large k the rates must make W R + μ<sub>ext</sub> nearly zero, which is the weights-only rule R = −W⁻¹μ<sub>ext</sub>. Both rates come out positive only if μ<sub>ext,E</sub>/μ<sub>ext,I</sub> &gt; w<sub>EI</sub>/w<sub>II</sub> &gt; w<sub>EE</sub>/w<sub>IE</sub>, with the couplings entered as positive numbers [ours: derived here from those two equations]. The weights-only rule is the limit of large inputs, which is why it got every rise wrong in section 6: our network there is not in that limit.</Prose>

<BalanceFigure />

<Prose>Three networks of 4,000 excitatory and 1,000 inhibitory cells with 4, 16 and 64 times the inputs (k<sub>E</sub> {bal.map(b => b.k_E).join(', ')}), each input weaker by the square root, fast synapses (1 ms), one seed each [ours]. Read the bars against the 20 mV ruler from rest to threshold. Outside drive plus recurrent excitation onto an excitatory cell: {bal.map(b => f(b.ext_E + b.exc_onto_E, 1)).join(', ')} mV; inhibition: {bal.map(b => f(b.inh_onto_E, 1)).join(', ')} mV. Each side grows to several times the distance to threshold; the excitatory rate stays at {bal.map(b => f(b.rates[0], 2)).join(', ')} Hz; the inhibitory rate approached and passed the weights-only value ({bal.map(b => f(b.rates[1], 2)).join(', ')} Hz against {f(bal[0].weights_only[1], 0)}); the median coefficient of variation of the intervals was {bal.map(b => f(b.cv_median, 2)).join(', ')}, irregular firing at the larger sizes. At ×64 the two sides still leave a net {f(netE64, 1)} mV, about as far below rest as threshold is above it, so the cancellation is loose; with the mean input that far below threshold, the cells fire only on the fluctuations around it. <strong>Balance does not mean weak inputs: it means large inputs that largely cancel.</strong> The model of <a href={spikes}>Spike Trains</a> that raised excitation and inhibition together, leaving the rate put while the field rose, was a small case of this.</Prose>

<H2>{"8. Attractors: holding a value after the input is gone"}</H2>

<Prose>So far every network forgets its input once the input stops. Some circuits do not. After a glance to one side the eyes stay where they were sent: the brain stores where they point. Seung described that store, for horizontal eye position, as persistent activity in a network of the brainstem and cerebellum, the neural integrator, whose activity forms “an attractive line of fixed points” and which needs “learning mechanisms that precisely tune positive feedback” <Src id="seung">Seung 1996</Src>.</Prose>

<EyeHoldFigure />

<Prose>Follow the drawing. After a quick turn the eye points 20° up and stays: the superior rectus above the eyeball holds it there, pulling as hard as its motor neurons fire, and their rate is what the integrator holds once the turn is over. Under the eye, three things the held angle can do, one for each loop gain of the next paragraph: stay, drift back over seconds, or fall back within a fraction of a second. Only the first is a memory of where the eye was sent.</Prose>

<LineAttractorFigure />

<Prose>Start with one population feeding back on itself, in the linear part of its curve. A pulse sets a rate; then, by the rate equation, τ dR/dt = −R + Γ<sub>E</sub>R, the rate changes as e<sup>−(1−Γ<sub>E</sub>)t/τ</sup>. Read the three lines of the drawing. With Γ<sub>E</sub> below 1 the arrows point back to zero and the held rate fades with</Prose>

<Equation>{"\\tau_{eff} = \\frac{\\tau}{1-\\Gamma_E}"}</Equation>

<Prose>At exactly 1 there are no arrows: any rate stays, a line of fixed points. Above 1 the rate grows. With τ 20 ms, Γ<sub>E</sub> 0.9 gives τ<sub>eff</sub> {f(RG.line[0].tau_eff_formula, 0)} ms and 0.98 gives {f(RG.line[1].tau_eff_formula, 0)} ms; our program measured {f(RG.line[0].tau_eff_measured, 2)} and {f(RG.line[1].tau_eff_measured, 2)} ms [ours]. To hold a value for seconds with a 20 ms cell, the loop must be tuned to within a few thousandths of 1, and noise at Γ<sub>E</sub> = 1 is never pushed back: the held value wanders like a random walk. <strong>A network that holds a value is not a perfect integrator.</strong></Prose>

<Prose>A ring holds an angle instead of a single number, and the fruit fly has one. Seelig and Jayaraman imaged the brain of a fly walking on a ball in a virtual-reality arena: neurons whose dendrites tile the ellipsoid body, a ring-shaped structure in the centre of the brain, track the fly’s heading, from landmarks when it can see them and from its own turning in darkness; with neither, the heading “is maintained in this network through persistent activity” <Src id="seelig">Seelig and Jayaraman 2015</Src>.</Prose>

<FlyRigFigure />

<Prose>The preparation, drawn. The fly’s head and thorax are fixed to a holder, and it walks on a light ball floated on air, so that the ball turns under its feet as it walks; the cylinder of lights round it turns its scene as the ball turns; the objective above images the ring through a window in the head. Switch the lights off and only the fly’s own turning is left to update the heading. Kim and colleagues, imaging flies held in the same way while they flew, showed that the ring “can sustain a bump-like activity pattern”, that an artificial bump written in with light “was then maintained by the circuit with naturalistic dynamics”, and that local excitation with global inhibition keeps a single bump <Src id="kim">Kim et al. 2017</Src>.</Prose>

<RingFigure />

<Prose>The model ring is on the left of this drawing: 32 rate units on a circle; each excites near neighbours and inhibits far ones, the coupling w<sub>0</sub> + w<sub>1</sub> cos(angle between them) with w<sub>0</sub> −2 and w<sub>1</sub> 6 [choice], drawn from one unit (amber near, blue far). A cue (an input peaked at one angle) is given for 0.5 s; then darkness, background input only. The coupling keeps a bump of activity where the cue left it; the ring has a line of fixed points bent into a circle, one for every angle. Near excitation and far inhibition are the model’s version of Kim and colleagues’ local excitation and global inhibition. On the right, the real ring: the fruit fly’s brain seen from the front, and below it, enlarged, its ellipsoid body, a ring of 16 wedges of neurons on the midline, drawn as a schematic, not to scale: one bump on a ring, the lit wedges, marks the fly’s heading.</Prose>

<LandscapeFigure />

<Prose>Two things move a held bump, drawn here as a ball on a track (a schematic: the shapes of the dips are not measured). With even units the track is flat: the ball stays where it is put, and only noise kicks it about. With uneven units, here each unit’s gain off by a random share (unevenness, % standard deviation of the gains), the track has dips: the ball rolls into the nearest one and stays.</Prose>

<RingResultFigure />

<Prose>Twenty seeds per cell, 10 s of darkness [ours]. With even units and noise 0.05 the median drift was {f(ringCell(0, 0.05).median_abs_drift_10s, 2)}° (largest {f(Math.max(...ringCell(0, 0.05).abs_drift_10s), 1)}°); with noise 0.1, {f(ringCell(0, 0.1).median_abs_drift_10s, 2)}°. With 2 % unevenness and no noise the median was {f(ringCell(0.02, 0).median_abs_drift_10s, 2)}°, but the largest slide {f(Math.max(...ringCell(0.02, 0).abs_drift_10s), 1)}°: most draws had a dip near the cue, some had the nearest dip far away. At 5 % the median was {f(ringCell(0.05, 0).median_abs_drift_10s, 1)}°. Noise and unevenness together did most damage: 2 % with noise 0.1 gave {f(ringCell(0.02, 0.1).median_abs_drift_10s, 1)}°. Without recurrence the bump was gone 0.2 s after the cue (its height {f(RG.rival.share_02s, 4)} of its cue-end value). Line L6 (even units under 2°, 2 % unevenness over 10°, the rival gone) <strong>{passed('L6')}</strong>: the unevenness half failed. Our development runs had used five seeds, three of which slid far; over 20 seeds the typical slide at 2 % was small and the spread large.</Prose>

<RingLab />

<Prose>Try one draw at a time: at 2 % and no noise most draws barely move, some slide tens of degrees; add noise and the bump wanders more. A single bistable population (section 4’s two stable states) is the opposite design: it holds only one bit, but no small noise or unevenness moves it.</Prose>

<H2>{"9. What the engineer does differently"}</H2>

<DecisionFigure />

<Prose>Follow the chain from the top. A question about a recurrent network first meets the test of section 2: is the firing steady and asynchronous? If it is, a rate model can be asked about steady rates, the sign of the response to extra drive and whether a fixed point loses stability, with the caveats measured here. If the question is the frequency of a large rhythm, a fast response or anything synchronous, run the network or do the experiment.</Prose>

<Table caption="Ways to predict what a recurrent E/I network will do, from our runs [ours]" headings={['way', 'needs', 'enough where', 'misleads where']} rows={[
  ['try it (run the network, or the experiment)', 'the network or the tissue', 'everywhere: it is the answer', 'nowhere; it costs a run each time'],
  ['rate model, network’s own noise', 'wiring, cell, outside drive', `the sign of ΔR_I away from the flip (${P.sign_right.own} of 16); the excitatory rate (${pct(P.median_rel_err_own[0])} % median); onset of oscillation (both at ${f(O45.model_first, 0)} ms)`, `near the flip (once the network flipped earlier; once a 1 mV push reversed the model’s first-order sign, seen after the final runs); the inhibitory rate (${pct(P.median_rel_err_own[1])} % off); the frequency (${f(first45.linear_hz, 0)} against ${f(first45.peak[0], 0)} Hz)`],
  ['rate model, outside noise only', 'wiring, cell, outside drive', `the size of ΔR_I (${f(P.rms.outside, 2)} Hz rms; best here); the sign at ${P.sign_right.outside} of 16`, `the excitatory rate (${pct(P.median_rel_err_outside[0])} % off)`],
  ['the loop-gain test, Γ_E > 1', 'a rate model', `every setting with Γ_E at least ${f(sureFallG, 3)} fell`, `below 1 the network had already flipped (at ${f(lowestFallG, 3)}), and still rose once at ${f(highestRiseG, 3)}`],
  ['the carried number', 'one similar network measured', 'only where the setting really is similar', `no better than “no change” (${f(P.rms.carried, 2)} against ${f(P.rms['no change'], 2)} Hz)`],
  ['the weights-only rule', 'the wiring', 'the direction in the limit of many strong inputs', `every rise here; sizes up to ${f(Math.abs(Math.min(...rows.map(r => r.weights_only))), 1)} Hz`],
  ['the hand rule (“push I, I rises”)', 'the I curve', 'networks whose excitatory cells would settle alone', `every fall; sizes about ${f(Math.min(...rows.map(r => r.hand)), 1)} to ${f(Math.max(...rows.map(r => r.hand)), 1)} Hz, ignoring the loop`],
  ['rate equation with τ = τ_m', 'one cell’s τ_m', 'nowhere we looked, for noisy cells', `fast changes: ${f(S5.up.rms_tau_m, 2)} against ${f(S5.up.rms_no_lag, 2)} Hz for no lag`],
]} />

<H2>{"10. Where the description stops"}</H2>

<Prose>Our cells are current-based integrators: a synapse adds a current, it does not open a conductance, so the shunting of the integrator lesson is absent. One cell type per population, wiring drawn uniformly at random, no adaptation (the integrator lesson’s add-on would add a slow variable to each rate), one delay of 1.5 ms. The rate model is a model of our model, not of tissue, and our network is not a cortex. Gerstner and colleagues add a warning that applies to every stability verdict on this page: stability of a rate model “does not guarantee stability of the original network of spiking neurons” <Src id="gerstner">Gerstner et al. 2014, section 15.3</Src>.</Prose>

<Prose><strong>Balance needs fast inhibition here.</strong> In our development runs the network with 64 times the inputs fell silent when the inhibitory synapse decayed over 6 ms (excitatory 0 Hz, inhibitory 13.3 Hz), fired in swings at about 1.1 Hz with 3 ms, and settled near 4.8 Hz only with 1 ms [ours, development runs, one seed each; not repeated in the final runs to stay within the budget]. A balanced state is a fixed point too, and a fixed point can be unstable.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>Will pushing the inhibitory cells raise their rate? In our network, it lowered it at {falls.length} of 16 settings and raised it at {rises.length}. It falls where the excitatory cells alone would run away: every setting with a model loop gain of at least {f(sureFallG, 3)} fell, and the network flipped slightly before the rate model’s estimate of that loop gain reached 1 (one further miss came from the size of the push, seen after the final runs). Two equations told the sign right at {P.sign_right.own} (network’s own noise) and {P.sign_right.outside} (outside noise) of 16; the plain outside-noise model was also the closest in size. The hand rule was wrong at every fall, the weights-only rule at every rise, and carrying a number from a similar network did no better than predicting no change. Will the network settle or oscillate? The rate model put the onset where the network had it (L4 {passed('L4')}), not its frequency. The replacement of a thousand cells by two rates gives signs, onsets and lags of a few milliseconds for steady, asynchronous firing, but not good steady rates: the inhibitory rate was {pct(P.median_rel_err_own[1])} % off with the network’s own noise and the excitatory rate {pct(P.median_rel_err_outside[0])} % off with outside noise only (L3 {passed('L3')}); it fails for synchronous firing, for fast responses if the membrane’s τ is used, and at low counts. Balanced inputs are large and cancel. A ring holds an angle in the dark, and drifts with unevenness and noise.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python, NumPy and SciPy on one processor thread. <code>ratemodel.py</code> is the two-rate model with the rate curve passed in; <code>test_ratemodel.py</code> checks it. <code>netlib.py</code> is the spiking network; <code>lifcurve.py</code> (shown in section 3) the rate curve and the couplings. <code>finals_par.py</code> is the experiment of section 6, <code>finals_osc.py</code> section 5’s, <code>finals_step.py</code> section 2’s, <code>finals_bal.py</code> section 7’s, <code>finals_ring.py</code> section 8’s, <code>finals_half.py</code> the half-step check, <code>demos.py</code> the data of the drawings; <code>judge.py</code> scores every line. <code>after_check.py</code> holds two checks made after the final runs (sections 5 and 6).</Prose>

<Program file="ratemodel.py" />
<Program file="test_ratemodel.py" />
<Program file="test_ratemodel.stdout.txt" language="text" />
<Program file="netlib.py" />
<Program file="finals_par.py" />
<Program file="finals_osc.py" />
<Program file="finals_ring.py" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />
<Program file="after_check.py" />
<Program file="after-check.stdout.txt" language="text" />

<Prose>The lines, as judged: L1 (sign of the network-noise model right everywhere) {passed('L1')}; L2 (that model closest in size) {passed('L2')}; L3 (its steady rates within 20 %) {passed('L3')}; L4 (onset of oscillation) {passed('L4')}; L5 (how fast a population follows) {passed('L5')}; L6 (the ring) {passed('L6')}; L7 (half the time step changes no sign and moves steady rates by less than 8 %; at most {pct(halfMoved, 2)} %) {passed('L7')}. Two more statements are true by construction and were checked: the hand rule is wrong at every fall, the weights-only rule at every rise.</Prose>

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 20 processor minutes with a stop to ask at 17. Before the runs the projection was 17.3 minutes, so the balance demonstration was cut to one seed per size; later, before it started, its two slow-synapse rows were dropped too (section 10 quotes the development runs instead). The final runs and the drawings used {f(cpuMin, 1)} processor minutes, including a rerun of the self-consistency drawing and the {f(cpu.after_check, 1)} s of <code>after_check.py</code>, both after the final runs. The world was not changed after any result.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each answer below was worked out with this lesson’s programs before it was printed, except the open design task 6.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Fit a lag, then predict the step back"}</H3>
<Prose>Take 3,000 unconnected cells of section 1 at input noise 3.0 mV. Step the input mean from 14 to 18 mV, fit the lag τ of the rate equation on the first 100 ms, then predict the step back from 18 to 14 mV with that τ. Report the rms error of your prediction and of “no lag”, and where the prediction misses.</Prose>
<details><summary>Hint</summary><Prose>Use <code>finals_step.py</code> with other numbers: <code>mean_trace(3.0, 14.0, 18.0)</code> and the reverse, three seeds are enough. Fit τ on a grid of 0.5 ms.</Prose></details>
<details><summary>Solution</summary><Prose>The rate goes from 0.72 to 11.88 Hz. Fitted on the step up, τ = 11.0 ms (1.220 Hz rms; no lag 3.106, τ<sub>m</sub> 1.823): with less noise and a start near silence the population is slower to follow than in section 2. Predicting the step back with that τ misses by 1.436 Hz rms, slightly worse than no lag (1.406) and better than τ<sub>m</sub> (2.478). The largest miss is −5.12 Hz, 5 ms after the step: going down, the population drops much faster than the lag fitted going up. One time constant cannot serve both directions here; the lag of a noisy population depends on where it starts and which way it goes [ours, three seeds].</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three settings, predicted then simulated"}</H3>
<Prose>Change the network to ΔV<sub>IE</sub> 0.7 mV and μ<sub>ext,E</sub> 21 mV (other settings as section 6). For ΔV<sub>EE</sub> 0.2, 0.4 and 0.5 mV: with <code>ratemodel.py</code> and the network’s own noise, find the fixed point, the Jacobian’s trace and determinant and Γ<sub>E</sub>; say whether it settles, rings or oscillates and whether 1 mV more drive to I raises or lowers R<sub>I</sub>. Then run the network (one paired seed) and compare.</Prose>
<details><summary>Hint</summary><Prose>Section 5 gives the classification from trace and determinant; section 6 the sign rule through Γ<sub>E</sub>, and where the network departs from it.</Prose></details>
<details><summary>Solution</summary><Prose>With the network’s own noise the model puts the three fixed points at (4.48, 11.05), (6.47, 12.86) and (8.56, 14.75) Hz. Traces −587, −390 and −255 per second, determinants about 217,000, 175,000 and 147,000 per second squared: all stable spirals (they ring as they settle), with Γ<sub>E</sub> 0.456, 1.116 and 1.585. The sign rule predicts a rise, then falls; the model’s changes are +0.575, −0.024 and −0.708 Hz. The network (seed 2401) fired at (4.22, 8.04), (6.43, 9.69) and (8.84, 11.68) Hz and changed by +0.380, −0.280 and −1.090 Hz: the signs agree, the model’s inhibitory rates are again too high, and near the flip (Γ<sub>E</sub> 1.116) the model’s change is far smaller than the network’s, as in section 6 [ours].</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. By hand"}</H3>
<Prose>At a fixed point the slopes times couplings are S = [[1.3, −0.9], [0.8, −0.4]] and τ<sub>E</sub> = 2 ms, τ<sub>I</sub> = 4 ms. Write the Jacobian, its trace and determinant, and classify the fixed point. Does extra drive to I raise or lower R<sub>I</sub>?</Prose>
<details><summary>Hint</summary><Prose>Subtract 1 on the diagonal, then divide each row by its time constant. The sign rule needs only Γ<sub>E</sub>, the top-left entry of S.</Prose></details>
<details><summary>Solution</summary><Prose>𝒥 = [[(1.3 − 1)/2, −0.9/2], [0.8/4, (−0.4 − 1)/4]] = [[0.15, −0.45], [0.20, −0.35]] per ms. Trace −0.20 per ms, determinant 0.15 × (−0.35) + 0.45 × 0.20 = 0.0375 per ms². The determinant is positive and the trace negative: stable; tr² − 4 det = −0.11 &lt; 0, so a spiral (eigenvalues −0.10 ± 0.166i per ms): it rings as it settles. Γ<sub>E</sub> = 1.3 &gt; 1, so extra drive to I lowers R<sub>I</sub>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Hold for five seconds"}</H3>
<Prose>One population with τ 20 ms and loop gain Γ<sub>E</sub> 0.97, in its linear range. What is the half-life of a held rate? How close to 1 must Γ<sub>E</sub> be for 90 % of the held rate to remain after 5 s?</Prose>
<details><summary>Hint</summary><Prose>The held rate decays as e<sup>−t/τ<sub>eff</sub></sup> with τ<sub>eff</sub> = τ/(1 − Γ<sub>E</sub>).</Prose></details>
<details><summary>Solution</summary><Prose>τ<sub>eff</sub> = 20/(1 − 0.97) = 666.7 ms, so the half-life is 666.7 × ln 2 = 462 ms. Keeping 90 % for 5 s needs e<sup>−5000/τ<sub>eff</sub></sup> ≥ 0.9, so τ<sub>eff</sub> ≥ 47,460 ms and 1 − Γ<sub>E</sub> ≤ 20 × 0.105/5000 = 4.2 × 10<sup>−4</sup>: tuned to four parts in ten thousand.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. When the weights-only rule gives a negative rate"}</H3>
<Prose>Take the balance network of section 7 at 16 times the inputs, but with μ<sub>ext,I</sub> raised from 22 to 30 mV (μ<sub>ext,E</sub> stays 32). Check section 7’s positivity condition, compute what the weights-only rule predicts, then run the network (one seed) and report what it does.</Prose>
<details><summary>Hint</summary><Prose>The weights for that network are in <code>finals_bal.py</code>; the condition compares μ<sub>ext,E</sub>/μ<sub>ext,I</sub> with w<sub>EI</sub>/w<sub>II</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>μ<sub>ext,E</sub>/μ<sub>ext,I</sub> = 32/30 = 1.07 is below w<sub>EI</sub>/w<sub>II</sub> = 1.25, so the condition fails. The weights-only rule gives R<sub>E</sub> = −6.11 Hz and R<sub>I</sub> = 5.56 Hz: a negative rate, which no network can have. The network (one seed) silences its excitatory cells almost completely, 0.24 Hz, and its inhibitory cells fire at 5.28 Hz on their outside drive: the balanced state does not exist there [ours].</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Design: tell an inhibition-stabilised network from one that is not"}</H3>
<Prose>You can add a steady drive to one cell type and record both populations’ rates. Design the test: what to drive, what to record, when to read (transient or steady), what control run you need and what result would tell the two regimes apart. Name one way your test could mislead.</Prose>
<details><summary>Hint</summary><Prose>Section 6: the sign rule, the transient and the pairing of runs.</Prose></details>
<details><summary>Solution</summary><Prose>Drive the inhibitory cells only, with a steady push, and record both rates. Compare a steady window long after the push starts with the same window in a control run without the push (in a model: the same seed; in tissue: interleaved trials). In both regimes the excitatory rate falls; the inhibitory rate falls in an inhibition-stabilised network and rises otherwise. Reading the first tens of milliseconds can give the opposite sign, because the push first lifts the inhibitory rate before the network settles. It can mislead if the push also reaches excitatory cells, if the recorded “inhibitory” cells are a different subtype from those driven, or, as here, near the flip, where a model’s loop gain is not the network’s and the change is small. (An open task; no program run.)</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Uneven or noisy?"}</H3>
<Prose>In section 8’s ring at 3 % unevenness and noise 0.05, which helps a held angle more: halving the unevenness to 1.5 %, or switching the noise off? Predict from the landscape drawing, then run 20 seeds of each and compare median drifts after 10 s.</Prose>
<details><summary>Hint</summary><Prose>Use <code>finals_ring.run(uneven, noise, seed)</code> with seeds 2401 to 2420.</Prose></details>
<details><summary>Solution</summary><Prose>Twenty seeds each [ours]: at 3 % and noise 0.05 the median drift after 10 s was 12.97°; halving the unevenness to 1.5 % gave 1.41°; switching the noise off gave 2.57°. Here both help a great deal, and halving the unevenness helps more; but the largest slides stay large either way (57.7° and 58.2°), because a draw whose nearest dip is far away still slides there.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch15.S3.html"><em>Neuronal Dynamics</em>, chapter 15.3</a>: rate models, their time constants and their limits, free online.</li>
<li>Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W2D5_DynamicalSystems/student/W2D5_Tutorial2.html">Dynamical systems, tutorial 2</a>: the Wilson–Cowan model with a sigmoid, its nullclines and fixed points, as a notebook.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>First read on 27 December 2026; the abstracts were read again, and Tsodyks and colleagues and Gerstner and colleagues’ section read in full, on 29 December 2026.</Prose>
<ul>
<li id="ref-gerstner">Gerstner, Kistler, Naud and Paninski (2014), <em>Neuronal Dynamics</em>, online section <a href="https://neuronaldynamics.epfl.ch/online/Ch15.S3.html">15.3</a>: rate models with the membrane time constant, their slow response to a step, and the warning that a rate model’s stability does not guarantee the spiking network’s. Read in full.</li>
<li id="ref-neuromatch">Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W2D5_DynamicalSystems/student/W2D5_Tutorial2.html">W2D5 tutorial 2</a>: the Wilson–Cowan equations, the shifted sigmoid and its default numbers.</li>
<li id="ref-wilson">Wilson and Cowan (1972), <a href="https://doi.org/10.1016/S0006-3495(72)86068-5">Excitatory and inhibitory interactions in localized populations of model neurons</a>, <em>Biophysical Journal</em> 12:1–24. Abstract.</li>
<li id="ref-tsodyks">Tsodyks, Skaggs, Sejnowski and McNaughton (1997), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6573545/">Paradoxical effects of external modulation of inhibitory interneurons</a>, <em>Journal of Neuroscience</em> 17:4382–4388: the paradox in an E/I rate model and its condition on recurrent excitation. Full text.</li>
<li id="ref-ozeki">Ozeki, Finn, Schaffer, Miller and Ferster (2009), <a href="https://doi.org/10.1016/j.neuron.2009.03.028">Inhibitory stabilization of the cortical network underlies visual surround suppression</a>, <em>Neuron</em> 62:578–592. Abstract.</li>
<li id="ref-vvs">van Vreeswijk and Sompolinsky (1996), <a href="https://doi.org/10.1126/science.274.5293.1724">Chaos in neuronal networks with balanced excitatory and inhibitory activity</a>, <em>Science</em> 274:1724–1726. Abstract.</li>
<li id="ref-seelig">Seelig and Jayaraman (2015), <a href="https://doi.org/10.1038/nature14446">Neural dynamics for landmark orientation and angular path integration</a>, <em>Nature</em> 521:186–191. Abstract.</li>
<li id="ref-kim">Kim, Rouault, Druckmann and Jayaraman (2017), <a href="https://doi.org/10.1126/science.aal4835">Ring attractor dynamics in the Drosophila central brain</a>, <em>Science</em> 356:849–853. Abstract.</li>
<li id="ref-seung">Seung (1996), <a href="https://doi.org/10.1073/pnas.93.23.13339">How the brain keeps the eyes still</a>, <em>PNAS</em> 93:13339–13344. Abstract.</li>
</ul>
<Prose>Not read: van Vreeswijk and Sompolinsky (1998), <a href="https://doi.org/10.1162/089976698300017214">Chaotic balanced state in a model of cortical circuits</a>, <em>Neural Computation</em> 10:1321–1371 (the publisher’s page refused our fetch and we found no open copy). It would have checked section 7’s condition for both balanced rates to be positive, which this page derives itself and marks [ours].</Prose>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a population of spiking cells into a population rate, write the noisy integrator’s rate curve and a rate equation, and say when the replacement holds (signs and onsets for steady, asynchronous firing, lags of a few milliseconds) and where it fails (synchrony, fast responses with the membrane’s τ, low counts, and the steady rates themselves: in our runs the inhibitory rate {pct(P.median_rel_err_own[1])} % off, L3 {passed('L3')}). You can wire two populations into a two-rate model, draw its nullclines, find its fixed points, build its Jacobian from couplings, slopes and leak, and classify a fixed point from trace and determinant. You can predict the sign of the inhibitory response to extra drive from the loop gain, and know from our runs that the spiking network flipped a little earlier than the rate model, that the plain outside-noise model predicted sizes best, and that the hand rule, the weights-only rule and a carried number were each wrong somewhere ({P.sign_right.hand}, {P.sign_right.weights_only} and {P.sign_right.carried} signs right of 16). You know that balanced inputs are large, and why a held value drifts.</Prose>
<Prose>Next: <a href={popdyn}>Neural Population Dynamics &amp; Latent-State Models</a> fits such dynamics, fixed points and rotations to recorded populations; <a href={oscillations}>Neural Oscillations &amp; Attention in the Brain</a> takes the E/I loop to rhythms; <a href={snn}>Spiking Neural Networks (SNNs)</a> uses spiking networks to compute; <a href={hopfield}>Modern Hopfield Networks</a> treats memories as attractors; <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a> asks how a loop could tune itself; <a href={opto}>Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation</a> is about driving one cell type; <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> reads an angle such as the ring’s from noisy cells.</Prose>
</section>
</div>,
};

export default lessonDefinition;
