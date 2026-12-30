import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, BillFigure, CliffFigure, DensityFigure, KeptFigure, KeyGeometryFigure, LoopFigure, MeasurementFigure, MotorUnitFigure, OneDayFigure, PathwayFigure, RatesFigure, RecruitmentFigure, ScheduleFigure, SeenFigure, SmoothingFigure, TwoProcessFigure, TwoScoresFigure } from '../../components/lesson-labs/plasticity-reading-flow/PlasticityFigures.jsx';
import { ClockLab, LoopLab, PolicyLab } from '../../components/lesson-labs/plasticity-reading-flow/PlasticityLabs.jsx';
import { Table } from '../../components/lesson-labs/plasticity-reading-flow/PlasticityShared.jsx';
import { bill, chosen, cliff, lines, lists, offsets, oneDay, policies, policyDiffs, rates, retention, sine, stops, tolerances, world } from '../plasticity-results.js';
import { correlationLeftOpen, sources } from '../plasticity-sources.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/plasticity/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const signalling = topic('neurons-synapses-neural-signaling'), anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), unitsCircuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), hebbian = topic('hebbian-learning-synaptic-plasticity'), recruitment = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), emg = topic('emg-peripheral-nerve-recordings-and-motor-unit-signals'), recalibration = topic('nonstationarity-decoder-recalibration-and-longitudinal-adaptation'), closedLoop = topic('closed-loop-bci-stability-shared-control-and-failure-recovery'), repair = topic('neural-development-injury-and-repair-as-engineering-constraints'), psychophysics = topic('psychophysics-and-signal-detection-for-neural-engineering'), motorControl = topic('motor-control-sensory-feedback-closed-loop-behaviour'), prostheses = topic('sensory-neuroprostheses-hearing-vision-and-somatosensory-feedback'), intervals = topic('hypothesis-testing-confidence-intervals');

