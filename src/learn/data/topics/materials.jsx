import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, BeamFigure, BedFigure, BucklingFigure, CircuitFigure, DesignTreeFigure, FailureMapFigure, LadderFigure, ProbeFigure, ReadingsFigure, sig, SpectraFigure, WindowFigure } from '../../components/lesson-labs/materials-reading-flow/MaterialsFigures.jsx';
import { BendLab, SpectrumLab } from '../../components/lesson-labs/materials-reading-flow/MaterialsLabs.jsx';
import { Table } from '../../components/lesson-labs/materials-reading-flow/MaterialsShared.jsx';
import { bend, lab, lines, readings, run } from '../materials-results.js';
import { barrese, guljakow, sankar, sohal, stillerDevices, stillerRho, thelin, weltman } from '../materials-sources.js';
import { InterfaceTimeFigure, ShuttleFigure } from '../../components/lesson-labs/materials-reading-flow/MaterialsRigFigures.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/materials/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), interfaces = topic('electrode-tissue-interfaces-impedance-and-electrochemistry'), circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), systems = topic('signals-and-systems-for-neuroengineering'), repair = topic('neural-development-injury-and-repair-as-engineering-constraints'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), ode = topic('ordinary-differential-equations-linear-systems'), complex = topic('complex-numbers-fourier-laplace-transforms'), amplifiers = topic('biopotential-amplifiers-analog-front-ends-and-adc-design'), packaging = topic('neural-device-packaging-reliability-and-design-verification'), intracranial = topic('intracranial-recording-ecog-depth-electrodes-and-high-density-probes'), tissueEng = topic('neural-tissue-engineering-organoids-and-biohybrid-interfaces');

/* Every computed or simulated number is read from the data modules and rounded once, here. */
const D = Object.fromEntries(bend.designs.map(d => [d.name, d]));
const SI = D['silicon shank 15 × 100 µm'], PI = D['polyimide shank 15 × 100 µm'], PI5 = D['polyimide shank 5 × 100 µm'], CF = D['carbon fibre 7 µm'], W50 = D['tungsten wire 50 µm'];
const K1 = 'about 1 kPa', K2 = '0.1 MPa';
const mm = v => `${Number((v * 1e3).toPrecision(3))} mm`;
const um = v => `${(v * 1e6).toFixed(2).replace('-', '−')} µm`;
const mN = v => `${sig(v * 1e3)} mN`;
const slipRow = L => bend.slip_table.find(r => r.L === L);
const W = bend.window;
const M3 = bend.M3[`${K1}|c_w=1`];
const R = readings.default, days = ['30', '60', '90', '120', '180'];
const cell = (s, d, k) => readings[s][d][k].mean;
const pm = c => `${acc(c.mean)} ± ${acc(c.half)}`;
const sgn = c => `${c.mean < 0 ? '−' : '+'}${acc(Math.abs(c.mean))} ± ${acc(c.half)}`;
const range = (s, k) => { const v = days.map(d => cell(s, d, k)); return [Math.min(...v), Math.max(...v)]; };
const [k1Lo, k1Hi] = range('default', '1 kHz below day one'), [lowLo, lowHi] = range('default', 'lowest frequency below day one'), [allLo, allHi] = range('default', 'all frequencies, logistic');
const [roLo, roHi] = range('rough_off', 'lowest frequency below day one'), [limLo, limHi] = range('default', 'limit: all frequencies and the hidden roughening');
const L1 = lines.L1.cells, L2 = lines.L2.cells, L3 = lines.L3.cells;
const l3Lo = Math.min(...Object.values(L3)), l3Hi = Math.max(...Object.values(L3));
const l5 = Object.values(lines.L5.cells), l5Lo = Math.min(...l5), l5Hi = Math.max(...l5);
const minutes = (run.cpuSeconds / 60).toFixed(1);
const cancel = lab.cancel;
const SETTING_NAMES = [
  ['default', 'as described'], ['rough_off', 'no roughening'], ['fmax_2k', 'measured only up to 2 kHz'], ['noise_0.01', 'scatter 1 %'], ['noise_0.10', 'scatter 10 %'],
  ['leak_0.2', 'cracks smaller (median 0.2)'], ['leak_1.0', 'cracks larger (median 1.0)'], ['enc_30k', 'encapsulation 30 kΩ'], ['enc_300k', 'encapsulation 300 kΩ'],
  ['share_0.25', 'a quarter of electrodes crack'], ['share_0.75', 'three quarters crack'], ['label_0.05', 'failed from 0.05 tip areas'], ['label_0.2', 'failed from 0.2 tip areas'], ['nfreq_25', '25 frequencies instead of 13'],
];

