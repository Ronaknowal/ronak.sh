import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BatchFigure, FightFigure, MatchFigure, NearFigure, PullFigure, Runs, ShotUsesFigure, looks, simple } from '../../components/lesson-labs/episodic-reading-flow/EpiFigures.jsx';
import { DealLab, FightLab, PullLab } from '../../components/lesson-labs/episodic-reading-flow/EpiLabs.jsx';
import { Key, Table, fixed, ink, signed } from '../../components/lesson-labs/episodic-reading-flow/EpiShared.jsx';
import { mean } from '../episodic-model.js';
import results from '../episodic-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/episodic/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. */
const { runs, floors, differences, loss, settings } = results;
const p = (v, digits = 1) => `${fixed(100 * v, digits)}%`;
const at = (c, way, exam = '20-way 1-shot') => p(mean(runs[c][way][exam]));
const floor = (name, exam = '20-way 1-shot') => p(mean(floors[name][exam]));
const gap = (name, digits = 1) => { const [m, h] = differences[name]; return `${signed(100 * m, digits)} ± ${fixed(100 * h, digits)}`; };

/* How the drawings of sections 6 and 8 are filled. */
const ladder = [['three 5-way cards, 1 + 7', 'bare', '5-way'], ['one 15-way card, 1 + 7', 'side', '15-way'], ['one 30-way card, 1 + 3', 'side', '30-way'], ['one 60-way card, 1 + 1', 'bare', '60-way']];
/* A difference said the other way round: how far the second one leads. */
const lead = name => { const [m, h] = differences[name]; return `${fixed(-100 * m, 1)} ± ${fixed(100 * h, 1)}`; };
const onExam = (c, exam) => { const [m, h] = results.gaps[c][exam]; return `${signed(100 * m, 1)} ± ${fixed(100 * h, 1)}`; };
const column = { shape: 'square', c: ink.names }, average = { shape: 'circle', c: ink.cards };
const switches = [['stored column, 5 on the card', 'side', 'names of the 5 on the card', column], ['class mean, 5 on the card', 'bare', '5-way', average], ['stored column, all 360', 'bare', 'names', column], ['class mean, 60 on the card', 'bare', '60-way', average]];
const axis = (exam, rows = ladder) => { const all = rows.flatMap(([, c, k]) => runs[c][k][exam]), lo = Math.floor(20 * Math.min(...all)) / 20, hi = Math.ceil(20 * Math.max(...all)) / 20; return { xs: [lo, hi], ticks: Array.from({ length: Math.round((hi - lo) / 0.05) + 1 }, (_, i) => lo + 0.05 * i) }; };

