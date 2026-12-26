import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BandsFigure, BatchFigure, GainsFigure, GraphFigure, MixtureFigure, RulesFigure, TableFigure, TiedFigure } from '../../components/lesson-labs/graph-meta-reading-flow/GmFigures.jsx';
import { LightLab, MixLab, RoundsLab } from '../../components/lesson-labs/graph-meta-reading-flow/GmLabs.jsx';
import { Table, fixed, signed } from '../../components/lesson-labs/graph-meta-reading-flow/GmShared.jsx';
import { mean } from '../graph-meta-model.js';
import results from '../graph-meta-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/graph-meta/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. */
const p = (v, digits = 1) => `${fixed(100 * v, digits)}%`, avg = a => p(mean(a));
const pair = ([m, h], digits = 1) => `${signed(100 * m, digits)} ± ${fixed(100 * h, digits)}`, bare = v => pair(v).replace(/^\+/, '');
const { right, gain, extra, tied, whose, floors, puzzle, ears } = results;
const one = right['1 named'], five = right['5 named'], g1 = gain['1 named'], g5 = gain['5 named'], wg = results['whose gain'];
const row = (name, key, sees, told, exams, table = one) => [name, sees, told, ...exams.map(e => (table[e][key] ? avg(table[e][key]) : '–'))];
const mixed = ['15 of each', 'uneven', 'very uneven', 'one kind'], sizes = ['1 of each', '5 of each', '10 of each', '20 of each'];
const bands = (name, key, sees, told, table = puzzle) => [name, sees, told, ...sizes.map(e => avg(table[e][key]))];
const heard = (name, key) => [name, `${avg(whose[key + ' | mixed'])} (${pair(wg[key + ' | mixed'])})`, `${avg(whose[key + ' | usual'])} (${pair(wg[key + ' | usual'])})`];
const oneKind = tied.map(t => t['one kind']), usual = tied.map(t => t['15 of each']);

