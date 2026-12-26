import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChangesFigure, DialsFigure, HeapsFigure, JudgeFigure, OrderFigure, PerchFigure, StepFigure, TriesFigure } from '../../components/lesson-labs/learned-data-reading-flow/LdatFigures.jsx';
import { JudgeLab, PolicyLab, StepLab } from '../../components/lesson-labs/learned-data-reading-flow/LdatLabs.jsx';
import { Table, fixed } from '../../components/lesson-labs/learned-data-reading-flow/LdatShared.jsx';
import data from '../learned-data-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/learned-data/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const curriculum = topic('curriculum-learning-data-mixing-strategies'), pictures = topic('image-classification'), views = topic('ssl-augmentations-invariance-representation-evaluation'), losses = topic('meta-learned-loss-functions-regularizers'), maml = topic('maml-model-agnostic-meta-learning'), implicit = topic('implicit-maml-imaml'), logbook = topic('automl-as-meta-learning'), search = topic('automl-neural-architecture-search-nas'), rare = topic('imbalanced-learning-smote-cost-sensitive-learning'), focal = topic('loss-functions-ce-mse-focal-contrastive-triplet'), asking = topic('active-learning'), bandits = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), penalty = topic('regularization-l1-l2-elastic-net-dropout'), folds = topic('cross-validation-hyperparameter-tuning'), problem = topic('meta-learning-problem-formulation'), overfitting = topic('meta-overfitting-when-meta-learning-helps'), intervals = topic('hypothesis-testing-confidence-intervals');

/* Every table reads the measured numbers directly: typical miss in grams. */
const g = v => fixed(v, 0), W = data.weights, HOUSES = ['two causes 0.4', 'two causes 0.6', 'basket only 0.4'], K = data.copies.mean, O = data.order.mean;
const across = (name, key) => [name, ...HOUSES.map(h => g(W[h].mean[key]))];
const fixedRows = [across('All slips count the same, checked hens not used', 'equal, checked hens not used'), across('Checked hens only', 'checked hens only'), across('Slips and checked hens, all count the same', 'both, a checked hen counts once'), across('Slips only, then shift by the average miss on the checked hens', 'judge: offset'), across('One dial: how often a checked hen counts', 'before: one weight'), across('Two dials: drop the slips with the largest miss, and how often a checked hen counts', 'before: drop'), across('Sixty learned weights, with two dials: learning steps, and how often a checked hen counts', 'before: learned'), across('Limit: only the right slips, and the checked hens', 'limit: only the right slips, and checked')];
const judged = [across('One dial, list from 0.3 to 300', 'judge: one weight, wide list'), across('One dial, list from 1 to 30', 'judge: one weight, sensible list'), across('Share to drop; a checked hen counts once', 'judge: drop'), across('Share to drop; a checked hen counts six times', 'judge: drop, checked count 6'), across('Sixty learned weights; a checked hen counts once', 'judge: learned'), across('Sixty learned weights; a checked hen counts six times', 'judge: learned, checked count 6')];
const chosen = (name, before, own) => [name, before ? g(K[before]) : '–', ...(own ? [12, 200].map(n => g(K[`judge of ${n}: ${own}`])) : ['–', '–'])];
const copyRows = [chosen('No copies', 'no copies'), chosen('A random policy for each flock, six honest kinds', 'a random policy, six kinds'), chosen('A random policy for each flock, all eight kinds', 'a random policy, all eight kinds'), chosen('Two dials, six honest kinds', 'before: two dials, six kinds', 'two dials, six kinds'), chosen('Two dials, only “turn round” and “step aside”', 'before: two dials, two named kinds', 'two dials, two named kinds'), chosen('Twelve dials, 25 tries', null, '12 dials, 25 tries'), chosen('Twelve dials, 1,000 tries', null, '12 dials, 1000 tries'), chosen('Twelve dials, one policy for all, from 40 past flocks', 'before: one policy from 40 flocks')];
const orderRow = (name, key) => [name, ...[300, 1800].flatMap(n => ['end', 'averaged'].map(p => g(O[`${key} ${n} ${p}`])))];
const orderRows = [orderRow('Random', 'random'), orderRow('Set grows, calm first', 'calm first, set grows'), orderRow('Set grows in random order', 'random set grows'), orderRow('End with the calm', 'end with the calm'), orderRow('Random, step weighted by the mark', 'random, weight by mark'), orderRow('Both', 'both')];