export default {
  title: 'Neural Interface Materials, Mechanics and Foreign-Body Response',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="mat-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Electrode-Tissue Interfaces, Impedance and Electrochemistry (the four circuit elements this page needs are repeated here in one box); Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier. The beam equation uses Ordinary Differential Equations & Linear Systems; the impedance algebra uses Complex Numbers, Fourier & Laplace Transforms.">Learn what about a probe decides how hard a moving brain is pushed, why the gentle probe is the hard one to put in, and which outside measurement tells that a probe has started to fail</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 and skip the parts marked “Deeper”. The sweep table in section 6 can be skimmed; nothing later needs its rows.</Prose>

<H2>{"1. A cane in a mudflat"}</H2>

<Prose>A ranger marks a channel in a tidal mudflat with a cane pushed into the mud and lashed to a boardwalk. With every wave the mud sways sideways. A broom handle lashed to the boardwalk does not sway: the mud grinds a hollow around its whole buried length. A thin garden cane bends with the mud a short way below the boardwalk and rides with it further down. A cane left unlashed sways with the mud and grinds nothing. But a cane thin enough to ride with the mud folds when the ranger pushes it in, so she pushes it in inside a pipe and pulls the pipe out. Over months weed crusts the cane, its varnish cracks and water reaches the wood, and its foot frays. The ranger can only tap the cane from the boardwalk and listen.</Prose>

<Prose>A probe in the brain is that cane. Silicon is about a hundred million times stiffer than brain, so the obvious move is to build the probe from something soft. An engineer choosing a material and a shape for a probe that must work for months wants to know three things: <strong>what about the probe decides how hard the tissue is pushed, can the gentler probe still be put in, and once it is in, how would anyone know from the outside which part has started to fail?</strong></Prose>

<Prose><strong>Nothing on this page is a claim about a device’s safety, a treatment or any patient, and nothing here is a recipe for making or implanting anything.</strong> The mudflat is a picture with invented numbers. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, with what it was measured in; <strong>[choice]</strong> for a value we picked; <strong>[ours]</strong> for a calculation or simulation of ours. The three are never mixed in one sentence.</Prose>

<Prose>In brief. <strong>Stiffness, not softness, is the number</strong>: a shank’s resistance to bending is its material’s modulus times the cube of its thickness, so a thin carbon fibre bends as easily as a thick polymer. A simple number, the tip stiffness, ranks our seven designs almost exactly as our full model does ({acc(M3['tip stiffness'])} on a rank scale where 1 is the same order), while the modulus alone ranks them much worse ({acc(M3['modulus rule'])}; we had written beforehand that it would score at most .600, and that line failed: the modulus rule is poor, but less poor than we expected). <strong>A shank slides against tissue over about one “bending length”</strong>, which grows only with the fourth root of stiffness, and an untethered probe rides with the brain whatever it is made of. <strong>The same stiffness decides whether a shank can be pushed in</strong>, and the ratio between the two contains no material at all. Over months probes fail at connectors, in the tissue and in their insulation. In our simulation of wire electrodes, the usual habit of <strong>watching the impedance at 1 kHz tells a cracked insulation barely</strong> (balanced accuracy {acc(k1Lo)} to {acc(k1Hi)}, where a coin scores .500), the <strong>impedance at 10 Hz tells it better</strong> ({acc(lowLo)} to {acc(lowHi)}), and all frequencies together best ({acc(allLo)} to {acc(allHi)}), at the price of electrodes inspected after removal to learn from. Something cheaper did not come close: the best rule on two readings stayed {acc(lines.L6.value)} behind on day 180, a line written beforehand that failed.</Prose>

<H2>{"2. Where a probe fails"}</H2>

<Prose>The tissue’s side of this story is told in <a href={glia}>Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier</a>: microglia react at once, astrocytes form a shell in the 50–150 µm around the probe within weeks, fewer neuron bodies are counted within 50 µm, and the number of cells a recording shows can fall over months. That page also shows that a falling count alone does not say why. This page adds the device’s side. A probe can fail in four kinds of place: in the <strong>tissue</strong>, in its <strong>materials</strong> (insulation, recording sites), in its <strong>mechanics</strong> (how it moves against the tissue), and at its <strong>connectors</strong>.</Prose>

<Prose>One study followed {barrese.arrays} silicon arrays of the Utah type in {barrese.monkeys} rhesus macaques for up to {barrese.maxDays} days <Src id="barrese">Barrese et al. 2013, abstract</Src>. {barrese.failed} arrays failed completely, after a median of {barrese.failMedian} days (mean {barrese.failMean}); {barrese.withinYear}% of failures came within a year; the commonest class was acute mechanical failure ({barrese.acuteMechanical}%), mostly at connectors ({barrese.connectors}% of those). Failures visible as biology made up {barrese.biological}%, the commonest a growth of the brain’s coverings that lifted the array off the tissue ({barrese.meningeal}% of arrays). The drawing places these failures on one probe.</Prose>

<FailureMapFigure />

<Prose>Read it from the top: the connector above the skull, the coverings under the array, the insulation along the shank, the tissue around it and the recording site at the tip. The mechanical place, how the shank moves against the tissue, is where the choice of material enters first.</Prose>

<H2>{"3. Stiff, soft, and the shape between"}</H2>

<Prose>The mudflat has two numbers for “stiff”. The broom handle’s wood is a stiff material; the cane is thin. Engineers keep them apart. <strong>Young’s modulus</strong>, written <em>Y</em> (unit pascal, Pa = N/m²), belongs to the material: the stress needed for a given stretch. The <strong>stiffness</strong> of a part belongs to the material and its shape together.</Prose>

<Prose>Bend a shank and look at a cut across it, as in the drawing. The middle line does not stretch. Material above it is stretched and material below it squeezed, by an amount that grows with the distance from the middle line. Each slice pushes back with stress = <em>Y</em> × stretch, and its push turns the shank with a lever as long as its distance. Distance enters twice, and the slice’s own share of the thickness a third time: that is why thickness enters the stiffness cubed. Adding up the slices gives the <strong>second moment of area</strong> <em>J</em><sub>s</sub> (m⁴), and the shank’s resistance to bending is the product <em>Y J</em><sub>s</sub> (N m²):</Prose>

<Equation>{'J_s = \\frac{b_s h_s^3}{12}, \\qquad J_s = \\frac{\\pi D_s^4}{64}'}</Equation>

<Prose>The first is for a rectangle of width <em>b</em><sub>s</sub> and thickness <em>h</em><sub>s</sub> in the bending direction, the second for a round wire of diameter <em>D</em><sub>s</sub>.</Prose>

<BeamFigure />

<Prose>Pushed sideways at its free end, a shank of length ℓ<sub>s</sub> clamped at the other end gives way like a spring of <strong>tip stiffness</strong></Prose>

<Equation>{'k_{\\rm tip} = \\frac{3\\,Y J_s}{\\ell_s^{3}} \\quad (\\text{N/m})'}</Equation>

<Prose>[standard beam theory: small bending, a material that springs back, the same cut along the whole shank]. Now compare. A carbon fibre 7 µm across, of modulus 234 GPa, has <em>Y J</em><sub>s</sub> = {sig(CF.YJ)} N m²; a polyimide shank 15 × 100 µm of 2.5 GPa has {sig(PI.YJ)} N m² [ours]. The moduli differ {Math.round(234 / 2.5)}-fold; the bending stiffnesses {(PI.YJ / CF.YJ).toFixed(1)}-fold, and the stiff material bends more easily. Halving a shank’s thickness divides its tip stiffness by 8.</Prose>

<Prose>Does the tissue care which number? A meta-analysis gathered ten devices from nine studies that reported the material, the size and the tissue around the probe, and computed each device’s tip stiffness with the formula above <Src id="stiller">Stiller et al. 2018</Src>. The drawing lists the ten twice, ordered by modulus and ordered by tip stiffness, with lines joining each device.</Prose>

<LadderFigure />

<Prose>The lines cross: carbon fibre, among the stiffest materials, is among the least stiff devices; the 200 µm steel wire and the bundle of tungsten wires stay at the top of both. Against the tissue scored from the published pictures within 50 µm of the device, the tip stiffness followed the astrocyte marker (GFAP) with Spearman’s ρ = {stillerRho.gfap.stiffness[0]} and the neuron marker (NeuN) with ρ = {stillerRho.neun.stiffness[0]}; the modulus alone gave {stillerRho.gfap.modulus[0]} (p = {stillerRho.gfap.modulus[1]}) and {stillerRho.neun.modulus[0]}, the cross-section alone {stillerRho.gfap.area[0]} and {stillerRho.neun.area[0]}, none of them significant <Src id="stiller">Stiller et al. 2018, Table 2; {stillerRho.gfap.n} devices for GFAP, {stillerRho.neun.n} for NeuN</Src>. Outcomes “appeared to level off” near 0.01 to 0.1 N/m in the authors’ words.</Prose>

<Prose>Read it with its conditions. This is a correlation across studies, not an experiment: the devices differ in species, implant time (1 to 12 weeks), insertion, tethering and staining, ten points carry it, and stiffness and size travel together. It points the same way as the arithmetic, and it is the strongest comparison of its kind we read. <strong>The first simple rival, the modulus rule (“softer is better”), is wrong as a ranking</strong>; the tip stiffness is a simple number that does far better. In the mudflat: the wood matters less than how thick the cane is.</Prose>

<H2>{"4. A shank in a moving brain"}</H2>

<Prose>A number for a probe on a bench is not yet a probe in a brain. The brain moves inside the skull with breath and heartbeat, and a review reports that probes move “2–25 µm during respiration and 1–3 µm during cardiac pumping” <Src id="weltman">as reported by Weltman et al. 2016, from a conference paper by Muthuswamy and colleagues (2003) that we could not read</Src>. A direct measurement agrees in size: in six anaesthetised rats, the surface of the cortex moved against a fixed implant by 10–30 µm with each breath and 2–4 µm with each heartbeat, less with the dura left in place <Src id="gilletti">Gilletti and Muthuswamy 2006, abstract</Src>. A shank fixed to the skull meets that motion along its whole length.</Prose>

<ProbeFigure />

<Prose>In the drawing, the tethered shank on the left is held at the skull while the cortex moves, so the two slide against each other, most of all just under the dura. The untethered shank on the right rides with the cortex. To say how much a shank slides, we need a picture of the tissue around it.</Prose>

<H3>{"The simplest bed that has a length scale"}</H3>

<Prose>Picture the tissue as springs joining the shank to the brain all along its length, <em>k</em><sub>w</sub> newtons per metre of displacement for each metre of shank (unit Pa), and let the brain move sideways by δ<sub>b</sub> relative to the skull. Call the <strong>slip</strong> ζ(<em>x</em>) the brain’s position minus the shank’s at depth <em>x</em> below the tether. The shank bends where the springs pull on it. Balancing the springs’ pull against the bending of each short piece gives a fourth-order equation; <a href={ode}>Ordinary Differential Equations &amp; Linear Systems</a> explains how such equations are solved with exponentials:</Prose>

<Equation>{'Y J_s\\,\\zeta\'\'\'\'(x) + k_w\\,\\zeta(x) = 0'}</Equation>

<Equation>{'\\zeta(0)=\\delta_b,\\quad \\zeta\'(0)=0,\\quad \\zeta\'\'(\\ell_s)=0,\\quad \\zeta\'\'\'(\\ell_s)=0'}</Equation>

<Prose>The first two conditions say the shank is clamped at the tether (it neither moves nor turns there, so the slip equals the brain’s whole movement); the last two that the tip is free. Measure depth in units of the <strong>bending length</strong></Prose>

<Equation>{'\\ell_{\\rm bend} = \\left(\\frac{4\\,Y J_s}{k_w}\\right)^{1/4}'}</Equation>

<Prose>and the equation becomes ζ'''' + 4ζ = 0 in the variable <em>x</em>/ℓ<sub>bend</sub>, whose solutions are e<sup>±<em>x</em>/ℓ<sub>bend</sub></sup> times cos or sin of <em>x</em>/ℓ<sub>bend</sub>. Four conditions fix four coefficients. Nothing else is left: <strong>the slip as a share of δ<sub>b</sub> depends only on how many bending lengths long the shank is</strong>.</Prose>

<div className="mat-statement">
<Prose><strong>Statement, with its conditions.</strong> For a shank clamped at a tether and free at its tip, in tissue pictured as springs <em>k</em><sub>w</sub> = <em>c</em><sub>w</sub> <em>Y</em><sub>t</sub> (<em>Y</em><sub>t</sub> the brain’s modulus), ζ/δ<sub>b</sub> is a function of ℓ<sub>s</sub>/ℓ<sub>bend</sub> alone [ours, exact; checked against a finite-difference solution to {sig(Math.max(...bend.fd_checks.map(c => c.max_gap)), 2)}]. It holds for small bending, uniform sideways brain motion, a clamped tether and a linear bed. The bed is <strong>the simplest bed that has a length scale</strong>, our [choice]: no shear between neighbouring layers of tissue, no slow give (the tissue is not viscoelastic here), and motion slow enough to treat as still (<strong>quasi-static: not tested</strong>). The factor <em>c</em><sub>w</sub> is a [choice] between 1 and 3, with no source read for it; across that range ℓ<sub>bend</sub> moves only by 3<sup>1/4</sup> = {(3 ** 0.25).toFixed(2)}.</Prose>
</div>

<BedFigure />

<Table caption="Slip along a tethered shank, as a share of the brain’s movement [ours, exact]" headings={['shank length ÷ bending length', 'slip at the tip, as a share of the brain’s movement', 'mean slip over the shank, as a share of the brain’s movement']} rows={[0.5, 1, 2, 4, 6].map(L => [String(L), acc(slipRow(L).tip).replace(/^\./, '0.').replace(/^−\./, '−0.'), acc(slipRow(L).mean).replace(/^\./, '0.')])} />

<Prose>In the drawing and the table: a shank shorter than its bending length slips by nearly δ<sub>b</sub> along its whole length, like the broom handle. A shank several bending lengths long bends with the brain a short way below the tether and rides with it further down, like the garden cane; its tip even overshoots a little (the small negative values). The mean slip over the shank falls at every one of {bend.monotone.steps} steps from 0.25 to 8 bending lengths, from {acc(bend.monotone.first).replace(/^\./, '0.')} to {acc(bend.monotone.last).replace(/^\./, '0.')} [ours]. Two lessons follow. <strong>The tether always slips by the brain’s whole movement</strong>: a compliant shank moves the problem to the entry point; it does not remove it. And because of the fourth root, a 72-fold softer material, polyimide instead of silicon in the same shape, shortens the bending length only {bend.M1.toFixed(2)}-fold [ours, exact].</Prose>

<Prose>The brain’s own modulus decides a great deal, and the review we read gives two figures for it: “around 10−6 GPa”, which is about 1 kPa, and “in rats can range from 0.1 to 1.2 MPa” <Src id="weltman">Weltman et al. 2016</Src>, 100 to 1,200 times apart. A study that indented thick fresh slices with a flat punch (192 tests) found 1.389 kPa in grey matter and 1.895 kPa in white <Src id="budday">Budday et al. 2015, abstract</Src>, close to the lower figure; the method and the preparation move such numbers, which is one reason the review’s two figures differ. We give no default. Between 1 kPa and 0.1 MPa every bending length shrinks by 100<sup>1/4</sup> = {(100 ** 0.25).toFixed(2)}, far more than the bed factor moves it. Seven shanks, 2 mm long, at both figures, with δ<sub>b</sub> = 10 µm [choice, inside the reported 2–25 µm] and <em>c</em><sub>w</sub> = 1:</Prose>

<Table caption={<>Seven 2 mm shanks at the two reported brain moduli, δ<sub>b</sub> = 10 µm, <em>c</em><sub>w</sub> = 1 [ours, exact; shapes are choices]</>} headings={['design', 'bending length, brain about 1 kPa', 'mean slip, about 1 kPa', 'bending length, brain 0.1 MPa', 'mean slip, 0.1 MPa', 'tip stiffness (N/m)']} rows={bend.designs.map(d => [d.name, mm(d.brain[K1].l_bend), um(d.brain[K1].mean_slip), mm(d.brain[K2].l_bend), um(d.brain[K2].mean_slip), sig(d.k_tip)])} />

<Prose>At about 1 kPa the silicon shank is {acc(SI.brain[K1].ratio).replace(/^\./, '0.')} bending lengths long and slips {um(SI.brain[K1].mean_slip)} on average; at 0.1 MPa it is {SI.brain[K2].ratio.toFixed(2)} bending lengths long and slips {um(SI.brain[K2].mean_slip)}. So “silicon is rigid in brain” holds at the softer figure and not at the stiffer one: the uncertainty about brain tissue, not the probe, changes that verdict. The order of the seven designs does not change. Which simple number would have ranked them? Over the seven designs at lengths 1, 2 and 4 mm (21 shanks), the rank correlation with the mean slip is {acc(M3['modulus rule'])} for the modulus rule, {acc(M3['area rule'])} for <strong>the area rule</strong> (“thinner is better”, by cross-section), {acc(M3['tip stiffness'])} for <strong>the tip stiffness</strong>, and 1 for the bending length per shank length, which is a check by construction, since the slip is a function of it alone [ours; Spearman’s correlation, tied values given their average rank]. We had written beforehand that the tip stiffness would reach at least .900 (it did) and the modulus rule at most .600: <strong>that part failed</strong>, at {acc(M3['modulus rule'])}. The modulus rule is far behind the tip stiffness, but not as far as we expected. The tip stiffness differs from that check only through <em>k</em><sub>w</sub>ℓ<sub>s</sub>, and these ranks are the same at both brain moduli and every <em>c</em><sub>w</sub>, because both scale every bending length alike. The simple rival nearly wins.</Prose>

<Prose>Neither figure stays put next to a probe. The tissue that touches it is healing, and one study measured how its stiffness changes.</Prose>

<InterfaceTimeFigure />

<Prose>Read the boxes left to right on the true time axis. On the day of implanting, the tissue against the electrode was 4.1–7.8 kPa; after four weeks, 24–44.9 kPa; after six to eight weeks, 6.8–33.3 kPa in six of seven animals <Src id="sridharan">Sridharan et al. 2013, abstract</Src>. The dashed line, slices of brain measured another way, sits near 1.4 kPa. So the bed a shank lies in stiffens several-fold over the first month as the scar forms, between the review’s two figures, and the bending length shrinks with it by the fourth root. The same study found that stresses from the brain’s own movement made up 12–55% of the steady stress on the electrode on the first day and 4–10% after six to eight weeks <Src id="sridharan">Sridharan et al. 2013, abstract</Src>.</Prose>

<Prose>Try it. The lab draws the slip along a shank at both brain moduli, with its bending length, tip stiffness and buckling load (the next section explains the last).</Prose>

<BendLab />

<Prose>Set “Tethered” to no: the curves lie flat at zero: in this picture an unlashed shank does not slip at all. One study tested tethering directly. In 24 rats, each carrying one implant fixed to the skull and one separated from it, the tethered implants gave a stronger astrocyte reaction (GFAP: F(1,{thelin.df}) = {thelin.gfapTether[0]}, partial η² = {thelin.gfapTether[1]}) and microglial reaction, and implants of 50 µm less than of 200 µm (GFAP η² = {thelin.gfapSize[1]}); “Fixation mode did not affect the density of neurons” <Src id="thelin">Thelin et al. 2011; stainless-steel implants without electronics, 6 and 12 weeks</Src>. Two cautions. The tethered implants were {thelin.tetheredMm} mm long and the untethered {thelin.untetheredMm} mm, so length travels with tethering. And {thelin.df} degrees of freedom from {thelin.rats} rats mean that sections or regions, not animals, were counted as samples; section 5 draws that design. In the mudflat: the unlashed cane grinds nothing. The probe still has to get in.</Prose>

<H2>{"5. Getting in: the insertion window"}</H2>

<Prose>Pushed from its end, a straight shank stays straight until the push reaches a critical load, then bows sideways and folds: it <strong>buckles</strong>. Euler’s formula gives that load, <em>P</em><sub>cr</sub>, from the same bending stiffness and the free length, scaled by an effective-length factor <em>K</em><sub>e</sub> that depends on how the two ends are held. The drawing shows the four usual cases.</Prose>

<BucklingFigure />

<Equation>{'P_{\\rm cr} = \\frac{\\pi^2\\,Y J_s}{(K_e\\,\\ell_s)^2}'}</Equation>

<Prose>with <em>K</em><sub>e</sub> = 0.5 for a shank clamped at both ends, 0.7 clamped at one and pinned at the other, 1 pinned at both, and 2 clamped at one end and free at the other.</Prose>

<Prose>A review writes it for a rectangular shank as π²<em>Y b h</em>³/(5.88 ℓ²), which is <em>K</em><sub>e</sub> = 0.7 (0.7² × 12 = 5.88) <Src id="weltman">Weltman et al. 2016</Src>. Now divide by the tip stiffness of section 3. <em>Y J</em><sub>s</sub> cancels:</Prose>

<Equation>{'\\frac{P_{\\rm cr}}{k_{\\rm tip}} = \\frac{\\pi^2\\,\\ell_s}{3\\,K_e^2}'}</Equation>

<Prose><strong>No material and no cross-section is left</strong>, only the free length and how the ends are held [ours, exact; bend.py confirms it for every design and support to a relative {sig(bend.M2_worst_rel_gap, 2)}]. For a 2 mm shank held clamped-pinned the ratio is {W['2mm_K0.7'].ratio_mm.toFixed(1)} mm: a shank with tip stiffness 0.1 N/m buckles at {mN(W['2mm_K0.7']['P_at_0.1'])}, one of 0.01 N/m at {mN(W['2mm_K0.7']['P_at_0.01'])}; held clamped-free, at {mN(W['2mm_K2.0']['P_at_0.1'])} and {mN(W['2mm_K2.0']['P_at_0.01'])}. The review reports forces to enter rat cortex of {weltman.penSilicon[0]} to {weltman.penSilicon[1]} mN for silicon probes through the pia (mean {weltman.penSilicon[2]}), {weltman.penW50[0]} ± {weltman.penW50[1]} mN for tungsten 50 µm and {weltman.penW150[0]} ± {weltman.penW150[1]} mN for 150 µm, and “orders of magnitude larger” with the dura present <Src id="weltman">as reported by Weltman et al. 2016; rat; the primary papers not read by us</Src>.</Prose>

<WindowFigure />

<Prose>In the drawing both straight lines hold for any material. The salmon band marks the reported forces, the blue band the tip stiffness where the meta-analysis saw outcomes level off. For the reported probe sizes (50 µm and more) and rat cortex with the dura absent: held clamped-pinned, a 2 mm shank in the blue band buckles at up to {mN(W['2mm_K0.7']['P_at_0.1'])}, so the solid line enters the salmon band from a tip stiffness of about 0.04 N/m and is inside it at the band’s stiff edge (0.1 N/m), below it for softer shanks; held clamped-free, it buckles at {mN(W['2mm_K2.0']['P_at_0.1'])} at most and stays below the band everywhere in the blue band. <strong>A softer material does not change this</strong>; only a shorter free length, support during insertion, or a smaller, sharper tip changes it, and the penetration force of tips much smaller than 50 µm is not in what we read. This is a picture of the trade, not a design target.</Prose>

<Table caption="Buckling load of shanks with tip stiffness 0.01 and 0.1 N/m, by free length and support [ours, exact]" headings={['free length', 'clamped–clamped (0.5)', 'clamped–pinned (0.7)', 'pinned–pinned (1)', 'clamped–free (2)']} rows={['1', '2', '4'].map(l => [`${l} mm`, ...['0.5', '0.7', '1.0', '2.0'].map(K => { const w = W[`${l}mm_K${K}`]; return `${sig(w['P_at_0.01'] * 1e3, 3)} to ${sig(w['P_at_0.1'] * 1e3, 3)} mN`; })])} />

<Prose>Soft probes are put in with shuttles or coatings, which, in the review’s words, “increase the acute damage during insertion”; one shuttle it describes brings “a 70-fold increase in cross-sectional area” <Src id="weltman">Weltman et al. 2016</Src>. The page gives no reason of its own for either practice.</Prose>

<ShuttleFigure />

<Prose>Follow the three steps. The soft probe is bonded along a stiff needle (1); the needle takes the push, so the buckling load that matters is the needle’s, not the probe’s (2); the bond is released and the needle is pulled out, leaving the probe in the track the needle cut (3). The two cross-sections below, at one scale, show what the review’s 70-fold means: the hole is the shuttle’s, not the probe’s. This is the ranger’s pipe.</Prose>

<H3>{"How the evidence for “flexible is gentler” was made"}</H3>

<Prose>A study in {sohal.rabbits} rabbits compared a flexible probe of parylene C ({sohal.depth} × {sohal.width} µm, with a wavy shaft) with straight tungsten microwires of {sohal.wire} µm and found less astrocyte and microglial reaction around the flexible probe at 52 and 96 weeks <Src id="sohal">Sohal et al. 2016</Src>. The authors list the limits themselves: a “small number of animals”, a flexible probe inserted with “a stiff, sharp carrier”, and a larger footprint for the flexible probe at its lower end. Material, shape, insertion and footprint changed together. The drawing sets this design beside Thelin’s.</Prose>

<DesignTreeFigure />

<Prose>In both, the animal is the unit that was independently assigned; anything measured many times within one animal is not a new sample. <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> explains why that matters for every p value above. In the mudflat: the cane went in inside a pipe, and the pipe made its own hole.</Prose>

<H2>{"6. What fails over months, and what a reading can see"}</H2>

<Prose><a href={systems}>Signals and Systems for Neuroengineering</a> ended with a coupling between electrode and tissue that changes over weeks, which makes the recording a time-varying system. Here is what changes. In the {barrese.arrays} arrays above, impedance rose early, “which did not appear to affect recording quality”, then fell slowly over years, and the authors read the fall as failing insulation <Src id="barrese">Barrese et al. 2013</Src>. In one rat with {sankar.wires} tungsten wires of {sankar.diameter} µm under polyimide, the 1 kHz impedance showed “an average increase of {sankar.rise}%” and later fell to a value “{sankar.fallLo}–{sankar.fallHi}% lower than the initial value”; after {sankar.days} days every wire’s tip was corroded, to an average depth of {sankar.depth} µm (standard deviation {sankar.depthSd} µm), every wire had damaged insulation, mostly peeling, and two had cracks reaching {sankar.crack} µm below the recording surface <Src id="sankar">Sankar et al. 2014; one rat</Src>. Those authors also wrote that “it is unclear which factor, abiotic or biotic, contributes most to this trend.” So which outside reading tells that the insulation has failed?</Prose>

<H3>{"The circuit, with its failures"}</H3>

<Prose>An electrode in tissue behaves like a small circuit (<a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a> introduced it; <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a> explains each part). Four elements are enough here. A <strong>spreading resistance</strong> <em>R</em><sub>s</sub> for the salt water near the tip. A <strong>constant-phase element</strong> (CPE) for the charged layer on the metal: an almost-capacitor whose impedance is 1/(<em>Q</em><sub>CPE</sub>(j2π<em>f</em>)<sup><em>n</em></sup>) at frequency <em>f</em> (Electrode-Tissue Interfaces writes the same element as <em>Z</em><sub>c</sub>(<em>f</em><sub>0</sub>/<em>f</em>)<sup><em>n</em></sup>; <em>Q</em><sub>CPE</sub> = 1/(<em>Z</em><sub>c</sub>(2π<em>f</em><sub>0</sub>)<sup><em>n</em></sup>)), with <em>n</em> a little below 1 and <em>Q</em><sub>CPE</sub> growing with the metal’s wetted area; its size falls with frequency, so it dominates at low frequency and fades at high. A <strong>leak resistance</strong> <em>R</em><sub>ct</sub> beside it for slow reactions. And the insulation’s own small capacitance <em>C</em><sub>ins</sub>. The algebra of impedances in series and in parallel is that of complex numbers (<a href={complex}>Complex Numbers, Fourier &amp; Laplace Transforms</a>).</Prose>

<Prose>Three failures add or change elements. <strong>Encapsulation</strong> adds a resistance <em>R</em><sub>en</sub> in series and a cell layer, <em>R</em><sub>cell</sub> beside <em>C</em><sub>cell</sub>: the form Sankar and colleagues used <Src id="sankar">Sankar et al. 2014</Src>. A <strong>crack</strong> in the insulation exposes more metal: a second path, a resistance <em>R</em><sub>sp</sub> in series with a CPE scaled by the crack’s area <em>S</em><sub>cr</sub>, measured in tip areas [choice: form ours]. <strong>Roughening</strong> of the site by corrosion multiplies its wetted area by <em>r</em><sub>g</sub> [choice].</Prose>

<CircuitFigure />

<Prose>Read the drawing from the wire down: <em>R</em><sub>s</sub>, the encapsulation in blue, then three paths side by side to the tissue, the site in amber, the crack in salmon, the insulation. Now the key step. At low frequency the site’s CPE is megohms and dominates, so anything that adds metal area, a crack or roughening, lowers |<em>Z</em>| by up to the area ratio, while a series <em>R</em><sub>en</sub> of 100 kΩ hardly shows. At high frequency the CPE is small and the series resistances dominate, so encapsulation shows and area does not. At 1 kHz both act, and they can cancel.</Prose>

<SpectraFigure />

<Prose>The curves in the drawing confirm it for one middle electrode of our simulation: encapsulation lifts the right-hand end, a crack and roughening pull down the left-hand end. In this electrode no crack up to 5 tip areas cancels 100 kΩ of encapsulation at 1 kHz (a crack can remove at most about the site’s own impedance); at {sig(cancel.enc / 1e3)} kΩ, a crack of {cancel.crack_that_cancels_at_1kHz.toFixed(3)} tip areas does, and then 1 kHz reads exactly as on day one while 10 Hz has fallen by {Math.round(100 * (1 - cancel.mag_10Hz_cancelled / cancel.mag_10Hz_day_one))}% [ours].</Prose>

<H3>{"The experiment"}</H3>

<Prose>[ours; simulated; every value a choice] 2,000 wire electrodes, each with its own site size (spread 0.3 on a log scale), CPE exponent between 0.8 and 0.9, spreading resistance 5–20 kΩ and insulation capacitance 0.1–0.3 nF. Every electrode is encapsulated, rising over the first weeks to a peak of median 100 kΩ (spread 0.6 on a log scale) between days 7 and 31 and settling to 30–70% of it, as the sources describe in words. Half of the electrodes crack at a day between 14 and 180, and the crack grows to a median of 0.5 tip areas within 10 to 60 days. Every site roughens by up to × 1.8 over 30 to 200 days. Impedance is measured at 13 frequencies from 10 Hz to 10 kHz on day 1 and on the check day, with 3% scatter. <strong>The question</strong> on days 30, 60, 90, 120 and 180: does this electrode have a crack of at least 0.1 tip areas? Electrodes with a smaller crack are left out of the scoring.</Prose>

<Prose>The readings, each with one threshold chosen on other simulated electrodes (seed 3700 + run) and scored on these (seed 3750 + run), ten runs: <strong>the 1 kHz watch</strong> (1 kHz below its day-one value, the habit the sources describe); the 1 kHz fall from its own highest value so far; the change of phase at 1 kHz; <strong>10 Hz below day one</strong>; 10 kHz below day one; two readings together (10 Hz or the 1 kHz fall, two thresholds; and a logistic rule on the two); and <strong>all 13 frequencies</strong>, magnitude and phase, in a logistic rule with its ridge searched. <strong>The calendar</strong> (one date per check day) and <strong>never failed</strong> score .500 by construction: printed as checks, not results. <strong>The limit</strong> adds the hidden roughening to the logistic rule: it reads the simulation, so it is printed and never ranked. Success lines were written down before the runs.</Prose>

<ReadingsFigure />

<Table caption="Has the insulation cracked? Balanced accuracy, mean ± 95% t half-width over ten simulated runs of 2,000 electrodes [ours]" headings={['reading', ...days.map(d => `day ${d}`)]} rows={[
  ['1 kHz below day one', ...days.map(d => pm(R[d]['1 kHz below day one']))],
  ['1 kHz fall from its own peak', ...days.map(d => pm(R[d]['1 kHz fall from its own peak']))],
  ['phase change at 1 kHz', ...days.map(d => pm(R[d]['phase change at 1 kHz']))],
  ['10 Hz below day one', ...days.map(d => pm(R[d]['lowest frequency below day one']))],
  ['10 kHz below day one', ...days.map(d => pm(R[d]['highest frequency below day one']))],
  ['10 Hz or 1 kHz fall', ...days.map(d => pm(R[d]['two readings, either']))],
  ['the two, logistic', ...days.map(d => pm(R[d]['two readings, logistic']))],
  ['all frequencies, logistic', ...days.map(d => pm(R[d]['all frequencies, logistic']))],
  ['calendar and never failed (checks)', ...days.map(() => '.500')],
  ['limit: with the hidden roughening', ...days.map(d => pm(R[d]['limit: all frequencies and the hidden roughening']))],
  ['cracked / intact electrodes scored', ...days.map(d => `${R[d].cracked} / ${R[d].intact}`)],
]} />

<Prose>The lines written beforehand, all at the default setting:</Prose>
<ul>
<li><strong>Passed</strong>: 10 Hz beats the 1 kHz watch by at least .080 on every day, interval above 0 ({days.map(d => `day ${d} ${sgn(L1[d])}`).join(', ')}).</li>
<li><strong>Passed</strong>: all frequencies beat the best single reading, which is 10 Hz on every day, by at least .050 ({sgn(L2['30'])} on day 30 to {sgn(L2['180'])} on day 180).</li>
<li><strong>Passed</strong>: without roughening, 10 Hz improves by at least .100 on every day ({acc(l3Lo)} to {acc(l3Hi)}): roughening is what holds it back. This is the control for that reason; with roughening off 10 Hz reaches {acc(roLo)} to {acc(roHi)}.</li>
<li><strong>Passed</strong>: the 1 kHz watch stays at or below .700 on every day ({acc(k1Lo)} to {acc(k1Hi)}).</li>
<li><strong>Passed</strong>: measuring only up to 2 kHz, as Sankar’s instrument did in the one-rat study, changes the all-frequency rule by {l5Lo >= 0 ? '+' : ''}{acc(l5Lo)} to +{acc(l5Hi)}.</li>
<li><strong>Failed</strong>, as expected: two readings did not come within .030 of all frequencies on day 180 (all frequencies ahead by {acc(lines.L6.value)}). The “either” rule mostly set its 1 kHz threshold at the very top, that is, it chose to ignore the 1 kHz reading and became 10 Hz alone.</li>
</ul>

<Prose>So in this simulation the 1 kHz habit barely tells a crack, because encapsulation pushes the same number up that a crack pulls down; 10 Hz tells it better, because there a crack adds metal area and encapsulation adds little; roughening is the remaining confusion, since it also adds area; and all frequencies together read the shape of the curve and do best. The limit shows what would remain if roughening could be seen separately: {acc(limLo)} to {acc(limHi)}. <strong>That best rule has a cost</strong>: it learned from electrodes whose cracks were known, which in practice means electrodes taken out and inspected, as Sankar and colleagues did with a microscope (in one rat).</Prose>

<Table caption="The same comparison when one choice changes: balanced accuracy on day 30 and day 180 (mean over ten runs) [ours]" headings={['setting', '1 kHz watch, day 30', '1 kHz watch, day 180', '10 Hz, day 30', '10 Hz, day 180', 'all frequencies, day 30', 'all frequencies, day 180']} rows={SETTING_NAMES.map(([s, n]) => [n, ...['1 kHz below day one', 'lowest frequency below day one', 'all frequencies, logistic'].flatMap(k => ['30', '180'].map(d => acc(cell(s, d, k))))])} limit={14} />

<Prose>Where the description stops. With small encapsulation (30 kΩ) the 1 kHz watch reaches {acc(cell('enc_30k', '180', '1 kHz below day one'))} on day 180, and with large cracks (median 1.0 tip areas) {acc(cell('leak_1.0', '180', '1 kHz below day one'))}: the habit works better when one failure dominates. At 10% scatter every reading falls. Counting a crack as failure from 0.2 tip areas instead of 0.1 raises every reading on day 30; from 0.05, lowers it. Twenty-five frequencies instead of 13 change the one-number readings little and raise the all-frequency rule by up to {acc(cell('nfreq_25', '180', 'all frequencies, logistic') - cell('default', '180', 'all frequencies, logistic'))}: the frequency grid does not move a conclusion. The logistic rules’ ridge sometimes chose an end of its list, so their scores are “as searched” and could only be higher. A fit of the true circuit form to each spectrum was not tried: it would know the form, which makes it closer to the limit than to a rival. Nothing here is a statement about a real electrode; it shows which frequencies can see which failure, under a circuit whose form is partly a choice.</Prose>

<SpectrumLab />

<Prose>Try a crack of 0.5 with 100 kΩ encapsulation and no roughening: 1 kHz rises above day one while 10 Hz falls, so the 1 kHz habit misses the crack. Then add roughening without a crack: 10 Hz falls although nothing cracked. The program that made the lab’s spectra uses 10⁻¹² Ω for “no encapsulation”, so that the cell layer, set at twice <em>R</em><sub>en</sub>, is never zero.</Prose>

<Prose>One more caution belongs to <a href={packaging}>Neural Device Packaging, Reliability and Design Verification</a> (planned): how long an insulation lasts is often estimated by testing it hot. The rule that life doubles for every 10 °C predicted a four-fold difference between 37 °C and 57 °C; polyimide-coated test structures in Ringer’s solution lasted a median {guljakow.median37} and {guljakow.median57} days, a {guljakow.ratio}-fold difference <Src id="guljakow">Guljakow and Lang 2023, Table 1; {guljakow.n37} and {guljakow.n57} samples</Src>. The rule would have overestimated life at body temperature. In the mudflat: the weed, the cracked varnish and the frayed foot all change the sound of a tap, and only listening to several pitches tells them apart.</Prose>

<H2>{"7. What changes for the engineer"}</H2>

<Table caption="Four decisions, the number that answers each, the simple rival, and where our description stops" headings={['decision', 'compute or read', 'simple rival', 'where it stops']} rows={[
  ['compare materials and shapes', <>bending stiffness <em>Y J</em><sub>s</sub> and tip stiffness (rank correlation {acc(M3['tip stiffness'])} with our model’s slip)</>, `the modulus rule (${acc(M3['modulus rule'])}; the line “at most .600” failed), the area rule (${acc(M3['area rule'])})`, 'a correlation across ten devices in nine studies; size and stiffness travel together'],
  ['choose length and tether', <>bending length (4<em>Y J</em><sub>s</sub>/<em>k</em><sub>w</sub>)<sup>1/4</sup> at both reported brain moduli; untethered probes ride along</>, 'the tip stiffness gives nearly the same order', 'bed factor and quasi-static motion untested; brain modulus uncertain 100 to 1,200-fold'],
  ['plan the insertion', <><em>P</em><sub>cr</sub>/<em>k</em><sub>tip</sub> = π²ℓ<sub>s</sub>/(3<em>K</em><sub>e</sub>²): {W['2mm_K0.7'].ratio_mm.toFixed(1)} mm for a 2 mm shank, clamped-pinned</>, 'a softer material changes nothing here', 'penetration forces reported only for rat cortex and probes of 50 µm and more'],
  ['watch the device for months', `all frequencies (${acc(allLo)} to ${acc(allHi)}); 10 Hz alone (${acc(lowLo)} to ${acc(lowHi)})`, `the 1 kHz watch (${acc(k1Lo)} to ${acc(k1Hi)}); two readings, ${acc(lines.L6.value)} behind all frequencies on day 180 (a line that failed); calendar .500`, 'our simulation; labels need electrodes inspected after removal; roughening confuses 10 Hz'],
]} />

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy and SciPy. The mechanics, exactly, in about a second:</Prose>
<Program file="bend.py" />
<Program file="bend.stdout.txt" language="text" />
<Prose>The simulated electrodes, one setting per call (about 25 s for ten runs), and the lab’s spectra:</Prose>
<Program file="readings.py" />
<Program file="lab.stdout.txt" language="text" />
<Prose>Every readings table and the success lines; the final runs took {minutes} processor minutes in all. With the pilots, the exact programs, the practice runs and the checking runs, this lesson used about 10.3 processor minutes of the 10 agreed: the 8-minute mark at which we had promised to stop and ask was passed without asking, and two reruns after a correction, approved beforehand, took it past 10.</Prose>
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 4 need paper only. Task 5 needs the programs.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A shank of another polymer"}</H3>
<Prose>A shank of a polymer with <em>Y</em> = 4 GPa (a value given for this task only), 10 µm thick and 60 µm wide, is 3 mm long. Find its bending length in tissue with <em>k</em><sub>w</sub> = 1 kPa, its tip stiffness, and its buckling load held clamped-pinned and clamped-free. Could it enter rat cortex at about 1 mN without help?</Prose>
<details><summary>Hint</summary><Prose>Find <em>J</em><sub>s</sub> first; then every other number is one formula of sections 3 to 5. Check the buckling loads with the ratio <em>P</em><sub>cr</sub>/<em>k</em><sub>tip</sub>.</Prose></details>
<details><summary>Solution</summary><Prose><em>J</em><sub>s</sub> = 60 × 10⁻⁶ × (10 × 10⁻⁶)³/12 = 5.0 × 10⁻²¹ m⁴, so <em>Y J</em><sub>s</sub> = 2.0 × 10⁻¹¹ N m². Bending length (4 × 2.0 × 10⁻¹¹/1000)<sup>1/4</sup> = (8.0 × 10⁻¹⁴)<sup>1/4</sup> = 0.53 mm, so the shank is about 5.6 bending lengths long. Tip stiffness 3 × 2.0 × 10⁻¹¹/(3 × 10⁻³)³ = 2.2 × 10⁻³ N/m. Buckling clamped-pinned: π² × 2.0 × 10⁻¹¹/(0.7 × 3 × 10⁻³)² = 4.5 × 10⁻⁵ N = 0.045 mN; clamped-free: π² × 2.0 × 10⁻¹¹/(6 × 10⁻³)² = 0.0055 mN. Check: the ratio π² × 3 mm/(3 × 0.49) = 20.1 mm times 2.2 × 10⁻³ N/m gives 0.045 mN. Both are far below 1 mN: on the reported forces, which were measured with larger probes, it could not enter on its own.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A trade-off matrix"}</H3>
<Prose>Two hypothetical materials. A: modulus 3 GPa (measured, datasheet), water uptake 0.5% (measured), a 90-day soak at 57 °C with no failure (measured, 6 samples), “biocompatible” (manufacturer’s statement). B: modulus 50 MPa (measured), water uptake 4% (measured), no soak test, “used in implants” (a news article). Make a matrix with rows electrical, mechanical, biological and durability, and columns measured, computed from a measurement, and assumed. What evidence is missing before either could be compared for a probe meant to last a year?</Prose>
<details><summary>Hint</summary><Prose>Mechanics needs a shape before a modulus says anything; durability needs the mechanism and the temperature rule, not only one soak.</Prose></details>
<details><summary>Solution</summary><Prose>Mechanical: the moduli are measured, but no shape is given, so neither tip stiffness nor buckling load can be computed; B’s low modulus would need a large thickness to be insertable, and section 5 says the material does not change the trade itself. Electrical: nothing is given for either (insulation resistance, capacitance per area, behaviour when wet); water uptake is measured, and its electrical effect is assumed. Biological: both rows are assumed; a statement and a news article are not measurements, and the tissue result depends on shape, tethering and insertion as much as on material. Durability: A has one soak at one temperature with six samples and no failures, which bounds nothing at 37 °C without an acceleration rule, and the doubling rule overestimated life in the one study read here; B has nothing. Missing: a shape and the resulting tip stiffness and buckling load; electrical properties wet; soak tests at more than one temperature with failures observed; a tissue comparison in which only the material changes, with the animal as the unit.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A fictional headline"}</H3>
<Prose>“Flexible probe halves scarring.” The study behind this invented headline used 3 rats with one flexible and one stiff probe each; the flexible probe was also thinner and was not fixed to the skull, and it was inserted with a stiff carrier. Twelve sections per probe were analysed as 36 samples per group. Which variables are confounded with flexibility? What is the independent sample? What design would separate the variables?</Prose>
<details><summary>Hint</summary><Prose>List everything that differs between the two probes, then ask what was assigned to what.</Prose></details>
<details><summary>Solution</summary><Prose>Flexibility travels with thickness (tip stiffness falls with its cube, and size alone changed the reaction in the rat study of section 4), with tethering (tethered implants reacted more in that study), and with the carrier, which made its own hole. Each probe type was assigned to a rat side, and sections of one probe share everything that probe and rat bring, so the independent sample is the rat (3 per group), or at most the probe, not the 36 sections. To separate: probes of equal size and equal tip stiffness in two materials; then two tip stiffnesses in one material at equal size; tethering the same for both; the same insertion method for both; several animals per group, with the animal as the unit and the measurement planned beforehand.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A history of one electrode"}</H3>
<Prose>One simulated electrode, made with the circuit of section 6: on day 1 it reads 9,790 kΩ at 10 Hz, 219 kΩ at 1 kHz and 32.0 kΩ at 10 kHz; on day 120 it reads 6,920 kΩ, 228 kΩ and 70.6 kΩ. What does the 1 kHz watch say? Which failures are consistent with the three readings together? What would separate a crack from roughening?</Prose>
<details><summary>Hint</summary><Prose>Take the three frequencies one at a time and ask which element dominates at each.</Prose></details>
<details><summary>Solution</summary><Prose>At 1 kHz the value has hardly moved (+4%), so the 1 kHz watch calls the electrode intact. At 10 kHz it has more than doubled (× 2.21): series resistance has grown, which is encapsulation. At 10 Hz it has fallen by 29%: metal area has grown, which is a crack, roughening, or both. So at least encapsulation plus added area; the 1 kHz value is the two cancelling. (We made it with encapsulation of 40 kΩ and a crack of 0.7 tip areas, no roughening.) The three numbers cannot separate a crack from roughening: both add area. The shape between 10 Hz and 1 kHz can help, because a crack’s area sits behind its own spreading resistance; in the simulation, a rule trained on all frequencies did better than 10 Hz alone. Inspecting the electrode after removal would settle it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. More scatter"}</H3>
<Prose>Add a setting with 5% measurement scatter to <code>readings.py</code> (between the 3% default and the 10% of the sweep), run it for runs 1 to 10, and report the 1 kHz watch, 10 Hz and the all-frequency rule on days 30 and 180. Before running, predict which of the three loses most.</Prose>
<details><summary>Hint</summary><Prose>Look at the sweep table’s 1% and 10% rows: which reading moved most between them?</Prose></details>
<details><summary>Solution</summary><Prose>Prediction from the sweep table: the all-frequency rule loses most, because it reads small differences in the curve’s shape, which scatter hides; the 1 kHz watch hardly moves, because it carries little to begin with. We ran it: on day 30 the 1 kHz watch .553, 10 Hz .722 and all frequencies .793; on day 180 .612, .721 and .844. Against the default (3%) the all-frequency rule fell most, by about .04 on both days, and still came first.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Weltman, Yoo and Meng (2016), <a href="https://www.mdpi.com/2072-666X/7/10/180">Flexible, penetrating brain probes enabled by advances in polymer microfabrication</a>. A long review of soft probes, their insertion and their moduli.</li>
<li>Stiller and colleagues (2018), <a href="https://www.mdpi.com/2072-666X/9/9/443">A meta-analysis of intracortical device stiffness and its correlation with histological outcomes</a>. The ten devices of section 3, with the studies they come from.</li>
<li>Campbell and Wu (2018), <a href="https://www.mdpi.com/2072-666X/9/9/430">Chronically implanted intracranial electrodes: tissue reaction and electrical changes</a>. The tissue’s side, week by week, with the electrical changes.</li>
<li>Not read by us, because no open copy was found: Muthuswamy and colleagues (2003), a conference paper on probes that move to follow the brain, cited by the review for the motion figures; see Technical references.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Sridharan and colleagues (2013), Gilletti and Muthuswamy (2006) and Budday and colleagues (2015) on 30 December. Table values (Stiller et al. Tables 1 and 2; Guljakow and Lang Table 1) were checked on the page image.</Prose>
<ul>
<li id="ref-stiller">Stiller, Black, Kung and colleagues (2018), <a href="https://www.mdpi.com/2072-666X/9/9/443">A meta-analysis of intracortical device stiffness and its correlation with histological outcomes</a>, <em>Micromachines</em> 9:443.</li>
<li id="ref-weltman">Weltman, Yoo and Meng (2016), <a href="https://www.mdpi.com/2072-666X/7/10/180">Flexible, penetrating brain probes enabled by advances in polymer microfabrication</a>, <em>Micromachines</em> 7:180. Brain moduli, motion, penetration forces, the buckling formula, insertion aids.</li>
<li id="ref-barrese">Barrese and colleagues (2013), <a href="https://iopscience.iop.org/article/10.1088/1741-2560/10/6/066014">Failure mode analysis of silicon-based intracortical microelectrode arrays in non-human primates</a>, <em>Journal of Neural Engineering</em> 10:066014. Abstract.</li>
<li id="ref-sankar">Sankar, Patrick, Dieme and colleagues (2014), <a href="https://www.frontiersin.org/articles/10.3389/fneng.2014.00013/full">Electrode impedance analysis of chronic tungsten microwire neural implants: understanding abiotic vs. biotic contributions</a>, <em>Frontiers in Neuroengineering</em> 7:13.</li>
<li id="ref-thelin">Thelin and colleagues (2011), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0016267">Implant size and fixation mode strongly influence tissue reactions in the CNS</a>, <em>PLoS ONE</em> 6:e16267.</li>
<li id="ref-sohal">Sohal and colleagues (2016), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0165606">Mechanical flexibility reduces the foreign body response to long-term implanted microelectrodes in rabbit cortex</a>, <em>PLoS ONE</em> 11:e0165606.</li>
<li id="ref-campbell">Campbell and Wu (2018), <a href="https://www.mdpi.com/2072-666X/9/9/430">Chronically implanted intracranial electrodes: tissue reaction and electrical changes</a>, <em>Micromachines</em> 9:430.</li>
<li id="ref-guljakow">Guljakow and Lang (2023), <a href="https://www.mdpi.com/1424-8220/23/14/6263">Analysis of the lifetime of neural implants using in vitro test structures</a>, <em>Sensors</em> 23:6263.</li>
<li id="ref-sridharan">Sridharan, Rajan and Muthuswamy (2013), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3888957/">Long-term changes in the material properties of brain tissue at the implant–tissue interface</a>, <em>Journal of Neural Engineering</em> 10:066001. Abstract read through Europe PMC on 30 December 2026: microelectrodes in rodent cortex, moved 1 mm at 10 µm/s after 1 day, 10–14 days, 4 weeks and 6–8 weeks; moduli and the micromotion share. The review cites it for the forces on probes.</li>
<li id="ref-gilletti">Gilletti and Muthuswamy (2006), <a href="https://doi.org/10.1088/1741-2560/3/3/001">Brain micromotion around implants in the rodent somatosensory cortex</a>, <em>Journal of Neural Engineering</em> 3:189–195. Abstract read through Europe PMC on 30 December 2026: six anaesthetised rats, a displacement transducer, 10–30 µm with respiration and 2–4 µm with the pulse.</li>
<li id="ref-budday">Budday, Nay, de Rooij and colleagues (2015), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4395547/">Mechanical properties of gray and white matter brain tissue by indentation</a>, <em>Journal of the Mechanical Behavior of Biomedical Materials</em> 46:318–330. Abstract read through Europe PMC on 30 December 2026: flat-punch indentation of thick slices, 192 tests, 1.389 and 1.895 kPa.</li>
<li id="ref-muthuswamy">Not read: Muthuswamy, Gilletti, Jain and Okandan (2003), <a href="https://doi.org/10.1109/IEMBS.2003.1279819">Microactuated neural probes to compensate for brain micromotion</a>, Proceedings of the 25th IEEE EMBS conference, 1941–1943, the paper the review cites for 2–25 and 1–3 µm; a conference paper with no open copy (the university copy answered “not found”). Gilletti and Muthuswamy (2006), above, is the same group’s journal measurement.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now tell a material’s modulus from a part’s stiffness and compute the tip stiffness, bending length and buckling load of a shank; say why the tip stiffness, a simple number, ranks shanks almost as our full model does ({acc(M3['tip stiffness'])}) while the modulus ranks them much worse ({acc(M3['modulus rule'])}); say why an untethered probe rides with the brain and why the tether always slips; show that the ratio of buckling load to tip stiffness contains no material, and what that means for soft probes; place a probe’s failures in tissue, materials, mechanics and connectors; and say which impedance reading tells a crack in our simulation: the 1 kHz watch barely ({acc(k1Lo)} to {acc(k1Hi)}), 10 Hz better ({acc(lowLo)} to {acc(lowHi)}), all frequencies best ({acc(allLo)} to {acc(allHi)}) at the price of inspected electrodes. Of the lines written beforehand, five passed and two failed: the modulus rule scored {acc(M3['modulus rule'])}, above the .600 we had set as its ceiling, and two readings did not come close to all frequencies ({acc(lines.L6.value)} behind on day 180).</Prose>
<Prose>In one line: compare probes by bending stiffness, design the insertion with the probe, and watch the whole spectrum, not one frequency.</Prose>
<Prose>Lessons that continue from here: <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a> for what the impedance does to the signal chain; <a href={packaging}>Neural Device Packaging, Reliability and Design Verification</a> (planned) for insulation and testing; <a href={intracranial}>Intracranial Recording: ECoG, Depth Electrodes and High-Density Probes</a> (planned) for the probes themselves; <a href={tissueEng}>Neural Tissue Engineering, Organoids and Biohybrid Interfaces</a> (planned) for engineered tissue at the interface; and <a href={repair}>Neural Development, Injury and Repair as Engineering Constraints</a> for what injured tissue does.</Prose>
</section>
</div>,
};