export default { title: 'Episodic Training', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="epi-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The N-way K-shot exam, as in Few-Shot Learning & N-Way K-Shot Setup; past tasks, new tasks and query examples, as in Meta-Learning Problem Formulation; softmax and cross-entropy, as in Entropy, Cross-Entropy & KL Divergence.">Learn two ways to train a network that will meet new classes, what really differs between them, and how to compare them fairly.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7, 9 and 11. The parts marked “Deeper” can wait; nothing on that route needs them.</Prose>

<Prose>You are new at a spice stall. Tomorrow five jars arrive that you have never smelled. You will get one sniff of each. Then customers hand you pinches and ask which jar they came from. Tonight you may practise in the store room, with 360 known spices and 20 samples of each. One friend says: practise what you will be asked. Put five jars on the table, sniff each once, guess the pinches, then start again with five others. Another friend says: learn all 360 by name, for whoever can do that has a good nose. Who is right about tomorrow?</Prose>

<H2>{"1. Two ways to practise"}</H2>
<Prose>Neither friend claims that you will need tonight’s 360 names tomorrow. Tomorrow’s jars are new. What you take along is only a trained nose.</Prose>
<Prose>For a network the nose is an <strong>encoder</strong> <M>{"f_\\theta"}</M>: it turns a picture into a list of numbers, here 128. Tomorrow’s test is the card of <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>: <M>{"N"}</M> new classes (ways), <M>{"K"}</M> examples of each (shots), and queries to be named. The rule for answering stays fixed in this whole lesson. Average the examples of each class, scale all vectors to length 1, and give the query the label of the <em>nearest class mean</em>. So only one thing is open: how the encoder was trained.</Prose>
<ul><li><strong>Episodic training</strong> follows the first friend. It deals small exams, called <em>episodes</em> or cards, from the past classes and trains on their queries.</li>
<li><strong>A plain classifier</strong> follows the second. It learns to name all past classes at once. Afterwards its list of names is thrown away and the encoder is kept.</li></ul>
<Prose>A nose cannot be sent with a web page, so our experiments use drawn signs: a sign is a spice, a drawing is a sample. The signs are the made-up ones of the few-shot lesson. There are 360 past signs from 18 scripts, drawn by 20 writers each. New signs come from other scripts.</Prose>
<Prose>One warning before the friends begin: a method without a network is hard to beat here. It describes each drawing by the slants of its lines and calculates one <em>learned linear map</em> from the past signs. With 20 new signs and one example of each it names {floor('stroke directions + linear map')} of the queries correctly. That is more than either friend reaches in our first round. Section 9 explains the method and sets it beside them.</Prose>
<Prose>Cards or names: what differs in one evening’s practice?</Prose>

<H2>{"2. One batch, two lessons"}</H2>
<Prose>Take 120 drawings: 15 past signs, 8 drawings of each. Both friends can use them.</Prose>
<BatchFigure />
<Prose>As a naming lesson, each drawing must be told apart from all 360 names. For each past sign the classifier stores a column of 128 numbers, which is learned slowly along with the encoder. As cards, the 120 drawings become three small exams of five signs. On each card one drawing of a sign is the example. The other seven are asked, and only the five signs of that card can be the answer. Nothing is stored: a sign is represented by the mean of its examples, computed afresh.</Prose>
<Prose>Under the hood both are the same formula. For a judged picture <M>{"x"}</M> of class <M>{"y"}</M>, the loss is the cross-entropy</Prose>
<Equation>{"\\ell = -\\log \\frac{e^{\\,s(f_\\theta(x),\\, w_y)}}{\\sum_{c} e^{\\,s(f_\\theta(x),\\, w_c)}}"}</Equation>
<Prose>Here <M>{"w_c"}</M> is the <strong>stand-in</strong> of class <M>{"c"}</M>, the vector that represents it, and <M>{"s"}</M> is a score that is high when the two vectors agree. The other classes in the sum are the <strong>rivals</strong>. Three switches turn one lesson into the other:</Prose>
<Table caption="Three switches" headings={['Switch', 'Classifier', 'Cards']} rows={[
  ['Who is in the sum?', 'all 360 past classes', 'only the classes on this card'],
  ['What stands for a class?', 'a stored, slowly learned column', 'the mean of its examples, made now'],
  ['Which pictures are judged?', 'all of them', 'the queries, not the examples']]} />
<Prose>In PyTorch the difference is a few lines. <M>{"M"}</M> is the number of cards in the batch:</Prose>
<CodeBlock language="python" filename="from two_ways.py">{`def names_loss(encoder, columns, x, sign):                 # x [120, 1, 20, 20], sign [120]
    scores = columns(encoder(x))                           # [120, 360]: every past sign is a rival
    return F.cross_entropy(scores, sign)


def cards_loss(encoder, x, M, N, K, Q):                    # x: card by card, sign by sign, examples first
    z = encoder(x).view(M, N, K + Q, -1)
    means = z[:, :, :K].mean(2)                            # [M, N, 128]: one mean for each sign of each card
    asked = z[:, :, K:].flatten(1, 2)                      # [M, N * Q, 128]
    scores = -torch.cdist(asked, means).square()           # [M, N * Q, N]: only the card's signs are rivals
    right = torch.arange(N).repeat_interleave(Q).expand(M, -1)
    return F.cross_entropy(scores.flatten(0, 1), right.flatten())`}</CodeBlock>
<Prose>So “episodic” names no kind of network. It names a rule for dealing a batch. (A real classifier shuffles all 7,200 drawings instead of taking eight of each sign. The formula stays the same.) Trained this way with class means and squared distances, the network is known as a <a href={topic('prototypical-networks')}>Prototypical Network</a>. If the query instead takes a weighted vote of the examples, it is a <a href={topic('matching-networks')}>Matching Network</a>. Those lessons treat the methods; we ask about the dealing.</Prose>
<Prose>A card looks just like tomorrow. Is that not reason enough to use it?</Prose>

<H2>{"3. Practise what you will be asked"}</H2>
<MatchFigure />
<Prose>This is the best argument for episodes, and it is a good one. Vinyals and colleagues, who introduced them in 2016, asked that the conditions of training match those of the test. If practice cards are dealt by the same rule as exam cards, the training loss measures the very thing that will be asked: how well do new queries land, given these examples? (Why the queries must be other pictures than the examples is explained in <a href={topic('meta-learning-problem-formulation')}>Meta-Learning Problem Formulation</a>.)</Prose>
<Prose>Look closely at what this promises. The average loss over practice cards is the average exam loss for <em>past</em> classes and past drawings, with the weights of that moment. It is an honest rehearsal. It does not promise that</Prose>
<ul><li>new classes will go as well as the past ones,</li><li>training gets there quickly,</li><li>no other way of dealing would teach more.</li></ul>
<Prose>There is a trap here. In our runs the average training loss at the end was {fixed(loss.side['five shots'], 2)} with 5-way 5-shot cards, {fixed(loss.bare['5-way'], 2)} with 5-way 1-shot cards and {fixed(loss.bare['60-way'], 2)} with 60-way cards. Yet of these three encoders the one with the highest loss did best on new signs, and the one with the lowest did worst. The losses answer different questions: five examples and four rivals make an easy card. Training losses can only be compared if the cards were dealt by the same rule.</Prose>
<Prose>So looking like the exam is one thing and teaching is another. What does a card teach?</Prose>

<H2>{"4. Who pulls?"}</H2>
<Prose>A loss teaches through its slope: each step moves the encoder’s outputs a little, so that the loss falls. Let us watch one pinch. Suppose that the nose measures two things, sharpness and sweetness, and that the score is minus the squared distance. The jars on the card are cumin at (1, 2), mustard at (4, 2) and vanilla at (1, 5). A pinch of cumin measures (2, 2).</Prose>
<Table caption="One pinch, three jars" headings={['Jar', 'Squared distance', 'e to the minus distance', 'Chance']} rows={[['cumin', '1', '0.3679', '0.9525'], ['mustard', '4', '0.0183', '0.0474'], ['vanilla', '10', '0.00005', '0.0001']]} />
<Prose>The loss is −log 0.9525 = 0.049. Now the slope. Write <M>{"p_n"}</M> for the chance given to jar <M>{"n"}</M>, <M>{"c_n"}</M> for its place, and <M>{"c_y"}</M> for the right jar. The pinch is pushed, by minus the slope, along</Prose>
<Equation>{"-\\frac{\\partial \\ell}{\\partial f} = -\\sum_{n \\text{ on the card}} 2\\, p_n \\,(c_n - c_y)"}</Equation>
<Prose>Each rival adds its own share: it pushes the pinch away from itself, in the direction from the rival to the right jar, with strength <M>{"2 p_n \\lVert c_n - c_y \\rVert"}</M>. For mustard that is 2 · 0.0474 · 3 = 0.28. We call this strength the <strong>pull</strong> of the rival: how hard it moves the pinch. The movement itself is a push. In the drawing each arrow starts at the pinch and points the way from the rival to the right jar.</Prose>
<PullFigure />
<Prose>Compare three ways to add a jar:</Prose>
<ul><li><strong>A far jar</strong> at (9, 9). Its chance is about 10⁻⁴², so its pull is zero to every digit shown. The loss stays 0.049.</li>
<li><strong>Caraway</strong>, a near one, at (2.5, 3). The loss jumps to 0.604. With caraway on the card the pull on the pinch is 1.674 instead of 0.285, or 5.9 times as strong. Nearly all of it is caraway’s own share, 1.536.</li>
<li><strong>Caraway left in the store room.</strong> Its pull is <em>exactly</em> zero, however near it is. It is not in the sum.</li></ul>
<Prose>In the lab caraway wanders. Drag it, or take jars off the card, and watch which arrows remain.</Prose>
<PullLab />
<Prose>The slope with respect to one query is not the whole story. The examples are moved too, through their means, and again only by the pictures of their own card. But the lesson is clear: at any moment the pull comes from <em>near rivals that are on the card</em>. A classifier has every past class in its sum, always. How often does a card hold a near one?</Prose>

<H2>{"5. What a batch of 120 buys"}</H2>
<Prose>Suppose three of the other 359 signs are near to a given sign. The three is for illustration; the lab lets you change it. A card of <M>{"N"}</M> signs is dealt evenly. The chance that at least one of the near ones is among the <M>{"N - 1"}</M> rivals is one minus the chance that all three stay out:</Prose>
<Equation>{"1 - \\binom{356}{N-1} \\Big/ \\binom{359}{N-1}"}</Equation>
<NearFigure />
<Prose>With five signs that is 3%: for 97 signs in 100, the card holds nobody who is easily mistaken for them. More signs on the card bring more near rivals. But the batch has only 120 pictures, and every new sign needs an example of its own, which is then not judged. If <M>{"M"}</M> cards have <M>{"N"}</M> signs with <M>{"K"}</M> examples and <M>{"Q"}</M> queries, then <M>{"M \\cdot N \\cdot (K + Q) = 120"}</M>, and this is what they buy:</Prose>
<Table caption="Six ways to spend 120 pictures" headings={['Deal', 'Judged pictures', 'Rivals of each', 'Comparisons with a stand-in']} rows={[
  ['3 cards, 5-way, 1 + 7', '105', '4', '525'], ['1 card, 15-way, 1 + 7', '105', '14', '1,575'], ['1 card, 30-way, 1 + 3', '90', '29', '2,700'], ['1 card, 60-way, 1 + 1', '60', '59', '3,600'], ['3 cards, 5-way, 5 + 3', '45', '4', '225'], ['classifier, 360 names', '120', '359', '43,200']]} />
<Prose>“1 + 7” means one example and seven queries of each sign. The classifier’s count is of another kind: its stand-ins are stored columns, not pictures of this batch.</Prose>
<DealLab />
<Prose>These are counts, not results. A strong pull is not yet a good lesson, and we test that in section 8. More rivals or more judged pictures: which matters?</Prose>

{/* SECTIONS 6 TO 11 */}
<H2>{"6. The same pictures, one card or three"}</H2>
<Prose>Here is a clean test. Deal 120 drawings as three 5-way cards. Then take <em>exactly the same</em> 120 drawings, with the same examples, and lay them out as one 15-way card. Pictures, examples and judged queries are equal. Only the number of rivals changes, from 4 to 14.</Prose>
<Prose>We train both ways for 1,000 steps in twelve fresh worlds, each with its own signs, writers and starting weights. We also train on one 30-way and one 60-way card. Then every encoder takes two exams on new signs: with 5 ways and with 20 ways. If practice had to look like the exam, 5-way cards should win at least the 5-way exam.</Prose>
<Runs id="ways-20" label={`20-way 1-shot exam after training with different numbers of ways: ${ladder.map(([name, c, k]) => `${name} ${at(c, k)}`).join(', ')}.`} rows={ladder.map(([name, c, k]) => [name, runs[c][k]['20-way 1-shot'], looks['5-way']])} {...axis('20-way 1-shot')} xName="20-way 1-shot exam, new signs" />
<Runs id="ways-5" label={`5-way 1-shot exam: ${ladder.map(([name, c, k]) => `${name} ${at(c, k, '5-way 1-shot')}`).join(', ')}.`} rows={ladder.map(([name, c, k]) => [name, runs[c][k]['5-way 1-shot'], looks['5-way']])} {...axis('5-way 1-shot')} xName="5-way 1-shot exam, new signs" />
<Key items={[{ name: 'one world', shape: 'circle', hollow: true, c: ink.cards }, { name: 'mean of twelve', shape: 'circle', c: ink.cards }]} />
<Prose>Each way of dealing has its own learning rate, chosen on validation signs. Start with the clean pair. At the 20-way exam three 5-way cards lead to {at('bare', '5-way')} correct, one 15-way card to {at('side', '15-way')}. Within a world the 15-way card is ahead by {gap('15-way - 5-way, 20-way 1-shot')} points. At the 5-way exam it is {at('bare', '5-way', '5-way 1-shot')} against {at('side', '15-way', '5-way 1-shot')}, a lead of {gap('15-way - 5-way, 5-way 1-shot')}. So the cards that looked exactly like the 5-way exam were not the best practice for it. (The linear map of section 1 is still ahead of the three 5-way cards at the 20-way exam, by {lead('5-way - map, bare')} points.)</Prose>
<Prose>The numbers after ± need a word, since they come back in every section. We take the difference within each of the twelve worlds, then the mean of the twelve. The ± marks a <strong>95% t interval</strong>: a range computed so that, in 95 of 100 repetitions of the whole experiment, it would contain the difference that endless worlds would show. If the interval does not contain 0, we call a difference <em>settled</em>; otherwise twelve worlds cannot tell.</Prose>
<Prose>The still wider cards bring a second change: more pictures become examples, so fewer are judged. From 15 to 30 ways the 20-way score rises again, by {gap('30-way - 15-way, 20-way 1-shot')} points. From 30 to 60 nothing is settled ({gap('60-way - 30-way, 20-way 1-shot')}): each picture meets twice as many rivals, but a third fewer pictures are judged. Those are counts; we did not test whether the one cancels the other. The 60-way card judges only half of the batch and still ends {gap('60-way - 5-way, 20-way 1-shot')} points ahead of the 5-way cards.</Prose>
<Prose>Copying the exam’s number of ways is therefore not a rule to follow. What helped here was a wide card. This is what Snell and colleagues reported as well: more ways in training than in the test. But ways are only half of an exam. What about the shots?</Prose>

<H2>{"7. One sniff or five?"}</H2>
<Prose>Tomorrow you may get five sniffs of each jar instead of one. Should tonight’s cards then have five examples too? With 120 pictures this has a price. In the last section each sign had 1 example and 7 judged drawings; with 5 examples only 3 are judged. If five-shot training does worse, is it the examples or the missing queries? A third way of dealing tells them apart. It deals 5 + 3 like the second one, but uses only the first example of each sign.</Prose>
<ShotUsesFigure />
<Table caption="Three 5-way cards in every step, 1,000 steps, no training aids: only the learning rate and the form of the score were chosen. Mean of twelve worlds. For the last two columns the settings were chosen by the five-shot score" headings={['Each sign on a card', '20-way 1-shot exam', '20-way 5-shot exam', '5-way 5-shot exam']} rows={[
  ['1 example, 7 judged', at('bare', '5-way'), at('five', '5-way', '20-way 5-shot'), at('five', '5-way', '5-way 5-shot')],
  ['5 dealt, 1 used, 3 judged', at('side', 'five shots, one used'), at('five', 'five shots, one used', '20-way 5-shot'), at('five', 'five shots, one used', '5-way 5-shot')],
  ['5 examples, 3 judged', at('side', 'five shots'), at('five', 'five shots', '20-way 5-shot'), at('five', 'five shots', '5-way 5-shot')]]} />
<Prose>Look at the 20-way 5-shot exam, for which five-shot practice was meant. Going from the first row to the second only takes away judged pictures: {gap('control - one shot, 20-way 5-shot')} points. Going from the second to the third keeps the judged pictures and uses all five examples: {gap('five - control, 20-way 5-shot')} points. In total, practising with five shots comes out {gap('five - one shot, 20-way 5-shot')} points from practising with one, at the five-shot exam itself.</Prose>
<Prose>So matching the shots did not pay here. The second step changes two things at once, and our test cannot part them: the class mean is steadier, so the card is easier, and the slope now also flows through five examples of each sign instead of one. At the 5-way 5-shot exam it is not even settled ({gap('five - control, 5-way 5-shot')}). For the advice below it is enough that neither step helped in this budget.</Prose>
<Prose>There is a case for matching too. Snell and colleagues found equal shots in training and test usually best, and Cao, Law and Fidler (2020) show why the best use of an encoder depends on the number of shots. Their networks, pictures and batches were different ones. Snell and colleagues, for example, kept 15 queries of each class whatever the number of shots, so more examples cost them no judged pictures. That bears on our first step, not on the second. The number of shots is a setting to try, not a rule to obey.</Prose>
<Prose>Five sniffs tomorrow, then, do not mean five sniffs tonight. In these runs of 1,000 steps the better cards were wide, with few examples. Only the other friend has not had a turn.</Prose>

<div className="epi-branch"><p className="epi-branch-head">Deeper: four tests that take the lesson apart. Sections 9 and 11 use nothing from here.</p>
<H2>{"8. Which switch does the work?"}</H2>
<Prose>Classifier and cards differ in who competes <em>and</em> in what stands for a class. We can turn these two switches one at a time. Small things still move along: with stored columns the examples are judged too, the classifier over 360 names shuffles its pictures, and each setting keeps its own best rate and form of the score. All runs here take 1,000 steps and use no training aids: only the learning rate and the form of the score were chosen.</Prose>
<Runs id="switches" label={`20-way 1-shot exam for four settings of two switches: ${switches.map(([name, c, k]) => `${name} ${at(c, k)}`).join(', ')}.`} rows={switches.map(([name, c, k, look]) => [name, runs[c][k]['20-way 1-shot'], look])} {...axis('20-way 1-shot', switches)} xName="20-way 1-shot exam, new signs" note={<Key items={[{ name: 'stored column', shape: 'square', c: ink.names }, { name: 'class mean', shape: 'circle', c: ink.cards }]} />} />
<Prose><strong>Who competes.</strong> Keep stored columns, but let only the five signs of the card compete: {at('side', 'names of the 5 on the card')}. With all 360 names in the sum it is {at('bare', 'names')}, or {gap('names - only the card')} points more.</Prose>
<Prose><strong>What stands for a class.</strong> Keep five competitors, but replace the stored column by the mean of the examples: {gap('mean - column, 5 rivals')} points. In these short runs a mean made on the spot was the better stand-in. And with either stand-in more competitors were better: 60 means beat 5, and 360 columns beat 5.</Prose>
<Prose><strong>Near signs on the card.</strong> Section 4 suggests packing cards with near signs. We formed groups of four signs with similar stroke directions and dealt the same signs in two ways: each group together on one card, or spread over the three cards. Together minus spread is {gap('together - spread, 20-way 1-shot')} points at the 20-way exam and {gap('together - spread, 5-way 1-shot')} at the 5-way exam. The packed cards were harder, with an average training loss of {fixed(loss.side['near signs together'], 2)} against {fixed(loss.side['near signs spread'], 2)}. Yet they taught a little less. A strong pull is not yet a good lesson. We had expected the opposite, and we have not tested why it came out this way.</Prose>
<Prose><strong>Do examples waste pictures?</strong> Laenen and Bertinetto ask why a batch is cut into examples and queries at all. We took the 120 drawings of a 30-way card and compared every pair of them. Against the 30-way card this gives {gap('pairs - 30-way')} points. So in our small batches the cut into examples and queries cost nothing; all pairs did a little worse. On the two worlds that chose the settings it had looked the other way: {p(settings.side['all pairs of the 30-way drawings'].score)} for all pairs, {p(settings.side['30-way'].score)} for the 30-way card. We count the twelve fresh worlds.</Prose>
<p className="epi-branch-end">End of the deeper part.</p></div>

<H2>{"9. The fair fight"}</H2>
<Prose>Now the two friends. Fair means here: the same encoder and starting weights, 120 pictures in every step, equally many steps, the same exam and scoring rule, and the same number of tries to find good settings. Three things cannot be equal. The classifier judges all 120 pictures, the cards fewer. The classifier walks through all past drawings evenly, the cards draw them at random. And the classifier has 46,440 extra numbers for its names, which are thrown away.</Prose>
<Prose>Beside the two stand the wide 60-way card and two simple methods without a network. <em>Stroke directions</em> describe a drawing by the slants of its lines and learn nothing. The <em>learned linear map</em> starts from them and calculates, from the past signs, which mixtures of these numbers stay steady when another hand draws the same sign (linear discriminant analysis, 40 numbers). It has no training steps and no cards.</Prose>
<Prose>We fight three rounds. <strong>Bare</strong>: only the learning rate and the form of the score are chosen. <strong>Tuned</strong>: every way may also use the usual training aids, namely small random shifts of the pictures, weight decay and label smoothing, which hands a little of the target to the wrong classes. We tried all 96 combinations for each way, and the best eight again in two more worlds, together with the best four bare ones, always on validation signs that are not in the exam. <strong>Longer</strong>: the tuned settings with 3,000 steps instead of 1,000. Before we looked at the twelve worlds we wrote down which difference decides: 5-way cards minus classifier, at the 20-way 1-shot exam, in each round.</Prose>
<FightFigure />
<Table caption="20-way 1-shot exam on new signs, mean of twelve worlds. Guessing gives 5%" headings={['Method', 'Bare, 1,000 steps', 'Tuned, 1,000 steps', 'Tuned, 3,000 steps']} rows={[
  ['classifier over 360 names', at('bare', 'names'), at('tuned', 'names'), at('long', 'names')],
  ['three 5-way cards', at('bare', '5-way'), at('tuned', '5-way'), at('long', '5-way')],
  ['one 60-way card', at('bare', '60-way'), at('tuned', '60-way'), at('long', '60-way')]]} />
<Table caption="The same exam for methods without training steps" headings={['Method', 'Correct']} rows={[
  ['stroke directions + learned linear map', floor('stroke directions + linear map')],
  ['stroke directions, nothing learned', floor('stroke directions')],
  ['pixels, mean subtracted', floor('centred pixels')],
  ['the same network, untrained', floor('untrained encoder')],
  ['raw pixels', floor('raw pixels')]]} />
<Table caption="Differences within a world, in points, with 95% t intervals over the twelve worlds" headings={['Comparison', 'Bare, 1,000 steps', 'Tuned, 1,000 steps', 'Tuned, 3,000 steps']} rows={[['5-way cards − classifier', 'cards - names'], ['60-way card − classifier', 'wide - names'], ['60-way card − 5-way cards', 'wide - cards'], ['classifier − linear map', 'names - map'], ['5-way cards − linear map', '5-way - map'], ['60-way card − linear map', '60-way - map']].map(([name, key]) => [name, ...['bare', 'tuned', 'long'].map(c => gap(`${key}, ${c}`))])} />
<Prose>Read the first row of the last table from left to right.</Prose>
<ul><li><strong>Bare,</strong> the first friend is right: the 5-way cards win clearly.</li>
<li><strong>Tuned,</strong> the order turns round. The aids bring the classifier {gap('tuned - bare, names')} points and the 5-way cards only {gap('tuned - bare, 5-way')}. Now the list of names is a little ahead.</li>
<li><strong>Longer,</strong> with 3,000 steps, the lead is gone. The difference is not settled.</li></ul>
<Prose>That is three rounds with three answers, from the same networks and the same pictures. A report on the first round alone would be titled “Episodes beat the classifier”. A report on the second would say the opposite. Both would be honest about their numbers, and neither would tell you about the other two.</Prose>
<Prose>The wide 60-way card wins all three rounds at this one-shot exam, though its lead over the classifier shrinks. It is dealt like an episode, but it looks like neither exam. We have seen in section 6 that more rivals on the card helped, at both exams.</Prose>
<Prose>Do not skip the simple methods. The learned linear map needs no training steps and gets {floor('stroke directions + linear map')}. The bare classifier and the bare 5-way cards stay below it. So “our training beats nothing learned” would have been true and worth little. The wide card passes the map in every round, the classifier only once it is tuned, and the 5-way cards only with 3,000 steps.</Prose>
<H3>{"How far does the verdict reach?"}</H3>
<ul><li><strong>Other exams.</strong> The lab shows four of them. With 5 ways and 1 shot, tuned, 5-way cards minus classifier is {onExam('tuned', '5-way 1-shot')} points after 1,000 steps and {onExam('long', '5-way 1-shot')} after 3,000. With 20 ways and 5 shots it is {onExam('tuned', '20-way 5-shot')} and {onExam('long', '20-way 5-shot')}. So with 3,000 steps the 5-way cards do a little better at the exam they look like, and the classifier at the other. The 60-way card beats the 5-way cards at every exam. Its lead over the classifier, however, is a one-shot lead: with five shots and 3,000 steps the two are level, {gap('wide - names, long, 20-way 5-shot', 2)} points at the 20-way exam and {gap('wide - names, long, 5-way 5-shot', 2)} at the 5-way exam.</li>
<li><strong>Another scoring rule.</strong> A common variant subtracts the mean of all past drawings’ vectors before scaling to length 1. We scored every encoder again that way. After 1,000 steps nothing in the first two rows changes its sign, bare or tuned. After 3,000 steps the classifier is now ahead of the 5-way cards by {lead('5-way - names, long, centred')} points and level with the 60-way card (the difference is {gap('60-way - names, long, centred')}). So the rule at the exam takes sides too.</li>
<li><strong>More writers.</strong> We repeated the bare round with 100 writers for each past sign instead of 20, so five times as many drawings but no more steps. The bare classifier rises from {at('bare', 'names')} to {at('more', 'names')}, the 5-way cards stay at {at('more', '5-way')}. Now the classifier leads without any aid, by {lead('cards - names, more')} points, and the 60-way card is {gap('wide - names, more')} points ahead of it. So the first round depends on how many drawings there are, too.</li>
<li><strong>These settings.</strong> The settings for 3,000 steps were chosen at 1,000. The tests of sections 6 to 8 were run at 1,000 steps only. The signs are made up, the network is small, and each world was trained once.</li></ul>
<Prose>Now look at the rounds and exams yourself. The two diamonds on the axis are the simple methods.</Prose>
<FightLab />

<div className="epi-branch"><p className="epi-branch-head">Deeper: for readers who meet the papers. Section 11 does not need it.</p>
<H2>{"10. Why the papers disagree"}</H2>
<Prose>You will read that episodes win, and that they are a waste. None of the papers below asked exactly our question. Each compared whole recipes, and the recipes differ in more than the dealing.</Prose>
<Table caption="Seven studies and what was not equal" headings={['Study', 'What it found', 'What to keep in mind']} rows={[
  ['Vinyals and colleagues, 2016', 'Matching networks trained on episodes led their classifier. Omniglot, 20-way 1-shot: matching networks 93.8%; classifier 69.5% as it was, 70.6% after fine-tuning on the examples, 72.9% with a softmax', 'three versions of one classifier; the scoring rule changes along with the training'],
  ['Snell and colleagues, 2017', 'More ways in training than in the test helped: 46.1, 48.6 and 49.4% for 5, 20 and 30 training ways at a 5-way 1-shot test on miniImageNet. Equal shots in training and test were usually best', 'episodes only, no classifier in this comparison'],
  ['Chen and colleagues, 2019', 'A plain classifier comes close or wins, above all when the new classes come from another collection', 'five-shot setting: the classifier saw 400 passes over 38,400 pictures (our count: 64 classes of 600), 15.4 million; the episodic methods 40,000 episodes of 105 pictures, 4.2 million. It also took more steps: 960,000 batches of 16 against 40,000. The classifier also trains a new last layer on the examples'],
  ['Tian and colleagues, 2020', 'One classifier over all past classes, then logistic regression on the frozen encoder: 62.0 and 79.6% on miniImageNet with 1 and 5 shots', 'the scoring rule is another one too'],
  ['Triantafillou and colleagues, 2020', 'Little gain from episodes with one source collection, often none with many', 'many collections, varying ways and shots'],
  ['Laenen and Bertinetto, 2021', 'Cutting a batch into examples and queries throws pairs away; using all pairs matched or beat it', 'methods that compare pictures directly. In our small batches of other pictures all pairs did slightly worse (section 8)'],
  ['Chen, Liu and colleagues, 2021', 'First a classifier, then episodes: 58.9 to 63.2% at one shot. Scores on past classes can rise while those on new classes fall', 'episodes come second here, not instead']]} />
<Prose>So put four questions to any such claim:</Prose>
<ol><li><strong>Equal pictures?</strong> How many pictures, and how many steps, did each side get?</li>
<li><strong>Equal tries?</strong> Were learning rate and training aids searched for both?</li>
<li><strong>How wide were the training cards?</strong> “Episodes” with 5 ways and with 60 are different methods.</li>
<li><strong>The same scoring rule?</strong> A new last layer against a nearest mean is another comparison.</li></ol>
<p className="epi-branch-end">End of the deeper part.</p></div>

<H2>{"11. How to choose"}</H2>
<Prose>Suppose you have many labelled past classes, and new classes will come with a few examples each. This order of work follows from the lesson:</Prose>
<ol><li><strong>Fix the exam and the simple methods first.</strong> A good hand-made description with a learned linear map may already be hard to beat. On our signs it got {floor('stroke directions + linear map')}, more than both friends in the bare round. If that is enough, you need neither.</li>
<li><strong>Train the classifier, with the usual aids.</strong> It is the easier one to build, since every deep learning library has its parts. Switch the aids on before you judge it.</li>
<li><strong>Train cards beside it, with many more ways than the exam has</strong> and few examples of each class. Do not copy the ways of the exam. Expect the gain at one shot; with five shots and long training our wide card was only level with the classifier. Try more shots only as a setting among others.</li>
<li><strong>Give both the same pictures and the same number of tries.</strong> Let one plan written beforehand say which difference decides, on validation classes and then once on new ones.</li></ol>
<Prose>Sometimes there is no such choice. If the past tasks share no list of names, for instance if each task is a curve or a person, a classifier over names is not possible. And if the <em>rule for answering</em> is itself to be learned, episodes are the natural way to practise it: a <a href={topic('matching-networks')}>Matching Network</a> that rereads all examples before it answers, or <a href={topic('maml-model-agnostic-meta-learning')}>MAML</a>, which trains a start for a few learning steps. That does not make episodes the only way. In the MAML lesson a few basic curves, learned from many past tasks and mixed by least squares, beat MAML without any episode.</Prose>
<Prose>Two neighbours of this question have lessons of their own. Training one network first and adapting it later is the subject of <a href={topic('transfer-learning-vs-meta-learning')}>Transfer Learning vs Meta-Learning</a>. And what a wide card does, setting each picture against many others of its batch, returns without any labels in <a href={topic('contrastive-learning-simclr-moco-infonce-loss')}>Contrastive Learning</a>.</Prose>
<H3>{"Try it yourself"}</H3>
<Prose>This program trains both ways in ordinary PyTorch, on the processor, in a minute or two.</Prose>
<Program file="two_ways.py" />
<Output file="two_ways.stdout.txt">{`world 490, 300 steps of 120 drawings, on the processor
trained by names: last training loss 1.58, 5-way 1-shot 0.805, 20-way 1-shot 0.567
trained by cards: last training loss 0.72, 5-way 1-shot 0.767, 20-way 1-shot 0.516`}</Output>
<Prose>Here the classifier comes out ahead after 300 steps, although the cards won our bare round. This is one world, with one learning rate for both that nobody chose for either. It shows how the parts fit together. It is just the kind of comparison that this lesson warns about.</Prose>
<Prose>And who was right at the spice stall? If the friends’ noses were our networks: with one evening and no time to try things out, the first friend, who puts jars on the table. Yet that evening the simple linear map, with {floor('stroke directions + linear map')}, beat them both, so try it first. With good habits added, the second friend is a little better; the first is then no more than level with the map. With three evenings we could not tell the friends apart, and both had passed the map. For one sniff there is a better plan than either. Do not put five jars on the table because five will come tomorrow. Put out sixty. For five sniffs and three evenings, learning the names was just as good.</Prose>

{/* END OF 11 */}

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 3 need only paper and a calculator. Task 4 is a bug hunt. Tasks 5 and 6 ask for judgement, and task 7 is a stretch with the lesson’s programs.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three tea leaves — by hand"}</H3>
<Prose>A sensor measures one number for each tea. On a card the means of classes A, B and C are 1, 3 and 8. The score is minus the squared distance. Find the loss and the slope with respect to the query, (a) for a query of class A at 1.5, (b) for a query of class B at 6. Which way does each query move when the loss falls?</Prose>
<details><summary>Hint</summary><Prose>The slope is the sum of <M>{"2 p_n (c_n - c_y)"}</M> over the classes on the card. For (b), look first at which mean is nearest.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The squared distances are 0.25, 2.25 and 42.25, so the chances are 0.8808, 0.1192 and practically 0. The loss is 0.127 and the slope 2 · 0.1192 · (3 − 1) = 0.477. The query moves down, away from B. (b) The squared distances are 25, 9 and 4. The chance of B is only 0.0067, because C is nearer. The loss is 5.007 and the slope 2 · 0.9933 · (8 − 3) = 9.93: a hard push down, away from C, towards B. The badly wrong query is moved about 21 times as hard as the nearly right one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Lost luggage"}</H3>
<Prose>An airport trains an encoder to match pictures of suitcases. There are 200 past models, and each has exactly one twin among the others. A batch has 180 pictures, always 2 examples and 4 queries of each model. Compare 1 card of 30 ways, 2 cards of 15 and 6 cards of 5. How many pictures are judged in each? What is the chance that a model meets its twin?</Prose>
<details><summary>Hint</summary><Prose>For one near class the formula of section 5 becomes very short: the twin is one of 199, and there are <M>{"N - 1"}</M> places.</Prose></details>
<details><summary>Solution</summary><Prose>All three hold 30 models with 4 queries each, so 120 pictures are judged in every case. The chance is <M>{"(N-1)/199"}</M>: 14.6%, 7.0% and 2.0%. The deals differ only in who may be compared with whom. That is the clean test of section 6 again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Cards from one script"}</H3>
<Prose>Somebody suggests dealing every card inside a single script of 20 signs, because signs of one script resemble each other. Say each sign has three near signs in its script. (a) What is the chance of a near rival on a 5-way card, and on a 10-way card? (b) What if each sign has only one near sign? (c) Which is the smallest experiment that would decide whether such cards train a better encoder for <em>these</em> signs? Name what must stay equal.</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 5 with 19 others in place of 359.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"1 - \\binom{16}{4}/\\binom{19}{4} = 0.530"}</M> and <M>{"1 - \\binom{16}{9}/\\binom{19}{9} = 0.876"}</M>. (b) 4/19 = 21% and 9/19 = 47%. (c) Two arms with the same ways, shots, queries, pictures per step, steps and number of tries. One deals each card within one script. The other deals the same signs of the same step, but mixes the scripts across the cards. Choose the settings on validation signs, then compare the arms on new signs in several freshly drawn worlds, paired by world. The number that decides is the mean difference with its interval. The count in (a) decides nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The loss that fell too fast — debugging"}</H3>
<Prose>A colleague’s episodic loss drops much faster than yours. The exam score, computed by a correct program, is no better. This is the line that makes the class means:</Prose>
<CodeBlock language="python" filename="the colleague's loss">{`z = encoder(x).view(M, N, K + Q, -1)
means = z.mean(2)                      # one mean for each sign of each card
asked = z[:, :, K:].flatten(1, 2)`}</CodeBlock>
<Prose>What is wrong? If a mean is made of <M>{"m"}</M> drawings and the query is one of them, by what factor does its squared distance to its own mean shrink, compared with the mean of the other <M>{"m - 1"}</M>? Work it out for 2, 4 and 8 drawings. Why does the training loss mislead here?</Prose>
<details><summary>Hint</summary><Prose>Write the mean of all <M>{"m"}</M> as <M>{"\\frac{1}{m} q + \\frac{m-1}{m} r"}</M>, where <M>{"r"}</M> is the mean of the others.</Prose></details>
<details><summary>Solution</summary><Prose>The queries are part of their own class mean. The distance vector is <M>{"q - \\frac{1}{m} q - \\frac{m-1}{m} r = \\frac{m-1}{m}(q - r)"}</M>, so the squared distance shrinks by <M>{"\\left(\\frac{m-1}{m}\\right)^2"}</M>: 0.25, 0.56 and 0.77. The distances to the wrong means do not shrink. The card has given away part of the answer, so its loss is lower without a better encoder. The rehearsal is no longer the exam. The repair is <code>z[:, :, :K].mean(2)</code>. A test: add 1 to the vector of one query in <code>z</code> and check that no class mean moves. Do not change the query’s <em>picture</em> while the encoder is in training mode. Batch norm shares one average and one spread among all pictures of the batch, so all vectors move a little, and the test would fail on the correct line too. After <code>encoder.eval()</code> the picture may be changed as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A headline"}</H3>
<Prose>“Episodes beat the classifier, 52 to 48.” In the small print: 60,000 episodes of 80 pictures; the classifier ran for 100 passes over 38,400 pictures; its learning rate was taken from another paper; the episodes were 20-way, the test 5-way. Which of these points favour which side? What may you conclude?</Prose>
<details><summary>Hint</summary><Prose>Multiply out how many pictures each side saw. Then ask who was tuned.</Prose></details>
<details><summary>Solution</summary><Prose>The episodes saw 4.8 million pictures, the classifier 3.84 million, so the episodes had a quarter more. The classifier had no tries of its own; that favours the episodes, by an unknown amount. The 20-way cards mean that the winner is “wide cards”, not “practice that looks like the exam”. You may conclude that this training of episodes beat this training of a classifier. Whether episodes beat classifiers is open.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Bird calls"}</H3>
<Prose>You have recordings of 40 bird species, 300 calls of each. The finished program must recognise a new species from three calls, among about ten that live in the same wood. Write a plan of five lines for choosing how to train the encoder. Which simple methods must it beat, and which number decides?</Prose>
<details><summary>Hint</summary><Prose>Fix the exam first. It does not depend on how you train.</Prose></details>
<details><summary>Solution</summary><Prose>One good plan; numbers may differ.</Prose>
<ol><li>The exam: 10-way 3-shot, queries recorded on other days than the examples. Whole species are kept apart: 20 for training, 10 for validation, 10 for the test. A 10-way card needs at least 10 species in each of the last two parts, so more cannot go into training.</li>
<li>Two ways of training, with equal pictures per step and equal steps: a classifier over the 20 names, and one-shot cards that are as wide as the batch allows.</li>
<li>The same number of tries for both, chosen on the validation species, with the training aids open to both.</li>
<li>Simple methods beside them: a standard description of sound with nearest class means, and the same description with a learned linear map.</li>
<li>Several splits of the species, each trained afresh. The deciding number is the difference between the two ways on the same exams, with an interval over the splits.</li></ol>
<Prose>With only 20 past species a card can hold at most 20, so “classifier” and “wide cards” come close to each other. Then the simpler one to train may win on convenience.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Your own deal — stretch"}</H3>
<Prose>Add a way of dealing to <a href={files + 'deal.py'}>deal.py</a>: 2 cards, 12-way, 1 example and 4 queries. Predict first: how many pictures are judged, how many rivals has each, and where will the score land between the 5-way and the 60-way cards? Write your counts down, then check them with the lab of section 5. Then train the deal in one development world, with <a href={files + 'two_ways.py'}>two_ways.py</a>. Its function <code>train</code> names the deal twice: in <code>plan</code>, and in the last four numbers of the call of <code>cards_loss</code>.</Prose>
<details><summary>Hint</summary><Prose>Check the deal before you train: 120 different drawings in each step, no sign on two cards. <code>test_deals</code> in the test file does this for every entry of <code>DEALS</code>.</Prose></details>
<details><summary>Solution</summary><Prose>The entry is <code>deal(2, 12, 1, 4)</code>, and the call becomes <code>cards_loss(encoder, x, 2, 12, 1, 4)</code>. It judges 96 pictures, each with 11 rivals, and makes 1,152 comparisons. A near rival is there with a chance of 8.9%. If the pattern of section 6 holds, the score lies near that of the 15-way card. We have not trained this deal. One world cannot settle a small difference either: in our trials two runs of the same setting differed by up to 1.3 points.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Laenen and Bertinetto (2021), <a href="https://arxiv.org/abs/2012.09831">On Episodes, Prototypical Networks, and Few-Shot Learning</a>. What a batch loses when it is cut into examples and queries.</li>
<li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">A Closer Look at Few-Shot Classification</a>. The plain classifier gets the same care as the new methods.</li>
<li>Arnold and colleagues (2021), <a href="https://arxiv.org/abs/2108.01662">Uniform Sampling over Episode Difficulty</a>. Which cards should be dealt, easy or hard ones? We read only its summary.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read in the parts named, on 25 December 2026. No number from a paper was measured again here.</Prose>
<ul><li>Vinyals and colleagues (2016), <a href="https://arxiv.org/abs/1606.04080">Matching Networks for One Shot Learning</a>, introduction, section 2.2 and Table 1 (its rows checked in the HTML copy of the paper).</li>
<li>Snell, Swersky and Zemel (2017), <a href="https://arxiv.org/abs/1703.05175">Prototypical Networks for Few-shot Learning</a>, section 2.6 and the tables of the appendix.</li>
<li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">arXiv 1904.04232</a>, section 4 and Tables 1 to 3.</li>
<li>Wang and colleagues (2019), <a href="https://arxiv.org/abs/1911.04623">SimpleShot</a>: subtracting the mean before scaling to length 1.</li>
<li>Cao, Law and Fidler (2020), <a href="https://arxiv.org/abs/1909.11722">A Theoretical Analysis of the Number of Shots in Few-Shot Learning</a>, section 3.1 and Table 1.</li>
<li>Tian and colleagues (2020), <a href="https://arxiv.org/abs/2003.11539">Rethinking Few-Shot Image Classification: a Good Embedding Is All You Need?</a>, sections 3 and 4.</li>
<li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset</a>, section 5.</li>
<li>Laenen and Bertinetto (2021), <a href="https://arxiv.org/abs/2012.09831">arXiv 2012.09831</a>, sections 2 and 3.</li>
<li>Chen, Liu and colleagues (2021), <a href="https://arxiv.org/abs/2003.04390">Meta-Baseline</a>, Tables 2 and 5 to 7, section 5.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_episodic.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the drawings and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what an episode changes in a training batch: who competes, what stands for a class, and which pictures are judged. You can work out who pulls on a query and why a class that is not on the card teaches nothing in that step. You can count what a batch buys, tell matching the exam apart from teaching well, and read a claim that one way of training beats the other: equal pictures, equal tries, width of the cards, scoring rule.</Prose>
<Prose>Lessons that continue from here: <a href={topic('prototypical-networks')}>Prototypical Networks</a> and <a href={topic('matching-networks')}>Matching Networks</a> for the two best known methods trained on cards, <a href={topic('maml-model-agnostic-meta-learning')}>MAML</a> for episodes in which the learner itself takes steps, <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a> for keeping new classes really new, and <a href={topic('meta-overfitting-when-meta-learning-helps')}>Meta-Overfitting</a> for what goes wrong when the past tasks are too few.</Prose>
</section>
</div> };
