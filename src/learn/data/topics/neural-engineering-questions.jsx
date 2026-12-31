import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { Checkpoint, LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, rounded, ZoomFigure, ArmFigure, ChainFigure, CochleaFigure, CutFigure, DbsFigure, DecadeFigure, InsideOutsideFigure, LookupFigure, RefuseFigure, ScoreFigure, SkinStimFigure, SphereFigure, SweepFigure, WalkFigure } from '../../components/lesson-labs/neuroeng-reading-flow/NeuroFigures.jsx';
import { BlockFigure, CordFigure, IntervalFigure, JunctionFigure, MapFigure, MuscleFigure, NerveFigure, NeuronFigure, OweFigure, SpikeFigure, TravelFigure, TwoWaysFigure } from '../../components/lesson-labs/neuroeng-reading-flow/NeuroPrimer.jsx';
import { ClinicLab, DecadeLab } from '../../components/lesson-labs/neuroeng-reading-flow/NeuroLabs.jsx';
import { Table } from '../../components/lesson-labs/neuroeng-reading-flow/NeuroShared.jsx';
import { arms, diffs, kept, sweep, world } from '../neuroeng-results.js';
import { armTime, choices, constants, decades, driveTable, ladder, restToPeak } from '../neuroeng-scales.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuroeng/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
/* The one-line summary that closes every section. */
const Key = ({ children }) => <Prose><strong>Key idea.</strong> {children}</Prose>;
const anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), signalling = topic('neurons-synapses-neural-signaling'), unitsCircuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), logs = topic('algebra-functions-exponentials-logarithms'), intervals = topic('hypothesis-testing-confidence-intervals'), neighbours = topic('k-nearest-neighbors-knn'), recruitment = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier');

/* Every measured number is read from the data modules and rounded once, here. */
const S = arms.seen, U = arms.unseen;
const pm = r => `${acc(r.mean)} ± ${acc(r.half)}`;
const range = r => `${acc(r.lo)} to ${acc(r.hi)}`;
const signed = (v, digits = 3) => `${v < 0 ? '−' : '+'}${rounded(v, digits).replace(/^0\./, '.')}`;
const diff = (r, digits = 3) => `${signed(r.mean, digits)} ± ${rounded(r.half, digits).replace(/^0\./, '.')}`;
const points = v => Math.round(100 * v);
const percent = v => `${Math.round(100 * v)}%`;
const share = sweep.share, speed = sweep.speed, hand = share.find(r => r.setting === world.directShare);
const steadyCut = 1.4;
const lineWorlds = U.rival_line_400.worlds.map((v, i) => ({ v, cut: kept.lineCut[i] }));
const lineHigh = lineWorlds.filter(w => w.cut >= steadyCut), lineLow = lineWorlds.filter(w => w.cut < steadyCut);
const span = list => `${acc(Math.min(...list.map(w => w.v)))} to ${acc(Math.max(...list.map(w => w.v)))}`;
const cutZero = kept.cut.filter(c => c === 0).length;
const L = ladder();
const pC = (L.spikeCharge * 1e12).toFixed(3), openings = Math.round(L.openings);
const predicted = j => (world.baseLatency + world.stepLatency * (j - 1)).toFixed(1);
const whole = (v, scale) => Math.round(v * scale);
const mV = v => (v * 1e3).toFixed(2).replace('-', '−');
const yesNo = S.chart_answered_400;

const familiarRows = [
  ['tap the muscle, then stop (no model)', S.no_model], ['always the commonest answer (the floor)', S.most_common],
  ['look-up, yes/no, 400 records', S.chart_answered_400], ['look-up, yes/no, own neighbours, 400 records *', S.chart_answered_own_k_400],
  ['look-up, times, 100 records', S.chart_times_100], ['look-up, times, 400 records', S.chart_times_400], ['look-up, times, 1,600 records', S.chart_times_1600], ['look-up, times, 6,400 records', S.chart_times_6400],
  ['walk the chain, yes/no *', S.walk_whether], ['walk the chain, one learned cut', S.rival_cut], ['walk the chain, predicted times', S.rule_predicted],
  ['line fitted to the records, 400 records', S.rival_line_400],
].map(([name, r]) => [name, pm(r), range(r)]);
const unseenRows = [
  ['tap the muscle, the floor, and every look-up at 100, 400, 1,600 and 6,400 records', U.chart_times_400],
  ['walk the chain, yes/no *', U.walk_whether], ['walk the chain, one learned cut', U.rival_cut],
  ['line fitted to the records, 100 records', U.rival_line_100], ['line fitted to the records, 400 records', U.rival_line_400],
  ['walk the chain, predicted times', U.rule_predicted],
].map(([name, r]) => [name, r.mean === 0 ? '.000' : pm(r), r.mean === 0 ? '.000 in every world' : range(r)]);

/* Every term the page defines, in bold where it first appears, with the section that defines it.
 * check_claims.py reads this list and tests that no term is used before its definition. */
const glossary = [
  ['neural engineering', 'Start here', 'building things that set or read the nervous system, and knowing what they really do.'],
  ['shock', 'Start here', 'a brief pulse of electric current given at one place.'],
  ['stimulate', 'Start here', 'to give the nervous system a shock (or another input) on purpose.'],
  ['record', 'Start here', 'to pick up an electrical signal from the body with a sensor.'],
  ['reply', 'Start here', 'the muscle’s electrical answer to a shock, as the recording sensor picks it up.'],
  ['neuron', '1.1', 'a nerve cell: a cell built to carry signals.'],
  ['dendrites', '1.1', 'the branches of a neuron that receive its inputs.'],
  ['cell body', '1.1', 'the part of a neuron that holds its nucleus; inputs meet here.'],
  ['axon', '1.1', 'the one long output fibre of a neuron, which carries its signal away.'],
  ['spinal cord', '1.2', 'the soft column inside the backbone that joins the brain to the rest of the body.'],
  ['motor neuron', '1.2', 'a neuron whose cell body sits in the spinal cord and whose axon runs out to a muscle.'],
  ['membrane', '1.3', 'the thin film that wraps a cell and separates inside from outside.'],
  ['millivolt', '1.3', 'mV, a thousandth of a volt.'],
  ['spike', '1.3', 'a brief, all-or-nothing swing of the voltage across a neuron’s membrane, which travels along the axon.'],
  ['threshold', '1.3', 'the voltage at which a spike sets off.'],
  ['nerve', '1.4', 'a cable of many axons, in bundles, inside a sheath.'],
  ['junction', '1.5', 'the place where a motor neuron’s axon ends on a muscle fibre.'],
  ['muscle fibre', '1.5', 'one long cell of a muscle, which shortens when a spike reaches its junction.'],
  ['twitch', '1.6', 'one brief shortening of a muscle after one spike at its junctions.'],
  ['ion', '2', 'an atom that carries an electric charge.'],
  ['channel', '2', 'a protein pore through the membrane that lets ions cross when it is open.'],
  ['conduction speed', '2', 'how fast a spike travels along an axon, in m/s.'],
  ['decade', '3', 'a factor of ten.'],
  ['electrode', '3', 'a conductor placed in or near tissue to pass current into it or pick up voltage from it.'],
  ['block', '4', 'a place on the way that spikes cannot get past.'],
  ['link', '5', 'one of the five places a shock can be given: 1 muscle, 2 junction, 3 forearm, 4 upper arm, 5 root.'],
  ['chain', '5', 'the five links in order, from the root to the muscle.'],
  ['simulated clinic', '5', 'our program that makes up arms by fixed rules, so that every answer can be checked.'],
  ['predicted time', '5', 'when a reply from link j should arrive if every link up to j carries the signal.'],
  ['walk the chain', '5', 'shock the links from the muscle outwards and name the first one that fails.'],
  ['real reply', '6', 'a reply that travelled the chain; it arrives near its predicted time.'],
  ['faked reply', '6', 'a twitch caused by the shock reaching the muscle directly; it shows only that the muscle works.'],
  ['window', '6', 'the stretch of time around a predicted time inside which a reply counts as real.'],
  ['walk on yes/no', '6', 'the walk that counts any reply.'],
  ['walk on predicted times', '6', 'the walk that counts a reply only inside its window.'],
  ['share of faked replies', '6', 'how often a shock at the forearm, upper arm or root also twitches the muscle directly.'],
  ['records', '7', 'the chart of past arms, each with its replies and its known answer.'],
  ['look-up', '7', 'answer a new arm with the commonest answer among the most similar past arms in the records.'],
  ['model', '7', 'what we know about how the chain is built, used to work out an answer.'],
  ['tap the muscle', '8', 'one shock at the muscle and nothing more: the rival with no model.'],
  ['the floor', '8', 'always naming the answer that was commonest before: the score of not looking at the arm.'],
  ['one learned cut', '8', 'a walk that counts a reply only if it came later than a cut, one cut for all five links, chosen from past arms.'],
  ['fitted line', '8', 'a straight line from the number of links answering late to the blocked link, fitted to the records.'],
  ['world', '8.1', 'one complete run of the clinic: its own records, its own arms for choosing settings and its own test arms.'],
  ['score', '8.1', 'the share of test arms whose blocked link (or “nothing blocked”) is named correctly.'],
  ['half of a 95% t interval', '8.1', 'the ± after a mean: how far the mean over many more worlds would probably lie from it.'],
  ['paired difference', '8.1', 'two ways compared world by world, on the same arms, and the differences averaged.'],
  ['finals', '8.1', 'the 20 worlds opened once, after every way of answering and its settings were fixed.'],
  ['obligation', '9', 'one of four things an engineered answer owes before someone acts on it.'],
  ['cochlear implant', '10', 'a device that gives current to the hearing nerve through contacts inside the cochlea.'],
  ['motor unit', '10', 'one motor neuron and all the muscle fibres its axon drives.'],
  ['deep brain stimulation', '10', 'pulses of current given through a lead whose tip sits in a small nucleus deep in the brain.'],
];