export default { title: 'Graph Neural Network-Based Meta-Learning', readTime: '~35 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="gm-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Cards with named examples and questions, as in Few-Shot Learning & N-Way K-Shot Setup; class averages, as in Prototypical Networks; votes and the dial tau, as in Matching Networks; messages between the nodes of a graph, as in Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE).">Learn to treat a card of named and unnamed things as a graph, to let them exchange messages before any is named, and to tell when that is a fair exam.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1, 2, 3, 5, 6 and 9. The part marked “Deeper” can wait.</Prose>

<Prose>Two jigsaw puzzles were tipped into one box, Harbour and Meadow. You know one piece of each. Now five loose pieces lie on the table, and one of them could belong to either. Should you decide about it alone? Or first look at what the other loose pieces have in common, although nobody has told you their names either?</Prose>

<Prose>Looking helps, often a lot, and this lesson shows how to do it with a graph. It also shows two things that such results tend to hide. First, simple rules without any learned messages, such as computing the class averages again with the loose pieces included, do most of the work here; the small graph network that we trained lost to the best of them at every size, and to plain label spreading when there were many pieces. Second, part of the gain can come from something nobody mentions: the exam gives away how many pieces of each puzzle there are.</Prose>

<H2>{"1. The piece in the middle"}</H2>
<Prose>Describe every piece by one number, how warm its colour is. (We made up the numbers.) The known piece of Harbour has 2, the known piece of Meadow 7. The loose pieces have 3, 4, 5, 9 and 10. Whose is the 5?</Prose>
<TableFigure />
<Prose>Alone, the 5 is nearer to Meadow. Now give all five loose pieces the name of the nearer known piece: 3 and 4 go to Harbour, 5, 9 and 10 to Meadow. With these names, compute the average of each puzzle again: (2 + 3 + 4)/3 = 3 for Harbour and (7 + 5 + 9 + 10)/4 = 7.75 for Meadow. From the 5 to these averages the squared distances are 4 and 7.56. So the 5 changes sides. Repeat with the new names, and nothing moves any more.</Prose>
<Prose>What did that? The pieces 9 and 10. They pulled Meadow’s average away. Without them the averages would be 3 and 6, and the 5 would stay with Meadow. The answer about one piece depends on pieces that were themselves never in doubt.</Prose>
<Prose>Is “Harbour” the truth? One table cannot say. Whether such a second look is right more often than the first is a question for many tables, and section 5 asks it. First we need a language for “the others speak”.</Prose>

<H2>{"2. A table as a graph"}</H2>
<Prose>Make every piece a <strong>node</strong>. A node holds two things: the description of the piece, <M>{"x_i"}</M>, and its name, written as a row <M>{"y_i"}</M> of shares. A known piece of Harbour has (1, 0), a known piece of Meadow (0, 1), and a loose piece has a blank name, (½, ½). An <strong>edge</strong> from piece <M>{"j"}</M> to piece <M>{"i"}</M> says how much <M>{"i"}</M> listens to <M>{"j"}</M>. Nobody hands us these edges. They are computed from the descriptions, anew for every table:</Prose>
<Equation>{"a_{ij} = \\frac{\\exp\\left(-\\lVert x_i - x_j\\rVert^2/\\tau\\right)}{\\sum_{k \\ne i} \\exp\\left(-\\lVert x_i - x_k\\rVert^2/\\tau\\right)}"}</Equation>
<Prose>These are the shares of <a href={topic('matching-networks')}>Matching Networks</a>, with the same dial <M>{"\\tau"}</M>: small means that only near pieces are heard. We take <M>{"\\tau = 4"}</M>.</Prose>
<GraphFigure />
<Prose>In one <strong>round</strong>, every loose piece replaces its name by the mixture of the names it hears. Known pieces keep theirs.</Prose>
<Equation>{"y_i \\leftarrow \\sum_{j \\ne i} a_{ij}\\, y_j"}</Equation>
<Prose>Do it for the 5. It hears Harbour’s piece with 0.064, Meadow’s with 0.224, the 3 with 0.224, the 4 with 0.475, the 9 with 0.011 and the 10 with 0.001. The loose ones are still blank and count one half each. So its share of Harbour is 0.064 + ½ · (0.224 + 0.475 + 0.011 + 0.001) = 0.420: Meadow leads. But in the same round the 3 and the 4 have heard Harbour’s piece and lean that way, with 0.696 and 0.565. In the second round they pass this on, and the 5 rises to 0.493. In the third it has 0.515: Harbour.</Prose>
<RoundsLab />
<Prose>The lab shows two ways to talk, and they turn the 5 for <em>different reasons</em>. When averages are renewed, the far pieces 9 and 10 do it, and taking them away undoes it. When names are passed on, the near pieces 3 and 4 do it, step by step; take 9 and 10 away, and the 5 still changes sides (0.518 in the third round). This second effect needs a dial that is small enough. With <M>{"\\tau = 8"}</M> and all five pieces on the table, the 5 never reaches one half, not in 40 rounds.</Prose>
<Prose>If you know <a href={topic('message-passing-graph-convolutions-gcn-gat-graphsage')}>message passing</a>, you know this machine. What is new is the use. There, one large graph is given and its nodes are named. Here, every card is a small graph of its own, its edges are made on the spot, and the names travel inside the nodes.</Prose>
<Prose>One more distinction, for later. A graph does not have to contain all questions. In the left drawing the 5 sits in a graph of its own with the two known pieces. “Use a graph” and “see all questions at once” are two separate decisions.</Prose>

<H2>{"3. Old friends as rounds of messages"}</H2>
<Prose>Have we met such rules before? Yes. Ask of each: who hears whom, what is carried, and how often?</Prose>
<RulesFigure />
<Prose><strong>The vote</strong> is one round in which loose things hear only the known ones, and only names are carried.</Prose>
<Prose><strong>The class average</strong> takes two rounds. In the first, each known example hears those with its own name, in equal shares, and takes over their average description. In the second, the loose things listen to these averaged examples. This gives exactly the shares of the class averages, <em>if every class has the same number of known examples</em>. Otherwise a class with <M>{"K_n"}</M> examples speaks with <M>{"K_n"}</M> voices, and the score of class <M>{"n"}</M> becomes</Prose>
<Equation>{"-\\frac{\\lVert x - c_n \\rVert^2}{\\tau} + \\ln K_n"}</Equation>
<Prose>Note what the first round needs: an example must know who shares its name. A graph whose edges look only at pictures cannot do that. This is one reason to put the name inside the node.</Prose>
<Prose><strong>Renewed averages</strong> let the averages listen as well. Loose things hear the averages; the averages hear the known things and, by their shares, the loose ones; and again. It is <a href={topic('k-means-hierarchical-clustering')}>k-means</a> with soft shares, started from the named examples. Ren and colleagues (2018) brought it to few-shot learning. A variant that we will call <strong>careful</strong> counts a loose thing less than a known one, here 0.3 against 1.</Prose>
<CodeBlock language="python" filename="from rules.py">{`    for _ in range(rounds):
        r = shares(-gaps(U, centre) / tau)
        if equal:
            r = level(r)
        centre = (named + weight * np.swapaxes(r, -1, -2) @ U) / (X.shape[2] + weight * r.sum(-2)[..., None])`}</CodeBlock>
<Prose><strong>Label spreading</strong> is what you did in the lab with “pass names on”, with three changes: each thing is linked only to its nearest neighbours, a link is scaled at both of its ends, and the known names are fed in again in every round. Its formula is in <a href={topic('semi-supervised-learning-label-propagation-self-training-co-training')}>Semi-Supervised Learning</a>. Descriptions never change; only names travel, through as many hands as needed.</Prose>
<Prose>None of these four has learned how to talk. The shares come from a fixed distance. Could they be learned?</Prose>

<H2>{"4. Let a network do the talking"}</H2>
<Prose>Garcia and Bruna (2018) did this. Each node starts as description and name side by side. The loudness between two nodes is no longer the distance but the output of a small network that sees how the nodes differ, entry by entry, <M>{"|v_i - v_j|"}</M>; a softmax turns loudness into shares. Then every node mixes what it hears with what it was:</Prose>
<Equation>{"v_i \\leftarrow \\rho\\Big(\\Theta_1 \\sum_j a_{ij} v_j + \\Theta_2\\, v_i\\Big)"}</Equation>
<Prose>Here <M>{"\\Theta_1"}</M> and <M>{"\\Theta_2"}</M> are learned tables of weights and <M>{"\\rho"}</M> is a simple bend. After a few rounds the last one gives scores for the names. Everything is trained on many past cards, as in <a href={topic('episodic-training')}>Episodic Training</a>, and nothing is trained on a new one. In their main experiments a graph holds <em>one</em> question.</Prose>
<Prose>Two relatives changed other parts. Liu and colleagues (2019) keep label spreading and learn the descriptions and the width of the shares <em>through</em> it, with all questions of a card in the graph. Kim and colleagues (2019) put the names on the edges, “same” or “different”; the deeper part does one round by hand. A learned score for a pair is the idea of <a href={topic('relation-networks')}>Relation Networks</a>; here it becomes the edge.</Prose>
<Prose>When could passing messages be worth it? When a kind has no centre. Many pictures shade from ground to sky, so the pieces of one puzzle form a long band in the plane of colours. Its average lies somewhere in the middle and says little about the ends.</Prose>
<BandsFigure />
<Prose>We made cards of three such puzzles, with one known piece each. “Piece by piece” is the plainest chain: the loose piece nearest to any known one takes its name and counts as known from then on. Then we trained a small graph network in the style of Garcia and Bruna, twice: once with <em>open ears</em>, hearing all pieces, and once as a <em>deaf copy</em>, the same network with the same start and practice cards, which hears only the known pieces and so answers each question alone.</Prose>
<Table caption="Shaded puzzles, three pictures, one known piece each: right answers, mean of 5 runs with fresh cards (guessing: 33%). Columns: loose pieces of each picture" headings={['Rule', 'Sees', 'Told', ...sizes]} rows={[
  bands('class average', 'average', 'one question', 'nothing'),
  bands('renewed averages', 'renewed', 'all questions', 'nothing'),
  bands('graph network, deaf copy', 'deaf copy', 'one question', 'what its practice cards share', ears),
  bands('graph network, open ears', 'open ears', 'all questions', 'what its practice cards share', ears),
  bands('piece by piece', 'piece by piece', 'all questions', 'nothing'),
  bands('label spreading', 'spreading', 'all questions', 'nothing'),
  bands('side by side', 'side by side', 'all questions', 'that the pictures lie side by side')]} />
<Prose>Renewed averages use the setting that did best on the tuning cards. It counts a loose piece only 0.03 as much as a known one, the weakest weight in its list, so here it is nearly the plain class average.</Prose>
<Prose>After 1,500 practice steps, open ears add {bare(results['ears gain']['20 of each'])} points with 20 loose pieces of each picture and {bare(results['ears gain']['10 of each'])} with 10 (mean of five runs with its 95% t interval: the range of true differences that fits these runs). With 5 the difference is not settled ({pair(results['ears gain']['5 of each'])}). With one of each, open ears <em>cost</em> {bare(results['ears gain']['1 of each'].map(Math.abs))} points. Both copies had the same search for a step size. Longer practice was not tried.</Prose>
<Prose>So the network does learn to use the others. But is it needed? Label spreading, which learned nothing, is {bare(results['ears - spreading']['20 of each'].map(Math.abs))} points ahead of it with 20 pieces and {bare(results['ears - spreading']['10 of each'].map(Math.abs))} with 10; with 5 and with 1 the difference is not settled (network minus label spreading: {pair(results['ears - spreading']['5 of each'])} and {pair(results['ears - spreading']['1 of each'])}). This is a small network of our own, not the published one, and says nothing about how that one would do.</Prose>
<Prose>Look at the last row before you praise chains. All our cards have something in common: the three pictures run side by side, in some direction. A rule that knows only this, and learns nothing, turns the plane until the pieces fall into three narrow groups. Its mean is the best at every size, and with few pieces it leads by far. It was <em>told</em> something about the family of cards. A trained network can pick up such knowledge from its practice cards, so we do not say what our network has learned.</Prose>
<Prose>Keep the two extra columns in mind. <strong>Sees</strong> says which questions a rule reads, <strong>told</strong> what it knows beforehand. The rest of the lesson is about these two columns.</Prose>

<H2>{"5. What do the others give?"}</H2>
<Prose>Back to kinds that do have a centre. We use the made-up signs from <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>: a card has five signs that no program has seen before, with one named drawing of each, and a number of unnamed ones. A drawing is described by 40 numbers from a linear map that was fitted to past signs. No network is trained here; we compare <em>rules</em> on a fixed description. (For orientation, with class averages: raw pixels {avg(floors['raw pixels'])}, centred pixels {avg(floors['centred pixels'])}, stroke directions {avg(floors['stroke directions'])}, this map {avg(floors['linear map'])}; guessing 20%.)</Prose>
<Prose>With 15 unnamed drawings of each sign, the class average gets {avg(one['15 of each'].average)} right and renewed averages {avg(one['15 of each'].renewed)}. The gain is {bare(g1['15 of each'].renewed)} points (mean over {results.worlds} freshly drawn worlds). Label spreading is {bare(extra['renewed - spread, 15 of each'])} points behind renewed averages. With one named example the vote gives the same answers as the average.</Prose>
<GainsFigure />
<Prose>The solid line says what the others <em>show</em>: the more of them, the better one sees where a sign has its centre. With one unnamed drawing of each sign it is only {bare(g1['1 of each'].renewed)} points, and the careful rule even loses a little ({pair(g1['1 of each'].careful)}). (The dashed line is a riddle for the next section.)</Prose>
<Prose>And with five named examples of each sign? Then the averages are good already. The best that the search found gains {bare(g5['15 of each'].renewed)} points with 15 of each: {avg(five['15 of each'].renewed)} against {avg(five['15 of each'].average)}, with {avg(five['15 of each'].vote)} for the vote. The gain from listening is a gain for the poor.</Prose>
<Prose>Who has to be on the table for it? In the next test every question is asked alone, and the averages are renewed with 30 <em>helpers</em>.</Prose>
<Table caption={`One named example, question asked alone, 30 helpers; right answers and points above the class average (${avg(whose.average)})`} headings={['Helpers', 'Careful', 'Loose drawings count three times a named one (tau 0.025, weight 3)']} rows={[heard('the questions themselves', 'the questions'), heard('other drawings of the same signs', 'other drawings of the same signs'), heard('half of them strangers', 'half strangers'), heard('all strangers: drawings of other signs', 'strangers')]} />
<Prose>Other drawings of the same signs did at least about as well as the questions ({bare(wg['other drawings - questions | mixed'])} points more for the careful rule and {bare(wg['other drawings - questions | usual'])} for the other, not settled). So the question need not be in the crowd at all: a pile of old, unnamed drawings will do, and nobody has to peek at the exam. But a crowd of strangers does harm. The averages run after things that belong to no name on the card, and the careful rule only softens this.</Prose>
<FlowCheck prompt="You sort holiday photos of five friends, one named photo each. Would 200 unnamed photos of a street crowd help your renewed averages?"><Prose>No. They are strangers. Each of them would be shared out among the five names and pull the averages away. What helps is unnamed photos of these five.</Prose></FlowCheck>

<H2>{"6. The knowledge nobody mentioned"}</H2>
<Prose>Now the dashed line. With <em>one</em> unnamed drawing of each sign it stands at {bare(g1['1 of each']['equal only'])} points, far above renewed averages. What rule is that? It leaves the plain averages exactly as they are. It only knows a sentence: “of each sign there are equally many”. Then it scales the scores, name by name and drawing by drawing, 20 times over, so that all five names end with nearly the same total. (The scaling is Sinkhorn’s, from <a href={topic('optimal-transport-wasserstein-distance-sinkhorn')}>Optimal Transport</a>.) We call it <strong>equal totals only</strong>. It never uses what the other drawings look like, only how well each would fit each name.</Prose>
<Prose>With one drawing of each sign, that is <strong>elimination</strong>. If this one is surely the anchor, the doubtful one cannot be the anchor too. Handing out the five names once each, trying all 120 ways and taking the best fit, gives {avg(one['1 of each']['one to one'])}, level with equal totals ({avg(one['1 of each']['equal only'])}; the difference, {bare(extra['one to one - equal only'])} points, is not settled). The more drawings there are of each sign, the less the sentence tells: with 15 of each it brings {bare(g1['15 of each']['equal only'])} points.</Prose>
<Prose>So two gains hide in one score, and they run in opposite directions. The sentence is true in many exams, because exams are often dealt that way. Is it true on your table? Take a handful from the box, and you will not have equally many of each puzzle.</Prose>
<MixLab />
<Prose>This table is made up: we drew tables at random until one showed the effect clearly, so it proves nothing by itself. Here are the measured ones. “Uneven” and “very uneven” cards have 30 unnamed drawings in all, divided at random; “one kind” has 15 drawings of a single sign.</Prose>
<MixtureFigure />
<Table caption={`One named example of each of 5 signs, right answers, mean of ${results.worlds} worlds (guessing: 20%)`} headings={['Rule', 'Sees', 'Told', ...mixed]} rows={[
  row('class average (the vote answers the same)', 'average', 'one question', 'nothing', mixed),
  row('renewed averages', 'renewed', 'all questions', 'nothing', mixed),
  row('careful', 'careful', 'all questions', 'nothing', mixed),
  row('label spreading', 'spread', 'all questions', 'nothing', mixed),
  row('equal totals only', 'equal only', 'all questions', 'equal numbers', mixed),
  row('renewed, with equal totals', 'told', 'all questions', 'equal numbers', mixed),
  row('renewed, class sizes counted along (EM)', 'counted', 'all questions', 'nothing', mixed)]} />
<Prose>With equal numbers, the rule that was told so is the best of all. As soon as the numbers are uneven, it falls far below the plain average: by {fixed(-100 * g1.uneven.told[0], 1)}, {fixed(-100 * g1['very uneven'].told[0], 1)} and {fixed(-100 * g1['one kind'].told[0], 1)} points. It hands out names that are not there. (The puzzles show the same: on tables with loose pieces of one picture only, “side by side” falls to {avg(puzzle['one kind']['side by side'])}, while piece by piece gets {avg(puzzle['one kind']['piece by piece'])}. The network with open ears had practised on equal numbers only; there its five runs lie between {p(Math.min(...ears['one kind']['open ears']))} and {p(Math.max(...ears['one kind']['open ears']))}.) Renewed averages were told nothing, yet they lose {fixed(-100 * g1['one kind'].renewed[0], 1)} points on one kind: every average must take something, so the empty ones creep towards the crowd. The careful rule, label spreading and counting along stay above the average on all four; among these three there is little to choose, except that counting is best on one kind.</Prose>
<Prose>(The rule that was told can be set more cautiously, with its dial chosen on six mixtures. Then it gets {avg(one['15 of each']['told mixed'])}, {avg(one.uneven['told mixed'])}, {avg(one['very uneven']['told mixed'])} and {avg(one['one kind']['told mixed'])}: less harm when the numbers are uneven, but also less gain when they are equal, and still no help on one kind.)</Prose>
<Prose>There is a quieter way to be told. Each rule has settings, and somebody has to choose them. We tried 20 settings of renewed averages on tuning worlds with 15 of each, the usual exam. Nine of them were within half a point of each other. Here they are again on the final worlds:</Prose>
<TiedFigure />
<Prose>With 15 of each they still lie between {p(Math.min(...usual))} and {p(Math.max(...usual))}. On one kind they range from {p(Math.min(...oneKind))} to {p(Math.max(...oneKind))}. The usual exam cannot tell a robust setting from a brittle one. (In the table above, “renewed” is tau 0.1 and weight 1, one of the nine, which we fixed before the final worlds because it lies near the middle. The one that was best by a hair, tau 0.025 and weight 3, gets {avg(one['one kind']['best usual'])} on one kind. “Careful”, tau 0.1 and weight 0.3, did best on the mean of six mixtures. For the other rules the table shows the setting that suits it: the best on 15 of each for the two that are told equal numbers, the best on the six mixtures for spreading and counting.) So choose settings on the mixtures you expect to meet.</Prose>

<H2>{"7. A leak inside a layer"}</H2>
<Prose>Nobody has to decide for such knowledge. It can slip in through a detail of the network. A layer with <a href={topic('batch-layer-group-rms-normalization')}>batch normalisation</a> subtracts an average. In use, that should be an average stored during training. Some few-shot programs instead take the average of the questions being asked, and then each answer depends on all questions.</Prose>
<Prose>Two lines are enough to show the effect: take the average of the questions away from the questions, and the average of the known pieces away from the known pieces. If the table is lit by a yellow lamp, this removes the lamp. That is a real help. But let all questions come from Harbour:</Prose>
<BatchFigure />
<Prose>The average of the questions <em>is</em> Harbour now, and it has been subtracted. In the lab, first the light grows, then the mixture changes.</Prose>
<LightLab />
<Table caption={`Signs, one named example, class average: right answers, mean of ${results.worlds} worlds (guessing: 20%)`} headings={['Rule', 'Sees', '1 of each', '6 of each', '15 of each', 'very uneven', 'one kind']} rows={[['a stored average of past drawings', 'one question', ...['1 of each', '6 of each', '15 of each', 'very uneven', 'one kind'].map(e => avg(one[e].average))], ['the average of the questions', 'all, through one number for each measurement', ...['1 of each', '6 of each', '15 of each', 'very uneven', 'one kind'].map(e => avg(one[e].batch))]]} />
<Prose>With equal numbers the leak looks like an improvement, most of all with one of each ({pair(g1['1 of each'].batch)} points). On one kind almost nothing is left. This is our two-line rule, not a trained network. Bronskill and colleagues (2020) tested trained ones. With MAML and batch statistics on Omniglot, 5 classes and one example, they report 98.4% when all questions are asked together and 21.6% when they are asked one at a time. On miniImageNet it was 45.5% and 26.9%. How to prevent this in training is a subject of <a href={topic('episodic-training')}>Episodic Training</a>.</Prose>

<H2>{"8. Reading a results table"}</H2>
<Prose>Now you can read published tables with the two extra columns. All rows below are for miniImageNet, 5 classes, five named examples of each. We did not check whether the networks that describe the pictures are the same.</Prose>
<Table caption="Published scores with a column for what was seen" headings={['Method', 'Right', 'Questions seen together', 'Reported by']} rows={[
  ['Prototypical Networks', '65.77%', 'one', 'Garcia and Bruna 2018'],
  ['graph network', '66.41%', 'one', 'Garcia and Bruna 2018'],
  ['edge labels, one at a time', '66.85%', 'one', 'Kim et al. 2019'],
  ['Reptile', '62.74%', 'one', 'Nichol et al. 2018'],
  ['Reptile, batch statistics of the questions', '65.99%', 'all, through batch statistics', 'Nichol et al. 2018'],
  ['MAML', '63.11%', 'all, through batch statistics', 'Nichol et al. 2018'],
  ['label spreading as a plain rule', '68.18%', 'all, 15 of each', 'Liu et al. 2019'],
  ['trained through label spreading', '69.43%', 'all, 15 of each', 'Liu et al. 2019'],
  ['edge labels, together', '76.37%', 'all; see below', 'Kim et al. 2019']]} />
<Prose>Three readings. <strong>Compare inside an exam.</strong> Among the methods that saw one question, the graph is 0.64 points ahead of class averages. MAML against plain Reptile is not one exam; against Reptile with batch statistics it is, and the order turns round.</Prose>
<Prose><strong>Look for the simple rule in the same exam.</strong> Liu and colleagues also print label spreading as a plain rule: 1.25 points behind the network trained through it, and ahead of every row that saw one question. (How the descriptions under the plain rule were trained, we did not find in the paper.)</Prose>
<Prose><strong>Ask for the mixture.</strong> For the last row, paper and program say different things. The paper’s section 4.2 describes “15 queries for each of 5 classes”. The released program (commit 205fa80 of June 2019, read on 26 December 2026) sets the number of questions in a graph to the number of classes, one of each. We do not know with which setting the printed numbers were made.</Prose>
<Prose>Does the mixture matter for published methods? Veilleux and colleagues (2021) kept 75 questions and only made the numbers uneven. For one method the score fell from 76.9% to 60.1%, for another from 71.8% to 67.3%. SimpleShot, class averages on rescaled descriptions that answer one question at a time, stood at 63.0%, one printed value that their table gives for both. (miniImageNet, one named example, ResNet-18. The first number of each pair is the printed score plus the printed drop.) Their summary: “more than half of the transductive methods evaluated perform overall worse than inductive baselines”. <strong>Transductive</strong> is the papers’ word for “sees all questions at once”, <strong>inductive</strong> for “one at a time”.</Prose>
<Prose>The peek can also be useful in earnest. Dhillon and colleagues (2020) go on training a large network on each new card. With the questions included it gets 68.11% instead of 59.62% with one named example, but 80.36% instead of 79.93% with five: again a gain for the poor.</Prose>

<H2>{"9. When is it a fair exam?"}</H2>
<Prose>Back to the box. Does it help to let all pieces talk before you name any? Yes, if you know only one piece of each puzzle and the loose ones belong to these puzzles. The 5 then has company that shows where Harbour ends. You do not need a graph network for it. On our signs, renewed averages did most of the work and stayed ahead of label spreading with equal numbers; the careful rule held up in every mixture except the smallest table. On the shaded puzzles, where averages fail, label spreading did better with 10 and 20 pieces of each than the small network that we trained, and a rule that knew how the pictures lie beat that network at every size. And if you are told that each puzzle has exactly one loose piece left, elimination beats every rule that was told nothing; the two rules told “equal numbers”, in the settings of the table, are level with it.</Prose>
<Prose>Seeing all questions is <strong>fair when the use looks like the exam</strong>:</Prose>
<ul>
<li>The things really arrive together, and you may wait for them. Or you have a pile of unnamed things of the same kinds from before.</li>
<li>They come in the mixture that was tested. If the program knows the mixture, so will you.</li>
<li>Strangers are as frequent as in the exam.</li>
<li>Every rival saw the same table and was told the same.</li></ul>
<Prose>If one of these fails, the score is not wrong. It answers another question.</Prose>
<Table caption="Which rule for which table?" headings={['What you have', 'What to take', 'Sees / told', 'Beware']} rows={[
  ['questions one at a time, no unnamed pile', 'class averages or votes', 'one / nothing', 'any score that needed the crowd is out of reach'],
  ['one named example, many unnamed of the same kinds', 'careful renewed averages; label spreading and counting along are close', 'all / nothing', 'search the settings on several mixtures; strangers do harm'],
  ['exactly one thing of each kind', 'hand out every name once', 'all / equal numbers', 'one missing or doubled thing breaks it'],
  ['equal numbers, guaranteed', 'renewed averages with equal totals', 'all / equal numbers', 'with other mixtures it can fall far below the plain average'],
  ['five or more named examples', 'class averages first', 'one / nothing', 'little is left to gain'],
  ['kinds without a centre, many pieces', 'label spreading, or piece by piece', 'all / nothing', `ask first what all your tables have in common: on our puzzles a rule told only that won at every equal size (but fell to ${p(mean(puzzle['one kind']['side by side']), 0)} on one kind)`],
  ['many past tasks, unclear who should hear whom', 'a trained graph network', 'one or all / what its practice cards share', 'with one of each, hearing the others made ours worse; practise as you will be asked, and put the rows above beside it; on our puzzles it lost to side by side at every size and to label spreading with 10 and 20 pieces']]} />

<div className="gm-branch">
<Prose className="gm-branch-head"><strong>Deeper: names on the edges.</strong></Prose>
<Prose>Kim and colleagues give every edge two numbers, “same” and “different”. Between known pieces they are (1, 0) or (0, 1). Every edge to a question starts at (½, ½). Take one known piece A, one known piece B and a question q, and leave out the edge of q to itself to keep it short.</Prose>
<Prose>A round has two steps. First every node gathers its neighbours twice, once weighted by “same” and once by “different”, and a network makes its new description. Then a second network looks at two descriptions and says how alike they are. Say it finds 0.8 for q and A and 0.3 for q and B. Multiply “same” by this score and “different” by one minus it:</Prose>
<Table caption="One update of the two edges of q" headings={['Edge', 'same × score', 'evened out', 'different × (1 − score)', 'evened out', 'new “same”']} rows={[['q–A', '0.5 · 0.8 = 0.40', '0.727', '0.5 · 0.2 = 0.10', '0.222', '0.766'], ['q–B', '0.5 · 0.3 = 0.15', '0.273', '0.5 · 0.7 = 0.35', '0.778', '0.260']]} />
<Prose>“Evened out” means: divide by the sum over the edges of q, so that together they keep the total they had before (here 1). At last the two numbers of an edge are scaled to sum to 1: 0.727/(0.727 + 0.222) = 0.766. After the last round, the score of a class is the sum of “same” over its known pieces. The network is trained to get every edge right, after every round.</Prose>
<Prose>With one question in the graph this is a learned vote with several rounds. With many, the edges between questions join in, and everything from sections 5 and 6 applies.</Prose>
<Prose className="gm-branch-end">End of the deeper part.</Prose></div>

<H2>{"Run it yourself"}</H2>
<Prose>The first program does the table of section 1 in both ways. The second holds all rules. The exams, the puzzles, the network and the tests are listed in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="table.py" />
<Output file="table.stdout.txt">{`all five loose pieces
  averages [2. 7.]  squared gaps of piece 5 [9. 4.]  names H H M M M
  averages [3.   7.75]  squared gaps of piece 5 [4.   7.56]  names H H H M M
  averages [3.5  8.67]  squared gaps of piece 5 [ 2.25 13.44]  names H H H M M
  names passed on, tau 4: Harbour's share for piece 5 in rounds 1, 2, 3, 40: 0.420 0.493 0.515 0.578
  names passed on, tau 8: Harbour's share for piece 5 in rounds 1, 2, 3, 40: 0.446 0.486 0.491 0.495
without 9 and 10
  averages [2. 7.]  squared gaps of piece 5 [9. 4.]  names H H M
  averages [3. 6.]  squared gaps of piece 5 [4. 1.]  names H H M
  names passed on, tau 4: Harbour's share for piece 5 in rounds 1, 2, 3, 40: 0.419 0.494 0.518 0.589
  names passed on, tau 8: Harbour's share for piece 5 in rounds 1, 2, 3, 40: 0.442 0.498 0.510 0.542
piece 5 hears H, M, 3, 4, 5, 9, 10 with shares 0.064 0.224 0.224 0.475 0.000 0.011 0.001`}</Output>
<Program file="rules.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 4 and 7 need paper and a calculator. Tasks 5, 6 and 8 ask for judgement.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two kinds of apples — by hand"}</H3>
<Prose>Apples are described by weight. The known apple of kind A has 10, that of kind B 20 (in units of ten grams). Loose apples: 12, 14, 16, 22, 24. (a) Which kind is the 16 alone? (b) Renew the averages until no name changes. (c) Take 22 and 24 away and repeat. What do you conclude about the 16?</Prose>
<details><summary>Hint</summary><Prose>Give every loose apple the name of the nearer average, then compute both averages with the known apple included.</Prose></details>
<details><summary>Solution</summary><Prose>(a) B: squared distances 36 and 16. (b) First names: 12, 14 to A; 16, 22, 24 to B. Averages (10 + 12 + 14)/3 = 12 and (20 + 16 + 22 + 24)/4 = 20.5. The 16 now has 16 against 20.25: A. New averages 13 and 22, with 9 against 36; nothing changes any more. (c) Averages 12 and 18: 16 against 4, it stays B. The two heavy apples decided about a light one. Whether A is true cannot be known from this table; the answer is only as good as the belief that the loose apples are of these two kinds.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two gloves — by hand"}</H3>
<Prose>Two lost gloves, p and q, and two owners, Ada and Ben. The squared distances to what each owner usually wears are 4 (Ada) and 5 (Ben) for p, and 1 and 9 for q. (a) Name each glove alone. (b) Each owner lost exactly one. Who owns what? (c) The promise in (b) is false: both gloves are Ada’s. How many errors do (a) and (b) make?</Prose>
<details><summary>Hint</summary><Prose>There are only two ways to hand out the owners. Add up the distances of each.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Both Ada. (b) p Ada and q Ben cost 4 + 9 = 13; p Ben and q Ada cost 5 + 1 = 6. So p is Ben’s, although alone it is nearer to Ada. (c) (a) makes none, (b) one. With a false promise a rule that relies on it must be wrong at least once here, however good the descriptions are.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Four voices against one — by hand"}</H3>
<Prose>Kind A has four known examples, kind B one. A question has the squared distances 3 and 2 to the two averages. A graph rule makes two rounds as in section 3, with <M>{"\\tau = 1"}</M>. (a) Which share does A get? (b) Which would it get from the class averages themselves? (c) How would you change the second round so that both agree?</Prose>
<details><summary>Hint</summary><Prose>After the first round, four nodes stand on the average of A. Each of them speaks in the second.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"4e^{-3}/(4e^{-3} + e^{-2}) = 0.595"}</M>: A wins, although B is nearer. (b) <M>{"e^{-3}/(e^{-3} + e^{-2}) = 0.269"}</M>. (c) Divide the loudness of every known example by the number of examples of its class, or subtract <M>{"\\ln K_n"}</M> from its score. It is the choice between adding up and averaging votes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Three to one — by hand"}</H3>
<Prose>The known examples lie at 2 (A) and 8 (B). Four questions: 3 is of kind A; 6, 7.5 and 9.5 are of kind B. (a) Name them by the nearer known example. (b) Take the questions’ own average away from the questions, and the known examples’ average away from those. Which question changes its name? (c) Between which bounds may the average of these four questions lie so that all names stay right?</Prose>
<details><summary>Hint</summary><Prose>After the subtraction the border between A and B lies at 0.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The border is 5, so all four are right. (b) The average is 6.5, and the questions become −3.5, −0.5, 1 and 3. The 6 is now on the side of A: wrong. (c) The border now lies at the questions’ average. It must lie between 3 and 6 to separate them. With two of each kind it would usually be near 5; three to one moved it to 6.5.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Good at home, bad outside — debugging"}</H3>
<Prose>A team names plants from photos, five kinds on a card and one named photo of each. At home, renewed averages gain 8 points over plain averages. In the field they lose 5. A colleague concludes that the photos in the field are worse. Name three other suspects from this lesson, and for each one run that could clear it. Which runs need no new photos?</Prose>
<details><summary>Hint</summary><Prose>What is on the field table that was not on the home table, and in which numbers?</Prose></details>
<details><summary>Solution</summary><Prose>The colleague’s idea does not explain why plain averages suffer less. Suspects: (1) the mixture: deal the home photos in the numbers of the field; (2) strangers: put photos of other plants among the home photos, in the share found in the field, or let an expert take the strangers out of the field photos; (3) a brittle setting, chosen on equal numbers: repeat the search on several mixtures and compare settings that were level at home. A fourth would be fewer unnamed photos: that makes the gain small, but not clearly negative. All runs but the expert’s work with the home photos.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A claim to check"}</H3>
<Prose>“Our graph method reaches 76%, class averages only 66%. So messages between examples are worth 10 points.” In the methods section you read that the graph holds all questions, 15 of each class. Which runs are missing before the second sentence may stand? List them in the order in which you would ask for them.</Prose>
<details><summary>Hint</summary><Prose>Between the two numbers three things change at once.</Prose></details>
<details><summary>Solution</summary><Prose>What changes: the rule is a trained graph, it sees all questions, and these come in equal numbers. (1) The same graph method with one question at a time: what is left of the 10 points when it does not peek? (2) Class averages renewed with all questions, and label spreading, on the same cards: what does peeking bring without a graph? (3) Both on uneven cards: what did the mixture bring? (4) The class average on the description of the graph method, since that may be better trained. Only a lead that remains against (2) and (4) belongs to the messages.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The bill"}</H3>
<Prose>In a graph of <M>{"n"}</M> things everyone hears everyone else. (a) How many shares are computed for 10 named things and 40 questions in one graph? (b) How many if each question gets its own graph with the 10 named things? (c) From how many questions on is the one large graph dearer?</Prose>
<details><summary>Hint</summary><Prose>A graph of <M>{"n"}</M> things has <M>{"n(n-1)"}</M> ordered pairs.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 50 · 49 = 2,450. (b) 40 · 11 · 10 = 4,400. (c) <M>{"(10 + m)(9 + m) > 110\\,m"}</M>. At <M>{"m = 90"}</M> both sides are 9,900; above that the large graph is dearer. It grows with the square of the number of questions, the small ones only in proportion. (Shares between the named things could be computed once and reused; then the small graphs are cheaper much earlier.)</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Four plans — decision"}</H3>
<Prose>For each plan say whether the program may look at all questions at once, what it may be told, and which simple rule belongs beside it. (a) Last night’s 500 photos are sorted this morning. (b) A scanner at a door names one visitor at a time, at once. (c) Ten medals, one for each of ten winners, photographed in one heap. (d) A clinic names the patients of one day together. On some days all have the same illness.</Prose>
<details><summary>Hint</summary><Prose>Ask when the things arrive, and who could know the numbers.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Yes, they are all there. It may not be told equal numbers. Beside it: careful renewed averages and label spreading. Test with uneven mixtures and strangers. (b) No. It may use older photos of the same visitors, if the scanner keeps them and is allowed to. Beside it: class averages. (c) Yes, and it may be told “one of each”. Beside it: handing out every name once with plain averages. Check that no medal is missing. (d) It may look, since they are there, but a day with one illness is exactly the exam on which an equal-numbers rule, a batch average and fully counted renewed averages fail. Test on single-illness days, keep the plain average beside it, and consider that a patient’s result should perhaps not depend on who else came that day.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Garcia and Bruna (2018), <a href="https://arxiv.org/abs/1711.04043">Few-Shot Learning with Graph Neural Networks</a>. Section 4 puts several earlier methods into one graph.</li>
<li>Bronskill and colleagues (2020), <a href="https://arxiv.org/abs/2003.03284">TaskNorm</a>. The clearest account of what batch statistics leak.</li>
<li>Veilleux and colleagues (2021), <a href="https://arxiv.org/abs/2204.11181">Realistic Evaluation of Transductive Few-Shot Learning</a>. What happens to published methods when the numbers are uneven.</li>
<li><a href={topic('gaussian-mixture-models-gmm-em-algorithm')}>Gaussian Mixture Models & EM</a> explains how class sizes are counted along; <a href={topic('meta-learning-benchmarks')}>Meta-Learning Benchmarks</a> says what the data sets of section 8 contain.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Opened on 26 December 2026.</Prose>
<ul><li>Garcia and Bruna (2018), <a href="https://arxiv.org/abs/1711.04043">arXiv 1711.04043</a>: nodes, edges and blank names (section 4), one question in a graph (section 3), 65.77 and 66.41 (table 2).</li>
<li>Liu and colleagues (2019), <a href="https://arxiv.org/abs/1805.10002">Learning to Propagate Labels</a>: 15 questions of each class; 68.18 and 69.43 (table 1).</li>
<li>Kim and colleagues (2019), <a href="https://arxiv.org/abs/1905.01436">Edge-Labeling Graph Neural Network for Few-shot Learning</a>: equations 1 to 8; section 4.2; 66.85 and 76.37 (table 1a). Their program: <a href="https://github.com/jmkim0309/fewshot-egnn/tree/205fa80ec7cb12550f7b52a63f921171f92dac4c">fewshot-egnn</a>, <code>train.py</code>.</li>
<li>Ren and colleagues (2018), <a href="https://arxiv.org/abs/1803.00676">Meta-Learning for Semi-Supervised Few-Shot Classification</a>: averages renewed with unnamed examples that are kept apart from the questions.</li>
<li>Nichol, Achiam and Schulman (2018), <a href="https://arxiv.org/abs/1803.02999">On First-Order Meta-Learning Algorithms</a>: 62.74, 65.99 and MAML’s 63.11 (table 1); what is shared through batch statistics (section 6.1).</li>
<li>Bronskill and colleagues (2020), <a href="https://arxiv.org/abs/2003.03284">arXiv 2003.03284</a>: 98.4, 21.6, 45.5, 26.9 (table 1, first-order MAML).</li>
<li>Veilleux and colleagues (2021), <a href="https://arxiv.org/abs/2204.11181">arXiv 2204.11181</a>: table 1, methods PT-MAP and TIM, and SimpleShot. Dhillon and colleagues (2020), <a href="https://arxiv.org/abs/1909.02729">A Baseline for Few-Shot Image Classification</a>: table 1, WRN-28-10, trained on training and validation classes.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_rules.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw a card as a graph and do a round of messages by hand; say which rounds make a vote, a class average and renewed averages, and under which condition; keep three sources of a gain apart: what the other unnamed things show, a mixture you were told beforehand, and a figure worked out from the batch at hand (section 7); say why renewed averages gain much with one named example and little with five; and read a results table by asking what each row saw and was told. Before you praise a method, you can name the simplest rule that saw the same table and was told the same: on our signs that was renewed averages, with one of each it was elimination, and on the shaded puzzles, where three pictures lie as long bands without a centre (section 4), a rule that only knew how the pictures lie; it beat our trained graph network at every size, and label spreading beat that network with 10 and 20 pieces of each.</Prose>
<Prose>In one line: unnamed things can teach each other their names when they are of the right kinds, but a score earned with a crowd is worth only as much as that crowd resembles yours.</Prose>
<Prose>Related lessons: <a href={topic('prototypical-networks')}>Prototypical Networks</a> for averages from named examples alone; <a href={topic('matching-networks')}>Matching Networks</a> for votes; <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a> for how cards are dealt.</Prose>
</section>
</div> };
