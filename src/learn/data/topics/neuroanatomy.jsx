import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ARMS, CatchFigure, CordCrossFigure, CurveFigure, FoldFigure, LadderFigure, MapKnowledgeFigure, ms1, MuscleLegFigure, pct, PickFigure, PullFigure, RatesFigure, RibbonFigure, RouteFigure, RulerFigure, ToleranceFigure, TotalFigure, TOTAL_ARMS, WayInTimingFigure, WayOutTimingFigure } from '../../components/lesson-labs/neuroanat-reading-flow/NanatFigures.jsx';
import { DepthLab, LadderLab, LegLab } from '../../components/lesson-labs/neuroanat-reading-flow/NanatLabs.jsx';
import { Table } from '../../components/lesson-labs/neuroanat-reading-flow/NanatShared.jsx';
import { bigWide, closedForm, curve, diffs, leg, legLog, ribbon, run, sites2, spans, total } from '../neuroanat-results.js';
import { ageRange, catchesFor, choice, cortex, fallMm, foot, hand, heightRange, hursh, legs, model, muscleDelay, people, rates, wayIn, wayInAgain } from '../neuroanat-ladder.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuroanatomy/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), signalling = topic('neurons-synapses-neural-signaling'), cells = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), senses = topic('plasticity-sensory-systems-motor-systems'), unitsCircuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), intervals = topic('hypothesis-testing-confidence-intervals'), distributions = topic('probability-distributions-bayes-theorem'), spread = topic('random-variables-expectation-covariance'), regression = topic('linear-logistic-regression');

/* Every number is read from the two data modules and rounded once, here. */
const R = rates(), P = legs(), ex = R.exampleMs, rest = ex - P.three;
const MAIN = '10|60|2|0', WIDE = '10|120|2|0', NARROW = '10|30|2|0', SET = '100|1.25';
const f = (key, arm) => pct(leg[key][arm].mean);
const seeds = (key, arm) => leg[key][arm].seeds.map(v => pct(v)).join(', ');
const pts = (v, digits = 1) => `${v < 0 ? '−' : ''}${Math.abs(100 * v).toFixed(digits)}`;
const signedPts = (v, digits = 1) => `${v < 0 ? '−' : '+'}${Math.abs(100 * v).toFixed(digits)}`;
const up1 = v => (Math.ceil(v * 10 - 1e-9) / 10).toFixed(1);
const lead = shift => curve[String(shift)].one_map_pick - curve[String(shift)].four_raw;
const T0 = total[SET];
const err = (setting, arm) => ms1(total[setting][arm].err.mean);
const p90 = (setting, arm) => pct(total[setting][arm].p90.mean);
const med = (setting, arm) => pct(total[setting][arm].median.mean);
const lowSpread = ['60|1.1', '100|1.1', '150|1.1'];
const rawLow = lowSpread.map(k => total[k].catch.p90.mean), mapLow = lowSpread.map(k => total[k].map.median.mean);
const rib = (key, arm) => pct(ribbon[key][arm].mean);
const settings = Object.keys(total);
const settingName = k => { const [m, s] = k.split('|'); return `${m} ms, ${Number(s).toFixed(2)}`; };
const mapElsewhere = settings.filter(k => !lowSpread.includes(k)).map(k => total[k].map.median.mean);
const up2 = v => (Math.ceil(v * 100 - 1e-9) / 100).toFixed(2);
const tableTwo = [-3, 0, 1, 2, 3, 6].map(s => leg[`10|60|2|${s}`].two.mean), curveTwo = Object.keys(curve).map(s => curve[s].two);
const logGain = legLog['10|30'].one_afferent.mean - legLog['10|30'].order.mean;

const legRowsOf = (keys, arms) => keys.map(([name, key, source = leg]) => [name, ...arms.map(a => pct(source[key][a].mean))]);

