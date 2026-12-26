import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BoundaryFigure, ExtraFigure, FormsFigure, LettersFigure, ShopFigure, SpacesFigure, TiltFigure, UnevenFigure, WordsFigure, spaceNames, tiltCount } from '../../components/lesson-labs/prototypes-reading-flow/ProFigures.jsx';
import { ClubLab, LineLab, StandInLab, UnevenLab } from '../../components/lesson-labs/prototypes-reading-flow/ProLabs.jsx';
import { Table, fixed, signed } from '../../components/lesson-labs/prototypes-reading-flow/ProShared.jsx';
import { mean } from '../prototypes-model.js';
import results from '../prototypes-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/prototypes/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. */
const { equal, forms, uneven, words, shape, differences, clouds } = results;
const map = 'linear map', strokes = 'stroke directions', raw = 'raw pixels';
const p = (v, digits = 1) => `${fixed(100 * v, digits)}%`;
const at = (name, rule = 'average', n = 5) => p(mean(equal[name][`${n} cards`][rule]));
const gap = (name, digits = 1) => { const [m, h] = differences[name]; return `${signed(100 * m, digits)} ± ${fixed(100 * h, digits)}`; };
const size = (name, digits = 1) => { const [m, h] = differences[name]; return `${fixed(100 * Math.abs(m), digits)} ± ${fixed(100 * h, digits)}`; };
const inForms = (rule, J, name = map) => p(mean(forms[name][`${J} forms`][rule]));
const byCount = (rule, K, name = map) => p(mean(uneven[name].by[rule].map(w => w[K - 1])));
const over = (rule, how, name = map) => p(mean(uneven[name][how][rule]));
const told = (rule, K, name) => p(mean(words[name][`${K} cards`][rule]));

