import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BalanceFigure, ChargingFigure, CurrentFigure, DriveFigure, LockFigure, MapFigure, PatchFigure, PlacesFigure, RulerFigure, SphereFigure, TrialFigure, TwoPlacesFigure } from '../../components/lesson-labs/membrane-reading-flow/MbxFigures.jsx';
import { ConstantFieldFigure, TransporterFigure } from '../../components/lesson-labs/membrane-reading-flow/MbxExtraFigures.jsx';
import { ChannelLab, TimingLab } from '../../components/lesson-labs/membrane-reading-flow/MbxLabs.jsx';
import { Table } from '../../components/lesson-labs/membrane-reading-flow/MbxShared.jsx';
import { budget, byhand, grid, halfStep, shunt, taus } from '../membrane-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/membrane/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), signalling = topic('neurons-synapses-neural-signaling'), circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), cellBiology = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), systems = topic('signals-and-systems-for-neuroengineering'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), cable = topic('cable-theory-and-multicompartment-neuron-models'), clamp = topic('intracellular-electrophysiology-current-clamp-voltage-clamp-and-model-validation'), opto = topic('optogenetics-chemogenetics-and-cell-type-specific-perturbation'), logs = topic('algebra-functions-exponentials-logarithms'), odes = topic('ordinary-differential-equations-linear-systems');

/* Every computed number is read from membrane-results.js and rounded once, here.
 * A bound ("at most", "from … to") is rounded outward, never towards the claim. */
const minus = s => s.replace('-', '−');
const f = (v, d = 1) => minus(v.toFixed(d));
const down = (v, d = 2) => minus((Math.floor(v * 10 ** d + 1e-9) / 10 ** d).toFixed(d));
const up = (v, d = 2) => minus((Math.ceil(v * 10 ** d - 1e-9) / 10 ** d).toFixed(d));
const pc = v => (100 * v).toFixed(0);

const B = byhand, N20 = B.nernst_mammal['20.0'], N37 = B.nernst_mammal['37.0'], S = B.sphere, Q65 = S.charge['65.0'], Q89 = S.charge['89.1'];
const SQ = B.squid['20.0'], SQ6 = B.squid['6.3'], MAM = B.mammal_37, CH = B.chord_relative, LK = B.leak;
const TAUS = ['10', '20', '40'];
const score = (t, name) => taus[t].scores[name];
const range = name => { const v = TAUS.map(t => score(t, name)); return [Math.min(...v), Math.max(...v)]; };
const share = name => { const [a, b] = range(name); return `${a.toFixed(3)} to ${b.toFixed(3)}`; };
const sc = (t, name) => score(t, name).toFixed(3);
const MOMENT = 'the reversal potential and the voltage the cell would have without the opening at the moment the opening is most open';
const b0 = TAUS.flatMap(t => taus[t].boundary['0.0'].linear), bm = TAUS.flatMap(t => taus[t].boundary['-37.5'].linear);
const belowMark = [Math.min(...b0.map(b => -50 - b)), Math.max(...b0.map(b => -50 - b))];
const aboveRest = [Math.min(...bm.map(b => b + 65)), Math.max(...bm.map(b => b + 65))];
const bo = taus['10'].boundary_by_onset;
const ghkShift = Math.max(...TAUS.flatMap(t => {
  const r = taus[t], out = r.boundary_by_onset.ghk.map((g, k) => Math.abs(g - r.boundary_by_onset.linear[k]));
  ['0.0', '-37.5'].forEach(on => r.boundary[on].ghk.forEach((g, k) => out.push(Math.abs(g - r.boundary[on].linear[k]))));
  return out;
}));
const alone = taus['10'].effect.filter(e => e < -5).length, cases = taus['10'].n_cases;
const GRID = `on our grid of reversal potentials from ${f(grid.E_mV[0], 2)} to ${f(grid.E_mV[grid.E_mV.length - 1], 2)} mV and onsets from ${f(grid.onset_ms[0], 1)} to +${grid.onset_ms[grid.onset_ms.length - 1].toFixed(1)} ms`;
const brief = shunt.brief_ratio;