export default {
  title: 'Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nanat-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neural Engineering: From Biological Questions to Engineered Systems. The page uses averages, standard deviations and the bell curve; each is explained in a line where it first appears.">Learn the route a touch takes from the hand to the brain and back to a muscle, how long each stretch of it takes, and what a map of that route is good for when you could also just measure.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 without the parts marked “Deeper”.</Prose>

<Prose>Shut your eyes and hold your hand out, thumb and index finger a little apart. A friend hangs a ruler between them, so that its edge rests lightly on the pad of your index finger, with the zero mark at your fingers. Without warning the friend lets go. You feel the ruler slide and you pinch. It has slipped a hand’s width before you stop it.</Prose>

<Prose>The number at your fingers is a clock, because a falling ruler covers a known distance in a known time. If it reads {choice.exampleMm} mm, {ex.toFixed(1)} ms passed between the ruler starting to move and your fingers stopping it. In that time a signal went from the skin of the finger up the arm to the spinal cord, up the cord to the brain, across the brain, back down the cord, out along the arm to a muscle of the hand, and the muscle pulled. This lesson asks where the time went, and what a map of that route is good for.</Prose>

<Prose><strong>Nothing on this page is a claim about treatment, surgery or any device.</strong> Two of our sources are clinical papers; we use only their measurements on healthy people. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named where it is used and listed under Technical references, with its conditions; <strong>[choice]</strong> for a number we picked; <strong>[ours]</strong> for our own arithmetic or simulation. <strong>We timed no catch ourselves</strong>, and nobody tried the eyes-shut catch for us: {choice.exampleMm} mm is an example, and the reader’s own ruler replaces it.</Prose>

<Prose>In brief, and it starts against the map. A map of the route, with a time on every stretch, is not the best way to learn how long <em>your</em> catch takes: timing a catch is, if the reading is then pulled towards the average of other people. In our simulation that pulled catch is off by {err(SET, 'catch_to_avg')} ms on average, the map by {err(SET, 'map')} ms, and “everybody takes the average time” by {err(SET, 'average')} ms: the map alone is no better than no information about the person. The map is also not needed to find the longest stretch of the route: measure all four stretches and compare, and you are right in {f(MAIN, 'four_raw')}% of cases with no map at all.</Prose>

<Prose>What the map does is the one thing neither rival does: it says where to look. One stretch of the route, from a hand muscle’s electrical signal to its pull, is timed by no source we read (only a thigh muscle has been), and the map shows that this is the stretch it knows least. One measurement there is right in {f(MAIN, 'one_map_pick')}% of cases, as good as four measurements combined with the map ({f(MAIN, 'four_blended')}%), where a measurement at a randomly chosen stretch reaches {f(MAIN, 'one_random')}%, but only while the stretches the map claims to know are right to within about 2 ms. If they may be further off, take two measurements: the least-known stretch and its nearest contender. And one question, how deep a point must lie to sit inside a thin sheet of brain tissue, forgives less than half a millimetre; there a measurement at the place beats the map’s single number until the measurement itself is off by about half a millimetre. The rest of the page takes these one at a time.</Prose>

<H2>{"1. A ruler as a clock"}</H2>

<Prose>A ruler let go from rest falls a distance <M>{"d"}</M> in a time <M>{"t"}</M> with</Prose>

<Equation>{"d = \\tfrac{1}{2}\\,g\\,t^{2}, \\qquad t = \\sqrt{\\frac{2d}{g}}"}</Equation>

<Prose>where <M>{"g"}</M> is the acceleration of gravity, {choice.g} m/s², a standard value that is exact by definition. The formula holds for a ruler that starts from rest and is not slowed by the air; over these distances the air changes the answer by a fraction of a millimetre. After 100 ms the ruler has fallen {fallMm(100).toFixed(0)} mm, after 150 ms {fallMm(150).toFixed(0)} mm, after 200 ms {fallMm(200).toFixed(0)} mm [ours]. The longer it falls, the faster it goes, so late milliseconds take up more ruler than early ones.</Prose>

<CatchFigure />

<Prose>In the drawing the ruler hangs with its zero at the fingers, is let go, falls a distance d, and is caught at the example’s {choice.exampleMm} mm.</Prose>

<RulerFigure />

<Prose>At the example catch of {ex.toFixed(1)} ms the ruler is moving {R.rulerMmPerMs.toFixed(2)} mm in every millisecond. So one more millisecond of delay is {R.rulerMmPerMs.toFixed(2)} mm further down the ruler, and one millimetre of ruler is {R.msPerRulerMm.toFixed(2)} ms. Keep that rate; section 6 sets it beside the rate at which the body turns length into time.</Prose>

<Prose>The physics is the small error. The large ones are in the catch: your hand is not equally ready every time, and reading the ruler at the top of the pinch is good to a few millimetres at best. In the simulations below one catch of one person wobbles by a standard deviation of {choice.catchSd.toFixed(0)} ms [choice]. The <a href={spread}>standard deviation</a>, SD for short, is the usual measure of how far values lie from their average. With that wobble, seeing a real difference of 5 ms between two conditions takes about {catchesFor(5)} catches in each, 10 ms takes {catchesFor(10)}, and 20 ms takes {catchesFor(20)} [ours]. Timing is cheap but not free.</Prose>

<H2>{"2. Stations and legs: the route with a clock on it"}</H2>

<Prose>The usual picture of the nervous system is a diagram of named parts. For the catch it reads like this. Receptors in the skin of the finger start signals in fibres of a <strong>peripheral nerve</strong>, a cable of fibres that runs up the arm. Near the shoulder the nerves of the arm pass through a junction called the <strong>brachial plexus</strong>. The fibres enter the <strong>spinal cord</strong> in the neck, through bundles called roots. The signal climbs the cord and the lower brain to the <strong>sensory cortex</strong>, the strip of the brain’s outer sheet that receives touch. The command to pinch leaves the neighbouring <strong>motor cortex</strong>, runs down the cord, leaves it through the roots at the base of the neck, and travels down a peripheral nerve to a muscle of the hand. Brain and spinal cord together are the central nervous system; everything outside them is the peripheral nervous system.</Prose>

<Prose>That diagram is correct, and it is how the literature is indexed. It carries no sizes, so it cannot say how long anything takes. For that we need two more words. A <strong>station</strong> is a place on the route where the arrival of a signal has been <em>timed</em>. A <strong>leg</strong> is the stretch between two stations. The stations with their times, in order, are <strong>the ladder</strong> of the route. <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> used a chain of five places on the arm, each given a shock; a station is different, because nothing is done there except reading a clock.</Prose>

<RouteFigure />

<Prose>Follow the drawing in both directions. The two strips of cortex lie either side of the central sulcus, the groove that runs down the side of the brain from its top: the sensory cortex just behind it, the motor cortex just in front. The way in starts at the fingertip and climbs the arm, the cord and the lower brain to the sensory cortex; each ring on it is a station, with the time at which the signal arrived there. The way out starts at the motor cortex and runs down to the hand muscle, with the time of each of its two legs. The dashed stretches are not timed by any source of ours: from the fingertip to the stimulus, the step across the brain, and the muscle’s pull.</Prose>

<Prose>At the neck the two directions use different doors into the cord. The next drawing cuts the cord across there, with the back of the body at the top.</Prose>

<CordCrossFigure />

<Prose>The grey butterfly in the middle is where nerve cells have their bodies: the dorsal horn reaches towards the back, the ventral horn towards the front. The white matter round it is fibres running up and down the cord. Follow the way in from the right. It arrives along the spinal nerve, passes the dorsal root ganglion, the swelling that holds the cell bodies of these sensory fibres, enters the back of the cord through the dorsal root, and turns upwards in the white matter at the back, marked by the dot in a ring, on its way to the brain. The way out comes down the side of the cord from the motor cortex, the cross in a ring, ends on a motor neuron in the ventral horn, and that cell’s own axon leaves through the ventral root at the front. Beyond the ganglion the two roots join, so the spinal nerve, and every nerve of the arm after the plexus, carries signals in both directions at once: in to the cord from the skin, out to the muscles.</Prose>

<H3>{"The way in"}</H3>

<Prose>In one study, the control group of {wayIn.controls} healthy people (average height 170 cm) was given small electrical stimuli on the median nerve, one of the nerves of the arm, and the arrival was recorded at three stations <Src id="dziadkowiak21">Dziadkowiak and colleagues 2021</Src>: over the brachial plexus after {wayIn.plexus} ms, over the spinal cord in the neck after {wayIn.cord} ms, and over the sensory cortex after {wayIn.cortex} ms. These are group averages. People differed at the last station with an SD of {wayIn.cortexSd} ms. The paper does not say where on the arm the stimulus was given, so we do not say it either. The study is about a disease; we use only its healthy controls. The same laboratory’s study of another disease had {wayInAgain.controls} other healthy controls, and their arrival at the sensory cortex came after {wayInAgain.cortex} ± {wayInAgain.cortexSd} ms <Src id="dziadkowiak20">Dziadkowiak and colleagues 2020</Src>: two control groups of one laboratory, a hundredth of a millisecond apart.</Prose>

<WayInTimingFigure />

<Prose>In the drawing each recording site shows its deflection later the further up the route it sits: first the plexus, then the neck cord, then the sensory cortex.</Prose>

<Prose>So the first leg of our ladder is “stimulus to sensory cortex, {wayIn.cortex} ms”. It is not quite the way in of the catch. The catch starts at the skin of the fingertip, and the stretch from there to wherever the stimulus was given is not timed by this source. Section 5 comes back to that gap.</Prose>

<H3>{"The way out"}</H3>

<Prose>A second study timed the way out in {people} people, {heightRange[0]} to {heightRange[1]} cm tall and {ageRange[0]} to {ageRange[1]} years old. A magnetic pulse over the motor cortex makes a hand muscle twitch; the delay is the time from cortex to muscle <Src id="cantone">Cantone and colleagues 2023</Src>. A second pulse, with the coil over the seventh vertebra of the neck where the roots leave the spine, gives the time from roots to muscle, and the difference is the time from cortex to roots. The authors fitted each time as a <a href={regression}>straight-line formula</a> in height, age and sex. For a person of {choice.height} cm and {choice.age} years, coded female, the formulas give {P.cortexToRoots.toFixed(2)} ms from motor cortex to roots and {P.rootsToMuscle.toFixed(2)} ms from roots to hand muscle [ours, from their coefficients].</Prose>

<WayOutTimingFigure />

<Prose>Both twitches in the drawing are read at the same hand muscle. A pulse at the neck starts the command nearer the muscle, so its twitch comes sooner; the gap between the two twitches is the leg from motor cortex to roots.</Prose>

<Table caption={`The three timed legs of the catch, for a person of ${choice.height} cm and ${choice.age} years`} headings={['leg', 'time', 'SD between people', 'where the number comes from']} rows={[
  ['stimulus on the median nerve → sensory cortex', `${wayIn.cortex} ms`, `${wayIn.cortexSd} ms`, <><Src id="dziadkowiak21">Dziadkowiak et al. 2021</Src> {wayIn.controls} healthy controls</>],
  ['motor cortex → roots in the neck', `${P.cortexToRoots.toFixed(2)} ms`, `${hand.cortexToRoots[4]} ms`, <><Src id="cantone">Cantone et al. 2023</Src> formula fitted to {people} people</>],
  ['roots → hand muscle', `${P.rootsToMuscle.toFixed(2)} ms`, `${hand.rootsToMuscle[4]} ms`, <><Src id="cantone">Cantone et al. 2023</Src> formula fitted to {people} people</>],
  ['the three together', `${P.three.toFixed(1)} ms`, 'not stated: two studies, two groups', '[ours] a sum'],
]} />

<Prose>One check on the second source. Its table gives a formula for the whole time from cortex to muscle as well, fitted separately. For our person the two parts add to {(P.cortexToRoots + P.rootsToMuscle).toFixed(2)} ms and the whole formula gives {model(hand.cortexToMuscle).toFixed(2)} ms. They agree to under a tenth of a millisecond. That check caught a fault of ours: a text copy of the table had one number in the wrong column, and the sum was off by more than 2 ms until we read the table on the page image.</Prose>

<H2>{"3. The leg nobody timed for us, and what a catch leaves over"}</H2>

<Prose>The ladder is not finished at the muscle. A muscle first shows an electrical signal and only then pulls, and the fingers then have to close. That delay, the <strong>muscle leg</strong>, has been timed for a muscle of the thigh. The drawing shows how.</Prose>

<MuscleLegFigure />

<Prose>Start with the muscle at the top: the rectus femoris, which runs down the front of the thigh to the knee. Four instruments watched it while {muscleDelay.people} young men tensed it against a fixed resistance as hard and as fast as they could, the knee bent {muscleDelay.knee}° <Src id="begovic">Begovic and colleagues 2014</Src>. Electrodes on the skin read its electrical signal (EMG); a small sensor picked up the vibration of its fibres (MMG); an ultrasound probe watched the fibres themselves; and the force of the pull was recorded at the leg. Now read the time line below it, from the left. The electrical signal starts at 0. The fibres are first seen to move {muscleDelay.emgUs.toFixed(2)} ± {muscleDelay.emgUsSd.toFixed(2)} ms later, and the vibration starts {muscleDelay.emgMmg.toFixed(1)} ± {muscleDelay.emgMmgSd.toFixed(2)} ms later. The force starts {muscleDelay.usForce.toFixed(2)} ± {muscleDelay.usForceSd.toFixed(2)} ms after the fibres move, {muscleDelay.emgForce.toFixed(2)} ± {muscleDelay.emgForceSd.toFixed(2)} ms after the electrical signal (means ± SD). So the muscle leg of this thigh muscle is about 50 ms, and for about its first 20 ms the fibres are not yet seen to move [ours, from those means].</Prose>

<Prose>Two cautions travel with that number. The same paper lists values from {muscleDelay.cited[0]} ms, with the nerve shocked hard, to {muscleDelay.cited[1]} ms in voluntary contractions, across other studies and muscles <Src id="begovic">Begovic and colleagues 2014, as they cite them</Src>. And it is a thigh muscle. <strong>The time from a hand muscle’s electrical signal to its pull is timed by no source we read</strong>, so on this page the hand’s muscle leg has no measured number. Where one is needed we say which one we chose and mark it [choice].</Prose>

<Prose>Whatever a catch takes beyond the legs in the ladder is the <strong>unaccounted part</strong>. It is not one thing, and it is not “the decision”. It may hold the receptor in the skin and the untimed stretch from fingertip to the first station; whatever happens in the brain between the arrival and the command, preparation of the movement included; the fingers closing the gap; and the error of reading the ruler. <a href={senses}>Plasticity, Sensory Systems & Motor Systems</a> takes up what a sense delivers and what a muscle needs.</Prose>

<LadderFigure range={[10, 60]} />

<Prose>The drawing shows the example catch with a muscle leg chosen between 10 and 60 ms [choice], a range that holds the thigh’s {muscleDelay.emgForce.toFixed(2)} ms. Read the table below as “if the muscle leg were this long”.</Prose>

<Table caption={`An example catch of ${ex.toFixed(1)} ms, with chosen values of the muscle leg [choice for the leg and the catch; ours for the arithmetic]`} headings={['if the muscle leg were', 'the four legs together', 'unaccounted part of the catch', 'the longest leg would be']} rows={choice.muscle.map(m => [`${m} ms`, `${(P.three + m).toFixed(1)} ms`, `${(ex - P.three - m).toFixed(1)} ms (${(100 * (ex - P.three - m) / ex).toFixed(0)}% of the catch)`, m > wayIn.cortex ? 'the muscle leg' : 'the way in'])} />

<Prose>Two things follow. First, the question “which leg is the longest” has no answer from the map: below about {wayIn.cortex.toFixed(0)} ms it is the way in, above it the muscle leg. Second, a catch says something about the muscle leg without any source: the muscle leg and the unaccounted part together are the catch minus the three timed legs, {ex.toFixed(1)} − {P.three.toFixed(1)} = {rest.toFixed(1)} ms in the example. Neither part can be less than nothing, so <strong>your own catch caps your muscle leg</strong>: it is at most {rest.toFixed(1)} ms here. A faster catch gives a tighter cap. Try your own height, age and ruler reading.</Prose>

<LadderLab />

<Prose>Move the height from one end to the other and watch how little the three timed legs change against the size of a catch. Section 6 puts a number on that.</Prose>

<H2>{"4. First question: how long will this person’s loop take?"}</H2>

<Prose>Suppose you need one person’s total, the whole time from the ruler moving to the fingers closing. There are two ways to get it. Add up a map: the three timed legs at this person’s height, age and sex, plus the group’s average for everything the map does not time. Or time one catch. We scored both in a simulation, together with the plainest rule there is.</Prose>

<Prose>The simulated people, all [choice]. A person’s total is the three nerve legs, a muscle leg around 30 ms, and an unaccounted part that differs between people (half of the people below 100 ms; a bell curve on the logarithmic scale, with a geometric SD of 1.25, which means that most people lie between 100 ÷ 1.25 and 100 × 1.25 ms). One catch is the person’s total plus the wobble of section 1. A separate group of {run.cases.toLocaleString('en-US')} past people, each timed twice, supplies everything that has to be learned from data. The {run.cases.toLocaleString('en-US')} scored people are never used for that. <strong>The nerve legs of these people are drawn from the map itself, so the map is right about them by construction, and it is told the past group’s average of all it cannot time. This is the map’s best case.</strong></Prose>

<ul>
<li><strong>The average for everybody.</strong> The past group’s average catch, given to every person. This is the dullest rule: the score of knowing nothing about the person.</li>
<li><strong>The map.</strong> The three legs for this person’s height, age and sex, plus a constant.</li>
<li><strong>One catch, as read.</strong> The rival with no model.</li>
<li><strong>The catch pulled towards the average.</strong> A single catch is partly luck, so a very slow catch is probably a somewhat slow person on a bad day. The remedy is to move the reading part of the way towards the group’s average. How far is learned from the past group: it is the slope of their second catch on their first, {T0.pull.toFixed(2)} at this setting.</li>
<li><strong>The catch pulled towards the map’s value</strong> instead of the average, with the strengths learned the same way.</li>
</ul>

<PullFigure />

<Prose>In the drawing the pulled reading keeps {T0.pull.toFixed(2)} of the gap between one catch and the past group’s average.</Prose>

<TotalFigure />

<Table caption={`One person’s total: mean error over ${run.cases.toLocaleString('en-US')} scored people, three seeds (${run.seeds.join(', ')}), main setting [ours]`} headings={['way of answering', 'mean error', 'the three seeds', 'right side of the 90th-percentile deadline', 'right side of the median deadline']} rows={TOTAL_ARMS.map(([arm, name]) => [name, `${err(SET, arm)} ms`, T0[arm].err.seeds.map(ms1).join(', '), `${p90(SET, arm)}%`, `${med(SET, arm)}%`])} />

<Prose>Read the error column first. The map is off by {err(SET, 'map')} ms, as much as giving everybody the average ({err(SET, 'average')} ms) to a tenth of a millisecond. One catch is off by {err(SET, 'catch')} ms. The catch pulled towards the average is off by {err(SET, 'catch_to_avg')} ms, and pulling towards the map instead changes that by less than {up1(Math.abs(diffs.mapMinusAvgErr.mean) + 0.04)} ms. <strong>So the map adds nothing to a total, alone or combined with a catch.</strong> A map built from group values says nearly the same number for everybody. People here differ by an SD of {T0.sdBetween.toFixed(0)} ms, and height and age account for under 1 ms of that.</Prose>

<Prose>The two deadline columns ask a yes/no question: will this person finish inside a deadline? The deadlines are the scored group’s own median (half finish inside it) and its 90th percentile. <strong>A rule that gives everybody one number scores 50.0% and 90.0% there by the way the deadlines are defined</strong>, and the map’s {med(SET, 'map')}% and {p90(SET, 'map')}% are the same effect: its values differ so little that nearly all fall on one side. So those two columns cannot show that the map equals the average. The error column does. For the catch pulled to the map against the catch pulled to the average, the difference is {signedPts(diffs.mapMinusAvgMedian.mean, 2)} ± {pts(diffs.mapMinusAvgMedian.half, 2)} points at the median deadline and {signedPts(diffs.mapMinusAvgP90.mean, 2)} ± {pts(diffs.mapMinusAvgP90.half, 2)} at the other. Here ± is half of a <a href={intervals}>95% t interval</a> over the three seeds.</Prose>

<H3>{"How much of this is our choice of setting"}</H3>

<Prose>The direction of the result depends on how much people differ, and we chose that. So here is the whole range: three medians of the unaccounted part and three spreads.</Prose>

<Table caption="One person’s total at nine settings: mean error in ms, and the share put on the right side of the 90th-percentile deadline, means of three seeds [ours]" headings={['unaccounted part: median, geometric SD', 'SD between people', 'error: the average for everybody', 'error: the map', 'error: one catch', 'error: catch pulled to the average', 'error: catch pulled to the map', 'deadline: one catch', 'deadline: catch pulled to the average']} rows={settings.map(k => [k === SET ? `${settingName(k)} (main)` : settingName(k), `${total[k].sdBetween.toFixed(1)} ms`, err(k, 'average'), err(k, 'map'), err(k, 'catch'), err(k, 'catch_to_avg'), err(k, 'catch_to_map'), `${p90(k, 'catch')}%`, `${p90(k, 'catch_to_avg')}%`])} />

<Prose><strong>One catch as read is not always better than knowing nothing.</strong> Where people differ by less than a catch wobbles ({choice.catchSd.toFixed(0)} ms), the average for everybody has the smaller error, and at the smallest spread the raw catch puts only {pct(Math.min(...rawLow))} to {pct(Math.max(...rawLow))}% of people on the right side of the 90th-percentile deadline, against 90.0% for the dullest rule. The catch pulled towards the average does not have that fault. It has the smallest error of the ways that do not use the map at every setting, and pulling towards the map instead changes it by at most {up2(spans.pullGapMs)} ms. At the 90th-percentile deadline it is equal to the dullest rule at the lowest spread and ahead of it elsewhere; at the median deadline it is ahead everywhere: over all nine settings and three seeds it is never below by more than 0.2 point{spans.pulledVsDullDeadline === 0 ? ', and in these runs it was never below at all' : ` (the largest shortfall is ${pts(-spans.pulledVsDullDeadline, 2)} point)`}. The map alone beats the average only on the median deadline and clearly only at the smallest spread ({pct(Math.min(...mapLow))} to {pct(Math.max(...mapLow))}% against 50.0; {pct(Math.min(...mapElsewhere))} to {pct(Math.max(...mapElsewhere))}% elsewhere), where height and age are a visible part of a small difference between people. Over all settings, seeds and both deadlines, pulling towards the map and pulling towards the average differ by at most {up1(100 * spans.pullGapPoints)} points.</Prose>

<Prose>So the answer to the first question: <strong>time the person, and pull the reading towards the group’s average.</strong> The map is not needed for it. But a total has no parts. To know <em>which</em> leg is long, something has to be read inside the route.</Prose>

<H2>{"5. Second question, the centre of the lesson: which one leg to read"}</H2>

<Prose>Suppose one leg could be made 20% shorter: which one would save the most time? That is the leg that is longest for this person, so the question is: <strong>which of the four legs is the longest?</strong> We do not claim that any leg can be shortened; the question only gives “longest” a use.</Prose>

<Prose>A <strong>reading</strong> is one measurement of one leg of one person, and it has an error. The ways of answering differ in how many readings they take and where.</Prose>

<ul>
<li><strong>Named parts, no sizes.</strong> The diagram of section 2. It cannot rank anything, so it picks at random.</li>
<li><strong>The map’s order, no reading.</strong> The map’s three group values, and the middle of the range for the muscle leg.</li>
<li><strong>One reading at a random leg</strong>, map values for the other three.</li>
<li><strong>One reading at the way in.</strong> The longest leg that the map knows <em>well</em>.</li>
<li><strong>One reading where the map says:</strong> at the leg whose value the map knows <em>least</em>. That is the muscle leg, known only as a range.</li>
<li><strong>Two readings:</strong> the least-known leg and its nearest contender, the way in.</li>
<li><strong>Four readings, no map.</strong> Read every leg and compare the readings as they are. This rival needs no map at all.</li>
<li><strong>Four readings, with the map.</strong> Read every leg and pull each reading towards its map value, strongly where the map is sure and hardly at all where it is not.</li>
</ul>

<Prose>The simulated cases, all [choice]. The group value of the muscle leg is drawn evenly from a range; the main range is 10 to 60 ms. A person’s own muscle leg lies around that value with an SD of {(100 * run.cv).toFixed(0)}% of it. A reading has an error with an SD of 2 ms. Ties are broken at random. <strong>The three nerve legs of the cases are drawn from the map, so for them the map is right by construction.</strong> The second table below makes it wrong on purpose.</Prose>

<MapKnowledgeFigure />

<Prose>The drawing shows what the map holds before any reading. The three nerve legs are short whiskers: the map knows each of them to about a millisecond. The muscle leg is a long dashed range. That is where one reading can change the answer.</Prose>

<PickFigure />

<Table caption={`Which leg is the longest: share of ${run.cases.toLocaleString('en-US')} cases right, muscle leg between 10 and 60 ms, reading error 2 ms [ours]`} headings={['way of answering', 'mean of three seeds', `seeds ${run.seeds.join(', ')}`]} rows={ARMS.map(([arm, name]) => [name, `${f(MAIN, arm)}%`, seeds(MAIN, arm)])} />

<Prose>Four things to read off. The diagram of named parts scores {f(MAIN, 'names')}%, which is chance for four legs. The map’s order alone scores {f(MAIN, 'order')}%: it always says “the muscle”, and it is wrong whenever the muscle leg happens to be short. One reading where the map says scores <strong>{f(MAIN, 'one_map_pick')}%</strong>, against {f(MAIN, 'one_random')}% for a reading at a random leg. And it is level with four readings combined with the map ({f(MAIN, 'four_blended')}%; the difference is {signedPts(diffs.pickMinusBlended.mean)} ± {pts(diffs.pickMinusBlended.half)} points). <strong>One reading at the right place is as good as four while the map’s well-known legs are right, as they are here by construction (the next table moves them). It is not better.</strong> Over all three ranges and three reading errors the single reading lies between {up1(-100 * spans.blendLow)} points below and {up1(100 * spans.blendHigh)} above the four combined readings.</Prose>

<Prose>The rival with no map, four raw readings, scores {f(MAIN, 'four_raw')}%: {pts(diffs.pickMinusRaw['0'].mean)} points behind the single reading here, at four times the measuring. It falls behind because it replaces three values the map knew to within about 1 ms by readings that are off by 2 ms.</Prose>

<Prose><strong>Why that leg?</strong> Because it is the one the map knows least, not because it is long. Reading the way in, the longest leg that the map knows well, scores {f(MAIN, 'one_afferent')}% at this setting, the same as reading nothing: the reading tells the map what it already knew.</Prose>

<H3>{"The condition: the map has to be right where it says it is sure"}</H3>

<Prose>Now make the map wrong. In the next table every true way in is longer, or shorter, than the map says, by the same amount for everybody. Everything else is as before.</Prose>

<Table caption={`The map made wrong: share of cases right, muscle leg 10 to 60 ms, reading error 2 ms, means of three seeds; last column from ${run.big.toLocaleString('en-US')} cases a row [ours]`} headings={['true way in, against the map', 'the map’s order, no reading', 'one reading, where the map says', 'two readings', 'four readings, no map', 'four readings, with the map', 'lead of one reading over four with no map']} rows={[-3, 0, 1, 2, 3, 6].map(s => { const k = `10|60|2|${s}`; return [s === 0 ? 'as the map says' : s < 0 ? `${-s} ms shorter` : `${s} ms longer`, `${f(k, 'order')}%`, `${f(k, 'one_map_pick')}%`, `${f(k, 'two')}%`, `${f(k, 'four_raw')}%`, `${f(k, 'four_blended')}%`, `${signedPts(lead(s))} points`]; })} />

<CurveFigure />

<Prose>The single reading leads the four raw readings by {pts(lead(0))} points when the map is right, by {pts(lead(1.5))} at 1.5 ms, and it is {pts(-lead(2))} points <em>behind</em> at 2 ms, {pts(-lead(3))} behind at 3 ms and {pts(-lead(6))} behind at 6 ms. With the way in 3 ms <em>shorter</em> than the map says it is {pts(-lead(-3))} points behind. Four raw readings never look at the map, so a wrong map cannot hurt them. Two readings stay between {pct(Math.min(...tableTwo))} and {pct(Math.max(...tableTwo))}% across the table ({pct(Math.min(...curveTwo))} to {pct(Math.max(...curveTwo))}% on the large samples of the drawing), and cost {pts(leg[MAIN].one_map_pick.mean - leg[MAIN].two.mean)} point when the map is right.</Prose>

<Prose>So the advice has a condition, and the two belong in one sentence. <strong>Take one reading where the map says, if the map’s well-known legs can be trusted to about 2 ms. If not, take two readings: the least-known leg and its nearest contender.</strong> About 2 ms is under two SDs of that leg between people.</Prose>

<Prose>This is not a far-off case. For your own felt catch, the way in on our map starts at a stimulus on the nerve, at a place the paper does not state, and your catch starts at the skin of the fingertip. The stretch between them is not timed by our sources. Whether it is under 2 ms is exactly the open point, and this page cannot settle it. Change the three settings below and watch which way of answering leads.</Prose>

<LegLab />

<div className="nanat-branch">
<p className="nanat-branch-head">Deeper: other ranges, other reading errors, another way to draw the unknown value, and a formula for one row. A first reading can skip to section 6.</p>

<Table caption="Other ranges and reading errors: share of cases right, means of three seeds, map right [ours]" headings={['muscle leg’s range, reading error', 'the map’s order, no reading', 'one reading, a random leg', 'one reading, where the map says', 'two readings', 'four readings, no map', 'four readings, with the map']} rows={legRowsOf([['10 to 120 ms, 2 ms', WIDE], ['10 to 60 ms, 2 ms (main)', MAIN], ['10 to 30 ms, 2 ms', NARROW], ['10 to 60 ms, 1 ms', '10|60|1|0'], ['10 to 30 ms, 1 ms', '10|30|1|0'], ['10 to 60 ms, 5 ms', '10|60|5|0'], ['10 to 30 ms, 5 ms', '10|30|5|0']], ['order', 'one_random', 'one_map_pick', 'two', 'four_raw', 'four_blended']).map(r => r.map((c, i) => (i ? `${c}%` : c)))} />

<Prose>With a wider range the map’s order is right more often, because the muscle leg is then usually the longest, and a reading has less left to gain: the single reading beats a random leg by {pts(diffs.pickMinusRandom[WIDE].mean)} points at 10 to 120 ms (seed by seed {diffs.pickMinusRandom[WIDE].seeds.map(v => pts(v)).join(', ')}; {pts(bigWide.one_map_pick - bigWide.one_random)} on {run.big.toLocaleString('en-US')} cases), by {pts(diffs.pickMinusRandom[MAIN].mean)} at 10 to 60 ms and by {pts(diffs.pickMinusRandom[NARROW].mean)} at 10 to 30 ms. With a coarse reading, error 5 ms, four raw readings fall {pts(leg['10|30|5|0'].one_map_pick.mean - leg['10|30|5|0'].four_raw.mean)} points behind the single reading at the narrow range; with a fine one, 1 ms, they are level.</Prose>

<Prose>We drew the unknown group value evenly over its range. Drawn evenly on the logarithmic scale instead, so that short values are commoner, the map’s order falls to {pct(legLog['10|60'].order.mean)}% at 10 to 60 ms, while the single reading keeps {pct(legLog['10|60'].one_map_pick.mean)}% and the four combined readings {pct(legLog['10|60'].four_blended.mean)}%. At the narrow range with that draw, a reading at the way in does help, by {pts(logGain)} points over reading nothing ({pct(legLog['10|30'].one_afferent.mean)} against {pct(legLog['10|30'].order.mean)}%): the map’s order is then usually wrong, and that reading corrects it. So “a reading at the way in helps nothing” is a statement about the main setting.</Prose>

<Prose>The row “the map’s order, no reading” needs no simulation. The rule always names the muscle. If the muscle leg’s group value is <M>{"G"}</M>, the muscle leg of a person is longer than the way in with probability</Prose>

<Equation>{`P(G) = \\Phi\\!\\left(\\frac{G - ${wayIn.cortex}}{\\sqrt{${wayIn.cortexSd}^{2} + (${run.cv}\\,G)^{2}}}\\right)`}</Equation>

<Prose>where <M>{"\\Phi"}</M> is the share of a <a href={distributions}>bell curve</a> that lies below a given number of SDs. The formula needs both legs to follow bell curves and to vary independently, and no third leg to be in contention; the other two legs are too short for that here. Averaged over the range it gives {pct(closedForm['10|120'])}%, {pct(closedForm['10|60'])}% and {pct(closedForm['10|30'])}% for the three ranges, against {f(WIDE, 'order')}%, {f(MAIN, 'order')}% and {f(NARROW, 'order')}% in the simulation.</Prose>
<p className="nanat-branch-end">End of the deeper part.</p>
</div>

<H2>{"6. Centimetres for timing, a fraction of a millimetre for depth"}</H2>

<Prose>The legs above were forgiving: nothing depended on knowing a length to the millimetre. Here is why, and then a question that is not forgiving.</Prose>

<Prose>In the second study the time from cortex to hand muscle grows with body height <Src id="cantone">Cantone and colleagues 2023</Src>: {hand.rootsToMuscle[2]} ms per centimetre for the leg below the roots and {hand.cortexToRoots[2]} for the leg above, {R.slope.toFixed(3)} ms per centimetre together; {(100 * R.belowRootsHand).toFixed(0)}% of the effect of height lies outside the spinal cord. For a muscle of the shin the figure is {R.footSlope.toFixed(3)} ms per centimetre, {(100 * R.belowRootsFoot).toFixed(0)}% of it below the roots. A rate like this, which turns one unit into another, is an <strong>exchange rate</strong>.</Prose>

<Prose>[ours] Set it beside the ruler’s rate. The body needs {R.heightMmPerMs.toFixed(0)} mm of height for one millisecond. The ruler needs {R.rulerMmPerMs.toFixed(2)} mm. The two differ by a factor of {R.ratio.toFixed(0)}: one millimetre on the ruler is worth {R.cmHeightPerRulerMm.toFixed(1)} cm of person. Height is a stand-in for the length of the route, not the length itself; nobody in that study measured an arm. {R.slope.toFixed(3)} ms per centimetre is {R.usPerMmHeight.toFixed(1)} microseconds per millimetre of <em>body height</em>, and it must not be read as a time per millimetre of nerve. A signal at {choice.nerveSpeed[0]} to {choice.nerveSpeed[1]} metres per second [choice, speeds for illustration] takes {R.usPerMmNerve[1].toFixed(0)} to {R.usPerMmNerve[0].toFixed(0)} microseconds for one millimetre of nerve. How fast a fibre conducts goes with how thick it is. Comparing the nerves of mammals, Hursh found the fastest speed of a nerve close to {hursh.slope} times the diameter of its largest fibres, metres per second for micrometres, over speeds from {hursh.range[0]} to {hursh.range[1]} m/s; later measurements bent away from a straight line <Src id="gasser">Gasser 1945, reporting Hursh 1939</Src>. By that factor our two speeds belong to the largest fibres of nerves about {(choice.nerveSpeed[0] / hursh.slope).toFixed(0)} to {(choice.nerveSpeed[1] / hursh.slope).toFixed(0)} µm thick [ours]. <a href={cells}>Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier</a> explains what makes a fibre fast.</Prose>

<RatesFigure />

<Prose>In the drawing the two millimetres are set on one scale: the ruler’s is a sliver beside the body’s.</Prose>

<Prose>To compare two kinds of precision, use one measure for both: the <strong>tolerance</strong>, the error that fills the room a question leaves. For timing, take as the room one SD of the cortex-to-muscle time between people of the same height, age and sex, {hand.cortexToMuscle[4]} ms. That table row has a slope of {hand.cortexToMuscle[2]} ms per centimetre, so an error in body height fills the room at {hand.cortexToMuscle[4]} ÷ {hand.cortexToMuscle[2]} = {(R.timingToleranceMm / 10).toFixed(1)} cm: <strong>{R.timingToleranceMm.toFixed(0)} mm</strong> [ours; the choice of room is ours].</Prose>

<H3>{"A question that forgives less than half a millimetre"}</H3>

<Prose>The outer sheet of the brain, the cortex, is a folded <strong>ribbon</strong> a few millimetres thick. Measured on MRI scans of {cortex.subjects} adults, its thickness averaged {cortex.mean} ± {cortex.sd} mm over the left hemisphere, measured at the crowns of the gyri, as the footnote of the paper’s table says; in one subject shown as an example, over 99% of the measurements lay between {cortex.within[0]} and {cortex.within[1]} mm <Src id="fischl">Fischl and Dale 2000</Src>. The paper does not say over what the {cortex.sd} mm is taken: sites, people or both. Suppose a point should lie in the middle third of that ribbon, counted from the surface. <strong>From here on this is geometry on those values, and nothing is said about any device, procedure or person.</strong> We take a ribbon {choice.ribbon} mm thick on average with a spread of {cortex.sd} mm from site to site, never under 1 mm or over 4.5 mm; treating the whole spread as one between sites is our choice [choice].</Prose>

<FoldFigure />

<Prose>In the drawing both tips are 1.25 mm deep: inside the shaded middle third at the 3.5 mm site, on the crown of a fold, below it at the 1.5 mm site, at the bottom of the groove [choice].</Prose>

<Prose>In a ribbon {choice.ribbon} mm thick the middle third is {(choice.ribbon / 3).toFixed(2)} mm wide, so a point aimed at its middle may be off by {R.ribbonTolerance.toFixed(2)} mm: half of the middle third’s width, which is {choice.ribbon} ÷ 6. That is the tolerance: <strong>{R.ribbonTolerance.toFixed(2)} mm of depth, against {R.timingToleranceMm.toFixed(0)} mm of body height for timing.</strong> Both rooms are our choices, so the two numbers show a difference of kind, not a measured ratio.</Prose>

<ToleranceFigure />

<RibbonFigure />

<Prose>The drawing shows why one depth for all sites is a poor rule: 1.25 mm is the middle of an average site and misses the middle third of a thin one. Now the same contest as before. The map’s way is one common depth for every site. The measuring way reads the thickness at the site and goes to half of it. Both are given the same placement error, an SD of 0.31 mm [choice]; the reading of the thickness has an error with an SD of 0.31 mm [choice], and in the lower rows it is also off by a fixed amount, upwards at half of the sites and downwards at the other half.</Prose>

<Table caption={`A point in the middle third: share of ${run.sites.toLocaleString('en-US')} sites hit, means of three seeds [ours, on chosen values]`} headings={['placement error for every arm, and how far the reading is off', 'one depth, 1.25 mm', 'the best single depth', 'half the reading at the site', 'half the reading, pulled towards 2.5 mm first']} rows={[['none; reading not off', '0|0'], ['SD 0.31 mm; reading not off', '0.31|0'], ['SD 0.31 mm; off by 0.3 mm', '0.31|0.3'], ['SD 0.31 mm; off by 0.5 mm', '0.31|0.5'], ['SD 0.31 mm; off by 0.6 mm', '0.31|0.6'], ['SD 0.31 mm; off by 0.7 mm', '0.31|0.7']].map(([name, k]) => [name, `${rib(k, 'fixed_125')}%`, `${rib(k, 'best_fixed')}% (${ribbon[k].bestDepth.toFixed(2)} mm)`, `${rib(k, 'half_reading')}%`, `${rib(k, 'half_pulled')}%`])} />

<Prose>With equal placement error, reading the site wins: {rib('0.31|0', 'half_reading')}% against {rib('0.31|0', 'best_fixed')}% for the best single depth ({signedPts(diffs.readingMinusBest.mean)} ± {pts(diffs.readingMinusBest.half)} points). Searching for the best single depth gains almost nothing over 1.25 mm, because what costs points is the spread from site to site, and no single depth removes that. The lead of the reading shrinks as the reading itself goes wrong. It is still {pts(ribbon['0.31|0.5'].half_reading.mean - ribbon['0.31|0.5'].best_fixed.mean)} point ahead when the reading is off by 0.5 mm and {pts(ribbon['0.31|0.6'].best_fixed.mean - ribbon['0.31|0.6'].half_reading.mean)} points <em>behind</em> at 0.6 mm. Pulled towards the average thickness first, it holds on a little longer: {pts(ribbon['0.31|0.6'].half_pulled.mean - ribbon['0.31|0.6'].best_fixed.mean)} points ahead at 0.6 mm and {pts(ribbon['0.31|0.7'].best_fixed.mean - ribbon['0.31|0.7'].half_pulled.mean)} behind at 0.7 mm. <strong>So here too the measurement wins, on a condition: the reading must be right to about half a millimetre.</strong> We read the thickness at the site, not an average for the person, because we treated the spread as one between sites.</Prose>

<DepthLab />

<Prose>One more caution about a single number. The same paper found the ribbon thicker on the crowns of the folds than in the grooves between them: {cortex.gyri} ± {cortex.gyriSd} mm against {cortex.sulci} ± {cortex.sulciSd} mm <Src id="fischl">Fischl and Dale 2000</Src>. Take a thick site and a thin one with those values [choice for the use]. At a common depth of 1.25 mm the point is in the middle third at {pct(sites2['1.25'].thick)}% of the thick sites and {pct(sites2['1.25'].thin)}% of the thin ones. At 1.10 mm the two are {pct(sites2['1.10'].thick)}% and {pct(sites2['1.10'].thin)}%. A gap between two kinds of site can belong to the chosen depth, not to the tissue.</Prose>

<H2>{"7. The answer"}</H2>

<Prose>The opening asked where the time of a felt catch went, and what a map of the route is good for. Three legs of the route are timed by our sources: {wayIn.cortex} ms in, {P.cortexToRoots.toFixed(2)} and {P.rootsToMuscle.toFixed(2)} ms out, {P.three.toFixed(1)} ms together for a person of {choice.height} cm. The hand’s muscle leg is timed by no source we read (only a thigh muscle’s is), and the rest of the catch is unaccounted. Of an example catch of {ex.toFixed(1)} ms, that leaves {rest.toFixed(1)} ms for the two together.</Prose>

<Table caption="What each way of knowing is good for, with the setting at which it was scored [ours]" headings={['question', 'what the map alone gives', 'what measuring alone gives', 'what to do']} rows={[
  ['How long will this person’s loop take?', `error ${err(SET, 'map')} ms, the same as giving everybody the average (${err(SET, 'average')} ms)`, `one catch as read: ${err(SET, 'catch')} ms; worse than the average where people differ by less than a catch wobbles`, `time a catch and pull it towards the group’s average: ${err(SET, 'catch_to_avg')} ms`],
  ['Which leg is the longest?', `named parts: ${f(MAIN, 'names')}%; the map’s order: ${f(MAIN, 'order')}%`, `four readings with no map: ${f(MAIN, 'four_raw')}%, and ${f('10|60|2|3', 'four_raw')}% when the map is 3 ms wrong`, `one reading where the map says (${f(MAIN, 'one_map_pick')}%), if the map’s well-known legs can be trusted to about 2 ms; if not, two readings, the least-known leg and its nearest contender (${f(MAIN, 'two')}%)`],
  ['Is a point at this depth in the middle third of the ribbon?', `the best single depth: ${rib('0.31|0', 'best_fixed')}%`, `half the reading at the site: ${rib('0.31|0', 'half_reading')}%; ${rib('0.31|0.6', 'half_reading')}% if the reading is off by 0.6 mm`, 'read the site, if the reading is right to about half a millimetre; the map gives the depth to start from and the tolerance'],
  ['How precisely must lengths be known?', `timing: ${R.timingToleranceMm.toFixed(0)} mm of body height fills the room`, `depth: ${R.ribbonTolerance.toFixed(2)} mm fills it`, 'ask for the tolerance before asking for the map'],
]} />

<Prose>The diagram of named parts is right about what connects to what, and it is how you find the papers; it carries no sizes, so it gives no time and scores chance on the second question. Timing owns the total. Four raw readings need no map and are the safer choice when the map may be wrong, at four times the measuring. The map’s part is to name the measurement worth making and the room it has to fit in.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy. <code>ladder.py</code> holds the arithmetic of sections 1 to 3 and 6. The three simulations are one program each, and <code>finals.py</code> runs all of them on the three final seeds and judges the rules written down before those seeds were opened; that takes about a minute. The <a href={files + 'README.md'}>README</a> lists every file and which numbers of this page it holds.</Prose>
<Program file="ladder.py" />
<Program file="which_leg.py" />
<Program file="total.py" />
<Program file="ribbon.py" />
<Program file="finals.py" />

<Prose>The final run ends with its six rules. “The leg the map picks” is the reading where the map says; “blended” is combined with the map.</Prose>
<Output file="finals.txt">{`SUCCESS LINES, fixed before the final seeds were opened
  1. reading the leg the map picks beats a random leg by at least 5 points, every range and seed (error 2 ms)
     10 to 120 ms: +6.0, +5.8, +5.6
     10 to 60 ms: +10.4, +12.4, +11.0
     10 to 30 ms: +29.6, +29.6, +29.7
     -> YES
  2. it is within 3 points of four readings blended with the map: lowest -1.2, highest +0.5 over 27 cells  -> YES
  3. main setting, median deadline: catch pulled to the map minus catch pulled to the average -0.05 points, 95 % t interval +/- 0.31; per seed -0.17, -0.05, +0.08  -> within 1 point: YES
  3. main setting, 90th-percentile deadline: catch pulled to the map minus catch pulled to the average +0.04 points, 95 % t interval +/- 0.18; per seed +0.13, +0.00, +0.00  -> within 1 point: YES
  4. reading at the site beats the best common depth, equal placement error: +11.2, +11.1, +11.2 points  -> YES
     half_reading first falls below the best common depth at a shift of 0.6 mm
     half_pulled first falls below the best common depth at a shift of 0.7 mm
  5. the pulled catch is never below the dullest rule by more than 0.2 point at either deadline (worst +0.000) and never worse in error (worst +0.000 ms)  -> YES
  6. with the map wrong by 3 ms, four raw readings lead the single reading on every seed: +1.1, +2.0, +1.9  -> YES

  ALL: YES`}</Output>

<Prose>Rule 1 was close at the widest range, as we wrote down before the run: on {run.big.toLocaleString('en-US')} cases the margin there is {pts(bigWide.one_map_pick - bigWide.one_random)} points, and a seed of {run.cases.toLocaleString('en-US')} cases can fall under 5 by chance. These three did not.</Prose>

<H3>{"What the first designs got wrong"}</H3>

<Prose>The first design of this lesson used a <em>seen</em> catch and explained it with the ladder of a <em>felt</em> one, and called what was left over “a decision step”. It scored “which leg is the longest” with one fixed value for the muscle leg and reported 100%: the cases were drawn from the map, so the map’s order could not be wrong. And it compared a reading of the ribbon at the site with a fixed depth after giving the errors to one side only. A second reading of the design found all three. The cue became a felt one, the muscle leg became a range, every arm got the same errors, and the tables above carry “by construction” where it still applies. Two sources were then withdrawn before the page was first published, the paper behind the muscle leg’s delay and the paper behind the ribbon’s thickness, because we could not read either a second time. Both have since been read again, and their values are back where they belong: the thigh muscle in section 3 and the ribbon in section 6. The hand’s muscle leg still has no source. The design record with every earlier number is kept with the lesson’s files.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>All four need paper and a calculator only. Each answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Faster nerves?"}</H3>
<Prose>After a week of practice a colleague catches the ruler at 152 mm where it used to be 193 mm. They say their nerves got faster. Work out the change in time. Then use the hand’s exchange rate from section 6 to say how much body height would produce the same change. What does that tell you about where the change is?</Prose>
<details><summary>Hint</summary><Prose>Use the second formula of section 1 for both distances, with distances in metres.</Prose></details>
<details><summary>Solution</summary><Prose>193 mm is 198.40 ms and 152 mm is 176.07 ms, so the change is 22.33 ms. At {R.slope.toFixed(3)} ms per centimetre that is 328 cm of body height. Nothing about the length of the route changed in a week, so the change is not in the three timed legs. It may be in the muscle leg or in the unaccounted part, and this page cannot tell those two apart.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The tolerance for the foot"}</H3>
<Prose>For a muscle of the shin, the second study’s row for the whole time from cortex to muscle has a slope of {foot.cortexToMuscle[2]} ms per centimetre of body height and an SD between people of {foot.cortexToMuscle[4]} ms. Taking one SD as the room, as section 6 did for the hand, how large an error in body height fills it? Is the foot more or less forgiving than the hand?</Prose>
<details><summary>Hint</summary><Prose>Divide the room by the slope, and mind the unit of the result.</Prose></details>
<details><summary>Solution</summary><Prose>{foot.cortexToMuscle[4]} ÷ {foot.cortexToMuscle[2]} = 18.7 cm, so 187 mm. That is more than the hand’s tolerance: the time grows faster with height for the foot, but the spread between people grows faster still.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A reading is not a placement"}</H3>
<Prose>At one site the ribbon is 2.0 mm thick. How far from the middle may a point lie and still be in the middle third? If you instead read the thickness and go to half of the reading, how wrong may the reading be? Why do the two answers differ?</Prose>
<details><summary>Hint</summary><Prose>Find the width of the middle third first. Then ask what halving does to an error.</Prose></details>
<details><summary>Solution</summary><Prose>The middle third is 2.0 ÷ 3 = 0.67 mm wide, so the point may be off by half of that, 0.33 mm. The rule “go to half of the reading” halves the reading’s error too, so the reading may be wrong by 0.67 mm. An error in reading a size is not the same thing as an error in placing a point, and the two must not be added as if they were.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. When is no reading enough?"}</H3>
<Prose>This task uses the formula in the deeper part of section 5. Suppose the muscle leg’s group value lies between 10 and 40 ms, every value equally likely. Without any reading, how often is “the muscle leg is the longest” right? And from which group value on is that rule right for 95% of people? You will need a table of the bell curve or a calculator that has it.</Prose>
<details><summary>Hint</summary><Prose>For the first part, work the formula out at a handful of evenly spaced values of the group value and average the results. For the second, the bell curve has 95% of its area below 1.645 SDs.</Prose></details>
<details><summary>Solution</summary><Prose>Averaging the formula over 10 to 40 ms gives 67.5%. The rule is right for 95% of people once the group value passes 25.9 ms, where the gap to the way in equals 1.645 times the combined spread. Below that value a reading of the muscle leg is worth taking.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Cantone and colleagues (2023), <a href="https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2023.1152204/full">Sex-specific reference values for total, central, and peripheral latency of motor evoked potentials from a large cohort</a>. How the way out is timed in people, and how height, age and sex enter.</li>
<li>Dziadkowiak and colleagues (2021), <a href="https://www.mdpi.com/2076-3425/11/8/1057">Myasthenia Gravis: An Analysis of Multimodal Evoked Potentials</a>. Read the methods and the control column of its third table for how the way in is timed at three stations.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026; Begovic and colleagues, Fischl and Dale, Gasser, and the paper of Dziadkowiak and colleagues on CIDP on 29 December 2026.</Prose>
<ul>
<li id="ref-dziadkowiak21">Dziadkowiak, Waliszewska-Prosół, Wieczorek, Bladowska, Budrewicz and Ejma (2021), <a href="https://www.mdpi.com/2076-3425/11/8/1057">Myasthenia Gravis: An Analysis of Multimodal Evoked Potentials</a>, <em>Brain Sciences</em> 11(8):1057. Methods and Table 3, control group of {wayIn.controls}: arrival {wayIn.plexus} ms at the plexus, {wayIn.cord} ms at the cervical cord, {wayIn.cortex} ± {wayIn.cortexSd} ms at the cortex, after electrical stimuli of the median nerve. The place of stimulation is not stated. Only the healthy controls are used.</li>
<li id="ref-dziadkowiak20">Dziadkowiak, Ejma, Wieczorek, Pec, Słotwiński, Budrewicz, Zimny and Koszewicz (2020), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7419376/">Abnormality of multimodal evoked potentials in chronic inflammatory demyelinating polyradiculoneuropathy (CIDP)</a>, <em>Neurological Sciences</em> 41(9):2495. Its table of evoked potentials, control group of {wayInAgain.controls} matched for age and sex: arrival at the cortex {wayInAgain.cortex} ± {wayInAgain.cortexSd} ms after a median-nerve stimulus. Only the healthy controls are used.</li>
<li id="ref-cantone">Cantone and colleagues (2023), <a href="https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2023.1152204/full">Sex-specific reference values for total, central, and peripheral latency of motor evoked potentials from a large cohort</a>, <em>Frontiers in Human Neuroscience</em> 17:1152204. Methods, and Table 1 read on the page image: the fitted coefficients for a hand muscle (first dorsal interosseous) and a shin muscle (tibialis anterior) in {people} people, {heightRange[0]} to {heightRange[1]} cm and {ageRange[0]} to {ageRange[1]} years; the time below the roots from magnetic stimulation over the seventh cervical or fourth lumbar vertebra; the time above them by subtraction.</li>
<li id="ref-begovic">Begovic, Zhou, Li, Wang and Zheng (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4274888/">Detection of the electromechanical delay and its components during voluntary isometric contraction of the quadriceps femoris muscle</a>, <em>Frontiers in Physiology</em> 5:494. Methods and Table 3: {muscleDelay.people} healthy young men, the rectus femoris of the dominant leg, knee bent {muscleDelay.knee}°, maximal voluntary isometric contractions made as fast as possible; delays from the electrical signal to the force {muscleDelay.emgForce} ± {muscleDelay.emgForceSd} ms, to the first fibre movement on ultrasound {muscleDelay.emgUs} ± {muscleDelay.emgUsSd} ms, to the vibration {muscleDelay.emgMmg} ± {muscleDelay.emgMmgSd} ms. The abstract lists the four component delays in another order; Table 3 and its sums fix which is which, and we follow Table 3. The range {muscleDelay.cited[0]} to {muscleDelay.cited[1]} ms is from its introduction, citing other studies. No hand muscle.</li>
<li id="ref-fischl">Fischl and Dale (2000), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC27146/">Measuring the thickness of the human cerebral cortex from magnetic resonance images</a>, <em>PNAS</em> 97(20):11050. Results and Table 1: {cortex.subjects} adults, left hemisphere; {cortex.mean} ± {cortex.sd} mm overall (the table notes that its values are taken at the crowns of gyri); {cortex.gyri} ± {cortex.gyriSd} mm in gyri and {cortex.sulci} ± {cortex.sulciSd} mm in sulci; over 99% of measurements between {cortex.within[0]} and {cortex.within[1]} mm in one subject.</li>
<li id="ref-gasser">Gasser (1945), <a href="https://www.nobelprize.org/uploads/2018/06/gasser-lecture.pdf">Mammalian nerve fibers</a>, Nobel lecture, page 37, read on the page images: Hursh’s comparison of the fastest speed of mammalian nerves with the diameter of their largest fibres, a regression line with a slope of {hursh.slope}, over {hursh.range[0]} to {hursh.range[1]} m/s; and, on the next page, the later finding that the true curve departs from a straight line. A report of Hursh’s work (1939), not that paper itself.</li>
<li>Standard acceleration of gravity, {choice.g} m/s²: exact by definition.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now trace a felt catch through its stations, name the three legs that are timed and the one that is not, and say what a catch leaves unaccounted and why your own catch caps your muscle leg. You can turn a ruler reading into a time. You can say which simple rival wins which question: for one person’s total, a catch pulled towards the average ({err(SET, 'catch_to_avg')} ms of error against {err(SET, 'map')} ms for the map, which is no better than the average for everybody); for the longest leg, four readings with no map reach {f(MAIN, 'four_raw')}%, and lead when the way in is 2 ms or more longer than the map says, or 3 ms shorter; for a point in the ribbon, a reading at the site ({rib('0.31|0', 'half_reading')}% against {rib('0.31|0', 'best_fixed')}%) until the reading is off by about half a millimetre. And you can state the map’s own part with its condition: one reading where the map says ({f(MAIN, 'one_map_pick')}%, as good as four combined with the map) if the map’s well-known legs can be trusted to about 2 ms; if not, two readings, the least-known leg and its nearest contender.</Prose>
<Prose>In one line: a map of the nervous system earns its place when it tells you which one thing to measure and how exact that measurement has to be.</Prose>
<Prose>Lessons that continue from here: <a href={signalling}>Neurons, Synapses & Neural Signaling</a> for what the signal on these legs is and what a recording of it sees; <a href={cells}>Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier</a> for why one leg is faster than another; <a href={senses}>Plasticity, Sensory Systems & Motor Systems</a> for the two ends of the route and for what may fill the unaccounted part; and <a href={unitsCircuits}>Physical Units and Circuit Foundations for Neural Engineering</a> for an electrode as a circuit, which this page left out on purpose.</Prose>
</section>
</div>,
};
