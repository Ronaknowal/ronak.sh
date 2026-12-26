import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChooseFigure, DialFigure, FreedomFigure, GapFigure, LevelsFigure, ShelfFigure, SquareFigure, StripsFigure, TraceFigure } from '../../components/lesson-labs/meta-split-reading-flow/MtsFigures.jsx';
import { ChooseLab, OverlapLab, SplitLab, WritersLab } from '../../components/lesson-labs/meta-split-reading-flow/MtsLabs.jsx';
import { Table, fixed, ink, num, signed } from '../../components/lesson-labs/meta-split-reading-flow/MtsShared.jsx';
import { mean } from '../meta-split-model.js';
import results from '../meta-split-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-split/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. */
const p = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
const gap = ([m, lo, hi], digits = 1) => `${signed(100 * m, digits)} (${signed(100 * lo, digits)} to ${signed(100 * hi, digits)})`;
const o = results.opening, ladder = results.ladder, floor = results.floors['stroke directions'], net = results.network, dial = results.dials, c = results.choose, half = results.half;
const at = name => ridge => mean(ladder['64'].all[name].map(w => w[results.ridges.indexOf(ridge)])), atBig = name => ridge => mean(ladder['264'].all[name].map(w => w[results.ridges.indexOf(ridge)]));
const verdict = ([, lo, hi]) => (lo > 0 ? 'raises the score' : lo > -0.01 && hi < 0.01 ? 'harmless here' : 'not settled');

