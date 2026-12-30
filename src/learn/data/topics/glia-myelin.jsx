import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BarrierFigure, FibreModelFigure, fx, HopFigure, LossPanelsFigure, MechanismFigure, MECHANISM_NAMES, MyelinFigure, OnePassFigure, pc, power10, RatioFigure, ScalingFigure, ShankFigure, sig, SizeScaleFigure, TissueFigure, TissueResponseFigure, VERSIONS, VesselFigure } from '../../components/lesson-labs/glia-reading-flow/GliaFigures.jsx';
import { BarrierLab, CountLab, HeatLab } from '../../components/lesson-labs/glia-reading-flow/GliaLabs.jsx';
import { Table } from '../../components/lesson-labs/glia-reading-flow/GliaShared.jsx';
import { audible, budget, fibre, lines } from '../glia-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/glia-myelin/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), signalling = topic('neurons-synapses-neural-signaling'), unitsCircuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), cable = topic('cable-theory-and-multicompartment-neuron-models'), gates = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), propagation = topic('action-potential-propagation-and-myelinated-axon-conduction'), wireless = topic('wireless-neural-telemetry-power-budgets-and-thermal-constraints'), repair = topic('neural-development-injury-and-repair-as-engineering-constraints'), sorting = topic('spike-sorting-unit-quality-drift-and-ground-truth-validation'), interfaces = topic('electrode-tissue-interfaces-impedance-and-electrochemistry');

/* Every computed number is read from glia-results.js and rounded once, here. */
const B = budget, H = B.heat, hop = B.hop, W = audible.worlds.alpha2, E32 = W.e32;
const ratio = (key, i) => fx(fibre.ratios[key][i], 2);
const scale = mm => B.size_scale.find(r => r.radius_mm === mm);
const med = m => fx(E32[m].medianOverT.median, 2), big = m => fx(E32[m].largest.median, 2), kept = m => pc(E32[m].kept.median);
const iv = v => `${fx(v[0], 3).replace('-', '−')} [${fx(v[1], 3).replace('-', '−')}, ${fx(v[2], 3).replace('-', '−')}]`;
const b7 = (a, e) => lines.B7.value[`alpha${a}_electrodes${e}`];
const share = (i, j) => sig(100 * B.barrier.rows[i].share[j], 2);
const zone = s => audible.zone[`spread${s}`];
const LINE_TEXT = {
  A1: ['time per hop at six sizes of the same proportions: largest ÷ smallest − 1 at most 10 %', () => `${pc(lines.A1.value)} %`],
  A2: ['bare node: speed(329 µm) ÷ speed(longer spacing) at least 1.05 at 479, 600, 700 and 1,000 µm', () => lines.A2.value.map(v => fx(v, 2)).join(', ')],
  A3: ['node loaded × 40: the same ratios at most 0.95', () => lines.A3.value.map(v => fx(v, 2)).join(', ')],
  A4: ['node loaded × 10: the same ratios between 0.95 and 1.12', () => lines.A4.value.map(v => fx(v, 2)).join(', ')],
  A5: ['no form of the node, a switch 8 times slower included, below 0.75', () => `lowest ${fx(lines.A5.value, 2)}`],
  A6: ['thick fibre: fastest spacing on a grid 250 to 600 µm bare, 800 µm or more loaded × 10 (a check; not a result of the page)', () => `${lines.A6.value.load1} µm; ${lines.A6.value.load10.toLocaleString('en-US')} µm`],
  A7: ['every printed ratio moves under 1 % with eight compartments and with half the step; a gap of 14 mm checked', () => `largest change ${pc(lines.A7.value, 2)} %; the 14 mm gap not settled`],
  B1: ['median share of the audible set kept, each of five mechanisms: 0.153 ± 0.02', () => Object.values(lines.B1.value).map(v => fx(v, 3)).join(', ')],
  B2: ['dead zone − weaker spikes, median ÷ threshold: interval wholly below −0.30 (power 2) and below −0.10 (power 1)', () => `${iv(lines.B2.value.alpha2)}; ${iv(lines.B2.value.alpha1)}`],
  B3: ['higher floor − weaker spikes, median ÷ threshold: 0; threshold × 3.2 to 3.7', () => `0 to ten decimal places; × ${fx(lines.B3.value.threshold_factor, 2)}`],
  B4: ['weaker spikes − random loss, median ÷ threshold: interval inside ± 0.10', () => iv(lines.B4.value)],
  B5: ['weaker spikes − random loss, largest spike ÷ day one’s: interval wholly inside −0.15 to −0.02', () => iv(lines.B5.value.difference)],
  B6: ['thinned zone − weaker spikes, median ÷ threshold: interval inside ± 0.10', () => iv(lines.B6.value)],
  B7: ['dead zone has the lowest median ÷ threshold among dead zone, weaker spikes, higher floor and random loss in at least 18 of 20 arrays at 32 electrodes, powers 1, 2, 3', () => `${b7(1, 32).count}, ${b7(2, 32).count}, ${b7(3, 32).count} of 20`],
  B8: ['a total 50 µm zone leaves 0; 0.002 to 0.010; 0.12 to 0.21 of the audible set at spreads 0, 0.3, 0.6', () => lines.B8.value.map(v => sig(v, 3)).join('; ')],
  C: ['unrounded closed-form values: 0.290 and 0.658 mm; 2.57 and 1.69; 11.7 and 60.2 mW per gram per kelvin', () => `${fx(lines.C.value.radiusFast, 3)}, ${fx(lines.C.value.radiusSlow, 3)}; ${fx(lines.C.value.baseFast, 2)}, ${fx(lines.C.value.baseSlow, 2)}; ${fx(lines.C.value.sinkSlow, 1)}, ${fx(lines.C.value.sinkFast, 1)}`],
};