const lessonDefinition = {
  title: 'Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance',
  readTime: '~55 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="mbx-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neurons, Synapses & Neural Signaling (the resting state and the spike as an event) and Physical Units and Circuit Foundations for Neural Engineering (Ohm’s law, a capacitor, the RC step). The page uses natural logarithms and one first-order differential equation; the step that needs Boltzmann’s ratio is in a part marked “Deeper”.">Learn where a membrane’s voltage comes from, what a reversal potential and a driving force are, how several conductances share out the voltage, what capacitance does to timing, and how to predict whether opening a channel makes a neuron harder or easier to drive.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 9 without the parts marked “Deeper”.</Prose>

<Prose>An engineer wants to quiet a group of neurons. The plan is to put into their membranes a channel that opens on command and lets chloride through, because chloride channels are “the inhibitory ones”. Will opening it quiet the cells?</Prose>

<Prose>A published study says: not everywhere in the cell. In its own words, “Here we characterized a light-gated chloride channel, GtACR2, in mouse cortical neurons”, and “GtACR2 activation inhibited the soma, but unexpectedly depolarized the presynaptic terminals” enough to release transmitter [source: <Src id="messier">Messier et al. 2018</Src>; layer 2/3 pyramidal cells of mouse visual or somatosensory cortex]. The same channel, in the same cell, quieted one part and drove another. So the question of this lesson is: <strong>what do you have to know about a channel, and about the moment it opens, to say whether opening it makes a cell harder or easier to drive to its firing point?</strong></Prose>

<TwoPlacesFigure />

<Prose>The drawing puts the same channel in two places. Under the soma on the left, chloride flows in and pulls the voltage down; under the terminal on the right, it flows out and pulls the voltage up. What differs between the two columns is one comparison, the second line under each place: where chloride’s reversal potential, E<sub>Cl</sub>, lies against the voltage V that part of the cell would otherwise have. The rest of the page builds that comparison up, one term at a time.</Prose>

<Prose><strong>Nothing on this page is a claim about a patient, a treatment or the safety of any device.</strong> Every number carries one of three marks: <strong>[source]</strong> a number we read in a document, named where it is used and linked to its entry in the technical references, with its conditions; <strong>[choice]</strong> a number we picked; <strong>[ours]</strong> our own arithmetic or simulation. We recorded nothing ourselves.</Prose>

<Prose><strong>In brief.</strong> Not the channel’s name. Each kind of ion has a voltage at which its flow through an open channel stops and turns round, its <strong>reversal potential</strong>. An open channel always pulls the membrane voltage towards that value. Whether that helps or hinders depends on where the reversal potential lies against the voltage the cell <em>would otherwise have at that moment</em>. In our simulation of a passive membrane, an opening that comes together with an excitatory input hinders whenever its reversal potential lies below a line about 2 mV under the firing mark: that line sat {down(belowMark[0])} to {up(belowMark[1])} mV below a mark at −50 mV. An opening that came 37.5 ms earlier helped once its reversal potential lay more than {down(aboveRest[0])} to {up(aboveRest[1])} mV above rest (−65 mV, the figure depending on strength and time constant), because the charge it left on the membrane outlasts it. A channel whose reversal potential equals rest moves nothing at rest, yet with a conductance equal to the rest of the membrane’s it halves the steady response to any other input; a brief input’s peak is divided by less, {f(brief, 2)} in our case [ours].</Prose>

<Prose>The simple rules, named plainly. “Chloride is inhibitory” (<strong>the label rule</strong>) was right in {share('label rule')} of cases, “open it at rest and see which way the voltage moves” (<strong>the rest test</strong>) in {share('rest test')}, and “compare its reversal potential with the mark” (<strong>the mark rule</strong>) in {share('mark rule')}, {GRID}, over three membrane time constants. Those shares belong to that grid, not to real cells; the millivolts above are the result. The mark rule and the rest test tie at a time constant of 20 ms ({sc('20', 'mark rule')}), and at 40 ms the rest test is ahead ({sc('40', 'rest test')} against {sc('40', 'mark rule')}). The simple rule to beat is a fourth: <strong>the moment rule</strong>, which compares {MOMENT}. It was right in {share('moment rule')} of cases {GRID}, ahead of the other three at every time constant; it needs one recording of the cell without the opening, which the mark rule does not.</Prose>

<LockFigure />

<Prose>The page uses one picture throughout, a <strong>canal lock</strong> [every number in it is a choice]. The chamber’s water level is the membrane voltage. Long narrow pipes with valves join the chamber to basins kept at fixed levels: one per kind of ion. Long narrow pipes are chosen on purpose, because flow through them is proportional to the difference in level, which is the arithmetic a membrane obeys. How far a valve is open is a <strong>conductance</strong>. The chamber’s surface area is the membrane’s <strong>capacitance</strong>: a large chamber needs more water per centimetre of rise. Keepers pump water back up into the basins at night, so the basins’ levels do not drift. A line painted on the chamber wall is <strong>the mark</strong>, the voltage at which the cell would fire. This page draws the mark and does not explain it; what happens there is the subject of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>. Below the lock is the same thing as a circuit: a capacitor and three branches, each a battery (the basin’s level) and a resistor (the valve).</Prose>

<H2>{"1. Why a membrane has a voltage at all"}</H2>

<Prose><a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> says a neuron at rest sits near −65 mV inside relative to outside, and that the cell keeps this up all the time. Here is why there is a voltage at all. It starts with concentrations. In the words of one textbook, “the sodium concentration inside a mammalian neuron (≈ 10 mM) is lower than that in the extracellular liquid (≈ 145 mM)”, and “the potassium concentration inside is higher (≈ 140 mM) than in the surround (≈ 5 mM)” [source: <Src id="gerstner">Gerstner et al., <em>Neuronal Dynamics</em></Src>; mM is millimoles per litre].</Prose>

<PatchFigure />

<Prose>Read the patch row by row. Each bar’s length is a concentration, inside to the left of the membrane and outside to the right: potassium is crowded inside, sodium and chloride outside. Each ion has its own channel through the membrane, so each can leak down its own difference. Under the rows is the pump, which carries sodium back out and potassium back in (section 2 quotes its exchange); it is what keeps the bars from levelling out. The next drawing opens only the potassium channel.</Prose>

<BalanceFigure />

<Prose>Now suppose the membrane lets only potassium through. Potassium ions wander out, down their concentration difference, more often than they wander in. Each one carries a positive charge, so every ion that leaves makes the outside a little more positive and leaves the inside a little more negative. That charge pushes back: it pulls potassium in. As the charge builds, the pull grows, until at one voltage the outward wandering and the inward pull balance exactly and the net flow stops. That voltage is potassium’s <strong>reversal potential</strong>, <M>{"E_K"}</M>: above it potassium flows out, below it potassium flows in, and at it nothing flows. In the lock, it is the level of the potassium basin.</Prose>

<H2>{"2. How large: the Nernst equation, with units and temperature"}</H2>

<Prose>The balance has a formula. For an ion of charge number <M>{"z"}</M> (+1 for potassium and sodium, −1 for chloride, +2 for calcium) with concentrations <M>{"[X]_o"}</M> outside and <M>{"[X]_i"}</M> inside,</Prose>

<Equation>{"E_X = \\frac{k_B\\, T_K}{z\\, e}\\, \\ln\\frac{[X]_o}{[X]_i}"}</Equation>

<Prose>where <M>{"k_B"}</M> is Boltzmann’s constant, <M>{"T_K"}</M> the absolute temperature in kelvin, <M>{"e"}</M> the charge of one proton and ln the <a href={logs}>natural logarithm</a>. Per mole instead of per ion the factor is written <M>{"RT/F"}</M> with the gas constant and Faraday’s constant; it is the same number [source: <Src id="nist">NIST</Src>, both exact]. The units check: joule per coulomb is a volt. The factor <M>{"k_B T_K / e"}</M> is {f(B.kt_e['37.0'], 2)} mV at 37 °C and {f(B.kt_e['20.0'], 2)} mV at 20 °C [ours].</Prose>

<div className="mbx-branch">
<p className="mbx-branch-head">Deeper: where the formula comes from. A first reading can skip to the worked numbers.</p>
<Prose>In a dilute solution at temperature <M>{"T_K"}</M>, the chance of finding an ion at a place where its electrical energy is higher by <M>{"\\Delta U"}</M> is smaller by the factor <M>{"e^{-\\Delta U / k_B T_K}"}</M> (Boltzmann’s ratio). At balance the concentrations on the two sides stand in exactly that ratio. The electrical energy of one ion inside, relative to outside, is <M>{"z e V"}</M>, so <M>{"[X]_i/[X]_o = e^{-zeV/k_BT_K}"}</M>; take logarithms and solve for <M>{"V"}</M>. The conditions: one kind of ion crosses, concentrations stand in for activities (a dilute solution), and nothing changes in time.</Prose>
<p className="mbx-branch-end">End of the deeper part.</p>
</div>

<Prose>Worked, with the textbook’s concentrations: <M>{"E_K"}</M> = {f(B.kt_e['37.0'], 2)} × ln(5/140) = <strong>{f(N37.K)} mV</strong> at 37 °C, and <M>{"E_{Na}"}</M> = <strong>+{f(N37.Na)} mV</strong> [ours]. The same textbook prints “a Nernst potential E<sub>Na</sub> of about +67 mV” and “E<sub>K</sub> ≈ -83 mV at room temperature” [source: <Src id="gerstner">Gerstner et al.</Src>]. Those are not wrong: they are the values at room temperature. At 20 °C we get {f(N20.K)} and +{f(N20.Na)} mV. Temperature moves a reversal potential by several millivolts, so a reversal potential is never printed without its temperature on this page.</Prose>

<Prose>The second trap is the logarithm’s base. Books often write the formula with log₁₀, multiplying by ln 10 ≈ 2.303: the factor becomes {f(B.per_decade['37.0'], 2)} mV per factor of ten at 37 °C, {f(B.per_decade['20.0'], 2)} at 20 °C and {f(B.per_decade['6.3'], 2)} at 6.3 °C [ours]. Mix the two bases and the result is wrong by a factor of 2.3.</Prose>

<RulerFigure />

<Prose>The ruler shows both traps at once for chloride too. For chloride we chose 120 mM outside and 7 mM inside [choice]. One open textbook’s “typical neuron at rest” has 150 mM outside and 13 mM inside, which it gives as −65 mV, right at rest [source: <Src id="henley">Henley 2021</Src>, Table 3.1]; it names no species or cell type. We keep our choice: what matters on this page is where chloride’s reversal potential lies against the voltage, and section 8 shows that chloride inside differs between cells and ages. On our chosen concentrations <M>{"E_{Cl}"}</M> is {f(N37.Cl)} mV at 37 °C and {f(N20.Cl)} mV at 20 °C. Chloride carries a negative charge, so <M>{"z"}</M> = −1 turns the sign round: more chloride outside gives a <em>negative</em> reversal potential.</Prose>

<H3>{"How many ions does it take?"}</H3>

<Prose><a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> worked with a bare sphere 20 µm across, with 0.9 µF of capacitance per cm² [source: <Src id="gentet">Gentet et al. 2000</Src>]. Its capacitance is {f(S.capacitance_pF, 2)} pF. To charge it to −65 mV takes, by <a href={circuits}>Q = CV</a>, {f(Q65.pC, 3)} pC: {f(Q65.ions / 1e6, 2)} million ions. The sphere holds {f(S.volume_pL, 2)} pL of cytoplasm with about {f(S.K_ions_inside / 1e9, 0)} billion potassium ions. So the charge that makes the voltage is {f(Q65.share_of_K * 1e5, 1)} in every 100 000 of the potassium inside, a change of {f(Q65.change_uM, 2)} µM in 140 mM [ours]. Charging the membrane does not use up the gradient. The gradient is the fuel; the charge is a thin film on the two faces.</Prose>

<SphereFigure />

<Prose>In the drawing the potassium ions fill the whole sphere, while the charge that makes the voltage sits only as a film on the membrane’s two faces, minus inside and plus outside. Even drawn far thicker than it is, the film is a rim around a full interior: the three lines under the sphere are the same comparison in numbers.</Prose>

<Prose>The fuel is kept topped up by a pump that, in one opinion article’s words, uses “the energy of one ATP molecule to exchange three intracellular Na+ ions for two extracellular K+ ions”, and “is electrogenic, extruding one net charge per cycle” [source: <Src id="forrest">Forrest 2014</Src>]. These are the lock’s keepers.</Prose>

<Prose>The opening lesson of this module left one line for this page: “during a spike inward and outward currents overlap, so more charge crosses than the capacitance alone demands”. That claim is about a spike, and how much more crosses then belongs to <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>. The same thing already holds at rest, and section 4 shows it with a number.</Prose>

<H2>{"3. Several ions: the Goldman-Hodgkin-Katz equation"}</H2>

<Prose>A real membrane lets several ions through at once, so rest cannot be any single ion’s reversal potential. With potassium, sodium and chloride crossing, the voltage at which the net current is zero is given by the Goldman-Hodgkin-Katz (GHK) voltage equation:</Prose>

<Equation>{"V = \\frac{k_B T_K}{e}\\,\\ln\\frac{\\Pi_K[K]_o + \\Pi_{Na}[Na]_o + \\Pi_{Cl}[Cl]_i}{\\Pi_K[K]_i + \\Pi_{Na}[Na]_i + \\Pi_{Cl}[Cl]_o}"}</Equation>

<Prose>Each Π is a <strong>permeability</strong> (cm/s): how easily that ion crosses, independent of how many ions are there. Books write it <em>P</em>; this module keeps <em>P</em> for power. Chloride’s concentrations stand the other way round, because its charge is negative. The equation comes from Goldman (1943) and from Hodgkin and Katz (1949), whose assumptions a later review quotes: “the electric field may be regarded as constant throughout the membrane”, “the concentrations of ions at the edges of the membrane are directly proportional to those in the aqueous solutions”, and “the membrane is homogeneous” [source: as quoted by <Src id="alvarez">Alvarez and Latorre 2017</Src>]. It also assumes that the pump’s own current is left out and that ions cross independently.</Prose>

<ConstantFieldFigure />

<Prose>The drawing puts the three assumptions on the membrane itself. Follow the voltage from the left: flat at −65 mV in the cytoplasm, then a straight line across the bilayer to 0 mV outside. A straight line means the electric field is the same at every depth, the first assumption. The two small boxes at the faces stand for the concentration of an ion just inside the membrane, taken to be in proportion to the solution beside it, the second; and the bilayer is drawn alike all the way across, the third. Nothing in a real membrane forces any of the three; they are what make the equation solvable in closed form.</Prose>

<Prose>Worked, for the squid’s giant axon, with concentrations read from one set of course notes (potassium 400 inside and 10 outside, sodium 50 and 460, chloride 40 and 540 mM) and permeability ratios <M>{"\\Pi_K : \\Pi_{Na} : \\Pi_{Cl}"}</M> = 1 : 0.03 : 0.1: <strong>{f(SQ.ghk['1:0.03:0.1'])} mV at 20 °C</strong>, against the notes’ “-70 mV” [source: <Src id="ermentrout">Ermentrout’s notes</Src>; the concentrations are our reading of the terms of its worked sum]. At 6.3 °C the same numbers give {f(SQ6.ghk['1:0.03:0.1'])}: the notes evidently worked at about room temperature. Hodgkin and Katz’s resting ratios, “PK/PNa/PCl = 1:0.04:0.45”, give {f(SQ.ghk['1:0.04:0.45'])} mV, and their ratios at the peak of the spike, “1:20:0.45”, give +{f(SQ.ghk['1:20:0.45'])} mV [source: <Src id="hk">Hodgkin &amp; Katz 1949</Src>, pp. 68–69, read on the page images; ours at 20 °C]. Those ratios were not measured one by one: Hodgkin and Katz write that they were “found by trial and error” to fit their resting potentials, and that values more than 50 % different fit seriously worse [source: <Src id="hk">Hodgkin &amp; Katz 1949</Src>, p. 68]. With the mammalian concentrations of section 1 and ratios 1 : 0.05 : 0 at 37 °C, GHK gives {f(MAM['1:0.05:0'].ghk)} mV [ours], the textbook’s resting value. Rest is a compromise weighted towards the ion that crosses most easily, and it is no ion’s reversal potential.</Prose>

<Prose>Section 3 speaks of permeabilities; circuits speak of conductances. Are they the same thing?</Prose>

<H2>{"4. Driving force and conductance: batteries and resistors"}</H2>

<Prose>Model each kind of channel as a battery at its reversal potential in a row with a resistor, as in the circuit under the lock. The current through it is</Prose>

<Equation>{"I_X = g_X\\,(V - E_X)"}</Equation>

<Prose>with <M>{"g_X"}</M> the conductance (mS/cm² per area of membrane, or nS for a whole cell). The difference <M>{"V - E_X"}</M> is the <strong>driving force</strong>, always with this sign. The sign convention, once: <strong>membrane current is positive when positive charge leaves the cell</strong> (outward), so a positive current lowers <M>{"V"}</M>. For potassium at −65 mV the driving force is −65 − ({f(N37.K)}) = +{f(-65 - N37.K)} mV: outward. For chloride on our chosen concentrations it is +{f(-65 - N37.Cl)} mV: also an outward current, carried by chloride ions moving <em>in</em>. In the lock: water flows from the higher level to the lower, and the flow reverses when the chamber passes the basin’s level.</Prose>

<DriveFigure />

<Prose>Read each arrow from the dashed line at V to the ion’s dot, its reversal potential: that is the way an open channel of that ion pulls the voltage, and the arrow’s length is the size of the driving force. Potassium’s and chloride’s arrows point left: V − E is positive, the current is outward, and it pulls V down. Sodium’s is the longest and points right: an inward current that pulls V up. The sign of the current comes from V − E, not from which way the ion itself moves, which is why chloride’s outward current is carried by ions moving in. And V itself sits between the three dots, where their pulls cancel; the equation below writes that down.</Prose>

<Prose>With several channels open and no net current, the currents must cancel: <M>{"\\sum_X g_X (V - E_X) = 0"}</M>. Solve for <M>{"V"}</M>:</Prose>

<Equation>{"V_{rest} = \\frac{\\sum_X g_X E_X}{\\sum_X g_X}"}</Equation>

<Prose>The resting voltage is the conductance-weighted average of the reversal potentials, as the chamber settles at a level weighted by how far each valve is open. This is the <strong>parallel-conductance equation</strong>. Its conditions: straight-line currents, a steady state, the pump’s current left out or added as one more term.</Prose>

<Prose><strong>The resting leak, with a number.</strong> Take the sphere with potassium and sodium only, a membrane time constant of 10 ms (section 5) and rest at −65 mV at 37 °C. Then <M>{"g_{Na}/g_K"}</M> = {f(LK.gNa_over_gK, 3)}, the total conductance is {f(LK.g_tot_nS, 3)} nS, and <strong>{f(LK.I_K_pA)} pA of potassium flows out while {f(-LK.I_Na_pA)} pA of sodium flows in</strong>, for ever [ours, pump current left out]. At that rate the potassium current carries the membrane’s whole charge in {f(LK.ms_to_move_membrane_charge)} ms. At rest the net current is zero, but the currents are not: that is charge the capacitance never asked for, and what the pump has to undo.</Prose>

<H3>{"Permeability is not conductance"}</H3>

<CurrentFigure />

<Prose>The GHK picture also gives each ion’s current, and it is not a straight line when the concentrations on the two sides differ. The drawing scales each ion’s GHK current to the straight line’s slope at −65 mV. Both cross zero at the reversal potential: that point is exact in both pictures. The slope is not. The <strong>chord conductance</strong>, current divided by driving force, of potassium is {f(CH.K['-100.0'], 2)} of its −65 mV value at −100 mV and {f(CH.K['-40.0'], 2)} at −40 mV; sodium’s goes the other way, {f(CH.Na['-100.0'], 2)} and {f(CH.Na['-40.0'], 2)} [ours, 37 °C]. A review states it plainly: “Rectification is a consequence of the asymmetry of the ion concentrations” [source: <Src id="alvarez">Alvarez and Latorre</Src>, figure legend].</Prose>

<Prose>That leads to a common mistake, which we call <strong>the permeability shortcut</strong>: putting permeability ratios into the conductance-weighted average. For the squid with Hodgkin and Katz’s resting ratios it gives {f(SQ.shortcut['1:0.04:0.45'])} mV where GHK gives {f(SQ.ghk['1:0.04:0.45'])}; for the mammalian set with 1 : 0.05 : 0, {f(MAM['1:0.05:0'].shortcut)} against {f(MAM['1:0.05:0'].ghk)} mV [ours]. About 15 mV too negative. A conductance is permeability times how many ions are there to carry current, and the ratio changes with voltage; the two kinds of ratio are not interchangeable.</Prose>

<Prose>The weighted average says where the voltage goes. How fast does it get there?</Prose>

<H2>{"5. Capacitance and the membrane time constant"}</H2>

<Prose>Add the capacitor. Current that does not flow through a channel charges the membrane, so</Prose>

<Equation>{"C_m \\frac{dV}{dt} = -\\sum_X g_X\\,(V - E_X) + I_{inj}"}</Equation>

<Prose>with <M>{"C_m"}</M> in µF/cm² and <M>{"I_{inj}"}</M> any current put in from outside. This is the RC step of <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a> with several batteries: with the conductances held constant, the voltage approaches the weighted average of section 4 along an exponential with time constant</Prose>

<Equation>{"\\tau_m = \\frac{C_m}{g_{tot}}, \\qquad R_{in} = \\frac{1}{g_{tot}}"}</Equation>

<Prose>where <M>{"g_{tot}"}</M> is the sum of all open conductances and <M>{"R_{in}"}</M> the input resistance. For a typical neuron, one textbook puts the membrane time constant “in the range of 10ms” [source: <Src id="gerstner">Gerstner et al.</Src>]; the sphere at 10 ms has {f(LK.g_tot_nS, 3)} nS and an input resistance of {f(LK.R_in_MOhm, 0)} MΩ [ours]. Opening <em>any</em> conductance, whatever its reversal potential, lowers the input resistance and shortens the time constant, as a chamber settles faster with any valve open. How the same equation filters a train of inputs is the subject of <a href={systems}>Signals and Systems for Neuroengineering</a>; here <M>{"\\tau_m"}</M> is only a settling time.</Prose>

<ChargingFigure />

<Prose>The drawing switches on a small steady current [choice: one that would raise the leak-only membrane by 4 mV]. With a second conductance equal to the leak added at the resting level, the rise is half as large and twice as fast. Nothing moved at rest, and yet the membrane answers differently.</Prose>

<H2>{"6. Depolarizing, hyperpolarizing, shunting"}</H2>

<Prose><a href={systems}>Signals and Systems for Neuroengineering</a> met the steady state of one excitatory conductance as a failure of linearity. Here is the general form. Let the membrane, without the extra channel, settle at <M>{"V_0"}</M> with total conductance <M>{"g_0"}</M>. Open one more conductance <M>{"g_c"}</M> with reversal potential <M>{"E_c"}</M>. From the weighted average,</Prose>

<Equation>{"V = \\frac{g_0 V_0 + g_c E_c}{g_0 + g_c} = V_0 + \\frac{g_c}{g_0 + g_c}\\,(E_c - V_0)"}</Equation>

<Prose>We call this <strong>the pull rule</strong>: an opened conductance moves the settled voltage <em>from wherever the cell would otherwise be</em> towards its own reversal potential, by the share <M>{"g_c/(g_0 + g_c)"}</M> of the distance. Three cases follow. If <M>{"E_c"}</M> is above <M>{"V_0"}</M>, the opening <strong>depolarizes</strong>; below, it <strong>hyperpolarizes</strong>; equal, it moves nothing. The last case is <strong>shunting</strong>. It still matters: with <M>{"g_c"}</M> open, any other small steady input’s effect is divided by <M>{"1 + g_c/g_0"}</M>, because its current now leaks away through a larger conductance. With <M>{"g_c = g_0"}</M> the response to a steady current is halved exactly; a brief input’s peak is divided by less, {f(brief, 2)} for the input of section 7, because the shunt also shortens the time constant [ours]. One modelling paper states the steady part as established: shunting inhibition “has been shown to have a divisive effect on subthreshold excitatory postsynaptic potential amplitudes” [source: <Src id="holt">Holt and Koch 1997</Src>].</Prose>

<Prose>For steady inputs the pull rule answers the opening question. With the cell held at <M>{"V_0"}</M> just at the mark, an opening with <M>{"E_c"}</M> below the mark pulls it down: it can only prevent a crossing, never cause one. With <M>{"E_c"}</M> above the mark it can only help. That is the mark rule, and it is exact for steady inputs. An opening whose reversal potential lies between rest and the mark depolarizes the resting cell and still hinders. A review of GABA reaches the same conclusion for real cells: a depolarizing GABA response is “not necessarily excitatory”, because its conductance also shunts other inputs [source: <Src id="kilb">Kilb 2021</Src>].</Prose>

<ChannelLab />

<Prose>Try it in the lab: put <M>{"E_c"}</M> at −65 mV and raise the conductance (nothing moves at rest, the time constant falls, the same input rises less); put it a little below the mark and watch a depolarized cell answer the input less high. The lab holds the channel open all the time. Real inputs come and go, and that is the next question.</Prose>

<H2>{"7. When does an opening help? A simulation"}</H2>

<Prose>We simulated one patch of passive membrane [ours]: 0.9 µF/cm², a leak at −65 mV, <M>{"\\tau_m"}</M> = 10 ms (also 20 and 40 ms), an excitatory conductance with reversal potential <M>{"E_e"}</M> = 0 mV rising and falling with time constant <M>{"\\tau_e"}</M> = 2 ms, and an extra opening with time constant 10 ms and reversal potential <M>{"E_c"}</M> [all choices except the capacitance and rest]. Nothing fires: “reaching the mark” means the voltage touches −50 mV. For each case we find the smallest excitatory input that reaches the mark, with and without the opening, and print the <strong>natural log of their ratio</strong>. Positive means the opening hinders (a ratio of 1.22 is a natural log of 0.20); negative means it helps. Cases with a natural log between −0.02 and +0.02 are set aside as “hardly matters”: {cases - taus['10'].n_big} of {cases} at 10 ms.</Prose>

<TrialFigure />

<Prose>The drawing is one trial. The top row is the excitatory input, which always starts at 0; the bottom row is the opening, drawn at the earliest onset of the grid and at 0. The program raises the input until the voltage just touches the mark, once without the opening and once with it, and the ratio of those two inputs is the effect.</Prose>

<Prose>The grid was fixed before the run, on values not used while designing: {grid.E_mV.length} reversal potentials from {f(grid.E_mV[0], 2)} to {f(grid.E_mV[grid.E_mV.length - 1], 2)} mV, opening strengths of {grid.strength_gL.join(', ')} times the leak, and {grid.onset_ms.length} onsets of the opening from {f(grid.onset_ms[0], 1)} to +{grid.onset_ms[grid.onset_ms.length - 1].toFixed(1)} ms relative to the input. In {alone} of the {cases} cases at 10 ms the opening alone carries the voltage to the mark (its reversal potential above the mark and the opening strong), and the input needed falls below 1 % of its usual size.</Prose>

<MapFigure />

<p className="mbx-caption-note">Colour in the map means the sign of the effect: steel where the opening hinders, orange where it helps, grey where it hardly matters; a deeper colour means a larger effect (opening strength 1.4 times the leak, τ<sub>m</sub> 10 ms). These two colours are used only here.</p>

<Prose><strong>The result is where the dividing line lies, in millivolts.</strong> When the opening starts with the input (onset 0, searched directly, not a grid column), the line sits {down(belowMark[0])} to {up(belowMark[1])} mV below the mark, for all four strengths and all three time constants. As the opening moves earlier the line falls: at 10 ms and strength 1.4 it is {f(bo.linear[bo.linear.length - 1], 2)} mV at +2.5 ms, {f(bo.linear[6], 2)} at −7.5 ms, {f(bo.linear[3], 2)} at −22.5 ms and {f(bo.linear[0], 2)} at −37.5 ms. At −37.5 ms it lies {down(aboveRest[0])} to {up(aboveRest[1])} mV above rest over the strengths and time constants, nearer rest than the mark in every case; a slower membrane and a weaker opening bring it closer to rest.</Prose>

<Prose>Why the line moves: section 5’s capacitance. An opening that comes early pulls the resting cell towards <M>{"E_c"}</M> and then closes, but the charge it moved stays on the membrane and drains away only with the time constant. A later input starts from that higher voltage, with no extra conductance left to shunt it. An opening that coincides with the input instead adds its conductance just when the input needs every bit of current, and the mark rule’s steady argument nearly holds.</Prose>

<Table caption={`Share of cases in which each rule names the right sign, ${GRID}, all four strengths; cases with |natural log| below 0.02 set aside [ours]`} headings={['rule (what it is told)', 'membrane time constant 10 ms', 'membrane time constant 20 ms', 'membrane time constant 40 ms']} rows={[
  ['the label rule (only “chloride”)', 'label rule'],
  ['the rest test (which way the opening alone moves the resting cell)', 'rest test'],
  ['the mark rule (the opening’s reversal potential and the mark)', 'mark rule'],
  ['the moment rule (the reversal potential against the voltage the cell would have when the opening peaks)', 'moment rule'],
  ['the two-case rule (the mark rule if the opening peaks within 10 ms of the input, else the rest test)', 'two-case rule'],
  ['the smoothed pull, told the input', 'smoothed pull (told the input)'],
  ['the smoothed pull, from a recording', 'smoothed pull (from a recording)'],
].map(([name, key]) => [name, ...TAUS.map(t => score(t, key).toFixed(3))])} />

<Prose>{GRID[0].toUpperCase() + GRID.slice(1)}, the mark rule beats the rest test at 10 ms ({sc('10', 'mark rule')} against {sc('10', 'rest test')}), ties it at 20 ms ({sc('20', 'mark rule')}) and loses to it at 40 ms ({sc('40', 'mark rule')} against {sc('40', 'rest test')}), because a slow membrane keeps an early opening’s charge longer and moves the line towards rest. The two-case rule, written down before the run as a one-line repair, did not beat the mark rule at 10 ms ({sc('10', 'two-case rule')}). The best simple rule is the moment rule, which compares {MOMENT}: {sc('10', 'moment rule')}, {sc('20', 'moment rule')} and {sc('40', 'moment rule')} at 10, 20 and 40 ms on the same grid, ahead of the mark rule and the rest test at every time constant. It is the pull rule of section 6 applied once, at one instant.</Prose>

<Prose><strong>The smoothed pull</strong> adds the page’s three ideas: at every instant the opening carries current <M>{"g_c(t)\\,(E_c - V_0(t))"}</M> along the path <M>{"V_0(t)"}</M> the cell takes without it, and the membrane smooths that current with its own conductance; the sign at the moment the voltage peaks is the prediction. In symbols, <M>{"C_m\\, d\\delta/dt = -g_0(t)\\,\\delta + g_c(t)\\,(E_c - V_0(t))"}</M>. The form <em>told the input</em> reads <M>{"g_0(t)"}</M>, which includes the excitatory conductance’s time course from the simulation itself, something no recording gives. The form <em>from a recording</em> is told only <M>{"V_0(t)"}</M> and <M>{"\\tau_m"}</M>. Their {share('smoothed pull (told the input)')} and {share('smoothed pull (from a recording)')}, {GRID}, are the simulation scored against its own first-order approximation: they show that the three ideas add up to the result, not anything about real cells.</Prose>

<Prose>The lab below runs the same membrane at the map’s settings (an opening 1.4 times the leak, τ<sub>m</sub> 10 ms, the mark at −50 mV). It gives the input that just reaches the mark without the opening, then gives it again with the opening at the chosen reversal potential and onset; the readout prints the saved run beside the live one, and the map under it outlines the chosen cell.</Prose>

<TimingLab />

<Prose>Move the onset from right to left at a reversal potential a few millivolts below the mark, and watch the same opening turn from hindering to helping.</Prose>

<H2>{"8. What the engineer does differently"}</H2>

<Prose>Back to the chloride channel. A name tells you nothing about the sign of its effect; its reversal potential, where it sits, does. So the engineer measures or estimates the reversal potential in the part of the cell where the channel will be, rather than taking it from a label. A review of chloride regulation reports intracellular chloride falling “from 37 mM at E18, to 12 mM at P16” during development (the species is not stated in the part we read), and that GABA “may still act to reduce postsynaptic activity by shunting” [source: <Src id="hui">Hui et al. 2022</Src>]. With our chosen 120 mM outside, the Nernst equation puts chloride’s reversal potential, at 37 °C, at {f(B.cl_development['37'])} mV with 37 mM inside and {f(B.cl_development['12'])} mV with 12 mM [ours]: a move of {f(B.cl_development['12'] - B.cl_development['37'])} mV between two ages. What moves chloride inside is a pair of transporters in the membrane.</Prose>

<TransporterFigure />

<Prose>Read the patch from the left. NKCC1 carries one sodium, one potassium and two chloride ions into the cell in each cycle: it loads chloride. KCC2 carries one potassium and one chloride ion out: it removes chloride. Which of the two is ahead sets chloride inside; early in development NKCC1 is high and KCC2 low, so chloride inside is high and GABA depolarizes [source: <Src id="kilb">Kilb 2021</Src>], the 37 mM of the first row. On the right is the channel GABA opens, with chloride and bicarbonate both passing; section 9 comes back to bicarbonate. The drawing makes the engineer’s problem concrete: the reversal potential of a chloride channel is not a property of the channel but of the transporters around it, and those differ from one cell, one part of a cell and one age to another.</Prose>

<Prose>Second, a test of an “inhibitory” tool that only looks at the resting voltage cannot see shunting: an opening at the resting level moves nothing at rest and still divides other inputs. Measuring the input resistance as well as the voltage shows it; how that is done with a pipette is the subject of <a href={clamp}>Intracellular Electrophysiology: Current Clamp, Voltage Clamp and Model Validation</a>. Third, the timing of an opening against the input it is meant to oppose decides the sign when its reversal potential lies between rest and the mark. Fourth, where one part of the cell has a different reversal potential, the channel can be kept out of that part: Messier and colleagues report that “Reducing the chloride concentrations in the axon and presynaptic terminals diminished” the release, and that “A novel hybrid somatodendritic targeting motif reduced the GtACR2-induced neurotransmitter release” [source: <Src id="messier">Messier et al. 2018</Src>]. The tools themselves belong to <a href={opto}>Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation</a>.</Prose>

<PlacesFigure />

<Prose>The drawing gathers the first and fourth points. In the neuron, the channel is kept in the soma and dendrites, where it inhibits, and kept out of the axon and terminal, where it drove release. Below it, the same compartment changes with age: as chloride inside falls from 37 to 12 mM, its reversal potential falls with it, so a channel’s sign at one age says nothing about another.</Prose>

<Table caption={`Ways to predict an opening’s effect, and where each is enough [ours, on the simulation of section 7; shares ${GRID}]`} headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads']} rows={[
  ['the label rule', 'the channel’s name', 'reversal potential below the dividing line (always below rest)', `reversal potential above the line: early openings between rest and the mark, and anything above the mark; right in only ${share('label rule')} of cases`],
  ['the rest test', 'one voltage reading with the channel open at rest', `early openings with a slow membrane: ties the mark rule at 20 ms (${sc('20', 'rest test')}) and is ahead at 40 ms (${sc('40', 'rest test')} against ${sc('40', 'mark rule')})`, `shunting (it sees nothing) and openings that coincide with the input; right in ${sc('10', 'rest test')} at 10 ms`],
  ['the mark rule', 'the reversal potential and the mark', `openings that coincide with the input (line within ${up(belowMark[1])} mV of the mark); ${sc('10', 'mark rule')} at 10 ms`, `early openings: the line falls to ${down(aboveRest[0])} to ${up(aboveRest[1])} mV above rest; right in ${sc('20', 'mark rule')} at 20 ms (a tie) and ${sc('40', 'mark rule')} at 40 ms`],
  ['the moment rule', 'the reversal potential, and the voltage the cell would have without the opening when the opening is most open (one recording)', `the best simple rule at every time constant: ${sc('10', 'moment rule')}, ${sc('20', 'moment rule')}, ${sc('40', 'moment rule')}`, `right in ${range('moment rule')[0].toFixed(3)} to ${range('moment rule')[1].toFixed(3)} of cases; it looks at one instant only`],
  ['the smoothed pull', 'reversal potential, timing, the membrane time constant and the path without the opening', `the whole grid (${share('smoothed pull (from a recording)')} from a recording)`, 'it is this model’s own approximation; nothing about real cells'],
  ['try it', 'the channel in place and the input given', 'always right for that site and timing', 'one site and one timing per trial; it does not say why'],
]} />