export default { title: 'Prototypical Networks', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="pro-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The N-way K-shot exam and the class mean, as in Few-Shot Learning & N-Way K-Shot Setup; training on such exams, as in Episodic Training; weights, bias and a fitted linear classifier, as in Linear & Logistic Regression.">Learn why one average can stand for a whole class, how to write “nearest average” as a classifier with weights, and what to do when one average is not enough.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6 and 8. The parts marked “Deeper” can wait; nothing on that route needs them.</Prose>

<Prose>In a wool shop hangs a board with snippets, three from each knitter. Under the counter lies a loose one. Whose is it? You could hold it against every snippet on the board. But the board is crowded, so the shop decides to keep a single stand-in for each knitter. The shopkeeper takes the plain average of the three: average redness, average lightness. No knitter ever made that colour. Why should it be a good stand-in? And when will it send a snippet to the wrong knitter?</Prose>

<H2>{"1. One snippet to stand for three"}</H2>
<Prose>Give each snippet two numbers from 0 to 10: how red it is, and how light. Nora left (9, 2), (8, 3) and (7, 1). Tom left (1, 8), (2, 9) and (3, 7). Their averages are (8, 2) and (2, 8). The loose snippet is (6, 5).</Prose>
<ShopFigure />
<Prose>It lies nearer to Nora’s stand-in, so it goes to Nora. In machine learning the knitters are <strong>classes</strong>, their snippets are the <strong>examples</strong>, and the average is called a <strong>prototype</strong>. The rule “take the class with the nearest average” is the one you worked through by hand in <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>. We now ask why it uses the average, and not some other point.</Prose>
<Prose>Take one number instead of two, and three examples: 1, 2 and 9. Which single number <M>{"a"}</M> stands for them best? That depends on what a miss costs.</Prose>
<ul><li>If a miss costs the <em>square</em> of its distance, the best stand-in is 4, the average. The total cost is 9 + 4 + 25 = 38.</li>
<li>If a miss costs its <em>plain</em> distance, the best is 2, the middle example. The total is 1 + 0 + 7 = 8; at 4 it would be 10.</li>
<li>If only the <em>largest</em> miss counts, the best is 5, halfway between the ends.</li></ul>
<Prose>In the lab a stand-in walks along the line. Move the third number: the average follows it a third of the way, while the middle one does not care.</Prose>
<StandInLab />
<Prose>So the average is not “the best stand-in”. It is the best stand-in <em>for squared distance</em>. Is that luck with the numbers 1, 2 and 9?</Prose>

<H2>{"2. Why the square picks the average"}</H2>
<Prose>Compare the cost at 4 with the cost anywhere else. At 2 the squares add up to 1 + 0 + 49 = 50. That is 38 + 12, and 12 is 3 × 2²: three examples, times the squared step from 4 to 2.</Prose>
<ExtraFigure />
<Prose>This works for any examples <M>{"x_1, \\dots, x_K"}</M> with any number of coordinates. Let <M>{"c"}</M> be their average. Then for every point <M>{"a"}</M></Prose>
<Equation>{"\\sum_{i=1}^{K} \\lVert x_i - a \\rVert^2 = \\sum_{i=1}^{K} \\lVert x_i - c \\rVert^2 + K \\lVert a - c \\rVert^2"}</Equation>
<Prose>To see why, write <M>{"x_i - a = (x_i - c) + (c - a)"}</M> and square. The mixed terms add up to <M>{"2 (c - a) \\cdot \\sum_i (x_i - c)"}</M>, and that sum is zero, because the differences from an average cancel. The last term of the equation is never negative and vanishes only at <M>{"a = c"}</M>. So the average costs least, whatever the shape of the cloud. (<a href={topic('k-means-hierarchical-clustering')}>K-Means</a> rests on the same fact.)</Prose>
<Prose>The same equation shows the weak side. One example with a wrong label pulls the average by <M>{"1/K"}</M> of its distance, however far away it is.</Prose>

<div className="pro-branch"><H3>{"Deeper: which other distances pick the average?"}</H3>
<Prose>The square is not alone. Take a smooth, strictly convex function <M>{"F"}</M>, and measure how far <M>{"F(x)"}</M> lies above the flat plane that touches <M>{"F"}</M> at <M>{"a"}</M>: <M>{"D(x, a) = F(x) - F(a) - \\nabla F(a) \\cdot (x - a)"}</M>. This is a <strong>Bregman divergence</strong>. For <M>{"F(x) = \\lVert x \\rVert^2"}</M> it is the squared distance. The argument above goes through again: <M>{"\\sum_i D(x_i, a) = \\sum_i D(x_i, c) + K\\, D(c, a)"}</M>. So the average is the best stand-in, provided that it takes the <em>second</em> place and lies where <M>{"F"}</M> is defined. Under smoothness conditions the reverse holds too: a cost for which the average is always best is of this kind (Banerjee and colleagues, 2005).</Prose>
<Prose>A second member is the <a href={topic('entropy-cross-entropy-kl-divergence')}>KL divergence</a> between recipes, with <M>{"F(x) = \\sum_j x_j \\log x_j"}</M>. Two scarves are 90% and 50% red wool. If the cost is <M>{"\\mathrm{KL}(\\text{scarf} \\,\\Vert\\, \\text{stand-in})"}</M>, the best stand-in is the average, 70% red, with cost 0.2035. Turn the direction round and the best is 75%, with cost 0.2231. A KL divergence picks the average in one direction only.</Prose>
<p className="pro-branch-end">End of the deeper part.</p></div>

<Prose>A good summary of one class says nothing yet about telling two classes apart. What does the shop do when it compares two averages?</Prose>

<H2>{"3. A classifier nobody fitted"}</H2>
<Prose>Expand the squared distance from a new snippet <M>{"x"}</M> to the average <M>{"c_k"}</M> of class <M>{"k"}</M>:</Prose>
<Equation>{"-\\lVert x - c_k \\rVert^2 = \\underbrace{-\\lVert x \\rVert^2}_{\\text{equal for all classes}} + \\underbrace{2 c_k}_{w_k} \\cdot\\, x \\;\\underbrace{-\\lVert c_k \\rVert^2}_{b_k}"}</Equation>
<Prose>The first part is the same for every class, so it cannot change the winner. What remains is a <a href={topic('linear-logistic-regression')}>linear classifier</a> with weights <M>{"w_k = 2 c_k"}</M> and bias <M>{"b_k = -\\lVert c_k \\rVert^2"}</M>. Nora’s weights are (16, 4), Tom’s are (4, 16), and both biases are −68. For the loose snippet (6, 5):</Prose>
<ul><li>Nora: 16 · 6 + 4 · 5 − 68 = 48. Her squared distance is 13.</li>
<li>Tom: 4 · 6 + 16 · 5 − 68 = 36. His squared distance is 25.</li></ul>
<Prose>The scores differ by 12, and so do the distances. The boundary between the two is a straight line, exactly halfway between the averages and at a right angle to the line that joins them.</Prose>
<BoundaryFigure />
<Prose>In the lab the loose snippet strolls over the board. Move Nora’s average and watch the line, the weights and the biases.</Prose>
<LineLab />
<Prose>Nobody fitted these weights. No steps, no learning rate: average, double, done. In the program a row of <code>cards</code> is one example:</Prose>
<CodeBlock language="python" filename="from rules.py">{`def averages(cards, labels, N):
    """The stand-ins: one average for each class, [N, d]."""
    member = np.eye(N)[labels]                                 # [n, N]
    return (member / member.sum(0)).T @ cards


def squared_distance(a, b):
    return (a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T


def nearest_average(asked, c):
    return -squared_distance(asked, c)


def linear_form(c):
    """The same answers from weights and a bias: score = asked @ w.T + b."""
    return 2 * c, -(c ** 2).sum(1)`}</CodeBlock>
<Prose>The formula is also a good place to <em>start</em> fitting. Proto-MAML sets a new last layer to exactly these weights and biases, then improves them by a few gradient steps (Triantafillou and colleagues, 2020). And it is older than the networks: Mensink and colleagues used it for photographs in 2013.</Prose>
<Prose>When is no better classifier possible? If all classes are equally common, every class is a round normal cloud of the same width, and the true centres are known, nearest centre makes the fewest errors. An average of a few examples only estimates such a centre. With equally many examples in each class and no idea where centres usually lie, it stays the best rule.</Prose>
<Prose><strong>What about cosine?</strong> Many programs compare directions instead of points. Then the average needs one more step. Take the examples (6, 0) and (0, 1). Their average (3, 0.5) points almost the way of the long one, 9.5° away from it, and the cosines to the two examples add up to 1.151. Scale each example to length 1 first, and the average points to 45°, with a sum of 1.414, the best possible. So: scale each example, average, and scale the average again. Without the last step you compare by dot product, and a class whose examples point in different directions gets a short average and loses.</Prose>
<Prose>Round clouds of equal width: that is a strong demand. Do real descriptions look like that?</Prose>

<H2>{"4. When is the average enough?"}</H2>
<Prose>Two classes can be easy to separate and still defeat their averages. In the upper picture both clouds are long and lean the same way. The line halfway between the averages runs through both of them.</Prose>
<TiltFigure />
<Prose>The lower picture shows the same points after one change of coordinates: divide by the spread in each direction, so that the clouds become round. Now the averages do well. The classes have not changed, only their description. So whether an average is enough depends on the numbers in which we describe the examples.</Prose>
<Prose>We tested this on the drawn signs of <a href={topic('few-shot-learning-n-way-k-shot-setup')}>the few-shot lesson</a>. A <em>world</em> has 600 made-up signs, each drawn by 20 writers. From 360 past signs a program may learn. The test asks about 160 new ones: 20 signs at a time, a few examples of each, 10 further drawings to name. Two rules answer the same questions:</Prose>
<ul><li><strong>Nearest average</strong>, as above.</li>
<li><strong>A fitted classifier</strong>: ridge regression with one output for each class, fitted anew on the examples of every test. It can lean its boundary; how strongly it is held back is set by one penalty.</li></ul>
<Prose>They answer in six descriptions of a drawing. Raw pixels, centred pixels and stroke directions (how much ink runs which way in which part) are computed by fixed rules. The untrained encoder is a small network with random weights. Two descriptions have learned from past signs. “Tilt undone” takes the 200 stroke numbers and makes the average cloud of a <em>past</em> sign round, as in the picture. The “linear map” of <a href={topic('episodic-training')}>Episodic Training</a> does this too and then keeps only the 40 directions in which past signs differ most. All six are treated alike: subtract the average past drawing, then scale to length 1.</Prose>
<SpacesFigure />
<Table caption="20 new signs at a time, ten worlds. Guessing gives 5%." headings={['Description', 'Average, 2 examples', 'Average, 5 examples', 'Average, 10 examples', 'Fitted minus average at 5, in points', 'Spread along the line']} rows={Object.keys(spaceNames).map(n => [n === 'tilt undone' ? 'stroke directions, tilt undone' : spaceNames[n], at(n, 'average', 2), at(n), at(n, 'average', 10), gap(`fitted - average, ${n}, 5 cards`), fixed(mean(shape[n]['along the line']), 3)])} />
<Prose>The numbers after ± are half the width of a 95% t interval over the ten worlds: if it reaches 0, the difference is not settled (<a href={topic('few-shot-learning-n-way-k-shot-setup')}>how such intervals work</a>). The penalty was chosen for each description and each number of examples from 12 values between 0.003 and 1,000, on validation signs of three other worlds. (With 2 examples the largest value won for raw pixels and for “tilt undone”: there the classifier wants to be held back as far as it can be.)</Prose>
<Prose>On stroke directions the fitted classifier wins by {size(`fitted - average, ${strokes}, 5 cards`)} points: the clouds are tilted, and it leans its boundary. Now undo the tilt once, from past signs. The plain average rises from {at(strokes)} to {at('tilt undone')} and passes the classifier fitted on the tilted numbers ({at(strokes, 'fitted')}), without fitting anything for the new signs. Once the tilt is gone, and on the linear map too, a fitted classifier no longer helps. On pixels it does not help either; there both rules are poor.</Prose>
<Prose>This does not say that a fitted classifier is weak, nor that an average is always enough. It says where the work is done: once, on past classes, instead of anew for every handful of examples. The rule “nearest average” is the same in every row; from raw pixels to the linear map it more than doubles its score.</Prose>
<Prose><strong>One measure explains the gain.</strong> Draw the line that joins two averages. How far do the drawings of a sign scatter along it, as a share of the gap between the averages? We call this the <strong>spread along the line</strong>. Only this direction matters for the boundary, and small is good. Undoing the tilt cuts it from {fixed(mean(shape[strokes]['along the line']), 3)} to {fixed(mean(shape['tilt undone']['along the line']), 3)}. (The linear map has about the same spread and still scores higher; a deeper part below looks for the reason.)</Prose>
<H3>{"Training a network for this rule"}</H3>
<Prose>A <strong>Prototypical Network</strong> (Snell, Swersky and Zemel, 2017) lets a network find such a description. An encoder turns each picture into a list of numbers. In every training step we deal a small exam from past classes, average the examples of each class, and use the scores of section 3 in the usual <a href={topic('entropy-cross-entropy-kl-divergence')}>cross-entropy</a>. The gradient runs through the averages into the encoder. The rule itself has nothing to learn.</Prose>
<CodeBlock language="python" filename="from proto_net.py">{`def prototype_loss(encoder, scale, pictures, N, K, Q):
    """pictures: sign after sign, K examples first, then Q questions."""
    z = F.normalize(encoder(pictures), dim=1).view(N, K + Q, -1)
    c = z[:, :K].mean(1)                                       # [N, d]: the averages
    asked = z[:, K:].reshape(N * Q, -1)
    w, b = 2 * c, -(c ** 2).sum(1)                             # nearest average, written as a linear classifier
    truth = torch.arange(N).repeat_interleave(Q)
    return F.cross_entropy(scale * (asked @ w.T + b), truth)`}</CodeBlock>
<Prose>What does this do to the clouds? We looked at the encoders of <a href={topic('episodic-training')}>Episodic Training</a>: twelve worlds, 1,000 training steps of 120 drawings each. Two things differ from the program above. The score was the cosine times a learned number. And each training test gave only one example of a sign: a step had three tests of 5 signs with 1 example and 7 questions each, or one test of 60 signs with 1 example and 1 question each. So in training every “average” was a single drawing. Only the test in the table averages five.</Prose>
<Table caption="Encoders before and after training, 20 new signs at a time, twelve other worlds. Guessing gives 5%." headings={['Encoder', 'Average, 5 examples', 'Spread along the line']} rows={[['untrained', 'untrained'], ['5 ways', 'trained on tests of 5 past signs'], ['60 ways', 'trained on tests of 60 past signs']].map(([k, t]) => [t, p(mean(clouds[k]['average, 5 cards'])), fixed(mean(clouds[k]['along the line']), 3)])} />
<Prose>Training halves the spread along the line. The linear map reached a similar spread in its own worlds, so the rule can also work well without a network. That does not make the network useless: what a trained encoder adds to the linear map is measured in <a href={topic('episodic-training')}>Episodic Training</a>, in the same worlds for both. For photographs we have no such simple description to start from.</Prose>
<Prose>How many classes should a training exam have? More than the test, in the original paper: for a 5-way 1-shot test on handwritten letters, training with 5, 20 and 60 ways gave 97.4, 98.7 and 98.8%. <a href={topic('episodic-training')}>Episodic Training</a> asks what the extra classes really do, and whether practising by exams is needed at all.</Prose>

<div className="pro-branch"><H3>{"Deeper: how many directions does a cloud use?"}</H3>
<Prose>“Tilt undone” and the linear map have about the same spread along the line, but the map scores higher. A second measure may tell why: the number of <strong>directions in use</strong>. It is 1 if a cloud is a thin line, and 200 if it is round in 200 coordinates. It matters when examples are few. Then the averages themselves are off, a little in every direction, and all these errors enter the distance.</Prose>
<Table caption="Directions in use by the cloud of a new sign. The trained encoders come from twelve other worlds." headings={['Description', 'Directions in use']} rows={[...Object.keys(spaceNames).map(n => [n === 'tilt undone' ? 'stroke directions, tilt undone' : spaceNames[n], fixed(mean(shape[n].directions), 0)]), ['encoder trained on tests of 5 past signs', fixed(mean(clouds['5 ways'].directions), 0)], ['encoder trained on tests of 60 past signs', fixed(mean(clouds['60 ways'].directions), 0)]]} />
<Prose>With the tilt undone the clouds fill {fixed(mean(shape['tilt undone'].directions), 0)} directions, on the map only {fixed(mean(shape[map].directions), 0)}. If this is the reason, the map should gain most when examples are few. It does: it leads by {size(`${map} - tilt undone, average, 2 cards`)} points at 2 examples, {size(`${map} - tilt undone, average, 5 cards`)} at 5 and {size(`${map} - tilt undone, average, 10 cards`)} at 10. That fits the reason; it does not prove it.</Prose>
<Prose>The trained encoders use more directions than the untrained one. So in these runs the network did not learn to draw all pictures of a sign onto one point. It moved the scatter away from the lines between signs.</Prose>
<p className="pro-branch-end">End of the deeper part.</p></div>

<div className="pro-branch"><H3>{"Deeper: square or cosine?"}</H3>
<Prose>The 2017 paper found squared distance far better than cosine, and suspected the reason of the deeper part of section 2: cosine is no Bregman divergence. A year later Oreshkin and colleagues tried again on photographs, 5 ways and 5 shots. Squared distance scored 67.7 and 68.9% (trained with 5 and 20 ways), cosine 54.5 and 53.9%. Then they multiplied the cosine by one number, chosen on validation classes, before the softmax. It scored 68.2 and 68.1%.</Prose>
<Prose>So most of the gap was scale. A cosine lies between −1 and 1. With 5 classes, scores of 1 for the right class and −1 for the others give the right one a chance of only 65%, so the loss keeps pushing where nothing is left to gain. Squared distances have no such ceiling. In our tests, with the average scaled again, cosine and squared distance differed by at most 0.8 points on average, whichever description we took.</Prose>
<p className="pro-branch-end">End of the deeper part.</p></div>

<Prose>All this supposed that a class is one cloud. What if it is two?</Prose>

<H2>{"5. A club that knits red and white"}</H2>
<Prose>A knitting club leaves two snippets, a red one (9, 4) and a white one (1, 10). The average is (5, 7): pink. Nobody in the club knits pink. But Uma does; her average is (5, 6). Now the club’s own red snippet (9, 4) has squared distance 25 to the club’s stand-in and 20 to Uma’s. It goes to Uma.</Prose>
<Prose>In the lab the club has three red and three white snippets. Uma’s wool wanders from dark to light. Then let the club keep two averages.</Prose>
<ClubLab />
<Prose>The average still has the lowest squared cost, as section 2 promised. It is the best <em>single</em> point for a class that has none. How much does that hurt? Suppose every class has two forms, and all forms lie at the same distance <M>{"\\Delta"}</M> from each other. A snippet exactly at its form has squared distance <M>{"\\Delta^2/4"}</M> to its own class average and <M>{"3\\Delta^2/4"}</M> to another. The lead is <M>{"\\Delta^2/2"}</M>; with one form it would be <M>{"\\Delta^2"}</M>. So two forms halve the lead. They need not break the rule. It breaks when another class sits in between, like Uma.</Prose>
<Prose>Letters are such classes: A and a share a name, not a shape. We built them by putting one, two or four signs under one name.</Prose>
<LettersFigure />
<Prose>A rule could keep several averages. But who tells it how many? Four ways to go on:</Prose>
<ul><li><strong>Always two averages.</strong> Divide the examples of each class into the two groups that lower the squared cost most. This rule has been told a number.</li>
<li><strong>Split while it pays.</strong> Divide a group only if this takes away more than a price, then ask again for each part. The price is a multiple of the usual squared width, the average squared distance of a past drawing from the centre of its sign. (Two times this width did best in three other worlds.)</li>
<li><strong>Soft vote.</strong> Every example votes for its class, with a share that falls with its squared distance. This is the rule of <a href={topic('matching-networks')}>Matching Networks</a>; with one example for each class it chooses like the nearest average.</li>
<li><strong>Told the forms.</strong> One average for each true form. No real program knows this; it shows what is possible.</li></ul>
<FormsFigure />
<Table caption="Linear map, 10 classes at a time, 8 examples of each in all, ten worlds. Guessing gives 10%." headings={['Rule', 'What it was told about the forms', '1 form', '2 forms', '4 forms']} rows={[
  ['one average', 'nothing', 'average'], ['nearest example', 'nothing', 'nearest card'], ['fitted classifier', 'nothing', 'fitted'], ['split while it pays', 'nothing; one price from other worlds', 'split while it pays'], ['soft vote', 'nothing; one sharpness from other worlds', 'soft vote'], ['always two averages', 'the number two', 'two averages'], ['told the forms', 'how many, and which example has which', 'forms known']].map(([a, b, r]) => [a, b, ...[1, 2, 4].map(J => inForms(r, J))]).concat([['one average, stroke directions', 'nothing', ...[1, 2, 4].map(J => inForms('average', J, strokes))], ['one average, raw pixels', 'nothing', ...[1, 2, 4].map(J => inForms('average', J, raw))]])} />
<Prose>With one form, one average is enough on the linear map, and looking for more costs little: “split while it pays” loses {size(`split while it pays - average, ${map}, 1 forms`)} points. (On stroke directions the fitted classifier and the soft vote are ahead even then.) With two forms the single average falls to {inForms('average', 2)}. Several averages or the soft vote bring back almost all of what a rule reaches that is told the forms ({inForms('forms known', 2)}). A fitted classifier has straight boundaries as well and gains only {size(`fitted - average, ${map}, 2 forms`)} points here. On the tilted stroke directions it gains more, {size(`fitted - average, ${strokes}, 2 forms`)}, but the soft vote gains {size(`soft vote - average, ${strokes}, 2 forms`)}.</Prose>
<Prose>With four forms and two examples of each, one average gets {inForms('average', 4)}. “Always two” is now the wrong number, with {inForms('two averages', 4)}. The split and the soft vote beat it, and so does the plain nearest example with {inForms('nearest card', 4)}. None of the three was told how many forms there are.</Prose>
<Prose><strong>Which one to take?</strong> On the linear map the split and the soft vote share the lead. On stroke directions the vote beats the split by {size(`split - vote, ${strokes}, 1 forms`)}, {size(`split - vote, ${strokes}, 2 forms`)} and {size(`split - vote, ${strokes}, 4 forms`)} points at one, two and four forms. With two or four forms the split is no better there than the nearest example. So the vote is the more dependable of the two. It keeps all examples; the split keeps only a few averages, which matters if the board is crowded.</Prose>
<Prose>Could we train the encoder so that both forms of a letter fall into one cloud? For past letters, yes. For a new one it would have to know that two unlike shapes share a name, and nothing in the shapes says so. Published work points the same way: when whole alphabets were the classes, one average reached 65.6% and several averages 92.0%. The nearest examples did as well, with 92.4% (Allen and colleagues, 2019, 10-way 10-shot).</Prose>
<Prose>The club had one cloud too many. The next class has one cloud, but far fewer examples than its neighbour.</Prose>

<H2>{"6. One snippet against ten"}</H2>
<Prose>Nora is new and has left one snippet. Tom has left ten. A new snippet of Nora’s turns up. Is the comparison fair?</Prose>
<Prose>Look at the noise in the averages. Let <M>{"d\\sigma^2"}</M> be the usual squared width of a class: the average squared distance of an example from the true centre. An average of <M>{"K"}</M> examples misses the centre too, by <M>{"d\\sigma^2/K"}</M> in squared distance. So, on average,</Prose>
<Equation>{"\\mathbb{E}\\,\\lVert x - c_k \\rVert^2 = \\lVert x - \\text{true centre} \\rVert^2 + \\frac{d\\sigma^2}{K_k}"}</Equation>
<Prose>On average every distance is too long, and the one to Nora’s single snippet is too long by ten times as much as Tom’s. Her snippets are sent to Tom because her average is noisy, not because they look like his.</Prose>
<Prose>The lab makes 1,500 pairs of knitters by chance. Each snippet has 30 numbers. A bar right of the dashed line means the right knitter is nearer. Watch both heaps while Nora brings more snippets; then set her back to one and try the repairs.</Prose>
<UnevenLab />
<Prose>Two repairs come from the formula.</Prose>
<Prose><strong>Correct the bias.</strong> Subtract <M>{"d\\sigma^2/K_k"}</M> from each squared distance, with the width measured on past classes. In section 3’s terms only <M>{"b_k"}</M> changes: it grows by <M>{"d\\sigma^2/K_k"}</M>. If this helps the class with one example, we have found the reason.</Prose>
<Prose><strong>Pull the average.</strong> One snippet says little, so do not take it at its word. Move the average towards the centre of all past classes, the more the fewer examples it has:</Prose>
<Equation>{"\\hat{c}_k = \\frac{K_k}{K_k + K_0}\\, c_k + \\frac{K_0}{K_k + K_0}\\, c_{\\text{past}}"}</Equation>
<Prose>This is the formula of <a href={topic('meta-learning-problem-formulation')}>Meta-Learning Problem Formulation</a>. There <M>{"K_0"}</M> is the variance within a class divided by the variance between the centres of classes, both measured on the past. With <M>{"K_0 = 1"}</M>, a single example counts half and ten count 91%. In our drawings <M>{"K_0"}</M> is about {fixed(mean(shape[map].width.map((v, i) => v / shape[map].between[i])), 1)} on the linear map.</Prose>
<Prose>The test deals 5 new signs, each with its own number of examples from 1 to 10, and asks 10 drawings of each.</Prose>
<UnevenFigure />
<Table caption="Linear map, 5 signs at a time, 1 to 10 examples of each, ten worlds. Guessing gives 20%." headings={['Rule', 'Signs with one example', 'Signs with ten examples', 'All signs count equally', 'Questions in the shares of the examples']} rows={[
  ['average as it is', 'average'], ['bias corrected', 'bias corrected'], ['average pulled', 'pulled'], ['average scaled to length 1', 'scaled to length 1'], ['nearest example', 'nearest card'], ['fitted classifier', 'fitted']].map(([a, r]) => [a, byCount(r, 1), byCount(r, 10), over(r, 'equal'), over(r, 'shares')]).concat([[strokes, 'stroke directions'], [raw, 'raw pixels']].map(([n, t]) => [`average as it is, ${t}`, byCount('average', 1, n), byCount('average', 10, n), over('average', 'equal', n), over('average', 'shares', n)]))} />
<Prose>The fitted classifier has no class weights here: every example counts once, so a sign with ten examples has more say in the fit.</Prose>
<Prose>Left as it is, the average finds only {byCount('average', 1)} of the drawings of a sign with one example, against {byCount('average', 10)} for a sign with ten. On raw pixels it finds {byCount('average', 1, raw)}, fewer than by guessing. The bias correction lifts the first number by {size(`bias corrected - average, ${map}, 1 of 1 to 10`)} points. So the reason was right: the noisy average made those distances too long. But it costs {size(`bias corrected - average, ${map}, 10 of 1 to 10`)} points at signs with ten examples.</Prose>
<Prose>The pull does nearly as much for the sign with one example ({gap(`pulled - average, ${map}, 1 of 1 to 10`)} points) and costs less at ten ({size(`pulled - average, ${map}, 10 of 1 to 10`)}). We recommend it for uneven numbers of examples. It repairs nothing else: if every class has one example, the pull shrinks all averages alike, and the answers stay almost the same. Even simpler is to scale each average to length 1. It needs no number from the past.</Prose>
<Prose>Which repair pays depends on what will be asked. In the last column a sign with ten examples is also asked for ten times as often as a sign with one. There the correction loses {size(`bias corrected - average, ${map}, shares`, 2)} points, while the pull changes next to nothing ({gap(`pulled - average, ${map}, shares`, 2)}). On stroke directions, counted this way, leaving the average alone beats all three repairs by a little. And the clouds matter here too: on stroke directions, with all signs counting equally, the fitted classifier gets {over('fitted', 'equal', strokes)} and the pull {over('pulled', 'equal', strokes)}. So report the score by number of examples, and say how you weigh the classes.</Prose>
<Prose>The effect is known from photographs. Ochal and colleagues (2021) tested a network trained on 5 examples of each of 5 classes. With 5 examples of each class it scored 64.4%; with 1 to 9 at random, 55.5%, although the average number was the same.</Prose>
<Prose>One example is little. Can a class have a stand-in with none?</Prose>

<H2>{"7. An order by telephone"}</H2>
<Prose>A customer calls: “Something very red and rather dark.” No snippet, but the shop can still write (9, 2) on a card and hang it on the board. The rule does not ask where a stand-in comes from. It only needs a point in the same space.</Prose>
<Prose>For our signs the words name, for each stroke, one of nine places, one of four directions, and whether it is bent. They leave out length, exact place and depth of the bend.</Prose>
<WordsFigure />
<Prose>There are three ways from words to a stand-in:</Prose>
<ul><li><strong>Draw it.</strong> Draw a straight stroke of middling length for every stroke named, and describe this drawing like any other. Nothing is learned.</li>
<li><strong>Learn it.</strong> On the 360 past signs, fit a ridge regression from the words, as counts, to the centre of the sign.</li>
<li><strong>Both.</strong> Give the regression the words and the drawing.</li></ul>
<Prose>If examples arrive later, mix them in. This is the pull of section 6 again, only towards the point from the words, <M>{"c_k^{\\text{words}}"}</M>, instead of the centre of all classes:</Prose>
<Equation>{"\\hat{c}_k = \\frac{K c_k + K_w\\, c_k^{\\text{words}}}{K + K_w}, \\qquad K_w = \\frac{d\\sigma^2}{e}"}</Equation>
<Prose>Here <M>{"e"}</M> is the average squared error of the point from the words, measured on past signs. If words miss by as much as one example does, then <M>{"K_w = 1"}</M> and they weigh as much as one example in the mix.</Prose>
<Table caption="5 new signs at a time, ten worlds. Guessing gives 20%." headings={['Description', 'Where the stand-in comes from', 'No example', '1 example', '2 examples', '5 examples']} rows={[[strokes, 'stroke directions'], [map, 'linear map']].flatMap(([n, title]) => [['cards alone', 'examples only'], ['drawn from the words', 'drawn from the words'], ['learned from the words', 'learned from the words'], ['learned from both', 'learned from both']].map(([r, t]) => [title, t, r === 'cards alone' ? '—' : told(r, 0, n), told(r, 1, n), told(r, 2, n), told(r, 5, n)]))} />
<Prose>With no example at all, the plain drawing from the words already names {told('drawn from the words', 0, strokes)} on stroke directions. It needed no learning, and it beats the map learned from the words alone in both descriptions. Words and drawing together are best on the linear map, with {told('learned from both', 0, map)}. One real example is better still.</Prose>
<Prose>Words and one example together beat the example alone, by {size(`drawn from the words + cards - cards, ${strokes}, 1 cards`)} points on stroke directions (words drawn) and {size(`learned from both + cards - cards, ${map}, 1 cards`)} on the linear map (learned from both). At five examples the gain has shrunk to {size(`drawn from the words + cards - cards, ${strokes}, 5 cards`, 2)} and {size(`learned from both + cards - cards, ${map}, 5 cards`, 2)}: still there, but too small to matter. We had expected none.</Prose>
<Prose>Our describer never errs: the words are read off the strokes from which the signs are made. Even so, a world of 600 signs has only 573 to 590 different descriptions. Real descriptions are poorer. Snell and colleagues described each species of bird by 312 numbers, for features such as the colour of its feathers. With no picture at all, their network named 54.6% of photographs rightly among 50 new species. Networks that match pictures with whole sentences carry the idea further; see <a href={topic('clip-language-supervised-visual-learning')}>CLIP</a>.</Prose>

<H2>{"8. Choosing a stand-in"}</H2>
<Prose>Back to the shop. <strong>Why is the plain average such a good stand-in?</strong> If a miss costs its squared distance, no other single point lies closer to the examples, whatever their shape. And if the classes are round clouds of equal width, the nearest average is also the right way to tell them apart, with weights that can be written down at once.</Prose>
<Prose><strong>When is it not?</strong> When the clouds are long and tilted, when a class has several forms, when one class has far fewer examples than another, and when an example carries a wrong label. The average is still the cheapest single point then. But it answers how to sum up a class, not how to tell classes apart. For each case there is a repair: undo the tilt on past classes; let all examples vote when a class has several forms; pull the averages when the numbers of examples are uneven; look at the example that lies far away.</Prose>
<Table caption="What to look for, and what to do" headings={['What you see', 'What goes wrong', 'What to try first']} rows={[
  ['A fitted classifier beats the nearest average', 'clouds are tilted or of unequal width', 'undo the tilt once, from past classes, or train the description'],
  ['The nearest example beats the average', 'often classes with several forms', 'let all examples vote; split while it pays if you cannot keep them all'],
  ['Classes with fewer examples than the others are almost never chosen', 'their averages are noisier, so distances to them are longer than to the others', 'pull averages to the past centre; report by number of examples'],
  ['One example lies far from the rest', 'perhaps a wrong label', 'look at it; compare with the point of least plain distance'],
  ['You compare by cosine', 'long examples dominate', 'scale each example, average, scale again'],
  ['No example yet, but a description', 'no average', 'a stand-in from the words, then mix']]} />
<Prose>One habit covers most of this: run the nearest average, the nearest example and a fitted classifier on the same questions. The program below repeats the hand examples of this lesson.</Prose>
<Program file="wool.py" />
<Output file="wool.stdout.txt">{`Stand-in a for the numbers 1, 2, 9
  squared distance  best at 4.00, cost 38.00
  plain distance    best at 2.00, cost 8.00
  largest distance  best at 5.00, cost 4.00
  squared distance at 2: 50 = 38 + 3 * (4 - 2)^2

Two knitters: redness, lightness
  Nora  average [8. 2.], weights [16.  4.], bias -68: score 48, squared distance 13
  Tom   average [2. 8.], weights [ 4. 16.], bias -68: score 36, squared distance 25

Cosine: the snippets (6, 0) and (0, 1)
  average first, then scale    direction  9.5 degrees, sum of cosines 1.151
  scale first, average, scale  direction 45.0 degrees, sum of cosines 1.414

The club knits red (9, 4) and white (1, 10); Uma knits pink
  the club's own red snippet: squared distance to the club's average 25.0 to Uma 20.0

Two recipes, 90% and 50% red wool
  KL(example, stand-in): best at 70.0% red, cost 0.2035
  KL(stand-in, example): best at 75.0% red, cost 0.2231`}</Output>
<Prose>What our tests cannot say: the signs are drawn by a program, so the sizes of the effects belong to them. The order of the rules may change with photographs. All settings were chosen in worlds of the same kind.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 6 need paper and a calculator. Task 7 is a bug hunt, and task 8 asks for judgement.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A wrong label"}</H3>
<Prose>Five examples of a class have the values 3, 4, 4, 5 and 34. The last one belongs to another class. Find the best stand-in for squared and for plain distance, and the total plain distance of both. Where would the average be without the wrong example?</Prose>
<details><summary>Hint</summary><Prose>For plain distance take the middle value.</Prose></details>
<details><summary>Solution</summary><Prose>The average is 50/5 = 10; the middle value is 4. The plain distances add up to 7 + 6 + 6 + 5 + 24 = 48 at 10, and to 1 + 0 + 0 + 1 + 30 = 32 at 4. Without the wrong example the average is 4. The wrong one lies 30 away from that and moved it by 30/5 = 6. At 10 there is no example at all.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Weights by hand"}</H3>
<Prose>The averages of two classes are (3, 0) and (1, 4). Write down weights and biases. Score the query (2, 1), and check the result with the squared distances. Where does the boundary cross the line that joins the averages?</Prose>
<details><summary>Hint</summary><Prose>Double each average; the bias is minus its squared length.</Prose></details>
<details><summary>Solution</summary><Prose>The weights are (6, 0) and (2, 8), the biases −9 and −17. The scores are 12 − 9 = 3 and 4 + 8 − 17 = −5. The squared distances are 1 + 1 = 2 and 1 + 9 = 10. Both differ by 8, and the first class wins. The boundary crosses at the midpoint (2, 2), where both scores are 3.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A fair distance"}</H3>
<Prose>A query has squared distance 20 to the average of class A, which has 1 example, and 15 to that of class B, which has 6. The usual squared width of a class is 12. Which class wins without and with the bias correction? What would you check before you use the correction in a program where class A is also rare among the questions?</Prose>
<details><summary>Hint</summary><Prose>Subtract the width divided by the number of examples.</Prose></details>
<details><summary>Solution</summary><Prose>Without it B wins, 15 against 20. With it A has 20 − 12 = 8 and B has 15 − 2 = 13, so A wins. The correction treats the classes as equally common among the questions. If A is rare there too, more of B’s many questions may be lost than of A’s few are won. So count right answers by number of examples and in the real shares, and try the pull as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two recipes — deeper"}</H3>
<Prose>Two scarves are 90% and 30% red wool; the rest is white. Which recipe has the smallest sum of <M>{"\\mathrm{KL}(\\text{scarf} \\,\\Vert\\, \\text{stand-in})"}</M>? For the other direction the best stand-in is the geometric mean of the parts, scaled so that they add up to 1. Compute it.</Prose>
<details><summary>Hint</summary><Prose>Red: the root of 0.9 · 0.3. White: the root of 0.1 · 0.7. Then divide both by their sum.</Prose></details>
<details><summary>Solution</summary><Prose>In the first direction it is the average: 60% red, 40% white. In the other, the roots are 0.520 and 0.265, their sum 0.784, so the recipe is 66.3% red and 33.7% white.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three forms"}</H3>
<Prose>Every class now has three forms, and all forms lie at the same distance <M>{"\\Delta"}</M> from each other. A query lies exactly at one form. How large is the lead of its own class average over another one?</Prose>
<details><summary>Hint</summary><Prose>Use the equation of section 2 with <M>{"a"}</M> at the query. The squared distances from the query to the three forms of a class are easy to add up. For the cost at the average, use that the average squared distance of three points from their centre is half the average squared distance over all nine ordered pairs, each point paired with itself included.</Prose></details>
<details><summary>Solution</summary><Prose>Six of the nine pairs lie <M>{"\\Delta"}</M> apart, so the average squared distance from the centre is <M>{"\\tfrac12 \\cdot \\tfrac69 \\Delta^2 = \\Delta^2/3"}</M>. From the query to the forms of its own class the average is <M>{"\\tfrac23\\Delta^2"}</M>, of another class <M>{"\\Delta^2"}</M>. Subtract <M>{"\\Delta^2/3"}</M> from each: <M>{"\\Delta^2/3"}</M> and <M>{"2\\Delta^2/3"}</M>. The lead is <M>{"\\Delta^2/3"}</M>, a third of the lead with one form.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Words and examples — needs section 7"}</H3>
<Prose>The words of a new class give the point (2, 6). The average of its examples is (6, 2). In the mix the words weigh as much as three examples. Where is the stand-in after 1 example, and after 9? What happens as more and more examples arrive?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 7 with <M>{"K_w = 3"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>After 1 example: (1 · (6, 2) + 3 · (2, 6)) / 4 = (3, 5). After 9: (9 · (6, 2) + 3 · (2, 6)) / 12 = (5, 3). With many examples the words fade and the stand-in approaches the examples’ average. That is right: words with a fixed error should not outvote a precise average.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The answers that changed — debugging"}</H3>
<Prose>A colleague speeds up a program by storing the averages with one byte for each number. For this they are multiplied by 1/4. The queries stay as they are. A test: query (1, 3), averages (4, 0) and (0, 8). Compute the squared distances before and after. Why did the answer change? With which rule would it not have changed?</Prose>
<details><summary>Hint</summary><Prose>Look at what the factor does to <M>{"w_k"}</M> and to <M>{"b_k"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Before: 9 + 9 = 18 and 1 + 25 = 26, so the first class wins. After: the averages are (1, 0) and (0, 2), the distances 9 and 2, and the second wins. The factor shrinks the weights by 4 but the biases by 16, so the bias no longer fits. Queries and averages must be scaled alike. Cosine would not have changed, because it ignores lengths.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Read a report"}</H3>
<Prose>“On our network’s features, class averages beat a fitted classifier, 81 to 78. Averages are the better method.” Write down five questions that you would ask before you believe the second sentence.</Prose>
<details><summary>Hint</summary><Prose>Think of the description, the settings, the examples and the questions.</Prose></details>
<details><summary>Solution</summary><Prose>Good questions are: (1) Was the network trained for averages? Then the space was made for the winner. (2) How was the classifier’s penalty searched, and how widely? (3) On which signs or classes was it chosen, and were they others than those of the test? (4) How many examples had each class, and equally many? (5) How many separate tests or worlds stand behind the 3 points, and what is the interval? (6) Do the classes have several forms? The first sentence may be true. The second needs more than one description.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Snell, Swersky and Zemel (2017), <a href="https://arxiv.org/abs/1703.05175">Prototypical Networks for Few-shot Learning</a>. Short and clear; sections 2.3 and 2.4 are our sections 2 and 3.</li>
<li>Allen and colleagues (2019), <a href="https://arxiv.org/abs/1902.04552">Infinite Mixture Prototypes for Few-Shot Learning</a>. A network that decides how many averages a class gets.</li>
<li>Mensink and colleagues (2013), <a href="https://doi.org/10.1109/TPAMI.2013.83">Distance-Based Image Classification</a>. Nearest class means for a thousand kinds of photographs, before the networks.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read in the parts named, on 25 and 26 December 2026. No number from a paper was measured again here.</Prose>
<ul><li>Snell, Swersky and Zemel (2017), <a href="https://arxiv.org/abs/1703.05175">arXiv 1703.05175</a>, sections 2 and 3 and the tables of the appendix.</li>
<li>Banerjee and colleagues (2005), <a href="https://www.jmlr.org/papers/v6/banerjee05b.html">Clustering with Bregman Divergences</a>, Proposition 1 and the reverse statement.</li>
<li>Oreshkin and colleagues (2018), <a href="https://arxiv.org/abs/1805.10123">TADAM</a>, Table 2.</li>
<li>Allen and colleagues (2019), <a href="https://arxiv.org/abs/1902.04552">arXiv 1902.04552</a>, Table 3.</li>
<li>Mensink and colleagues (2013), <a href="https://doi.org/10.1109/TPAMI.2013.83">Distance-Based Image Classification</a>, the linear form, several centres for a class, and the mix with a prior mean.</li>
<li>Ochal and colleagues (2021), <a href="https://arxiv.org/abs/2101.02523">Few-Shot Learning with Class Imbalance</a>, Table 1.</li>
<li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset</a>, the part that introduces Proto-MAML.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'rules.py'}>all rules</a>, <a href={files + 'test_prototypes.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the drawings and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say for which costs the average is the best single stand-in, and prove it for the square; write “nearest average” as weights and biases; tell from three simple rules whether a description suits averages; recognise a class with several forms and one with fewer examples than the others, and repair both; and hang up a stand-in that comes from words.</Prose>
<Prose>Lessons that continue from here: <a href={topic('matching-networks')}>Matching Networks</a> lets every example vote and looks at how sharp the vote should be. <a href={topic('siamese-networks')}>Siamese Networks</a> learns from pairs. <a href={topic('episodic-training')}>Episodic Training</a> compares ways to train the encoder. <a href={topic('bayesian-inference-conjugate-priors')}>Bayesian Inference & Conjugate Priors</a> shows where the pull comes from, and <a href={topic('exponential-families-sufficient-statistics')}>Exponential Families & Sufficient Statistics</a> why averages are enough for so many kinds of clouds.</Prose>
</section>
</div> };