/* Every simulated number is read from the data module and rounded once, here. */
const pm = r => `${acc(r.mean)} ± ${acc(r.half)}`;
const signed = (v, digits = 3) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(digits).replace(/^0\./, '.')}`;
/* A half-width that would print as .000 gets one more place, so that no interval reads as exact. */
const diff = (r, digits = 3) => { let d = digits; while (r.half > 0 && r.half < 0.5 * 10 ** -d && d < 6) d += 1; return `${signed(r.mean, d)} ± ${r.half.toFixed(d).replace(/^0\./, '.')}`; };
const percent = v => `${Math.round(100 * v)}%`;
const two = v => v.toFixed(2);
const P = policies, D = policyDiffs;
const base = offsets[0], control = offsets[1], pen = base.penalty;
const at = (allowance, change) => cliff.find(r => r.allowance === allowance && Math.abs(r.change - change) < 1e-9);
const charge = [1, 2, 3].map(a => at(a, a));
const billAt = (offset, block) => bill.find(b => b.offset === offset && b.block === block);
const b20 = billAt(0.8, 20), b2 = billAt(0.8, 2), b40 = billAt(0.8, 40);
const keep = (session, night) => retention.find(r => r.keepSession === session && r.keepNight === night);
const leftOpen = correlationLeftOpen();
const S = sources;
const forget = rates.forgetting.find(r => r.rho < 1), kept = rates.forgetting.find(r => r.rho === 1);
const ceilings = rates.ceiling;
const ind = rates.independent[0];
const day = o => oneDay.find(r => r.offset === o);
/* The second world, said wherever the page concludes. */
const secondWorld = 'In a second world of ours, where the offset swings as a slow wave and nothing jumps, never touching the device comes within a few thousandths of the best and a daily block only costs: no policy is best in both worlds.';
/* η with a subscript, for text outside the formulas. */
const etaU = <>η<sub>u</sub></>, etaW = <>η<sub>w</sub></>;
const best = rows =>stops.blocks[rows.reduce((k, r, i) => (r.mean < rows[k].mean ? i : k), 0)];
const policyRows = [
  ['none', 'nothing adapts, neither user nor device (the floor)'], ['limit', 'the limit: reads p before every trial (not a rival)'],
  ['never', 'a device nobody ever fitted'], ['frozen', 'the frozen rival: one 20-trial fit on day 1'],
  ['refit20', 'fresh fit on a schedule: every day, block of 20'], ['refitBest', `fresh fit on a schedule, its best block (${chosen.refit.block} trial)`],
  ['detectRefit20', 'fresh fit by the detector, block of 20'], ['detectRefit2', 'fresh fit by the detector, block of 2'],
  ['detectTopup', 'the detector, topping up in place'], ['topup20', 'top-up every day, block of 20'],
  ['topupBest', `top-up every day, its best block and share (${chosen.topup.block} trials, ${chosen.topup.share.toFixed(2)})`], ['slow', 'the slow nudge, rate .02'],
].map(([key, name]) => [name, acc(P[key].d1.mean), acc(P[key].d2_10.mean), acc(P[key].d11.mean), `${acc(P[key].d11_20.mean)} (${acc(P[key].d11_20.median)})`, key.startsWith('detect') ? P[key].fires.toFixed(1) : '—']);

export default {
  title: 'Plasticity, Sensory Systems & Motor Systems',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="plast-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neurons, Synapses & Neural Signaling and Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways. What this lesson needs from them is repeated here in a sentence each.">Learn to state a change in the nervous system as a measurement, to say what a sense and a muscle each ask of a device, and to work out, in a small loop you can run, what follows when a device and its user both adapt.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7. The table of dropped conditions in section 5 and the table of forgetting in section 6 can be skimmed; nothing later needs their rows.</Prose>

<Prose>Suppose you type a friend’s name on a phone, and for a week the wrong letter comes out. Then it stops. Suppose two things changed. The keyboard moved the place it takes for the centre of each key, because it watched which corrections you accepted. Your thumb moved the place it aims at, because you watched which letters came out. Both sides learned from the same errors, and either could have undone the other’s work.</Prose>

<Prose>A device that reads or drives the nervous system is in the keyboard’s place. It is aimed at a target that changes while it is used, and the target is learning the device at the same time. This lesson asks: what changes, over what time, which changes should the device follow, and which should it leave to its user?</Prose>

<Prose><strong>Nothing on this page is a claim about treatment, and nothing on it is to be tried on a person.</strong> We examined no keyboard and no thumb: the story is a picture, and every number about it is invented. Figures from papers are given with what they were measured in: a <strong>dish</strong>, an <strong>animal</strong> or a <strong>person</strong>. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation. The word “measured” is used only of a source.</Prose>

<Prose>In brief. A change in the nervous system is a measurement with five parts: what changed, by how much, over what time, how long it lasted, and in what. The times people quote are of different kinds, so they cannot be put in one order. A sense asks a device for many channels, for a delay the sense has partly spent, and for a signal that keeps changing. A muscle asks for a slow, graded command: its motor units join smallest first, and it smooths what it is given.</Prose>

<Prose>Then a toy loop of ours, in which a user and a device correct the same error. Its results follow from five choices we made, and they begin against the device. In the toy, a device that nobody fitted and that is off by 0.8 key-widths instead of 0.2 gives {diff(pen.d1)} more wrong letters on day 1 and {diff(pen.d2_10)} over days 2 to 10: the user has taken the offset over. After one further change the same offset costs {diff(pen.d11_20)} (median {signed(pen.d11_20.median)}), because the user can carry only so much. Of the two things builders do, a device <strong>fitted once and then frozen</strong> is {diff(D.frozenMinusTopup.d11_20)} behind a daily top-up after that change, and fails only when the change is larger than the user can carry. A device <strong>refitted from scratch every day</strong> pays for its calibration block ({acc(P.refit20.d2_10.mean)} wrong letters against {acc(P.frozen.d2_10.mean)}); refitted only when its recent error rises, it pays almost nothing ({acc(P.detectRefit20.d2_10.mean)}). Topping the device up without switching it off, or nudging it a little on every trial, is within a hundredth of the best of these, a few thousandths ahead of some and behind others. {secondWorld} Section 6 removes each of the five choices in turn.</Prose>

<H2>{"1. A change is a measurement with five parts"}</H2>

<Prose>From <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> this lesson needs one thing: a nerve cell signals with spikes, and a synapse passes a spike on to the next cell with some strength. That strength is not fixed. <strong>Plasticity</strong> is a change in a measured response that outlasts what caused it. On this page a plastic change is always reported with five parts:</Prose>

<ul>
<li><strong>what changed</strong>, as the thing that was measured;</li>
<li><strong>by how much</strong>, with its unit and its error;</li>
<li><strong>over what time</strong>, and which kind of time that is;</li>
<li><strong>how long it lasted</strong>, or that this was not tested;</li>
<li><strong>in what</strong>: a dish, an animal or a person, with the conditions.</li>
</ul>

<Prose>The drawing below is one such measurement, the first row of the table that follows, with each part at its place: the two cells and the connection between them, the pairing of their spikes, and the recorded response before and after.</Prose>

<MeasurementFigure />

<Table caption="Nine published changes, each with its five parts [source: the paper named in the last column]" headings={['what changed', 'by how much', 'the time, and how long it lasted', 'in what', 'source']} rows={[
  ['strength of a connection between two cells after their spikes were paired', `+${S.biPoo.up} ± ${S.biPoo.upSem}% (standard error, ${S.biPoo.upN} pairs) when the receiving cell fired just after the sending one; −${Math.abs(S.biPoo.down).toFixed(1)} ± ${S.biPoo.downSem}% (standard error, ${S.biPoo.downN} pairs) for the reverse order`, `the two spikes had to fall within ${S.biPoo.windowMs} ms of each other; the change was read 20 to 30 min later`, 'dish: cells from the hippocampus of rat embryos, 8 to 14 days in culture, at room temperature', <a href="#ref-bipoo">Bi and Poo 1998</a>],
  ['the same, where the receiving cell was an inhibitory one', '−0.3 ± 3.4% (5 pairs) and −1.7 ± 2.0% (4 pairs), standard errors: no change', 'same pairing', 'same cultures', <a href="#ref-bipoo">Bi and Poo 1998</a>],
  ['response of a population of cells after a train of pulses', 'potentiated in 15 of 18 rabbits; the response came sooner in 57% of experiments and was larger in 40 to 43%, depending on the measure', 'trains of 10 to 15 s, or of 3 to 4 s at a higher rate; the change lasted 30 min to 10 h', 'animal: rabbits anaesthetised with urethane (with chloralose at the start)', <a href="#ref-bliss">Bliss and Lømo 1973 (abstract and methods)</a>],
  ['gain of retinal cells after a change of contrast', 'not given in the sentence we read', 'within 0.1 to 1 s, and again within 2 to 17 s', 'retina; the review’s sentence does not name the species', <a href="#ref-yedutenko">Yedutenko and colleagues 2021 (a review)</a>],
  ['response of one kind of retinal cell to motion that does not change', 'declines by 27 to 78%', 'time constant 2.6 to 17 s', 'animal: salamander retina, as the review reports Ölveczky and colleagues 2007', <a href="#ref-yedutenko">same review</a>],
  ['how well a person matches hand postures with a prosthetic hand driven from muscle signals', `late blocks better than early ones (p = ${S.krasoulis.pLate}, effect size ${S.krasoulis.d}, paired t test, ${S.krasoulis.n} people); ${S.krasoulis.improved} of ${S.krasoulis.n} improved`, `“within ~20 min of interaction”; one session of about ${S.krasoulis.minutes} min; whether it lasts was not tested`, 'person: 10 able-bodied adults and 2 men with an amputation below the elbow, taken together; the decoder was trained once, before the control task', <a href="#ref-krasoulis">Krasoulis and colleagues 2019</a>],
  ['the part of a reach correction that people make without knowing it', `${S.avraham.unaware}° ± ${S.avraham.unawareErr}° (as printed) when the cursor was turned by ${S.avraham.rotation}°; met a second time, smaller by ${Math.abs(S.avraham.attenuation)}° ± ${S.avraham.attenuationErr}°`, 'within one session; the second meeting came after 60 cycles without the disturbance', 'person: healthy volunteers aged 18 to 40 (24 and 16 in the two experiments)', <a href="#ref-avraham">Avraham and colleagues 2021</a>],
  ['which new mappings a monkey learns to use', `mappings that fit the existing patterns of activity were learned better than ones that did not: success rate p ${S.sadtler.pJ} in monkey J and p = ${S.sadtler.pL} in monkey L`, `within one session: ${S.sadtler.trialsJ} trials (J) or ${S.sadtler.trialsL} (L)`, 'animal: two monkeys, motor cortex, 85 to 91 sorted units a day', <a href="#ref-sadtler">Sadtler and colleagues 2014</a>],
  ['a monkey’s control of a cursor with the decoder held unchanged', `performance stable after day ${S.ganguly.stableDay}; ${S.ganguly.unchanged} of ${S.ganguly.units} units showed no significant change in preferred direction over a 10-day comparison`, `the decoder was held for up to ${S.ganguly.heldDays} days`, 'animal: two monkeys, motor cortex', <a href="#ref-ganguly">Ganguly and Carmena 2009</a>],
]} />

<Prose>Two notes on the table. In the monkey study of new mappings, the difference in success rate was clear in one animal and only approached significance in the other; both are printed. And “units” in the last two rows are groups of spikes that a sorting program proposes as one cell, as <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> uses the word.</Prose>

<Prose><strong>A dish, an animal and a person are three settings, and a figure does not travel between them.</strong> The first two rows come from cells taken from an embryo, kept in a dish for a fortnight at room temperature, with both spikes placed by the experimenter. The rabbit row comes from a whole animal under anaesthesia, with the input driven through an electrode. The person rows are scores in a laboratory task. These are not three measurements of one quantity. A window of 20 ms in a dish at room temperature is not a window of 20 ms in a warm brain at work, and nothing in the table lets us carry it across.</Prose>

<Prose>The rule that says how a synapse changes with the timing of spikes, and its use in models, belongs to <a href={hebbian}>Hebbian Learning &amp; Synaptic Plasticity</a>. Here the 20 ms stands only as a measurement. Change after injury belongs to <a href={repair}>Neural Development, Injury and Repair as Engineering Constraints</a>.</Prose>

<H2>{"2. The times are of different kinds"}</H2>

<Prose>It is tempting to line the table’s times up from fast to slow. They cannot be lined up, because they are not the same kind of time.</Prose>

<ul>
<li>The <strong>window of the cause</strong>: how close together two spikes had to be. The 20 ms says nothing about how long the change took.</li>
<li><strong>Happens within</strong>, or a <strong>time constant</strong>: how long a change takes. The retinal figures are of this kind.</li>
<li><strong>First seen by</strong>: when somebody first compared before and after. The 20 minutes of the prosthetic hand is an upper bound on when the improvement began, not a rate.</li>
<li><strong>Stable after</strong>: when a score stopped rising. Day 8 of the monkey’s map.</li>
<li><strong>Lasted</strong>, or <strong>lasted at least</strong>: how long the change was still there, or when it was last looked at.</li>
</ul>

<Prose>The chart below draws seven of these figures on one axis of time, each with its kind and its setting written on it. Read each band by itself. Move the slider back from one month to see which have begun by a given time.</Prose>

<ClockLab />

<Prose>The axis is logarithmic: each step to the right is ten times longer. <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> has a chart with a time axis as well. That one shows how long a signal takes to cross the body. This one shows how long a change takes, or lasts.</Prose>

<H2>{"3. The sensing end"}</H2>

<Prose>A device meets the nervous system at two places. At <strong>the sensing end</strong> it stands where a sense delivers its signals. At <strong>the acting end</strong> it stands where a muscle takes its command. Each end asks different things of the device.</Prose>

<PathwayFigure />

<Prose>Follow the drawing clockwise from the receptors. The sensing end is where the many sensory fibres leave the skin or eye; the acting end is where the motor axon reaches its junction with the muscle fibres. Each end’s demands are listed beside it and taken in turn below.</Prose>

<Prose><strong>Many channels.</strong> Johansson and Vallbo (1979) recorded {S.johansson.recorded} single touch-sensitive nerve fibres in the hands of conscious people, one fibre at a time, and estimated from counts of fibres how densely they end in the skin: as many as {S.johansson.fingertip} per square centimetre at the fingertip and {S.johansson.palm} in the palm <Src id="johansson">Johansson and Vallbo 1979, abstract and two scanned pages; person</Src>. The paper calls them units; they are single nerve fibres, not the sorted units of section 1. The two densities are estimates, not counts: the densities in the sample were scaled up by a factor of 22 from a count of fibres in a single median nerve, and the authors write that absolute accuracy “is not claimed”. The rise towards the fingertip, about four-fold, is carried by two of the four kinds of fibre (the fast-adapting RA and the slowly adapting SA I); the other two are spread nearly evenly.</Prose>

<DensityFigure />

<Prose>How many of those fibres one contact of a device reaches is a question for <a href={recruitment}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>. This page states only how much there is to match.</Prose>

<Prose><strong>A delay that the sense has partly spent.</strong> A sense is not a wire. It works on its signal before any spike leaves it, and that takes time. For seeing, here is what we could read, and each figure is of a different kind.</Prose>

<SeenFigure />

<ul>
<li>Woods and colleagues (2015) had {S.woods.people.toLocaleString('en-US')} adults press a mouse button as fast as they could when a target appeared. The mean was {S.woods.recorded} ms as recorded and {S.woods.corrected} ms once {S.woods.hardware} ms of delay in the display and the mouse had been taken off. From one trial to the next, the same person varied with a standard deviation of {S.woods.sd.toFixed(1)} ms on average <Src id="woods">Woods and colleagues 2015; person</Src>.</li>
<li>The same paper gives a “stimulus detection time” of {S.woods.detection} ms, or {S.woods.detectionCorrected} ms after correcting for the display. It is a subtraction: the reaction time minus a time for starting a movement, taken from a separate finger-tapping test. Nobody timed a signal arriving anywhere <Src id="woods">Woods and colleagues 2015; person</Src>.</li>
<li>Eickhoff and colleagues (2026) recorded the magnetic field of the brain in {S.eickhoff.people} people and fitted a model of each visual area to it. A quarter of the first visual area’s response had built up by {S.eickhoff.v1} ms, and a quarter of the later areas’ by {S.eickhoff.later} ms. That is a model’s quarter-point, not an arrival <Src id="eickhoff">Eickhoff and colleagues 2026; person</Src>.</li>
<li>A review says that a flash takes “between 30 and 100 ms” to reach the brain, and shows a rabbit’s retinal cell beginning to fire about 60 ms after a flash <Src id="yedutenko">Yedutenko and colleagues 2021, a review; the second figure is an animal’s</Src>.</li>
</ul>

<Prose>The rabbit’s 60 ms is a rabbit’s. For a person we have no figure for the eye alone, and we say nothing about how large its share is. What the figures do support is modest: a seen event is acted on after about two tenths of a second, that time varies by tens of milliseconds from trial to trial in one person, and no source we read splits it into timed steps.</Prose>

<Prose><a href={anatomy}>Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways</a> times a felt route step by step and finds that the steps it can time do not add up to a whole reaction. It calls the rest the unaccounted part. Two sentences belong beside that. First, the felt route there begins with an electrical pulse given to a nerve, which skips the receptor in the skin; a seen event cannot skip the eye. Second, the unaccounted part is not “the decision”: it holds the sense’s own work, the preparation and the start of the movement, and the {S.woods.detection} ms above is a subtraction, not a timing of any of them.</Prose>

<Prose><strong>A signal that keeps changing.</strong> The retinal rows of section 1 say that a sense resets itself to what it is given. After a change of contrast the gain changes within 0.1 to 1 s and again within 2 to 17 s; under unchanging motion one kind of salamander cell lets its response fall by 27 to 78%. A constant input is, after a while, hardly reported. We have these figures for retina only, and for skin or ear we print none.</Prose>

<Prose>This module asks four things of any engineered answer, the <strong>four obligations</strong> of <a href={opening}>the opening lesson</a>. They are the module’s own frame, not an established standard. In this lesson every answer also carries a date, because the target moves.</Prose>

<Table caption={<>The sensing end against the four obligations, with what we do not have [source: <a href="#ref-johansson">Johansson and Vallbo 1979</a>; <a href="#ref-yedutenko">Yedutenko and colleagues 2021</a>; <a href="#ref-woods">Woods and colleagues 2015</a>]</>} headings={['obligation', 'at the sensing end', 'in what, and what is missing']} rows={[
  ['1. What the dial really does', `a device sets a pattern on a few contacts; there are up to ${S.johansson.fingertip} fibres per cm² to match at the fingertip`, 'person, estimated from one nerve’s fibre count. How many fibres a contact reaches: not stated here'],
  ['2. What else could produce the reading', 'a report that fades need not be a failing device: the sense’s own response to an unchanging input declines by 27 to 78%', 'salamander retina, through a review. No figure for skin or ear'],
  ['3. Where the description stops, with a number', '“a constant input is reported” stops within 0.1 to 1 s, and again within 2 to 17 s', 'retina; the species is not named in the sentence we read'],
  ['4. How it stops, and what remains after', `whatever the device delivers joins a route on which a whole reaction takes about ${S.woods.corrected} ms and varies by ${S.woods.sd.toFixed(0)} ms from trial to trial`, 'person, a mouse-button task. What remains after a device is taken away: section 4'],
]} />

<H2>{"4. The acting end"}</H2>

<Prose>The muscle’s side of this section rests on three papers: one on the order in which a person’s motor units are called up, one on how fast they fire, and one on how a cat’s muscle smooths the command it is given. The full treatment of motor units belongs to <a href={emg}>EMG, Peripheral Nerve Recordings and Motor-Unit Signals</a>, and of driving them electrically to <a href={recruitment}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>.</Prose>

<Prose>One term is needed. A <strong>motor unit</strong> is one motor nerve cell together with the muscle fibres it drives. It has nothing to do with the sorted units of section 1. Force is built from motor units, so it comes in steps, and a command to a muscle is a graded thing: more units, or the same units driven faster.</Prose>

<MotorUnitFigure />

<Prose>In the drawing, the three fibres of unit 1 and the five of unit 2 lie mixed through the muscle. The force below rises one step when unit 1 joins, a larger step when unit 2 joins, and again when both are driven faster.</Prose>

<Prose><strong>Smallest first.</strong> The order in the drawing, the small cell before the larger one, is what people’s muscles do. In a hand muscle (the first dorsal interosseous, between thumb and index finger), Milner-Brown and colleagues followed 145 motor units in three men during contractions held at a steady force. A unit that joined at a higher force was stronger: its twitch, which ranged from about 0.1 to 10 g, rose almost in a straight line with the force at which the unit joined, up to 2 kg. Later units were also faster to contract, and small units were far more common than large ones <Src id="milnerbrown">Milner-Brown, Stein and Yemm 1973, abstract and table 1; person</Src>. Once in, the units do not all fire alike. In six young adults, De Luca and Hostage split the electrical signal recorded on the skin over three muscles, at 20 to 100% of maximal effort, into 1,273 trains of single motor-unit spikes. The earlier a unit had joined, the faster it fired at any force, so the trains lie in layers like an onion’s; at maximal effort the first units fired at about 26 to 33 spikes per second, one extrapolated estimate per muscle <Src id="deluca">De Luca and Hostage 2010; person</Src>.</Prose>

<RecruitmentFigure />

<Prose>Read the drawing from the left. The force climbs and then holds. Unit 1 joins at the lowest force and fires fastest; unit 2 joins later and fires more slowly; unit 3 joins last, near the top, and fires slowest. At any one moment the order in which the units joined is also the order of their rates. For a device this is the command it would have to imitate: more force means both more units and faster ones, in a fixed order. A device that drives the nerve electrically need not keep that order. Two papers argue that it does not: that stimulation calls up motor units without regard to their size, always the same ones and all at once, and that this is one reason a stimulated muscle tires sooner than a voluntary one <Src id="gregory">Gregory and Bickel 2005, a perspective, abstract only</Src>; <Src id="bickel">Bickel, Gregory and Dean 2011, a review, abstract only</Src>. We could read only their abstracts, so the page reports it as their argument, not as a finding.</Prose>

<Prose><strong>A slow command into something that moves.</strong> Mannard and Stein (1973) drove the nerve of a cat’s calf muscle with pulses at random times and measured the force. They report that the muscle’s response was “closely approximated” by a simple second-order system near critical damping, that it was “much less responsive” to the fast components of single spikes, and that a longer muscle or a higher rate of pulses gave “increased damping and lower natural frequency” <Src id="mannard">Mannard and Stein 1973, abstract; animal, anaesthetised</Src>. In plain words: the muscle smooths its command, and how it smooths depends on its length and on how hard it is driven. In hertz: read from a chart of theirs for two muscles, the natural frequency fell from roughly 7 to 8 Hz at 5 pulses per second to roughly 2 to 3 Hz at 20 to 40 pulses per second, while the damping rose <Src id="mannard">Mannard and Stein 1973, figure 4, read by eye</Src>. Those are readings of points on a chart and approximate; the fall was seen in all five muscles tested. The sensing end is fast and resets itself; the acting end is slow and shifts with use.</Prose>

<SmoothingFigure />

<Prose>The drawing shows what “smooths” means here: sharp pulses go in at the nerve, and a slow curve of force comes out.</Prose>

<Prose><strong>A good fit off line has to be checked in the loop.</strong> Krasoulis and colleagues (2019) trained a decoder from muscle signals to finger positions, scored how well it reproduced recorded movements, and then let {S.krasoulis.n} people use it to match postures. They report “a very weak, non-significant (p = {S.krasoulis.p}, n = {S.krasoulis.n}) negative correlation” between the two scores, and conclude that “it is not possible to predict the performance of real-time finger position control” from the score off line <Src id="krasoulis">Krasoulis and colleagues 2019; person</Src>. That conclusion is theirs. The paper names a correlation coefficient and a fitted line, without saying which coefficient, and prints no value in its text. If it is the ordinary one, p = {S.krasoulis.p} with twelve people corresponds to a correlation of about {signed(-leftOpen.r, 2)}, and a <a href={intervals}>95% interval</a> from about {signed(leftOpen.low, 2)} to {signed(leftOpen.high, 2)} [ours]. So twelve people found no clear relation, and they cannot rule out a moderate one in either direction.</Prose>

<TwoScoresFigure />

<Prose>In the drawing, the top row is the score off line and the bottom row the score in the loop. Only the bottom row has the person in it, and the arrow back from the hand: that loop is what a score off line cannot see.</Prose>

<Prose><strong>What the user has learned stays in the user.</strong> In the same study the decoder was trained once, before the control task; the text describes no later change to it. Scores rose all the same, and the authors put that down to the users changing how they used their muscles. Two more findings point the same way. When Avraham and colleagues took the disturbance away, their volunteers’ reaches stayed re-aimed: the after-effect was {S.avraham.ratio1} of the late learning in the first block (interval as printed, {S.avraham.ratio1Lo.toFixed(2)} to {S.avraham.ratio1Hi.toFixed(2)}) and {S.avraham.ratio2} in the second ({S.avraham.ratio2Lo.toFixed(2)} to {S.avraham.ratio2Hi.toFixed(2)}) <Src id="avraham">Avraham and colleagues 2021; person, 16 volunteers</Src>. And when Ganguly and Carmena replaced a learned decoder with a newly trained one, performance dropped, and the animal “could rapidly resume accurate” control once the old decoder was put back <Src id="ganguly">Ganguly and Carmena 2009; animal, two monkeys</Src>.</Prose>

<KeptFigure />

<Prose>Read the top of the drawing from the left: the monkey’s control settles with the learned decoder, falls when a newly trained one is swapped in, and comes back when the old one returns. Below it, the volunteers’ correction outlasts the disturbance that caused it. In both, what was learned stayed with the user.</Prose>

<Table caption={<>The acting end against the four obligations, with what we do not have [source: <a href="#ref-mannard">Mannard and Stein 1973</a>; <a href="#ref-krasoulis">Krasoulis and colleagues 2019</a>; <a href="#ref-avraham">Avraham and colleagues 2021</a>; <a href="#ref-milnerbrown">Milner-Brown and colleagues 1973</a>]</>} headings={['obligation', 'at the acting end', 'in what, and what is missing']} rows={[
  ['1. What the dial really does', 'a device sets a command; the muscle smooths it, like a second-order system near critical damping; in a person, more force means more motor units, smallest first, each firing faster', 'smoothing: cat, anaesthetised, one muscle, partly read from a chart; none for a person. Order: one hand muscle of three men'],
  ['2. What else could produce the reading', `a score that rises need not be a decoder that improves: late blocks beat early ones (p = ${S.krasoulis.pLate}) with the decoder trained once`, `person, ${S.krasoulis.n} people, one session`],
  ['3. Where the description stops, with a number', '“the muscle is a fixed box” stops when its length or its drive changes: more damping, lower natural frequency, roughly 7 to 8 Hz at 5 pulses per second against 2 to 3 Hz at 20 to 40', 'cat, read from a chart. We have no number for a person and print none'],
  ['4. How it stops, and what remains after', `take the disturbance away and the user’s correction is still there: ${S.avraham.ratio1} of it in one experiment`, 'person, healthy volunteers, a reaching task. How a stimulating device stops is not answered here'],
]} />

<H2>{"5. Two learners on one error"}</H2>

<Prose>Both ends change while a device runs, and so does its user. To see what follows from that we build the smallest loop that has two learners in it, and return to the keyboard. From here to the end of section 6 every number is <strong>our simulation of an invented world</strong> [ours], except where a paper is named.</Prose>

<Prose>Lengths are in <strong>key-widths</strong>. A letter is <strong>wrong</strong> when the thumb lands more than half a key from the key’s centre; half a key is the <strong>tolerance</strong>. One <strong>trial</strong> is one letter. One <strong>session</strong> is a day’s typing, {world.trials} trials. Three numbers hold the state:</Prose>

<ul>
<li><M>{"p"}</M>, the <strong>standing offset</strong>: where the thumb lands minus where it aimed. A new case, a cold hand, a sensor that has shifted. It walks slowly and now and then jumps.</li>
<li><M>{"u"}</M>, the <strong>user’s correction</strong>: how far the thumb now aims off on purpose.</li>
<li><M>{"w"}</M>, the <strong>device’s correction</strong>: how far the keyboard has moved its idea of the key’s centre.</li>
</ul>

<Prose>The first drawing lays the three numbers out along a row of keys. Start at the key centre: the thumb aims off it by u (amber), lands p further on, and the device has moved its idea of the centre by w (blue). What is left between the device’s centre and the thumb is the mismatch m, and the letter is right while m stays inside the tolerance. The second drawing is one trial of the loop that updates u and w.</Prose>

<KeyGeometryFigure />

<LoopFigure />

<Prose>On each trial both sides see the same error <M>{"e"}</M>, which is the <strong>mismatch</strong> <M>{"m = p - u - w"}</M> plus noise with a standard deviation of <M>{`\\sigma_\\text{trial} = ${world.sigma.toFixed(2)}`}</M> key-widths. With no mismatch at all, {acc(world.W0)} of letters are wrong from the noise alone. The toy rests on <strong>five choices</strong>, all ours:</Prose>

<ol>
<li><strong>The user corrects in proportion and forgets a share.</strong> <M>{"u \\leftarrow \\rho\\,u + \\eta_u\\,e"}</M> with a rate <M>{`\\eta_u = ${world.eta_u}`}</M>. The share <M>{"\\rho"}</M> kept from trial to trial is set so that {two(world.keep_session)} of a correction survives a session; {two(world.keep_night)} survives a night.</li>
<li><strong>The user can carry no more than an allowance.</strong> <M>{"u"}</M> is held between −{world.allowance} and +{world.allowance} key-widths.</li>
<li><strong>The device is one number</strong>, <M>{"w"}</M>.</li>
<li><strong>A calibration block runs with the device switched off, its letters count, and the user does not learn during it.</strong> Think of a block in which the letters are shown only afterwards.</li>
<li><strong>User and device see the same error.</strong></li>
</ol>

<Prose>Choice 1 borrows its form and nothing else. Kitago and colleagues (2013) write that adaptation of reaching “is commonly described” in this way, with a retention rate and an adaptation rate, and fit it to {S.kitago.people} adults; their text prints no value of either rate, so we quote none <Src id="kitago">Kitago and colleagues 2013; person</Src>. Their people, reaching under a rotation of {S.kitago.rotation}°, were still off by {S.kitago.left} ± {S.kitago.leftSd}° (± as printed; the sentence does not say what it is) over the last 20 of {S.kitago.trials} trials, about a quarter of the disturbance. Our thumb leaves {percent(rates.remainder.value / rates.remainder.offset)} of an offset [ours]. <strong>The thumb of this page is not a person.</strong></Prose>

<Prose>One pair of rates may be too few even for one person. Smith, Ghazizadeh and Shadmehr put two such processes side by side in one learner: a fast one that learns much from each error and forgets quickly, and a slow one that learns little and keeps it. Fitted to people reaching in a force field, the slow process kept 0.992 of its state from trial to trial and learned 0.02 of each error, the fast one kept 0.59 and learned 0.21 <Src id="smith">Smith, Ghazizadeh and Shadmehr 2006, figure 3, with 95% intervals; person</Src>. Two processes predict something one cannot, drawn below with the values the paper uses to illustrate it. Learn, then unlearn until the movement is back to normal, then hold the error at zero: the fast process, which did the unlearning, fades first, and the old learning comes back by itself. Their volunteers showed that rebound.</Prose>

<TwoProcessFigure />

<Prose>Follow the amber line, the net correction. It climbs while learning, is pulled back to zero by the short unlearning, and then, with no error at all, rises again. The two dashed lines below it explain why: at the end of unlearning the fast process (grey dashes) is below zero and the slow one (dots) above it, and the fast one forgets sooner. Our toy’s user is a single process, keeping ρ = {(world.keep_session ** (1 / world.trials)).toFixed(3)} per trial and learning {world.eta_u} of each error, nearer the slow one; a user with a fast part as well would bring a larger rate to the sum in section 5’s statement below. We did not run that.</Prose>

<Prose>Choice 2 has no measured counterpart for a person’s whole correction. The {S.avraham.unaware}° of section 1 is the unaware part alone, and people also re-aim on purpose, which the toy leaves out. For the unaware part a ceiling has been measured: with the cursor’s error clamped at 1.75°, 3.5° or 15° whatever the hand did, the unaware correction levelled off at about 25° in all three groups (30 people, 160 cycles of reaches), and its early rate stopped growing with the size of the error above about 4.4° (95% interval 3.9° to 4.9°) <Src id="kim">Kim and colleagues 2018; person</Src>. So a ceiling exists for one part of a person’s correction. Our allowance of {world.allowance} key-widths borrows that idea and nothing else: its size is our choice.</Prose>

<H3>{"What the two rates do together"}</H3>

<Prose>Let the device correct on every trial too, <M>{"w \\leftarrow w + \\eta_w\\,e"}</M>, and write <M>{"\\eta = \\eta_u + \\eta_w"}</M>. Subtract both updates from <M>{"m = p - u - w"}</M> and put <M>{"e = m + \\varepsilon"}</M>, where <M>{"\\varepsilon"}</M> is the trial’s noise:</Prose>

<div className="plast-statement">
<Prose><strong>Statement, with its five conditions.</strong> If (1) both sides read the same noisy error, (2) both correct in proportion to it, (3) the offset <M>{"p"}</M> does not move, (4) the user forgets nothing (<M>{"\\rho = 1"}</M>) and (5) there is no ceiling on the user, then</Prose>
<Equation>{"m \\leftarrow (1 - \\eta)\\,m - \\eta\\,\\varepsilon"}</Equation>
<Prose>So the mismatch shrinks by the factor <M>{"|1-\\eta|"}</M> each trial. The pair settles only when <M>{"0 < \\eta < 2"}</M>; between 1 and 2 the mismatch changes sign on every trial; and once settled its standard deviation is</Prose>
<Equation>{"\\sigma_\\text{trial}\\sqrt{\\frac{\\eta}{2-\\eta}}"}</Equation>
<Prose>Under these five conditions, and under no others, the two rates simply add, and a faster pair is a noisier pair by exactly this much. The price is paid on the sum, so the user’s own rate has already paid part of it before the device moves at all.</Prose>
</div>

<Prose>A device whose rate is safe beside a slow user need not be safe beside a fast one: 1.3 and 0.05 sum to less than 2, 1.3 and 0.9 do not. Running the loop under the five conditions gives back the formula, as it must, since the program is the same recursion:</Prose>

<Table caption={`The settled spread of the mismatch under the five conditions: our loop (${rates.runs} runs of ${rates.trials.toLocaleString('en-US')} trials) against the formula [ours]`} headings={['sum of the rates η', 'spread in our loop (key-widths)', 'the formula']} rows={rates.shared.map(r => [two(r.eta), r.spread.toFixed(4), r.formula.toFixed(4)])} />

<RatesFigure />

<Prose>Now drop the conditions one at a time. Each line below is a different statement, and each was run [ours].</Prose>

<Table caption="What replaces the statement when one condition is dropped [ours]" headings={['condition dropped', 'what holds instead', 'in our loop']} rows={[
  ['both read the same noisy error', <>with independent readings the settled variance is ({etaU}² + {etaW}²)·σ²/(η(2 − η)): less noise than the sum would give</>, `rates ${ind.eta_u} and ${ind.eta_w}: spread ${ind.spread.toFixed(4)}; this formula ${ind.formula.toFixed(4)}; the shared-error formula ${ind.sharedFormula.toFixed(4)}`],
  ['the user forgets nothing', <>the pair is stable only if 2{etaU}/(1 + ρ) + {etaW} is below 2: the user’s rate counts for more than its size</>, `ρ = ${forget.rho}, rates ${forget.eta_u} and ${forget.eta_w} (sum ${two(forget.eta_u + forget.eta_w)}, condition ${forget.condition.toFixed(3)}): past one million at trial ${forget.passed}. With ρ = 1 the same rates stay below ${Math.ceil(kept.largest)}`],
  ['the user forgets nothing, again', <>under a device that does not move, a forgetting user leaves a constant remainder (1 − ρ)·p/(1 − ρ + {etaU})</>, `${rates.remainder.value.toFixed(3)} key-widths of an offset of ${rates.remainder.offset} with the page’s settings`],
  ['no ceiling on the user', 'above a sum of 2 the pair does not settle, but it does not grow without limit either: it swings at a size the allowance sets. It is unbounded only when the device’s rate alone passes 2', `rates ${ceilings[0].eta_u} and ${ceilings[0].eta_w}: spread ${ceilings[0].spread.toFixed(1)} at an allowance of ${ceilings[0].allowance}, ${ceilings[1].spread.toFixed(1)} at ${ceilings[1].allowance}; with no ceiling, past one million at trial ${ceilings[2].passed}`],
  ['the offset does not move', 'with an offset that walks by a step q each trial, the variance is (η·σ² + q²/η)/(2 − η): too slow costs as well, and the best rate lies inside', rates.drift.map(r => `η = ${r.eta_w}: ${r.spread.toFixed(3)}`).join('; ') + ` (q = ${rates.drift[0].step})`],
]} />

<Prose>In the lab below, one record of 300 trials runs with the page’s forgetting and allowance, and a change arrives at trial 100. It opens on the page’s own rates. Raise the device’s rate until the sum passes 1, then 2. With both rates at 0 the error stays where the change put it.</Prose>

<LoopLab />

<Prose>The lab draws one record, so its numbers move with the record number; the tables are means over many runs. This loop has one error and one correction per trial. A loop that runs during a movement, with delays inside it, is another subject; <a href={motorControl}>Motor Control, Sensory Feedback &amp; Closed-Loop Behaviour</a>, a lesson of another track, is about such loops.</Prose>

<H2>{"6. What follows for a device held still, refitted or nudged"}</H2>

<Prose>Builders of decoders mostly do one of two things. They fit the decoder once and hold it still: <strong>the frozen rival</strong>. Or they fit it again from scratch at the start of every session: <strong>the fresh-fit rival</strong>, here on a schedule. This section asks what our five choices make of each, and of four plainer things beside them. Throughout: {world.runs} runs for every figure; ± is the half-width of a 95% t interval over the runs; differences are paired, run by run, on the same random numbers. The settings were fixed, and ten success lines written down, before the final seeds were opened. All ten hold; they are printed under “Run it yourself”.</Prose>

<H3>{"An offset the fit did not remove"}</H3>

<Prose>Take a device that nobody fitted, or one whose offset arrived after its fit. How much does the size of that offset matter? With no drift and no change [ours]:</Prose>

<OneDayFigure />

<Table caption="Share of wrong letters with a never-fitted device, no drift, no change [ours]" headings={['standing offset (key-widths)', 'day 1, mean ± 95% t half-width', 'day 2', 'day 5']} rows={oneDay.map(r => [two(r.offset), pm(r.day1), acc(r.day2), acc(r.day5)])} />

<Prose>An offset of {two(day(1.6).offset)}, more than a whole key, costs {acc(day(1.6).day1.mean)} on day 1 against {acc(day(0).day1.mean)} with no offset, and {acc(day(1.6).day2)} on day 2. The user has taken it over. That it takes one day and not a month is our doing: at a rate of {world.eta_u} an error is halved in about 14 trials whatever its size, and we put {world.trials} trials in a day.</Prose>

<Prose>Now the worked case of this page: a drift of {world.drift} key-widths a day, and <strong>one change of +1.5 key-widths at the start of day 11</strong>. Compare a never-fitted device that is off by 0.8 with one that is off by 0.2.</Prose>

<Table caption="Extra wrong letters of an offset of 0.8 over an offset of 0.2, both never fitted, paired [ours]" headings={['user’s allowance', 'day 1', 'days 2 to 10', 'days 11 to 20, mean', 'days 11 to 20, median', 'runs with more than half the letters wrong (offset 0.8)']} rows={offsets.map(r => [r.allowance === null ? 'none' : `${r.allowance}${r.allowance === world.allowance ? ' (the page’s choice)' : ''}`, diff(r.penalty.d1), diff(r.penalty.d2_10), diff(r.penalty.d11_20), signed(r.penalty.d11_20.median), percent(r.large.d11_20.above)])} />

<Prose>Read the first row. The larger offset costs {diff(pen.d1)} on day 1 and {diff(pen.d2_10)} over days 2 to 10: in this loop the user’s learning is worth far more than the device’s accuracy. After the change it costs {diff(pen.d11_20)}. That figure is skewed: in {percent(base.large.d11_20.above)} of runs more than half the letters were wrong, and in the rest far fewer, so the median is {signed(pen.d11_20.median)}. The reason is choice 2. The offset of 0.8 plus the change of 1.5 is 2.3, more than the user can carry.</Prose>

<Prose><strong>The control that removes choice 2.</strong> Raise the allowance to {control.allowance}, so that 2.3 fits, and the penalty after the change falls to {diff(control.penalty.d11_20)}; with no ceiling it is {diff(offsets[3].penalty.d11_20)}. So the user’s learning is a budget in this loop only because we gave it a ceiling.</Prose>

<Prose><strong>The control that varies choice 1.</strong> “The offset is paid on day 1 only” needs the user to keep the correction overnight:</Prose>

<Table caption="Extra wrong letters of an offset of 0.8 over 0.2 when the user’s forgetting is picked otherwise, and five policies at an offset of 0.8 [ours]" headings={['share kept across a session', 'share kept overnight', 'extra, day 1', 'extra, days 2 to 10', 'extra, days 11 to 20', 'policies from fewest to most wrong letters, days 2 to 20']} rows={retention.map(r => [two(r.keepSession) + (r.keepSession === world.keep_session && r.keepNight === world.keep_night ? ' (the page’s)' : ''), two(r.keepNight), signed(r.penalty.d1.mean), diff(r.penalty.d2_10), diff(r.penalty.d11_20), r.order5.map(a => ({ never: 'never fitted', frozen: 'frozen', refit: 'refit daily', topup: 'top-up', slow: 'slow nudge' }[a])).join(', ')])} />

<Prose>Where half of the correction is lost each night, the offset is paid again every morning: {diff(keep(0.67, 0.5).penalty.d2_10)} over days 2 to 10 in place of {diff(keep(0.67, 0.85).penalty.d2_10)}. The order of the policies is the same in eight of the nine rows; in the row where nothing is ever forgotten the frozen device moves ahead of the slow nudge. No source we read tested whether a person keeps such a correction across days inside a device; Krasoulis and colleagues name it as open. So this is a condition of the toy, not a finding about people.</Prose>

<H3>{"Suppose the user can carry no more: the frozen rival and its cliff"}</H3>

<Prose>Give the frozen rival its due: one block of {world.block} trials on day 1, with the device off, and nothing after. Then one change on day 11, with no drift.</Prose>

<CliffFigure />

<Prose>Inside the allowance the frozen device holds, at a price. The user forgets a share each session and each night, so the more the user carries, the more is left uncorrected: a <strong>carrying charge</strong>. At a change equal to the allowance the frozen device gives {acc(charge[0].frozen.mean)}, {acc(charge[1].frozen.mean)} and {acc(charge[2].frozen.mean)} wrong letters for allowances of 1, 2 and 3, which is {diff(charge[0].frozenMinusTopup)}, {diff(charge[1].frozenMinusTopup)} and {diff(charge[2].frozenMinusTopup)} above a daily top-up. Beyond the allowance it fails: {acc(at(2, 2.5).frozen.mean)} at a change of 2.5 and {acc(at(2, 3).frozen.mean)} at 3, with more than half the letters wrong in {percent(at(2, 2.5).frozen.above)} and {percent(at(2, 3).frozen.above)} of runs. The cliff sits at the allowance because we put a ceiling there; it follows from choice 2 and is not a discovery. For allowances of 1 and 3 it sits at 1 and 3.</Prose>

<PolicyLab />

<Prose>The lab shows the per-day means of those same runs. At a change of 0.5 every policy is level. At 2.0 the frozen device pays its carrying charge; from 2.3 upward it parts sharply from the others.</Prose>

<H3>{"The bill of a refit on a schedule, and the choice it rests on"}</H3>

<Prose>A fresh fit switches the device off for its block. During the block the user meets the whole mismatch that the device had been carrying. Write <M>{"W(x)"}</M> for the share of wrong letters at a mismatch <M>{"x"}</M>; with the tolerance of half a key, <M>{`W(0) = ${acc(world.W0)}`}</M> and <M>{`W(0.8) = ${acc(tolerances.W08)}`}</M>.</Prose>

<div className="plast-statement">
<Prose><strong>The bill, with its three conditions.</strong> If the block runs with the device off, its letters count, and the user does not learn during it (choice 4), then a block of <M>{"n"}</M> trials in a session of <M>{"N"}</M>, run while the device was carrying <M>{"c"}</M>, costs per session</Prose>
<Equation>{"\\frac{n}{N}\\,\\bigl(W(c) - W(0)\\bigr)"}</Equation>
<Prose>extra wrong letters. It is the block’s share of the session times what a letter costs at that mismatch, and nothing more.</Prose>
</div>

<BillFigure />

<Table caption="What a daily refit costs over days 2 to 10, at two amounts carried by the device [ours]" headings={['carried (key-widths)', 'block (trials of 200)', 'the bill by the formula', 'user not learning in the block: refit minus top-up at the same block', 'user learning in the block: refit minus the frozen device']} rows={bill.filter(b => b.offset === 0.8 || b.offset === 1.6).map(b => [b.offset.toFixed(1), String(b.block), b.s6.toFixed(4), diff(b.refitMinusTopup, 4), diff(b.learnMinusFrozen, 4)])} />

<Prose>Under choice 4 the loop follows the formula: at 0.8 carried and a block of 20, {diff(b20.refitMinusTopup, 4)} against {b20.s6.toFixed(4)}. Now remove choice 4. The same user who halves an error in 14 trials elsewhere is allowed to learn during the block too. The bill at a block of 20 falls to {diff(b20.learnMinusFrozen, 4)}, about a fifth, and at 40 it is {diff(b40.learnMinusFrozen, 4)}: it no longer grows with the block. <strong>So the size of the bill is set by a choice about what the user does during the block</strong>, and the formula is an upper end, exact only under its three conditions. Even with nothing carried a daily refit is not free: a fit from one or two trials is noisy, which costs {diff(billAt(0, 1).refitMinusFrozen)} at a block of 1.</Prose>

<H3>{"One table of policies"}</H3>

<Prose>The worked case again: offset 0.8, drift {world.drift} a day, a change of +1.5 on day 11, allowance {world.allowance}. Beside the two rivals stand the plain things. <strong>The top-up</strong>: the same daily block with the device left on, the mean error of the block added to what is there. <strong>The slow nudge</strong>: the device moves by {world.eta_w} of the error on every trial. <strong>The detector</strong>: the device watches the mean of its last 20 errors (a window of 20 that we fixed and did not search; only the threshold was searched) and acts only when that mean passes ±{world.threshold} key-widths, either with a fresh fit or by adding that mean in place. No policy sees <M>{"p"}</M>, <M>{"u"}</M>, the allowance or the day of the change. One arm does, <strong>the limit</strong>, which reads <M>{"p"}</M> and cancels it before every trial; no device can do that, and it is there to show how much is left to win.</Prose>

<ScheduleFigure />

<Prose>The drawing sets the policies side by side over four days. Where a block switches the device off (red), the user meets the whole mismatch for its {world.block} trials; the top-up’s block leaves the device on (blue); the slow nudge never stops and never blocks.</Prose>

<Table caption={`Share of wrong letters in the worked case, ${world.runs} runs [ours]. Detector fires are counted over the 20 days`} headings={['policy', 'day 1', 'days 2 to 10', 'day 11', 'days 11 to 20, mean (median)', 'times the detector fired']} rows={policyRows} limit={14} />

<Prose>What the table gives, rival by rival.</Prose>

<ul>
<li><strong>The frozen rival</strong> is level with a daily top-up before the change ({diff(D.frozenMinusTopup.d2_10, 4)}) and {diff(D.frozenMinusTopup.d11_20)} behind it after. It survives a change of 1.5 that the never-fitted device does not ({acc(P.frozen.d11_20.mean)} against {acc(P.never.d11_20.mean)}), because its one fit removed the offset and left the user’s allowance free.</li>
<li><strong>The fresh fit on a schedule</strong> pays its bill every day: {acc(P.refit20.d2_10.mean)} with a block of 20, which is {diff(D.refit20MinusFrozen.d2_10)} above the frozen rival. With its best block, {chosen.refit.block} trial, it is {diff(D.refitBestMinusFrozen.d2_10)} above before the change and {diff(D.refitBestMinusFrozen.d11_20)} after it, so slightly ahead.</li>
<li><strong>The fresh fit by the detector</strong> fired {P.detectRefit20.fires.toFixed(1)} times in 20 days. With its full block of 20 it is {diff(D.detectRefit20MinusFrozen.d2_10, 4)} from the frozen rival before the change and {diff(D.detectRefit20MinusTopup.d2_20, 4)} from a daily top-up over days 2 to 20. “A refit pays the bill every day” is true of a refit on a schedule, and not of a refit as such.</li>
<li><strong>Top-up, slow nudge and the detector in place</strong> are within a hundredth of one another: the slow nudge is {diff(D.slowMinusTopup.d2_20, 4)} from the top-up over days 2 to 20, the detector in place {diff(D.detectTopupMinusTopup.d2_20, 4)}. The top-up is {diff(D.topupMinusLimit.d2_20, 4)} above the limit. There is little left to win in this world.</li>
</ul>

<Prose>Settings were chosen on separate runs (seed 20650) by the mean over days 2 to 20 and scored on the final runs. The slow nudge’s best rate on its list from .002 to .5 was the page’s .02. For the detector with a refit the best threshold on its list (.15, .25, .4) was the page’s .25; for the detector in place it was {chosen.detect_topup.threshold.toFixed(2).replace(/^0/, '')}, which gives {acc(P.detectTopupBest.d2_20.mean)} over days 2 to 20 against {acc(P.detectTopup.d2_20.mean)} at .25. A threshold of .15 with a 20-trial refit was far worse on the choosing runs ({acc(lists.detect_refit_20[0].days2to20)}), because it fires on noise. The top-up was searched over block and share together; its best was a block of {chosen.topup.block} with the whole mean applied, {acc(P.topupBest.d2_20.mean)} over days 2 to 20 against {acc(P.topup20.d2_20.mean)} at the page’s block of 20. How to tune a block, a share or a detector for a real decoder belongs to <a href={recalibration}>Nonstationarity, Decoder Recalibration and Longitudinal Adaptation</a> and to <a href={closedLoop}>Closed-Loop BCI Stability, Shared Control and Failure Recovery</a>; this page keeps only the arithmetic they inherit.</Prose>

<Prose>One part of that arithmetic is easy to miss. A device rate above zero moves the whole correction out of the user and into the device over time, because the user forgets and the device does not. That is why the slow nudge survives changes beyond the allowance in the drawing above. It also means that “what the user has learned stays in the user”, true of people in section 4, is not true of the slow-nudge arm of this toy.</Prose>

<Prose>In a second world, where the offset swings as a slow wave of 1 key-width and nothing jumps, the order is different [ours]: never touching the device gives {acc(sine.never.mean)} over days 2 to 20, the frozen rival {acc(sine.frozen.mean)}, the slow nudge {acc(sine.slow.mean)}, the daily top-up {acc(sine.topup20.mean)} and the daily refit {acc(sine.refit20.mean)}. There the user absorbs the wave and a daily block only costs. No policy is best in both worlds.</Prose>

<Prose>A published result stands near this table, and it is a different thing. Ganguly and Carmena’s monkeys did best with a decoder held still, and with daily retraining showed “more variable daily performance”. Their daily retraining was not our refit arm, and two monkeys are not a toy’s 200 runs. The paper illustrates that a frozen decoder can be the better choice; it does not confirm our table.</Prose>

<H3>{"Where the toy stops"}</H3>

<Prose>In the table a fresh fit does best with a block of {chosen.refit.block} trial. That is choice 3 speaking. The device is one number, and after a noisy fit the user cleans up the rest. Take the user’s help away, or give the device a second number, and the best block grows [ours]:</Prose>

<Table caption="A refit every day along its block lengths: share of wrong letters over days 2 to 20, offset 0.8, no change [ours]" headings={['world', ...stops.blocks.map(b => `block of ${b}`), 'best block']} rows={[
  ['one number, allowance 2', ...stops.allowance2.map(r => acc(r.mean)), String(best(stops.allowance2))],
  ['one number, allowance 0.25: the user cannot clean up', ...stops.allowanceQuarter.map(r => acc(r.mean)), String(best(stops.allowanceQuarter))],
  [`a second toy: an offset and a slope of ${stops.slopeValue.toFixed(2)} across ten keys; the user learns the offset only`, ...stops.slope.map(r => acc(r.mean)), String(best(stops.slope))],
]} />

<Prose>In the second toy a refit from 2 trials gives {acc(stops.slope[1].mean)}, worse than never touching the device at all ({acc(stops.slopeNever.mean)}): two points cannot fix a line. Its best block is {best(stops.slope)}. That row rests on one more choice of ours, that the user cannot learn a slope, and nothing else on this page is built on it. It shows the direction only: the more numbers a decoder has, the longer its block has to be. Real decoders have many, and <a href={recalibration}>Nonstationarity, Decoder Recalibration and Longitudinal Adaptation</a> owns them.</Prose>

<H2>{"7. The answer"}</H2>

<Prose>What changes while a device is in use? On the page’s sources: the strength of single connections, read in a dish; the gain of a sense, within seconds; the way a person uses a device, within one session; the pattern of activity an animal uses to drive a decoder, over days. Each figure belongs to its setting and to its kind of time, and none can be carried into another.</Prose>

<Prose>What should a device follow, and what should it leave to its user? The sources do not answer that. Our toy answers it for its own five choices, and only for them. In our simulation the user absorbed a standing offset within a day, so the device’s own accuracy was worth {diff(pen.d1)} on day 1 and {diff(pen.d2_10)} after it. That held while the user kept the correction overnight and while the total stayed inside the allowance we gave the user. The frozen rival held while the user’s load stayed inside the allowance, at a carrying charge; the fresh-fit rival paid a bill on a schedule and almost none when a detector fired it; a top-up, a slow nudge or a detector in place came within a hundredth of the best of these, a few thousandths ahead of some and behind others. {secondWorld}</Prose>

<Table caption="The page in one table" headings={['question', 'answer', 'the numbers behind it']} rows={[
  ['How is a plastic change stated?', 'With five parts: what, how much, over what time, how long it lasted, in what.', <>e.g. +{S.biPoo.up} ± {S.biPoo.upSem}% (standard error), pairing within {S.biPoo.windowMs} ms, read 20 to 30 min later, rat cells in a dish at room temperature <Src id="bipoo">Bi and Poo 1998</Src></>],
  ['Can the quoted times be put in one order?', 'No. They are a window of a cause, time constants, a first look, a levelling-off, a duration.', <>20 ms; 0.1 to 17 s; about 20 min; day 8; 30 min to 10 h [source: the papers of section 1’s table]</>],
  ['What does the sensing end ask of a device?', 'Many channels, a delay partly spent, a signal that keeps changing.', <>up to {S.johansson.fingertip} fibres per cm² <Src id="johansson">Johansson and Vallbo 1979</Src>; a reaction of {S.woods.corrected} ms varying by {S.woods.sd.toFixed(0)} ms <Src id="woods">Woods and colleagues 2015</Src>; a response that declines by 27 to 78% <Src id="yedutenko">Yedutenko and colleagues 2021</Src>, each in its setting</>],
  ['What does the acting end ask?', 'A slow, graded command into a muscle whose response moves: in people, motor units join smallest first and the earliest fire fastest; a cat’s muscle smooths its command, more so the harder it is driven.', `off-line fit against control in the loop: p = ${S.krasoulis.p} in ${S.krasoulis.n} people, which leaves a correlation between about ${signed(leftOpen.low, 2)} and ${signed(leftOpen.high, 2)} open`],
  ['In the toy, what is the device’s accuracy worth?', 'A day, while the user keeps the correction overnight; and room in the user’s allowance.', `0.8 against 0.2, never fitted: ${diff(pen.d1)} on day 1, ${diff(pen.d2_10)} on days 2 to 10, ${diff(pen.d11_20)} after a change (median ${signed(pen.d11_20.median)}); ${diff(control.penalty.d11_20)} with the ceiling raised`],
  ['In the toy, when does the frozen rival do well?', 'While what the user must carry stays inside the allowance. It pays a carrying charge that grows with the load.', `after a change of 1.5: ${acc(P.frozen.d11_20.mean)}, ${diff(D.frozenMinusTopup.d11_20)} above a daily top-up; at a change equal to an allowance of 1, 2, 3: ${acc(charge[0].frozen.mean)}, ${acc(charge[1].frozen.mean)}, ${acc(charge[2].frozen.mean)}; beyond it ${acc(at(2, 3).frozen.mean)}`],
  ['In the toy, when does the fresh-fit rival do well?', 'When it is fired by a rise in error and not by the calendar, or when its block is very short.', `daily, block of 20: ${acc(P.refit20.d2_10.mean)} on days 2 to 10; by the detector: ${acc(P.detectRefit20.d2_10.mean)}; daily, block of ${chosen.refit.block}: ${acc(P.refitBest.d2_10.mean)}; frozen: ${acc(P.frozen.d2_10.mean)}`],
  ['What do the plain rivals do?', `Top-up, slow nudge and the detector in place are within a hundredth of the best of the rivals’ forms, a few thousandths ahead of some and behind others. ${secondWorld}`, `days 2 to 20: top-up ${acc(P.topup20.d2_20.mean)}, slow nudge ${acc(P.slow.d2_20.mean)}, detector in place ${acc(P.detectTopup.d2_20.mean)}, detector with a 2-trial refit ${acc(P.detectRefit2.d2_20.mean)}, frozen ${acc(P.frozen.d2_20.mean)}, the limit ${acc(P.limit.d2_20.mean)}; second world: never touching ${acc(sine.never.mean)}, slow nudge ${acc(sine.slow.mean)}, frozen ${acc(sine.frozen.mean)}, daily top-up ${acc(sine.topup20.mean)}, daily refit ${acc(sine.refit20.mean)}`],
  ['How fast may a device adapt?', 'Its rate and the user’s act together. Under five conditions they add and must stay below 2.', `spread ${rates.shared[2].spread.toFixed(3)} at a sum of ${rates.shared[2].eta}, ${rates.shared[6].spread.toFixed(3)} at ${rates.shared[6].eta}; with a forgetting user ${two(forget.eta_u + forget.eta_w)} already runs away`],
]} />

<H3>{"What this page did not show"}</H3>

<ul>
<li>The loop is a toy with one number on each side, an invented world and five choices. It says what follows from them. It does not say what a real decoder or a real user does.</li>
<li>The ceiling on the user is a choice. A ceiling of about 25° has been measured for the unaware part of a reaching correction; no source we read measures one on a person’s whole correction.</li>
<li>The size of a refit’s bill depends on what the user does during the block; we showed both forms and cannot say which is nearer to a person.</li>
<li>The muscle’s biology here is three papers: the order of recruitment in one hand muscle of three men, firing rates taken from signals on the skin of six people, and a cat’s muscle read partly from a chart. Whether electrical stimulation keeps that order is argued in two papers we read only as abstracts.</li>
<li>Several sources were read only in part: Bliss and Lømo, Johansson and Vallbo, Mannard and Stein and Milner-Brown and colleagues as abstracts with one to four scanned pages, and Gregory and Bickel and Bickel and colleagues as abstracts alone. The retinal figures come through a review. One paper we wanted could not be opened; the references name it.</li>
<li>No statement here is about a clinical outcome, a therapy or anybody’s experience of a device.</li>
</ul>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy. The first program is the loop for one record, written out plainly. It ends by checking that the second program, which runs many records at once, gives the same days on the same seed.</Prose>
<Program file="loop.py" />
<Output file="loop.stdout.txt">{`One record, offset 0.8, a change of +1.5 at the start of day 11 (seed 5)
  policy   day 1  days 2-10  day 11  days 11-20
   never   0.120      0.100   0.625       0.547
  frozen   0.145      0.093   0.190       0.134
   refit   0.145      0.179   0.205       0.191
   topup   0.145      0.091   0.205       0.111
    slow   0.110      0.095   0.145       0.111