<H2>{"9. Where the description stops"}</H2>

<Prose>The largest thing left out is the cell’s own voltage-gated channels: our membrane is passive up to the drawn mark, and a real one starts to open sodium channels below it. Second, straight-line currents: rerunning every onset of the grid with a GHK chloride current, matched to the same conductance at −65 mV, moved the dividing line by at most {up(ghkShift, 2)} mV [ours]. Third, one compartment: in a real cell the opening and the input can sit in different places, which is the subject of <a href={cable}>Cable Theory and Multicompartment Neuron Models</a>. Fourth, fixed concentrations: a strong, long chloride current in a thin process could change them; we did not test it. Fifth, GABA-gated channels pass bicarbonate as well as chloride: by one review its permeability is 0.18 to 0.44 of chloride’s and its reversal potential lies near −10 mV, so such a channel reverses above chloride’s own reversal potential [source: <Src id="kilb">Kilb 2021</Src>]; it is not modelled. And every number of the simulation except the capacitance and rest is a choice.</Prose>

<H2>{"10. The answer"}</H2>

<Prose>Does opening a chloride channel always quiet a neuron? <strong>No.</strong> What decides is the channel’s reversal potential where it sits, against the voltage the cell would otherwise have when the channel is open. For an opening that comes with the input, compare it with the mark: in our simulation the line sat {down(belowMark[0])} to {up(belowMark[1])} mV below it. For one that came 37.5 ms earlier, compare it nearly with rest: {down(aboveRest[0])} to {up(aboveRest[1])} mV above. A channel at the resting level halves the steady response to other inputs when its conductance equals the rest of the membrane’s, and a brief input’s peak by less ({f(brief, 2)}), while moving nothing at rest. The simple rules, {GRID}: the label rule {share('label rule')}, the rest test {share('rest test')}, the mark rule {share('mark rule')}. The mark rule is ahead of the rest test at 10 ms ({sc('10', 'mark rule')} against {sc('10', 'rest test')}), they tie at 20 ms ({sc('20', 'mark rule')}), and the rest test is ahead at 40 ms ({sc('40', 'rest test')} against {sc('40', 'mark rule')}). Best of the simple rules is the moment rule, which compares {MOMENT}: {share('moment rule')}, ahead at every time constant.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python and NumPy on one processor thread. <code>byhand.py</code> is the hand arithmetic of sections 1 to 5 and runs in a second. <code>finals.py</code> is the simulation of section 7, in four parts; the last paragraph of this section gives its cost. <code>judge.py</code> reads its results and judges six lines written down before it was run. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="byhand.py" />
<Program file="byhand.stdout.txt" language="text" />
<Program file="finals.py" />
<Program file="finals-tau10.stdout.txt" language="text" />
<Program file="judge.py" />

