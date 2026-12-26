import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CardFigure, CausesFigure, HistogramFigure, PairFigure, RulesFigure, ShotsFigure, TraceFigure, WaysFigure, WritersFigure, deviation, middle, opening } from '../../components/lesson-labs/few-shot-reading-flow/FslFigures.jsx';
import { BoxesLab, DealLab, PlanLab, WaysShotsLab } from '../../components/lesson-labs/few-shot-reading-flow/FslLabs.jsx';
import { Table, fixed, signed } from '../../components/lesson-labs/few-shot-reading-flow/FslShared.jsx';
import results from '../few-shot-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/few-shot/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. */
const p = (v, digits = 0) => `${fixed(100 * v, digits)}%`, pts = (v, digits = 1) => fixed(100 * v, digits);
const share = a => a.map(k => k / 75), pixels = share(results.six.pixels), untrained = share(results.six.untrained), otherCards = share(results.six.untrained_other_cards);
const half = a => 1.96 * deviation(a) / Math.sqrt(a.length), gaps = untrained.map((v, i) => v - pixels[i]);
const cov = results.coverage, held = ([k, n]) => `${k} of ${n}`, rate = ([k, n, lo, hi]) => `${p(k / n)} (${p(lo)} to ${p(hi)})`;
const rules = results.rules, pm = ([m, h]) => `${p(m, 1)} ± ${pts(h)}`;
const diff = (name, digits = 1) => { const [m, h] = results.differences[name]; return `${signed(100 * m, digits)} points (95% interval ${signed(100 * (m - h), digits)} to ${signed(100 * (m + h), digits)})`; };
const order = ['three measurements', 'raw pixels', 'untrained encoder', 'centred pixels', 'stroke directions', 'trained encoder', 'linear map'];
const spreadCells = name => { const { mean, v } = results.spread[name], a = [v[0], v[1], v[2] / 15]; return [p(mean), ...a.map(x => pts(Math.sqrt(x))), pts(Math.sqrt(a[0] + a[1] + a[2]))]; };