export default { title: 'Meta-Learned Data Augmentation & Curriculum', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ldat-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Fitting a straight-line rule, as in Linear & Logistic Regression; held-out data and tuning, as in Cross-Validation & Hyperparameter Tuning; tasks and the two loops of Meta-Learning Problem Formulation; the slope through one step from MAML (Model-Agnostic Meta-Learning).">Learn to choose what a learner is shown: which examples count, which changed copies are added, and in which order. Then find out how much of that choice a small trusted set can really make.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 without the parts marked “Deeper”.</Prose>

<Prose>In a henhouse, the hens sleep on a perch. Under it sit eight feelers in a row. We want to read a hen’s weight from the feelers, without lifting the hen. For training there are sixty slips of paper. On each, a child noted the eight readings, put the hen on the kitchen scale and wrote down its weight. But some slips are wrong. Sometimes the basket was still on the scale, sometimes the weight belongs to another hen. Nobody marked which. A neighbour has weighed twelve more hens with care.</Prose>
<Prose>We leave the learner and its loss as they are. May the twelve hens decide what the learner hears? Which slips count, which altered copies we add, in which order it sees them?</Prose>
<Prose>In brief: they may, but <strong>a small judge can decide only little</strong>. Sixty learned weights beat “all slips count the same” by 39 grams. Adding the twelve hens to the slips, with nothing learned, already saves 20 of those grams. A single dial, “count a checked hen eight times”, comes within 2 grams of the learned weights. If the twelve hens are asked again and again, the learned weights become worse than no learning at all. With copies it is the same: a sentence about hens on a perch beats twelve dials chosen by the twelve hens, and is not settled apart from twelve dials searched on 40 past flocks. Learning many choices pays when the judge is large, or when many past flocks share the bill.</Prose>

<H2>{"1. Three choices, one judge"}</H2>
<PerchFigure />
<Prose>Our rule multiplies each reading by a number, adds everything up, and adds a ninth number. It is a straight-line rule <M>{"y = x \\cdot \\varphi"}</M> with nine numbers <M>{"\\varphi"}</M>, fitted by least squares. The usual hen weighs 2.2 kg, with a spread of 0.4.</Prose>
<Prose>However the learner works, it hears its examples through one sum. Every slip has a slope <M>{"g_i"}</M>, the slope of its own loss in <M>{"\\varphi"}</M>; one step moves <M>{"\\varphi"}</M> against it. And every slip has a weight <M>{"w_i"}</M>:</Prose>
<Equation>{"\\text{pull on } \\varphi = \\sum_i w_i\\, g_i"}</Equation>
<Prose>All three choices act on this sum. A <strong>weight</strong> changes <M>{"w_i"}</M>. A <strong>copy</strong> adds a new term. An <strong>order</strong> lets <M>{"w_i"}</M> change with time. (A learned loss, as in <a href={losses}>Meta-Learned Loss Functions & Regularizers</a>, changes something else: how an error pulls, whoever made it.)</Prose>
<HeapsFigure />
<Prose>There are three heaps. The rule is fitted on the <em>slips</em>. The twelve <em>checked hens</em> say whether a choice was good; we call them the <strong>judge</strong>. In papers they are the “clean” or “meta” set. They may also join the fit, like extra slips. The final score comes from <em>new hens</em>, and nothing flows back from them.</Prose>
<Prose>One flock with its slips is a task in the words of <a href={problem}>Meta-Learning Problem Formulation</a>. The inner loop fits <M>{"\\varphi"}</M>, the outer loop makes the choice. The flocks are invented, so we can calculate the score exactly. We print the <strong>typical miss</strong>: the root of the mean squared miss, in grams. No straight-line rule gets below 153 g. Whoever always says 2.2 kg misses by 400 g.</Prose>
<Prose>So which slips should count?</Prose>

<H2>{"2. Would this slip have helped?"}</H2>
<Prose>Here is an idea by Ren and colleagues (2018). Take one training step and ask of every slip: if it had counted a little more, would the judge be happier now? Try it with one feeler, <M>{"y = \\varphi x"}</M>, and half the squared miss as loss. We start at <M>{"\\varphi = 1"}</M> with a step of <M>{"\\alpha = 0.3"}</M>. Three slips give (reading, weight): (1, 2), (2, 1) and (1, 3). The checked hen is (1, 2).</Prose>
<ul><li><strong>Slopes of the slips</strong>, <M>{"(\\varphi x - y)\\,x"}</M>: −1, 2 and −2.</li>
<li><strong>Slope of the judge</strong>: −1.</li>
<li><strong>Products</strong> of each with the judge’s slope: 1, −2 and 2. A positive product means: this slip pulls the way the judge wants.</li>
<li><strong>Weights</strong>: set negative products to 0 and divide by the sum. That gives 1/3, 0 and 2/3.</li></ul>
<StepFigure />
<Prose>The weighted slope is −5/3, so <M>{"\\varphi"}</M> goes to 1.5. The loss on the checked hen falls from 0.5 to 0.125. With equal weights <M>{"\\varphi"}</M> would only reach 1.1, and the loss 0.405.</Prose>
<Prose>Why the product? It is the slope through a training step from <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>, this time in the weight of a slip. With <M>{"g_v"}</M> for the judge’s slope and <M>{"L_v"}</M> for its loss:</Prose>
<Equation>{"\\frac{\\partial}{\\partial w_i} L_v\\Bigl(\\varphi - \\alpha \\sum_j w_j g_j\\Bigr)\\Big|_{w=0} = -\\alpha\\; g_i \\cdot g_v"}</Equation>
<Prose>Now look at slip 3. The checked hen says that a reading of 1 means 2 kg. Slip 3 says 3 kg. It is wrong by a whole kilo, and it gets the <em>largest</em> weight. It pulls furthest in the wanted direction. The product asks whether a slip pulls the way the judge wants <em>now</em>. It does not ask whether the slip is right. Seen from <M>{"\\varphi = 3"}</M>, the same slip would be of no use.</Prose>
<StepLab />
<Program file="one_step.py" />
<Output file="one_step.stdout.txt">{`slopes -1.0 2.0 -2.0 | judge -1.0 | products 1.0 -2.0 2.0
weights 0.333 0.000 0.667
phi 1.0 -> 1.500, checked loss 0.500 -> 0.125
equal weights: phi 1.100, checked loss 0.405
slope of the checked loss in each weight: -0.300 0.600 -0.600 = -step * product`}</Output>
<H3>{"Step by step, with real heaps"}</H3>
<Prose>Ren and colleagues do this in every step of training, for the small heap of examples drawn in that step. We did the same with ten slips per step and 40% wrong slips. The learned weights end at {g(W['two causes 0.4'].mean['walk: learned'])} g, equal weights at {g(W['two causes 0.4'].mean['walk: equal'])} g, and <em>random</em> weights at {g(W['two causes 0.4'].mean['walk: random'])} g. So they help. But adding the twelve hens to the slips, without learning anything, already gives {g(W['two causes 0.4'].mean['both, a checked hen counts once'])} g.</Prose>
<Prose>The authors ran such rivals too. On CIFAR-10 pictures with 40% of the labels changed at random, plain training of a large network reached 67.97% and learned weights 86.92 ± 0.19%. Random weights, followed by some training on the 1,000 clean pictures, reached 86.55 ± 0.24%. With 100 classes the learned weights led by almost three points, but with a larger spread: 61.34 ± 2.06% against 58.54 ± 0.52%. Their networks have millions of numbers and ours has nine: read our results as a test of the idea, not of their system.</Prose>
<Prose>One step is short-sighted. What if we ask about the finished fit?</Prose>

<H2>{"3. Sixty weights and a judge of twelve"}</H2>
<Prose>Our rule can be solved exactly for any set of weights. So we can follow the question all the way: how would the judge’s loss change if slip <M>{"i"}</M> counted a little more <em>in the finished fit</em>? We start with equal weights, move all sixty a little in that direction, fit again, and repeat. Their average stays at 1.</Prose>
<div className="ldat-branch">
<p className="ldat-branch-head"><strong>Deeper: the slope through the finished fit.</strong> You can go on below and lose nothing.</p>
<Prose>The fit solves <M>{"A\\varphi = b"}</M>, where <M>{"A = \\sum_i w_i x_i x_i^\\top"}</M> plus a tiny fixed penalty, and <M>{"b = \\sum_i w_i x_i y_i"}</M>. Take the slope of both sides in <M>{"w_i"}</M> and solve for the slope of <M>{"\\varphi"}</M>:</Prose>
<Equation>{"\\frac{\\partial L_v}{\\partial w_i} = g_v^\\top A^{-1} x_i \\,(y_i - x_i \\cdot \\varphi)"}</Equation>
<Prose>Only one extra system has to be solved for all sixty slips together. This needs an <M>{"A"}</M> that can be inverted and a fit that is really finished. <a href={implicit}>Implicit MAML & iMAML</a> uses the same trick for learners without a closed solution. In the program we move <M>{"\\ln w_i"}</M> with Adam, so that weights stay positive.</Prose>
<Prose>A related idea needs far fewer numbers. Shu and colleagues (2019) learn a small network that reads the <em>loss</em> of an example and answers with its weight. With wrong labels it learned to trust examples with a large loss less.</Prose>
<p className="ldat-branch-end">End of the deeper part.</p>
</div>
<JudgeFigure />
<Prose>Follow the dashed line first. The twelve hens grow happier with every step, until the rule fits them perfectly. The solid white line shows the truth. For ten steps the learning helps, from 252 to 216 g. Then it turns. After 40 steps nothing is left of the gain, and after 150 the miss is 304 g, much worse than with equal weights. The sixty weights have found a mix of slips, right or wrong, that happens to copy these twelve hens.</Prose>
<Prose>Is the method at fault, or the judge? A control tells. If twelve <em>new</em> checked hens speak at each step, the same method with the same number of steps goes down to 158 g and stays there. Right slips then weigh 1.34 on average, wrong ones 0.50. So the method can find the wrong slips. It is the reuse that ruins it. This is a control, not advice: it needs 1,800 checked hens, and whoever has those can do without the slips: a rule fitted on just 48 checked hens, with no slip at all, already misses by only 194 g. The sixty learned weights with a fixed judge of 48 hens fall to 186 g and creep up only a little afterwards.</Prose>
<JudgeLab />
<Prose>The lab shows single flocks, which it draws itself, so its numbers differ from the averages above. Try “12 new each step”, and watch the crosses move to the left.</Prose>
<H3>{"One dial beside sixty weights"}</H3>
<Prose>When should the learning stop? That is a dial too. We set it on 900 <strong>practice flocks</strong>, which are past tasks with their own slips and hens, and keep it for new ones. (On practice flocks we use the exact score. The end of this section shows how far the checked hens of past flocks get alone.) The rivals get the same treatment. The simplest puts slips and checked hens into one fit and asks only: how often shall a checked hen count?</Prose>
<Table caption="Typical miss in grams on 1,000 new flocks per column. All dials were set before, on practice flocks" headings={['What the learner hears', '40% wrong, two causes', '60% wrong, two causes', '40% wrong, only the basket']} rows={fixedRows} />
<ul><li><strong>Learning the weights helps.</strong> At 40% wrong it saves 39 g against equal weights, and 19 g against simply adding the hens.</li>
<li><strong>One dial comes close.</strong> It counts a checked hen 8 times, or 11 times in the other two columns. The learned weights are ahead by 1.5 ± 0.5 g, 0.5 ± 0.3 g and 3.5 ± 0.7 g. (After ± stands half of a 95% <a href={intervals}>interval</a>.) At 60% wrong, the best learned setting stops after two steps and counts a checked hen 12 times. It has nearly turned into the one dial.</li>
<li><strong>Dropping the slips with the largest miss</strong> comes as close as the one dial (at 40% not settled apart from the learned weights, 0.4 and 3.6 g behind them in the other two columns), but only because a checked hen may count more than once. On its own a large miss is a poor sign: when many slips are wrong, the first fit is bent towards them, and right slips look odd too. (The focal loss in <a href={focal}>Loss Functions</a> does the opposite, and leans <em>towards</em> large losses.)</li>
<li><strong>A known cause wants a repair.</strong> In the last column every wrong slip is half a kilo too heavy. Shifting the rule by its average miss on the checked hens gives 211 g, better than all weighing. With two causes this fails.</li></ul>
<Prose>We began this study with the basket alone. When we saw that a simple shift was enough there, we added the second cause, because a flock with one known fault needs no weights. So the first two columns are the ones that suit weighing.</Prose>
<H3>{"When only the twelve hens may choose"}</H3>
<Prose>Perhaps there are no practice flocks. Then the twelve must set the dials as well. We do it by <a href={folds}>cross-validation</a>: hide three hens, choose with nine, check on the three, four times over.</Prose>
<Table caption="Typical miss in grams on the same new flocks. Every dial was chosen for each flock by its own twelve hens" headings={['What is chosen', '40% wrong, two causes', '60% wrong, two causes', '40% wrong, only the basket']} rows={judged} />
<Prose>Compare the first two rows. It is the same dial, but one list also offers wild values at both ends: 0.3, where the checked hens hardly count, and 300, where the slips hardly count. Often the twelve hens fall for one. They chose 0.3 in 207 of the 1,000 flocks and 300 in 55. That costs 11 to 13 g, far more than the sixty weights ever gained over the dial in the first table. With a sensible list, the one dial and the sixty learned weights are not settled apart at 40%: they differ by 1.0 ± 1.3 g, and at 60% the dial is 6 g ahead, until the learned weights may count a hen six times too. The best number at 40%, 218 g, belongs to “drop and count six times”.</Prose>
<Prose>And if few slips are wrong? At 20%, counting every hen once and choosing nothing gives 200 g; five of the six choices by the twelve hens were worse, from 205 to 214 g; dropping, at 201 g, is not settled apart from it. With no wrong slip at all it is 180 against 191 to 204 g. <strong>Even one dial can be too much for a small judge.</strong></Prose>
<Prose>A larger judge helps everybody. With 24 or 48 checked hens the one dial and the learned weights end within half a gram of each other, at 204 and 187 g (this side run kept means only, so no interval is given). And past flocks can lend their hens. Pool the votes of the twelve hens from each of ten past flocks: the one dial then ends at 216 g and the sixty learned weights at 215 g, against 213 and 212 g in the first table. (We added this test after seeing the others.)</Prose>
<FlowCheck prompt="After 60 learning steps, the twelve checked hens report a miss of 0 g. What do you know about new hens?"><Prose>Almost nothing. These hens have been used up: the weights were moved until they fitted. Only hens that played no part in any choice can tell.</Prose></FlowCheck>
<Prose>If this is about the judge and not about weights, it must happen with other choices as well. Let us try the second one.</Prose>

<H2>{"4. Copies that keep the weight true"}</H2>
<Prose>Another flock has only twenty slips, all of them right. That is little for nine numbers. But we know something about hens. The perch is alike on both sides. So if a hen gives these eight readings, the same hen could have given them in reverse order. We may write a second slip, with the readings turned round and the <em>same</em> weight. As <a href={pictures}>Image Classification</a> puts it, a change is a claim about the label.</Prose>
<ChangesFigure />
<Prose>Six of these claims are roughly honest. The last two are not: a louder reading belongs to a heavier hen. What exactly a change declares unimportant is the subject of <a href={views}>SSL Augmentations, Invariance & Representation Evaluation</a>. Here we ask how to choose among changes.</Prose>
<Prose>A choice of copies is called a <strong>policy</strong>. It says for each kind how many copies we add, and how strong the change is. With six kinds that makes twelve dials. For our least-squares rule, a change that moves readings about is a fixed matrix <M>{"T"}</M>, and endless copies enter only through the averages <M>{"T A T^\\top"}</M> and <M>{"T b"}</M>. So we need not draw any. Two cases are worth knowing. Shaking adds a constant to the diagonal of <M>{"A"}</M>, which is a <a href={penalty}>penalty on large numbers</a>. And if turned copies count as much as the originals, the fitted rule is exactly the same from left and from right.</Prose>
<PolicyLab />
<H3>{"Thirty dials, two dials, none"}</H3>
<DialsFigure />
<Prose><strong>AutoAugment</strong> (Cubuk and colleagues, 2019) made the policy a thing to be searched. Its policies for pictures have five recipes of two changes each. A change is picked from 16 kinds, with 11 possible frequencies and 10 strengths. That gives (16 · 11 · 10)<sup>10</sup>, about 10<sup>32</sup> policies. The search tried about 15,000 of them, each by training a small network on a small part of the data. On CIFAR-10, the policy found gave an error of 2.6%. Random frequencies and strengths gave 3.0%, a wholly random policy 3.1%. (How such searches work is told in <a href={search}>AutoML & Neural Architecture Search (NAS)</a>.)</Prose>
<Prose><strong>RandAugment</strong> (the same group, 2020) asked whether the search was needed. The best strength turned out to grow with the network and with the data. So what is best for a small stand-in is not best for the real job. Better to have few dials and turn them on the real job. It keeps a list of 14 kinds, draws <M>{"N"}</M> of them at random for each picture, and gives all the same strength <M>{"M"}</M>. Two dials are left.</Prose>
<Prose>Its own tables also show what is given up. With only 4,000 pictures, two dials reached 86.8%, learned frequencies 87.4% and AutoAugment 87.7%. With all of CIFAR-10 the three were almost level: 97.3, 97.4 and 97.4%.</Prose>
<Prose><strong>TrivialAugment</strong> (Müller and Hutter, 2021) has no dial at all: one random change of random strength per picture. In picture classification it matched or beat the searched policies on almost all their tasks. The authors name the SVHN house numbers as the exception, and say that finding objects needed tuning.</Prose>
<Prose>Which of these is right for the henhouse?</Prose>

<H2>{"5. The winner’s score is not its score"}</H2>
<Prose>We let the checked hens choose. For two dials, copies per slip and one shared strength, a list of 30 settings is enough. For twelve dials we draw random policies and keep the one that the judge likes best.</Prose>
<TriesFigure />
<Prose>With a judge of twelve, trying 1,000 policies in place of 25 improves the judge’s score from 167 to 151 g. The true miss moves by 0.8 ± 0.9 g, which is not settled. The reason needs no hens. The judge’s score is the true score plus some luck. Among many tries, the smallest score is one that is good <em>and</em> lucky, and the more you try, the more luck you pick. With 200 hens there is little luck to pick, and the two lines run together. Nothing flowed from the judge into the fit, and still it was used up.</Prose>
<Table caption="Typical miss in grams, 20 right slips, 1,000 new flocks" headings={['Copies', 'No choice, or set before on practice flocks', 'Chosen by 12 hens', 'Chosen by 200 hens']} rows={copyRows} />
<ul><li><strong>Which kinds are on the list matters most.</strong> A policy that nobody chose, drawn at random from six honest kinds, saves 26 g. With the two lying kinds on the list, random copies are worse than none.</li>
<li><strong>Here, two shared dials are not enough.</strong> Chosen by twelve hens, twelve dials beat them by 8.7 ± 1.1 g. The kinds in our henhouse differ a lot in worth, and one shared strength must be a compromise. In RandAugment the 14 kinds had been selected for pictures.</li>
<li><strong>A sentence is not settled apart from twelve dials learned from 40 past flocks.</strong> “The perch is alike on both sides, and a hen may sit one feeler further.” Two dials for just these two kinds, set before, give 186.6 g. One policy of twelve dials that serves all flocks, chosen by the hens of 40 past flocks, gives 186.4 g; the difference, 0.14 g with an interval from −0.001 to 0.27 g, is not settled. From ten past flocks it is {g(K['before: one policy from 10 flocks'])} g.</li>
<li><strong>With a large judge, freedom pays.</strong> Twelve dials, 1,000 tries and 200 checked hens reach 178 g, the best number in the table.</li></ul>
<Prose>So far every slip was there all the time. Does it matter when the learner sees it?</Prose>

<H2>{"6. Order: weighing for those who cannot solve"}</H2>
<Prose>For an exact fit the question has no meaning. A sum does not know in which order it was added up. But large models cannot be solved. They walk, one small heap after the other. If a learner with one number walks with a constant step <M>{"a"}</M> for <M>{"U"}</M> steps, then slip number <M>{"k"}</M> keeps the share</Prose>
<Equation>{"a\\,(1-a)^{U-k}"}</Equation>
<Prose>in the end result. The last slips count most. So <strong>an order is a weight that comes from time</strong>. It can only help a walk that is unfinished, or that still jumps about.</Prose>
<Prose>For a test, take a third flock. Each of its sixty slips carries a mark: how restless the hen was on the scale. The weights are honest but shaky, with a spread from 0.05 to 0.8 kg. The rule sees one slip per step.</Prose>
<OrderFigure />
<Table caption="Typical miss in grams, 1,000 new flocks. Step size and its fall tuned for every cell on practice flocks. “Averaged”: mean of the rule over the second half of the walk" headings={['Order', '300 steps, end', '300 steps, averaged', '1,800 steps, end', '1,800 steps, averaged']} rows={orderRows} />
<Prose>Easy first, the classic <strong>curriculum</strong>, gains 5 to 8 g over random order here. At the end of the short walk that gain is no larger than the noise, 5.8 ± 5.9 g; in the other three columns it is clear. <strong>Ending with the calm hens</strong> gains 26 to 53 g. On the short walk it is the best row. On the long walk, random order with a larger step for calm hens is 4 g better still. And whoever can solve the fit gets {g(O['exact fit, weight by mark'])} g by using the marks as weights, and needs no order at all. If you can solve, weigh, and forget the order.</Prose>
<Prose>This says nothing about networks. There, Wu, Dyer and Neyshabur (2021) ran the large test: 180 ways to let the set grow, each with easy first, hard first and random, on CIFAR pictures. Compared with the <em>average</em> ordinary training, many orders looked better. Then ordinary training was given as many tries, and its best was taken too. No order was significantly better any more. You know this effect from section 5. Easy first did help when training was cut to 5% of the steps or less, and when labels were wrong. For slow and fast growth, and for mixing sources, see <a href={curriculum}>Curriculum Learning & Data Mixing Strategies</a>.</Prose>
<Prose>So when somebody reports a gain from an order, ask for three rivals with the same number of steps: random order, a set that grows at random, and weights in the loss.</Prose>
<div className="ldat-branch">
<p className="ldat-branch-head"><strong>Deeper: a teacher who picks the next slip.</strong> You can go on with section 7 and lose nothing.</p>
<Prose>Could the order itself be learned? Graves and colleagues (2017) let a <a href={bandits}>bandit</a> be the teacher. It chooses from which heap the next example comes, and its reward is the progress that the learner just made. They report that choosing all heaps equally often is a surprisingly strong rival.</Prose>
<Prose>We gave our teacher three heaps, calm, middle and restless. Its reward is how much the twelve checked hens gain from the step. It does learn: in the second half of the short walk it takes only 7% of its slips from the restless heap. But at the end of 300 steps it reaches {g(O['teacher, gentle 300 end'])} g, against {g(O['random 300 end'])} for random order and {g(O['end with the calm 300 end'])} for “end with the calm”. Averaged, its difference from random order there, 2.6 ± 3.8 g, is not settled. On the long walk it comes closer, {g(O['teacher, gentle 1800 averaged'])} g against {g(O['end with the calm 1800 averaged'])} averaged. One step of one slip changes the judge’s score by little, and twelve hens tell little about it. The rule knows the marks from the start.</Prose>
<p className="ldat-branch-end">End of the deeper part.</p>
</div>

<H2>{"7. Rule, dial or learned choice"}</H2>
<Prose>Back to the sixty slips. May the twelve hens decide what the learner hears? Yes, and it is worth 39 g. But they can carry about one decision. Everything beyond that has to come from somewhere else: from what you know about hens, or from other flocks.</Prose>
<Table caption="What to try first, and what it gave in our henhouse (typical miss in grams)" headings={['Situation', 'Try first', 'Measured here']} rows={[
  ['One known fault', 'Correct it', 'Shift 211; one dial 218; learned weights 214'],
  ['Several faults, unmarked, and past tasks', 'One dial, set on the past tasks', 'One dial 213; dropping 213; learned weights 212'],
  ['Several faults, unmarked, only a small judge', 'One dial with a short, sensible list', 'One dial 223, with wild values 234; learned weights 224; dropping, with a hen counted six times, 218'],
  ['Few faults or none, small judge', 'Add the checked examples and choose nothing', '20% wrong: 200 against 205 to 214, and dropping 201, not settled apart. None wrong: 180 against 191 to 204'],
  ['You know changes that keep the label', 'Only those kinds, two dials', '187; a random policy 213; twelve dials chosen by 12 hens 194'],
  ['Many choices of unknown worth, and a large judge or many past tasks', 'Learn them', '200 hens 178; one policy from 40 past flocks 186'],
  ['A short walk, and the examples carry marks', 'End with the reliable ones', '264 against 317 for random order; a learned teacher 301']]} />
<Prose>Before you believe a learned choice of data, ask four things. How many examples were in the judge, and how many tries did it judge? Did a fresh set give the final score? Were a random choice and one tuned dial given the same judge? And is there a sentence that says what was learned?</Prose>
<Prose>Some neighbours. If you know beforehand which class is rare, the weights need no learning: <a href={rare}>Imbalanced Learning</a>. If labels can still be bought, choose which ones to buy: <a href={asking}>Active Learning</a>. And <a href={logbook}>AutoML as Meta-Learning</a> carries settings over from past datasets in general.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds the henhouse, the second all choices of weights. Copies and orders have their own. The longest takes about two minutes on one processor thread. The <a href={files + 'README.md'}>README</a> lists them, and <a href={files + 'data-provenance.md'}>this page</a> says where each number comes from.</Prose>
<Program file="henhouse.py" />
<Program file="weights.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper, task 6 a computer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. One step — warm-up"}</H3>
<Prose>The rule of section 2 stands at <M>{"\\varphi = 2"}</M>, with step 0.2. Slips: (1, 1), (1, 4), (2, 6). Checked hen: (1, 3). Find the three weights, the new <M>{"\\varphi"}</M> and the loss on the checked hen. What would equal weights give?</Prose>
<details><summary>Hint</summary><Prose>Slopes first, then the judge’s slope, then products. The reading enters twice.</Prose></details>
<details><summary>Solution</summary><Prose>Slopes 1, −2, −4; judge −1; products −1, 2, 4. Weights 0, 1/3, 2/3. The weighted slope is −10/3, so <M>{"\\varphi"}</M> goes to about 2.67 and the loss from 0.5 to about 0.056. Equal weights: slope −5/3, <M>{"\\varphi"}</M> about 2.33, loss about 0.222.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Right, and yet weight 0"}</H3>
<Prose>Build a case, with the rule of section 2, in which a slip is perfectly right and still gets weight 0.</Prose>
<details><summary>Hint</summary><Prose>Hens differ. Two honest hens with the same reading can have different weights.</Prose></details>
<details><summary>Solution</summary><Prose>For example <M>{"\\varphi = 1"}</M>, checked hen (1, 2), and an honest slip (1, 0.9) from a light hen. Its slope is 0.1, the judge’s is −1, the product is negative. The slip pulls away from this judge. Weight 0 does not mean “wrong”.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Count the policies"}</H3>
<Prose>Five kinds of change, each with four strengths and three shares. How many policies are there? How many if all kinds have the same strength and the same share? Your judge has 30 examples. Which space do you search?</Prose>
<details><summary>Hint</summary><Prose>Each kind makes its choice on its own.</Prose></details>
<details><summary>Solution</summary><Prose>Each kind has 12 settings, so 12⁵ = 248,832 policies, against 12. With 30 examples start with the 12, and with a list of kinds that you can defend one by one. The large space is worth it only if past tasks help to judge, or if you find many more examples.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A report to check"}</H3>
<Prose>“Our searched policy reaches 97.4% on the validation set after 15,000 tries. The usual flips reach 96.9% there.” What is missing before you switch?</Prose>
<details><summary>Hint</summary><Prose>Who chose, and who gave the score?</Prose></details>
<details><summary>Solution</summary><Prose>The same validation set chose the winner and scored it, so luck is inside the 97.4. Ask for both scores on a fresh test set. Ask for a few random policies from the same list, for one shared strength tuned on the same validation set, and for flips with their own dial tuned. And ask what 15,000 trainings cost.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A dead feeler"}</H3>
<Prose>The second feeler from the left is broken and always says 0. You have twenty slips from this perch. Is “turn round” still an honest change? And what if you had sixty slips?</Prose>
<details><summary>Hint</summary><Prose>Where is the zero in a turned copy?</Prose></details>
<details><summary>Solution</summary><Prose>No longer honest. In a turned copy the zero sits at the seventh place, and the working seventh feeler moves to the dead one: no hen on this perch gives such a reading. We ran it on 1,000 flocks. With twenty slips, one turned copy per slip helps only a little, 288 g against 293 without. On the healthy perch the same copies bring 238 down to 199. With sixty slips they do harm, 254 against 239. An untrue copy can still help when data are very few, and turns into a burden when there are more.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Coarse marks"}</H3>
<Prose>Take the third flock from section 6 (<code>flock</code> in <a href={files + 'order.py'}><code>order.py</code></a>). Suppose the marks are not exact, and you only know which third of the slips is calm, middling or restless. Give each third one weight, find good weights on practice flocks, and test them on new ones. Compare with equal weights, with dropping the restless third, and with the exact marks.</Prose>
<details><summary>Hint</summary><Prose>Fix the weight of the calm third at 1. Two numbers remain, and a small table of trials is enough. Use <code>fit</code> with weights, and one seed for choosing and another for testing.</Prose></details>
<details><summary>Solution</summary><Prose>With our seeds (703 for choosing, 704 for testing, 1,000 flocks each) the weights 1, 0.4 and 0.1 were best. On the new flocks: equal weights 218 g, restless third dropped 205 g, three weights 196 g, exact marks 194 g. Three rough classes bring nearly all of the gain. Keeping the restless third with a small weight is better than throwing it away.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A judge with a fault — open"}</H3>
<Prose>You learn that the neighbour weighed the twelve hens on a scale that shows 150 g too much. What have the learned weights learned? How could you have noticed, and what would you do now?</Prose>
<details><summary>Hint</summary><Prose>Do the learned weights know that the judge is wrong? Would one dial have protected you?</Prose></details>
<details><summary>Solution</summary><Prose>They follow the judge, fault included. In a run of ours the finished rule then leaned 112 g to the heavy side, against 36 g with a sound judge, and its miss rose from 212 to 238 g. One dial was no protection: 240 g. The judge itself is content, so its score cannot warn you. A second small judge, weighed by somebody else, can: look at its <em>average</em> miss. With twelve hens this average is itself uncertain, by about 80 g in our flocks, so weigh more, or put the same hens on both scales. Then correct the known fault, and learn the weights again.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Ren and colleagues (2018), <a href="https://arxiv.org/abs/1803.09050">Learning to Reweight Examples for Robust Deep Learning</a>. Algorithm 1 is our section 2, for networks.</li>
<li>Cubuk and colleagues (2020), <a href="https://arxiv.org/abs/1909.13719">RandAugment</a>. Section 4.1 shows why a small stand-in misleads.</li>
<li>Wu, Dyer and Neyshabur (2021), <a href="https://arxiv.org/abs/2012.03107">When Do Curricula Work?</a> Look for the three ways to average the ordinary trainings in section 4.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026.</Prose>
<ul><li>Ren, Zeng, Yang and Urtasun (2018), <a href="https://arxiv.org/abs/1803.09050">Learning to Reweight Examples for Robust Deep Learning</a>, section 3 and table 1.</li>
<li>Shu and colleagues (2019), <a href="https://arxiv.org/abs/1902.07379">Meta-Weight-Net: Learning an Explicit Mapping For Sample Weighting</a>, sections 2.1 and 4.2.</li>
<li>Cubuk, Zoph, Mané, Vasudevan and Le (2019), <a href="https://arxiv.org/abs/1805.09501">AutoAugment: Learning Augmentation Policies from Data</a>, sections 3 to 5.</li>
<li>Cubuk, Zoph, Shlens and Le (2020), <a href="https://arxiv.org/abs/1909.13719">RandAugment: Practical automated data augmentation with a reduced search space</a>, sections 3 and 4, table 6 (Wide-ResNet-28-10).</li>
<li>Müller and Hutter (2021), <a href="https://arxiv.org/abs/2103.10158">TrivialAugment: Tuning-free Yet State-of-the-Art Data Augmentation</a>, sections 3, 4.1 and 7.</li>
<li>Bengio, Louradour, Collobert and Weston (2009), Curriculum Learning, section 3: a curriculum as a sequence of weights on the examples.</li>
<li>Graves, Bellemare, Menick, Munos and Kavukcuoglu (2017), <a href="https://arxiv.org/abs/1704.03003">Automated Curriculum Learning for Neural Networks</a>, sections 2, 3 and 5.</li>
<li>Wu, Dyer and Neyshabur (2021), <a href="https://arxiv.org/abs/2012.03107v3">When Do Curricula Work?</a> (arXiv v3), sections 3 to 5.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now work out by hand which slip would have helped the judge, and say what a large weight does not prove. You can recognise a learned choice that has begun to copy its judge, count the dials of a policy, tell the winner’s score from its true score, and test an order against random order and against weights.</Prose>
<Prose>In one line: a small judge can decide only little. One sensible dial came within 4 g of sixty learned weights, and one true sentence about the data was not settled apart from twelve dials learned from 40 past flocks. More freedom paid only with a large judge or many past flocks.</Prose>
<Prose>Lessons that continue from here: <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> for past tasks that are used up in the same way, <a href={logbook}>AutoML as Meta-Learning</a> for settings from past data sets, and <a href={curriculum}>Curriculum Learning & Data Mixing Strategies</a> for order in the training of large models.</Prose>
</section>
</div> };