<Prose>All six lines passed.</Prose>
<Program file="judge.stdout.txt" language="text" />

<Prose>With an ordinary library the same membrane is a few lines: SciPy’s <code>solve_ivp</code> integrates it with its own steps and <code>brentq</code> finds the input that just reaches the mark. For one case of the grid it agrees with our fixed-step program to the printed digits of the effect.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<Prose>The library chooses its steps and controls its own error, which our program does not; in return one run costs thousands of calls of the right-hand side, one case at a time, where our program steps all {cases} cases of the grid together.</Prose>

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 10 processor minutes for the simulation. The four parts that ran to the end used {f(budget.recorded_s / 60, 1)} processor minutes, as printed by the program, and a first run of the last part, stopped by us when the budget was passed, used about 3 more that it never printed: about {Math.round(budget.recorded_s / 60 + 3)} in all. The searches for the dividing line with GHK currents cost about twice our estimate; we asked for more time before running the last part again. The check of the time step was cut from the plan to the 10 ms membrane only: at half the step, every share there was unchanged to three digits and every dividing line to two (the largest change of a natural-log effect was {halfStep.max_abs_effect_change.toExponential(1)}). The design pilots used a different grid; their shares were close to these and are not printed. In the first pilot, openings that came after the input’s peak were in the grid; they cannot matter and every rule was scored wrong there, so the final grid stops at +2.5 ms.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Potassium outside doubles"}</H3>
<Prose>Outside potassium rises from 5 to 10 mM in tissue at 37 °C. What is the new <M>{"E_K"}</M>? With the ratios 1 : 0.05 : 0 of section 3, how far does the GHK resting voltage move? Why less than <M>{"E_K"}</M>?</Prose>
<details><summary>Hint</summary><Prose>Use 26.73 mV for <M>{"k_BT_K/e"}</M> and natural logarithms. In GHK only the potassium terms change.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"E_K"}</M> = 26.73 × ln(10/140) = −70.5 mV, a move of 18.5 mV. GHK: 26.73 × ln((10 + 0.05 × 145)/(140 + 0.05 × 10)) = −56.1 mV, against −65.2 before: 9.1 mV. Rest moves less because sodium’s fixed share of the permeability holds it; it is a compromise, so only part of the change in one ion passes to it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Calcium"}</H3>
<Prose>Calcium: 2 mM outside, 100 nM inside [choices], <M>{"z"}</M> = 2, 37 °C. Find <M>{"E_{Ca}"}</M>, and the millivolts per factor of ten for calcium.</Prose>
<details><summary>Hint</summary><Prose>Convert both concentrations to the same unit first; the charge number divides the factor.</Prose></details>
<details><summary>Solution</summary><Prose>The ratio is 2 × 10⁻³ / 10⁻⁷ = 20 000. <M>{"E_{Ca}"}</M> = (26.727/2) × ln 20 000 = +132.3 mV. Per factor of ten, 26.727 × 2.3026 / 2 = 30.77 mV: half of a singly charged ion’s, because each ion carries twice the charge and needs half the voltage to balance the same concentration ratio.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A cell on paper"}</H3>
<Prose>A cell reads an input resistance of 200 MΩ and a time constant of 20 ms. Find its capacitance. A 2.5 nS conductance with its reversal potential at rest opens and stays open. Find the new input resistance and time constant, and the factor by which a small steady input’s effect shrinks.</Prose>
<details><summary>Hint</summary><Prose>τ = RC gives C. The leak is 1/200 MΩ in nS; conductances side by side add.</Prose></details>
<details><summary>Solution</summary><Prose>C = 20 ms / 200 MΩ = 100 pF. The leak is 5 nS, so the total is 7.5 nS: input resistance 133.3 MΩ, time constant 100 pF / 7.5 nS = 13.33 ms. A small steady input’s effect is divided by 7.5/5 = 1.50. The resting voltage does not move.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Another cell, two timings"}</H3>
<Prose>A cell rests at −70 mV and its mark is at −45 mV; everything else as in section 7 (10 ms, an opening 1.4 times the leak). An opening with reversal potential −55 mV comes 30 ms before an input in one trial, and together with it in another; the input is the one that just reaches the mark without the opening. What do the mark rule and the rest test say in each trial? What does section 7’s result lead you to expect? The lab is set to a different rest and mark, so this one is for the program. Beside <code>finals.py</code>, run <code>import finals as F</code>, <code>F.EL, F.THETA = -70.0, -45.0</code>, <code>m = F.Membrane(10.0)</code>, <code>base = m.needed(0.0, F.EL, 0.0)[0]</code>, and print the natural log of <code>m.needed(1.4 * m.gL, -55.0, onset)[0] / base</code> for <code>onset</code> = −30 and 0.</Prose>
<details><summary>Hint</summary><Prose>The mark rule compares −55 with −45, the rest test with −70, whatever the timing. Section 7’s line sat a little below the mark for a coinciding opening and a few millivolts above rest for an early one.</Prose></details>
<details><summary>Solution</summary><Prose>The mark rule says “hinders” both times; the rest test says “helps” both times. Section 7 suggests the timing decides: together, −55 lies well below a line near the mark, so it hinders; 30 ms early, it lies above a line near rest, so it helps. The program agrees: early, natural log −0.070 (the input needed falls by a factor of 0.933, helps); together, +0.105 (a factor of 1.110, hinders). The dividing line in this cell lies at −59.42 mV for the early opening and −48.30 mV for the coinciding one. Each simple rule is wrong in one of the two trials.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Why the shortcut fails"}</H3>
<Prose>Explain in two or three sentences why putting permeability ratios into the conductance-weighted average gives the wrong resting voltage, and give one condition under which the ratio of two ions’ chord conductances would equal the ratio of their permeabilities.</Prose>
<details><summary>Hint</summary><Prose>What else, besides how easily an ion crosses, sets how much current it carries? Look at the GHK current at a voltage where the exponential is 1.</Prose></details>
<details><summary>Solution</summary><Prose>A permeability says how easily one ion crosses; the current also depends on how many ions there are on each side to carry it, and through the GHK current on the voltage. So a conductance is permeability times a factor set by the concentrations and the voltage, and that factor differs between ions (more so the more their concentrations differ across the membrane). The ratios agree when that factor is the same for both ions: for example, two ions with the same charge and the same concentration as each other, equal inside and outside; their GHK currents are then straight lines through zero with slopes in proportion to their permeabilities.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch2.S1.html"><em>Neuronal Dynamics</em>, chapter 2.1</a>. The Nernst potential and the ion pumps, free online; chapter 1.3 has the passive membrane.</li>
<li>Alvarez and Latorre (2017), <a href="https://doi.org/10.1085/jgp.201711839">The enduring legacy of the constant-field equation in membrane ion transport</a>, <em>Journal of General Physiology</em> 149:911. Where GHK comes from, what it assumes and where it fails.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except where an entry gives 29 December 2026.</Prose>
<ul>
<li id="ref-nist">NIST, <a href="https://physics.nist.gov/cgi-bin/cuu/Value?f">Faraday constant</a> and <a href="https://physics.nist.gov/cgi-bin/cuu/Value?r">molar gas constant</a>, CODATA 2022: 96 485.332 12… C mol⁻¹ and 8.314 462 618… J mol⁻¹ K⁻¹, both exact.</li>
<li id="ref-gerstner">Gerstner and colleagues, <em>Neuronal Dynamics</em>, online chapters <a href="https://neuronaldynamics.epfl.ch/online/Ch2.S1.html">2.1</a> and <a href="https://neuronaldynamics.epfl.ch/online/Ch1.S3.html">1.3</a>: mammalian sodium and potassium concentrations, E<sub>Na</sub> about +67 mV and E<sub>K</sub> about −83 mV “at room temperature”, rest about −65 mV, the time constant “in the range of 10ms”.</li>
<li id="ref-alvarez">Alvarez and Latorre (2017), <a href="https://doi.org/10.1085/jgp.201711839"><em>Journal of General Physiology</em> 149:911–920</a>: the assumptions of the constant-field equation, quoted from Hodgkin and Katz (1949); failure modes of the equation; rectification from unequal concentrations.</li>
<li id="ref-hk">Hodgkin and Katz (1949), <em>The effect of sodium ions on the electrical activity of the giant axon of the squid</em>, Journal of Physiology 108:37–77, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1392331/">scanned on PMC</a>. Read 29 December 2026 on the page images of pages 68–69: the resting ratios 1 : 0.04 : 0.45 and the active ratios 1 : 20 : 0.45, “found by trial and error”, and values more than 50 % different fitting seriously worse.</li>
<li id="ref-ermentrout">Ermentrout, course notes “passive2” (1998), <a href="https://sites.pitt.edu/~phase/bard/bardware/classes/passive2/node3.html">ionic basis of the resting potential</a>: squid concentrations (our reading of the worked sum), ratios 1 : 0.03 : 0.1 giving −70 mV and 1 : 15 : 0.1 giving +44 mV.</li>
<li id="ref-gentet">Gentet, Stuart and Clements (2000), <a href="https://doi.org/10.1016/S0006-3495(00)76293-X"><em>Biophysical Journal</em> 79:314</a>: 0.9 µF/cm² in three kinds of neuron, as used by the module’s opening lesson.</li>
<li id="ref-forrest">Forrest (2014), <a href="https://doi.org/10.3389/fphys.2014.00472">The sodium-potassium pump is an information processing element in brain computation</a>, <em>Frontiers in Physiology</em> 5:472: the pump’s exchange of three sodium for two potassium per ATP, electrogenic.</li>
<li id="ref-messier">Messier, Chen, Cai and Xue (2018), <a href="https://doi.org/10.7554/eLife.38506">Targeting light-gated chloride channels to neuronal somatodendritic domain reduces their excitatory effect in the axon</a>, <em>eLife</em> 7:e38506. Read 29 December 2026 in full on <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6130974/">PMC</a>: layer 2/3 pyramidal cells of mouse cortex; GtACR2 inhibited spiking at the soma, but light caused transmitter release onto neighbours; lowering chloride in the axon and terminals reduced the release; a somatodendritic targeting motif reduced it.</li>
<li id="ref-hui">Hui, Chater, Goda and Tanaka (2022), <a href="https://doi.org/10.3389/fnmol.2022.893111">How staying negative is good for the (adult) brain</a>, <em>Frontiers in Molecular Neuroscience</em> 15:893111. The first third of the text read.</li>
<li id="ref-holt">Holt and Koch (1997), <a href="https://doi.org/10.1162/neco.1997.9.5.1001">Shunting inhibition does not have a divisive effect on firing rates</a>, <em>Neural Computation</em> 9:1001–1013. Abstract, from the Caltech repository.</li>
<li id="ref-kilb">Kilb (2021), <em>When are depolarizing GABAergic responses excitatory?</em>, Frontiers in Molecular Neuroscience 14:747835, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8651619/">full text on PMC</a>. Read 29 December 2026: NKCC1 loads chloride (one sodium, one potassium, two chloride per cycle) and KCC2 extrudes it (one potassium, one chloride); high NKCC1 and low KCC2 early in development raise chloride inside; depolarizing GABA is “not necessarily excitatory” because of shunting; bicarbonate carries 0.18 to 0.44 of the chloride permeability, with its reversal potential near −10 mV.</li>
<li id="ref-henley">Henley (2021), <a href="https://openbooks.lib.msu.edu/neuroscience/chapter/membrane-potential/"><em>Foundations of Neuroscience</em>, chapter “Membrane Potential”</a>, Michigan State University open textbook. Read 29 December 2026, Table 3.1, “a typical neuron at rest”: chloride 150 mM outside and 13 mM inside, given as −65 mV; no species or cell type named.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now compute a reversal potential with its temperature and logarithm stated, explain why charging the membrane leaves the gradient almost untouched, use the GHK voltage equation and say what it assumes, write a channel’s current as conductance times driving force with the outward-positive sign, find the parallel-conductance resting voltage, and say why permeability ratios do not go into it. You can give a membrane’s time constant and input resistance from its conductances, and use the pull rule to sort an opening into depolarizing, hyperpolarizing and shunting.</Prose>
<Prose>And you can say which simple rule is enough where, on our simulation and {GRID}: the label rule {share('label rule')}; the rest test {share('rest test')}, and blind to shunting; the mark rule {share('mark rule')}, enough for openings that coincide with the input (line {down(belowMark[0])} to {up(belowMark[1])} mV below the mark); the two tie at 20 ms ({sc('20', 'mark rule')}) and the rest test is ahead at 40 ms ({sc('40', 'rest test')} against {sc('40', 'mark rule')}). For early openings the line falls to {down(aboveRest[0])} to {up(aboveRest[1])} mV above rest. The moment rule, which compares {MOMENT}, is the best simple rule: {share('moment rule')}.</Prose>
<Prose>In one line, that is the moment rule: ask where the voltage would be without the channel when the channel is most open, then which way the channel pulls it from there ({share('moment rule')} on our grid).</Prose>
<Prose>One question is left. Holt and Koch report that shunting, divisive below threshold, has “a subtractive effect on the firing rate in most circumstances”, because firing “effectively clamps the somatic membrane potential”. That needs a membrane that fires. Every conductance on this page was opened by hand and the mark was painted on the wall. What opens sodium channels by itself when the voltage reaches the mark, what closes them again, and how much of that does a leaky integrator with a drawn threshold keep? The equation of section 5 is already the part of that integrator below the mark; <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> adds what happens at and after it. Also from here: <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> for inputs in different places, <a href={clamp}>Intracellular Electrophysiology: Current Clamp, Voltage Clamp and Model Validation</a> for measuring these quantities, <a href={cellBiology}>Neural Cell Biology</a> for the tissue’s total power and the heat it becomes, and <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a> for the equation of section 5 in general.</Prose>
</section>
</div>,
};

export default lessonDefinition;