export default { title: 'Meta-Train / Meta-Test Split', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mts-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Cards, ways, shots, support and query, as in Few-Shot Learning & N-Way K-Shot Setup; training, validation and test data, as in Cross-Validation & Hyperparameter Tuning.">Learn what a method must never have met before its exam, so that the score says something about truly new tasks. Build the overlaps on purpose, and measure what each one does.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 5, section 6 up to “Deeper”, and sections 7, 8 and 10. The parts marked “Deeper” can wait.</Prose>

<Prose>You run an archive of notebooks in unknown scripts. A program has learned from the past notebooks how to compare signs. In your test it looks splendid: it names {p(mean(o.promised))} of the drawings correctly. Then a new notebook arrives, in a script and a hand that nobody has met, and the program gets {p(mean(o.true))}. The simple rule that you used before, which has never learned anything, gets {p(mean(o.nothing))} on the same drawings. Nothing is broken. What was wrong with the test?</Prose>

<H2>{"1. The archive’s good test"}</H2>
<ShelfFigure />
<Prose>The test was made of cards. A card shows five signs, one drawing of each, and then the program is given other drawings of the same five signs, by other hands. For each it must say which of the five it is. This is a 5-way 1-shot task, as in <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>, and guessing gets 20%.</Prose>
<Prose>Every card in the test was freshly dealt. The program had never seen one of them. But look at what lay <em>on</em> them: signs from the past notebooks, the same signs and even the same drawings from which the program had learned. The cards were new. The signs were old acquaintances.</Prose>
<Prose>To see that this is the whole story, we made the signs ourselves, with a small program that puts pen strokes together and gives every writer steady habits. They belong to no real script and to no published collection. In a made-up world we can build the same archive twice. Both programs follow the same rule with the same setting, both learned from 64 signs with 20 drawings each, and both take the same exam. One had the exam’s drawings in its past. The other had 64 signs from other scripts, by other hands. That is the only difference, and it makes {p(mean(o.promised))} or {p(mean(o.true))}. (Averages over ten worlds, each with its own scripts and writers.)</Prose>
<Prose>In the words of <a href={topic('meta-learning-problem-formulation')}>Meta-Learning Problem Formulation</a>: each card is a <strong>task</strong>, the notebooks supply <strong>past tasks</strong> to learn from, and the archive wants to know how the program does on <strong>new tasks</strong>. The test had asked about past ones.</Prose>
<Prose>But this program is never trained on a card. It stores no list of signs. What, then, can it remember?</Prose>

<H2>{"2. What is carried over"}</H2>
<Prose>Our program compares. A query gets the label of the nearest example on its card. What it learned from the past is <em>how to measure</em> “near”. Here is the whole idea with two numbers for each drawing, say how far it leans and how wide it is.</Prose>
<Prose>All past signs were drawn by two people, Ann and Bo. Bo leans more: for every sign, his first number is 4 larger than Ann’s. In the second number the two only wobble a little. So around a sign’s own mean, the first number varies by 2 and the second by 1. A sensible ruler concludes: differences in the first number mean little, because the same sign varies there. It squares each difference and divides by the usual squared spread, 4 for the first number and 1 for the second.</Prose>
<Prose>Now a card with two examples, A at (0, 0) and B at (3, 3). Left, Ann drew the examples and Bo draws sign A. Right, two new people take their place, Cy and Di. They lean alike, but they differ in the <em>second</em> number.</Prose>
<TraceFigure />
<Table caption="Squared distances for both drawings of sign A" headings={['New drawing of A', 'Plain: to A', 'Plain: to B', 'Ruler: to A', 'Ruler: to B']} rows={[['by Bo, at (4, 0)', '16', '1 + 9 = 10, so B: wrong', '16/4 = 4', '1/4 + 9 = 9.25, so A: right'], ['by Di, at (0, 4)', '16', '9 + 1 = 10, so B: wrong', '16', '9/4 + 1 = 3.25, so B: wrong']]} />
<Prose>The ruler repaired Bo’s drawing and made Di’s worse than before. It did not learn how <em>people</em> differ. It learned how Ann and Bo differ. An exam with Ann and Bo reports a success; an exam with Cy and Di does not. The same can happen with signs: a ruler can stretch exactly those differences that tell the past signs apart.</Prose>
<H3>{"The same with 200 numbers"}</H3>
<Prose>For real drawings we start from a description that has learned nothing: how much ink edge runs in each of 8 directions, in each of 5 × 5 cells of the centred picture. These <strong>stroke directions</strong> are 200 numbers, and with the nearest example they are the “simple rule that you used before”. On top of them we put the <strong>learned ruler</strong>:</Prose>
<ol><li>From the past drawings only, collect in a table <M>{"\\mathbf{W}"}</M> how drawings vary around the mean of their own sign.</li>
<li>Add a bit of caution to every direction: <M>{"\\lambda"}</M> times the average spread. Then no direction counts as perfectly steady just because we have not seen it vary. This <M>{"\\lambda"}</M> is the <strong>ridge</strong>. A large one is cautious, a small one lets the ruler follow the past freely.</li>
<li>Stretch the numbers so that this variation is the same in all directions, and keep the 40 directions in which the means of the past signs differ most.</li>
<li>Scale the 40 numbers of each drawing to length 1. The nearest example answers.</li></ol>
<CodeBlock language="python" filename="from linear_map.py">{`means = features.mean(1)                                  # one row for each past sign
middle = means.mean(0)
within = (features - means[:, None]).reshape(-1, columns)
W = within.T @ within / (signs * (drawings - 1))
W += ridge * np.trace(W) / columns * np.eye(columns)
between = (means - middle).T @ (means - middle) / (signs - 1)
undo = np.linalg.inv(np.linalg.cholesky(W))               # makes the variation within signs even
size, direction = np.linalg.eigh(undo @ between @ undo.T)
best = np.argsort(-size)[:min(numbers, signs - 1)]
return middle, undo.T @ direction[:, best]`}</CodeBlock>
<Prose>This is called linear discriminant analysis. It is a formula: no network, no training steps, no luck of a random start. So whatever changes in the score later must come from the past drawings that we put in. And it is worth having: with a clean past of 264 signs it lifts the score from {p(mean(floor), 1)} to {p(mean(ladder['264'].score.clean), 1)}. (Raw pixels get {p(mean(results.floors['raw pixels']), 1)} and centred pixels {p(mean(results.floors['centred pixels']), 1)}.)</Prose>
<Prose>So a method can be led astray by the people and the signs of its past. Who and what, then, must be new in the exam?</Prose>

<H2>{"3. Write down tomorrow"}</H2>
<Prose>There is no answer without a second question: <em>how will the program be used?</em> Write that down first, in one sentence. For the archive: “Tomorrow it will read notebooks in new scripts, by new writers.” Then go through the <strong>units</strong> of the data. Here these are the sign, the script that it belongs to, and the writer. Each is new tomorrow, or it is not.</Prose>
<Prose>Whatever is new tomorrow must be new in the exam. We call a split <strong>clean for a use</strong> if no sign, script or writer that should be new has touched anything that was learned <em>or chosen</em> before the exam. A shared unit is at first only an <strong>overlap</strong>, a plain fact about the two sets. It becomes a <strong>leak</strong> when that unit will be new in use.</Prose>
<Table caption="The same overlap for two uses" headings={['Use tomorrow', 'New', 'Exam and past share the writers']} rows={[['notebooks from a new find: new script, new writers', 'sign, script, writer', 'a leak'], ['a lost volume by the abbey’s one scribe, whose hand you know, in another script', 'sign, script', 'no leak: tomorrow you will know this hand, too']]} />
<Prose>With signs down and writers across, the archive is a square. For the first use the past and the exam may share neither a row nor a column:</Prose>
<SquareFigure />
<Prose>This is the price: a drawing of a past sign by an exam writer may go to neither side. Why not use it? In the past it would bring the exam’s writer along, in the exam a past sign.</Prose>
<Prose>Splitting by object, patient or speaker instead of by single picture is an old rule; you may know it from <a href={topic('image-classification')}>Image Classification</a>, <a href={topic('medical-imaging-segmentation-detection-classification')}>Medical Imaging</a> or <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a>. What is different here is that the <em>classes</em> themselves have to be new, and their relatives and their makers perhaps too.</Prose>
<Prose>One border: a new script from the same source is a new task. A photograph of a street sign would be a different <em>kind</em> of task. How to test for that belongs to <a href={topic('meta-learning-evaluation-task-shift-adaptation-baselines')}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a>.</Prose>
<Prose>Past and exam make two groups. In the drawing there are three.</Prose>

<H2>{"4. Three groups of signs"}</H2>
<Prose>Our ruler has a dial, the ridge, and somebody has to set it. If we try six values and keep the one with the best exam score, the exam has been used to make the program. So we need a group in the middle:</Prose>
<Table caption="Three groups of classes" headings={['Group', 'What it may do', 'Name in papers']} rows={[['past signs', 'everything the method learns from', 'meta-train classes'], ['choosing signs', 'compare settings, decide when to stop', 'meta-validation classes'], ['exam signs', 'one score, at the end', 'meta-test classes']]} />
<Prose>This is the split of <a href={topic('cross-validation-hyperparameter-tuning')}>Cross-Validation & Hyperparameter Tuning</a>, one level up: there one keeps rows apart, here whole classes. Do not mix it up with support and query. Those are the two halves of <em>one card</em>, and all three groups have them:</Prose>
<LevelsFigure />
<Prose>How do we deal the signs into groups? Not sign by sign. Signs of one script share their strokes, and some differ in one stroke only. So we deal whole scripts, and for writers whole writers:</Prose>
<CodeBlock language="python" filename="from split.py">{`for unit in new:                                   # for example ["script", "writer"]
    values = np.asarray(table[unit])
    groups = share_out(values, sizes[unit], rng)   # past, choosing, exam: different units
    mine = np.empty(len(values), dtype="<U8")
    for name, members in groups.items():
        mine[np.isin(values, members)] = name
    part = mine if part is None else np.where(part == mine, part, "unused")
check(table, part, new)                            # refuses any unit found on two sides`}</CodeBlock>
<Output file="split.stdout.txt">{`12 scripts of 20 signs, 12 writers, 2880 drawings
new tomorrow: sign              past 1440, choosing 480, exam 960, unused 0
new tomorrow: script            past 1440, choosing 480, exam 960, unused 0
new tomorrow: writer            past 1440, choosing 480, exam 960, unused 0
new tomorrow: script and writer past 720, choosing 80, exam 320, unused 1760
scikit-learn, whole scripts:    past 1440, choosing 480, exam 960`}</Output>
<Prose>For one unit at a time, scikit-learn’s <code>GroupShuffleSplit</code> does the same; the last line used it twice. Mind its sizes: a <code>test_size</code> of 4 means four <em>groups</em>, not four rows. For two units at once we know no ready function there and use our own.</Prose>
<Prose>In the lab, change what will be new and how large the exam is. Two scripts and two writers are always kept to choose on. Where do the drawings go?</Prose>
<SplitLab />
<Prose>With new scripts <em>and</em> new writers, most of the archive falls away. That hurts, and people will ask whether it is needed. We have forbidden several overlaps now, all out of caution. Does each of them matter?</Prose>

<H2>{"5. One overlap at a time"}</H2>
<Prose>We keep one exam for everybody: 64 signs from 16 scripts, drawn by 20 writers. Then we make six past sets of equal size. The clean one shares nothing with the exam. Each of the others lets one thing back in.</Prose>
<StripsFigure />
<Prose>One name needs a word. Our scripts contain groups of four signs that differ in one stroke. If two of the four are in the exam and the other two in the past, we call them <strong>sibling signs</strong>.</Prose>
<Prose>We did this at two sizes. In the smaller version the 64 signs of the strip are the whole past. In the larger one 200 more signs, from ten further scripts, are added to every past set, so the overlap makes up only a quarter. Every sign in the past has 20 drawings. The ridge is chosen inside the clean past set, on scripts held back from it, and then used for all six. The score is the mean over <em>all</em> possible 5-way 1-shot cards of the exam, so no luck of dealing is left; and because all six rulers take the same exam, we look at differences within each world.</Prose>
<Prose>We fixed the words beforehand. An overlap <em>raises the score</em> if the 95% t interval of its difference over the ten worlds lies above 0. It is <em>harmless here</em> if the whole interval lies within one point of 0. Otherwise the matter is not settled. (The t interval is the one for a mean of few values: <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>.)</Prose>
<GapFigure />
<Table caption="Overlap minus clean, in points, mean and 95% t interval over ten worlds; 5 ways, 1 shot" headings={['What the past shares with the exam', 'In a quarter of the past', 'In all of the past', 'Reading, all of the past']} rows={results.arms.slice(1).map(a => [a, gap(ladder['264'].gap[a]), gap(ladder['64'].gap[a]), verdict(ladder['64'].gap[a])])} />
<Prose>Read the table from the bottom. If the exam’s very drawings lay in the past, the score rises by {fixed(100 * ladder['64'].gap['very drawings'][0], 1)} points when they are all of the past, and still by {fixed(100 * ladder['264'].gap['very drawings'][0], 1)} when they are a quarter. New drawings by other hands do not save the test: with the <em>same signs</em> the gain is {fixed(100 * ladder['64'].gap['same signs'][0], 1)} and {fixed(100 * ladder['264'].gap['same signs'][0], 1)} points. The ruler has stretched just those differences that tell these signs apart.</Prose>
<Prose>The other three did far less. <em>Sibling signs</em> and <em>writers</em> raise the score, too, at both sizes, but only by a point or less. (In a quarter of the past, the sibling signs fit two of our descriptions: above 0, and within one point of it.) The scripts did nothing that we can see: the whole interval lies within a point of 0 both times. That is a result, too. In these worlds, with 16 scripts or more in the past, new signs of a known script are as hard as signs of an unknown one, although they are put together from the same six strokes.</Prose>
<Prose>Try it yourself. Every line is one world. Set the ridge to its freest, and compare the very drawings with the clean past.</Prose>
<OverlapLab />
<Prose>Is this only a quirk of our ruler? We also trained the small network that you may know from <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a> on the 64 past signs (24 passes, 240 steps; we did not try longer training), once in each of six worlds, for three of the past sets. It scored {p(mean(net.score.clean), 1)} with the clean past, {p(mean(net.score['same signs']), 1)} with the same signs and {p(mean(net.score['very drawings']), 1)} with the very drawings. Without any training it gets {p(mean(net.score.untrained), 1)}. Same signs against clean is {gap(net.gaps['same signs'])} points, the very drawings against the same signs {gap(net.gaps['drawings over signs'])}: the same order as for the ruler, in every one of the six worlds. And look at what the leak would hide here. In these worlds the simple rule, which has learned nothing, gets {p(mean(floor.slice(0, 6)), 1)}. The clean network minus this rule is {gap(net['clean minus nothing'])} points: we cannot tell the two apart. The leaky exam makes the same network look like a triumph. (We had fixed no rule for this last comparison; we saw it when the results were in.)</Prose>

<H2>{"6. When a shared writer matters"}</H2>
<Prose>In section 2 a shared writer made all the difference. In section 5 shared writers were worth about a point. Did we make a mistake?</Prose>
<Prose>Look at the numbers of people. In section 2 the past held two writers, in section 5 twenty. So let us turn that dial. The exam never changes: 80 new signs, always drawn by the same two people. The past holds 360 other signs, drawn by <M>{"p"}</M> writers. Either the two examined people are among them, or two others take their place. We draw the people six times in each of ten fresh worlds. (Here the ridge is fixed at 0.1.)</Prose>
<DialFigure id="writers" label="Score with the examined writers in the past minus score without them, in points, by number of past writers." series={[{ key: 'writers', name: 'gain from having met the two writers', c: ink.past, shape: 'square' }]} />
<Table caption="Share right on the same exam, 5 ways, 1 shot, and the gap in points with its 95% t interval over ten worlds" headings={['Writers in the past', 'Examined writers among them', 'Never seen', 'Gap']} rows={results.steps.map((n, i) => [String(n), p(dial.writers.same[i], 1), p(dial.writers.other[i], 1), gap(dial.writers.gap[i])])} />
<Prose>With two past writers, having met the examined people is worth {fixed(100 * dial.writers.gap[0][0], 1)} points; with twenty, {fixed(100 * dial.writers.gap[4][0], 1)}. Why? With two writers the ruler learns how <em>these two</em> differ and takes it for how people differ. With twenty it has seen many of the ways in which a hand can vary, and what the examined pair adds shrinks to about a point. (With nothing learned the score is {p(mean(dial.writers.nothing), 1)}.)</Prose>
<Prose>More writers also mean more drawings here: two writers make 720, twenty make 7,200. Is it only that? We let twenty writers share out 720 drawings, so that two of them, picked at random, draw each sign. In nine of the ten worlds (we stopped when the computing time set for this was used up, whatever the scores) having met the examined pair was then worth {gap(results.people.gap)} points, and in the same worlds {gap(results.people['two people minus twenty'])} more with two writers. So here it is the number of people that counts, not the number of drawings.</Prose>
<Prose>The ruler itself can tell us. In its own units, the usual spread of a past sign is about 1. We measured the spread between two drawings of one <em>new</em> sign by the examined pair:</Prose>
<Table caption="Spread between the two examined writers, in the ruler’s units, mean over ten worlds" headings={['Writers in the past', 'If the pair was in the past', 'If it was new']} rows={results.steps.map((n, i) => [String(n), fixed(dial.writers['spread same'][i][0], 2), fixed(dial.writers['spread other'][i][0], 2)])} />
<Prose>With two past writers a new pair spreads by {fixed(dial.writers['spread other'][0][0], 2)}, far more than the ruler expects. Even the pair that was in the past has {fixed(dial.writers['spread same'][0][0], 2)}, because the ruler knows their other signs, not these. With twenty the two columns nearly meet, close to 1: the ruler now expects of strangers what strangers do.</Prose>
<Prose>In the lab you can watch this with two numbers for each drawing. Every person has a habit, a small shift that goes into each of their drawings. The amber outline is what the ruler takes for a usual difference. Start with two past writers and an examined pair that they have never seen, then add more. (The last line of the lab gives the mean over 60 deals of people.)</Prose>
<WritersLab />
<Prose>With two writers the outline is a thin needle. Whatever points out of the needle counts as a huge difference. Sometimes the strangers happen to differ along it, and all is well; press “Other people” a few times.</Prose>
<Prose>The same holds for scripts. In section 5 they were “harmless here”, with 16 scripts and more in the past. With only two past scripts, having met the examined ones is worth {fixed(100 * dial['scripts plain'].gap[0][0], 1)} points, and far more if each script brings something of its own, such as its paper (“Deeper: the same for scripts” shows both). So “harmless” belongs to a number of groups and to what each group has of its own. Ask two questions about any group that you are tempted to share: <em>how many of them does the past hold? And what does each have that the others lack</em>: a scanner, a paper, a microphone, a habit?</Prose>
<Prose><strong>Deeper: why few are dangerous.</strong> Suppose a habit simply adds a shift <M>{"\\mathbf{h}_w"}</M> to all drawings of writer <M>{"w"}</M>. Around each sign’s mean, what is left of the habits is <M>{"\\mathbf{h}_w - \\bar{\\mathbf{h}}"}</M>. These <M>{"p"}</M> shifts add up to zero, so they fill at most <M>{"p - 1"}</M> directions: with two writers one, with three a plane. In every other direction the ruler sees only wobble and stretches what it finds there. Real habits, and ours, bend a sign instead of shifting it, so take the form from this and not a formula.</Prose>
<H3>{"Deeper: the same for scripts"}</H3>
<Prose>Section 5 let the exam’s 16 scripts back in, and nothing happened. Is that the number again? We held the exam fixed once more, on new signs of two scripts, and let the past hold <M>{"p"}</M> scripts with ten signs each. Then we did it a second time with something that scripts often have in real collections: something of their own that is not a sign. Each script now comes on its own <strong>ruled paper</strong>, with lines at its own angle and distance.</Prose>
<DialFigure id="scripts" label="Score with the examined scripts in the past minus score without them, in points, by number of past scripts." series={[{ key: 'scripts plain', name: 'plain paper', c: ink.exam, shape: 'circle' }, { key: 'scripts ruled', name: 'each script on its own ruled paper', c: ink.wrong, shape: 'diamond', dash: '6 3' }]} />
<Prose>On plain paper a shared script gives {fixed(100 * dial['scripts plain'].gap[0][0], 1)} points when the past holds two scripts and {fixed(100 * dial['scripts plain'].gap[4][0], 1)} when it holds twenty. On ruled paper the gap is {fixed(100 * dial['scripts ruled'].gap[0][0], 1)} and {fixed(100 * dial['scripts ruled'].gap[4][0], 1)}: larger, and slower to go. (Averaged over 3, 5 and 10 scripts, ruled paper adds {gap(results['ruled minus plain'])} points.)</Prose>
<Prose>There is a second danger in having few scripts. If the past holds only two scripts, and not the examined ones, the plain-paper ruler minus nothing learned is {gap(dial['scripts plain']['other minus nothing'][0])} points. On ruled paper, with two, three and five scripts, it is {gap(dial['scripts ruled']['other minus nothing'][0])}, {gap(dial['scripts ruled']['other minus nothing'][1])} and {gap(dial['scripts ruled']['other minus nothing'][2])}. So at this ridge of 0.1 a past that is too narrow made the method worse than none. We had announced no rule for this; we noticed it in the finished table. (Here more scripts also mean more signs, ten for each script, so the two causes are not kept apart.)</Prose>

<H2>{"7. Choosing without looking at the exam"}</H2>
<Prose>We have to set the ridge, and also how many numbers the ruler keeps. Say we try six values for each, 36 settings in all, and keep the one with the best score. The best score <em>on what</em>? We had 120 past signs, drawn by 15 writers, and tried three yardsticks:</Prose>
<ul><li>the <strong>past drawings</strong> themselves, dealt as fresh cards;</li><li><strong>past signs by new hands</strong>: the same 120 signs, drawn by five writers who were not in the past;</li><li><strong>new signs</strong>: 80 signs from other scripts, by those five writers.</li></ul>
<Prose>Each yardstick chooses one setting. Then an exam tells the truth about these three: 240 further signs, drawn by five more writers. Nobody of them had drawn anything for learning or for choosing. (Ridges 0.0001, 0.001, 0.01, 0.1, 1 and 10; numbers kept 5, 10, 20, 40, 80 and 119; ten fresh worlds.)</Prose>
<ChooseFigure />
<Table caption="Mean over ten worlds, 5 ways, 1 shot" headings={['Chosen by the score on', 'Promised', 'True', 'True, minus nothing learned (points)']} rows={c.ways.map(w => [w, p(mean(c.promised[w]), 1), p(mean(c.true[w]), 1), gap(c[`${w} minus nothing`])])} />
<Prose>The past drawings promised {p(mean(c.promised['past drawings']))} and delivered {p(mean(c.true['past drawings']))}. Choosing on new signs delivered {p(mean(c.true['new signs']))}, which is better by {gap(c['new minus drawings'])} points. The first yardstick is not merely too high. It <em>points the wrong way</em>: it rewards a ruler for holding on to the past, so in every world it took the smallest ridge. More cards of the same kind would not have helped.</Prose>
<Prose>New hands on old signs are a step in the right direction, but the signs are still old. New signs beat them by {gap(c['new minus hands'])} points.</Prose>
<ChooseLab />
<Prose>This also explains part of the opening. The archive had chosen its ridge on the leaky exam, and that exam liked the freest rulers. On truly new signs the setting got {p(mean(o.true), 1)}. Chosen on scripts held back from a clean past, the same method gets {p(mean(o['chosen clean']), 1)}. So the leak did double harm: it hid the truth, and it led to a worse program.</Prose>
<H3>{"What does the middle group cost?"}</H3>
<Prose>Signs that you choose on are missing from the past. Suppose you own 160 signs and keep back 20, 40 or 80 for choosing. In our worlds the ruler learned from the rest then scored {['20', '40', '80'].map(b => p(mean(c.price[b]['without them']), 1)).join(', ')}. When the setting is chosen, you can learn once more from all 160 with that setting: {['20', '40', '80'].map(b => p(mean(c.price[b]['learned again from all']), 1)).join(', ')}. So with the same setting the kept signs were worth {gap(c.again['20'])}, {gap(c.again['40'])} and {gap(c.again['80'])} points. The price is small here, and learning again pays it back. Do this <em>before</em> you open the exam, and open it once.</Prose>
<Prose>And peeking? Suppose somebody tries all 36 on a small exam of 20 signs and reports the best score. On average it was {gap(c.peek)} points above the score, on the same small exam, of the setting that had been chosen beforehand on new signs. That is little, because 36 rulers of one kind are much alike. With thousands of different models it can be more; <a href={topic('cross-validation-hyperparameter-tuning')}>Cross-Validation & Hyperparameter Tuning</a> explains why the best of many scores is always flattering.</Prose>
<Prose>Is choosing on new classes always better? Not a law. Setlur, Li and Smith (2021) saved many states of one method during its training and ranked them by the score on held-back classes. On common benchmarks this order often differed from the order on the exam. Their reason: choosing classes and exam classes are two different fixed sets, so their tasks come from different distributions. Musgrave, Belongie and Lim (2020) found many papers on learned distances that had no held-out classes for choosing at all. The rule is a good start; whether your choosing classes resemble tomorrow’s still matters.</Prose>
<FlowCheck prompt="You keep 80 signs for choosing, but their 20 writers are also the exam’s writers. Tomorrow’s writers will be new. Is that a leak?"><Prose>Yes. The writers of the exam have touched a choice. How much it matters is another question: a single number such as the ridge can carry little of twenty people. But “it will be small” is a guess, until you have measured it.</Prose></FlowCheck>

<H2>{"8. What a leak looks like from outside"}</H2>
<Prose>Often you see only somebody’s report. A leak leaves traces. None of them is proof.</Prose>
<Prose><strong>New signs score as high as old ones.</strong> In our clean splits there was a step down. In section 7 the rulers chosen on past drawings fell, in every one of the ten worlds, on average from {p(mean(c.promised['past drawings']))} on their past to {p(mean(c.true['past drawings']))} on new signs. If a report shows no step, ask why. An innocent reason: the new classes are easy.</Prose>
<Prose><strong>More freedom keeps helping.</strong> Let the ruler follow its past more freely, by making the ridge smaller:</Prose>
<FreedomFigure />
<Prose>From ridge 1 to ridge 0.01 the leaked score rises by {gap(results.freedom['64']['very drawings'])} points. The clean one changes by {gap(results.freedom['64'].clean)}. The larger the freedom, the further the two drift apart. But look at the size of the past. This was with 64 past signs. With 264 the clean score changes by {gap(results.freedom['264'].clean)} points: with more data the freer ruler does no harm, and then this trace says nothing.</Prose>
<Prose><strong>What hardly works: looking for the leaked signs.</strong> We put half of the exam’s signs into a past of 264 signs and told nobody which. The score rose by {gap(half['mean gain'])} points. Can one find the 32 leaked signs, because they gained most? We took the 32 signs with the largest gain over nothing learned. Guessing would catch 16 leaked ones on average. We caught {Math.min(...half.hits)} to {Math.max(...half.hits)} in the ten worlds, {fixed(mean(half.hits), 1)} on average. That is a little better than guessing, and far from a list. Signs differ so much in difficulty that a small leak drowns in it.</Prose>
<Prose>So scores can raise a suspicion, but only the <em>lists</em> can settle it: which classes, which groups, which makers were on each side? Then look for near copies among the pictures themselves, because a drawing may have been saved again under a new name:</Prose>
<Output file="audit.stdout.txt">{`clean: nothing found (nearest pair 0.0124)
shared writers: 4 of 8 exam writers are also in the past (nearest pair 0.0232)
one drawing saved again under a new name: 1 exam pictures have a near copy in the past (nearest pair 0.0002)`}</Output>
<Prose>The number is the smallest mean squared difference between an exam picture and a past one. Such a search can find an overlap. It cannot show that there is none: two names for one writer, or one sign in two scripts, pass it unseen.</Prose>

<H2>{"9. Deeper: how known collections were split"}</H2>
<Prose>Published few-shot collections made different choices, and it pays to ask of each: what is new in its exam?</Prose>
<Table caption="How four collections keep classes apart" headings={['Collection', 'Rule', 'What it leaves']} rows={[
  ['miniImageNet, usual split', '100 classes of photographs, dealt at random: 64, 16 and 20', 'near relatives on both sides: pipe organ in the past, electric guitar in the exam'],
  ['tieredImageNet', '608 classes in 34 categories; whole categories are dealt: 20, 6 and 8', 'relatives are rarer, but not gone; its authors say so themselves'],
  ['Omniglot', '50 alphabets, of which 30 are background and 20 for evaluation; 20 drawers for each character', 'its page does not say whether the same people drew in both sets'],
  ['Meta-Dataset', 'ten collections. ImageNet is cut along a tree of meanings, 712, 158 and 130 classes; road signs and MSCOCO are kept for the exam alone', 'settings are chosen on ImageNet’s validation classes only']]} />
<Prose>Do relatives matter in photographs? Sbai, Couprie and Aubry (2020) kept the exam of miniImageNet and trained the same network on 64 other classes, drawn at random from ImageNet. The 5-way 5-shot score fell from 78.95 ± 0.24 to 75.48 ± 1.53. They see the correlation between the usual past and exam classes as the natural explanation. So an effect that was small for our sibling signs was three points there. The size of a leak does not carry over from one kind of data to another; measure it on yours.</Prose>
<Prose>Is keeping classes apart always right? Setlur, Li and Smith (2021) point out something subtle. If the past classes are a small fixed set and the exam classes another, then new tasks are <em>not</em> drawn from the same source as past ones, although most theory of meta-learning assumes this. For some uses, where the same classes come back, they recommend a split at the level of tasks instead. This does not contradict section 3. It is another way of saying: name the use first.</Prose>
<Prose>One more unit is easy to forget. If a program starts from a network that was trained elsewhere, the data of <em>that</em> training belong to the past, too. Lifchitz and colleagues (2020) removed six classes from miniImageNet because the network that they started from had met them in another collection, Places. Hu and colleagues (2022) take the milder view: such an overlap matters when you compare ways of <em>learning to learn</em>, and less when you only want a good classifier quickly. For very large pretrained models nobody may be able to list the classes; see <a href={topic('foundation-models-as-few-shot-learners')}>Foundation Models as Few-Shot Learners</a>. What the scores on such collections mean is the subject of <a href={topic('meta-learning-benchmarks')}>Meta-Learning Benchmarks</a>.</Prose>

<H2>{"10. Back to the archive"}</H2>
<Prose>What was wrong with the test? It asked about signs that the program had already met, and it had even been used to set the ridge. So its {p(mean(o.promised))} said how well the program knows the past notebooks. With the ridge chosen on held-back scripts and the exam on new scripts by new hands, the honest score of the method is about {p(mean(o['chosen clean']))}. That is far from {p(mean(o.promised))}, and clearly better than the {p(mean(o.nothing))} of the old rule. Learning from the past notebooks was worth it; the test had only said too much.</Prose>
<Prose>Before your next exam:</Prose>
<ol><li>Write one sentence about tomorrow. Which signs, which groups, which makers will be new?</li><li>Make three groups of classes by whole groups: to learn from, to choose on, for the exam. Every unit that will be new belongs to one of them only.</li><li>Count everything as past that touched the method: pretraining, settings, the moment you stopped.</li><li>If you must share something, say so. Say how many of them the past holds: what is harmless with twenty can be a leak with two. Measure it if you can.</li><li>Print beside the score what a method gets that has learned nothing from the past. Open the exam once.</li></ol>

<H2>{"Run it yourself"}</H2>
<Prose>The first program below splits an archive, the second builds the six past sets and scores them. The others, their output, the saved runs and the tests are listed in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="split.py" />
<Program file="overlaps.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1, 2, 3, 5 and 6 need only paper.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three uses — warm-up"}</H3>
<Prose>(a) A phone keyboard learns shorthand signs. Each phone serves one owner, and now and then the owner invents a new sign. (b) A museum has ten old scripts on show. Visitors copy a sign onto a tablet, and the tablet names it. (c) A school has its own alphabet of signs and adds a few new ones each year. A tool should know a new sign from one example, and every year other pupils write. For each, name the units (sign, script, writer) that must be new in the exam.</Prose>
<details><summary>Hint</summary><Prose>For each unit ask: will the program meet one tomorrow that it has never met?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The sign. The owner’s hand is known tomorrow, so it may be known in the exam; an exam with strangers would ask for something that no phone has to do. (Each phone is its own small archive. If a <em>new owner</em> should be served on the first day, the writer must be new as well.) (b) The writer. The signs of the ten scripts are the same tomorrow, so this is an ordinary classifier with a split by person. (c) The sign and the writer. The alphabet stays the same, so other signs of it may lie in the past; they even should, because tomorrow the school will have them, too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A ruler for voices — core"}</H3>
<Prose>Two numbers describe a spoken word: pitch and length. All past recordings are by Eva and Finn. For every word Finn’s pitch is 6 above Eva’s; their lengths only wobble, with a squared spread of 1. A card holds two words, A at (0, 0) and B at (6, 1). First, Finn says A and it lands at (6, 0). Then a stranger says A and it lands at (0, 2). Work out the ruler, and both answers with and without it. What would an exam with Eva and Finn have reported?</Prose>
<details><summary>Hint</summary><Prose>Around each word’s mean, the pitch deviates by 3 to each side.</Prose></details>
<details><summary>Solution</summary><Prose>The squared spreads are 9 and 1. Finn’s A: plain 36 to A and 0 + 1 = 1 to B, wrong. With the ruler 36/9 = 4 to A and 1 to B, still wrong. The stranger’s A: plain 4 to A and 36 + 1 = 37 to B, right. With the ruler 4 to A and 36/9 + 1 = 5 to B, right, but only just.</Prose><Prose>So here the exam with the past speakers looks <em>worse</em> than the exam with a stranger: Finn’s habit happens to point from A to B. A leak usually flatters, but it does not have to. What is wrong with a leaked exam is that it answers another question.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Count what is left — core"}</H3>
<Prose>A collection holds 24 bird species in 8 genera of three, and each species was recorded once by each of 15 recordists. Tomorrow both the genus and the recordist will be new. Of the genera, 4 are for the past, 2 to choose on and 2 for the exam; of the recordists 9, 2 and 4. How many recordings lie in each group, and how many in none? Someone suggests one genus to choose on, “to save data”. Why can you then not choose with 5-way cards?</Prose>
<details><summary>Hint</summary><Prose>Each group is a block: its species times its recordists.</Prose></details>
<details><summary>Solution</summary><Prose>Past 12 · 9 = 108, choosing 6 · 2 = 12, exam 6 · 4 = 24. Together 144 of 360; the other 216, 60%, are in no group. One genus has only three species, and a 5-way card needs five. Even two genera give little to choose on: six species make only six different sets of five.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Repair a splitter — coding"}</H3>
<Prose>To get more classes, a colleague gives every sign four versions, turned by 0, 90, 180 and 270 degrees, and counts each version as a class of its own. Then the classes are dealt out:</Prose>
<CodeBlock language="python" filename="turned.py">{`import numpy as np

def deal(signs, exam_share, rng):
    classes = [(sign, turn) for sign in range(signs) for turn in (0, 90, 180, 270)]
    order = rng.permutation(len(classes))
    cut = int(exam_share * len(classes))
    return [classes[i] for i in order[cut:]], [classes[i] for i in order[:cut]]

past, exam = deal(100, 0.2, np.random.default_rng(0))
print(len(past), len(exam), len({s for s, _ in past} & {s for s, _ in exam}))`}</CodeBlock>
<Prose>No class is on both sides. What is still wrong? Repair it and let the last number prove it. Keep 320 and 80 classes.</Prose>
<details><summary>Hint</summary><Prose>What does the last number count? Which unit should have been dealt?</Prose></details>
<details><summary>Solution</summary><Prose>The same sign lands on both sides in different turns. The faulty version prints <code>320 80 59</code>: of the 100 signs, 59 are shared. Deal the signs first and turn them afterwards.</Prose>
<CodeBlock language="python" filename="turned_repaired.py">{`def deal(signs, exam_share, rng):
    order = rng.permutation(signs)
    cut = int(exam_share * signs)
    turned = lambda group: [(int(s), turn) for s in group for turn in (0, 90, 180, 270)]
    return turned(order[cut:]), turned(order[:cut])          # prints 320 80 0`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Read a report — diagnosis"}</H3>
<Prose>“We trained on 80 classes and held back 10% of their pictures for validation. Validation kept rising, so we took the last epoch, number 200 of 200. On the 20 test classes we reach 94%, 5 ways, 1 shot. On the validation pictures it was 95%.” Name what may be wrong. Which one extra score would you ask for, and what would each outcome tell you?</Prose>
<details><summary>Hint</summary><Prose>What is new in the validation pictures, and what is not? Then compare the two scores.</Prose></details>
<details><summary>Solution</summary><Prose>The setting was chosen on new pictures of past classes, so it rewards holding on to past classes; and the best epoch is the last one, so nobody knows where the peak is. The two scores are strangely close: new classes are usually harder than past ones. That can be a trace of shared or closely related classes between the 80 and the 20, or of pretraining that had met the 20. It can also be innocent, if the 20 test classes are simply easy.</Prose><Prose>Ask for the score of a method that has learned nothing from the 80 classes, on the same test cards. If it is also near 94%, the test classes are easy and the training did little. If it is far lower, ask for the list of classes and of the pretraining data. An open list is worth more than any further score.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Weather stations — stretch"}</H3>
<Prose>There are no classes here. A task is one weather station: from its two weeks of readings a model should forecast its next days. You have 300 stations over five years. The model will be sold to places that never had a station. What are the units? What is a near relative? Design the three groups.</Prose>
<details><summary>Hint</summary><Prose>Two stations ten kilometres apart see the same storm on the same day.</Prose></details>
<details><summary>Solution</summary><Prose>The units are the station, its region and the time. Neighbouring stations are near relatives, because they share weather. So deal whole regions, with a gap between them that is wider than a storm. If the model will be used in the future, the time must be new as well: past regions in the first years, choosing regions later, exam regions in the last year. Readings of exam regions in early years, and of past regions in the last year, stay unused. Another acceptable answer keeps the time shared, if the product only fills in past weather. It must say so.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Overlap or leak? — coding"}</H3>
<Prose><code>audit.py</code> in the program folder lists every shared unit. Wrap it in a function <code>judge(past, exam, new)</code>, where <code>new</code> names the units that will be new tomorrow. It returns two lists, leaks and harmless-by-use overlaps. It should refuse an unknown unit. Test it with a pair that shares writers, once with <code>new=["sign", "script"]</code> and once with <code>new=["sign", "script", "writer"]</code>.</Prose>
<details><summary>Hint</summary><Prose>You need no picture for this: <code>np.intersect1d</code> on the unit columns is enough. A near copy of a picture is a leak for every use.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="judge.py">{`import numpy as np

def judge(past, exam, new):
    units = ("sign", "script", "writer")
    if not set(new) <= set(units):
        raise ValueError(f"unknown unit in {new}")
    shared = {u: len(np.intersect1d(past[u], exam[u])) for u in units}
    leaks = [f"{n} shared {u}s" for u, n in shared.items() if n and u in new]
    allowed = [f"{n} shared {u}s" for u, n in shared.items() if n and u not in new]
    return leaks, allowed

past = {"sign": [0, 1, 0, 1], "script": [0, 0, 0, 0], "writer": [0, 0, 1, 1]}
exam = {"sign": [7, 8, 7, 8], "script": [3, 3, 3, 3], "writer": [1, 1, 2, 2]}
print(judge(past, exam, ["sign", "script"]))             # ([], ['1 shared writers'])
print(judge(past, exam, ["sign", "script", "writer"]))   # (['1 shared writers'], [])`}</CodeBlock></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset: A Dataset of Datasets for Learning to Learn from Few Examples</a>. Section 3.1 and the appendix show how much thought goes into cutting ten collections.</li>
<li>Musgrave, Belongie and Lim (2020), <a href="https://arxiv.org/abs/2003.08505">A Metric Learning Reality Check</a>. What was left of the progress of a whole field when settings were chosen on held-out classes.</li>
<li>scikit-learn, <a href="https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data">Cross-validation iterators for grouped data</a>. The tools for keeping groups together.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026. Numbers from papers are quoted; none was run again here.</Prose>
<ul><li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">A Closer Look at Few-shot Classification</a>: the usual miniImageNet split of Ravi and Larochelle, 64, 16 and 20 classes.</li>
<li>Ren and colleagues (2018), <a href="https://arxiv.org/abs/1803.00676">Meta-Learning for Semi-Supervised Few-Shot Classification</a>: tieredImageNet, and the two musical instruments.</li>
<li>Lake, Salakhutdinov and Tenenbaum, <a href="https://github.com/brendenlake/omniglot">Omniglot</a>: page of the data set.</li>
<li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset</a>, sections 3.1 and 5.</li>
<li>Sbai, Couprie and Aubry (2020), <a href="https://arxiv.org/abs/2007.08872">Impact of Base Dataset Design on Few-Shot Image Classification</a>, section 4.1 and table 1.</li>
<li>Setlur, Li and Smith (2021), <a href="https://arxiv.org/abs/2102.11503">Two Sides of Meta-Learning Evaluation: In vs. Out of Distribution</a>.</li>
<li>Musgrave, Belongie and Lim (2020), <a href="https://arxiv.org/abs/2003.08505">A Metric Learning Reality Check</a>, sections 2.3 and 3.</li>
<li>Lifchitz, Avrithis and Picard (2020), <a href="https://arxiv.org/abs/2002.07522">Few-Shot Few-Shot Learning and the Role of Spatial Attention</a>, appendix A.</li>
<li>Hu and colleagues (2022), <a href="https://arxiv.org/abs/2204.07305">Pushing the Limits of Simple Pipelines for Few-Shot Learning: External Data and Fine-Tuning Make a Difference</a>, last discussion.</li>
<li>scikit-learn, <a href="https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupShuffleSplit.html">GroupShuffleSplit</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_meta_split.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the drawings and the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a sentence about tomorrow into the units that must be new; deal classes into three groups by whole relatives, and tell these groups from support and query; follow by hand how a writer’s habit gets into a learned ruler; say which overlaps raised a score in a controlled comparison, and when a shared writer or script is dangerous; choose a setting on new classes; and read the traces of a leak without taking them for proof.</Prose>
<Prose>In one line: whatever will be new tomorrow must be new in the exam, and must not have touched any choice made before it.</Prose>
<Prose>Lessons that continue from here: <a href={topic('episodic-training')}>Episodic Training</a> for learning from past cards, <a href={topic('meta-learning-evaluation-task-shift-adaptation-baselines')}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> for exams with tasks of another kind, and <a href={topic('meta-overfitting-when-meta-learning-helps')}>Meta-Overfitting & When Meta-Learning Helps</a> for methods that memorise their past.</Prose>
</section>
</div> };