export default {
  title: 'Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="glia-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neurons, Synapses & Neural Signaling. The page uses a median, a 95% interval and a logarithmic axis; each is explained in a line where it first appears.">Learn what the cells that are not neurons do, and the four numbers they hand to anyone who builds a device for nervous tissue: a speed, a power, a share of a molecule that gets through, and a count of cells still heard after months.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6 without the parts marked “Deeper”.</Prose>

<Prose>A brook runs along the bottom of a garden, and there are fish in it. You came for the fish. Everything that decides what you can do with the brook is something else. There are stepping stones across it, and how fast you cross depends on how far apart they are. The running water carries off the warmth of anything you sink in it; in the still pool beside the brook the same warmth can leave only through the surface. Where the brook comes in under the fence there is a grille: water and what is dissolved in it pass, leaves do not, and to put anything large in you must lift it. And in the bank there is a glass box for watching the fish. Its pane films over within weeks. The fish have not changed, but you count fewer of them.</Prose>

<Prose>Nervous tissue is like that. The cells that carry signals are the neurons. Around them are other cells, together called <strong>glia</strong>, and the cells of the blood vessels. They wrap the fibres, feed the neurons, line the vessels and close around anything foreign. Each of those four jobs hands an engineer a number: how fast a signal travels (metres per second), how much power the tissue turns into heat (watts), how much of a substance in the blood reaches the tissue (a share), and how many cells a recording still hears after months (a count). This lesson asks, for each number: what is it, who sets it, and where is the simplest picture, “tissue is uniform passive material”, good enough?</Prose>

<Prose><strong>Nothing on this page is a claim about treatment, about the safety of any device, or about what a patient experiences.</strong> The page marks where each number comes from, and names the paper at the mark, linked to its entry under Technical references: <strong>[source: …, measured]</strong> a paper measured it, with its conditions; <strong>[source: …, model]</strong> another group’s simulation gave it; <strong>[source: …, assumed there]</strong> another group’s model took it as an input; <strong>[source: as quoted by …]</strong> a paper says that a standard or another paper says it, and we have not read that standard or paper; <strong>[choice]</strong> we picked it; <strong>[ours]</strong> our own arithmetic or simulation. <strong>We measured nothing ourselves.</strong></Prose>

<Prose>In brief. <strong>Speed</strong> is spacing divided by the time one hop takes, and the wrapping cells set both; a device sets neither. In one study of mouse nerve the time per hop comes out at {fx(hop[2].hop_us)}, {fx(hop[1].hop_us)} and {fx(hop[0].hop_us)} µs in three kinds of nerve, so the simple rule “a hop takes a fixed time” fails; the other simple rule, “spacing hardly matters”, holds in that study at the grown spacing and fails below it. Measured in cat nerve, speed is about 4.6 to 5.7 m/s for every micrometre of fibre diameter, and that rule is a fixed time per hop only among fibres of the same proportions. <strong>Power</strong>: about 10 to 13 W per kilogram of tissue, carried off by blood. How warm a source of heat makes the tissue is, on this page, always computed and never measured, and which simple picture works depends on the size of the source against a length of {fx(H.fast.blood_length_mm, 1)} to {fx(H.slow.blood_length_mm, 1)} mm: “conduction only” is good for a source well below it, “blood only” for one far above it. <strong>The barrier</strong>: one pass of blood gives up between {share(0, 0)}% and {share(4, 1)}% of a molecule, over four powers of ten of one property; “it arrives with the blood” is nearly right only at the top of that range. <strong>The count</strong>: in one study of rats the units recorded per session fell from 72 to 11 in six months. In our simulation five different causes produce the same fall in the count. The noise level alone names one of them, and spike sizes divided by the threshold name a second; the other three stay together.</Prose>

<Prose>Three more simple pictures are judged below. A <strong>fixed multiplier</strong> for wrapped against unwrapped fibres is within 10% only near the thickness at which it was taken, and can be repaired with a square root. The rule that small molecules cross the barrier is close to necessary and far from enough. And <strong>the unchanging recording</strong>, an electrode that hears the same thing every month, is closest to right for the slow signal that many cells make together.</Prose>

<H2>{"1. The cells that are not neurons"}</H2>

<Prose><a href={signalling}>Neurons, Synapses & Neural Signaling</a> described the signal: a neuron fires a brief electrical event, the event travels along the neuron’s fibre, the <strong>axon</strong>, and an electrode outside the cell hears a small copy of it. This lesson is about four other kinds of cell, by the job each does.</Prose>

<ul>
<li><strong>Wrapping cells.</strong> In a nerve of the arm or leg, cells called Schwann cells wrap a stretch of axon each in many turns of their own membrane; in the brain and spinal cord, oligodendrocytes do the same. The wrapping is <strong>myelin</strong>. Between two wrapped stretches a short gap of bare axon is left, the <strong>node</strong>. Section 2.</li>
<li><strong>Astrocytes</strong> stand between neurons and blood vessels. A review describes how they “interact with microvascular endothelial cells through the end-feet” and take part in the “regulation of ion and water concentration” <Src id="wong">Wong and colleagues 2013</Src>. Sections 3 and 4.</li>
<li><strong>The cells of the vessel wall.</strong> The smallest blood vessels of the brain are lined by endothelial cells joined by tight seams, with further cells called pericytes wrapped around them. Together with the astrocytes’ end-feet they form the <strong>blood-brain barrier</strong>. Section 4.</li>
<li><strong>Microglia</strong> are the tissue’s own guard cells. They react within minutes to an injury, and astrocytes follow. Section 5.</li>
</ul>

<Prose>The drawing puts the four in one neighbourhood. Follow the amber tags from the top: the oligodendrocyte’s wrapping hands over the speed, the end-foot on the capillary wall the share, the blood in the capillary the heat, and the microglia beside the electrode the count.</Prose>

<TissueFigure />

<Prose>The simplest picture an engineer can hold of all this is that tissue is uniform passive material: salty jelly with a resistance and a heat conductivity, and nothing in it that answers back. We call this <strong>the no-cells picture</strong>. It takes a different form for each number, and each form gets its own name below, after what it computes. The lesson is not that the picture is wrong. It is that each form has a range where it is good enough, and that the range can be stated.</Prose>

<H2>{"2. Speed: a hop takes a time"}</H2>

<H3>{"The number, its unit and its kind"}</H3>

<Prose>In a wrapped axon the event does not creep along the membrane. It is rebuilt at each node, and between nodes the electrical change spreads passively under the wrapping. One passage from a node to the next is a <strong>hop</strong>. The distance from node to node is the <strong>spacing</strong>, <M>{"L"}</M>, in micrometres. If the event travels at speed <M>{"v"}</M>, the <strong>time per hop</strong> is</Prose>

<Equation>{"t_{\\text{hop}} = \\frac{L}{v}"}</Equation>

<MyelinFigure />

<Prose>In the drawing, start at node n: the event is rebuilt there (amber tick), spreads under the sheath along the dashed arrow, and is rebuilt at node n+1. That is one hop, and the arrow beneath it measures L.</Prose>

<Prose>A micrometre divided by a metre per second is a microsecond, so spacing in µm over speed in m/s gives the time in µs directly. In the brook this is the stepping stones: stones 0.8 m apart at 0.8 s a hop are a crossing at {fx(B.brook.speeds_m_s['0.8'], 2)} m/s, and the same hops on stones 0.4 m apart are {fx(B.brook.speeds_m_s['0.4'], 2)} m/s [choice].</Prose>

<Prose><Src id="wu">Wu and colleagues 2012, measured</Src> One study measured both spacing and speed in the same nerves: the quadriceps nerve of mice (the temperature of the measurement is not stated in what we read). It used normal mice, a mutant whose Schwann cells stay short, and a second mouse line that lacks the same protein entirely. The paper’s numbers, with our division:</Prose>

<Table caption={<>Spacing and speed in mouse quadriceps nerve <Src id="wu">Wu and colleagues 2012, measured; ± is the standard error of the mean; the normal mice at 3 weeks read by eye from its Figure 3</Src>, and the time per hop [ours]</>} headings={['animal and age', 'spacing between nodes', 'speed', 'time per hop']} rows={[
  ['mutant (ΔPDZ-Prx), 3 weeks', '328.7 ± 2.4 µm', '8.5 ± 0.5 m/s', `${fx(hop[0].hop_us)} µs`],
  ['periaxin-null, 3 weeks', '302.7 ± 3.9 µm', '12.6 ± 1.1 m/s', `${fx(hop[1].hop_us)} µs`],
  ['the same mutant (ΔPDZ-Prx), 16 weeks', '479 µm', '41.6 ± 1.5 m/s', `${fx(hop[2].hop_us)} µs`],
  ['periaxin-null, 16 weeks', 'not given in what we read', '17.9 ± 1.9 m/s', 'not computed'],
  ['normal mice, 3 weeks', 'about 455 µm, read by eye from a chart', 'about 21 m/s, read by eye from a chart', 'about 22 µs'],
  ['normal mice, from 6 weeks', 'not given in what we read', '“around 40” m/s', 'not computed'],
]} />

<HopFigure />

<Prose>Read the table with care, because it is easy to compare the wrong rows. The first and third rows are <strong>the same mutant at 3 and at 16 weeks</strong>. Between them the internodes grew from 329 to 479 µm, and so did the whole animal, so age and spacing changed together. What the paper itself compares is mutant against normal mice at the same age, and for that comparison it gives words, not numbers we can print: at 3 weeks “a &gt;50% reduction in conduction velocity in the mutant”, “at a time when g ratios and axon diameters were normal”. The normal mice’s spacing and speed at 3 weeks stand only in a chart (its Figure 3); read by eye from the bars, they are about 455 µm and about 21 m/s, so at the same age the mutant’s internodes were about a quarter shorter and its speed well under half. Those two readings are approximate, and nothing below rests on their last digit. By 16 weeks the mutant had “recovered normal conduction speeds”.</Prose>

<Prose>The second row matters as much. At 3 weeks the two mouse lines with short internodes differed a little in spacing (328.7 against 302.7 µm, p &lt; 0.05 in the paper) and their speeds are reported as “8.5 ± 0.5 ms−1 and 12.6 ± 1.1 ms−1 … p = not significant”. So between these two, <strong>the nerves with the shorter internodes were not the slower ones</strong>. The paper does not show that a shorter spacing conducts more slowly in every case. What the paper’s words support is narrower: the mutant, whose internodes were far shorter than normal for its age, conducted at less than half the normal speed at 3 weeks, and its speed became normal as its internodes lengthened. The second line, with shorter internodes still, was not slower than the mutant. The periaxin-null nerves also lose myelin (“extensive demyelination”, in the paper’s words), so they are not a clean test of spacing either.</Prose>

<H3>{"Who sets it"}</H3>

<Prose>The wrapping cells do. A Schwann cell’s length is the spacing; the number of turns it winds sets how well the stretch is insulated. The usual measure of the wrapping is the <strong>sheath ratio</strong>: the diameter of the axon divided by the outer diameter of the fibre, wrapping included (Dₐ ÷ D in the cross-section above). (Papers call it the g-ratio.) A thin sheath gives a ratio near 1. One review gives 0.6 to 0.7 as both the measured average and the predicted best value in peripheral nerve, and “slightly above” in the brain’s white matter <Src id="ronzano">Ronzano and colleagues 2020</Src>. The same review gives typical spacings: most internodes over 500 µm in peripheral nerve, and “on average 50 μm in gray matter and 150 μm in white matter” in the brain. A device chooses none of these. It can only be placed where fibres of a given kind already are, which is why <a href={anatomy}>Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways</a> works from measured arrival times.</Prose>

<Prose>Why are thick fibres fast? The usual argument goes through three quantities. The resistance along the inside of the axon, per unit length, falls with the square of the axon’s diameter <M>{"D_a"}</M>. The capacitance of the sheath per unit length depends only on the sheath ratio, not on the size. And the time to charge one wrapped stretch through that resistance goes as resistance per length × capacitance per length × spacing squared:</Prose>

<Equation>{"t_{\\text{charge}} \\;\\propto\\; \\frac{1}{D_a^{2}} \\times L^{2} \\;=\\; \\left(\\frac{L}{D_a}\\right)^{2}"}</Equation>

<Prose>The factor left out of that line is the capacitance per length, which depends on the sheath ratio alone.</Prose>

<Prose>So if a fibre is scaled up in every length at once, spacing included, with the sheath ratio kept, the charging time does not change. If the node’s own time does not change either, each hop takes the same time and covers more distance: speed goes in proportion to size. The conditions are the two “ifs” in that sentence, and the second is an assumption. <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> derives the charging time properly.</Prose>

<ScalingFigure />

<Prose>Follow the middle fibre first. The event is rebuilt at a node, hops under one sheath to the next node in the time <M>{"t"}</M>, and covers the spacing <M>{"L"}</M>; four hops carry it four spacings. The fibre below it is the same drawing made twice as large in every length: twice the axon, twice the sheath, twice the spacing. By the argument above each of its hops still takes <M>{"t"}</M>, so two of its hops cover the same distance as four of the small fibre’s, in half the time: twice the speed. That is all “speed in proportion to size” says, and it holds only if the spacing grows with the axon. The top axon has no sheath. Its event is rebuilt at every point of the membrane and creeps along without hops, so there is no spacing to lengthen, and its speed grows only with the square root of its diameter; the fixed multiplier below turns on that difference.</Prose>

<Prose>[ours] We checked the argument in a small simulation, <strong>the fibre model</strong>: a row of nodes joined by wrapped stretches, each node a switch that opens when the voltage reaches it. Six fibres of the same proportions, with axons from 0.5 to 20 µm thick, differ in their time per hop by {pc(fibre.hopSpread)}% from the smallest to the largest, over a 40-fold range of size. (The node was kept 1 µm long at every size, so the scaling was deliberately not perfect.) A published simulation reports the same of its own fibre: “the velocity scales linearly with fiber diameter” <Src id="scurfield">Scurfield and Latimer 2018, model</Src>.</Prose>

<Prose><strong>The measured rule.</strong> In nerves of the cat’s hind limb, conduction speed is about 5.7 m/s for every micrometre of outer fibre diameter in the largest sensory fibres (groups I and alpha) and about 4.6 m/s per µm in groups II, III and gamma <Src id="arbuthnott">Boyd and Kalu 1979, measured, as used by Arbuthnott and colleagues 1980</Src>. Others summarise the same kind of rule as roughly 6 m/s per µm, adding that “this scale factor does vary” <Src id="scurfield">Scurfield and Latimer 2018</Src>, or as a slope of 5.5 m/s per µm from Waxman and Bennett’s 1972 relation <Src id="koestinger">as quoted by Koestinger and colleagues 2017</Src>. A speed in proportion to diameter is a fixed time per hop when the spacing is in proportion too. Take spacing at 115 fibre diameters, the proportion of the model fibre of Scurfield and Latimer (1,150 µm at 10 µm) [choice]: the time per hop is 115 ÷ 5.7 = 20.2 µs at the steeper slope and 115 ÷ 4.6 = 25.0 µs at the shallower one [ours]. That model fibre itself conducts at 40.44 m/s <Src id="scurfield">Scurfield and Latimer 2018, model</Src>, which is 1,150 ÷ 40.44 = 28.4 µs per hop [ours]. All three lie inside the range of the mouse table, {fx(hop[2].hop_us)} to {fx(hop[0].hop_us)} µs, and none is a law: the rule was measured on normal fibres of one species, and it says nothing about the mutant mice, whose spacing did not grow with the fibre. For axons in the brain a review gives ranges instead <Src id="budd">Budd and Kisvárday 2012, summarising measurements by others</Src>: axons that stay inside the cortex are 0.1 to 1.0 µm thick, mostly unwrapped, and conduct at 0.1 to 0.6 m/s; axons that run between areas of cortex are about 1 to 3 µm thick in the macaque, mostly wrapped, and conduct at over 1 m/s.</Prose>

<H3>{"Where the simple pictures are good enough, and where they stop"}</H3>

<Prose>In the no-cells picture a fibre is a wire and its speed is a property of the wire. Three simple rules fill the gap in practice. Each is named here after what it computes.</Prose>

<ul>
<li><strong>A fixed time per hop</strong> (speed in proportion to spacing). It fails on the table: {fx(hop[2].hop_us)} µs, {fx(hop[1].hop_us)} µs and {fx(hop[0].hop_us)} µs in three kinds of nerve of one species. It is the right rule only across fibres of the same proportions and the same maturity, which is what the scaling argument assumes.</li>
<li><strong>Spacing hardly matters.</strong> Judged on the paper’s words: it holds at and above the grown spacing. The prediction the paper set out to test is that conduction velocities “should increase with internodal distance until a “flat maximum” is reached”, and the mutant at 479 µm conducted as fast as normal mice. It fails below that: the reported reduction at 329 µm. A published model fibre agrees in direction: halving every internode from 1,150 to 575 µm lowered its speed from 40.44 to 31.91 m/s <Src id="scurfield">Scurfield and Latimer 2018, model</Src>, a fall of a fifth, not a half. And the second mouse line shows that below the grown spacing, spacing is not the only thing that decides.</li>
<li><strong>The fixed multiplier</strong>: “a wrapped fibre is N times faster than an unwrapped one”. An unwrapped axon’s speed goes as the square root of its diameter (“the propagation speed increases with the square root of the diameter”, stated without a constant <Src id="alcami">Alcami and El Hady 2019</Src>), a wrapped one’s in proportion to it, as the top and middle fibres of the drawing above show, so their ratio goes as the square root of the diameter. A multiplier taken at one diameter is therefore within 10% only from {fx(B.multiplier_within_10_percent[0], 2)} to {fx(B.multiplier_within_10_percent[1], 2)} times that diameter [ours, from 1.1² = 1.21]. <strong>The multiplier repaired with √D</strong>, N × √(D ÷ D₀), is the one-line fix, and it is exactly as good as the two laws it rests on. We print no value of N: we read a constant for the wrapped law (above) but none for the unwrapped one. Where wrapping starts to pay is stated here only as a review states it: myelin is usual from about 1 µm in peripheral nerve, is found from 0.4 µm in the brain, and “theoretical predictions suggest that myelination can increase axonal conduction with a diameter as low as 0.2 μm” <Src id="ronzano">Ronzano and colleagues 2020</Src>. The paper that compares the two laws directly (Hartline and Colman 2007) could not be opened; see Technical references.</li>
</ul>

<H3>{"Where our own description stops"}</H3>

<Prose>We asked the fibre model the question the paper asked. Take a fibre of the mutant’s size (axon 2.6 µm, sheath ratio 0.62) and compare its speed at a spacing of 329 µm with its speed at longer spacings. The answer depends on one number in the model that nobody measured for us: how much capacitance sits at the node. Our node is one micrometre of bare membrane. Real nodes have more membrane close by, under the ends of the sheath. So we ran the model three times: with the bare node, and with the node’s capacitance multiplied by 10 and by 40 with no extra channels [choice].</Prose>

<FibreModelFigure />

<Prose>The capacitor drawn at one node is that load. The bars below give, for each load, the speed at L = 329 µm divided by the speed at a longer L.</Prose>

<RatioFigure />

<Table caption="The fibre model: speed at 329 µm ÷ speed at a longer spacing, mouse-sized fibre [ours; simulated]" headings={['form of the node', '329 against 479 µm', '329 against 600 µm', '329 against 700 µm', '329 against 1,000 µm']} rows={VERSIONS.map(([key, name]) => [name, ...[0, 1, 2, 3].map(i => ratio(key, i))])} />

<Prose>With the bare node the model makes the shorter spacing <em>faster</em>, by {fx(100 * (fibre.ratios.load1[0] - 1), 0)}% against 479 µm. With the node loaded 40 times it makes it slower, by {fx(100 * (1 - fibre.ratios.load40[0]), 0)}%. With a load of 10 it does not decide ({ratio('load10', 0)} to {ratio('load10', 3)}). <strong>No form comes near the paper’s report of less than half the speed</strong>: over every form we ran, a switch eight times slower included, the lowest ratio is {fx(fibre.lowestRatio, 2)}. So this is where our description stops: a model of this kind gives either direction according to a number we do not have, and neither direction at the reported size. We offer no reason for the gap. <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> derives how long one wrapped stretch takes to charge; why short internodes conduct slowly is taken up in <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>.</Prose>

<p className="glia-caption-note">About the model. The switch’s time, 2.125 µs, is a [choice], far shorter than any real gate; <strong>no fit was made</strong>, and absolute speeds from this model are not offered: only ratios are printed. One of our own checks failed and is printed as failed: we had fixed that every ratio should move by under 1% when the model is refined. With eight compartments per wrapped stretch instead of four, the bare node’s ratio at 1,000 µm moves by {pc(fibre.refineWorst, 2)}% (from {fx(fibre.ratios.load1[3], 2)} to {fx(fibre.refine['load1|eight compartments'].ratios[3], 2)}); every other ratio moves by under 0.7%. The ratios are therefore printed to two decimals and no more.</p>

<H2>{"3. Power: the tissue’s own, and what carries heat away"}</H2>

<H3>{"The number, its unit and its kind"}</H3>

<Prose><a href={signalling}>Neurons, Synapses & Neural Signaling</a> gave the energy of signalling as shares. Here is the total. A review states that the human brain “consumes about 15–20 W power”, that it “weighs about 1500 g”, and that its metabolic rate “normalized to its mass is about 11 W kg−1” <Src id="wong">Wong and colleagues 2013; a review’s statements</Src>. Dividing, 15 to 20 W in 1,500 g is {fx(B.power_w_per_kg[0], 1)} to {fx(B.power_w_per_kg[1], 1)} W/kg [ours]. Two models take a similar figure as an input: 0.0116 W/g, which is 11.6 W/kg <Src id="marblestone">Marblestone and colleagues 2013, assumed there</Src>, and 10,383 W/m³, which at 1,041 kg/m³ is 10.0 W/kg <Src id="hong">Hong and colleagues 2021, assumed there</Src>. All of that power ends as heat.</Prose>

<H3>{"Who sets it"}</H3>

<Prose>The neurons spend most of it; the astrocytes and the vessels supply it, and the blood carries the heat away. That last job is the running water of the brook. Blood enters at the temperature of the arteries, takes up heat from warmer tissue and leaves. How much it carries is <strong>the sink</strong>: power per gram of tissue per kelvin of temperature difference. It is the blood’s density × its specific heat × the flow, where the flow <M>{"\\omega"}</M> is the volume of blood passing through a volume of tissue per second:</Prose>

<Equation>{"\\text{sink} = \\frac{\\rho_b\\, c_b\\, \\omega}{\\rho_{\\text{tissue}}}"}</Equation>

<Prose>With the inputs of Hong and colleagues’ simulation (blood 1,060 kg/m³ and 3,840 J per kg per kelvin; flow between 0.003 and 0.0154 per second) the sink is {fx(H.slow.sink_mw_g_k, 1)} to {fx(H.fast.sink_mw_g_k, 1)} mW per gram per kelvin [ours on source, assumed there]. Marblestone and colleagues’ three numbers correspond to a flow of 0.0097 per second and give {fx(1000 * B.marblestone_sink_own_numbers, 1)} mW per gram per kelvin. Dividing the tissue’s own 11.6 mW/g by the sink: its own power holds the tissue {fx(H.fast.own_rise_k, 2)} to {fx(H.slow.own_rise_k, 2)} K above arterial blood on that range of flow, and {fx(H.middle.own_rise_k, 2)} K at the middle flow [ours]. In the brook [choice]: a flow of 0.05 litres a second carries {fx(B.brook.water_w_per_k, 0)} W per kelvin, the surface of a still pool of 6 m² about {fx(B.brook.surface_w_per_k, 0)} W per kelvin, so a 60 W heater warms the running water, which loses heat both to the flow and through its surface (209 + 60 W per kelvin), by {fx(B.brook.rise_k['60'].brook, 2)} K and the still pool by {fx(B.brook.rise_k['60']['still pool'], 1)} K.</Prose>

<Prose><strong>Every temperature in this section is our arithmetic on other groups’ model inputs, or another group’s simulation. We found no measured temperature rise in tissue per milliwatt.</strong></Prose>

<H3>{"Figures others state, and who states them"}</H3>

<Prose><strong>No standard was read by us.</strong> Standards and guidelines on heating by implanted devices exist; we could open none of them. What we can report is what we did read about them: papers, one book chapter that discusses them, and one government rule on absorbed radio power. These sentences are reports about texts. They are not statements of ours about what any device may do, and nothing on this page is computed from them or set against them.</Prose>

<ul>
<li>Li and colleagues (2020) write that “international standard ISO 14708-1 specifies that the outer surface of an implantable part of an active implantable medical device shall not exceed 39 °C in a test ambient temperature of 37 °C” [source: as quoted by <a href="#ref-li">Li and colleagues 2020</a>]. We have not read ISO 14708-1; its edition is not known to us and it is not in that paper’s reference list.</li>
<li>A book chapter on heating by an implanted brain–machine interface concludes that “the limits of a 2 °C temperature increase, of 40 mW/cm2 heat flux, and of 1.6 mW/g of SAR are valid for most tissues in the body” <Src id="wolf">Wolf 2008</Src>. SAR is absorbed power per mass. The chapter offers them as indications, not as a standard, and traces them to other places: the rise of 1 to 2 °C to a recommendation of AAMI (a body that writes standards for medical devices), the 2 °C and the 40 mW/cm² to heating studies in muscle around artificial hearts, and the 1.6 mW/g to the rule on absorbed radio power. It also says that there is no similar work on nervous tissue. That rule itself, in the United States, sets 1.6 W/kg (which is 1.6 mW/g) averaged over any 1 g of tissue for the general public, between 100 kHz and 6 GHz <Src id="cfr">47 CFR 1.1310(c)</Src>.</li>
<li>Raducanu and colleagues (2017) designed a recording probe to a rise of 1 °C for long use, a design target they took from a paper we did not open (Kim and colleagues 2007) [source: as quoted by <a href="#ref-raducanu">Raducanu and colleagues 2017</a>].</li>
<li>Miziev and colleagues (2024) also write of temperature increases “less than 0.5°C” [source: as quoted by <a href="#ref-miziev">Miziev and colleagues 2024</a>, who cite three works we have not read].</li>
</ul>

<Prose>These five figures are five different quantities: a surface temperature in a test bath, a rise in tissue, a heat flow per area, a power per gram and one group’s design target. They cannot be ranked against each other, and we form no ratio between them. What a given device may do is the subject of <a href={wireless}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a>, with the standards themselves in hand.</Prose>

<H3>{"Where the simple pictures are good enough, and where they stop"}</H3>

<Prose>How warm does a source of heat make the tissue around it? The no-cells picture says: heat conducts away through the tissue as through any solid. We call that <strong>conduction only</strong>. The opposite simple picture ignores conduction and lets the blood inside the source’s own volume carry everything: <strong>blood only</strong>. The fuller description has both. For a sphere of radius <M>{"a"}</M> giving off a power <M>{"P"}</M> into uniform tissue of heat conductivity <M>{"\\kappa"}</M>, in the steady state, the temperature rise at its surface is</Prose>

<Equation>{"\\Delta T_K = \\frac{P}{4\\pi\\kappa\\, a\\,\\left(1 + a/\\ell_b\\right)}, \\qquad \\ell_b = \\sqrt{\\frac{\\kappa}{\\rho_b\\, c_b\\, \\omega}}"}</Equation>

<Prose><M>{"\\Delta T_K"}</M> is the temperature rise in kelvin. <M>{"\\ell_b"}</M> is the <strong>blood length</strong>: how far heat conducts before blood has carried it off. With κ = 0.528 W per metre per kelvin (an input of Hong and colleagues’ simulation) it is {fx(H.fast.blood_length_mm, 2)} mm at the fast flow, {fx(H.middle.blood_length_mm, 2)} mm at the middle one and {fx(H.slow.blood_length_mm, 2)} mm at the slow one [ours]. Conduction only is the same formula without the bracket, so its temperature is too high by the factor 1 + a/ℓ<sub>b</sub>. Blood only is the power divided by the sink and by the mass of tissue inside the sphere.</Prose>

<Prose>The conditions are many, and all but the first are [choice]: the inputs are those of other groups’ models; the source is a sphere, which no device is, and “size” means its radius; the tissue is uniform and unbounded, which fails near the skull; the state is steady; blood arrives at one temperature; the flow does not change when the tissue warms; and one paper’s flow is paired with another’s conductivity. The formula is a scale for comparing sizes. It is not a design tool.</Prose>

<SizeScaleFigure />

<Table caption="The size scale: computed temperature rise for 1 mW given off by a sphere, at the middle flow of 0.0097 per second [ours; computed, not measured]" headings={['radius of the sphere', 'conduction and blood together', 'conduction only', 'blood only']} rows={[0.1, 0.5, 2.5, 10, 50].map(mm => { const r = scale(mm); return [`${mm} mm`, `${sig(r.both.middle, 3)} K`, `${sig(r.conduction_only, 3)} K`, `${sig(r.blood_only.middle, 3)} K`]; })} />

<Prose>The sketch at the top shows the two ways heat leaves the sphere: outwards by conduction (blue), and into blood that carries it off within about ℓ<sub>b</sub> (red). Both axes of the plot below it are logarithmic: each step along an axis is a factor of ten. Read the three curves from left to right. For a radius far below the blood length, conduction only lies on the full curve and blood only is absurdly high: a small source loses its heat to its surroundings long before blood matters. Stated exactly, <strong>the temperature that conduction only gives is within 10% of the full formula for a radius under {fx(lines.C.value.radiusFast, 3)} mm at the fast flow and under {fx(lines.C.value.radiusSlow, 3)} mm at the slow flow</strong>. For a part the size of a fingernail, taken as a sphere of radius 4.55 mm, conduction only is {fx(lines.C.value.baseFast, 2)} times too hot at the fast flow and {fx(lines.C.value.baseSlow, 2)} times at the slow flow. Far above the blood length the roles are exchanged: at a radius of 50 mm blood only is within a factor of {sig(scale(50).both.middle / scale(50).blood_only.middle, 2)} of the full formula and conduction only is {sig(scale(50).conduction_only / scale(50).both.middle, 2)} times too high.</Prose>

<Prose>Two published simulations can be set beside this scale. Hong and colleagues simulated heat released at the tip of an optical fibre 1.4 mm deep in brain tissue and report “1.732 ± 0.026 °C/mW” <Src id="hong">Hong and colleagues 2021, model</Src>; changing the blood flow over their whole range moved it from 1.734 to 1.719 °C, under 1%. On our scale that source behaves like a sphere of radius {fx(B.hong.equivalent_radius_um, 0)} µm, where blood changes our answer by {fx(B.hong.our_blood_effect_percent[0], 1)} to {fx(B.hong.our_blood_effect_percent[1], 1)}% [ours]: both say that for a source this small, blood hardly matters. Raducanu and colleagues simulated their own probe, skull and blood circulation included, and report that 4.5 mW in its implanted shank (50 µm × 100 µm × 8 mm) or 45 mW in its base (11.9 mm × 13.5 mm) would produce a rise of 1 °C in their model. Those are the results of their model for their probe; we set no device against them.</Prose>

<HeatLab />

<Prose>Start with the radius at 0.1 mm and switch the blood flow: the top two bars hardly move. Then drag the radius to its right end and switch the flow again.</Prose>

<H2>{"4. The barrier: what reaches the tissue at all"}</H2>

<H3>{"The number, its unit and its kind"}</H3>

<Prose>In most of the body the walls of the smallest vessels leak: small molecules pass between the cells of the wall. In the brain the seams between those cells are tight. A review puts it this way: the tight junctions “prevent paracellular transport of most molecules and severely restrict transport of small ions” <Src id="wong">Wong and colleagues 2013</Src>. What crosses must go through the cells of the wall, either by dissolving in their membranes or by being carried by a transport protein, as glucose is. This is the grille of the brook.</Prose>

<BarrierFigure />

<Prose>In the middle strip of the drawing, follow each arrow from the blood side. Only the routes through the cells reach the brain; the one between the cells ends at the tight seam. In the strip below it, the same arrow passes the gap of an ordinary vessel.</Prose>

<Prose>The property that decides is the wall’s <strong>permeability</strong> to the molecule, written <M>{"\\Pi"}</M> and measured in cm/s: the amount crossing per area of wall, per second, per unit of concentration difference. The same review gives values measured in vessel models <Src id="wong">measured, as collected by Wong and colleagues 2013</Src>: for small water-loving molecules “such as mannitol and sucrose” typically 10⁻⁸ to 10⁻⁷ cm/s; for morphine 1.1 × 10⁻⁶ cm/s; for D-glucose, which is carried, about 10⁻⁵ cm/s; for small fat-soluble drugs (the review names antidepressants and antipsychotics) 10⁻⁵ to 10⁻⁴ cm/s. Four powers of ten in all.</Prose>

<Prose>What an engineer needs is the share that gets through. Follow blood along one vessel. Per gram of tissue, the wall has an area <M>{"S"}</M> and the blood flows at <M>{"F"}</M>. If nothing comes back out and no carrier is saturated, the concentration falls along the vessel in proportion to itself, and the <strong>one-pass share</strong>, the share of the molecule taken up in one passage, is</Prose>

<Equation>{"E = 1 - e^{-\\Pi S / F}"}</Equation>

<Prose>The review gives a wall area of “100–200 cm2 g−1 tissue” and a flow to the brain of “about 800 mL min−1”, which over 1,500 g is {fx(B.barrier.flow_ml_g_min, 3)} mL per gram per minute [ours].</Prose>

<Prose>The drawing follows the blood along one vessel. It enters at the flow F with concentration 1; each stretch of wall takes a share of what is left, so the curve falls fastest near the inlet, and what reaches the outlet is the 1 − E that one pass did not give up.</Prose>

<VesselFigure />

<OnePassFigure />

<Prose>The axis is logarithmic. One pass of blood gives up {share(0, 0)} to {share(0, 1)}% of a molecule at the low end for sucrose, {share(2, 0)} to {share(2, 1)}% of morphine, {share(3, 0)} to {share(3, 1)}% of glucose and {share(4, 0)} to {share(4, 1)}% of a small fat-soluble molecule at the top of its range [ours on source]. The conditions: one pass only, nothing returning, the same permeability along the vessel, and for a carried molecule a permeability that holds only near the concentration at which it was measured.</Prose>

<H3>{"Who sets it"}</H3>

<Prose>The cells of the vessel wall set it, with the astrocytes, which “participate in the formation of the BBB by enhancing tight junction formation” in the review’s words. The designer of a molecule sets its permeability only through the molecule’s own properties; the designer of a device does not set it at all. But a device that is pushed into tissue goes through the grille by lifting it. A second review describes what insertion does to vessels: “these vessels are ruptured, severed, and pulled” <Src id="campbell">Campbell and Wu 2018</Src>. How many? The first review gives “a total microvessel length of about 600 km in the adult human brain” in about 1,200 cm³, which is {fx(B.vessels.mm_per_mm3, 0)} mm of vessel in every cubic millimetre [ours]. Lines of that total length, pointing in every direction, cross a flat surface {fx(B.vessels.per_mm2_of_plane, 0)} times per mm². A shank 100 µm wide and 8 mm long has a broad face of 0.8 mm², which meets about {fx(B.vessels.broad_face, 0)} vessels; counting its whole surface of {fx(B.vessels.surface_mm2, 2)} mm² the other way (length × surface ÷ 4) gives about {fx(B.vessels.whole_surface, 0)} [ours]. So: 200 to 300 vessels in the path, by two ways of counting, with a human brain’s vessel length applied to a probe that is built for animals, and with no preferred direction assumed, which the cortex does not strictly satisfy. It is an order of magnitude.</Prose>

<ShankFigure />

<H3>{"Where the simple pictures are good enough, and where they stop"}</H3>

<ul>
<li><strong>Arrives with the blood.</strong> The no-cells picture: whatever is in the blood is in the tissue. For a small fat-soluble molecule at the top of the range it is nearly right, {share(4, 0)} to {share(4, 1)}% in one pass. For sucrose it is wrong by a factor of several thousand.</li>
<li><strong>The size rule.</strong> The review quotes the rule of thumb that molecules which cross passively “have a MW &lt; 500 Da”, that is, are small. Beside it, the same review states: “Almost no large molecules and 98% of all small molecules do not cross the BBB.” So being small is close to necessary and far from enough. Sucrose is small.</li>
</ul>

<BarrierLab />

<H2>{"5. The count: what the tissue does around a foreign object"}</H2>

<H3>{"The number, its unit and its kind"}</H3>

<Prose>An electrode left in tissue is the glass box in the bank. Over weeks the tissue responds to it. A review of that literature gives the order of events <Src id="campbell">Campbell and Wu 2018, a review; times are those it reports from the studies it summarises</Src>:</Prose>

<Table caption={<>What a review reports around an implanted electrode <Src id="campbell">Campbell and Wu 2018</Src></>} headings={['when', 'what the review reports, in its words']} rows={[
  ['at once', '“microglial cells in the vicinity of the probe become activated”'],
  ['after about 12 hours', '“the microglial cells begin to migrate towards the implant”'],
  ['at two weeks', '“a shell of surrounding astrocytes, which predominately occupy the 50–150 µm space surrounding this core”; a “significantly decreased number of NeuN staining neuronal cell bodies in the 50 µm surrounding the electrode”'],
  ['at six and twelve weeks', 'the layers of microglia and astrocytes “are more compact and localized”'],
  ['the first weeks, electrically', '“impedance rises quickly and then begins to stabilize”'],
]} />

<Prose>The electrical side of that last row, the electrode as a circuit, belongs to <a href={unitsCircuits}>Physical Units and Circuit Foundations for Neural Engineering</a> and to <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a>. The number an experimenter watches is simpler: how many separate cells the recording still shows. A sorting program proposes groups of spikes as single cells; each group is a <strong>unit</strong>, and a unit is a guess about a sender, as the signalling lesson explained.</Prose>

<Prose><Src id="freire">Freire and colleagues 2011, measured</Src> One study followed that count. In rats with 32 tungsten wires of 35 µm in the motor cortex, the units per recording session were 72 ± 21 at 1 month, 39 ± 11 at 3 months and 11 ± 3.2 at 6 months (mean ± standard deviation; at most 4 units were sorted per wire). Twenty-four rats were used. How many rats stand behind each of the three counts, whether they are the same animals, and whether the spread is over animals or over sessions is not stated in what we read. The same study reports on the tissue: “limited neuronal loss and glial activation were observed on the implanted sites”. And it reports that the slow signal that many cells make together “is very robust and changes little over months”. These are two observations of one study: the count of units fell, and the tissue around the wires looked largely preserved.</Prose>

<Prose>A second study measured the size of the spikes themselves. In rhesus monkeys with silicon needle arrays (Utah arrays) in motor cortex, recorded on 382 days over 3.6 to 31.7 months (4 arrays in 3 animals), the peak-to-peak size of the recorded spikes fell by 2.4% a month on average, over the three longest implants; in two arrays of one animal it fell by 37% on average in the first two months <Src id="chestek">Chestek and colleagues 2011, measured</Src>. How well movement could be decoded from threshold crossings mostly did not follow that size (no significant correlation in 3 of the 4 arrays). So spikes did shrink in that study, slowly, but the study does not say why; several of the five causes simulated below would make them smaller.</Prose>

<Prose>The drawing sets the review’s order of events around one electrode beside the study’s unit counts. Read the panels from left to right and top to bottom, then the counts.</Prose>

<TissueResponseFigure />

<H3>{"Who sets it"}</H3>

<Prose>The tissue’s response does, in part, and the review above describes that part. But the study just quoted shows that a count can fall without much visible response, so the response is one possible reason, not the established one. A count is a blunt reading. To see how blunt, we simulated five different things that could happen around an electrode and set each to produce the same fall.</Prose>

<Prose>[ours; simulated; every number of the world is a [choice]. The density, the 60 µV at 50 µm and the fall with the square of the distance are those of the simulation of <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a>. The fixed threshold, the inner cut-off of 5 µm and the spread in loudness are new on this page, so this world hears more cells than that one: its detector, set at 6 × the scaled MAD after a 300 to 6,000 Hz band, came to about 219 µV and a median of 18 audible cells per electrode.] Cells lie at 300,000 per mm³ between 5 µm and 150 µm from each of 32 electrodes. A cell’s spike measures 60 µV at 50 µm and falls with the square of the distance; cells also differ in loudness among themselves (a spread of 0.3: the standard deviation of the natural logarithm of spike size). A cell is <strong>audible</strong> if its spike reaches the threshold of 120 µV, and the threshold is set from the noise level, as in practice. There is no sorter in this simulation: it counts <strong>the audible set</strong>, not units. On day one it holds {fx(audible.dayPerElectrode[0], 0)} to {fx(audible.dayPerElectrode[1], 0)} audible cells per electrode, where the study sorted at most 4 units per wire. The step from audible cells to units is not modelled here.</Prose>

<ul>
<li><strong>A dead zone</strong>: every cell nearer than a certain distance is lost.</li>
<li><strong>A thinned zone</strong>: a share of the cells within 50 µm is lost. This is the review’s “decreased number”, not a dead zone.</li>
<li><strong>Weaker spikes</strong>: every spike arrives smaller by one factor, as through a layer around the electrode.</li>
<li><strong>A higher floor</strong>: the noise level rises and the threshold with it.</li>
<li><strong>Random loss</strong>: each cell, near or far, is lost with the same chance.</li>
</ul>

<Prose>Each has one dial. The dials were set on five simulated arrays so that 11 of every 72 audible cells are left, and the readings below are from twenty other arrays (numbers 5100 to 5119). The dials came out at a dead zone of {fx(1000 * W.dial['dead zone'], 1)} µm, {pc(W.dial['thinned zone'], 0)}% of the cells within 50 µm lost, every spike × {fx(W.dial['weaker spikes'], 2)}, the threshold × {fx(W.dial['higher floor'], 2)}, and each cell kept with a chance of {fx(W.dial['random loss'], 3)}.</Prose>

<Prose>Seen from above, with one electrode in the middle, each dial does something different to the cells around it. Compare each panel with day one: which cells are gone, and how far out a cell is still heard.</Prose>

<LossPanelsFigure />

<Table caption="Five ways to lose the same share of the audible set: medians over 20 simulated arrays of 32 electrodes [ours; simulated]" headings={['what happened', 'share of the audible set left', 'threshold, against day one’s', 'median spike ÷ threshold', 'largest spike, against day one’s']} rows={['day one', ...audible.mechanisms].map(m => [MECHANISM_NAMES[m], `${kept(m)}%`, m === 'higher floor' ? `× ${fx(E32[m].threshold / 120, 2)}` : 'unchanged', med(m), big(m)])} />

<MechanismFigure />

<Prose>In the drawing each bar is a <strong>median</strong> over the twenty arrays, the value with half of them below and half above; the two marks on a bar are the smallest and the largest array.</Prose>

<H3>{"Where the simple readings are good enough, and where they stop"}</H3>

<Prose>The no-cells picture here is <strong>the unchanging recording</strong>: an electrode in passive material hears the same thing every month. The study’s unit counts say otherwise; its slow signal, which “changes little over months”, is where that picture is closest to right. Beyond it there are three simple readings an experimenter already holds, and one that takes more work.</Prose>

<ul>
<li><strong>The count alone.</strong> All five rows have the same share left, by the way the dials were set. The count cannot tell them apart. That is a statement about our simulation.</li>
<li><strong>The level alone</strong> (the noise level, from which the threshold is set). It names the higher floor without measuring a single spike: the threshold is {fx(E32['higher floor'].threshold / 120, 2)} times day one’s there and unchanged in the other four.</li>
<li><strong>Count and level together</strong> still leave four rows that look alike.</li>
<li><strong>Spike sizes divided by the threshold.</strong> Divide first: a median spike size in microvolts rises when the threshold rises, and then says nothing new. Divided, the higher floor and the weaker spikes are the same number on the same cells. What the sizes add is <strong>the dead zone</strong>: its median spike ÷ threshold is {med('dead zone')} against {med('weaker spikes')}, because a dead zone removes the nearest, loudest cells first. Over the twenty arrays the difference is {iv(lines.B2.value.alpha2)} (the mean, with a 95% interval: the range that would hold the mean difference in 95 of 100 repeats of the twenty arrays). It was the lowest of the four in {b7(2, 32).count} of 20 arrays, also when spikes fall with the first or third power of distance ({b7(1, 32).count} and {b7(3, 32).count} of 20). With only 4 electrodes and the first power it was the lowest in {b7(1, 4).count} of 20.</li>
</ul>

<Prose>What stays together. The thinned zone looks like weaker spikes on the median (difference {iv(lines.B6.value)}): a zone with fewer cells is not a dead zone. Weaker spikes and random loss differ a little on the largest spike, on average {iv(lines.B5.value.difference)}, and the reason lies in our own world: no cell is nearer than 5 µm [choice], which caps the largest spike. In a single array they cannot be told apart: random loss lay below weaker spikes in {lines.B5.value.arrays_random_below_weaker} of 20 arrays and above it in the rest.</Prose>

<Prose><strong>An open point, printed with its assumptions.</strong> On the numbers above, a spike reaches the threshold out to 35.4 µm if all cells were equally loud. The review reports fewer neurons within 50 µm. If one reads that as “every cell within 50 µm is lost” and takes cells as equally loud, nothing would be audible; yet the rat study recorded units for six months. Three assumptions are needed for that clash: that the loss is total, that the zone is 50 µm, and that cells do not differ in loudness. The first and the third are ours. In our simulation a total 50 µm zone leaves {sig(100 * zone('0').share_left, 2)}% of the audible set if cells are equally loud, {sig(100 * zone('0.3').share_left, 2)}% at the spread of 0.3 used here and {sig(100 * zone('0.6').share_left, 2)}% at a spread of 0.6. The review’s own word is “decreased”, and the rat study’s is “limited neuronal loss”. The three assumptions cannot all hold in general. We do not pick which one gives way.</Prose>

<CountLab />

<Prose>Naming the cause of a falling count from a real recording, with sorting, movement of the electrode and impedance in the picture, belongs to <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a>. Here there is no sorter and nothing moves.</Prose>

<H2>{"6. Four numbers, and who sets them"}</H2>

<Prose>The opening asked, for each number: what is it, who sets it, and where is “tissue is uniform passive material” good enough? <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> asks of any description where it stops, with a number; the last column answers that.</Prose>

<Table caption="The four numbers the cells that are not neurons hand to a designer" headings={['the number', 'who sets it', 'the simple pictures, and where each is good enough', 'where our description stops']} rows={[
  [<>Speed: spacing ÷ time per hop; {fx(hop[2].hop_us)}, {fx(hop[1].hop_us)} and {fx(hop[0].hop_us)} µs per hop in three kinds of mouse nerve <Src id="wu">Wu and colleagues 2012, measured</Src>, ours for the division; in cat nerve about 4.6 to 5.7 m/s per µm of fibre diameter <Src id="arbuthnott">Boyd and Kalu 1979, measured</Src></>, 'the wrapping cells: spacing and sheath', 'A fixed time per hop: only across fibres of the same proportions and maturity. Spacing hardly matters: at and above the grown spacing, by the paper’s words; not below it. The fixed multiplier: within 10% from 0.83 to 1.21 times the diameter it was taken at; repaired with √D beyond that', `The measured slope was taken on normal fibres; it says nothing about short internodes. Our fibre model gives ${ratio('load1', 0)} or ${ratio('load40', 0)} for the same comparison, according to a load at the node nobody measured for us; its lowest ratio is ${fx(fibre.lowestRatio, 2)} where the paper reports under half`],
  [<>Power: 10 to 13 W/kg <Src id="wong">Wong and colleagues 2013, a review</Src>; carried off by a sink of {fx(H.slow.sink_mw_g_k, 1)} to {fx(H.fast.sink_mw_g_k, 1)} mW per gram per kelvin [ours on model inputs]</>, 'neurons spend it; astrocytes and vessels supply it; blood carries the heat away', `Conduction only: its temperature is within 10% for a radius under ${fx(lines.C.value.radiusFast, 2)} mm (fast flow) or ${fx(lines.C.value.radiusSlow, 2)} mm (slow flow); ${fx(lines.C.value.baseFast, 2)} and ${fx(lines.C.value.baseSlow, 2)} times too hot at 4.55 mm. Blood only: far above the blood length of ${fx(H.fast.blood_length_mm, 1)} to ${fx(H.slow.blood_length_mm, 1)} mm`, 'Every temperature is computed, none measured. A sphere in unbounded uniform tissue; no standard was read by us'],
  [`The barrier: one-pass share ${share(0, 0)}% to ${share(4, 1)}% over four powers of ten of permeability [ours on source]`, 'the cells of the vessel wall, with the astrocytes', 'Arrives with the blood: nearly right for a small fat-soluble molecule, wrong by thousands for sucrose. The size rule: close to necessary, far from enough', 'One pass, nothing returning. Vessels in a shank’s path: 200 to 300, an order of magnitude'],
  [<>The count: 72, 39 and 11 units per session at 1, 3 and 6 months in one rat study <Src id="freire">Freire and colleagues 2011, measured</Src>; spike size falling 2.4% a month in monkeys <Src id="chestek">Chestek and colleagues 2011, measured</Src></>, 'in part the tissue’s response; the study found the fall with the tissue largely preserved', `The unchanging recording: closest for the slow summed signal. The count alone: cannot tell five causes apart. The level alone: names a higher floor. Count and level together: four causes left. Spike size ÷ threshold adds the dead zone (${med('dead zone')} against ${med('weaker spikes')})`, 'A simulation with no sorter: audible cells, not units. A thinned zone, weaker spikes and random loss are not told apart in one array'],
]} />

<Prose>What would an engineer do differently after this? Take the time a signal needs from measured arrival times, not from a multiplier, and expect a nerve with unusually short internodes to be slow. Before choosing a heat model, compare the size of the heat source with a few millimetres, and say of every temperature whether it was computed or measured. Ask of a substance not whether it is small but what its permeability is. And keep spike sizes and the noise level from the first day of a recording, not only the count of units. That last piece of advice follows from our simulation and is <strong>untested on recordings</strong>.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Three programs, Python with NumPy, one processor thread, nothing downloaded. <code>budget.py</code> is the arithmetic of sections 2 to 4 and prints in under a second. <code>audible.py</code> is the simulation of section 5 and takes a few seconds. <code>fibre.py</code> is the fibre model; its parts take one to two minutes each.</Prose>

<Program file="budget.py" />
<Program file="audible.py" />
<Program file="fibre.py" />

<Prose>Before the final runs we wrote down what each should show. Fifteen of the sixteen lines hold. One failed and is printed as failed.</Prose>

<Table caption="The lines fixed before the final runs, and what came out [ours]" headings={['line', 'fixed beforehand', 'what came out', 'verdict']} limit={20} rows={Object.keys(LINE_TEXT).map(k => [k, LINE_TEXT[k][0], LINE_TEXT[k][1](), lines[k].pass ? 'holds' : 'FAILED'])} />

<Prose>Line A7 failed on one ratio, as section 2 says. Its second half was not settled: the run that should have shown whether the event dies at a gap of 14 mm was stopped after 208 s of processor time with no answer, and nothing on this page rests on it.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>All six need paper and a calculator only. Try each before opening its hint. The answers of items 1 to 5 were worked out by a program before they were printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A nerve that is not in the table"}</H3>
<Prose>A nerve has a spacing of 540 µm and conducts at 30 m/s. What is its time per hop? Say which row of the mouse table it lies nearest to, and name one thing you may not conclude from that.</Prose>
<details><summary>Hint</summary><Prose>Spacing in µm divided by speed in m/s is a time in µs, as in section 2.</Prose></details>
<details><summary>Solution</summary><Prose>540 ÷ 30 = 18.0 µs. That lies between the same mutant at 16 weeks (11.5 µs) and the periaxin-null nerve at 3 weeks (24.0 µs), a little nearer the second. You may not conclude anything about the nerve’s age, its wrapping or its kind from that: the three rows show that the time per hop is not a fixed property of a nerve, and spacing and speed alone do not say why a nerve has the time it has.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A slower blood flow"}</H3>
<Prose>Take a blood flow of 0.006 per second, which none of the three choices of the heat lab offers, with the other inputs of section 3. What is the blood length? At which radius is the temperature given by conduction only 50% too high?</Prose>
<details><summary>Hint</summary><Prose>Use the formula for the blood length with κ = 0.528 W per metre per kelvin, blood 1,060 kg/m³ and 3,840 J per kg per kelvin. Conduction only is too high by the factor 1 + a/ℓ<sub>b</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>ℓ<sub>b</sub> = √(0.528 ÷ (1,060 × 3,840 × 0.006)) m = 4.65 mm. Conduction only is 50% too hot where a/ℓ<sub>b</sub> = 0.5, so at a radius of 2.32 mm. Both numbers are computed on other groups’ model inputs, for a sphere in uniform tissue; neither is measured.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A wider wall"}</H3>
<Prose>A molecule has a permeability of 3 × 10⁻⁶ cm/s. What is its one-pass share at a wall area of 250 cm² per gram and the flow of section 4? Which condition of the formula would you check first for a carried molecule?</Prose>
<details><summary>Hint</summary><Prose>Put the flow into mL per gram per second first, so that Π S / F has no unit.</Prose></details>
<details><summary>Solution</summary><Prose>The flow is 800 mL a minute over 1,500 g, 0.533 mL per gram per minute or 0.00889 mL per gram per second. Π S / F = 3 × 10⁻⁶ × 250 ÷ 0.00889 = 0.0844, and E = 1 − e<sup>−0.0844</sup> = 8.09%. For a carried molecule, check first that the carrier is not saturated: the permeability holds only near the concentration at which it was measured.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A doubled threshold, by formula"}</H3>
<Prose>By formula, not by the simulated world: cells at uniform density, spike size falling with the first power of distance, no inner stop. The threshold doubles. What share of the audible set is left? Then say in which direction an inner stop would move the answer.</Prose>
<details><summary>Hint</summary><Prose>Find how far out a spike still reaches the threshold, then remember that the number of cells within a distance grows with the volume of a sphere.</Prose></details>
<details><summary>Solution</summary><Prose>With size falling as 1/r, doubling the threshold halves the distance out to which a cell is audible. The count goes with the volume, so (1/2)³ = 12.5% is left. An inner stop removes the same inner shell from both counts; the shell is a larger part of the smaller count, so the share left falls below 12.5%.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The brook at half flow"}</H3>
<Prose>In the brook, the flow halves. By how much does a 300 W heater now warm the running water? What is the corresponding change in the tissue, and which number of section 3 moves with it?</Prose>
<details><summary>Hint</summary><Prose>The running water loses heat two ways: to the flow and through its surface. Only the first halves.</Prose></details>
<details><summary>Solution</summary><Prose>Half the flow, 0.025 litres a second, carries 0.025 × 4,186 = 104.7 W per kelvin; with 60 W per kelvin through the surface that is 164.7 W per kelvin, so 300 W warms the water by 1.82 K, against 1.11 K before [choice; the brook is invented]. In tissue, halving the blood flow halves the sink, and the blood length grows by √2, because it goes as one over the square root of the flow.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Two numbers a day"}</H3>
<Prose>A design question with no single answer. You may keep two numbers a day from a recording array for a year. Which two, and which of the five causes of section 5 could each rule out? Which could neither?</Prose>
<details><summary>Hint</summary><Prose>For each cause, ask which reading it changes in the simulation of section 5: the count, the level, or the spike sizes divided by the threshold.</Prose></details>
<details><summary>Solution</summary><Prose>A good answer names two readings, says for each which cause it can rule in or out in the simulation of section 5, and names what neither separates. It also says that this rests on a simulation with no sorter and is untested on recordings.</Prose><Prose>An example: keep the noise level and the median spike ÷ threshold. The level rules a higher floor in or out, because the threshold is set from it. The ratio rules a dead zone in or out, because a dead zone removes the nearest, loudest cells first. Neither separates a thinned zone, weaker spikes and random loss. Keeping the count instead of one of them would add nothing that tells the causes apart, because all five were set to the same count.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Wu and colleagues (2012), <em>Increasing internodal distance in myelinated nerves accelerates nerve conduction to a flat maximum</em>, <em>Current Biology</em> 22:1957–1961. Read how spacing and speed were measured in the same nerves, and the chart of the normal mice that this page reads only by eye.</li>
<li>Wong and colleagues (2013), <em>The blood-brain barrier: an engineering perspective</em>, <em>Frontiers in Neuroengineering</em> 6:7. The cells of the barrier, the measured permeabilities and the vessel numbers used in section 4.</li>
<li>Campbell and Wu (2018), <em>Chronically implanted intracranial electrodes: tissue reaction and electrical changes</em>, <em>Micromachines</em> 9:430. What the tissue does around an electrode, week by week.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Each paper was opened on its publisher’s page or on PubMed Central on 26 December 2026 and read as quoted passages; those marked 29 December 2026 were read then, in a browser, on the page named. Passages in quotation marks are the papers’ words.</Prose>
<ul>
<li id="ref-wu">Wu LMN, Williams A, Delaney A, Sherman DL, Brophy PJ (2012). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3482659/">Increasing internodal distance in myelinated nerves accelerates nerve conduction to a flat maximum</a>. <em>Current Biology</em> 22:1957–1961. Text read on 26 December; its Figure 3 (internode length and speed of normal and mutant mice) looked at on 29 December, bars read by eye.</li>
<li id="ref-arbuthnott">Arbuthnott ER, Boyd IA, Kalu KU (1980). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1274542/">Ultrastructural dimensions of myelinated peripheral nerve fibres in the cat and their relation to conduction velocity</a>. <em>Journal of Physiology</em> 308:125–157. Abstract read on 29 December (the body is scanned pages, not read). It combines its own measurements of the sheath with Boyd and Kalu’s (1979) speeds, 5.7 times the outer diameter for groups I and alpha and 4.6 times for groups II, III and gamma; we did not open Boyd and Kalu (1979) itself.</li>
<li id="ref-koestinger">Koestinger G, Martin KAC, Roth S, Rusch ES (2017). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5585309/">Synaptic connections formed by patchy projections of pyramidal cells in the superficial layers of cat visual cortex</a>. <em>Brain Structure and Function</em> 222:3025–3042. Read on 29 December on PubMed Central; used only for its statement of Waxman and Bennett’s (1972) slope of 5.5 m/s per µm, which we did not open.</li>
<li id="ref-ronzano">Ronzano R, Thetiot M, Lubetzki C, Desmazieres A (2020). <a href="https://doi.org/10.3389/fncel.2020.00042">Myelin plasticity and repair: neuro-glial choir sets the tuning</a>. <em>Frontiers in Cellular Neuroscience</em> 14:42.</li>
<li id="ref-scurfield">Scurfield A, Latimer DC (2018). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5766232/">A computational study of the impact of inhomogeneous internodal lengths on conduction velocity in myelinated neurons</a>. <em>PLoS ONE</em> 13:e0191106. Read again on 29 December with its equations: the model fibre is 10 µm across with internodes of 1,150 µm; 40.44 m/s uniform, 31.91 m/s with every internode halved.</li>
<li id="ref-alcami">Alcami P, El Hady A (2019). <a href="https://doi.org/10.3389/fncel.2019.00413">Axonal computations</a>. <em>Frontiers in Cellular Neuroscience</em> 13:413.</li>
<li id="ref-budd">Budd JML, Kisvárday ZF (2012). <a href="https://doi.org/10.3389/fnana.2012.00042">Communication and wiring in the cortical connectome</a>. <em>Frontiers in Neuroanatomy</em> 6:42.</li>
<li id="ref-wong">Wong AD, Ye M, Levy AF, Rothstein JD, Bergles DE, Searson PC (2013). <a href="https://doi.org/10.3389/fneng.2013.00007">The blood-brain barrier: an engineering perspective</a>. <em>Frontiers in Neuroengineering</em> 6:7.</li>
<li id="ref-marblestone">Marblestone AH and colleagues (2013). <a href="https://doi.org/10.3389/fncom.2013.00137">Physical principles for scalable neural recording</a>. <em>Frontiers in Computational Neuroscience</em> 7:137.</li>
<li id="ref-hong">Hong W, Lee J, Kim D, Hwang Y, Kwon H-J, Jang JE, Kang H (2021). <a href="https://doi.org/10.3390/electronics10020118">Computational thermal analysis of the photothermal effect of thermoplasmonic optical fiber for localized neural stimulation in vivo</a>. <em>Electronics</em> 10:118. Its Table 1 was read on the page image.</li>
<li id="ref-wolf">Wolf PD (2008). <a href="https://www.ncbi.nlm.nih.gov/books/NBK3932/">Thermal considerations for the design of an implanted cortical brain–machine interface (BMI)</a>. In Reichert WM (ed.), <em>Indwelling Neural Implants</em>, CRC Press. The whole chapter read on 29 December on the NCBI Bookshelf.</li>
<li id="ref-cfr">United States Code of Federal Regulations, <a href="https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-1/subpart-I/section-1.1310">47 CFR 1.1310, Radiofrequency radiation exposure limits</a>, current text on eCFR, read on 29 December. Section (c): general population, 0.08 W/kg over the whole body and 1.6 W/kg over any 1 g of tissue.</li>
<li id="ref-raducanu">Raducanu BC and colleagues (2017). <a href="https://doi.org/10.3390/s17102388">Time multiplexed active neural probe with 1356 parallel recording sites</a>. <em>Sensors</em> 17:2388.</li>
<li id="ref-miziev">Miziev S, Pawlak WA, Howard N (2024). <a href="https://doi.org/10.3389/fnins.2023.1320441">Comparative analysis of energy transfer mechanisms for neural implants</a>. <em>Frontiers in Neuroscience</em> 17:1320441.</li>
<li id="ref-li">Li Y-T, Yang L-Y, Hsu W-T, Peng C-W (2020). <a href="https://doi.org/10.3390/s20164610">Designing and implementing an implantable wireless micromanometer system for real-time bladder pressure monitoring: a preliminary study</a>. <em>Sensors</em> 20:4610. Used only for its sentence about a standard.</li>
<li id="ref-campbell">Campbell A, Wu C (2018). <a href="https://doi.org/10.3390/mi9090430">Chronically implanted intracranial electrodes: tissue reaction and electrical changes</a>. <em>Micromachines</em> 9:430.</li>
<li id="ref-freire">Freire MAM and colleagues (2011). <a href="https://doi.org/10.1371/journal.pone.0027554">Comprehensive analysis of tissue preservation and recording quality from chronic multielectrode implants</a>. <em>PLoS ONE</em> 6:e27554.</li>
<li id="ref-chestek">Chestek CA and colleagues (2011). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3644617/">Long-term stability of neural prosthetic control signals from silicon cortical arrays in rhesus macaque motor cortex</a>. <em>Journal of Neural Engineering</em> 8:045005. Read on 29 December on PubMed Central.</li>
</ul>
<Prose>Not read, and named above only as other papers name them: ISO 14708-1 (a paid standard); Kim and colleagues (2007). Not used: Hartline and Colman (2007), <a href="https://doi.org/10.1016/j.cub.2006.11.042"><em>Rapid conduction and the evolution of giant axons and myelinated fibers</em></a>, <em>Current Biology</em> 17:R29–R35, which would have given the diameter at which a wrapped fibre overtakes an unwrapped one; its publisher’s page answered with a security check on 29 December and no other legitimate copy was found, so the page states no such diameter. <a href={repair}>Neural Development, Injury and Repair as Engineering Constraints</a> takes up regrown fibres, whose internodes the first paper describes as short.</Prose>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose><strong>Readiness.</strong> You are ready to go on if you can say, without looking back: why spacing in µm over speed in m/s is a time in µs; which two rows of the mouse table are the same animal, and what the third row forbids you to conclude; why a speed in proportion to diameter is a fixed time per hop only when the spacing grows with the fibre; where a fixed multiplier is within 10%; why conduction only works for a source of 0.1 mm radius and blood only for the whole organ; why no figure in section 3 is called a limit; what one pass of blood gives up of sucrose and of a fat-soluble molecule; and which of five causes the level alone names, which one spike sizes add, and which three stay together.</Prose>
<Prose>Lessons that continue from here: <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> for why a wrapped stretch charges as it does, and <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a> for why short internodes conduct slowly; <a href={wireless}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a> for heat from a device, with the standards in hand; <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a> for the electrode as a circuit in tissue; and <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a> for naming the cause of a falling count in a real recording.</Prose>
</section>

</div>,
};
