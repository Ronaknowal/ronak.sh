import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, CalendarFigure, CountFigure, LatencyFigure, NervesFigure, PruneFigure, RaceFigure, RoutesFigure, SpinesFigure } from '../../components/lesson-labs/neurorepair-reading-flow/RepairFigures.jsx';
import { RaceLab, ReadingsLab, RoutesLab } from '../../components/lesson-labs/neurorepair-reading-flow/RepairLabs.jsx';
import { Table } from '../../components/lesson-labs/neurorepair-reading-flow/RepairShared.jsx';
import { detect, knob, lines, race, run, share, split } from '../neurorepair-results.js';
import { sources } from '../neurorepair-sources.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neurorepair/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), plasticity = topic('plasticity-sensory-systems-motor-systems'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), materials = topic('neural-interface-materials-mechanics-and-foreign-body-response'), emg = topic('emg-peripheral-nerve-recordings-and-motor-unit-signals'), comparative = topic('comparative-neural-systems-model-organisms-and-translation'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), responsible = topic('responsible-animal-human-tissue-and-preclinical-neural-research'), tissue = topic('neural-tissue-engineering-organoids-and-biohybrid-interfaces'), rehab = topic('neurofeedback-rehabilitation-learning-and-evidence-of-transfer'), intervals = topic('hypothesis-testing-confidence-intervals'), propagation = topic('action-potential-propagation-and-myelinated-axon-conduction');

/* Every simulated number is read from the data module and rounded once, here. */
const pm = c => `${acc(c.mean)} ± ${acc(c.half)}`;
const sgn = c => `${c.mean < 0 ? '−' : '+'}${acc(Math.abs(c.mean))} ± ${acc(c.half)}`;
const D = detect.default, D7 = detect['psi0_0.7'];
const S = share.default, SX = share.displace;
const L6 = lines.L6.value;
const G = sources.gordon2011;
const raceAt = (a, v, d) => race.find(r => Math.abs(r.a_inf - a) < 1e-9 && r.v === v && r.d === d).share;
const L1 = lines.L1.cells, L1b = lines.L1b.cells;
const ARMS = [['score gain', 'the score gain'], ['constrained score gain', 'the constrained score gain'], ['amplitude ratio', 'the amplitude'], ['motor-unit count ratio', 'the motor-unit count'], ['late motor units', 'late motor units (of 20 sampled)'], ['calendar rule', 'the calendar rule'], ['late or count', 'late motor units or the count'], ['all readings together', 'all five readings together']];
const SHARE_ARMS = [['the average', 'the average of past injuries'], ['cut-share curve', 'the cut-share curve'], ['all of it', '“all of it”'], ['calendar rule', 'the calendar rule'], ['motor-unit count', 'the motor-unit count'], ['late motor units', 'late motor units'], ['count and late, averaged', 'count and late, averaged'], ['curve and readings together', 'the curve and the readings together']];
const minutes = (run.cpuSeconds / 60).toFixed(1);
/* the score, the constrained score and the amplitude: lowest and highest balanced accuracy over the four days */
const plain = ['score gain', 'constrained score gain', 'amplitude ratio'].flatMap(k => ['30', '60', '120', '240'].map(d => D[d][k].mean));
const plainLo = Math.min(...plain), plainHi = Math.max(...plain);