export default { title: 'Few-Shot Learning & N-Way K-Shot Setup', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="fsl-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Nearest neighbours and distances, as in K-Nearest Neighbors (KNN); mean, variance and correlation, as in Random Variables, Expectation & Covariance; an interval for a mean, as in Hypothesis Testing & Confidence Intervals.">Learn how a program is tested on classes that it has seen only a few times: how such a test is built, why its score jumps, and what you may conclude from it.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 9. The parts marked “Deeper” and section 10 can wait.</Prose>

<Prose>You have found a box of notebooks, written in signs that nobody knows. You show a program five of the signs, one drawing of each. Then it gets drawings of the same five by other hands and has to tell which is which. It is right in {p(opening.high)} of the cases. A friend tries the same program with five other signs and gets {p(opening.low)}. Nothing in the program has changed. Which number should you believe?</Prose>

<H2>{"1. One card, one exam"}</H2>
<CardFigure />
<Prose>Think of a card with five signs on it, labelled 1 to 5. That is all the program may look at. Under the card wait other drawings of the same five signs, made by other hands. For each of them the program must say: 1, 2, 3, 4 or 5?</Prose>
<Prose>An ordinary image classifier has a fixed list of classes and hundreds of pictures of each. Here the list is <em>new on every card</em>, and there are a few pictures of each class. This is <strong>few-shot learning</strong>: solving a new task from a few examples of it. Its usual exam has names for all its parts:</Prose>
<Table caption="The parts of the exam" headings={['Name', 'Meaning', 'On the first card']} rows={[
  [<><strong>ways</strong> <M>{"N"}</M></>, 'how many classes are on the card', '5 signs'],
  [<><strong>shots</strong> <M>{"K"}</M></>, 'how many examples of each class the card shows', '1 drawing'],
  [<><strong>support set</strong> <M>{"S_i"}</M></>, <>the examples on the card, <M>{"N \\cdot K"}</M> in all</>, '5 drawings'],
  [<><strong>query set</strong> <M>{"Q_i"}</M></>, <>the drawings to be named, <M>{"Q"}</M> of each class</>, '15 drawings, 3 of each sign'],
  [<><strong>episode</strong> <M>{"i"}</M></>, 'one card with its queries', 'the whole exam']]} />
<Prose>So “5-way 1-shot” describes a card, not a program. A drawing is on the card or among the queries, never both. And the signs on the card must not have been used to train the program. How to make sure of that is the subject of <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a>.</Prose>
<Prose>A label is only a place on the card. Look at the small second card in the drawing: a sign that had label 5 has label 2 there. “Sign 2” means nothing without its card. A program cannot learn once and for all what a 2 looks like; it has to read the card.</Prose>
<Prose>What makes a card hard? Two things, and you can see both here:</Prose>
<WritersFigure />
<Prose>One sign looks different in every hand, and two different signs may differ in a single stroke. We made these signs with a small program that puts pen strokes together and gives each writer steady habits, such as a slant and a pen width. They belong to no real script and to no published collection. How different the hands are was our choice: we set it so that simple rules land between guessing and perfect. Every sign is drawn once by each of 20 writers. We can make as many as we like, and this will matter in section 8.</Prose>
<Prose>How could a program use such a card?</Prose>

<H2>{"2. The plainest rule"}</H2>
<Prose>Give the query the label of the example that it resembles most. For now, “resembles” means: compare the two pictures cell by cell. Here are three tiny signs, a 3-way 1-shot card, and one query of each.</Prose>
<TraceFigure />
<Prose>Query A differs from example A in one cell, from B in three and from C in seven. The answer is A, and that is right. Query B works too. Query C is a C that slipped to the right. Now it shares more cells with A than with its own example, and the rule says A. Two of three are right.</Prose>
<Prose>Real drawings have grey pixels, so we square the difference in each pixel and add up. For an example <M>{"x_n"}</M> of label <M>{"n"}</M> and a query <M>{"x"}</M>, the answer is the label with the smallest</Prose>
<Equation>{"d_n = \\lVert x - x_n \\rVert^2 = \\sum_{j} (x_j - x_{n,j})^2"}</Equation>
<Prose>If you know <a href={topic('k-nearest-neighbors-knn')}>K-Nearest Neighbors (KNN)</a>, this is it, with one neighbour. The only news is that the “training set” is replaced on every card. In code, for one card of 20 × 20 pictures:</Prose>
<CodeBlock language="python" filename="from one_card.py">{`examples = pixels[episode.support[0, :, 0]]            # [5, 400]
asked = pixels[episode.query[0]]                       # [5, 15, 400]
distance = ((asked[:, :, None] - examples[None, None]) ** 2).sum(-1)      # [true sign, query, sign on the card]
answers = distance.argmin(-1)`}</CodeBlock>
<Prose>With scikit-learn you would call <code>KNeighborsClassifier(n_neighbors=1)</code> and fit it again for every card. We checked this on 100 cards with 5 ways, 5 shots and 15 queries of each sign: it gave the same 7,500 answers.</Prose>
<Prose>Two of three on the tiny card. Is that good?</Prose>

<H2>{"3. What would guessing score?"}</H2>
<Prose>Someone who picks one of <M>{"N"}</M> labels at random is right in <M>{"1/N"}</M> of the cases on average: 33% with three ways, 20% with five, 5% with twenty. A score means nothing until you know this floor.</Prose>
<Prose>“On average” matters. A single card with 5 ways and 15 queries of each sign asks 75 questions. A guesser gets 15 of them right on average, but on one card it may be 10 or 20. On 95% of cards the guesser ends between 9 and 22, that is between 12% and 29%.</Prose>
<FlowCheck prompt="On a 20-way card a program is right in 22% of the cases, on a 5-way card another program in 44%. Which one is further above guessing, as a multiple?"><Prose>The first: 22% is 4.4 times the floor of 5%, and 44% is 2.2 times the floor of 20%. It does not follow that the first program is better. The two took different exams, and only a common exam can tell.</Prose></FlowCheck>
<Prose>Our program, the nearest example on raw pixels, got {p(opening.high)} on one card and {p(opening.low)} on another. Let us deal more cards.</Prose>

<H2>{"4. Deal another card"}</H2>
<Prose>We take 160 signs that were kept aside for tests and deal 600 cards: 5 ways, 1 shot, 15 queries of each sign. The rule never changes.</Prose>
<HistogramFigure />
<Prose>The mean is {p(middle(pixels), 1)}. Single cards run from {p(Math.min(...pixels))} to {p(Math.max(...pixels))}. For the opening we took the thirtieth card from the top and the thirtieth from the bottom: nine cards in ten lie between them. So neither number belongs to the program. What belongs to it is the <strong>average over many cards of a stated kind</strong>.</Prose>
<Prose>Why do cards differ so much? Three things are drawn by chance: which signs come up, which drawing of each sign is the example, and which drawings are asked. In the lab a first card is dealt. The upper row keeps its signs and examples and asks new queries. The middle row also takes new examples of the same signs. The lower row changes everything. The blue bar shows the spread of a row, one standard deviation to each side.</Prose>
<DealLab />
<Prose>Try 1, 5 and 15 queries. With one query of each sign the upper row jumps wildly, because five answers can only score 0, 20, 40% and so on. With 15 it is calm. In this collection it is even calmer than it should be: only 19 other drawings of each sign are left, and 15 of them are asked, so a new deal repeats most of the queries. The upper row then spreads by about 2.3 points. With fresh drawings it would be 5.0, the number that the formula and the table below give. But the lower rows stay wide. More questions about the same card tell you more about <em>that card</em>, not about the next one.</Prose>
<Prose>That can be written down. Let <M>{"A_i"}</M> be the accuracy on card <M>{"i"}</M>. If queries are drawn independently once the card is fixed, its variance is a sum of three parts:</Prose>
<Equation>{"\\operatorname{Var}(A_i) = v_{\\text{class}} + v_{\\text{support}} + \\frac{v_{\\text{query}}}{Q}"}</Equation>
<Prose>The first comes from the signs, the second from the choice of examples, the third from the queries. Only the third shrinks with <M>{"Q"}</M>. The mean of <M>{"n_{\\text{ep}}"}</M> independent cards has the variance</Prose>
<Equation>{"\\frac{1}{n_{\\text{ep}}}\\left( v_{\\text{class}} + v_{\\text{support}} + \\frac{v_{\\text{query}}}{Q} \\right)"}</Equation>
<Prose>More cards shrink all three parts. We measured the parts with 100 writers for each sign, 200 sets of five signs and 40 choices of examples for each set. Two of the three rules below come later in this lesson: “stroke directions” is a better description of a drawing than its pixels, and the “trained encoder” is a small network. For now, look only at the shares.</Prose>
<CausesFigure />
<Table caption="Spread of a card’s score by cause, in points of accuracy (standard deviations; 5 ways, 15 queries of each sign)" headings={['Rule', 'Mean', 'Signs alone', 'Examples alone', 'Queries alone', 'All']} rows={Object.keys(results.spread).map(name => [name.replace(/, 1$/, ', 1 shot').replace(/, 5$/, ', 5 shots'), ...spreadCells(name)])} />
<Prose>With one shot, the choice of the example is a large part of the luck. With five shots the rules compare the query with the average of the five drawings (section 6). The part of the examples shrinks, for all three rules: five drawings are seldom all odd. (Spreads do not add up, variances do.)</Prose>
<Prose>Others have looked for the extremes. Agarwal and colleagues (2021) kept a task and its queries fixed and <em>searched</em> for the best and the worst support pictures. They show two tasks with 5 ways and 1 shot. The accuracy of one published method went from 6.3% to 87.5% on the first and from 7.8% to 94.6% on the second. That is what a search can find, not what you meet by chance.</Prose>
<Prose>So if you may ask a fixed number of questions, should you ask more about each card, or deal more cards? Find out in the lab: keep the number of answers the same and trade one for the other.</Prose>
<PlanLab />
<Prose>If answers are all that you pay for, one query of each sign on as many cards as possible is best. But a card itself costs something, if only the time to set it up. That is why 15 queries of each class is a common choice, and why 60 would buy little.</Prose>
<Prose>We now average over cards. The average depends on what kind of cards they are.</Prose>

<H2>{"5. More signs on the card"}</H2>
<WaysFigure />
<Prose>With more ways the score must fall: every further sign is one more chance to be mistaken for something else. The same rule on the same signs scores {p(results.ways.exact[0], 1)} with 2 ways, {p(results.ways.exact[3], 1)} with 5 and {p(results.ways.exact[18], 1)} with 20. It has not become worse. A score without its number of ways says nothing.</Prose>
<Prose>Can we work out the 5-way score from the 2-way score? A tempting answer: against one rival the program wins {p(results.ways.exact[0])} of the time, a 5-way card has four rivals, so it wins {fixed(results.ways.exact[0], 2)}⁴ = {p(results.ways.exact[0] ** 4)}. That is the red dashed line, and it is far too low. Why?</Prose>
<Prose>Because queries are not equally easy. Suppose there are three kinds of query, equally common. An easy one beats a random rival with chance <M>{"u = 0.9"}</M>, a middling one with 0.6, an awkward one with 0.3. Fix the query first. Then its four rivals are separate chances, and we may multiply:</Prose>
<Table caption="From one rival to four" headings={['Query', 'Beats one rival', 'Beats four rivals']} rows={[['easy', '0.9', '0.9⁴ = 0.656'], ['middling', '0.6', '0.6⁴ = 0.130'], ['awkward', '0.3', '0.3⁴ = 0.008'], ['average', '0.6', '0.265']]} />
<Prose>The average is 0.265, twice as much as 0.6⁴ = 0.130. The awkward queries lose again and again, but they can lose only once each. The easy ones keep winning. So multiply for each query first and average afterwards:</Prose>
<Equation>{"\\text{accuracy}(N) = \\mathbb{E}\\left[u^{N-1}\\right]"}</Equation>
<Prose>The mean is over queries together with their own examples. This holds for one shot and for any rule that gives each class its own number and takes the best, if the rivals are drawn independently.</Prose>
<div className="fsl-branch">
<Prose><strong>Deeper: no sampling needed.</strong> A box with 160 signs and 20 writers holds an enormous number of cards. Still, the mean over <em>all</em> of them can be computed. Fix a query and its own example. For every other sign <M>{"c"}</M> in the box, count the share <M>{"b_c"}</M> of its drawings that lie farther from the query than the example does. A card wins if all its <M>{"N-1"}</M> rivals lose. So the query’s chance is the average of the products of <M>{"N-1"}</M> different <M>{"b_c"}</M>, over all choices of rivals from the other <M>{"C-1"}</M> signs. One pass over the signs builds these sums:</Prose>
<CodeBlock language="python" filename="from exact.py">{`sums = np.zeros((len(own), max(ways)))
sums[:, 0] = 1
for i in range(loses.shape[1]):                      # one rival sign after another
    sums[:, 1:] += sums[:, :-1] * loses[:, i:i + 1]  # leave it out, or put it on the card`}</CodeBlock>
<Prose>Divide <code>sums[:, N - 1]</code> by the number of choices, average over queries and examples, and you have the solid line of the drawing. The circles are 2,000 dealt cards each and agree with it. If a rival is exactly as far away as the right example, we count the query as wrong; among 193 million comparisons this happened 76 times.</Prose>
<p className="fsl-branch-end">End of the deeper part.</p></div>
<Prose>In the name “N-way K-shot” one letter is left.</Prose>

<H2>{"6. More examples of each sign"}</H2>
<Prose>With <M>{"K"}</M> examples of each sign the plainest idea is to average them, pixel by pixel, and to compare the query with the averages:</Prose>
<Equation>{"c_n = \\frac{1}{K} \\sum_{k=1}^{K} x_{n,k}, \\qquad d_n = \\lVert x - c_n \\rVert^2"}</Equation>
<Prose>Why should an average be a better example? Imagine that every sign has a true centre and that each drawing lands somewhere around it.</Prose>
<ShotsFigure />
<Prose>One example can lie anywhere in the circle. The mean of several lies closer to the centre, because their deviations partly cancel: the variance of a mean of <M>{"K"}</M> examples is <M>{"1/K"}</M> of that of one. But look at what does <em>not</em> shrink. The query is a single drawing, with all its own oddities. So shots help, each one less than the last, and in the end there is a ceiling that no number of examples can lift.</Prose>
<Prose>With one shot the mean is the example itself, and we are back at section 2. With <M>{"K"}</M> examples of each sign you could also keep them all and take the nearest single one. In our runs of section 9, at 5 ways and 5 shots, the mean was ahead by {diff('raw pixels: class mean minus nearest example, 5 shots')} on raw pixels and by {diff('trained encoder: class mean minus nearest example, 5 shots')} on the trained encoder. <a href={topic('prototypical-networks')}>Prototypical Networks</a> builds a whole method on this mean.</Prose>
<Prose>Now turn both dials.</Prose>
<WaysShotsLab />
<Prose>A new way always costs, a new shot always helps, and how much depends on the rule. For a good description, the step from 1 to 2 shots is already large and the one from 5 to 10 small.</Prose>
<div className="fsl-branch">
<Prose><strong>Deeper: how much do shots buy?</strong> Take the picture above literally. A drawing has <M>{"d"}</M> numbers; each is the sign’s own value plus independent normal noise with spread <M>{"\\sigma"}</M>. Two signs have centres a distance <M>{"\\Delta"}</M> apart. Let <M>{"D"}</M> be the squared distance from the query to the wrong mean, minus the one to the right mean. The rule is right when <M>{"D > 0"}</M>. Then</Prose>
<Equation>{"\\begin{aligned}\\mathbb{E}[D] &= \\Delta^2 \\\\ \\operatorname{Var}(D) &= 4\\Delta^2\\sigma^2\\left(1 + \\tfrac{1}{K}\\right) + \\frac{8 d \\sigma^4}{K} + \\frac{4 d \\sigma^4}{K^2}\\end{aligned}"}</Equation>
<Prose>Shots do not move the signs apart: the first line has no <M>{"K"}</M>. They remove noise. The parts with <M>{"d"}</M> are the price of comparing many noisy numbers, and they fade as <M>{"K"}</M> grows. What stays is <M>{"4\\Delta^2\\sigma^2"}</M>, the query’s own noise. For <M>{"d = 30"}</M>, <M>{"\\Delta = 4"}</M> and <M>{"\\sigma = 1"}</M> the variance is 488 with one shot, 246 with two and 130 with five, and it can never fall below 64. Real drawings are not a centre plus even noise, so take the form from this, not the numbers.</Prose>
<p className="fsl-branch-end">End of the deeper part.</p></div>
<Prose>We have a mean for each kind of card. How well do we know it, and when is one rule really better than another?</Prose>

<H2>{"7. Is one rule better than another?"}</H2>
<Prose>Two numbers belong to a mean of 600 cards, and they answer different questions. The <strong>spread</strong> says what one new card may bring: here ± {pts(deviation(pixels))} points, one standard deviation. The <strong>interval</strong> says how well we know the mean:</Prose>
<Equation>{"\\bar A \\pm 1.96 \\, \\frac{s}{\\sqrt{n_{\\text{ep}}}}"}</Equation>
<Prose>With <M>{"s"}</M> the spread, that is {p(middle(pixels), 1)} ± {pts(half(pixels))} points for our rule. (Where this comes from: <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>.) Papers print the second number. A reader who takes it for the first will be surprised by the next card.</Prose>
<Prose>Now a rival. An <strong>encoder</strong> is a network that turns a picture into a list of numbers; here 128 of them. We use one with random weights, which nobody has trained, and look for the nearest example among its numbers instead of among pixels. Surprisingly, it does better than the pixels. We gave both rules <em>the same 600 cards</em>:</Prose>
<PairFigure />
<Prose>The dots lie along the diagonal: a card that is hard for one rule tends to be hard for the other. That is worth a lot. Take the difference card by card, and the shared luck drops out.</Prose>
<Table caption="Untrained encoder minus raw pixels, 5 ways, 1 shot" headings={['How we compared', 'Difference', '95% interval']} rows={[
  ['the same 600 cards for both', `${signed(100 * middle(gaps), 1)} points`, `± ${pts(half(gaps), 2)}`],
  ['600 cards for one, 600 others for the other', `${signed(100 * (middle(otherCards) - middle(pixels)), 1)} points`, `± ${pts(Math.hypot(half(pixels), half(otherCards)), 2)}`]]} />
<Prose>The same work, and a much narrower interval. In formulas, <M>{"\\operatorname{Var}(A - B) = \\operatorname{Var}(A) + \\operatorname{Var}(B) - 2\\operatorname{Cov}(A, B)"}</M>, and separate cards give the last part away. So deal the cards once, save the random seed, and give every rule the same ones.</Prose>
<Prose>An interval of less than one point looks very sure. Sure about what?</Prose>

<H2>{"8. Sure about what?"}</H2>
<Prose>All our cards came from one box: 160 signs, 20 writers, each sign drawn once by each writer. We dealt 600 cards from it, and we could deal a million. The interval would shrink to nothing. But we would still know only this box.</Prose>
<Prose>Because our signs are made by a program, we can do what is hardly possible with collected data: make 200 boxes, each with new signs and new writers, and play the whole exam with each. And for each box we can compute the true mean over all its cards (section 5). So we can check what the usual interval holds. The lab shows 30 of the boxes and counts over all 200.</Prose>
<BoxesLab />
<Prose>First, the usual interval is right about its own question. It should hold the true mean of its own box in 95% of the cases, and with 600 cards it did in {held(cov.usual.own)} boxes. Now switch the target to the average of all boxes, that is, to what this rule scores on signs and writers <em>of this kind</em>. The same intervals hold it in {held(cov.usual.all)}. And if you deal more cards, it gets worse: the interval shrinks around its own box.</Prose>
<Prose>Nothing is wrong with the arithmetic. The true mean moves from box to box, from {p(cov.exact[2], 1)} to {p(cov.exact[3], 1)}, with a spread of {pts(cov.exact[1], 2)} points, and no card from one box can tell you that. <strong>This interval answers how well the average over this box is known. Readers often take it for more.</strong> Lafargue and colleagues (2024) call the two readings “closed” and “open” intervals.</Prose>
<Prose>What if no drawing is used twice? Deal each sign once: 160 signs make 32 cards. This seems to give independent cards, and the interval becomes much wider. We also tried larger boxes, with 640 signs but still 20 writers, so 128 cards.</Prose>
<Table caption="Does the interval hold the average over other boxes? 200 boxes, raw pixels, 5 ways, 1 shot, aim 95%" headings={['Cards', 'Half-width', 'Held it', 'Share, with its own 95% interval']} rows={[
  ['600 cards, drawings come back; 160 signs', `± ${pts(cov.usual.half, 1)}`, held(cov.usual.all), rate(cov.usual.all)],
  ['32 cards, each sign once; 160 signs', `± ${pts(cov.once_160.half, 1)}`, held(cov.once_160.all), rate(cov.once_160.all)],
  ['128 cards, each sign once; 640 signs', `± ${pts(cov.once_640.half, 1)}`, held(cov.once_640.all), rate(cov.once_640.all)]]} />
<Prose>This is much better than before, and still too seldom. And with four times as many cards it gets worse again. No sign and no drawing comes back, but the 20 <em>writers</em> do, on every card. If these twenty happen to write alike, all 128 cards are easy together. The 128 cards report a standard error of {pts(cov.once_640.error, 2)} points, while the mean really moves by {pts(cov.once_640.real, 2)} from box to box. Avoiding repeats helps only against what is not repeated.</Prose>
<Prose>The sound way is the plain one: several independent boxes, one mean from each, and an interval over those means. With ten of our boxes at a time, a t interval held the average of the others in {p(cov.ten.all)} of 20,000 random choices of ten, with a half-width of only ± {pts(cov.ten.half)} points.</Prose>
<Prose>Outside a made-up world you seldom have ten boxes. Then say what you have. A complete line in a report reads: “5-way 1-shot, 15 queries of each class, 600 episodes from 160 test classes by 20 writers: {p(middle(pixels), 1)} ± {pts(half(pixels))} (95%, over episodes from these classes and writers); spread between episodes {pts(deviation(pixels))}.” Ask yourself what comes back on card after card: signs, writers, cameras, speakers, days. The interval is silent about each of them. <a href={topic('meta-learning-evaluation-task-shift-adaptation-baselines')}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> builds the full protocol for a report.</Prose>
<div className="fsl-branch">
<Prose><strong>Deeper: signs or writers?</strong> Which of the two moves a box more? We made boxes with new writers for the same signs, and boxes with new scripts and signs for the same writers, 100 of each. The true mean moved by {pts(cov.writers.spread, 2)} points in the first case and by {pts(cov.signs.spread, 2)} in the second. For raw pixels in this family, then, the 20 writers matter more than the 160 signs, although hardly any report would count them. For another rule or other pictures it may be the other way round.</Prose>
<p className="fsl-branch-end">End of the deeper part.</p></div>
<Prose>We can now measure fairly. What should a new method be measured against?</Prose>

<H2>{"9. The rules to beat"}</H2>
<Prose>Raw pixels are a weak opponent. Before praising a method that has learned from many other signs, look at what can be had without that. We compare seven descriptions of a drawing. The rule on top is always the same: the nearest class mean.</Prose>
<ul>
<li><strong>Three measurements:</strong> amount of ink, height and width.</li>
<li><strong>Raw pixels:</strong> as before.</li>
<li><strong>Untrained encoder:</strong> the network of section 7, with random weights.</li>
<li><strong>Centred pixels:</strong> first move each drawing so that its ink balances in the middle.</li>
<li><strong>Stroke directions:</strong> centre the drawing, then note how much ink edge runs in each of 8 directions, in each of 5 × 5 cells. This is an old idea from handwriting and object recognition, written in about 30 lines, with nothing trained.</li>
<li><strong>Trained encoder:</strong> the same network, trained as an ordinary classifier to name 360 <em>other</em> signs. Then its last layer is thrown away. (Here each list of 128 numbers is scaled to length 1, for the untrained network too. In section 7 it was not.)</li>
<li><strong>Linear map:</strong> take the stroke directions of the same 360 signs and compute which mixtures of these numbers differ from sign to sign, but not from writer to writer. Keep 40 mixtures. This is linear discriminant analysis, a closed formula: no network, no training steps. We added this row after our plan was fixed and the other rows were known; it was scored once, on the same worlds and cards.</li>
</ul>
<RulesFigure />
<Table caption="Nearest class mean, 600 cards in each of 10 worlds; one world has its own signs, writers and one training. 95% t intervals over the worlds" headings={['Description', '5 ways, 1 shot', '5 ways, 5 shots', '20 ways, 1 shot', '20 ways, 5 shots']} rows={[['guessing', '20%', '20%', '5%', '5%'], ...order.map(k => [k, ...['5 ways, 1 shot', '5 ways, 5 shots', '20 ways, 1 shot', '20 ways, 5 shots'].map(s => pm(rules[s][k]))])]} />
<Prose>Read the 1-shot column from the top. An untrained network beats raw pixels. So “it beats pixels” does not show that anything was learned. Centring the drawing alone does better still: {diff('centred pixels minus untrained encoder, 5 ways, 1 shot')} against the untrained network. And stroke directions, with no training at all, cover most of the way from raw pixels to the trained encoder. None of the rows so far has learned from other signs.</Prose>
<Prose>Does it help to learn from other signs? Yes. At 5 ways and 1 shot the trained encoder is ahead of stroke directions by {diff('trained encoder minus stroke directions, 5 ways, 1 shot')}; at 5 ways and 5 shots by {diff('trained encoder minus stroke directions, 5 ways, 5 shots')}. Against raw pixels it would have been {diff('trained encoder minus raw pixels, 5 ways, 1 shot')}, but most of that gap a description made by hand closes as well.</Prose>
<Prose>Does it take a network? Not here. The linear map learns from the same 360 signs and gains {diff('linear map minus stroke directions, 5 ways, 1 shot')} over the stroke directions that it starts from. That puts it ahead of our trained encoder; encoder minus map is {diff('trained encoder minus linear map, 5 ways, 1 shot')}. This is one small encoder with one way of training, so it is no verdict on networks. But without this row, we would have praised the network for something that a formula does better.</Prose>
<Prose>“Few-shot” does not mean, by the way, that the whole system saw few pictures. This encoder saw 7,200. Only the five signs on the card are new and scarce.</Prose>
<Prose>One more rule belongs on the list: fit a small classifier to the card itself. With 5 ways and 5 shots we fitted a logistic regression to the 25 examples of each card, on the numbers of the trained encoder. It scored {pm(results.logistic['trained encoder'])}; compared with the class mean that is {diff('trained encoder: logistic minus class mean')}. On raw pixels the same comparison gives {diff('raw pixels: logistic minus class mean')}. On stroke directions it gives {diff('stroke directions: logistic minus class mean')}, which lifts them to {pm(results.logistic['stroke directions'])}, close behind the trained encoder. So the simple rules, too, deserve some care before they are beaten.</Prose>
<Prose>The history of the field tells the same story. Vinyals and colleagues (2016), who made this exam popular, already listed raw pixels with 41.7% at 5-way 1-shot on Omniglot, a collection of real handwritten characters. Chen and colleagues (2019) found that an ordinary classifier with a new last layer, trained with care, is competitive with many methods made for few shots. Wang and colleagues (2019) got strong results from the nearest class mean on the features of an ordinary classifier, once these were centred and scaled to length 1.</Prose>
<Prose>This is the core of the program that scores every card. Each rule only has to give each class a number:</Prose>
<Program file="cards.py" />
<Prose>Should the encoder be trained on cards instead, so that training looks like the exam? <a href={topic('episodic-training')}>Episodic Training</a> takes up this question. <a href={topic('transfer-learning-vs-meta-learning')}>Transfer Learning vs. Meta-Learning</a> asks when plain pretraining is enough.</Prose>

<H2>{"10. Deeper: same name, different exam"}</H2>
<Prose>“20-way 1-shot” does not fix an exam. Before you compare two published numbers, check four things.</Prose>
<Prose><strong>Where do the signs of a card come from?</strong> Take all five from one script, and they share their strokes. In our worlds, that alone changed the 5-way 1-shot score by {diff('one script minus any scripts, raw pixels')} for raw pixels, {diff('one script minus any scripts, stroke directions')} for stroke directions and {diff('one script minus any scripts, trained encoder')} for the trained encoder. With Omniglot both kinds are in use. Its makers drew all 20 characters of a card from one alphabet; many later papers mix the alphabets. Lake and colleagues (2019) report an error of 13.7% for one method on the first kind and 4.0% on the second. Two things differ there, the cards and the amount of training data, so the gap has no single cause.</Prose>
<Prose><strong>Are all cards alike?</strong> In Meta-Dataset (Triantafillou and colleagues, 2020) the number of ways changes from card to card, from 5 up to 50, and each class has its own number of shots. The cards come from several data sets. One mean over such cards is a mean over many different exams.</Prose>
<Prose><strong>How many queries and cards, and which interval?</strong> Snell and colleagues (2017) used 600 test episodes with 15 queries of each class on miniImageNet and state that their 95% intervals are over these episodes. Chen and colleagues used 600 and 16, Wang and colleagues 10,000 and 15. More cards make a narrower interval, not a better method.</Prose>
<Prose><strong>What may the program know?</strong> On a usual card every sign has exactly <M>{"Q"}</M> queries. A program that sees all queries at once can use that, for instance by handing out each label equally often. This is extra information that a user would not give. <a href={topic('graph-neural-network-based-meta-learning')}>Graph Neural Network-Based Meta-Learning</a> discusses it.</Prose>
<Prose>Outside this field “few-shot” is used more loosely. The examples in a prompt for a language model are called shots too, but there is usually no fixed number of ways, and nobody deals cards. See <a href={topic('foundation-models-as-few-shot-learners')}>Foundation Models as Few-Shot Learners</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 3 need only paper. Tasks 4 and 7 use the programs of this lesson. Task 7 is a stretch.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two drum patterns — by hand"}</H3>
<Prose>Two rhythms, A and B, are written as five beats, x for a hit and – for a rest. The card is 2-way 2-shot.</Prose>
<Table caption="The card and two queries" headings={['Rhythms', 'First', 'Second']} rows={[['examples of A', 'x x x x x', 'x – – – –'], ['examples of B', 'x x – – –', '– – x x –'], ['queries', 'x x – – x (an A)', '– x – – – (a B)']]} />
<Prose>Write a hit as 1 and a rest as 0. Which labels does the nearest class mean give, and which the nearest single example? What does each rule score?</Prose>
<details><summary>Hint</summary><Prose>The mean of A is (1, ½, ½, ½, ½). Add up the squared differences beat by beat.</Prose></details>
<details><summary>Solution</summary><Prose>The mean of B is (½, ½, ½, ½, 0).</Prose>
<Table caption="Squared distances" headings={['Query', 'Mean of A', 'Mean of B', 'Nearest A', 'Nearest B']} rows={[['the A', '1', '2', '2', '1'], ['the B', '2', '1', '2', '1']]} />
<Prose>The class mean gets both right. The nearest example calls the first query B, because x x – – – differs from it in one beat only: 1 of 2. One card with two queries proves nothing about the rules, of course; it shows only that they can disagree.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. From duels to a crowd"}</H3>
<Prose>A plant app compares each photograph with one stored picture of each species. In tests with two species it is right 90% of the time. A closer look shows two kinds of photograph, equally common. Sharp ones always win their duel; blurred ones win four in five. What will the app score with ten species? A colleague says 0.9⁹ = 39%. What assumption is behind that number?</Prose>
<details><summary>Hint</summary><Prose>Fix the kind of photograph first. How many rivals does it meet?</Prose></details>
<details><summary>Solution</summary><Prose>Sharp: 1. Blurred: 0.8⁹ = 0.134. The mean is (1 + 0.134)/2 = 0.567, so about 57%. The colleague assumes that every photograph is equally hard, that is, that each duel is lost or won afresh. Our calculation has an assumption too: for one photograph, the rivals are independent, and new species are as easy or hard to beat as those tested.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Six thousand seconds"}</H3>
<Prose>For 5-way cards you have estimated <M>{"v_{\\text{class}} + v_{\\text{support}} = 0.005"}</M> and <M>{"v_{\\text{query}} = 0.045"}</M>. Setting up a card takes 20 seconds, each answer takes 1 second, and you have 6,000 seconds. Which number of queries of each class is best: 1, 3, 5, 15 or 30? How well will you know the mean?</Prose>
<details><summary>Hint</summary><Prose>One card costs <M>{"20 + 5Q"}</M> seconds. Write the variance of the mean with the number of cards that you can pay for.</Prose></details>
<details><summary>Solution</summary><Prose>You can pay for <M>{"6000/(20 + 5Q)"}</M> cards, so the variance of the mean is <M>{"(0.005 + 0.045/Q)(20 + 5Q)/6000"}</M>. Without the 6000 the five values are 1.25, 0.70, 0.63, 0.76 and 1.11. Five queries are best: 133 cards, one card’s variance 0.014, and a half-width of <M>{"1.96\\sqrt{0.014/133} = 0.020"}</M>, or 2 points. Setting the slope to zero gives <M>{"Q = \\sqrt{0.045 \\cdot 20 / (0.005 \\cdot 5)} = 6"}</M>, hardly better than 5. The more a card costs to set up, the more you should ask about it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A score that is too good — debugging"}</H3>
<Prose>A colleague’s program scores the nearest example at 5 ways, 5 shots and 15 queries well above yours, on the same signs. This is how it deals one sign with its 20 writers:</Prose>
<CodeBlock language="python" filename="the colleague's sampler">{`examples = rng.choice(20, shot, replace=False)
queries = rng.choice(20, query, replace=False)`}</CodeBlock>
<Prose>Find the fault. What share of the queries is affected at 5 shots, and what at 1 shot? Write a test that catches it, and repair the sampler. Does the class mean gain from the fault too?</Prose>
<details><summary>Hint</summary><Prose>Take one query. With what chance is its writer also among the examples?</Prose></details>
<details><summary>Solution</summary><Prose>The two draws do not know of each other, so a query can be one of the examples on its own card. The chance is <M>{"K/20"}</M>: a quarter at 5 shots, one in twenty at 1 shot. The nearest example then has the distance 0 and is always right. The class mean gains too: one fifth of the right mean is then the query itself, which pulls that mean towards it. The repair is one draw, cut in two:</Prose>
<CodeBlock language="python" filename="repaired">{`who = rng.permutation(20)[:shot + query]
examples, queries = who[:shot], who[shot:]
assert not set(examples) & set(queries)`}</CodeBlock>
<Prose>Our run of <a href={files + 'leaky_sampler.py'}>leaky_sampler.py</a>, 600 cards each:</Prose>
<Output file="leaky_sampler.stdout.txt">{`as found - queries that are also examples: 0.250, nearest example 0.714, class mean 0.734
repaired - queries that are also examples: 0.000, nearest example 0.619, class mean 0.649`}</Output></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two papers"}</H3>
<Prose>Paper 1 reports 62.0 ± 0.8 for its method, paper 2 reports 62.9 ± 0.8. Both used 600 episodes from the same 20 test classes, each with its own random episodes; the intervals are 95%. (a) Is the difference settled, even for these 20 classes? (b) Suppose both had used the same 600 episodes and got the same numbers. How strongly would the two methods’ scores have to be correlated from episode to episode for the difference to be settled? (c) You may ask the authors for one file. Which?</Prose>
<details><summary>Hint</summary><Prose>For (b), the half-width of the difference is <M>{"0.8\\sqrt{2(1 - r)}"}</M> when both spreads are equal and <M>{"r"}</M> is the correlation.</Prose></details>
<details><summary>Solution</summary><Prose>(a) No. The difference is 0.9, its half-width <M>{"\\sqrt{0.8^2 + 0.8^2} = 1.13"}</M>, so the interval runs from −0.2 to 2.0. (b) We need <M>{"0.8\\sqrt{2(1-r)} < 0.9"}</M>, so <M>{"1 - r < 0.633"}</M> and <M>{"r > 0.37"}</M>. Two rules that look at the same pictures often reach that. (c) The accuracy of every single episode, with the seeds or lists that say which pictures it held. Then you can run your method on the same episodes and take differences. Even then you would speak about these 20 classes only.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Design the exam"}</H3>
<Prose>A nature reserve wants a camera trap that can be told about a new species with three photographs and then recognises it. About twelve species live around each camera. There are 90 species in the archive, photographed by 40 cameras over two years; often one animal triggers ten pictures in a row. Write down the ways, shots and queries, what a query must not share with the examples, two simple rules to beat, and the sentence with which you will report the result.</Prose>
<details><summary>Hint</summary><Prose>What will the camera meet in use that it has not seen on the card? What would make the exam easier than that?</Prose></details>
<details><summary>Solution</summary><Prose>A good answer has these points; the numbers may differ.</Prose>
<ul><li>12 ways and 3 shots, because that is the use. The 12 species of a card should live around one camera, not come from all 90 at random: neighbours may look alike.</li>
<li>Queries, say 5 of each species, from another burst than the examples, better from another night. Pictures of one burst are almost the same picture. If the new camera will hang elsewhere, examples and queries from different cameras.</li>
<li>Species used for training are never on a card.</li>
<li>Rules to beat: guessing (1 in 12), always answering with the species most common at that camera, the nearest example on a simple description such as size and colour, and a ready-made image network with nearest class means.</li>
<li>Report: “12-way 3-shot, species of one camera, queries from other nights: mean over cards, with an interval over <em>cameras</em>, spread between cards, and the same for the simple rules on the same cards.” Forty cameras are the independent pieces here, not the thousands of cards.</li></ul></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Uneven cards — stretch"}</H3>
<Prose>In real life one sign comes with one example and another with ten. Write a dealer that gives each of the 5 signs its own number of shots, from 1 to 10, and 10 queries. Score the nearest class mean and the nearest single example on 1,000 such cards of raw pixels, and split the queries by the number of examples that their own sign had. Your dealer is right if no drawing appears twice on a card, every row belongs to its sign, and each number of shots comes up about equally often. Is either rule unfair to signs with few examples? Which is worse, and why?</Prose>
<details><summary>Hint</summary><Prose>A query of a sign with one example meets a rival with ten. What do ten examples do to the nearest distance, and what do they do to the noise in a mean?</Prose></details>
<details><summary>Solution</summary><Prose>One solution is <a href={files + 'uneven_cards.py'}>uneven_cards.py</a>. For each number of shots it prints how many signs had it (about 500 of the 5,000 are expected) and the share of right answers on the queries of these signs, for the class mean and for the nearest single example:</Prose>
<Output file="uneven_cards.stdout.txt">{`shots  signs   mean  nearest
    1    496   0.08     0.24
    2    513   0.29     0.39
    3    494   0.48     0.48
    4    507   0.58     0.57
    5    484   0.65     0.61
    6    501   0.72     0.68
    7    488   0.74     0.71
    8    533   0.77     0.73
    9    489   0.80     0.76
   10    495   0.80     0.78
  all   5000  0.592    0.594`}</Output>
<Prose>Both are unfair, and the class mean is worse. A sign with ten examples has ten chances to lie close to a query by accident; that hurts the nearest example. For the mean, the noise counts: the squared distance from a query to a mean of <M>{"K"}</M> examples contains a part <M>{"d\\sigma^2/K"}</M>, in the terms of section 6. One example carries all of it, a mean of ten only a tenth. So the smooth mean of a wrong sign looks closer than the single right example: here a sign with one example is found less often than by guessing. With equal shots this part is the same for every sign and drops out of the comparison. On uneven cards one can estimate it and subtract it.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Lafargue and colleagues (2024), <a href="https://arxiv.org/abs/2409.02850">Oops, I Sampled it Again: Reinterpreting Confidence Intervals in Few-Shot Learning</a>. The two readings of the interval, on real collections of pictures.</li>
<li>Dhillon and colleagues (2020), <a href="https://arxiv.org/abs/1909.02729">A Baseline for Few-Shot Image Classification</a>. Asks for the spread between episodes beside the interval, and looks at what makes an episode hard.</li>
<li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">A Closer Look at Few-Shot Classification</a>. What happens when simple rules get the same care as new methods.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read in the parts named, on 25 December 2026.</Prose>
<ul><li>Vinyals and colleagues (2016), <a href="https://arxiv.org/abs/1606.04080">Matching Networks for One Shot Learning</a>, section 4 and Table 1: the N-way k-shot exam, guessing at 1/N, raw pixels on Omniglot.</li>
<li>Snell, Swersky and Zemel (2017), <a href="https://arxiv.org/abs/1703.05175">Prototypical Networks for Few-shot Learning</a>, sections 2.2, 2.4, 3.1 and 3.2: support and query sets, class means, episodes and queries in the tests.</li>
<li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">arXiv 1904.04232</a>, sections 3 and 4.</li>
<li>Wang and colleagues (2019), <a href="https://arxiv.org/abs/1911.04623">SimpleShot</a>, sections 2 and 3.</li>
<li>Lake, Salakhutdinov and Tenenbaum (2019), <a href="https://arxiv.org/abs/1902.03477">The Omniglot challenge: a 3-year progress report</a>, Table 1.</li>
<li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset</a>, section 3.2.</li>
<li>Agarwal and colleagues (2021), <a href="https://arxiv.org/abs/2110.13953">arXiv 2110.13953</a>, Figure 1 and Algorithm 1: the search for good and bad support pictures.</li>
<li>Lafargue and colleagues (2024), <a href="https://arxiv.org/abs/2409.02850">arXiv 2409.02850</a>, sections 1 to 4.</li>
<li>Cao, Law and Fidler (2020), <a href="https://arxiv.org/abs/1909.11722">A Theoretical Analysis of the Number of Shots in Few-Shot Learning</a>, section 3: a bound that rises with shots and levels off. The calculation in section 6 is our own.</li>
<li>scikit-learn: <a href="https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html">NearestCentroid</a> and <a href="https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html">KNeighborsClassifier</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, their tests (<a href={files + 'test_glyphs.py'}>shared</a>, <a href={files + 'test_few_shot.py'}>this lesson</a>), and <a href={files + 'data-provenance.md'}>where the drawings and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now build an N-way K-shot exam and say what guessing scores on it; name the three causes that make scores jump and tell which of them more queries remove; explain why accuracy falls with ways and rises with shots; compare two rules on the same cards; say what an interval holds and what it does not; and list the simple rules that a new method must beat.</Prose>
<Prose>And the two numbers of the opening? Believe neither. They are two draws from a wide heap. Believe the mean over many cards, and only for the kind of signs and writers that it was measured on.</Prose>
<Prose>Lessons that continue from here: <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a> for keeping test classes really new, <a href={topic('episodic-training')}>Episodic Training</a> for training on cards, <a href={topic('prototypical-networks')}>Prototypical Networks</a> and <a href={topic('matching-networks')}>Matching Networks</a> for learned ways to compare, <a href={topic('meta-learning-benchmarks')}>Meta-Learning Benchmarks</a> for the published collections, and <a href={topic('meta-learning-problem-formulation')}>Meta-Learning Problem Formulation</a> for the wider question of learning across tasks. Libraries that deal such cards for you are compared in <a href={topic('meta-learning-libraries')}>Meta-Learning Libraries</a>; we ran none of them here.</Prose>
</section>
</div> };