the same days from world.py, one run, seed 5: identical`}</Output>

<Prose>One record is one draw: its never-fitted device happens to be one of those that fall off the cliff. The tables above are means over {world.runs} runs. The world for many runs, with every policy and the two extra loops, then the final runs and the program that reads them:</Prose>
<Program file="world.py" />
<Program file="finals.py" />
<Program file="judge.py" />

<Prose>The final runs take about a minute of processor time. The ten success lines were fixed before the final seeds were opened; <code>judge.py</code> prints every table of this page and then judges them. The <a href={files + 'README.md'}>README</a> lists every file and which numbers of the page it holds, and <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout.</Prose>
<Output file="judge.stdout.txt (the success lines)">{lines.map(l => `${l.id.padEnd(4)}${l.pass ? 'YES' : 'FAILED'}  ${l.text}\n      ${l.numbers}`).join('\n') + `\n\n${lines.filter(l => l.pass).length} of ${lines.length} lines hold`}</Output>
<Prose>In the printout, S6 is the bill’s formula of section 6.</Prose>

<Prose>Lines 1, 2, 7 and 9 could hardly have failed: they restate the ceiling, the forgetting and the recursion that we wrote into the program. What the runs add is the size of the noise and of the carrying charge. Comparing a device that was never fitted with one fitted once, or judging a refit at one block length only, would have made the refit look worse in every case than it is.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 6 need paper only. Task 7 needs the programs. Every task about the thumb is about the toy loop, not about people.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two noisy readings"}</H3>
<Prose>In the toy loop with nothing forgotten and no ceiling, let the noise of a trial be 0.10 key-widths instead of the page’s value. The user’s rate is 0.2 and the device’s is 0.4. First let both read the same noisy error, then let each read the error through its own, independent noise of 0.10. Work out the settled spread of the mismatch in both cases. Which is smaller, and why?</Prose>
<details><summary>Hint</summary><Prose>Both formulas are in section 5: one in the statement box, one in the first row of the table below it.</Prose></details>
<details><summary>Solution</summary><Prose>The sum of the rates is 0.6. Shared error: 0.10 · √(0.6/1.4) = 0.10 · 0.655 = 0.065 key-widths. Independent readings: 0.10 · √((0.04 + 0.16)/(0.6 · 1.4)) = 0.10 · √0.238 = 0.049. The independent case is smaller. With one shared error the two corrections make the same mistake together, so the noise enters as the square of the sum of the rates; with independent readings their mistakes partly cancel, and it enters as the sum of the squares.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A user who forgets a tenth each trial"}</H3>
<Prose>In the toy loop, with both sides reading the same error, the user keeps nine tenths of the correction from each trial to the next and corrects at a rate of 1.2. Up to which rate of the device does the pair settle? Compare with a user who forgets nothing. What does the comparison say about testing a device’s rate with a recording in place of a user?</Prose>
<details><summary>Hint</summary><Prose>Use the condition in the second row of the table of dropped conditions in section 5.</Prose></details>
<details><summary>Solution</summary><Prose>The condition is 2{etaU}/(1 + ρ) + {etaW} below 2. With ρ = 0.9 and {etaU} = 1.2 the first term is 2.4/1.9 = 1.263, so the device’s rate must stay below 0.737. With ρ = 1 the first term is 1.2 and the device may go up to 0.8. A recording does not correct at all: against it any device rate below 2 settles. So a rate found safe on a recording, 1.5 say, can be far outside what is safe with a user in the loop, and the bound depends on the user’s rate and on the user’s forgetting, neither of which the recording shows.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A bill"}</H3>
<Prose>In the toy loop, a device carries 1.0 key-width of correction and is refitted from scratch every day with a block of 12 trials in a session of 300. The noise is the page’s 0.30 and the tolerance half a key. Work out the bill under the three conditions of section 6. Then say in which direction it moves if the user learns during the block, and why the formula cannot tell you by how much.</Prose>
<details><summary>Hint</summary><Prose>You need W(1.0). The thumb lands inside the tolerance only if the noise is below (0.5 − 1.0)/0.30 = −1.67 standard deviations, which happens about 5 times in 100.</Prose></details>
<details><summary>Solution</summary><Prose>W(1.0) is about 0.9522 and W(0) is 0.0956, so each block trial costs about 0.857 extra wrong letters. The block is 12/300 = 0.04 of the session, so the bill is about 0.04 · 0.857 = 0.034 wrong letters a day. If the user learns during the block the bill is smaller, because the mismatch shrinks while the block runs. The formula holds the mismatch at 1.0 for the whole block; how fast it really shrinks depends on the user’s rate and allowance, which the formula does not contain. In the page’s runs, letting the user learn cut the bill at a block of 20 to about a fifth.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A carrying charge"}</H3>
<Prose>In the toy loop, a user keeps 0.99 of the correction from each trial to the next and corrects at a rate of 0.2. The device is frozen and the standing offset is 1.5 key-widths, well inside the allowance. What mismatch remains for good? What happens to it if the device nudges at any rate above zero, however small?</Prose>
<details><summary>Hint</summary><Prose>Third row of the table of dropped conditions in section 5.</Prose></details>
<details><summary>Solution</summary><Prose>The remainder is (1 − ρ)·p/(1 − ρ + {etaU}) =0.01 · 1.5/0.21 = 0.071 key-widths. The user corrects 1.429 and keeps losing a hundredth of it each trial, which the next errors restore. If the device nudges at all, it keeps adding a share of that remaining error and never forgets it, so the remainder goes to zero and, over time, the whole correction moves from the user into the device.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. An imagined band for the forearm"}</H3>
<Prose>Imagine a band, not a real product, that tells its wearer how far away an obstacle is by vibrating steadily on the skin of the forearm: nearer means stronger. Write the third obligation for it, “where the description stops, with a number”. Which figure of this page comes closest, and why may you not use it? Name the measurement the maker owes.</Prose>
<details><summary>Hint</summary><Prose>Look at the setting written beside the figures for a sense that resets itself.</Prose></details>
<details><summary>Solution</summary><Prose>The description “a steady vibration is felt as a steady distance” stops once the sense has reset itself to the steady input. The closest figures on this page are the retinal ones: a gain that changes within 0.1 to 1 s and within 2 to 17 s, and a response that declines by 27 to 78%. They may not be used: they come from retina, one of them from a salamander, and the band works on a person’s skin. The maker owes a measurement in people, on the forearm, with this vibration: how the reported strength of a steady vibration changes over seconds to minutes, and after how long a change in strength is noticed again. Until then the third obligation is unmet, and the page’s figures only say that the question has to be asked.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A figure without its parts"}</H3>
<Prose>Someone writes: “Connections strengthen in ten seconds and stay that way.” The figure behind it is the rabbit row of the table in section 1. Restore the five parts that the page gives for that row, as the drawing in section 1 does for the first row. Then name the words of the sentence that do not survive them.</Prose>
<details><summary>Hint</summary><Prose>Ask of “ten seconds” which kind of time of section 2 it is, of “stay that way” when the change was last looked at, and of “connections” what was actually measured.</Prose></details>
<details><summary>Solution</summary><Prose>What changed: the response of a population of cells after a train of pulses. By how much: the response came sooner in 57% of experiments and was larger in 40 to 43%, depending on the measure. Over what time: trains of 10 to 15 s, or of 3 to 4 s at a higher rate; that is how long the cause lasted, not how long the change took. How long it lasted: 30 min to 10 h. In what: a whole animal, rabbits anaesthetised with urethane, with the input driven through an electrode; the page read the abstract and the methods page. “In ten seconds” does not survive: the 10 to 15 s is the length of the train. “Stay that way” does not survive: the change lasted 30 min to 10 h, and the page gives no later reading. “Connections” is loose: a population response was measured, not one connection. And “strengthen” is too sure: the response was larger in only 40 to 43% of experiments.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Code: a device that moves a fixed step"}</H3>
<Prose>Change the device so that on every trial it moves by a fixed step in the direction of the error, whatever the error’s size. <code>linear_loop</code> in <code>world.py</code> does this with <code>sign_only=True</code>, where the device’s rate becomes the step in key-widths. With a user rate of 0.05, try steps of 0.01, 0.05, 0.2, 1.0 and 2.5. Does the condition “the rates sum to less than 2” still apply? What takes its place?</Prose>
<details><summary>Hint</summary><Prose>Look at the largest mismatch as well as the spread. A step can never be larger than itself.</Prose></details>
<details><summary>Solution</summary><Prose>We ran it (50 runs of 20,000 trials, an offset of 0.8). The settled spread of the mismatch was {rates.sign.map(r => `${r.spread.toFixed(3)} at a step of ${r.step}`).join(', ')}. Nothing ran away, even at a step of 2.5, where a proportional device at that rate grows without limit. A fixed step cannot amplify an error, so there is no condition on the sum of the rates. What takes its place is a floor on the noise: the device keeps stepping back and forth across the target, so the spread grows with the step, and a small step is slow to reach a new offset. The trade between speed and noise remains; the cliff at 2 does not.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Ganguly and Carmena (2009), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1000153">Emergence of a stable cortical map for neuroprosthetic control</a>. A decoder held still for days, and what the animals’ cortex did with it.</li>
<li>Krasoulis, Vijayakumar and Nazarpour (2019), <a href="https://www.frontiersin.org/articles/10.3389/fnins.2019.00891/full">Effect of user practice on prosthetic finger control with an intuitive myoelectric decoder</a>. Users improving within one session while the decoder stays as trained.</li>
<li>Avraham, Morehead, Kim and Ivry (2021), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3001147">Reexposure to a sensorimotor perturbation produces opposite effects on explicit and implicit learning processes</a>. A person’s correction taken apart into a part they know about and a part they do not.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026; the entries marked 29 December 2026 were read then, in a browser, on the page named. Where only the abstract or a few scanned pages could be read, the entry says so. Numbers from a chart are marked as read by eye.</Prose>
<ul>
<li id="ref-bipoo">Bi and Poo (1998), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6793365/">Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type</a>, <em>Journal of Neuroscience</em> 18(24):10464. Read at PubMed Central. The window, the two changes with their standard errors (from the legends of figures 2 and 3), the cultures and the temperature.</li>
<li id="ref-bliss">Bliss and Lømo (1973), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1350458/">Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path</a>, <em>Journal of Physiology</em> 232(2):331. The abstract, read twice, and the scanned methods page 332, read on 29 December: 18 rabbits, urethane with chloralose at the start; potentiation in 15 of 18.</li>
<li id="ref-yedutenko">Yedutenko, Howlett and Kamermans (2021), <a href="https://www.frontiersin.org/articles/10.3389/fncel.2020.595193/full">High contrast allows the retina to compute more than just contrast</a>, <em>Frontiers in Cellular Neuroscience</em> 14:595193. A review. The originals it cites for the figures used here (Ölveczky and colleagues 2007; Maunsell and Gibson 1992; Berry and colleagues 1999) were not opened.</li>
<li id="ref-johansson">Johansson and Vallbo (1979), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1281571/">Tactile sensibility in the human hand: relative and absolute densities of four types of mechanoreceptive units in glabrous skin</a>, <em>Journal of Physiology</em> 286:283. The abstract, and the scanned pages 295 and 297, read on 29 December: the densities are scaled up by a factor of 22 from one nerve’s fibre count, without a claim of absolute accuracy.</li>
<li id="ref-mannard">Mannard and Stein (1973), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1350307/">Determination of the frequency response of isometric soleus muscle in the cat using random nerve stimulation</a>, <em>Journal of Physiology</em> 229(2):275. The abstract, and the scanned pages 284 to 286 and 292, read on 29 December; the natural frequencies are read by eye from its figure 4.</li>
<li id="ref-milnerbrown">Milner-Brown, Stein and Yemm (1973), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1350367/">The orderly recruitment of human motor units during voluntary isometric contractions</a>, <em>Journal of Physiology</em> 230(2):359. The abstract and the scanned page 362 with table 1, read on 29 December: 145 units in the first dorsal interosseous of three men.</li>
<li id="ref-deluca">De Luca and Hostage (2010), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2934917/">Relationship between firing rate and recruitment threshold of motoneurons in voluntary isometric contractions</a>, <em>Journal of Neurophysiology</em> 104(2):1034. Read in full on 29 December.</li>
<li id="ref-gregory">Gregory and Bickel (2005), <a href="https://doi.org/10.1093/ptj/85.4.358">Recruitment patterns in human skeletal muscle during electrical stimulation</a>, <em>Physical Therapy</em> 85(4):358. A perspective. Abstract only, read on 29 December; the full text is behind a sign-in. It would have shown the evidence for their argument; the page reports the argument only.</li>
<li id="ref-bickel">Bickel, Gregory and Dean (2011), <a href="https://doi.org/10.1007/s00421-011-2128-4">Motor unit recruitment during neuromuscular electrical stimulation: a critical appraisal</a>, <em>European Journal of Applied Physiology</em> 111(10):2399. A review. Abstract only, read on 29 December through Europe PMC; the publisher’s page did not answer.</li>
<li id="ref-woods">Woods, Wyma, Yund, Herron and Reed (2015), <a href="https://www.frontiersin.org/articles/10.3389/fnhum.2015.00131/full">Factors influencing the latency of simple reaction time</a>, <em>Frontiers in Human Neuroscience</em> 9:131. Abstract, methods, results of experiment 1 and discussion.</li>
<li id="ref-eickhoff">Eickhoff, Hillebrand, Knapen, de Jong and Dumoulin (2026), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1014434">Non-invasive mapping of the temporal processing hierarchy in the human visual cortex</a>, <em>PLOS Computational Biology</em> 22(7):e1014434. Results and methods.</li>
<li id="ref-krasoulis">Krasoulis, Vijayakumar and Nazarpour (2019), <a href="https://www.frontiersin.org/articles/10.3389/fnins.2019.00891/full">Effect of user practice on prosthetic finger control with an intuitive myoelectric decoder</a>, <em>Frontiers in Neuroscience</em> 13:891. Methods, results, discussion and the caption of figure 8.</li>
<li id="ref-kitago">Kitago, Ryan, Mazzoni, Krakauer and Haith (2013), <a href="https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2013.00307/full">Unlearning versus savings in visuomotor adaptation: comparing effects of washout, passage of time, and removal of errors on motor memory</a>, <em>Frontiers in Human Neuroscience</em> 7:307.</li>
<li id="ref-smith">Smith, Ghazizadeh and Shadmehr (2006), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1463025/">Interacting adaptive processes with different timescales underlie short-term motor learning</a>, <em>PLOS Biology</em> 4(6):e179. Read in full on 29 December: the two-process model, its illustrative values and the fitted ones.</li>
<li id="ref-kim">Kim, Morehead, Parvin, Moazzezi and Ivry (2018), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6123629/">Invariant errors reveal limitations in motor correction rather than constraints on error sensitivity</a>, <em>Communications Biology</em> 1:19. Read in full on 29 December at PubMed Central: experiments 1 and 2.</li>
<li id="ref-avraham">Avraham, Morehead, Kim and Ivry (2021), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3001147">Reexposure to a sensorimotor perturbation produces opposite effects on explicit and implicit learning processes</a>, <em>PLOS Biology</em> 19(3):e3001147.</li>
<li id="ref-sadtler">Sadtler and colleagues (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4393644/">Neural constraints on learning</a>, <em>Nature</em> 512:423. Read as the authors’ manuscript at PubMed Central. The two p values for success rate are from the caption of an extended-data figure.</li>
<li id="ref-ganguly">Ganguly and Carmena (2009), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1000153">Emergence of a stable cortical map for neuroprosthetic control</a>, <em>PLOS Biology</em> 7(7):e1000153.</li>
<li>Not read, because it could not be opened: Shadmehr and Mussa-Ivaldi (1994), <a href="https://doi.org/10.1523/JNEUROSCI.14-05-03208.1994"><em>Adaptive representation of dynamics during learning of a motor task</em></a>, <em>Journal of Neuroscience</em> 14:3208, the first study of learning to reach in a force field; its publisher’s page refused the request. Nothing on this page rests on it.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now state a plastic change with its five parts and say which kind of time a quoted figure is. You can say why a figure from a dish, an animal and a person are not interchangeable. You can list what the sensing end and the acting end each ask of a device, against the four obligations, and say where this page has no figure. You can write the loop of two learners, derive how the mismatch changes from trial to trial, and give the five conditions under which the two rates add and must sum to less than 2. And you can say what followed in our simulation, with its conditions: the user’s learning outweighed the device’s accuracy after one day; the frozen rival stayed within {acc(D.frozenMinusTopup.d11_20.mean)} of a daily top-up while the user’s load stayed inside the allowance, and failed beyond it; the fresh-fit rival paid a bill when it ran on a schedule and almost none when a detector fired it; and a top-up, a slow nudge or a detector in place were within a hundredth of the best of them, a few thousandths ahead of some and behind others. {secondWorld}</Prose>
<Prose>In one line: a device and its user correct the same error, so before choosing how the device adapts, find out what the user already corrects, how much the user can carry, and what a calibration block costs while it runs. In our simulation those three settled the choice; for a real device each has to be measured.</Prose>
<Prose>Lessons that continue from here: <a href={hebbian}>Hebbian Learning &amp; Synaptic Plasticity</a> for the rules by which a synapse changes; <a href={psychophysics}>Psychophysics and Signal Detection for Neural Engineering</a> for measuring what a person can tell apart, where this page only counted wrong letters; <a href={unitsCircuits}>Physical Units and Circuit Foundations for Neural Engineering</a> for an electrode as a circuit and the standing offset it must reject; <a href={emg}>EMG, Peripheral Nerve Recordings and Motor-Unit Signals</a> for motor units; <a href={prostheses}>Sensory Neuroprostheses: Hearing, Vision and Somatosensory Feedback</a> for devices at the sensing end; and <a href={recalibration}>Nonstationarity, Decoder Recalibration and Longitudinal Adaptation</a> with <a href={closedLoop}>Closed-Loop BCI Stability, Shared Control and Failure Recovery</a> for real decoders and how to keep them working.</Prose>
</section>
</div>,
};