export default {
  title: 'Neural Engineering: From Biological Questions to Engineered Systems',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neuro-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="None. This lesson opens the module and starts from the parts of the body. It counts in powers of ten; Algebra, Functions, Exponentials & Logarithms explains them.">One idea at a time: the parts a signal passes on its way to the hand, how an engineer finds out which part has failed, and when looking up similar past cases does as well as working the answer out.</LessonIntro>

<Prose opening="route">For a first pass, read every section in order and skip the parts marked “Deeper”. Each section ends with a question to check yourself and a one-line key idea.</Prose>

<H2>{"Start here"}</H2>

<Prose>Someone falls asleep on their own forearm during a film. They wake, reach for the mug on the table, and the hand will not close on the handle. By the time the kettle has boiled, it works again.</Prose>

<Prose>Why would the hand not close, and how could you find out from outside the arm? Answering that is a small piece of <strong>neural engineering</strong>: building things that set or read the nervous system, and knowing what they really do. An engineer’s way to ask is to give a <strong>shock</strong>, a brief pulse of current, at one place on the arm and time how long the hand’s muscle takes to answer.</Prose>

<Prose>One surprise is worth saying now. For kinds of arm seen before, looking up similar past arms in a chart works as well as working the answer out from how the arm is built. Tapping the muscle alone is no better than always guessing the commonest answer. Working it out earns its place on a kind of arm nobody has written down, and even there one plain fact about the arm (its parts lie in a row), given to a straight line drawn through the past cases, does most of the work. Section 8 shows each of these with numbers.</Prose>

<Prose><strong>Nothing on this page is a claim about treatment.</strong> The arms tested here come from a simulation of ours. Figures from papers are given with the conditions under which they were measured. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named where it is used and listed under Technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<Prose>What you will learn:</Prose>
<ul>
<li>the six parts a signal passes on its way to the hand, and what each one does;</li>
<li>how fast a signal travels along the arm, and why its size depends on where you measure it;</li>
<li>how an engineer finds a blocked place by giving shocks and timing the answers;</li>
<li>why <em>when</em> the muscle answers tells you more than <em>whether</em> it answers;</li>
<li>when a chart of past cases is enough, and when you need to know how the arm is built;</li>
<li>four things any engineered answer owes, read against three real devices.</li>
</ul>

<Prose>The whole lesson fits on one drawing. Look at the top row first, then the bottom row.</Prose>

<MapFigure />

<Prose>The top row is the body, left to right in the order a signal from the brain meets each part on its way to the hand. Section 1 gives each part its own short section. The bottom row is what an engineer does with that body. To <strong>stimulate</strong> is to give a shock on purpose, here by a fine wire on the arm. To <strong>record</strong> is to pick up an electrical signal with a sensor, here a pad on the skin over the muscle; what it picks up after a shock is the muscle’s <strong>reply</strong>. Then the engineer decides what the reply means and chooses the next shock. Sections 5 to 8 go round that loop, and sections 9 and 10 ask what such a loop owes the person who acts on it.</Prose>

<H2>{"1. The parts you need"}</H2>

<Prose>Six parts carry the signal that closes a hand. Each one below gets a name, a drawing and a few sentences on what it does. Nothing else comes in yet.</Prose>

<H3>{"1.1 A neuron"}</H3>

<NeuronFigure />

<Prose>A <strong>neuron</strong> is a cell built to carry signals. Its branching <strong>dendrites</strong> receive inputs from other cells. The inputs meet at the <strong>cell body</strong>, which holds the cell’s nucleus. The output leaves along the <strong>axon</strong>, one long fibre that ends in a few short branches, in the direction of the blue arrow.</Prose>

<H3>{"1.2 Where a motor neuron sits"}</H3>

<CordFigure />

<Prose>The neurons that move the hand have their cell bodies in the <strong>spinal cord</strong>, the soft column inside the backbone that joins the brain to the rest of the body. The drawing cuts the cord across: the cell body (light) sits in the front part of the butterfly-shaped grey core, and its axon leaves the front of the cord and runs on towards the arm. A neuron like this, with its cell body in the cord and its axon running out to a muscle, is a <strong>motor neuron</strong>. Its cell body is small: in cats, the studies gathered in one survey measured the cell bodies of spinal motor neurons at 25 to 90 µm across <Src id="caillet">Caillet and colleagues 2022, Appendix 1, table 3</Src>. Its axon reaches all the way down the arm.</Prose>

<H3>{"1.3 A spike: the signal"}</H3>

<SpikeFigure />

<Prose>Every cell is wrapped in a <strong>membrane</strong>, a thin film that separates its inside from its outside, and there is a small voltage across it, measured in <strong>millivolts</strong> (mV, thousandths of a volt). A neuron’s signal is a <strong>spike</strong>: a brief, all-or-nothing swing of that voltage. Follow the trace from the left. It sits at rest, creeps up to the <strong>threshold</strong>, then shoots to its peak and falls back. In cells of mouse cortex the swing from threshold to peak was about 78 mV <Src id="kuang">Kuang and colleagues 2022</Src>; the exact figures and their conditions come in the Deeper part of section 3.</Prose>

<H3>{"1.4 A nerve: many axons in one cable"}</H3>

<NerveFigure />

<Prose>A <strong>nerve</strong> is a cable of many axons. Inside its outer sheath the axons run in bundles, which show as round groups on the cut end. Each axon in it belongs to one neuron and carries that neuron’s spikes on its own. A nerve of the arm also carries axons running the other way, from the skin to the cord; this lesson follows only the ones going out to the muscles.</Prose>

<H3>{"1.5 The junction: where nerve meets muscle"}</H3>

<JunctionFigure />

<Prose>A muscle is made of long cells, each one a <strong>muscle fibre</strong>. At its far end a motor neuron’s axon loses its sheath and branches over one fibre; each branch ends in a small swelling pressed into it. That meeting place is the <strong>junction</strong>. The axon and the fibre do not touch: a spike arriving at the swellings makes them release a chemical, and the chemical makes the fibre fire. <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> takes this step apart.</Prose>

<H3>{"1.6 A muscle: what moves"}</H3>

<MuscleFigure />

<Prose>A muscle is a bundle of muscle fibres running from tendon to tendon; one is enlarged below the muscle. When a spike reaches a fibre’s junction, the fibre shortens for a moment and pulls on the tendons. One brief shortening like that is a <strong>twitch</strong>. A hand closes when many fibres in the forearm twitch again and again.</Prose>

<Checkpoint prompt="A signal sets off in the cell body of a motor neuron in the spinal cord and ends in a twitch of a forearm muscle. Name, in order, the parts it passes.">The cell body, then the axon (which leaves the cord and runs in a nerve down the arm), then the junction, then the muscle fibre, which twitches. The dendrites are not on the way: they bring inputs to the cell body.</Checkpoint>

<Key>A spike leaves a motor neuron’s cell body in the spinal cord, runs along its axon inside a nerve, crosses the junction, and makes a muscle fibre twitch.</Key>

<H2>{"2. How does a spike travel, and how fast?"}</H2>

<Prose>The parts are in place. Now follow one spike from the cord to the hand. The drawing zooms in three times; each panel enlarges the ringed part of the one above it.</Prose>

<ZoomFigure />

<Prose>Start at the top. The arm reaches {choices.armLength.value} m from shoulder to hand [choice]. The ringed dot in the spinal cord, drawn cut down the middle at the left, is one motor neuron’s cell body; its axon runs out through a root and down the arm in the nerve to a muscle of the forearm. The middle panel enlarges that one cell: its cell body, its dendrites and the axon leaving towards the muscle. Its label gives {whole(choices.diameter.value, 1e6)} µm, a round size this page uses for arithmetic later; a real motor neuron is larger, as section 1.2 said. The bottom panel enlarges a patch of the cell body’s membrane.</Prose>

<Prose>That patch shows what a spike is made of. An <strong>ion</strong> is an atom that carries an electric charge. A <strong>channel</strong> is a protein pore through the membrane, about 1 nm wide [choice], that lets ions cross when it opens; one ion is drawn passing from outside to inside. A spike is many such crossings at one stretch of membrane, and the crossings at one stretch set off the next stretch, so the spike runs along the axon like a flame along a fuse. Why it works that way is taken up by the lessons listed at the end.</Prose>

<TravelFigure />

<Prose>How fast a spike runs along an axon is its <strong>conduction speed</strong>, in metres per second. One laboratory counts a motor nerve of the arm as normal above {constants.conductionFloor.value} m/s <Src id="cetiner">Çetiner Şeker and Bayrak 2026</Src>. The drawing puts the spike on the axon at three moments at that speed: at the start, halfway, and at the muscle.</Prose>

<Prose><strong>Worked example</strong> [ours]. Time is distance divided by speed. From shoulder to hand at {constants.conductionFloor.value} m/s takes {choices.armLength.value} m ÷ {constants.conductionFloor.value} m/s = {(armTime * 1e3).toFixed(1)} ms. In one millisecond the spike covers {(constants.conductionFloor.value * 1e-3 * 100).toFixed(1)} cm. So a few centimetres of arm cost a few tenths of a millisecond, and a clock that reads tenths of a millisecond can tell one stretch of the arm from the next. Section 5 uses exactly that.</Prose>

<Checkpoint prompt="If the same axon conducted at twice the speed, how long would a spike take from shoulder to hand?">Half as long: {choices.armLength.value} m ÷ {2 * constants.conductionFloor.value} m/s = {(armTime * 1e3 / 2).toFixed(1)} ms.</Checkpoint>

<Key>A spike is ions crossing the membrane, stretch after stretch, so it travels: at {constants.conductionFloor.value} m/s it needs about {(armTime * 1e3).toFixed(0)} ms from shoulder to hand.</Key>

<H2>{"3. How big is a spike, and where do you measure it?"}</H2>

<Prose>Go back to the zoom drawing of section 2: its three panels span very different sizes. The arm is {(choices.armLength.value / choices.diameter.value).toLocaleString('en-US')} cell bodies long, and a cell body is {(choices.diameter.value / choices.pore.value).toLocaleString('en-US')} pores across [ours]. Sizes this far apart are easier to compare in <strong>decades</strong>, factors of ten: 40,000 is a little over four decades, because 10 × 10 × 10 × 10 = 10,000. <a href={logs}>Algebra, Functions, Exponentials &amp; Logarithms</a> explains counting in decades.</Prose>

<Prose>The size of a spike depends on where it is measured. To measure a voltage in tissue, you place an <strong>electrode</strong>, a conductor put in or near tissue to pass current into it or pick up voltage from it. The drawing places two at one cell.</Prose>

<InsideOutsideFigure />

<Prose>One electrode, a glass pipette, has its tip inside the cell body; one, a fine wire, stands just outside it. Each trace carries its own scale bar: drawn to one scale, the outside trace would be a flat line. Inside the cell a spike swings by about {whole(choices.swing.value, 1e3)} mV, the measured 78 mV of section 1.3 rounded [choice]. Outside cells, on probes left in mouse cortex, a spike measured {whole(constants.outsideSpike.value, 1e6)} ± {whole(constants.outsideSpike.spread, 1e6)} µV from peak to peak (a middle value and its typical spread), over {constants.outsideSpike.units} units in two mice (a unit is the spikes of one cell, picked out of a recording) <Src id="okun">Okun and colleagues 2016</Src>.</Prose>

<Prose><strong>Worked example</strong> [ours]. {whole(choices.swing.value, 1e3)} mV is {(choices.swing.value / constants.outsideSpike.value).toFixed(0)} times {whole(constants.outsideSpike.value, 1e6)} µV, and a factor of {(choices.swing.value / constants.outsideSpike.value).toFixed(0)} is {decades.whereYouStand.toFixed(2)} decades. Those are the same event, {decades.whereYouStand.toFixed(2)} decades apart. <strong>The same event has a different size depending on where you stand, so say where you measured.</strong> <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> explains why.</Prose>

<Checkpoint prompt="Someone reports that a spike “is 100 µV”. What must they add before you can compare it with the 80 mV of this section?">Where the electrode stood. About 100 µV is a size seen from outside the cell; 80 mV is the swing inside it. Without the place, the two numbers cannot be compared.</Checkpoint>

<Key>The arm, a cell and a pore are many decades apart, and one spike is about {decades.whereYouStand.toFixed(1)} decades larger inside the cell than outside it: a size means nothing without the place it was measured.</Key>

<H3>{"Deeper: the decade chart and the charge of one spike"}</H3>

<Prose>The chart below gives five quantities a bar each, from one ion crossing a membrane to a hand that moves; each bar runs over a different number of decades, and the distance bar runs between the two ends of the zoom drawing, the pore and the arm.</Prose>

<DecadeFigure />

<Prose>First the numbers from papers, each with its conditions. One ion with a single charge carries {constants.charge.value.toExponential(3).replace('e-19', ' × 10⁻¹⁹')} C, exact by the definition of the unit <Src id="nist">NIST CODATA</Src>. One open sodium channel conducts 20 pS and stays open about 1.0 ms; that was measured at 20 °C in a <strong>heart cell</strong>, not in a neuron, so here it stands for a size only <Src id="kunze">Kunze and colleagues 1985</Src>. Membrane holds {(constants.specificCapacitance.value * 1e6).toFixed(1)} µF of capacitance per cm², measured in three kinds of neuron <Src id="gentet">Gentet, Stuart and Clements 2000</Src>. A spike measured inside a cell is {mV(constants.insideSpike.value)} ± {mV(constants.insideSpike.half)} mV from threshold to peak in {constants.insideSpike.cells} regular-spiking cells of layer 5 of the cortex of wild-type mice at 22 to 24 °C, and {mV(constants.insideSpikeBursting.value)} ± {mV(constants.insideSpikeBursting.half)} mV in {constants.insideSpikeBursting.cells} bursting cells of the same layer <Src id="kuang">Kuang and colleagues 2022</Src>. The spike measured outside cells is the {whole(constants.outsideSpike.value, 1e6)} µV given above. And from a signal to the first electrical activity of a finger muscle took {whole(constants.reaction.value, 1e3)} ± {whole(constants.reaction.spread, 1e3)} ms in {constants.reaction.adults} adults <Src id="kennefick">Kennefick and colleagues 2014</Src>. That last figure belongs to a <em>simple</em> reaction: one known signal, one known reply, and a warning a fixed 1,500 ms before the signal (a fixed foreperiod).</Prose>

<Prose>Then five numbers we chose [choice]: a driving force of {whole(choices.drive.value, 1e3)} mV across one open channel; a cell body taken as a bare sphere {whole(choices.diameter.value, 1e6)} µm across; a spike that swings the membrane by {whole(choices.swing.value, 1e3)} mV; {choices.armLength.value} m from shoulder to hand; and about 1 nm for a pore. The 80 mV is the first measured spike above, to one digit. The 20 µm sphere is a round size for the arithmetic, not a motor neuron’s, which section 1.2 found larger, so the ratios below are ours on the chosen size.</Prose>

<SphereFigure />

<Prose>The rest is arithmetic [ours]; the drawing above holds the sphere and channel parts of it. One open channel passes {(L.current * 1e12).toFixed(2)} pA, so one opening moves {(L.perOpening * 1e15).toFixed(2)} fC, about {Math.round(L.ionsPerOpening).toLocaleString('en-US')} ions. The sphere has {(L.capacitance * 1e12).toFixed(1)} pF of capacitance, so swinging it by {whole(choices.swing.value, 1e3)} mV takes <strong>{pC} pC</strong>, about {(L.ionsPerSpike / 1e6).toFixed(2)} million ions. From shoulder to hand at {constants.conductionFloor.value} m/s takes {(armTime * 1e3).toFixed(1)} ms, as section 2 worked out.</Prose>

<DecadeLab />

<Prose><strong>The charge is a floor.</strong> This sphere and this swing need at least {pC} pC. A real cell has more membrane than a bare sphere, and during a spike inward and outward currents overlap, so more charge crosses than the capacitance alone demands. How much more has been measured, in neurons taken from mice 14 to 20 days old and recorded at 37 °C: the sodium that entered during one spike was 1.24 ± 0.29 times the least that the cell’s own capacitance and swing demand in pyramidal cells of the cortex (mean ± SD, 8 cells), and about twice it in two kinds of fast-firing cell, 2.00 ± 0.61 in Purkinje cells of the cerebellum (7 cells) and 1.98 ± 0.55 in interneurons of the cortex (5 cells) <Src id="carter">Carter and Bean 2009</Src>. Every one of those ratios is above 1, which is what calling the capacitive charge a floor needs. The measured cells were not our sphere, so we do not multiply its {pC} pC by them. <a href={membrane}>Membrane Biophysics</a> shows the same overlap of currents at rest, and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> takes up the spike.</Prose>

<Prose>The count of channel openings is <strong>not</strong> a floor. It is the charge divided by what one opening carries, and that depends on the driving force we assumed:</Prose>

<Table caption={`Openings that would carry ${pC} pC, at four assumed driving forces [ours]`} headings={['driving force assumed', 'charge of one opening', 'openings']} rows={driveTable.map(d => [d.mV === whole(choices.drive.value, 1e3) ? `${d.mV} mV (this page’s choice)` : `${d.mV} mV`, `${d.femtocoulombs.toFixed(2)} fC`, Math.round(d.openings).toLocaleString('en-US')])} />

<Prose>So the sentence to keep is: at least {pC} pC, which is roughly a thousand openings at the drive chosen here. The word floor belongs to the charge and never to the count of {openings}. Note also where the charge bar ends: at one spike. Nothing here adds up the charge of a movement.</Prose>

<H3>{"Deeper: what the voltage bar cannot say"}</H3>

<Prose>The greyed bar at the bottom of the chart runs from {whole(choices.drive.value, 1e3)} mV to {whole(choices.swing.value, 1e3)} mV, {decades.membraneVoltage.toFixed(2)} decades. Both ends are choices of this page, and both are voltages across the same membrane. An earlier draft read that bar as “voltage barely moves along the arm”. It compared one of our choices with another and found nothing.</Prose>

<Prose>The bar above it has two measured ends. With the 80 mV of the chart it is {decades.whereYouStand.toFixed(2)} decades; with the table’s {mV(constants.insideSpike.value)} mV it is {decades.whereYouStandExact.toFixed(2)}. Even “inside the cell” needs its convention. Those cells rest at {mV(constants.resting.value)} mV and fire at {mV(constants.threshold.value)} mV <Src id="kuang">Kuang and colleagues 2022</Src>, so from rest to peak the same spike is {(restToPeak * 1e3).toFixed(1)} mV [ours], not {mV(constants.insideSpike.value)}.</Prose>

<H2>{"4. What does “blocked” mean?"}</H2>

<Prose>Back to the arm that fell asleep. Its parts were all there; something stopped the spikes on their way.</Prose>

<BlockFigure />

<Prose>Follow the drawing from the left. Spikes arrive along the nerve as far as the place where the weight presses, and no further. A place on the way that spikes cannot get past is a <strong>block</strong>. Pressure on a nerve can do this for a while, which is one plain reading of the sleeping arm. Look at the right half: nothing there is broken. The rest of the axon, the junction and the muscle would all answer a signal that reached them; they simply get none, so the hand stays open.</Prose>

<Prose><strong>Worked example.</strong> The sleeper lay on the upper arm. Spikes from the cord reach the upper arm and stop there. The forearm’s stretch of nerve, the junction and the muscle all work, and yet the hand will not close. The muscle is fine, and the fault is far from it.</Prose>

<Checkpoint prompt="A block sits in the upper arm. You press on the forearm muscle and it tightens. What does that tell you about the block?">Nothing. It shows that the muscle works, which was never in doubt: the block is further up, and pressing on the muscle never asks a spike to pass it.</Checkpoint>

<Key>A block stops spikes at one place; everything beyond it still works, so testing only the far end cannot find it.</Key>

<H2>{"5. How does an engineer ask the nerve a question?"}</H2>

<Prose>If a block can sit anywhere along the arm, the question is where. The engineer’s answer is to give shocks at chosen places and time the muscle’s reply after each.</Prose>

<ArmFigure />

<Prose>Along the arm the engineer picks five places to give a shock, the <strong>links</strong>, numbered <M>{"j"}</M> from the hand outwards: 1 the muscle, 2 the junction, 3 the nerve in the forearm, 4 the nerve in the upper arm, 5 the root where the nerve leaves the spine. In order, they form <strong>the chain</strong>. Follow the drawing from the spinal cord outwards: the nerve leaves at the root, link 5, runs through the upper arm and the forearm, and ends on the muscle at the junction, shown enlarged below it. The shock here is at link 3, and a pad over the muscle picks up the reply. The blue arrow is the way the signal goes, along the nerve through links 2 and 1. (The dashed arc is a second way, the subject of section 6.) The shock tests only the links between it and the muscle: the block marked at link 4 lies behind it.</Prose>

<Prose>To try answers on many arms whose block we know, we built a <strong>simulated clinic</strong>: a small program of ours that makes up arms by fixed rules. Its full rules come in section 8.1. One of them says how long a signal takes. A signal that starts at link <M>{"j"}</M> has to pass every link between there and the muscle, so in the clinic it arrives after</Prose>

<Equation>{`t_j = ${world.baseLatency.toFixed(1)} + ${world.stepLatency}\\,(j - 1)\\ \\text{ms}`}</Equation>

<Prose>so {predicted(1)} ms from the muscle itself, {predicted(2)} ms from the junction, {predicted(3)} ms from the forearm, {predicted(4)} ms from the upper arm and {predicted(5)} ms from the root [choice]. These are the <strong>predicted times</strong>: when a reply from link <M>{"j"}</M> should arrive if every link up to <M>{"j"}</M> carries the signal. Each link adds {world.stepLatency} ms, the time a spike takes over that stretch, as in section 2.</Prose>

<Prose><strong>Worked example.</strong> A shock at the forearm, <M>{"j = 3"}</M>: {world.baseLatency.toFixed(1)} + {world.stepLatency} × 2 = {predicted(3)} ms. Now the search. Shock link 1, then link 2, and so on outwards. As long as a reply comes, every link up to the shocked one carried the signal. The first shock with no reply names its link as the blocked one. To <strong>walk the chain</strong> is to do exactly that: go out from the muscle and name the first link that fails. For the sleeper, blocked in the upper arm, links 1 to 3 reply and link 4 is silent, so the walk names link 4.</Prose>

<Checkpoint prompt="The block is at the junction, link 2. Which shocks give a reply, and what does the walk name?">Only the shock at the muscle, link 1, gives a reply; from link 2 outwards every signal has to cross the junction, so every one is stopped. The walk names link 2.</Checkpoint>

<Key>A shock at link j asks one question: do links j, j − 1, …, 1 all carry? Walking out from the muscle finds the first link that does not.</Key>

<H2>{"6. Why does the time of a reply matter?"}</H2>

<Prose>The walk of section 5 counts any reply as a yes. That is where it can be fooled. Look at the dashed arc in the arm drawing again: a shock meant for the nerve in the forearm also spreads through the tissue to the muscle beneath it.</Prose>

<ChainFigure />

<Prose>The drawing shows one shock at the forearm and what arrives at the muscle, on a clock. The filled circle at {predicted(3)} ms is a <strong>real reply</strong>: it travelled the chain and arrives near its predicted time, so it shows that every link up to <M>{"j"}</M> carried the signal. The open circle at about {world.directLatency} ms is a <strong>faked reply</strong>: the shock reached the muscle directly and made it twitch, whatever the nerve did. It shows that the muscle works and nothing else. Both can arrive after one shock, and nothing in the record says which is which, except the time. The shaded band is the <strong>window</strong>, {world.window} ms either side of the predicted time, inside which a reply counts as real.</Prose>

<Prose>That gives two walks. The <strong>walk on yes/no</strong> counts any reply. The <strong>walk on predicted times</strong> counts a reply only inside its window. The next drawing reads one arm with both.</Prose>

<WalkFigure />

<Prose>The arm has its block at the root. Each row is one shock. Shocks at links 1 to 4 give a reply inside their windows. The shock at the root gives only the faked reply, far too early, and its window stays empty: the walk on predicted times stops there and names the root, while the walk on yes/no counts the early twitch as a reply and names nothing.</Prose>

<Prose>How often does a shock fake a reply? In the clinic a shock at the forearm, the upper arm or the root also twitches the muscle directly with probability {world.directShare}, the <strong>share of faked replies</strong>. <strong>That {world.directShare} was picked by hand</strong>, and section 8 shows what happens at other values. The lab below draws one arm at a time with the clinic’s rules, random error included.</Prose>

<ClinicLab />

<Prose>Put the block at the root and step through a few arms with the arm number. Whenever the shock at the root also twitches the muscle, a faked reply answers for a link that carried nothing, and the plain question says that nothing is blocked. Set the share to 0 and the two walks agree. In the clinic a blocked link passes at most {percent(world.blockPasses)} of what arrives; the lab uses {(world.blockPasses * 50).toFixed(1)}%, the middle of that range. A block that passes close to {percent(world.blockPasses)} can still let a reply through that is large enough to be seen, which is one reason why no way of answering in section 8 is right every time.</Prose>

<Checkpoint prompt="A shock at the upper arm gives one reply, at 0.8 ms. Did the upper arm carry the signal? What do the two walks make of it?">No: its predicted time is {predicted(4)} ms, and 0.8 ms is the time of a faked reply. The walk on predicted times counts the upper arm as failed; the walk on yes/no counts it as passed and walks on.</Checkpoint>

<Key>A reply can be faked, but not at the right time. Knowing how it is faked tells you what to record: <em>when</em> the muscle answered, not only <em>whether</em>.</Key>

<H2>{"7. Two ways to answer: look it up, or work it out"}</H2>

<Prose>A walk uses what we know about the arm. There is another way, which knows nothing about the arm and uses past cases instead.</Prose>

<Prose>The clinic keeps a chart of past arms, the <strong>records</strong>: {world.records} arms, each with the replies to its five shocks and its known answer. <strong>Look-up</strong> answers a new arm by finding the past arms most like it, its <a href={neighbours}>nearest neighbours</a>, and giving their commonest answer. It can read either five yes/no values (did the muscle answer each shock?) or the times (for each shock: how many replies, the first time and the last time). A <strong>model</strong> is what we know about how the chain is built: the links lie in order, and each one adds {world.stepLatency} ms. The walk on predicted times uses that model.</Prose>

<TwoWaysFigure />

<Prose><strong>Worked example.</strong> Read the drawing from the top. The new arm’s replies came at {predicted(1)}, {predicted(2)}, {predicted(3)} and {predicted(4)} ms, and the root’s at {world.directLatency} ms. Look-up compares those five times with each record: record 2 has the same times and is known to be blocked at the root, so look-up answers the root. The walk compares each time with its window instead: links 1 to 4 are on time, the root’s window is empty, so the walk answers the root too. Same answer, from two different kinds of knowledge.</Prose>

<Checkpoint prompt="The records hold blocks at four of the five links, but none in the upper arm. Can look-up ever answer “upper arm”?">No. Look-up can only hand back an answer written in its records, however many records there are. Section 8.3 shows what that costs.</Checkpoint>

<Key>Look-up copies the answer of the most similar past cases; a model works the answer out from how the chain is built.</Key>

<H2>{"8. Where does each way win?"}</H2>

<Prose>Before any number, here is the result in plain words. On kinds of arm the records hold, look-up on the times does as well as the walk on predicted times: the model is not needed there. Tapping the muscle alone does no better than always naming the commonest answer. Asking <em>when</em> instead of <em>whether</em> helps look-up and the walk alike. At a place no record holds, look-up can never be right; a straight line fitted to the records, told only that the links lie in order, gets most of the way; the walk does best and is the steadiest.</Prose>

<Prose>Three more ways of answering stand beside look-up and the walk, so that nothing simpler is overlooked:</Prose>
<ul>
<li><strong>Tap the muscle</strong>, then stop. One shock at link 1. If the muscle is silent, name the muscle; otherwise there is no answer, which counts as wrong. This is the rival with no model.</li>
<li>Always the commonest answer. Name whichever kind was commonest among the {world.validation} arms set aside for choosing settings (section 8.1). This is <strong>the floor</strong>: what you get without looking at the arm.</li>
<li>A walk with <strong>one learned cut</strong>. A link carried the signal if a reply came later than a cut, one cut for all five links, chosen on those {world.validation} arms from {world.cutList.join(', ')} ms. With the cut at 0 it is the walk on yes/no.</li>
<li>A <strong>fitted line</strong>. Count the links whose last reply came later than a cut, and fit a straight line from that count to the number of the blocked link, with “nothing blocked” written as 6. The line is told one thing about the arm: the links lie in order.</li>
</ul>

<H3>{"8.1 Reading the results"}</H3>

<Prose>The numbers below come from the simulated clinic, so first its full rules, all [choice]. A reply is seen if its size, after random variation (log-normal, {world.amplitudeNoise} on the log scale), is at least {world.threshold} of the size of an unblocked reply. Every time carries {world.latencyNoise} ms of random error. At most one link is blocked, and it passes at most {percent(world.blockPasses)} of what arrives. The share of faked replies is {world.directShare}. The records hold {world.records} past arms of five kinds in equal shares: nothing blocked, or a block at the muscle, the junction, the forearm or the root. They hold no arm with a block in the upper arm; section 8.3 uses that gap.</Prose>

<Prose>One complete run of the clinic is a <strong>world</strong>. Each world draws its own {world.records} records, {world.validation} further arms for choosing settings (such as the number of neighbours, chosen from {world.neighbourList.join(', ')}), and {world.tests} test arms of the five familiar kinds. A way of answering gets a <strong>score</strong>: the share of test arms whose blocked link is named correctly, with “nothing blocked” counted as a kind of its own. Every way meets the same test arms. The final run, the <strong>finals</strong> for short, opened {world.worlds} worlds once, after the ways of answering, their settings and three rules for judging the outcome had been written down. The walk’s window of {world.window} ms was fixed after the pilot rounds and not tuned on these worlds.</Prose>

<IntervalFigure />

<Prose>A score is printed as its mean over the {world.worlds} worlds, then ±, then a second number. The drawing reads one. Each dot is one world’s score; they spread from {range(yesNo)}. The diamond is their mean, {acc(yesNo.mean)}. The stroke either side shows ± {acc(yesNo.half)}: <strong>half of a 95% t interval</strong>, the range within which the mean over many more worlds would probably lie. Here and below, ± is half of a <a href={intervals}>95% t interval</a> over {world.worlds} simulated worlds. When two ways are compared, the page compares them world by world on the same arms and averages the differences: that is a <strong>paired difference</strong>, and if its whole interval lies on one side of zero, the order of the two is settled. A row marked * was scored after the finals had been read, on the same arms.</Prose>

<Prose><strong>Worked example.</strong> Look-up on yes/no scores {pm(yesNo)}. It names the right link in about {Math.round(100 * yesNo.mean)} of every 100 familiar arms, and the mean over many worlds would probably lie between {acc(yesNo.mean - yesNo.half)} and {acc(yesNo.mean + yesNo.half)}.</Prose>

<Checkpoint prompt="Way A scores .950 ± .010 and way B .955 ± .010, and their paired difference is +.005 ± .008. Is B settled as the better way?">No. The paired interval runs from −.003 to +.013 and reaches below zero, so the order of the two is not settled.</Checkpoint>

<H3>{"8.2 Arms of kinds the records hold"}</H3>

<ScoreFigure kind="seen" />

<Table caption={`Familiar kinds of arm: share located, ${world.worlds} worlds (seeds ${world.seedFirst} to ${world.seedLast}), ${world.tests} test arms each [ours]`} headings={['way of answering', 'mean ± 95% t half-width', 'lowest to highest world']} rows={familiarRows} />

<Prose>The two rows marked * were not in the final run. We scored them afterwards on the same arms, for the reasons given in the Deeper part below. Every other row was fixed before the {world.worlds} worlds were opened.</Prose>

<Prose>Three things stand out. Look-up on times is at the top, level with the walk on predicted times and very slightly ahead of it, and {world.records / 4} records serve it as well as 6,400. The two ways that know nothing, tapping and the floor, sit near .2. Everything that asks only yes or no sits between .85 and .91, whoever does the answering, and so does the walk with one learned cut. The fitted line is the lowest of the ways that look at the whole arm.</Prose>

<Prose>In numbers, the main comparisons are these. On cases of the kinds already in the chart, looking the arm up is enough. In our simulated clinic, look-up on the times of the replies names the blocked place in <strong>{pm(S.chart_times_400)}</strong> of cases. The best rule we built, the walk on predicted times, which uses a model of how long a signal takes along the arm, reaches <strong>{pm(S.rule_predicted)}</strong>. World by world the difference is <strong>{diff(diffs.walkMinusChart)}</strong>: the model is very slightly <em>behind</em> the chart, and the whole interval lies below zero. Tapping the muscle scores <strong>{acc(S.no_model.mean)}</strong>. That is below the <strong>{acc(S.most_common.mean)}</strong> of always naming the commonest answer, so the answer with no model is, in the mean, worse than a guess. (The paired difference is {diff(diffs.tapMinusFloor)}, an interval that reaches zero, so the safe reading is: no better than a guess.)</Prose>

<Prose>Asking <em>when</em> instead of <em>whether</em> is worth about {points(diffs.chartWhenMinusWhether.mean)} points to the chart, or {points(diffs.chartWhenMinusWhetherOwn.mean)} once the yes/no chart gets its own search of neighbours, and about {points(diffs.walkWhenMinusWhether.mean)} to the rule; those last two figures were scored after the final run. <strong>Knowing how a reply can be faked tells you what to measure, and after that both the chart and the rule do well.</strong> This is a statement about measurement. It holds for the model and for its plain rival alike. And its size is set by the share of faked replies, which we picked: at a share of 0 asking when is worth nothing to the chart, and at a share of 1 look-up on yes/no falls to {acc(share[share.length - 1].chart_answered_seen.mean)} (the second Deeper part below).</Prose>

<H3>{"Deeper: two answerers, two questions"}</H3>

<Table caption={`Share of familiar arms located, ${world.records} records, ${world.worlds} worlds [ours]`} headings={['who answers', 'asked of each shock: did the muscle answer?', 'asked of each shock: when did it answer?', 'gain from asking when, paired by world']} rows={[
  ['look-up in the chart', pm(S.chart_answered_400), pm(S.chart_times_400), diff(diffs.chartWhenMinusWhether)],
  ['a rule that walks the chain', `${pm(S.walk_whether)} *`, pm(S.rule_predicted), `${diff(diffs.walkWhenMinusWhether)} *`],
]} />

<Prose>Read the table down its columns. The step from a poor answer to a good one does not come from changing who answers. It comes from changing what is asked of each shock.</Prose>

<Prose>Two cells need a note. In the final run the yes/no chart borrowed the number of neighbours that had been chosen for the chart on times. After reading the finals we gave it a search of its own on the same arms: {pm(S.chart_answered_own_k_400)}. With that, the gain from asking when is {diff(diffs.chartWhenMinusWhetherOwn)}, about {points(diffs.chartWhenMinusWhetherOwn.mean)} points and not {points(diffs.chartWhenMinusWhether.mean)}. The walk on yes/no was also scored after the finals; it has no setting to choose. Of the three rules written down before the finals, the third (asking when beats asking whether, with intervals apart) was judged on the chart alone.</Prose>

<H3>{"Deeper: how much of this is our hand-picked setting"}</H3>

<Prose>All of it. The size of the gain is set by the share of faked replies, and we picked {world.directShare}. So here is the whole range, on five other worlds (seeds {world.sweepSeeds[0]} to {world.sweepSeeds[4]}; ± is now a 95% t interval over five).</Prose>

<SweepFigure kind="share" />

<Table caption="Share of familiar arms located as more shocks also twitch the muscle directly, five worlds [ours]" headings={['share of shocks that also twitch the muscle', 'look-up, yes/no', 'look-up, times', 'walk, predicted times', 'walk, one learned cut']} rows={share.map(r => [r.setting === world.directShare ? `${r.setting.toFixed(2)} (picked by hand)` : r.setting.toFixed(2), pm(r.chart_answered_seen), pm(r.chart_times_seen), pm(r.rule_predicted_seen), pm(r.rule_cut_seen)])} />

<Prose>At a share of 0 no reply can be faked, look-up on yes/no scores {acc(share[0].chart_answered_seen.mean)}, and the four ways lie within half a point of one another. At a share of 1 it scores {acc(share[share.length - 1].chart_answered_seen.mean)}. The two ways that use the clock properly stay near .99 across the whole range. So the claim of this section is not “the clock is worth 12 points”. It is: the clock is worth as much as there are replies that can be faked, and that share has to be stated beside the number.</Prose>

<H3>{"8.3 A place the records do not hold"}</H3>

<Prose>Now put the block in the upper arm, link 4. The records hold no such arm. Every way of answering meets the same {world.tests} such arms in each world.</Prose>

<ScoreFigure kind="unseen" />

<Table caption={`A block in the upper arm, which no record holds: share located, ${world.worlds} worlds [ours]`} headings={['way of answering', 'mean ± 95% t half-width', 'lowest to highest world']} rows={unseenRows} />

<Prose>Every <strong>look-up</strong> scores <strong>.000</strong>, with 100 records and with 6,400, on yes/no and on times. A look-up can only return an answer that is written in its records, and “upper arm” is not. More records of the old kinds do not change that.</Prose>

<Prose>That .000 is true of look-up only. Take the <strong>line fitted to the same records</strong>. It has never seen a block in the upper arm either, but it was told that the links lie in order, so three links answering late and two not means the fourth. It reaches <strong>{pm(U.rival_line_400)}</strong>. The walk on predicted times reaches <strong>{pm(U.rule_predicted)}</strong>.</Prose>

<LookupFigure />

<Prose>The drawing puts the two side by side. The records hold five kinds, and look-up can only hand one of them back. The fitted line reads the number of links answering late and knows only that the links come in order, so a new arm with three links late lands at the fourth.</Prose>

<Prose>So what reaches a case nobody has recorded is <strong>one assumption about structure, not a model</strong> as such. A line fitted to records carries that assumption most of the way. If you hear that everything built on past cases fails on a new kind of case, the careful statement is: look-up fails; a fitted rule that is told something true about structure need not.</Prose>

<Prose>What the model adds is narrow and exact: <strong>steadiness across both kinds of case</strong>. The walk on predicted times scores {acc(S.rule_predicted.mean)} on familiar arms and {acc(U.rule_predicted.mean)} at the new place, and its worlds stay within {range(U.rule_predicted)} there. The line scores {acc(S.rival_line_400.mean)} on familiar arms, {points(diffs.walkMinusLineSeen.mean)} points below the model. At the new place its worlds run from {acc(U.rival_line_400.lo)} to {acc(U.rival_line_400.hi)}, and the paired difference to the model is {diff(diffs.walkMinusLineUnseen)}.</Prose>

<Checkpoint prompt="Doubling the records from 400 to 800 arms of the same five kinds: what happens to look-up’s score at the upper arm?">Nothing: it stays at .000. The new records are of the old kinds, and look-up can still only answer with a kind it holds.</Checkpoint>

<Key>On familiar cases a chart of past cases is enough; on a kind nobody recorded, look-up fails, one true fact about structure (the links lie in order) does most of the work, and the model adds steadiness.</Key>

<H3>{"Deeper: where the line is unsteady, and one cut for all links"}</H3>

<Prose>Looking at the worlds one by one afterwards shows where the line’s unsteadiness sits. In the {lineHigh.length} worlds where its search kept a cut of 1.4 or 1.6 ms, the line scores {span(lineHigh)} at the new place. In the other {lineLow.length}, where it kept 1.2 ms or less, it scores {span(lineLow)}. We saw this after the finals; it is an observation, not a test.</Prose>

<Prose>One more caution about the two plain rivals that use a cut. Each has one cut for all five links. In this clinic the muscle’s own real reply comes at {predicted(1)} ms and a faked reply at {world.directLatency} ms, with {world.latencyNoise} ms of error on each, so one cut cannot keep the first and drop the second. That may be why the walk with a learned cut ({acc(S.rival_cut.mean)}) is no better than the walk on yes/no ({acc(S.walk_whether.mean)}), and in {cutZero} of {world.worlds} worlds its search kept a cut of 0, which <em>is</em> the yes/no rule. We did not test that explanation, and we did not give either rival a cut for each link. An independent check, which wrote these two rivals separately on another generator, reported .991 and .988 for the cut and .973 and .978 for the line, on familiar arms and at the new place. So read “steadiness” as a statement about the forms we ran.</Prose>

<CutFigure />

<Prose>In the drawing the shaded parts are the faked replies the cut keeps and the real ones it drops; moving the cut only trades one for the other.</Prose>

<H3>{"Deeper: a chart that may refuse"}</H3>

<Prose>A chart could at least say “I have nothing like this”. Ours refuses when the nearest record is further away than 95% of the records are from their own nearest neighbour. That rule was fixed before the finals, and it needs no example of a new kind of arm.</Prose>

<RefuseFigure />

<Prose>In the drawing the familiar arm has a record inside its ring and is answered; the new kind has none inside its ring and is refused.</Prose>

<Prose>With {world.records} records the chart then refuses <strong>{pm(U.refused_400)}</strong> of the arms with a block in the upper arm, at the cost of also refusing <strong>{pm(S.refused_400)}</strong> of familiar arms. With 100 records it refuses {pm(U.refused_100)} and {pm(S.refused_100)}; with 1,600, {pm(U.refused_1600)} and {pm(S.refused_1600)}. A refusal is still not an answer: the share located stays .000. And the figure depends on the rule. The same independent check, with a stricter rule (refuse what lies further than 99% of familiar validation arms) on other worlds, found 45% ± 18 refused at a cost of 1.4%. A right to refuse is set by the cost you allow on familiar cases.</Prose>

<H2>{"9. What does an engineered answer owe?"}</H2>

<Prose>A biological explanation may end at a mechanism. An engineered answer goes on, because somebody will set its dial and act on its reading. This module asks four things of it, the four <strong>obligations</strong>. They are our frame for these lessons, not an established standard. The drawing tags each one on the engineer’s loop.</Prose>

<OweFigure />

<Table caption="The four obligations" headings={['obligation', 'what it asks for', 'on the arm that will not lift the mug', 'where this page meets it']} rows={[
  ['1. What the dial really does', 'the thing you set, with its unit, and everything it reaches', 'a shock at link j, in mA, reaches the nerve and also the muscle beneath it', 'the first device of section 10'],
  ['2. What else could produce the reading', 'the thing you measure, with its unit, and every other way to get it', `a twitch at ${world.directLatency} ms is a faked reply; a twitch near the predicted time is a real one`, 'our clinic, section 6'],
  ['3. Where the description stops, with a number', 'the condition under which the model no longer holds, as a figure', `predicted times lose ${points(speed[0].rule_predicted_seen.mean - speed[1].rule_predicted_seen.mean)} points when speed differs between people by 10%, and ${points(speed[0].rule_predicted_seen.mean - speed[2].rule_predicted_seen.mean)} at 20%`, 'only our own speed test, below. None of the three devices'],
  ['4. How it stops, and what remains after', 'what ends when the dial is set to zero, and what does not', 'one shock at a time; nothing runs between tests', 'the third device of section 10, as an open question'],
]} />

<Prose>Before all four comes the question of the rivals: could a chart of past cases, or one measurement with no model, answer as well? Sections 7 and 8 asked it.</Prose>

<Prose>The third obligation is the one most often missing. None of the three devices in the next section comes with such a number in the sources we read. The one honest instance on this page is a test of our own rule. The walk on predicted times computes <M>{"t_j"}</M> from one delay per link, {world.stepLatency} ms, the same for everybody. So let the delay per link differ between people and see how far the description holds (five worlds, seeds {world.sweepSeeds[0]} to {world.sweepSeeds[4]}, share of faked replies {world.directShare}).</Prose>

<SweepFigure kind="speed" />

<Table caption="Share of familiar arms located as people differ in conduction speed, five worlds [ours]" headings={['spread of the delay per link between people', 'walk, predicted times', 'look-up, times', 'look-up, yes/no', 'walk, one learned cut']} rows={speed.map(r => [percent(r.setting), pm(r.rule_predicted_seen), pm(r.chart_times_seen), pm(r.chart_answered_seen), pm(r.rule_cut_seen)])} />

<Prose>With everybody alike the predicted times score {acc(speed[0].rule_predicted_seen.mean)}. At a spread of 10% they score {acc(speed[1].rule_predicted_seen.mean)}, which is already below look-up on plain yes/no. At 20% they score {acc(speed[2].rule_predicted_seen.mean)}, at 30% {acc(speed[3].rule_predicted_seen.mean)}. Look-up on times does not move. So the sentence our model owes is: <em>these predicted times hold while people conduct at the population’s speed; at a spread of 10% they have lost {points(speed[0].rule_predicted_seen.mean - speed[1].rule_predicted_seen.mean)} points and at 20%, {points(speed[0].rule_predicted_seen.mean - speed[2].rule_predicted_seen.mean)}</em>. That is what the third obligation looks like. It also says that predicted times are not needed here: the chart on times does the work and keeps doing it.</Prose>

<Checkpoint prompt="Which obligation does the faked reply of section 6 belong to, and why?">The second, what else could produce the reading: a twitch after a shock can come from the nerve carrying the signal or from the shock reaching the muscle directly.</Checkpoint>

<Key>An engineered answer owes four things: what the dial really does, what else could produce the reading, where the description stops (with a number), and how it stops.</Key>

<H2>{"10. Three real devices, read against the four"}</H2>

<Prose>For each device: what was assumed, what was measured, and what is still open, as the sources we read state them. These are reports from the literature, each from one paper.</Prose>

<H3>{"A cochlear implant"}</H3>

<Prose>A <strong>cochlear implant</strong> gives current to the hearing nerve through contacts inside the cochlea, the coiled tube of the inner ear. The dial is current on one contact. The reading is what the listener reports hearing. <strong>Assumed:</strong> the cochlea is laid out by frequency, so each electrode can carry its own band of sound, one channel per electrode.</Prose>

<CochleaFigure />

<Prose>In the drawing the cochlea is coiled as it sits in the ear, about two and a half turns, with the array threaded in from its base; below, the same cochlea is drawn unrolled. Its base answers high frequencies, its apex low ones, and the contacts of the array lie along it. The assumption is that each contact acts on the band beside it. The cloud around the one active contact shows what the measurements below are about: its current reaches its neighbours’ bands as well.</Prose>

<Prose><strong>Measured.</strong> <a href="#ref-berg">Berg and colleagues (2019)</a> write that 5 to 10 independent channels “may be available” to recipients who have up to 12 to 22 electrodes. They attribute that to studies of 1997 to 2005, and add that the interaction between channels has been shown to span a third or more of the array. Their own listening study reports judged sound quality for music still improving up to 10 active electrodes, cites another group that found 22 active electrodes better than 12, and notes that recipients with pre-curved arrays may have more independent channels.</Prose>

<Prose><strong>Still open:</strong> how many independent channels a present device gives a particular listener. This device turns on obligation 1: the channels of neighbouring electrodes interact, so one electrode did not act on one band alone.</Prose>

<H3>{"Stimulating a muscle through the skin"}</H3>

<Prose>The dial is the amplitude and width of a pulse at an electrode on the skin. The reading is force and movement. <strong>Assumed</strong>, for the sake of the question: that a shock calls up the units of a muscle in the order a voluntary effort does.</Prose>

<SkinStimFigure />

<Prose>In the drawing the pad sits on the skin, above a layer of fat, and the muscle below it is cut across, so that its fibres show packed in bundles; it holds units of two sizes. A <strong>motor unit</strong>, boxed in the drawing, is one motor neuron and the muscle fibres its axon drives: small units on thin branches, large ones on thick branches. The assumption is about which of them the current calls up first.</Prose>

<Prose><strong>Measured.</strong> <a href="#ref-arpin">Arpin and colleagues (2019)</a> state that the order under such stimulation is “still uncertain”. They set out two readings from earlier work: that the order is random or not selective, and that larger units, which give more force, come first, the reverse of a voluntary contraction. That paper did not itself measure the order.</Prose>

<Prose><strong>Still open:</strong> the order. It belongs to <a href={recruitment}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>. The open question is again of the first kind: what the dial really does.</Prose>

<H3>{"Deep brain stimulation"}</H3>

<Prose>In <strong>deep brain stimulation</strong> a lead is placed through the skull so that its tip sits in a small nucleus, a cluster of cell bodies deep in the brain. The dial is a train of pulses at high frequency on its contacts. The reading is the movement signs by which the device is set. <strong>Assumed.</strong> <a href="#ref-chiken">Chiken and Nambu (2014)</a> record that such stimulation “was originally considered to inhibit local neuronal elements”, and that the reason was a resemblance: stimulating a nucleus and making a lesion in it had been found to act alike.</Prose>

<DbsFigure />

<Prose>In the drawing the head is cut across from ear to ear, and the lead passes through a small hole in the skull and ends inside the nucleus, deep below the cortex. Signals come into the nucleus from above, from the same side of the brain, and leave it below, and the older reading above and the proposal below differ on what the pulses do to that passage.</Prose>

<Prose><strong>Measured, and proposed.</strong> The same authors propose something else: that stimulation “dissociates inputs and outputs” of the nucleus, so that signals no longer pass through it. They add that this may explain why stimulation and a lesion resemble each other. So the mechanism is under argument, with a definite proposal on the table.</Prose>

<Prose><strong>Still open, and the reason this device stands under obligation 4.</strong> It is tempting to write that a stimulator can simply be switched off. The paper we read makes no statement about switching off. What it does report is inhibition that outlasted the pulses, “sometimes over 100 ms after the end of stimulation”, and it adds that a similar inhibition after a train was also observed in patients. <strong>Stopping is itself a claim, and it needs a measurement:</strong> the moment the pulses end is not shown to be the moment their effect ends.</Prose>

<Table caption="Three devices against the obligations, as the sources read here state them" headings={['device', 'assumed', 'measured', 'still open', 'obligation it turns on']} rows={[
  ['cochlear implant', 'one electrode carries one band', '5 to 10 independent channels “may be available” with 12 to 22 electrodes; the same paper reports gains up to 10 electrodes', 'the number of independent channels for a given listener and a present device', '1. what the dial really does'],
  ['muscle stimulation through the skin', 'units are called up as in a voluntary effort', 'the order is “still uncertain”; two readings; not measured in that paper', 'the order', '1. what the dial really does'],
  ['deep brain stimulation', 'it inhibits the cells near the electrode', 'a proposal that input and output of the nucleus are separated; inhibition lasting over 100 ms after the pulses', 'what remains after the pulses end, and for how long', '4. how it stops, and what remains after'],
]} />

<Checkpoint prompt="A maker says of a stimulator: “when you switch it off, the effect stops”. Which obligation is that sentence about, and what would back it?">The fourth, how it stops and what remains after. It needs a measurement of the effect after the pulses end, as the deep brain stimulation paper shows: there, inhibition outlasted the pulses.</Checkpoint>

<Key>Each device rests on an assumption about what its dial does or how it stops, and the papers read here leave part of that open.</Key>

<H2>{"11. The answer"}</H2>

<Prose>What must a model of the nervous system get right before a device is built on it? On this page: little about mechanism, and a good deal about the instrument.</Prose>

<Prose>For arms of the kinds already recorded, no model was needed. Look-up on times scored {pm(S.chart_times_400)} and the walk on predicted times {pm(S.rule_predicted)}, a paired difference of {diff(diffs.walkMinusChart, 4)}: the model very slightly behind. One measurement with no model, tapping the muscle, scored {acc(S.no_model.mean)}, no better than the floor of {acc(S.most_common.mean)}.</Prose>

<Prose>What made the difference was the question asked of each shock. Asking when instead of whether was worth about {points(diffs.chartWhenMinusWhether.mean)} points to the chart ({points(diffs.chartWhenMinusWhetherOwn.mean)} once the yes/no chart had its own search) and about {points(diffs.walkWhenMinusWhether.mean)} to the rule (both scored after the final run), at a share of faked replies that we picked; at a share of 0 it was worth nothing to the chart and cost the rule half a point. Knowing how a reply can be faked told us what to measure.</Prose>

<Prose>At a place the records did not hold, every look-up scored .000. A line fitted to the same records, told that the links lie in order, scored {pm(U.rival_line_400)}, and the walk on predicted times {pm(U.rule_predicted)}. One assumption about structure did most of that. The model added steadiness across both kinds of arm, in the forms we ran.</Prose>

<Prose>And the model has its own limit, which we can state with a number: its predicted times lost {points(speed[0].rule_predicted_seen.mean - speed[1].rule_predicted_seen.mean)} points at a 10% spread of speed between people and {points(speed[0].rule_predicted_seen.mean - speed[2].rule_predicted_seen.mean)} at 20% (five worlds, seeds {world.sweepSeeds[0]} to {world.sweepSeeds[4]}), while look-up on times lost none.</Prose>

<Table caption="The page in one table" headings={['question', 'answer', 'the numbers behind it']} rows={[
  ['Is a model needed for arms of recorded kinds?', 'No. Look-up on times is level with the model and very slightly ahead.', `look-up ${pm(S.chart_times_400)}, model ${pm(S.rule_predicted)}, paired ${diff(diffs.walkMinusChart, 4)}`],
  ['Is one measurement at the muscle enough?', 'No. It is no better than always naming the commonest answer.', `${acc(S.no_model.mean)} against ${acc(S.most_common.mean)}, paired ${diff(diffs.tapMinusFloor)}`],
  ['What makes the difference?', 'Asking when the muscle answered, not whether. It helps chart and rule alike.', `chart ${acc(S.chart_answered_400.mean)} (${acc(S.chart_answered_own_k_400.mean)} with its own search *) to ${acc(S.chart_times_400.mean)}; rule ${acc(S.walk_whether.mean)} * to ${acc(S.rule_predicted.mean)}; * scored after the final run`],
  ['Does that hold at every setting?', 'No. It grows with the share of replies that can be faked, and we picked that share.', `look-up on yes/no: ${acc(share[0].chart_answered_seen.mean)} at share 0, ${acc(hand.chart_answered_seen.mean)} at ${world.directShare}, ${acc(share[share.length - 1].chart_answered_seen.mean)} at share 1 (five worlds)`],
  ['What reaches a kind of arm that no record holds?', 'One assumption about structure. Look-up cannot; a fitted line can.', `every look-up .000; fitted line ${pm(U.rival_line_400)}; model ${pm(U.rule_predicted)}`],
  ['What does the model add?', 'Steadiness across both kinds of arm, in the forms we ran.', `model ${acc(S.rule_predicted.mean)} and ${acc(U.rule_predicted.mean)}; line ${acc(S.rival_line_400.mean)} and ${acc(U.rival_line_400.mean)}`],
  ['Where does the model stop?', 'When people differ in conduction speed.', `${acc(speed[0].rule_predicted_seen.mean)} with no spread, ${acc(speed[1].rule_predicted_seen.mean)} at 10%, ${acc(speed[2].rule_predicted_seen.mean)} at 20%; look-up on times ${acc(speed[2].chart_times_seen.mean)} at 20% (five worlds)`],
  ['What does an engineered answer owe?', 'What the dial really does; what else could produce the reading; where the description stops, with a number; how it stops, and what remains after.', 'no device read here states the third; our speed test does'],
]} />

<H2>{"Recap"}</H2>
<ol>
<li>A spike leaves a motor neuron’s cell body in the spinal cord, runs along its axon inside a nerve at tens of metres per second, crosses the junction and makes muscle fibres twitch.</li>
<li>A spike’s size depends on where the electrode stands: about 80 mV inside the cell, about 116 µV outside it.</li>
<li>A block stops spikes at one place; shocks given link by link from the muscle outwards, with the replies timed, find it.</li>
<li>A shock can fake a reply by reaching the muscle directly, but not at the right time, so record <em>when</em> the muscle answered, not only whether.</li>
<li>On familiar kinds of arm a chart of past cases is enough; on a kind nobody recorded, look-up fails and one true fact about structure does most of the work. Any engineered answer owes what its dial does, what else could make its reading, where it stops (with a number) and how it stops.</li>
</ol>

<H2>{"Glossary"}</H2>
<Prose>Every term this page defines, with the section where it is first explained.</Prose>
<ul className="neuro-glossary">{glossary.map(([term, where, meaning]) => <li key={term}><strong>{term}</strong> ({where === 'Start here' ? 'Start here' : `section ${where}`}): {meaning}</li>)}</ul>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy. The clinic and every way of answering are in the first program, the two fitted rivals in the second, and the final run over {world.worlds} worlds in the third. <code>worlds.py</code> repeats the final run and saves every world; that takes about two minutes. The <a href={files + 'README.md'}>README</a> lists every file and which numbers of this page each one holds.</Prose>
<Program file="clinic.py" />
<Prose>How to read <code>clinic.py</code>. <code>predicted_time(j)</code> is the equation for <M>{"t_j"}</M> in section 5: {world.baseLatency.toFixed(1)} ms, plus {world.stepLatency} ms for each link beyond the muscle. <code>walk</code> goes out from the muscle, link 1 to link 5, and returns the first link whose replies a rule does not accept, or 0 if every link passes. The two rules differ only in what they accept. <code>rule_predicted</code> accepts link j if a reply came and its first or last arrival lies within <code>window</code>, {world.window} ms, of <code>predicted_time(j)</code>: the window of section 6, fixed and not learned. <code>rule_cut</code> accepts link j if a reply came later than one cut, the same cut for every link; with the cut at 0 it is the walk on yes/no. The look-up, <code>knn</code>, scales each column by the past cases and lets the k nearest past arms vote. The same kind of vote is offered by scikit-learn as <code>KNeighborsClassifier</code> (Euclidean distance and equal weights by default); not run here, so we do not claim it gives the same answers as <code>knn</code>.</Prose>
<Program file="clinic2.py" />
<Program file="final_run.py" />

<Prose>The final run ends by judging the three rules that were written down before its seeds were opened. In them, “model” is the walk on predicted times and “unseen place” is the block in the upper arm.</Prose>
<Output file="finals.txt">{`SUCCESS RULES, judged on this run
  1. paired (model - look-up on times, 400 past), familiar cases:
     -0.0048 +/-0.0021  ->  [-0.0068, -0.0027]   whole interval inside +/-1 point: YES
  2. unseen place: every look-up arm at most .05 (worst 0.000) and the model at least .90 (0.985): YES
     (the fitted line is scored OUTSIDE this rule: 0.927)
  3. asking WHEN beats asking WHETHER, intervals apart:
     chart 0.993+/-0.002 vs 0.871+/-0.025: YES

  ALL THREE: YES`}</Output>

<Prose>The arithmetic of the decade chart, with every value marked [source: …], [choice] or [ours]:</Prose>
<Program file="ladder.py" />

<H3>{"The first clinic we built was wrong, and it is kept"}</H3>

<Prose>The clinic above is the fifth we built. The program of the first is below, unchanged but for the first line of its description. In it a shock gave back one time only, that of the larger of the two replies, so a real reply could be hidden behind a faked one. Its rule for “too early” was a cut at the predicted time minus 2.4 ms, which is {(Number(predicted(3)) - 2.4).toFixed(1)} ms for the forearm and below zero for the junction. On five worlds that rule scored .827, below the plain yes/no walk at .844 and the chart at .938. In the second, the rule’s margin was tuned as carefully as the chart: .833 against .844 and .938, and in two of the five worlds the search chose to believe every reply (that program and its output are in the lesson’s records).</Prose>
<Program file="pilot_chain.py" />
<Output file="pilot_chain.stdout.txt">{`arm                             mean      sd   per-world
table_seen                     0.938   0.015   0.943 0.938 0.927 0.960 0.920
chain_naive_seen               0.844   0.018   0.855 0.868 0.838 0.823 0.835
chain_fixed_seen               0.827   0.012   0.833 0.820 0.843 0.810 0.830`}</Output>

<Prose>The third and fourth clinics looked far better and were wrong in a worse way. They wrote the faked reply and the real reply into separate columns, so the rule that claimed to use the clock was reading a label of where each reply came from. Its score on the validation arms of the first world stayed at 1.000 while its window was widened from 0.6 to 2.4 ms: the clock did no work. An independent check found this. That <a href={files + 'wrong_world_round3.py'}>third clinic</a> is kept beside the programs with <a href={files + 'wrong_world_round3.stdout.txt'}>what it printed</a>. In the clinic of this page a record holds times and nothing else.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>All five need paper only. Tasks 2, 3 and 5 have more than one good answer.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A leg, with other numbers"}</H3>
<Prose>A leg is tested the same way. Its links are 1 the calf muscle, 2 the junction, 3 the nerve behind the knee, 4 the nerve in the thigh, 5 the root. A real reply from link <M>{"j"}</M> is expected at <M>{"2.0 + 3.0\\,(j - 1)"}</M> ms, give or take 0.6 ms. A faked reply comes at about 1.2 ms. One leg gives: link 1, a reply at 2.1 ms; link 2, at 4.8 ms; link 3, at 1.3 ms and at 8.2 ms; link 4, at 1.1 ms; link 5, silent. Which link does the walk on predicted times name? Which link does the walk on yes/no name? At most one link is blocked: which two readings of this leg remain, and which one further measurement would separate them?</Prose>
<details><summary>Hint</summary><Prose>Write down the five expected times first. Then mark every reply as inside or outside its window.</Prose></details>
<details><summary>Solution</summary><Prose>Expected: 2.0, 5.0, 8.0, 11.0 and 14.0 ms. Links 1 and 2 answer inside their windows. Link 3 gives a faked reply (1.3 ms) and a real one (8.2 ms), so it carried the signal. Link 4 gives only a faked reply, so the walk on predicted times names link 4. The walk on yes/no passes link 4, because the muscle did answer, and names link 5. Two readings remain. Either the thigh is blocked, and the silence at the root follows from that. Or the root is blocked and the real reply from the thigh was too small to see this once. Repeat the shock at the thigh several times. One reply near 11 ms on any repeat shows that the thigh carries, and leaves the root.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Four obligations for an imagined device"}</H3>
<Prose>Imagine a wristband, not a real product. It gives a short vibration at the wrist, and a sensor on the fingertip records whether the finger moved within half a second. Its maker says it “measures how fast the nerve works”. Write the four obligations for it: the dial with its unit and what it reaches; the reading with its unit and what else could produce it; one condition, to be stated as a number, under which the description would stop holding; and how it stops, with what might remain after.</Prose>
<details><summary>Hint</summary><Prose>For the second obligation, ask how the sensor could move without any nerve taking part. For the third, use the reaction time in the first Deeper part of section 3.</Prose></details>
<details><summary>Solution</summary><Prose>One good answer. Dial: the amplitude of the vibration (mm, or m/s²) and its frequency (Hz) and length (ms); it reaches the skin of the wrist, and also the bones and tendons, and through them the fingertip. Reading: displacement of the fingertip (mm) against time (ms). Other ways to get it: the vibration shakes the sensor directly, which is this device’s faked reply; the person moves for another reason; the person expects the vibration. Where it stops: a movement much sooner than a reaction can be is not a reply through the nerves. In one study a simple reaction took 185 ms to reach the muscle, so the maker owes the time below which a movement is not counted, and the share of trials lost that way. How it stops: the vibration ends when the motor stops; whether the skin’s response to the next vibration is changed for a while has to be measured. None of this can be read off the maker’s sentence, which is the point.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Turning the count into a floor"}</H3>
<Prose>The charge of a spike is a floor on this page and the count of openings is not. What would you have to know about one opening for the count to become a floor as well? Which of the page’s choices would that replace? Would the floor on the count be above or below 905, and why?</Prose>
<details><summary>Hint</summary><Prose>A count is charge divided by charge per opening. To bound a quotient from below, bound its divisor from above.</Prose></details>
<details><summary>Solution</summary><Prose>The count is at least the least charge divided by the <em>most</em> that one opening can carry. So you need a ceiling on the charge of one opening in that cell during a spike: the largest driving force that occurs, and how long an opening lasts there. That replaces the chosen 50 mV, and the heart-cell channel with it. A ceiling is larger than a typical value, so the floor on the count lies below 905. As an illustration only: if the drive never passed 110 mV and openings lasted 1.0 ms, the table in the first Deeper part of section 3 would give at least 411. We did not find a source for that ceiling, so this page states no floor on the count.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A sixth link"}</H3>
<Prose>The clinic adds a sixth link above the root, the spinal cord, numbered 6. No record holds a block there. What time do the chain’s rules predict for a reply from link 6? The fitted line of section 8 writes “nothing blocked” as 6: what goes wrong now, and what would you write instead? What would a look-up need in order to name link 6?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 5 with <M>{"j = 6"}</M>. Then ask which two kinds of arm would share one number.</Prose></details>
<details><summary>Solution</summary><Prose>The predicted time is 1.0 + 1.2 · 5 = 7.0 ms. With “nothing blocked” written as 6, a block at link 6 and an arm with nothing blocked get the same number, so the line cannot tell them apart; write “nothing blocked” as 7, one more than the number of links. A look-up needs records of arms blocked at link 6. Without them it scores 0 there, however many other records it has; with a rule for refusing it can flag such arms, but not name the link. We did not run this clinic.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A figure without its conditions"}</H3>
<Prose>Someone writes: “The brain needs 185 ms to react.” Restore the conditions that this page gives for the figure. Then name the parts of the sentence that cannot stand once they are restored.</Prose>
<details><summary>Hint</summary><Prose>Look at three words: “the brain”, “needs” and “react”.</Prose></details>
<details><summary>Solution</summary><Prose>The conditions: a simple reaction, with one known signal and one known reply; a warning a fixed 1,500 ms before the signal; 18 adults; a mean of 185 ms, given with ± 21 ms; timed to the first electrical activity of a finger muscle in the forearm. “The brain” cannot stand: the time includes the way in and the way out along the nerves. “Needs” cannot stand: it is a mean over people in the easiest kind of task, where the moment of the signal can be anticipated. “React” is loose: the clock stopped at the muscle’s electrical activity, before any movement. <a href={anatomy}>Functional Neuroanatomy</a> takes such a time apart leg by leg.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Chiken and Nambu (2014), <a href="https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2014.00033/full">Disrupting neuronal transmission: mechanism of DBS?</a> A short paper that sets an old assumption beside recordings, and proposes another reading.</li>
<li>Okun, Lak, Carandini and Harris (2016), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0151180">Long term recordings with immobile silicon probes in the mouse cortex</a>. What a spike looks like from outside the cell, over weeks.</li>
<li>Kennefick, Maslovat and Carlsen (2014), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0113563">The time course of corticospinal excitability during a simple reaction time task</a>. How one reaction time is set up and taken apart.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026, Carter and Bean on 29 December 2026, and Caillet and colleagues on 30 December 2026. Where only the abstract could be read, the entry says so.</Prose>
<ul>
<li id="ref-nist">NIST, <a href="https://physics.nist.gov/cgi-bin/cuu/Value?e">CODATA value of the elementary charge</a>: exact.</li>
<li id="ref-kunze">Kunze, Lacerda, Wilson and Brown (1985), <a href="https://rupress.org/jgp/article/86/5/691/27449/Cardiac-Na-currents-and-the-inactivating-reopening">Cardiac Na currents and the inactivating, reopening, and waiting properties of single cardiac Na channels</a>, <em>Journal of General Physiology</em> 86:691. Abstract only. 20 pS at 20 °C and a mean open time of about 1.0 ms at −60 to −40 mV, in a heart cell.</li>
<li id="ref-gentet">Gentet, Stuart and Clements (2000), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1300935/">Direct measurement of specific membrane capacitance in neurons</a>, <em>Biophysical Journal</em> 79:314. Abstract only: the full text is served only as a file to download, which we did not open, so the number of cells and the temperature are not given here. 0.9 µF/cm² in cortical pyramidal, spinal cord and hippocampal neurons.</li>
<li id="ref-kuang">Kuang and colleagues (2022), <a href="https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2022.871974/full">Genetic deficiency of p53 leads to structural, functional, and synaptic deficits in primary somatosensory cortical neurons of adult mice</a>, <em>Frontiers in Molecular Neuroscience</em> 15:871974. Methods for the definitions and the temperature; Table 2, read on the rendered page, columns for wild-type mice: resting potential, threshold and spike amplitude of 17 regular-spiking and 21 bursting cells.</li>
<li id="ref-caillet">Caillet, Phillips, Farina and Modenese (2022), <a href="https://doi.org/10.7554/eLife.76489">Mathematical relationships between spinal motoneuron properties</a>, <em>eLife</em>. Read on 30 December 2026, Appendix 1, table 3: soma diameters of cat spinal motor neurons from 25 to 90 µm over the reference studies (averages of their minima and maxima 36.7 and 75.5 µm). Cat data gathered from earlier studies, not human.</li>
<li id="ref-carter">Carter and Bean (2009), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2810867/">Sodium entry during action potentials of mammalian central neurons: incomplete inactivation and reduced metabolic efficiency in fast-spiking neurons</a>, <em>Neuron</em> 64:898. Results, Figures 1 to 3, and methods, read in the author manuscript on PMC: neurons dissociated from mice 14 to 20 days old, recorded at 37 °C; the sodium entry ratio, the integrated sodium current of a spike divided by capacitance times the swing from threshold to peak, 1.24 ± 0.29 in cortical pyramidal cells (n = 8), 2.00 ± 0.61 in Purkinje cells (n = 7), 1.98 ± 0.55 in cortical interneurons (n = 5), means ± SD.</li>
<li id="ref-okun">Okun, Lak, Carandini and Harris (2016), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0151180">Long term recordings with immobile silicon probes in the mouse cortex</a>, <em>PLOS ONE</em> 11:e0151180. Peak-to-peak spike amplitude 116 ± 26 µV (median and median absolute deviation), 64 units, two mice.</li>
<li id="ref-kennefick">Kennefick, Maslovat and Carlsen (2014), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0113563">The time course of corticospinal excitability during a simple reaction time task</a>, <em>PLOS ONE</em> 9:e113563. Premotor reaction time 185 ± 21 ms, 18 adults, fixed foreperiod of 1,500 ms.</li>
<li id="ref-cetiner">Çetiner Şeker and Bayrak (2026), <a href="https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2026.1831290/full">Diagnostic accuracy of ultrasonography compared with nerve conduction studies in carpal tunnel syndrome</a>, <em>Frontiers in Neurology</em>. That laboratory’s criterion for a normal median motor nerve: above 49 m/s.</li>
<li id="ref-berg">Berg and colleagues (2019), <a href="https://www.frontiersin.org/articles/10.3389/fnins.2019.00999/full">Musical sound quality as a function of the number of channels in modern cochlear implant recipients</a>, <em>Frontiers in Neuroscience</em> 13:999. Introduction and results.</li>
<li id="ref-arpin">Arpin and colleagues (2019), <a href="https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2019.01310/full">Optimizing neuromuscular electrical stimulation pulse width and amplitude to promote central activation in individuals with severe spinal cord injury</a>, <em>Frontiers in Physiology</em> 10:1310. Introduction.</li>
<li id="ref-chiken">Chiken and Nambu (2014), <a href="https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2014.00033/full">Disrupting neuronal transmission: mechanism of DBS?</a>, <em>Frontiers in Systems Neuroscience</em> 8:33. Whole text.</li>
<li>Unread, so nothing here rests on it: Friesen and colleagues (2001), one of the studies Berg and colleagues cite for the number of independent channels, in <em>The Journal of the Acoustical Society of America</em>, which we could not open (a subscription journal, not on PMC). It would have let us check the older figure of 5 to 10 channels at its source instead of as Berg and colleagues report it.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name the parts a signal passes from a motor neuron’s cell body to a muscle fibre, and work out how long a spike takes from shoulder to hand. You can state the four obligations of an engineered answer and say which of them a described device meets. You can tell a faked reply from a real one by its time, and say why that choice of measurement helps a chart as well as a rule. You can say why the size of a spike needs the place where it was measured, and, from the Deeper parts, place one ion, one spike and one reaction on a chart of decades and say why the charge of a spike is a floor and the count of openings is not. And you can name what the plain rivals do without any model: look-up on times scored {acc(S.chart_times_400.mean)} on familiar arms, level with the model and slightly ahead; tapping the muscle scored no better than the floor; and a fitted line reached {acc(U.rival_line_400.mean)} at a place no record holds, where every look-up scored .000.</Prose>
<Prose>In one line: before a device is built on a model, the model has to be right about what the dial does, what else could produce the reading, where it stops and how it stops; and first it has to be shown that a chart of past cases would not do as well.</Prose>
<Prose>Lessons that continue from here: <a href={anatomy}>Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways</a> for what is where and how long each leg of a route takes; <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> for the spike as an event and for what a recording sees; <a href={glia}>Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier</a> for the sheath that sets a nerve’s speed; <a href={unitsCircuits}>Physical Units and Circuit Foundations for Neural Engineering</a> for a shock and an electrode as a circuit; <a href={membrane}>Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance</a> for where the capacitance and the driving force come from; and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> for the spike as a mechanism.</Prose>
</section>
</div>,
};