export default {
  title: 'Neural Development, Injury and Repair as Engineering Constraints',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nrep-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways; Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier; Plasticity, Sensory Systems & Motor Systems. What this lesson needs from them is repeated here in a sentence each.">Learn how a nervous system is built, how a nerve fails and how it comes back, as limits an engineer works within: how fast tissue returns, what closes the door on it, and which reading can tell whether a returned score is repaired tissue.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7. The sweep table in section 6 can be skimmed; nothing later needs its rows.</Prose>

<Prose>A landslide cuts the telephone lines from the switchboard to a hillside village. A crew re-lays line from the switchboard, a fixed number of metres a day, down the old ducts where they survived. Houses left without a line too long are given up and cannot be reconnected; some new lines are plugged into the wrong house. Meanwhile neighbours whose lines survived run extensions over the fence, and families walk to the café to use its phone. <strong>The council’s count of completed calls rises in every case.</strong> Did the crew fix the lines?</Prose>

<Prose>A cut nerve is the village. Function comes back over weeks or months, or it does not. An engineer who builds something for that time, a bridge across a gap, a stimulator, a recording that follows recovery, needs three things: how fast tissue comes back, what closes the door on it, and, when a score improves, <strong>how anyone would know whether the tissue repaired</strong>.</Prose>

<Prose><strong>Nothing on this page is a claim about treatment, a device’s safety or any patient’s outcome, and nothing on it is to be tried on a person or an animal.</strong> The village is a picture with invented numbers. Figures from papers are given with what they were measured in. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<Prose>In brief. A nervous system is built by making too many connections and keeping the used ones. A cut axon in a nerve of a limb regrows slowly while its target stops accepting it, so distance decides how much can return; in the brain and spinal cord cut axons mostly do not regrow. Three routes bring a score back: <strong>regrowth</strong>, <strong>take-over</strong> by surviving axons, and <strong>compensation</strong>. In our simulation of a rat-sized muscle, the task score and the muscle’s response tell whether regrowth has arrived with a balanced accuracy of {acc(plainLo)} to {acc(plainHi)} (balanced accuracy is the mean of the share of regrowing injuries called regrowing and the share of stopped injuries called stopped; a coin scores .500). The calendar rule, distance divided by 1 mm/day, gives a day and no share, and scores .500 after day 30. <strong>A latency reading of single motor units tells it early only if newly arrived fibres conduct at about a third to a half of normal speed</strong> ({acc(D['30']['late motor units'].mean)} at day 30); at 0.7 of normal the lead is gone ({acc(D7['30']['late motor units'].mean)} against {acc(D7['30']['constrained score gain'].mean)} for the constrained score); no source we could read gives that speed. It fades as regrown fibres mature ({acc(D['240']['late motor units'].mean)} at day 240). A count of motor units tells steadily but modestly ({acc(D['60']['motor-unit count ratio'].mean)} to {acc(D['240']['motor-unit count ratio'].mean)}). For “how much came back by regrowth” no rule wins everywhere. At day 30 the curve in how much was cut and the readings, fitted together, is best under both choices below (error {acc(S['30']['curve and readings together'].mean)} and {acc(SX['30']['curve and readings together'].mean)}). From day 60 no rule wins under both: if arriving axons do not push out the sprouts, a plain curve in how much was cut is best (error {acc(S['120']['cut-share curve'].mean)} at day 120, against {acc(S['120']['count and late, averaged'].mean)} for the best reading; we had expected it to lead at every day, and at day 30 it did not); if they do, the plainest rule of all, “every returned point is regrowth”, is best ({acc(SX['120']['all of it'].mean)} at day 120). No source we read settles which.</Prose>

<H2>{"1. Three routes back"}</H2>

<Prose>From <a href={anatomy}>Functional Neuroanatomy</a> this lesson needs one picture: a <strong>motor neuron</strong> sits in the spinal cord and sends one axon down a nerve to a muscle. A <strong>motor unit</strong> is one motor neuron and the muscle fibres it drives. A cut in the nerve leaves the cut axons’ fibres without a nerve: <strong>orphaned</strong>. Then the score of a task the muscle serves can come back by three routes.</Prose>

<RoutesFigure />

<ul>
<li><strong>Regrowth</strong> (amber): a cut axon grows back past the injury and reconnects to fibres of its own muscle. Some regrowing axons enter a path to the wrong target; a review we read says they “fail to select their original endoneurial tubes” <Src id="gordon2020">Gordon 2020</Src>.</li>
<li><strong>Take-over</strong> (blue): a surviving axon sprouts and adopts orphaned fibres, so its motor unit grows. The same review gives “a limit of 5–8 fold”, which “compensates for up to ~80% reductions” in the number of motor units <Src id="gordon2020">Gordon 2020</Src>.</li>
<li><strong>Compensation</strong> (salmon): the task is done another way, with other muscles or another movement. One study defines it as movements “performed in a new manner using alternate movement patterns”, and true recovery as “the ability to perform movements in the same manner as they were done before injury” <Src id="nibras">Nibras and colleagues 2021, definitions only</Src>. Compensation adds score and no force.</li>
</ul>

<Prose>The take-over figure says how far take-over alone can go. If a motor unit can grow to at most <em>c</em> times its size, the survivors refill the whole muscle as long as at least 1/<em>c</em> of the motor units survive: 20% at 5 times, 12.5% at 8 times [ours, from the review’s range]. That holds only if every orphaned fibre is within reach of a sprout. Below that share, force is missing for good unless regrowth returns.</Prose>

<Prose>In the village, regrowth is the crew, take-over the extensions over the fence, compensation the café phone. To know which route is open, start with how the tissue was built.</Prose>

<H2>{"2. Built by making too many and keeping the used"}</H2>

<Prose>A nervous system does not wire each connection once and correctly. It makes more than it keeps. At the junction between nerve and muscle this has been watched closely: “In newborn animals, skeletal muscle fibers are polyinnervated” — several axons end on one fibre — and “by the end of the competition, 2 weeks later, the NMJ are innervated by only one axon” <Src id="tomas">Tomàs and colleagues 2017, a review; newborn mice and rats</Src>. At days 6 to 7 about half of the junctions already have one axon; all have one by day 15. The middle drawing shows a fibre of the other half, still with two.</Prose>

<PruneFigure />

<Prose>Which axon stays is decided by use. The review writes that “asynchronous activity promotes synapse elimination whereas synchronous activity prevents it”. This is plasticity in the sense of <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a>: a change that outlasts its cause, here in an animal, over two weeks, lasting for life.</Prose>

<Prose>The human cortex does the same over decades. In the prefrontal cortex, examined after death in Golgi-stained tissue from newborns to a person of 91, the dendritic spines of pyramidal neurons (the small bumps on which most excitatory synapses sit) were two to three times as dense in childhood as in adults. Their density began to fall at puberty, and making and removing them went on through the third decade of life before it settled <Src id="petanjek">Petanjek and colleagues 2011; person, one area of cortex, layers 3 and 5</Src>.</Prose>

<SpinesFigure />

<Prose>Look along each stretch of dendrite in the drawing: the child’s is crowded with spines, each ending in a small head where a synapse sits; the adult’s, the same length, has well under half as many. Nobody prunes them by hand. As at the junction, the ones that are used are kept.</Prose>

<Prose>Two consequences for an engineer. A count of connections taken while pruning runs is not the count that will last. And a device placed in a growing system meets a target that is still changing under it. Repair in an adult runs growth again, with a worse map, and the first thing it meets is the debris of the cut.</Prose>

<H2>{"3. The injury calendar"}</H2>

<Prose>An injury starts several clocks at once, and they are not the same kind of time. The plasticity lesson’s rule holds here: say for each figure what kind of time it is, and do not line up figures of different kinds. The drawing puts five on one axis, each with its kind and its setting.</Prose>

<CalendarFigure />

<Prose>Read across: first sprouts appear “within 24 h, and usually within 3 h after injury” <Src id="kvistad">Kvistad and colleagues 2024, a review, nerves of the limbs</Src>. Axons then cross a repair site over about a month: a review’s figure legend gives a latent period of “2–3 days” and “all axons crossing the site by 28 days” <Src id="gordon2020">Gordon 2020; the legend does not name the species</Src>. In the spinal cord of people, retraction bulbs, the swollen ends of cut axons, “have been identified more than four decades after spinal cord injury” <Src id="kvistad">Kvistad and colleagues 2024</Src>. Two of these clocks race each other.</Prose>

<H2>{"4. The race: regrowth against a closing window"}</H2>

<Prose>In a nerve of a limb, the cut end regrows. A paper’s introduction states that “peripheral nerves regenerate at 1–3 mm/day, resulting in delays of months and, in humans, even years” <Src id="gordon2019">Gordon, Wood and Sulaiman 2019</Src>; a review writes of “the slow rate of 1 mm/day regeneration rate in human” <Src id="gordon2020">Gordon 2020</Src>. That is the crew’s metres a day. Note the two speeds on this page: a signal crosses a nerve at tens of metres a <em>second</em> (<a href={glia}>Neural Cell Biology</a> uses <em>v</em> for it); an axon grows at a millimetre or so a <em>day</em>. We write the second <em>v</em><sub>grow</sub>, in mm/day.</Prose>

<RaceFigure />

<Prose>Follow the drawing from left to right. The motor neuron sits in the spinal cord, and its axon runs down to the injury. Past it the growth cone advances into the far stump, down empty tubes that still hold debris, with <em>d</em> millimetres to go to the muscle. While it travels, the clock under the muscle runs: the longer the wait, the lower the chance that the muscle accepts it, down to a floor but not to zero. The next paragraphs put numbers on that clock.</Prose>

<Prose>Meanwhile the far end stops waiting. In rats whose tibial nerve was joined to the common peroneal nerve, the number of motor neurons that regenerated into the muscle fell from {G.immediate} ± {G.immediateSe} after immediate repair to {G.stump} ± {G.stumpSe} when the repair was delayed and the distal stump and the muscle were left denervated together <Src id="gordon2011">Gordon, Tyreman and Raji 2011; ± as printed there</Src>. With a denervated graft instead the count settled at {G.graft} ± {G.graftSe}, with a time constant of {G.tauGraft} days in the paper’s results. A figure legend calls the time constants of the fall with the graft denervated and with the muscle denervated “the same ({G.tauLegend[0]} and {G.tauLegend[1]} d)”, without saying which number belongs to which condition; with only the motor neurons kept cut it settled at {G.axotomy} ± {G.axotomySe}, with a time constant of {G.tauAxotomy} days. In the village, houses are given up.</Prose>

<Prose>Over months the far end closes almost completely. In rats whose tibialis anterior muscle was left without a nerve for different times and then given a freshly cut nerve, more than six months of waiting left 15 ± 4 motor units against 137 ± 21 after an immediate repair <Src id="fu">Fu and Gordon 1995, abstract; rats according to the index terms; mean ± standard error</Src>. The muscle had not refused the axons: each regenerated axon took on three to five times as many fibres as normal, yet fewer than half the fibres were reinnervated, and the reinnervated ones stayed small (1,171 ± 84 µm² against 2,700 ± 47 µm²). The authors trace the loss to the decay of the sheaths inside the muscle that guide the axons in. That is a later point than our window of 47 days reaches, and it says the same thing more strongly: a late repair brings back few motor units, however willing the muscle.</Prose>

<Prose><strong>Our step, said once and repeated wherever a number below concludes:</strong> the paper counted motor neurons that regenerated after a <em>delayed repair</em>. We read that count as the chance that an axon arriving after the far end has waited <em>t</em> days reconnects, the <strong>acceptance</strong> <em>a</em>(<em>t</em>):</Prose>

<Equation>{'a(t) = a_\\infty + (1 - a_\\infty)\\, e^{-t/\\tau_w}'}</Equation>

<Prose>Here τ<sub>w</sub> is the <strong>closing window</strong> (47 days, our [choice] between the paper’s 45 and 49, used for both conditions) and <em>a</em><sub>∞</sub> where acceptance settles after a long wait: 13/99 for stump and muscle denervated together, 41/99 for a denervated graft. An axon that starts growing past the repair on day <em>t</em><sub>0</sub>, drawn evenly between 2 and 28 (the <strong>start stagger</strong>), arrives at the muscle, <em>d</em> mm away, on day <em>t</em><sub>0</sub> + <em>d</em>/<em>v</em><sub>grow</sub>. Averaging the acceptance over the stagger gives the share of cut axons that reconnect:</Prose>

<Equation>{'\\overline{a} = a_\\infty + (1 - a_\\infty)\\, e^{-d/(v_{\\rm grow}\\tau_w)}\\; \\frac{\\tau_w\\left(e^{-2/\\tau_w} - e^{-28/\\tau_w}\\right)}{26}'}</Equation>

<Prose>This holds if the rate is the same all the way and nothing else limits the axon. Misdirected axons are not in it: multiply by one minus the misdirected share for the share that reconnects to the right muscle.</Prose>

<Table caption="Share of cut axons that reconnect [ours, from the formula above; acceptance read from a count after delayed repair in rats]" headings={['condition and growth rate', 'd = 10 mm', 'd = 30 mm', 'd = 60 mm', 'd = 100 mm']} rows={
  [[13 / 99, 'stump and muscle'], [41 / 99, 'graft']].flatMap(([a, name]) => [1, 2, 3].map(v => [`${name}, ${v} mm/day`, ...[10, 30, 60, 100].map(d => acc(raceAt(a, v, d)))]))} />

<Prose>The plain alternative is <strong>the calendar rule</strong>: distance divided by 1 mm/day gives the day regrowth arrives, and that is all. It gives a day and no share. The formula says how much the day costs: at 30 mm and 1 mm/day, {acc(raceAt(13 / 99, 1, 30))} of the cut axons reconnect with the stump-and-muscle figure and {acc(raceAt(41 / 99, 1, 30))} with the graft figure, both resting on reading a delayed-repair count as acceptance at arrival.</Prose>

<Prose>Which knob matters? The arrival day moves by −<em>d</em>/<em>v</em><sub>grow</sub>² per mm/day of rate and by 1 per day of start. A given fraction cut from the rate saves (<em>d</em>/<em>v</em><sub>grow</sub>) times that fraction; the same fraction cut from the start saves <em>t</em><sub>0</sub> times it. So the rate matters more exactly when the travel time is longer than the start. At 30 mm and 1 mm/day, letting every axon start on day 2 gives {acc(knob.noStagger)}; doubling the rate instead gives {acc(knob.doubleRate)} [ours].</Prose>

<Prose>The lab asks: how far away can an injury be before most cut axons can no longer reconnect?</Prose>

<RaceLab />

<Prose>The regrown fibre itself differs from the one it replaces. <a href={glia}>Neural Cell Biology</a> met a mouse mutant whose short internodes conducted at under half the normal speed at 3 weeks; for regrown nerves the sources we read point both ways. <a href={glia}>Neural Cell Biology</a> showed that a myelinated fibre conducts by hops from node to node. In a regrown nerve the wrapping cells leave short stretches: “regenerated and remyelinated peripheral nerves in rodents have uniformly short internodal lengths” <Src id="wu">Wu and colleagues 2012</Src>. In rats whose sciatic nerve was cut and sewn together at once, the regenerated fibres had internodes mostly of 100 to 400 µm, varying widely and hardly growing with the fibre’s diameter, and their motor conduction speed stayed below the controls’ 74.2 m/s at 50, 100, 150 and 200 days; it rose between 50 and 200 days as the fibres grew thicker <Src id="ikeda">Ikeda and Oka 2012; rat, 6 animals a group</Src>. So regrown fibres were slower for months, but that study ties the speed to the fibres’ diameter, which grew, not to their internodes, which stayed short; it does not separate the two. <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a> bounds this in its model: with identical nodes, halving the spacing cost at most a factor √2 in speed, so short internodes alone cannot explain a loss larger than that. The same paper quotes an earlier study in rabbits in which internodes were reduced, “nevertheless, nerve conduction velocities were normal” [source: as quoted by <a href="#ref-wu">Wu and colleagues 2012</a>]. A published simulation finds the speed falls as more internodes are replaced by short ones, by about a tenth when a third are replaced at random, and by 11% for a fully remyelinated thin fibre <Src id="scurfield">Scurfield and Latimer 2018, model</Src>. In the village, re-laid line has more joints; whether the ping answers later depends on whether the joints cost time.</Prose>

<H2>{"5. Where nothing regrows"}</H2>

<Prose>In the brain and spinal cord the crew barely moves.</Prose>

<NervesFigure />

<Prose>In the top drawing the regrowing axon has a cleared tube ahead of it; in the bottom one the cut axon ends in a bulb, with debris around it and a scar across its path. A review of the human nervous system says neurons there “have severely limited abilities to regenerate” and names three kinds of reason <Src id="kvistad">Kvistad and colleagues 2024</Src>. The neurons themselves: a sensory neuron’s branch into the spinal cord fails to regrow where its branch into a limb nerve succeeds. The myelin of the brain: “MAG, NOGO, OMgp and the astroglial CSPG all activate RhoA, thereby preventing neural regrowth”. And the scar the astrocytes build, which in the review’s words is thought to “protect the surrounding tissue but comes at the cost of axonal regrowth”; preventing it “may also lead to increased lesion size”. The scar has two faces: the same tissue that blocks regrowth also walls off the damage.</Prose>

<Prose>Debris is cleared slowly too: the review writes that macrophages and Schwann cells clear myelin “more efficiently than microglia in the CNS”. The review also describes surviving neurons reorganising their synapses and unaffected axons sprouting. In the village, this is a part of town where the ducts collapsed and filled with rubble.</Prose>

<Prose>For an engineer the consequence is plain: a device that counts on axons regrowing across a lesion of the brain or spinal cord counts on something the sources call severely limited. The tissue around an implant, the foreign-body response, is a different matter and belongs to <a href={materials}>Neural Interface Materials, Mechanics and Foreign-Body Response</a>. So whether anything regrew is a question a reading must answer.</Prose>

<H2>{"6. Which reading tells which route"}</H2>

<Prose>To see what readings can and cannot tell, we built a toy muscle and let all three routes run [ours]. It is a nerve of a limb, rat-sized, because there a cut can regrow or fail. Its parts:</Prose>

<ul>
<li><strong>The muscle</strong>: 100 motor units [choice, near the 99 of the rat source]. An injury cuts a share of them, drawn between 0.3 and 1.0, at a distance <em>d</em> between 10 and 60 mm from the muscle.</li>
<li><strong>Regrowth</strong>: each cut axon starts on a day between 2 and 28, grows at a rate between 1 and 3 mm/day, enters a wrong path with a chance between 0.2 and 0.6 [choice], and is accepted with <em>a</em>(<em>t</em>) at 13/99 and 47 days. An accepted motor unit fills towards 5 times its size with a time constant of 15 days [choice].</li>
<li><strong>Take-over</strong>: from day 7, survivors adopt orphaned fibres with a time constant of 30 days, up to 5 times their size [choice; 5 from the review’s range].</li>
<li><strong>Compensation</strong>: adds up to 0.4 to the score with a time constant of 20 days [choice].</li>
<li><strong>Whether arriving axons can take fibres that sprouts already adopted.</strong> No source we read says. We run both: sprouts kept, and sprouts pushed out.</li>
</ul>

<Prose>Half of the injuries regrow; in the other half regrowth stops at the repair site. On day 30, 60, 120 or 240 an engineer takes five readings, each against the same reading on day 3, before any sprout or arrival:</Prose>

<ul>
<li><strong>the score gain</strong>: a task score from 0 to 1 (the innervated share of the muscle, plus compensation in what is missing), with an error of 0.03;</li>
<li><strong>the constrained score gain</strong>: the same task with the other way blocked, so compensation adds nothing;</li>
<li><strong>the amplitude</strong>: the muscle’s whole response to a shock of the nerve, proportional to its innervated fibres, error 5%;</li>
<li><strong>the motor-unit count</strong>: how many motor units drive the muscle, error 20% [choice]; take-over makes motor units larger, not more numerous;</li>
<li><strong>late motor units</strong>: 20 motor units sampled, each with its latency from a shock 20 mm above the injury; a <strong>late motor unit</strong> is one beyond the 99th percentile of the uninjured side at the same distance. A regrown fibre conducts at a <strong>speed share</strong> ψ of normal over its regrown stretch: 0.3 on arrival [choice], maturing towards a value between 0.7 and 1.0 with a time constant of 60 days [choice]. A sprouted terminal adds up to 0.3 ms to a surviving motor unit’s latency, in proportion to how far it has grown [choice]. This reading assumes single motor units read one by one, each with its latency to 0.03 ms and with their size. That is an idealisation; the methods belong to <a href={emg}>EMG, Peripheral Nerve Recordings and Motor-Unit Signals</a>, and a compound response of the whole muscle was not simulated.</li>
</ul>

<Prose>The drawing sets out the late-motor-unit reading: the shock 20 mm above the injury, the stretch that regrew, and the record at the muscle.</Prose>

<LatencyFigure />

<Prose>How much later is a regrown motor unit? A stretch of <em>d</em> mm at speed ψ<em>v</em> instead of <em>v</em> adds</Prose>

<Equation>{'\\Delta L = \\frac{d}{v}\\left(\\frac{1}{\\psi} - 1\\right)'}</Equation>

<Prose>milliseconds (mm divided by m/s gives ms). At 30 mm, 40 m/s and ψ = 0.8 that is 0.75 ms × 0.25 = 0.19 ms; the normal motor units of our toy spread by 12% in speed, about 0.15 ms at 50 mm from the shock [ours]. So a matured regrown fibre is about one spread late, and the reading needs several motor units. As ψ approaches 1 it can see nothing. This holds if the speed is the same along the regrown stretch and the junction delay is the same in both.</Prose>

<Prose>The lab asks: with the same injury, which readings differ between the routes, and which do not? The curves are one injury followed for 240 days, without reading errors.</Prose>

<RoutesLab />

<Prose>Set a cut of half: take-over refills the muscle whatever regrowth does, and the score, the amplitude and the score bar’s height stop telling the routes apart. Only the motor-unit count and the late share move with regrowth. With sprouts pushed out the same score ends up carried by regrowth alone.</Prose>

<CountFigure />

<Prose>The drawing shows why, on a muscle small enough to count: three survivors that adopt the orphaned fibres drive all of them, so the response of the whole muscle is unchanged, while the number of motor units has halved. Take-over makes motor units larger; only regrowth adds motor units back.</Prose>

<H3>{"Has regrowth arrived?"}</H3>

<Prose>Each reading calls an injury “regrowing” when it passes a threshold. The threshold of every reading is chosen on separate injuries (seeds 1001 to 1010), from 201 candidates, and scored on others (seeds 1501 to 1510), ten runs of 2000 injuries each. The score is <strong>balanced accuracy</strong>: the mean of the share of regrowing injuries called regrowing and the share of stopped injuries called stopped. A coin scores .500, and so does a rule that calls every injury the same. ± is the half-width of a 95% t interval over the ten runs (see <a href={intervals}>Hypothesis Testing &amp; Confidence Intervals</a>).</Prose>

<Table caption="Has regrowth arrived? Balanced accuracy, default settings, mean ± 95% t half-width over 10 runs [ours]" headings={['reading', 'day 30', 'day 60', 'day 120', 'day 240']} rows={ARMS.map(([k, name]) => [name, ...['30', '60', '120', '240'].map(d => pm(D[d][k]))])} />

<Prose>The score, the constrained score and the amplitude stay between {acc(plainLo)} and {acc(plainHi)}. Even the score’s information sits in one group: split by the cut share, it is {acc(split.default['240']['cut under 0.8'].mean)} on day 240 for injuries that cut under 0.8 of the motor units and {acc(split.default['240']['cut 0.8 or more'].mean)} for those that cut 0.8 or more. Below 0.8 take-over refills the muscle, as section 1’s ceiling says, and a returned score says nothing about regrowth. The calendar rule knows only the distance: {acc(D['30']['calendar rule'].mean)} at day 30 and .500 after.</Prose>

<Prose>Late motor units lead early: {sgn(L1['default day 30'])} over the best of the four other readings at day 30 and {sgn(L1['default day 60'])} at day 60. <strong>That lead is a statement about how slow a newly arrived fibre is.</strong> At ψ = 0.5 on arrival it is {sgn(L1['psi0_0.5 day 30'])} and {sgn(L1['psi0_0.5 day 60'])}; at ψ = 0.7 it is {sgn(L1b['psi0_0.7 day 30'])} and {sgn(L1b['psi0_0.7 day 60'])}, behind. Every reading’s threshold was chosen again at each speed. The motor-unit count is steady: {acc(D['60']['motor-unit count ratio'].mean)} at day 60, {acc(D['240']['motor-unit count ratio'].mean)} at day 240. Adding the count to the late reading (“late or count”) gains {sgn(lines.L6.value)} at day 120 over the better of the two, which we had required to be at least .02: that line failed. Putting all five readings into one fitted rule gains more, {acc(D['120']['all readings together'].mean)} at day 120.</Prose>

<Prose>The lab asks: how much does the early lead depend on the speed of a newly arrived fibre?</Prose>

<ReadingsLab />

<Prose>The other choices of the toy were changed one at a time, every threshold chosen again each time. Three of these results were seen only after the final runs, and are marked so: a sprouted terminal’s extra delay up to 1.0 ms instead of 0.3 shrinks the early lead to almost nothing (surviving motor units then look late too); 40 sampled motor units instead of 20 raise it; a count error of 0.10 instead of 0.20 lifts the count.</Prose>

<Table caption="Late motor units and the count under one changed choice at a time, balanced accuracy at day 30 and day 240 [ours]" headings={['changed choice', 'late, day 30', 'late, day 240', 'count, day 30', 'count, day 240']} rows={[
  ['none (default)', 'default'], ['newly arrived speed 0.5', 'psi0_0.5'], ['newly arrived speed 0.7', 'psi0_0.7'], ['maturation 30 days', 'taumat_30'], ['maturation 120 days', 'taumat_120'],
  ['matured speed 0.95 to 1.0', 'psiinf_0.95'], ['5 sampled motor units', 'sample_5'], ['10 sampled', 'sample_10'], ['40 sampled (seen after the final runs)', 'sample_40'],
  ['count error 0.10 (seen after the final runs)', 'countsd_0.1'], ['count error 0.30', 'countsd_0.3'], ['sprout delay up to 1.0 ms (seen after the final runs)', 'sproutdelay_1.0'], ['sprouts pushed out', 'displace'],
].map(([name, s]) => [name, acc(detect[s]['30']['late motor units'].mean), acc(detect[s]['240']['late motor units'].mean), acc(detect[s]['30']['motor-unit count ratio'].mean), acc(detect[s]['240']['motor-unit count ratio'].mean)])} />

<Prose>Where a late reading prints .500 at day 240, its best threshold calls every injury regrowing: the reading carries nothing there, and no other threshold does better. The calendar rule says only yes or no, so its threshold always sits at an end of its two-value list.</Prose>

<H3>{"How much came back by regrowth?"}</H3>

<Prose>The second question asks for a number: of the force that came back, which share came back through regrown motor units, <strong>the repaired share</strong>, from 0 to 1. Only the simulation knows it. Each reading turns into an estimate (the count’s rise times the average size of a motor unit; the late share of the sampled motor units’ sizes), beside four plain rules: <strong>“all of it”</strong> (every returned point is regrowth), the calendar rule (after the arrival day, the cut share), <strong>the average</strong> of past injuries, and <strong>the cut-share curve</strong>, a curve in how much was cut (read on day 3) fitted on past injuries. The table gives the mean error, in all regrowing injuries where at least 2 fibres’ worth of force came back.</Prose>

<Table caption="How much came back by regrowth? Mean absolute error on the repaired share, under both choices about sprouts [ours]" headings={['rule or reading', 'sprouts kept, day 30', 'sprouts kept, day 120', 'sprouts pushed out, day 30', 'sprouts pushed out, day 120']} rows={SHARE_ARMS.map(([k, name]) => [name, acc(S['30'][k].mean), acc(S['120'][k].mean), acc(SX['30'][k].mean), acc(SX['120'][k].mean)])} />

<Prose><strong>From day 60 no rule wins under both choices; at day 30 the curve and the readings fitted together are best under both</strong> ({acc(S['30']['curve and readings together'].mean)} with sprouts kept, {acc(SX['30']['curve and readings together'].mean)} pushed out). With sprouts kept, the cut-share curve is best from day 60 on ({acc(S['60']['cut-share curve'].mean)} at day 60, {acc(S['120']['cut-share curve'].mean)} at day 120). That is built into the toy: sprouts adopt the orphaned fibres within about a month, before most axons arrive, and if they are never pushed out the repaired share is mostly set by how much was cut; it stops moving after day 60 (mean {acc(S['60'].mean_share.mean)}, then {acc(S['120'].mean_share.mean)}). At day 30 the curve is behind late motor units ({acc(S['30']['late motor units'].mean)}, at an arrival speed of 0.3 of normal; at 0.7 the late reading scores {acc(share['psi0_0.7']['30']['late motor units'].mean)}, behind the curve) and the calendar rule ({acc(S['30']['calendar rule'].mean)}), because few axons have arrived and the late reading sees exactly those; we had expected the curve to lead at every day, and it did not. With sprouts pushed out, nearly all returned force ends up regrown (mean {acc(SX['120'].mean_share.mean)} at day 120), and from day 60 “all of it” is best ({acc(SX['120']['all of it'].mean)} at day 120); at day 30 it is the worst rule ({acc(SX['30']['all of it'].mean)}). From day 60 the curve and the readings fitted together ({acc(S['120']['curve and readings together'].mean)} with sprouts kept, {acc(SX['120']['curve and readings together'].mean)} pushed out, at day 120) are close to the best under both.</Prose>

<Prose><strong>Where our description stops.</strong> Three numbers decide the results above and no source we could read gives them: the speed of a newly arrived fibre, whether arriving axons push out sprouts, and the extra delay of a sprouted terminal. The late reading’s early lead exists only with a slow arrival and, as seen after the final runs, a short sprout delay; the answer to “how much” turns on the second. Every simulated number here comes from a toy with one muscle, rat-sized distances and a rat’s window; it says what readings can do in principle, not what any instrument does.</Prose>

<H2>{"7. What changes for the engineer"}</H2>

<Prose>Back to the village: the council’s count rose in every case, and the score of a task rose in every case of our toy. A returned score names no route.</Prose>

<Table caption="Questions, the reading that answers in our toy, and the simple rule beside it [ours, except where marked]" headings={['question', 'what answers, and when', 'the simple rule']} rows={[
  ['how much can regrowth return at this distance?', `the race formula; at 30 mm and 1 mm/day ${acc(raceAt(13 / 99, 1, 30))} or ${acc(raceAt(41 / 99, 1, 30))} of cut axons, reading a delayed-repair count in rats as acceptance at arrival`, 'the calendar rule: gives a day, no share'],
  ['has regrowth arrived?', `late motor units early (${acc(D['30']['late motor units'].mean)} at day 30) only if a newly arrived fibre is slow (${acc(D7['30']['late motor units'].mean)} at 0.7 of normal); the count steadily (${acc(D['240']['motor-unit count ratio'].mean)}); all readings together best (${acc(D['30']['all readings together'].mean)} to ${acc(D['240']['all readings together'].mean)}). The lead needs a slow arrival and, seen after the final runs, a short sprout delay; neither has a source. Late or count: ${L6.mean < 0 ? '−' : '+'}${acc(Math.abs(L6.mean))} ± ${acc(L6.half)} over the better alone, short of the .02 required: failed`, `the score, constrained score and amplitude: ${acc(plainLo)} to ${acc(plainHi)}; the calendar rule ${acc(D['30']['calendar rule'].mean)} at day 30, .500 after; a coin .500`],
  ['how much came back by regrowth?', `day 30: the curve and readings fitted together, under both choices (${acc(S['30']['curve and readings together'].mean)}, ${acc(SX['30']['curve and readings together'].mean)}); late motor units ${acc(S['30']['late motor units'].mean)} only at an arrival speed of 0.3 (${acc(share['psi0_0.7']['30']['late motor units'].mean)} at 0.7). From day 60, sprouts kept: the cut-share curve (${acc(S['120']['cut-share curve'].mean)}), which we had expected to lead at day 30 too and did not; sprouts pushed out: “all of it” (${acc(SX['120']['all of it'].mean)}). No source settles which choice holds`, `the average: ${acc(S['120']['the average'].mean)} and ${acc(SX['120']['the average'].mean)}`],
  ['is a score gain compensation?', 'the constrained score gain beside the score gain', 'none'],
  ['will cut axons regrow across a lesion of the brain or spinal cord?', <>the sources say severely limited <Src id="kvistad">Kvistad and colleagues 2024</Src></>, '—'],
]} />

<Prose>What would an engineer do differently? Put a date on every claim about repair: a reading that tells at day 30 may say nothing at day 240. Never take a task score or a response amplitude as evidence that tissue repaired. Before trusting a latency reading, find out how slow newly arrived fibres are in the tissue at hand; before quoting a repaired share, find out whether arriving axons can take back fibres from sprouts. And work out the race before choosing a site: distance and the window set what regrowth can return before any device is involved.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy. The race formula, with a check by drawing 200,000 axons:</Prose>
<Program file="race.py" />
<Output file="race.stdout.txt">{`share of cut axons that reconnect, start stagger 2 to 28 days, tau_w = 47 days

stump and muscle denervated together, a_inf = 13/99
v_grow (mm/day)   d = 10 mm   30 mm   60 mm   100 mm
              1     0.648   0.469   0.310   0.207
              2     0.706   0.596   0.469   0.352
              3     0.727   0.648   0.549   0.446

denervated graft, a_inf = 41/99
v_grow (mm/day)   d = 10 mm   30 mm   60 mm   100 mm
              1     0.763   0.642   0.534   0.466
              2     0.802   0.728   0.642   0.563
              3     0.816   0.763   0.696   0.626

check by drawing 200000 axons at d = 30 mm, 1 mm/day: 0.470 (formula 0.469)
d = 30 mm, 1 mm/day, every axon starting on day 2: 0.571
d = 30 mm, 2 mm/day, stagger kept:                0.596
the calendar rule (30 mm / 1 mm/day) says every axon arrives on day 30 and says nothing about how many reconnect`}</Output>

<Prose>The toy, the sixteen single injuries of the second lab, the final runs and the program that reads them:</Prose>
<Program file="repair_toy.py" />
<Program file="trajectories.py" />
<Program file="finals.py" />
<Program file="judge.py" />

<Prose>The final runs took {minutes} minutes of processor time. The settings and the success lines were written down before the final seeds were opened. After timing one run, and before reading any result, “how much” was scored only at five settings (the default, sprouts pushed out, arrival speeds 0.5 and 0.7, matured speed 0.95 to 1.0) to stay within the time set aside; the other eight settings score “has regrowth arrived?” only. Then <code>judge.py</code> prints every table of this page and judges the lines into <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a>. Four held (the late reading’s early lead at a slow arrival, its fading when regrown fibres reach normal speed, the steady count, the score never above .75); three failed and are printed above as failed (the lead at an arrival speed of 0.7, as expected; the cut-share curve below every reading at every day; late or count ahead of both by .02). The <a href={files + 'README.md'}>README</a> lists every file and <a href={files + 'data-provenance.md'}>data-provenance.md</a> every input.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 4 need paper only. Task 5 needs the programs. Every task about the toy is about the toy, not about people or animals.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. An injury at 43 mm"}</H3>
<Prose>A cut lies 43 mm from its muscle, axons grow at 2 mm/day, the stump and muscle are denervated together, and three tenths of the regrowing axons take a wrong path. With the race formula of section 4, what share of the cut axons reconnects to the right muscle? Say what the number rests on.</Prose>
<details><summary>Hint</summary><Prose>Work out the factor e<sup>−<em>d</em>/(<em>v</em><sub>grow</sub>τ<sub>w</sub>)</sup> first, then the stagger factor, which does not depend on the distance.</Prose></details>
<details><summary>Solution</summary><Prose>The stagger factor is 47 (e<sup>−2/47</sup> − e<sup>−28/47</sup>)/26 = 47 × (0.9583 − 0.5512)/26 = 0.7361. The distance factor is e<sup>−43/94</sup> = e<sup>−0.4574</sup> = 0.6329. So the share that reconnects is 0.1313 + 0.8687 × 0.6329 × 0.7361 = 0.536, and to the right muscle 0.7 × 0.536 = 0.375. It rests on reading a count of rat motor neurons after a delayed repair as acceptance at arrival, on a constant rate along the whole 43 mm, and on a misdirected share that the formula does not contain.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A headline about rats"}</H3>
<Prose>A fictional press release: “Treated rats’ grip score doubled: nerve regenerated.” The study behind it measured, on day 90, a grip score, the muscle’s response amplitude and a motor-unit count in 4 treated and 4 untreated rats, both forelimbs of each, and analysed 8 limbs per group. No latency was measured. Which of the three routes could give the result? What is missing before “regenerated” can be written? What is the independent sample?</Prose>
<details><summary>Hint</summary><Prose>Section 6 says which readings move with take-over and which with compensation. For the sample, ask what the treatment was given to.</Prose></details>
<details><summary>Solution</summary><Prose>A doubled grip score can come from all three routes. A rising amplitude can come from take-over as well as regrowth. Only the motor-unit count separates take-over (larger motor units, not more) from regrowth, and only with its error stated; a constrained task would separate compensation. “Regenerated” would need, at least, the count’s rise with its error, a latency or other reading of the regrown fibres taken at a stated time, and anatomy of the nerve. The treatment was given to rats, so the independent sample is the rat: 4 per group, not 8 limbs. Two limbs of one rat share everything the rat brings; see <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A small latency difference"}</H3>
<Prose>A shock is given 20 mm above an injury that lies 50 mm from its muscle. Normal fibres conduct at 50 m/s with a 10% spread in speed (spread as in the toy: the logarithm of the speed is normal with standard deviation 0.10). A matured regrown fibre conducts at 0.9 of its normal speed over the regrown 50 mm. How much later is it? Could 10 sampled motor units, all regrown, show that the nerve regrew, using the toy’s 99th-percentile rule?</Prose>
<details><summary>Hint</summary><Prose>Use Δ<em>L</em> from section 6 for the first part. For the second, find the 99th percentile of the normal latency at 70 mm, then the share of regrown motor units beyond it.</Prose></details>
<details><summary>Solution</summary><Prose>Δ<em>L</em> = (50/50)(1/0.9 − 1) = 0.111 ms. A normal motor unit at median speed takes 70/50 = 1.4 ms; the 99th percentile is 1.4 × e<sup>2.326 × 0.10</sup> = 1.767 ms. A regrown motor unit at median speed takes 20/50 + 50/45 = 1.511 ms, below the line; it is late only if its own normal speed is below 50 × 1.511/1.767 = 42.8 m/s, a chance of Φ(ln(0.855)/0.10) = Φ(−1.56) = 0.059. Ten regrown motor units give 0.6 late ones on average, against 0.1 if none had regrown. Ten cannot show it reliably.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A spinal injury, for contrast"}</H3>
<Prose>A rat’s spinal cord is partly cut above the motor neurons of a forelimb, and the rat’s reaching score returns over weeks. Which of this page’s readings would even apply? What test would separate take-over by surviving connections from compensation? (The toy’s stop-at-the-repair injuries are a contrast here, not a model of a spinal cord.)</Prose>
<details><summary>Hint</summary><Prose>Ask where the motor neurons and their axons to the muscle are, and whether the cut touched them.</Prose></details>
<details><summary>Solution</summary><Prose>The motor neurons and their axons to the muscle are intact: the cut is above them. So the page’s motor-unit readings see almost nothing. The motor-unit count, the late share and much of the amplitude change little while the score returns. What changed is the input to the motor neurons. To separate take-over by surviving pathways from compensation, compare the score of the task done the usual way with a constrained version that blocks the other way, and look at how the movement is made, not only whether it succeeds. Anatomy of which pathways sprouted would be needed before anyone writes “reorganised”, and regrowth across the cut would need its own evidence.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Shock further up"}</H3>
<Prose>In <code>repair_toy.py</code>, move the shock from 20 mm to 60 mm above the injury (<code>d_prox</code>) and score late motor units at days 30 and 60 for run 1 with the functions of <code>finals.py</code>. Before running, predict from Δ<em>L</em> and the spread of normal latencies whether the reading gets better or worse, and at which day the change should be larger.</Prose>
<details><summary>Hint</summary><Prose>Δ<em>L</em> depends on the regrown stretch only; the spread of normal latencies grows with the whole distance from the shock.</Prose></details>
<details><summary>Solution</summary><Prose>The extra delay of a regrown fibre stays the same, because it depends only on the regrown stretch, while the spread of normal latencies grows with the whole distance, so the late reading can only lose. At day 30 the regrown fibres are still far slower than normal and stand out anyway; by day 60 they have matured part of the way and the larger spread hides more of them. We ran it for run 1: about the same at day 30, lower at day 60.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gordon (2020), <a href="https://www.mdpi.com/1422-0067/21/22/8652">Peripheral nerve regeneration and muscle reinnervation</a>. A long review of regrowth, take-over and what delays do, from one of the laboratories that measured them.</li>
<li>Kvistad, Kråkenes, Gavasso and Bø (2024), <a href="https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2024.1398089/full">Neural regeneration in the human central nervous system</a>. Why the brain and spinal cord do not regrow, and the two faces of the scar.</li>
<li>Scurfield and Latimer (2018), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0191106">A computational study of the impact of inhomogeneous internodal lengths on conduction velocity in myelinated neurons</a>. What short internodes do to speed in a model.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; the entries marked 29 December 2026 were read then, in a browser, on the page named. No number on this page was taken from a table of a paper; all come from running text, an abstract or a figure legend.</Prose>
<ul>
<li id="ref-tomas">Tomàs and colleagues (2017), <a href="https://www.frontiersin.org/articles/10.3389/fnmol.2017.00132/full">Presynaptic membrane receptors modulate ACh release, axonal competition and synapse elimination during neuromuscular junction development</a>, <em>Frontiers in Molecular Neuroscience</em> 10:132. A review.</li>
<li id="ref-petanjek">Petanjek and colleagues (2011), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3156171/">Extraordinary neoteny of synaptic spines in the human prefrontal cortex</a>, <em>PNAS</em> 108:13281. Read in full on 29 December at PubMed Central: rapid Golgi staining, dorsolateral prefrontal cortex, pyramidal neurons of layers 3c and 5, ages from newborn to 91 years; the number of brains is in a supplementary table we did not open.</li>
<li id="ref-gordon2019">Gordon, Wood and Sulaiman (2019), <a href="https://www.frontiersin.org/articles/10.3389/fncel.2018.00511/full">Long-term denervated rat Schwann cells retain their capacity to proliferate and to myelinate axons in vitro</a>, <em>Frontiers in Cellular Neuroscience</em> 12:511. The growth rate from its introduction.</li>
<li id="ref-gordon2020">Gordon (2020), <a href="https://www.mdpi.com/1422-0067/21/22/8652">Peripheral nerve regeneration and muscle reinnervation</a>, <em>International Journal of Molecular Sciences</em> 21:8652. The human rate, the start stagger and the take-over limit from figure legends and running text; the misdirection sentences.</li>
<li id="ref-gordon2011">Gordon, Tyreman and Raji (2011), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6622714/">The basis for diminished functional recovery after delayed peripheral nerve repair</a>, <em>Journal of Neuroscience</em> 31(14):5325. Read at PubMed Central: abstract and results; the 49 and 45 days from a figure legend.</li>
<li id="ref-fu">Fu and Gordon (1995), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6578254/">Contributing factors to poor functional recovery after delayed nerve repair: prolonged denervation</a>, <em>Journal of Neuroscience</em> 15:3886. The abstract, read on 29 December at PubMed Central; the species from the index terms (Sprague-Dawley rats). The body of the paper, a PDF, was not opened.</li>
<li id="ref-wu">Wu, Williams, Delaney, Sherman and Brophy (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3482659/">Increasing internodal distance in myelinated nerves accelerates nerve conduction to a flat maximum</a>, <em>Current Biology</em> 22:1957. Read at PubMed Central: the sentences on regenerated nerves.</li>
<li id="ref-ikeda">Ikeda and Oka (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3432961/">The relationship between nerve conduction velocity and fiber morphology during peripheral nerve regeneration</a>, <em>Brain and Behavior</em> 2:382. Read in full on 29 December at PubMed Central, except its Table 1, a small image with the group speeds, which was not read.</li>
<li id="ref-scurfield">Scurfield and Latimer (2018), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0191106">A computational study of the impact of inhomogeneous internodal lengths on conduction velocity in myelinated neurons</a>, <em>PLOS ONE</em> 13:e0191106.</li>
<li id="ref-kvistad">Kvistad, Kråkenes, Gavasso and Bø (2024), <a href="https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2024.1398089/full">Neural regeneration in the human central nervous system</a>, <em>Frontiers in Neurology</em> 15:1398089. A review.</li>
<li id="ref-nibras">Nibras and colleagues (2021), <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2021.645021/full">Dissociating sensorimotor recovery and compensation during exoskeleton training following stroke</a>, <em>Frontiers in Human Neuroscience</em> 15:645021. Only the two definitions are used; nothing from its results.</li>
<li>Brushart and colleagues (2002), <a href="https://doi.org/10.1523/JNEUROSCI.22-15-06631.2002">Electrical stimulation promotes motoneuron regeneration without increasing its speed or conditioning the neuron</a>, <em>Journal of Neuroscience</em> 22:6631. Title only, as listed in Gordon (2020).</li>
<li>Not used, because they could not be opened: Devor and Govrin-Lippmann (1979), <a href="https://doi.org/10.1016/0014-4886(79)90267-X"><em>Maturation of axonal sprouts after nerve crush</em></a>, <em>Experimental Neurology</em> 64:260, which would have shown how slowly newly arrived fibres conduct and how fast they mature, the two settings of section 6 that stay our [choice]; its publisher’s page asked for a robot check on 29 December and no open copy exists. Kocsis and Waxman (1983) on remyelinated fibres, whose publisher’s page did not answer.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say how a nervous system prunes its connections and why an early count of them is not a lasting one; name the three routes by which a score returns; work out from a distance and a growth rate what share of cut axons can reconnect, and say what that number rests on; say why the brain and spinal cord rarely regrow; and say which reading tells whether regrowth arrived, at which day, and under which unsourced assumption. In our toy the score and the amplitude told that with a balanced accuracy of {acc(plainLo)} to {acc(plainHi)}; late motor units {acc(D['30']['late motor units'].mean)} at day 30 if newly arrived fibres are slow and, as seen after the final runs, a sprouted terminal adds little delay, {acc(D7['30']['late motor units'].mean)} at an arrival speed of 0.7; the calendar rule {acc(D['30']['calendar rule'].mean)} at day 30 and .500 after. For “how much”, the curve and readings fitted together at day 30 under both choices, and from day 60 the cut-share curve or “all of it”, depending on a choice no source settles. Three of the seven planned success lines failed: the lead at an arrival speed of 0.7 (as expected), the curve ahead at every day (not at day 30), and late or count ahead of both by .02 ({L6.mean < 0 ? '−' : '+'}{acc(Math.abs(L6.mean))} ± {acc(L6.half)}).</Prose>
<Prose>In one line: a returned score names no route, so date every claim of repair and read the tissue, not the task.</Prose>
<Prose>Lessons that continue from here: <a href={comparative}>Comparative Neural Systems, Model Organisms and Translation</a> for carrying a rat figure to people; <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a> for the rules of the animal work behind every figure here; <a href={materials}>Neural Interface Materials, Mechanics and Foreign-Body Response</a> for the tissue around an implant; <a href={tissue}>Neural Tissue Engineering, Organoids and Biohybrid Interfaces</a> for engineered tissue; <a href={rehab}>Neurofeedback, Rehabilitation Learning and Evidence of Transfer</a> for what practice changes.</Prose>
</section>
</div>,
};
