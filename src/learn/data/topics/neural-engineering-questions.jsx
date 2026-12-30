import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { acc, rounded, ZoomFigure, ArmFigure, ChainFigure, CochleaFigure, CutFigure, DbsFigure, DecadeFigure, InsideOutsideFigure, LookupFigure, RefuseFigure, ScoreFigure, SkinStimFigure, SphereFigure, SweepFigure, WalkFigure } from '../../components/lesson-labs/neuroeng-reading-flow/NeuroFigures.jsx';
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
const anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), signalling = topic('neurons-synapses-neural-signaling'), unitsCircuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), logs = topic('algebra-functions-exponentials-logarithms'), intervals = topic('hypothesis-testing-confidence-intervals'), neighbours = topic('k-nearest-neighbors-knn'), recruitment = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits');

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

export default {
  title: 'Neural Engineering: From Biological Questions to Engineered Systems',
  readTime: '~40 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neuro-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="None. This lesson opens the module. It counts in powers of ten; Algebra, Functions, Exponentials & Logarithms explains them.">Learn what an engineer has to get right about the nervous system before building on it, and meet the two plain rivals that every model in this module has to face: a chart of past cases, and one measurement with no model at all.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 without the parts marked “Deeper”.</Prose>

<Prose>Someone falls asleep on their own forearm during a film. They wake, reach for the mug on the table, and the hand will not close on the handle. By the time the kettle has boiled, it works again.</Prose>

<Prose>Ask three people why the hand would not close. The first presses on the muscle. It twitches, so the muscle works, and there the first person stops. The second has a chart of past arms and looks up the ones that behaved like this one. The third gives a small shock at a chosen place on the arm and times how long the muscle takes to answer.</Prose>

<Prose>All three answer the biologist’s question. The third also names things that could be built: something you set, something you measure, and a way the measurement can fool you. This lesson asks what such an answer has to get right. <strong>Nothing on this page is a claim about treatment.</strong> The clinic below is a simulation of ours, and its rules are printed in section 1. Figures from papers are given with the conditions under which they were measured. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named where it is used and listed under Technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<Prose>In brief, and it starts against the model. On cases of the kinds already in the chart, looking the arm up is enough. In our simulated clinic, look-up on the <em>times</em> of the replies names the blocked place in <strong>{pm(S.chart_times_400)}</strong> of cases. The best rule we built, which uses a model of how long a signal takes along the arm, reaches <strong>{pm(S.rule_predicted)}</strong>. World by world the difference is <strong>{diff(diffs.walkMinusChart)}</strong>: the model is very slightly <em>behind</em> the chart, and the whole interval lies below zero. Tapping the muscle scores <strong>{acc(S.no_model.mean)}</strong>. That is below the <strong>{acc(S.most_common.mean)}</strong> of always naming the commonest answer, so the answer with no model is, in the mean, worse than a guess. (The paired difference is {diff(diffs.tapMinusFloor)}, an interval that reaches zero, so the safe reading is: no better than a guess.) Here and below, ± is half of a <a href={intervals}>95% t interval</a> over {world.worlds} simulated worlds.</Prose>

<Prose>But the chart works only once somebody has chosen the right thing to write down. A chart that records only <em>whether</em> the muscle answered scores {acc(S.chart_answered_400.mean)}. Recording <em>when</em> it answered is worth about {points(diffs.chartWhenMinusWhether.mean)} points to the chart, or {points(diffs.chartWhenMinusWhetherOwn.mean)} once the yes/no chart gets its own search of neighbours, and about {points(diffs.walkWhenMinusWhether.mean)} to the rule; those last two figures were scored after the final run. What tells you to record the time is knowing how a reply can be faked. And at a place the records do not hold, every look-up scores .000, while a straight line fitted to the same records, told only that the places lie in order, reaches {pm(U.rival_line_400)}, and the rule with its model {pm(U.rule_predicted)}. The rest of the page takes these one at a time, and ends with four things an engineered answer owes and three real devices read against them.</Prose>

<H2>{"1. A chain of five links, and two ways to get a reply"}</H2>

<Prose>Between a shock and the mug stand five <strong>links</strong>, numbered <M>{"j"}</M> from the hand outwards: 1 the muscle, 2 the junction where nerve meets muscle, 3 the nerve in the forearm, 4 the nerve in the upper arm, 5 the root where the nerve leaves the spine. Together they are <strong>the chain</strong>. In an arm of our clinic at most one link is <strong>blocked</strong>: it passes at most {percent(world.blockPasses)} of what arrives. A test is one shock at one link, and what we record is when the muscle answers.</Prose>

<ArmFigure />

<Prose>Follow the drawing from the spinal cord outwards: the nerve leaves at the root, link 5, runs through the upper arm and the forearm, and ends on the muscle at the junction, shown enlarged below it. The shock here is at link 3. It can reach the muscle along the nerve, through links 2 and 1 (the blue arrow), or straight through the tissue of the forearm (the dashed arc). And it tests only the links between it and the muscle: the block marked at link 4 lies behind it.</Prose>

<Prose>A signal that starts at link <M>{"j"}</M> has to pass every link between there and the muscle. In our clinic it arrives after</Prose>

<Equation>{`t_j = ${world.baseLatency.toFixed(1)} + ${world.stepLatency}\\,(j - 1)\\ \\text{ms}`}</Equation>

<Prose>so {predicted(1)} ms from the muscle itself, {predicted(2)} ms from the junction, {predicted(3)} ms from the forearm, {predicted(4)} ms from the upper arm and {predicted(5)} ms from the root [choice]. These are the <strong>predicted times</strong>. A reply near its predicted time is a <strong>real reply</strong>: it shows that every link up to <M>{"j"}</M> carried the signal.</Prose>

<Prose>There is a second way to get a reply. A shock meant for the nerve in the forearm also spreads to the muscle beneath it. Then the muscle twitches after about {world.directLatency} ms, whatever the nerve did. That is a <strong>faked reply</strong>: it shows that the muscle works and nothing else. Both replies can arrive after one shock, and nothing in the record says which is which.</Prose>

<ChainFigure />

<Prose>The full rules of the clinic, all [choice]. A reply is seen if its size, after random variation (log-normal, {world.amplitudeNoise} on the log scale), is at least {world.threshold} of the size of an unblocked reply. Every time carries {world.latencyNoise} ms of random error. A shock at the forearm, the upper arm or the root also twitches the muscle directly with probability {world.directShare}. <strong>That {world.directShare} was picked by hand</strong>; section 2 shows what happens at other values. The records hold {world.records} past arms of five kinds in equal shares: nothing blocked, or a block at the muscle, the junction, the forearm or the root. They hold no arm with a block in the upper arm. Section 3 uses that gap.</Prose>

<Prose>Below is one arm at a time, drawn with those rules. Two rules read it. Both walk out from the muscle and name the first link that failed. The first counts any reply. The second counts a reply only inside the window around its predicted time.</Prose>

<WalkFigure />

<Prose>The drawing shows one such arm with its block at the root, read by both rules. Each row is one shock. Shocks at links 1 to 4 give a reply inside their windows. The shock at the root gives only the faked reply, far too early, and its window stays empty: the walk on predicted times stops there and names the root, while the walk on yes/no counts the early twitch as a reply and names nothing.</Prose>

<ClinicLab />

<Prose>Put the block at the root and step through a few arms. Whenever the shock at the root also twitches the muscle, a faked reply answers for a link that carried nothing, and the plain question says that nothing is blocked. Set the share to 0 and the two rules agree. In the lab a blocked link passes {(world.blockPasses * 50).toFixed(1)}% of what arrives, the middle of the clinic’s range. In the clinic a block that passes close to {percent(world.blockPasses)} can still let a reply through that is large enough to be seen, which is one reason why no rule there reaches 1.</Prose>

<H2>{"2. Who answers, and what they are asked"}</H2>

<Prose>Now many arms, and a score: the share of arms in which the blocked link is named correctly (an arm with nothing blocked counts as a kind of its own). Each of the {world.worlds} worlds draws its own {world.records} records, {world.validation} further arms for choosing settings, and {world.tests} test arms of the five familiar kinds. Every way of answering meets the same test arms. These {world.worlds} worlds are the final run, the finals for short: the ways of answering, their settings and three rules for judging the outcome were written down before the worlds were opened.</Prose>

<ul>
<li><strong>Tap the muscle, then stop.</strong> One shock at link 1. If the muscle is silent, name the muscle. Otherwise there is no answer, which counts as wrong. This is the rival with no model.</li>
<li><strong>Always the commonest answer.</strong> Name whichever kind was commonest among the {world.validation} earlier arms. This is the floor: the score of not looking at the arm.</li>
<li><strong>Look-up.</strong> Find the <a href={neighbours}>nearest past arms</a> in the records and give their commonest answer. The number of neighbours is chosen on the {world.validation} arms from the list {world.neighbourList.join(', ')}. The look-up reads either five yes/no values (did the muscle answer each shock?) or the times (for each shock: how many replies, the first time and the last time).</li>
<li><strong>Walk the chain.</strong> Go outwards from the muscle and name the first link that did not carry the signal. With yes/no, a link carried it if any reply came. With <em>predicted times</em>, it carried it only if a reply lies within {world.window} ms of <M>{"t_j"}</M>; we fixed that window after the pilot rounds and did not tune it on these worlds. With <em>one learned cut</em>, it carried it if a reply came later than a cut, one cut for all five links, chosen on the {world.validation} arms from {world.cutList.join(', ')} ms.</li>
<li><strong>A line fitted to the records.</strong> Count the links whose last reply came later than a cut. Fit a straight line from that count to the number of the blocked link, with “nothing blocked” written as 6. The line is told one thing about the arm: the links lie in order.</li>
</ul>

<ScoreFigure kind="seen" />

<Table caption={`Familiar kinds of arm: share located, ${world.worlds} worlds (seeds ${world.seedFirst} to ${world.seedLast}), ${world.tests} test arms each [ours]`} headings={['way of answering', 'mean ± 95% t half-width', 'lowest to highest world']} rows={familiarRows} />

<Prose>The two rows marked * were not in the final run. We scored them afterwards on the same arms, for the reasons given below. Every other row was fixed before the {world.worlds} worlds were opened.</Prose>

<Prose>Three things stand out. Look-up on times is at the top, level with the walk on predicted times and very slightly ahead of it, and {world.records / 4} records serve it as well as 6,400. The two ways that know nothing, tapping and the floor, sit near .2. Everything that asks only yes or no sits between .85 and .91, whoever does the answering, and so does the walk with one learned cut. The fitted line is the lowest of the ways that look at the whole arm.</Prose>

<H3>{"The centre of the lesson: two answerers, two questions"}</H3>

<Table caption={`Share of familiar arms located, ${world.records} records, ${world.worlds} worlds [ours]`} headings={['who answers', 'asked of each shock: did the muscle answer?', 'asked of each shock: when did it answer?', 'gain from asking when, paired by world']} rows={[
  ['look-up in the chart', pm(S.chart_answered_400), pm(S.chart_times_400), diff(diffs.chartWhenMinusWhether)],
  ['a rule that walks the chain', `${pm(S.walk_whether)} *`, pm(S.rule_predicted), `${diff(diffs.walkWhenMinusWhether)} *`],
]} />

<Prose>Read the table down its columns. The step from a poor answer to a good one does not come from changing who answers. It comes from changing what is asked of each shock. Asking <em>when</em> is worth about {points(diffs.chartWhenMinusWhether.mean)} points to the chart and about {points(diffs.walkWhenMinusWhether.mean)} to the rule. <strong>Knowing how a reply can be faked tells you what to measure, and after that both the chart and the rule do well.</strong> This is a statement about measurement. It holds for the model and for its plain rival alike.</Prose>

<Prose>Two cells need a note. In the final run the yes/no chart borrowed the number of neighbours that had been chosen for the chart on times. After reading the finals we gave it a search of its own on the same arms: {pm(S.chart_answered_own_k_400)}. With that, the gain from asking when is {diff(diffs.chartWhenMinusWhetherOwn)}, about {points(diffs.chartWhenMinusWhetherOwn.mean)} points and not {points(diffs.chartWhenMinusWhether.mean)}. The walk on yes/no was also scored after the finals; it has no setting to choose. Of the three rules written down before the finals, the third (asking when beats asking whether, with intervals apart) was judged on the chart alone.</Prose>

<H3>{"How much of this is our hand-picked setting"}</H3>

<Prose>All of it. The size of the gain is set by the share of shocks that also twitch the muscle, and we picked {world.directShare}. So here is the whole range, on five other worlds (seeds {world.sweepSeeds[0]} to {world.sweepSeeds[4]}; ± is now a 95% t interval over five).</Prose>

<SweepFigure kind="share" />

<Table caption="Share of familiar arms located as more shocks also twitch the muscle directly, five worlds [ours]" headings={['share of shocks that also twitch the muscle', 'look-up, yes/no', 'look-up, times', 'walk, predicted times', 'walk, one learned cut']} rows={share.map(r => [r.setting === world.directShare ? `${r.setting.toFixed(2)} (picked by hand)` : r.setting.toFixed(2), pm(r.chart_answered_seen), pm(r.chart_times_seen), pm(r.rule_predicted_seen), pm(r.rule_cut_seen)])} />

<Prose>At a share of 0 no reply can be faked, look-up on yes/no scores {acc(share[0].chart_answered_seen.mean)}, and the four ways lie within half a point of one another. At a share of 1 it scores {acc(share[share.length - 1].chart_answered_seen.mean)}. The two ways that use the clock properly stay near .99 across the whole range. So the claim of this section is not “the clock is worth 12 points”. It is: the clock is worth as much as there are replies that can be faked, and that share has to be stated beside the number.</Prose>

<H2>{"3. A place the records do not hold"}</H2>

<Prose>Now put the block in the upper arm, link 4. The records hold no such arm. Every way of answering meets the same {world.tests} such arms in each world.</Prose>

<ScoreFigure kind="unseen" />

<Table caption={`A block in the upper arm, which no record holds: share located, ${world.worlds} worlds [ours]`} headings={['way of answering', 'mean ± 95% t half-width', 'lowest to highest world']} rows={unseenRows} />

<Prose>Every <strong>look-up</strong> scores <strong>.000</strong>, with 100 records and with 6,400, on yes/no and on times. A look-up can only return an answer that is written in its records, and “upper arm” is not. More records of the old kinds do not change that.</Prose>

<Prose>That .000 is true of look-up only. Take the <strong>line fitted to the same records</strong>. It has never seen a block in the upper arm either, but it was told that the links lie in order, so three links answering late and two not means the fourth. It reaches <strong>{pm(U.rival_line_400)}</strong>. The walk on predicted times reaches <strong>{pm(U.rule_predicted)}</strong>.</Prose>

<LookupFigure />

<Prose>The drawing puts the two side by side. The records hold five kinds, and look-up can only hand one of them back. The fitted line reads the number of links answering late and knows only that the links come in order, so a new arm with three links late lands at the fourth.</Prose>

<Prose>So what reaches a case nobody has recorded is <strong>one assumption about structure, not a model</strong> as such. A line fitted to records carries that assumption most of the way. If you hear that everything built on past cases fails on a new kind of case, the careful statement is: look-up fails; a fitted rule that is told something true about structure need not.</Prose>

<Prose>What the model adds is narrow and exact: <strong>steadiness across both kinds of case</strong>. The walk on predicted times scores {acc(S.rule_predicted.mean)} on familiar arms and {acc(U.rule_predicted.mean)} at the new place, and its worlds stay within {range(U.rule_predicted)} there. The line scores {acc(S.rival_line_400.mean)} on familiar arms, {points(diffs.walkMinusLineSeen.mean)} points below the model. At the new place its worlds run from {acc(U.rival_line_400.lo)} to {acc(U.rival_line_400.hi)}, and the paired difference to the model is {diff(diffs.walkMinusLineUnseen)}.</Prose>

<Prose>Looking at the worlds one by one afterwards shows where the line’s unsteadiness sits. In the {lineHigh.length} worlds where its search kept a cut of 1.4 or 1.6 ms, the line scores {span(lineHigh)} at the new place. In the other {lineLow.length}, where it kept 1.2 ms or less, it scores {span(lineLow)}. We saw this after the finals; it is an observation, not a test.</Prose>

<Prose>One more caution about the two plain rivals that use a cut. Each has one cut for all five links. In this clinic the muscle’s own real reply comes at {predicted(1)} ms and a faked reply at {world.directLatency} ms, with {world.latencyNoise} ms of error on each, so one cut cannot keep the first and drop the second. That may be why the walk with a learned cut ({acc(S.rival_cut.mean)}) is no better than the walk on yes/no ({acc(S.walk_whether.mean)}), and in {cutZero} of {world.worlds} worlds its search kept a cut of 0, which <em>is</em> the yes/no rule. We did not test that explanation, and we did not give either rival a cut for each link. An independent check, which wrote these two rivals separately on another generator, reported .991 and .988 for the cut and .973 and .978 for the line, on familiar arms and at the new place. So read “steadiness” as a statement about the forms we ran.</Prose>

<CutFigure />

<Prose>In the drawing the shaded parts are the faked replies the cut keeps and the real ones it drops; moving the cut only trades one for the other.</Prose>

<H3>{"Deeper: a chart that may refuse"}</H3>

<Prose>A chart could at least say “I have nothing like this”. Ours refuses when the nearest record is further away than 95% of the records are from their own nearest neighbour. That rule was fixed before the finals, and it needs no example of a new kind of arm.</Prose>

<RefuseFigure />

<Prose>In the drawing the familiar arm has a record inside its ring and is answered; the new kind has none inside its ring and is refused.</Prose>

<Prose>With {world.records} records the chart then refuses <strong>{pm(U.refused_400)}</strong> of the arms with a block in the upper arm, at the cost of also refusing <strong>{pm(S.refused_400)}</strong> of familiar arms. With 100 records it refuses {pm(U.refused_100)} and {pm(S.refused_100)}; with 1,600, {pm(U.refused_1600)} and {pm(S.refused_1600)}. A refusal is still not an answer: the share located stays .000. And the figure depends on the rule. The same independent check, with a stricter rule (refuse what lies further than 99% of familiar validation arms) on other worlds, found 45% ± 18 refused at a cost of 1.4%. A right to refuse is set by the cost you allow on familiar cases.</Prose>

<H2>{"4. One ion to one spike"}</H2>

<Prose>Before setting any dial, an engineer needs the sizes, and before the sizes the things that have them. The drawing follows the chain from a hand down to one ion; each panel enlarges the ringed part of the one above it.</Prose>

<ZoomFigure />

<Prose>Start at the top. The arm reaches {choices.armLength.value} m from shoulder to hand [choice]. The muscle in the forearm is moved by nerve cells whose cell bodies sit in the spinal cord, drawn cut down the middle at the left: the ringed dot is one of them, a motor neuron, and its axon runs out through a root and down the arm in the nerve. The middle panel enlarges that one cell: its cell body, which the arithmetic below treats as a sphere {whole(choices.diameter.value, 1e6)} µm across [choice], the dendrites that receive its inputs, and the axon leaving towards the muscle. That 20 µm is a round size for the arithmetic, not a motor neuron’s: in cats, the studies gathered in one survey measured the cell bodies of spinal motor neurons at 25 to 90 µm across <Src id="caillet">Caillet and colleagues 2022, Appendix 1, table 3</Src>, so a real motor neuron is larger than the drawn sphere, and the ratios below are ours on the chosen size. The bottom panel enlarges a patch of the cell body’s membrane: a film two molecules thick with one channel open through it, a pore about 1 nm wide [choice], and one ion passing from outside to inside. Every spike of that cell is many such ions crossing, and every movement of the hand is many such spikes.</Prose>

<Prose>So the arm is {(choices.armLength.value / choices.diameter.value).toLocaleString('en-US')} cell bodies long, and a cell body is {(choices.diameter.value / choices.pore.value).toLocaleString('en-US')} pores across [ours]. Sizes this far apart are written in <a href={logs}>decades</a>, factors of ten. The chart below gives five quantities a bar each, from one ion crossing a membrane to a hand that moves; each runs over a different number of decades, and the distance bar runs between the two ends of the drawing above, the pore and the arm.</Prose>

<DecadeFigure />

<Prose>First the numbers from papers, each with its conditions. One ion with a single charge carries {constants.charge.value.toExponential(3).replace('e-19', ' × 10⁻¹⁹')} C, exact by the definition of the unit <Src id="nist">NIST CODATA</Src>. One open sodium channel conducts 20 pS and stays open about 1.0 ms; that was measured at 20 °C in a <strong>heart cell</strong>, not in a neuron, so here it stands for a size only <Src id="kunze">Kunze and colleagues 1985</Src>. Membrane holds {(constants.specificCapacitance.value * 1e6).toFixed(1)} µF of capacitance per cm², measured in three kinds of neuron <Src id="gentet">Gentet, Stuart and Clements 2000</Src>. A spike measured inside a cell is {mV(constants.insideSpike.value)} ± {mV(constants.insideSpike.half)} mV from threshold to peak in {constants.insideSpike.cells} regular-spiking cells of layer 5 of the cortex of wild-type mice at 22 to 24 °C, and {mV(constants.insideSpikeBursting.value)} ± {mV(constants.insideSpikeBursting.half)} mV in {constants.insideSpikeBursting.cells} bursting cells of the same layer <Src id="kuang">Kuang and colleagues 2022</Src>. A spike measured outside cells, on probes left in mouse cortex, is {whole(constants.outsideSpike.value, 1e6)} ± {whole(constants.outsideSpike.spread, 1e6)} µV from peak to peak, over {constants.outsideSpike.units} units in two mice (a unit is the spikes of one cell, picked out of a recording) <Src id="okun">Okun and colleagues 2016</Src>. One laboratory counts a motor nerve of the arm as normal above {constants.conductionFloor.value} m/s <Src id="cetiner">Çetiner Şeker and Bayrak 2026</Src>. And from a signal to the first electrical activity of a finger muscle took {whole(constants.reaction.value, 1e3)} ± {whole(constants.reaction.spread, 1e3)} ms in {constants.reaction.adults} adults <Src id="kennefick">Kennefick and colleagues 2014</Src>. That last figure belongs to a <em>simple</em> reaction: one known signal, one known reply, and a warning a fixed 1,500 ms before the signal (a fixed foreperiod).</Prose>

<Prose>Then five numbers we chose [choice]: a driving force of {whole(choices.drive.value, 1e3)} mV across one open channel; a cell body taken as a bare sphere {whole(choices.diameter.value, 1e6)} µm across; a spike that swings the membrane by {whole(choices.swing.value, 1e3)} mV; {choices.armLength.value} m from shoulder to hand; and about 1 nm for a pore. The 80 mV is the first measured spike above, to one digit.</Prose>

<SphereFigure />

<Prose>The rest is arithmetic [ours]; the drawing above holds the sphere and channel parts of it. One open channel passes {(L.current * 1e12).toFixed(2)} pA, so one opening moves {(L.perOpening * 1e15).toFixed(2)} fC, about {Math.round(L.ionsPerOpening).toLocaleString('en-US')} ions. The sphere has {(L.capacitance * 1e12).toFixed(1)} pF of capacitance, so swinging it by {whole(choices.swing.value, 1e3)} mV takes <strong>{pC} pC</strong>, about {(L.ionsPerSpike / 1e6).toFixed(2)} million ions. From shoulder to hand at {constants.conductionFloor.value} m/s takes {(armTime * 1e3).toFixed(1)} ms.</Prose>

<DecadeLab />

<Prose><strong>The charge is a floor.</strong> This sphere and this swing need at least {pC} pC. A real cell has more membrane than a bare sphere, and during a spike inward and outward currents overlap, so more charge crosses than the capacitance alone demands. How much more has been measured, in neurons taken from mice 14 to 20 days old and recorded at 37 °C: the sodium that entered during one spike was 1.24 ± 0.29 times the least that the cell’s own capacitance and swing demand in pyramidal cells of the cortex (mean ± SD, 8 cells), and about twice it in two kinds of fast-firing cell, 2.00 ± 0.61 in Purkinje cells of the cerebellum (7 cells) and 1.98 ± 0.55 in interneurons of the cortex (5 cells) <Src id="carter">Carter and Bean 2009</Src>. Every one of those ratios is above 1, which is what calling the capacitive charge a floor needs. The measured cells were not our sphere, so we do not multiply its {pC} pC by them. <a href={membrane}>Membrane Biophysics</a> shows the same overlap of currents at rest, and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> takes up the spike.</Prose>

<Prose>The count of channel openings is <strong>not</strong> a floor. It is the charge divided by what one opening carries, and that depends on the driving force we assumed:</Prose>

<Table caption={`Openings that would carry ${pC} pC, at four assumed driving forces [ours]`} headings={['driving force assumed', 'charge of one opening', 'openings']} rows={driveTable.map(d => [d.mV === whole(choices.drive.value, 1e3) ? `${d.mV} mV (this page’s choice)` : `${d.mV} mV`, `${d.femtocoulombs.toFixed(2)} fC`, Math.round(d.openings).toLocaleString('en-US')])} />

<Prose>So the sentence to keep is: at least {pC} pC, which is roughly a thousand openings at the drive chosen here. The word floor belongs to the charge and never to the count of {openings}.</Prose>

<Prose>The chart supports one inference, and it is about the voltage of a spike. Inside the cell it is about {whole(choices.swing.value, 1e3)} mV. Outside, it is about a hundred microvolts. Those are the same event, {decades.whereYouStand.toFixed(2)} decades apart. <strong>The same event has a different size depending on where you stand, so say where you measured.</strong> <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> explains why. Note also where the charge bar ends: at one spike. Nothing here adds up the charge of a movement.</Prose>

<InsideOutsideFigure />

<Prose>In the drawing one electrode, a glass pipette, has its tip inside the cell body, and one, a fine wire, stands just outside it; each trace carries its own scale bar: drawn to one scale, the outside trace would be a flat line.</Prose>

<H3>{"Deeper: what the voltage bar cannot say"}</H3>

<Prose>The greyed bar at the bottom of the chart runs from {whole(choices.drive.value, 1e3)} mV to {whole(choices.swing.value, 1e3)} mV, {decades.membraneVoltage.toFixed(2)} decades. Both ends are choices of this page, and both are voltages across the same membrane. An earlier draft read that bar as “voltage barely moves along the chain”. It compared one of our choices with another and found nothing.</Prose>

<Prose>The bar above it has two measured ends. With the 80 mV of the chart it is {decades.whereYouStand.toFixed(2)} decades; with the table’s {mV(constants.insideSpike.value)} mV it is {decades.whereYouStandExact.toFixed(2)}. Even “inside the cell” needs its convention. Those cells rest at {mV(constants.resting.value)} mV and fire at {mV(constants.threshold.value)} mV <Src id="kuang">Kuang and colleagues 2022</Src>, so from rest to peak the same spike is {(restToPeak * 1e3).toFixed(1)} mV [ours], not {mV(constants.insideSpike.value)}.</Prose>

<H2>{"5. Four things an engineered answer owes"}</H2>

<Prose>A biological explanation may end at a mechanism. An engineered answer goes on, because somebody will set its dial and act on its reading. This module asks four things of it. They are our frame for these lessons, not an established standard.</Prose>

<Table caption="The four obligations" headings={['obligation', 'what it asks for', 'on the arm that will not lift the mug', 'where this page meets it']} rows={[
  ['1. What the dial really does', 'the thing you set, with its unit, and everything it reaches', 'a shock at link j, in mA, reaches the nerve and also the muscle beneath it', 'the cochlear implant, section 6'],
  ['2. What else could produce the reading', 'the thing you measure, with its unit, and every other way to get it', `a twitch at ${world.directLatency} ms is a faked reply; a twitch near the predicted time is a real one`, 'our clinic, section 2'],
  ['3. Where the description stops, with a number', 'the condition under which the model no longer holds, as a figure', `predicted times lose ${points(speed[0].rule_predicted_seen.mean - speed[1].rule_predicted_seen.mean)} points when speed differs between people by 10%, and ${points(speed[0].rule_predicted_seen.mean - speed[2].rule_predicted_seen.mean)} at 20%`, 'only our own speed test, below. None of the three devices'],
  ['4. How it stops, and what remains after', 'what ends when the dial is set to zero, and what does not', 'one shock at a time; nothing runs between tests', 'deep brain stimulation, section 6, as an open question'],
]} />

<Prose>Before all four comes the question of the rivals: could a chart of past cases, or one measurement with no model, answer as well? Sections 2 and 3 asked it.</Prose>

<Prose>The third obligation is the one most often missing. None of the three devices in the next section comes with such a number in the sources we read. The one honest instance on this page is a test of our own rule. The walk on predicted times computes <M>{"t_j"}</M> from one delay per link, {world.stepLatency} ms, the same for everybody. So let the delay per link differ between people and see how far the description holds (five worlds, seeds {world.sweepSeeds[0]} to {world.sweepSeeds[4]}, share of faked replies {world.directShare}).</Prose>

<SweepFigure kind="speed" />

<Table caption="Share of familiar arms located as people differ in conduction speed, five worlds [ours]" headings={['spread of the delay per link between people', 'walk, predicted times', 'look-up, times', 'look-up, yes/no', 'walk, one learned cut']} rows={speed.map(r => [percent(r.setting), pm(r.rule_predicted_seen), pm(r.chart_times_seen), pm(r.chart_answered_seen), pm(r.rule_cut_seen)])} />

<Prose>With everybody alike the predicted times score {acc(speed[0].rule_predicted_seen.mean)}. At a spread of 10% they score {acc(speed[1].rule_predicted_seen.mean)}, which is already below look-up on plain yes/no. At 20% they score {acc(speed[2].rule_predicted_seen.mean)}, at 30% {acc(speed[3].rule_predicted_seen.mean)}. Look-up on times does not move. So the sentence our model owes is: <em>these predicted times hold while people conduct at the population’s speed; at a spread of 10% they have lost {points(speed[0].rule_predicted_seen.mean - speed[1].rule_predicted_seen.mean)} points and at 20%, {points(speed[0].rule_predicted_seen.mean - speed[2].rule_predicted_seen.mean)}</em>. That is what the third obligation looks like. It also says that predicted times are not needed here: the chart on times does the work and keeps doing it.</Prose>

<H2>{"6. Three engineered things"}</H2>

<Prose>For each device: what was assumed, what was measured, and what is still open, as the sources we read state them. These are reports from the literature, each from one paper.</Prose>

<H3>{"A cochlear implant"}</H3>

<Prose>The dial is current on one electrode inside the cochlea. The reading is what the listener reports hearing. <strong>Assumed:</strong> the cochlea is laid out by frequency, so each electrode can carry its own band of sound, one channel per electrode.</Prose>

<CochleaFigure />

<Prose>In the drawing the cochlea is coiled as it sits in the ear, about two and a half turns, with the array threaded in from its base; below, the same cochlea is drawn unrolled. Its base answers high frequencies, its apex low ones, and the contacts of the array lie along it. The assumption is that each contact acts on the band beside it. The cloud around the one active contact shows what the measurements below are about: its current reaches its neighbours’ bands as well.</Prose>

<Prose><strong>Measured.</strong> <a href="#ref-berg">Berg and colleagues (2019)</a> write that 5 to 10 independent channels “may be available” to recipients who have up to 12 to 22 electrodes. They attribute that to studies of 1997 to 2005, and add that the interaction between channels has been shown to span a third or more of the array. Their own listening study reports judged sound quality for music still improving up to 10 active electrodes, cites another group that found 22 active electrodes better than 12, and notes that recipients with pre-curved arrays may have more independent channels.</Prose>

<Prose><strong>Still open:</strong> how many independent channels a present device gives a particular listener. This device turns on obligation 1: the channels of neighbouring electrodes interact, so one electrode did not act on one band alone.</Prose>

<H3>{"Stimulating a muscle through the skin"}</H3>

<Prose>The dial is the amplitude and width of a pulse at an electrode on the skin. The reading is force and movement. <strong>Assumed</strong>, for the sake of the question: that a shock calls up the units of a muscle in the order a voluntary effort does.</Prose>

<SkinStimFigure />

<Prose>In the drawing the pad sits on the skin, above a layer of fat, and the muscle below it is cut across, so that its fibres show packed in bundles; it holds units of two sizes. A motor unit, boxed in the drawing, is one branch of the nerve, coming from a motor neuron in the spinal cord, and the fibres it drives: small units on thin branches, large ones on thick branches. The assumption is about which of them the current calls up first.</Prose>

<Prose><strong>Measured.</strong> <a href="#ref-arpin">Arpin and colleagues (2019)</a> state that the order under such stimulation is “still uncertain”. They set out two readings from earlier work: that the order is random or not selective, and that larger units, which give more force, come first, the reverse of a voluntary contraction. That paper did not itself measure the order.</Prose>

<Prose><strong>Still open:</strong> the order. It belongs to <a href={recruitment}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>. The open question is again of the first kind: what the dial really does.</Prose>

<H3>{"Deep brain stimulation"}</H3>

<Prose>The dial is a train of pulses at high frequency on an electrode in a chosen nucleus. The reading is the movement signs by which the device is set. <strong>Assumed.</strong> <a href="#ref-chiken">Chiken and Nambu (2014)</a> record that such stimulation “was originally considered to inhibit local neuronal elements”, and that the reason was a resemblance: stimulating a nucleus and making a lesion in it had been found to act alike.</Prose>

<DbsFigure />

<Prose>In the drawing the head is cut across from ear to ear, and the lead passes through a small hole in the skull and ends inside the nucleus, deep below the cortex. Signals come into the nucleus from above, from the same side of the brain, and leave it below, and the older reading above and the proposal below differ on what the pulses do to that passage.</Prose>

<Prose><strong>Measured, and proposed.</strong> The same authors propose something else: that stimulation “dissociates inputs and outputs” of the nucleus, so that signals no longer pass through it. They add that this may explain why stimulation and a lesion resemble each other. So the mechanism is under argument, with a definite proposal on the table.</Prose>

<Prose><strong>Still open, and the reason this device stands under obligation 4.</strong> It is tempting to write that a stimulator can simply be switched off. The paper we read makes no statement about switching off. What it does report is inhibition that outlasted the pulses, “sometimes over 100 ms after the end of stimulation”, and it adds that a similar inhibition after a train was also observed in patients. <strong>Stopping is itself a claim, and it needs a measurement:</strong> the moment the pulses end is not shown to be the moment their effect ends.</Prose>

<Table caption="Three devices against the obligations, as the sources read here state them" headings={['device', 'assumed', 'measured', 'still open', 'obligation it turns on']} rows={[
  ['cochlear implant', 'one electrode carries one band', '5 to 10 independent channels “may be available” with 12 to 22 electrodes; the same paper reports gains up to 10 electrodes', 'the number of independent channels for a given listener and a present device', '1. what the dial really does'],
  ['muscle stimulation through the skin', 'units are called up as in a voluntary effort', 'the order is “still uncertain”; two readings; not measured in that paper', 'the order', '1. what the dial really does'],
  ['deep brain stimulation', 'it inhibits the cells near the electrode', 'a proposal that input and output of the nucleus are separated; inhibition lasting over 100 ms after the pulses', 'what remains after the pulses end, and for how long', '4. how it stops, and what remains after'],
]} />

<H2>{"7. The answer"}</H2>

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

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy. The clinic and every way of answering are in the first program, the two fitted rivals in the second, and the final run over {world.worlds} worlds in the third. <code>worlds.py</code> repeats the final run and saves every world; that takes about two minutes. The <a href={files + 'README.md'}>README</a> lists every file and which numbers of this page each one holds.</Prose>
<Program file="clinic.py" />
<Prose>How to read <code>clinic.py</code>. <code>predicted_time(j)</code> is the equation for <M>{"t_j"}</M> above: {world.baseLatency.toFixed(1)} ms, plus {world.stepLatency} ms for each link beyond the muscle. <code>walk</code> goes out from the muscle, link 1 to link 5, and returns the first link whose replies a rule does not accept, or 0 if every link passes. The two rules differ only in what they accept. <code>rule_predicted</code> accepts link j if a reply came and its first or last arrival lies within <code>window</code>, {world.window} ms, of <code>predicted_time(j)</code>: the window described above, fixed and not learned. <code>rule_cut</code> accepts link j if a reply came later than one cut, the same cut for every link; with the cut at 0 it is the walk on yes/no. The look-up, <code>knn</code>, scales each column by the past cases and lets the k nearest past arms vote. The same kind of vote is offered by scikit-learn as <code>KNeighborsClassifier</code> (Euclidean distance and equal weights by default); not run here, so we do not claim it gives the same answers as <code>knn</code>.</Prose>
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
<details><summary>Hint</summary><Prose>For the second obligation, ask how the sensor could move without any nerve taking part. For the third, use a time from section 4.</Prose></details>
<details><summary>Solution</summary><Prose>One good answer. Dial: the amplitude of the vibration (mm, or m/s²) and its frequency (Hz) and length (ms); it reaches the skin of the wrist, and also the bones and tendons, and through them the fingertip. Reading: displacement of the fingertip (mm) against time (ms). Other ways to get it: the vibration shakes the sensor directly, which is this device’s faked reply; the person moves for another reason; the person expects the vibration. Where it stops: a movement much sooner than a reaction can be is not a reply through the nerves. In one study a simple reaction took 185 ms to reach the muscle, so the maker owes the time below which a movement is not counted, and the share of trials lost that way. How it stops: the vibration ends when the motor stops; whether the skin’s response to the next vibration is changed for a while has to be measured. None of this can be read off the maker’s sentence, which is the point.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Turning the count into a floor"}</H3>
<Prose>The charge of a spike is a floor on this page and the count of openings is not. What would you have to know about one opening for the count to become a floor as well? Which of the page’s choices would that replace? Would the floor on the count be above or below 905, and why?</Prose>
<details><summary>Hint</summary><Prose>A count is charge divided by charge per opening. To bound a quotient from below, bound its divisor from above.</Prose></details>
<details><summary>Solution</summary><Prose>The count is at least the least charge divided by the <em>most</em> that one opening can carry. So you need a ceiling on the charge of one opening in that cell during a spike: the largest driving force that occurs, and how long an opening lasts there. That replaces the chosen 50 mV, and the heart-cell channel with it. A ceiling is larger than a typical value, so the floor on the count lies below 905. As an illustration only: if the drive never passed 110 mV and openings lasted 1.0 ms, the table of section 4 would give at least 411. We did not find a source for that ceiling, so this page states no floor on the count.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A sixth link"}</H3>
<Prose>The clinic adds a sixth link above the root, the spinal cord, numbered 6. No record holds a block there. What time do the chain’s rules predict for a reply from link 6? The fitted line of section 2 writes “nothing blocked” as 6: what goes wrong now, and what would you write instead? What would a look-up need in order to name link 6?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 1 with <M>{"j = 6"}</M>. Then ask which two kinds of arm would share one number.</Prose></details>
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
<Prose>You can now state the four obligations of an engineered answer and say which of them a described device meets. You can tell a faked reply from a real one by its time, and say why that choice of measurement helps a chart as well as a rule. You can place one ion, one spike and one reaction on a chart of decades, and say which bars have measured ends and which are two choices. You can say why the charge of a spike is a floor and the count of openings is not. And you can name what the plain rivals do without any model: look-up on times scored {acc(S.chart_times_400.mean)} on familiar arms, level with the model and slightly ahead; tapping the muscle scored no better than the floor; and a fitted line reached {acc(U.rival_line_400.mean)} at a place no record holds, where every look-up scored .000.</Prose>
<Prose>In one line: before a device is built on a model, the model has to be right about what the dial does, what else could produce the reading, where it stops and how it stops; and first it has to be shown that a chart of past cases would not do as well.</Prose>
<Prose>Lessons that continue from here: <a href={anatomy}>Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways</a> for what is where and how long each leg of a route takes; <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> for the spike as an event and for what a recording sees; <a href={unitsCircuits}>Physical Units and Circuit Foundations for Neural Engineering</a> for a shock and an electrode as a circuit; <a href={membrane}>Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance</a> for where the capacitance and the driving force come from; and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> for the spike as a mechanism.</Prose>
</section>
</div>,
};
