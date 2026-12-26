import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CoverFigure, LeaveOutFigure, LikeFigure, LogbookFigure, OneTryFigure, RealDotsFigure, UnlikeFigure } from '../../components/lesson-labs/automl-meta-reading-flow/AmetFigures.jsx';
import { AveragesLab, CoverLab, TriesLab } from '../../components/lesson-labs/automl-meta-reading-flow/AmetLabs.jsx';
import { Table, fixed } from '../../components/lesson-labs/automl-meta-reading-flow/AmetShared.jsx';
import data from '../automl-meta-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/automl-meta/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const automl = topic('automl-neural-architecture-search-nas'), tuning = topic('cross-validation-hyperparameter-tuning'), problem = topic('meta-learning-problem-formulation'), gp = topic('gaussian-processes-gp'), benchmarks = topic('meta-learning-benchmarks'), split = topic('meta-train-meta-test-split'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines'), networks = topic('transformer-based-meta-learners-tnp-in-context-learners'), optimisers = topic('learned-optimizers-learning-to-optimize'), architectures = topic('meta-learned-architectures-adapting-architecture-search-across-tasks'), overfitting = topic('meta-overfitting-when-meta-learning-helps'), intervals = topic('hypothesis-testing-confidence-intervals'), svm = topic('support-vector-machines-svm');

/* Tables read the measured numbers directly. */
const NAMES = { random: 'random settings', 'library default': 'library default', 'library, then random': 'library default, then random', 'random among the 12 best': 'random among the 12 best on average', 'best single': 'best single default', 'best singles in order': 'the best singles, in order', 'search from scratch': 'search from scratch', 'search from the best single': 'search from the best single default', portfolio: 'covering list', 'past table': 'past table', 'past average, smooth spread': 'past averages, neighbours assumed alike', 'nearest datasets': 'winners of the nearest datasets, look not billed', 'list of the ten nearest': 'covering list of the ten nearest, look not billed', 'random past datasets': 'winners of random past datasets', 'all 72': 'all 72 settings tried' };
const constant = new Set(['library default', 'best single', 'all 72']);
const levels = (kind, keys) => keys.map(key => [NAMES[key], ...[1, 2, 4, 8, 16].map(t => (constant.has(key) && t > 1 ? 'same' : fixed(data[kind].means[key][t - 1], 1)))]);
const span = ([m, lo, hi]) => `${fixed(m, 2)} [${fixed(lo, 2)}, ${fixed(hi, 2)}]`;
const against = (kind, a, rivals, t) => rivals.map(b => { const key = `${a} minus ${b} at ${t}`, [low, , n] = data[kind].counts[key]; return [NAMES[b], span(data[kind].differences[key]), `${low} of ${n}`]; });
const heads = ['Start', '1 try', '2 tries', '4 tries', '8 tries', '16 tries'];
const main = ['random', 'library default', 'library, then random', 'random among the 12 best', 'search from scratch', 'best single', 'best singles in order', 'portfolio'];
const sizes = ['1', '2', '5', '10', '20', '50', '120'].map(n => { const [single, list, , worst] = data.sizes[n]; return [n, fixed(single, 1), fixed(worst, 1), fixed(list, 1)]; });
const bill = [['one more try', 'five tries of the list', 'look, 1 from list of the ten nearest minus portfolio of 5'], ['four more tries', 'eight tries of the list', 'look, 4 from list of the ten nearest minus portfolio of 8']].map(([a, b, key]) => [a, b, span(data.like.billed[key]), span(data.wavy.billed[key])]);
const leak = ['10', '159'].flatMap(n => [['nearest datasets', 'winner of the nearest dataset, 1 try', 0], ['portfolio', 'covering list, 4 tries', 1]].map(([key, name, k]) => { const r = data.relatives[`${n} ${key}`]; return [n, name, fixed(r.honest[k], 1), span(r['relative minus honest'][k]), span(r['same rows minus honest'][k])]; }));
const leave = [['1 wavier', 'wavier, first try more than 1.96 spreads worse than usual'], ['2 wavier', 'wavier, first two tries both more than 1 spread worse'], ['2 like the past', 'like the past, first two tries both more than 1 spread worse']].map(([key, name]) => { const { count, after } = data.leave[`${key} past table`]; return [name, `${count[0]} of ${count[1]}`, ...after.map(span)]; });

export default { title: 'AutoML as Meta-Learning', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="amet-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Folds, and why a choice is scored on rows that did not make it, as in Cross-Validation & Hyperparameter Tuning; what a search that learns from its own tries does, as in AutoML & Neural Architecture Search (NAS); mean, variance and covariance.">Learn what a record of past tuning is good for: which settings to try first on a new dataset, how to check that the record helps at all, and how to notice that it does not apply.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 9 without the parts marked “Deeper”.</Prose>

<Prose>It is Monday morning in a small data office. A customer has sent a new dataset and wants a model by noon. There is time to try four settings of the model, perhaps five. Your office has done this every Monday for three years, and the drawer holds a logbook: every past dataset, every setting, how well it did. You can start as if you had never seen a dataset before. Or you can open the drawer. What should it change?</Prose>
<Prose>In brief: it should change <strong>which settings you try first</strong>. One setting that did well on average is a decent first try. A short list whose settings make up for each other’s failures is a good first handful. Most of what you gain comes from skipping settings that are nearly always bad. The rest is smaller, and harder to prove: on ordinary and on real datasets, picking at random among a dozen generally good settings did about as well as the list. After some sixteen tries, a search that never opened the drawer had caught up too. And the first tries have a second job: they show whether this Monday is like the others.</Prose>

<H2>{"1. What the logbook holds"}</H2>
<Prose>The office always fits the same kind of model, a <a href={svm}>support vector machine</a> with a round kernel. It has two dials. <M>{"C"}</M> says how hard the model works to get every training row right. <M>{"\\gamma"}</M> (gamma) says how local it is: with a large gamma, a training row speaks only for its close surroundings. We allow nine values of <M>{"C"}</M> from 0.1 to 1000 and eight of gamma from 0.003 to 10, where 1 is the scale that the library works out from the data. Together that makes 72 <strong>settings</strong>. (Papers say configurations.)</Prose>
<Prose>A <strong>try</strong> is one setting scored by five-fold cross-validation on the training rows. After the tries you take the setting with the lowest cross-validated error. That is the usual procedure, as in <a href={tuning}>Cross-Validation & Hyperparameter Tuning</a>, and so is the last step: judge the choice on fresh rows that had no part in it.</Prose>
<Prose>The logbook is then a plain table. One row per past dataset, one column per setting, and in each cell the cross-validated error. Here are five rows, each folded into a small map, and the average of all 160.</Prose>
<LogbookFigure />
<Prose>The bright regions move from dataset to dataset, but not anywhere. They tend to lie along a band from top left to bottom right: a model that is less local needs a larger <M>{"C"}</M>. That is what the past can teach. Which point on the band is right, the new dataset has to say.</Prose>
<Prose>Notice what counts as an example here. In ordinary learning, a row of data is one example. Here <strong>a whole dataset is one example</strong>. A logbook of 160 datasets is a training set of size 160, however many rows went into it. In the words of <a href={problem}>Meta-Learning Problem Formulation</a>, each dataset is a task, and the logbook holds the past tasks.</Prose>
<Prose><strong>We made these datasets.</strong> Each has 80 to 300 rows and 2 to 10 columns, some of them useless. A random smooth rule splits the rows into two classes, and up to 15% of the labels are flipped. That lets us do two things: fill whole tables, and later build a Monday that breaks the pattern. It can show how a way of starting behaves when old and new datasets really are one family. It cannot show that real datasets are such a family, nor how much you would gain. For that, section 8 turns to real data, and it will be less sure.</Prose>
<Prose>We score a way of starting by its <strong>regret</strong>: the error of the chosen setting on 1,500 fresh rows, minus the lowest error that any of the 72 reaches on the same rows. We give it in percentage points, short: points. Differences between two ways are safe, because both are measured against the same lowest error. The level is not quite: the lowest of 72 noisy errors is a little too low, here by up to about {fixed(data.yardstick[1], 1)} points. So even perfect choices would not show a regret of 0.</Prose>

<H2>{"2. One setting for everybody"}</H2>
<Prose>Suppose that there is time for one try only. Then the logbook can do one thing for you: name one setting for all datasets. Take the column with the lowest mean. With <M>{"L_{ij}"}</M> for the error of setting <M>{"j"}</M> on past dataset <M>{"i"}</M>, and <M>{"n"}</M> datasets:</Prose>
<Equation>{"j^{*} = \\arg\\min_j \\; \\frac{1}{n} \\sum_{i=1}^{n} L_{ij}"}</Equation>
<Prose>This is the <strong>best single default</strong>. In our logbook it is <M>{"C = 10"}</M> with gamma at 0.3 of the library’s scale. (Whoever starts from this setting on every dataset is making a prediction: that the next dataset will be like the average of the old ones.)</Prose>
<Prose>It has a serious rival that costs nothing. The library itself starts at <M>{"C = 1"}</M> and gamma 1. To compare them fairly, we find the best single default on four fifths of the datasets and use it on the last fifth, five times around.</Prose>
<Table caption="One try, 160 datasets like the past" headings={['Setting tried', 'Mean regret, points']} rows={[['a random one of the 72', fixed(data.like.means.random[0], 1)], ['library default', fixed(data.like.means['library default'][0], 1)], ['best single default', fixed(data.like.means['best single'][0], 1)]]} />
<Prose>The learned default is better than the library’s by 0.32 points, with a 95% interval from 0.09 to 0.55. (Such an interval treats the 160 differences as a sample and says which mean differences are compatible with it; see <a href={intervals}>Hypothesis Testing & Confidence Intervals</a>. If it leaves out 0, we call the difference settled for data like these.) It was better on 88 datasets and worse on 69. That is a small gain.</Prose>
<Prose>The big step in the table is a different one: from a random setting to the library’s. A library default is already somebody’s experience with many datasets. So “our learned default beats random” is no achievement, and you should ask for the library default beside every such claim.</Prose>
<div className="amet-branch">
<p className="amet-branch-head"><strong>Deeper: write a dial down in the right units.</strong> You can go on with section 3 and lose nothing.</p>
<Prose>In scikit-learn, gamma 1 on our scale means 1 divided by (number of columns × variance of the data). The default adapts to the dataset before anything is tried. A logbook can keep that advantage or throw it away. We wrote gamma down as a plain number instead, let the grid ends hold, and read off the values between grid points. The best single default then became worse by {fixed(data.units.generated[0], 2)} points [{fixed(data.units.generated[1], 2)}, {fixed(data.units.generated[2], 2)}], and so worse than the library’s. On the real datasets of section 8 the effect was not settled: {span(data.units.real)}.</Prose>
<Prose>Gijsbers and colleagues (2021) go further and search for defaults that are small formulas of a dataset’s properties. For six kinds of model and over 100 datasets, the support vector machine was the only one where the default of the library did not get a significantly worse mean rank than their formula.</Prose>
<p className="amet-branch-end">End of the deeper part.</p>
</div>

<H2>{"3. Which average?"}</H2>
<Prose>“Best on average” sounds harmless. But an error of 10% is good on one dataset and poor on another. May we average such numbers at all? Take a tiny logbook with errors in percent.</Prose>
<Table caption="A small logbook, errors in percent" headings={['Past dataset', 'Setting P', 'Setting Q', 'Setting R', 'Setting T']} rows={[['easy', '4', '5', '1', '2'], ['middle', '10', '15', '14', '11'], ['hard', '38', '28', '48', '40']]} />
<Prose>Here are three ways to average, and each of them names another setting.</Prose>
<ul><li><strong>Mean error.</strong> P 17.3, Q 16.0, R 21.0, T 17.7: take <strong>Q</strong>. Q is last on two of the three datasets. It wins because the hard dataset has the largest numbers, and so decides alone.</li>
<li><strong>Mean rank.</strong> On each dataset the best setting gets 1, the next 2, and so on. P 2.0, Q 3.0, R 2.7, T 2.3: take <strong>P</strong>. Every dataset now counts the same. But a lead of one point and a lead of twenty count the same too.</li>
<li><strong>Mean normalised regret.</strong> On each dataset the best setting gets 0, the worst gets 1, and the others lie between in proportion. P 0.42, Q 0.67, R 0.60, T 0.35: take <strong>T</strong>. Sizes count again, but the ruler is set by the <em>worst</em> setting that somebody put in the table.</li></ul>
<Prose>The last point is easy to miss, so try it. The switch adds a setting U with errors of 60, 12 and 45, which nobody would ever choose.</Prose>
<AveragesLab />
<Prose>With U in the table, the winner by normalised regret changes from T to P. On the easy dataset everything else now looks nearly perfect, because U is so bad. Ranks depend on who took part as well (<a href={benchmarks}>Meta-Learning Benchmarks</a> has an example), though here the winner stays.</Prose>
<Prose>None of the three is the right one. Each answers another question. If a point of error costs the same on every dataset, use mean error. If you only care to be near the top, use ranks. If datasets have different error scales and you trust the range of settings, use normalised regret. And say which one you used.</Prose>
<Prose>In our big logbook it hardly mattered: all three picked the same setting in every fold. A fourth, the median of the regret, picked others, and those did worse ({fixed(data.averages['median regret'], 1)} points against {fixed(data.averages['mean error'], 1)}). A median does not see the datasets on which a setting fails badly. We stay with mean error.</Prose>

<H2>{"4. Four tries should not be four copies"}</H2>
<Prose>Now there is time for more than one try. The obvious list is: the best single default, then the second best, then the third. Look at a small logbook to see what is wrong with it.</Prose>
<Table caption="Another small logbook, errors in percent" headings={['Past dataset', 'Setting P', 'Setting Q', 'Setting R', 'Setting T']} rows={[['1', '8', '18', '17', '10'], ['2', '30', '6', '13', '26'], ['3', '22', '17', '23', '22'], ['4', '7', '27', '7', '24'], ['mean', '16.75', '17', '15', '20.5']]} />
<Prose>R is the best single default, and P comes second. But P shares the good results of R on dataset 4 and is even worse than R on dataset 2. What you want from a second try is help <em>where the first one failed</em>. After all tries you keep the best one. So a list is worth, on each dataset, the lowest error in it. Its value is the mean of these lowest errors:</Prose>
<Equation>{"V(S) = \\frac{1}{n} \\sum_{i=1}^{n} \\min_{j \\in S} L_{ij}"}</Equation>
<Prose>Build it greedily: start with the best single default, then always add the setting that lowers <M>{"V"}</M> most.</Prose>
<ul><li>R alone: 15.</li><li>R with P gives (8 + 13 + 22 + 7)/4 = 12.5. R with Q gives (17 + 6 + 17 + 7)/4 = 11.75. R with T gives 13. Add <strong>Q</strong>, although P is the better single setting.</li><li>Then P brings it to (8 + 6 + 17 + 7)/4 = 9.5.</li></ul>
<CoverFigure />
<Prose>We call this a <strong>covering list</strong>; papers say portfolio. The order is part of it: if you have to stop early, what you have tried is still the greedy list of that length.</Prose>
<Prose>Greedy is not perfect. The best <em>pair</em> is P and Q with 9.5, and it leaves out R, the best single setting. Greedy starts with R and never finds that pair. How bad can that get? There is a guarantee.</Prose>
<Prose><strong>Statement.</strong> Fix a worst score, say 30, and count the <em>gain</em>: how far a list brings the mean below it. The first <M>{"k"}</M> greedy settings reach at least <M>{"1 - (1 - 1/k)^k"}</M> of the gain of the best possible <M>{"k"}</M>, which is always more than 63%.</Prose>
<Prose>In our example the greedy pair gains 30 − 11.75 = 18.25, the best pair 20.5. That is 89%. The statement rests on four conditions:</Prose>
<ol><li>What is counted is the gain over a fixed worst score, not the error itself.</li><li>The gain never falls when a setting is added.</li><li>A setting helps a longer list no more than a shorter one that it contains.</li><li>The scores that choose within the list are the scores that are counted.</li></ol>
<Prose>The last condition fails in daily use. You choose by cross-validation and are judged on fresh rows, so a new setting can win the tries by luck and make things worse. We drew 4,000 random lists of one to eleven settings and added one more setting to each. The mean regret over our 160 datasets got worse in {Math.round(100 * data.yardstick[2])}% of the cases. And above all, the guarantee is about the <em>past</em> table. It promises nothing about the next dataset.</Prose>
<Prose>The lab fills a list for twelve datasets of our logbook, with twelve of the settings. Compare the two ways to fill it.</Prose>
<CoverLab />
<Prose>With two settings, the covering list reaches 20.5% and the two best singles 21.8%. The gap closes as the list grows, and with five or six settings it is nearly gone. We allow only twelve settings here, and half of them cover a lot however you pick.</Prose>
<div className="amet-branch">
<p className="amet-branch-head"><strong>Deeper: why 63%.</strong> You can go on with section 5 and lose nothing.</p>
<Prose>Let <M>{"G(S)"}</M> be the gain of a list and <M>{"S^{*}"}</M> the best list of <M>{"k"}</M> settings. Suppose that greedy holds <M>{"S"}</M>. Adding all of <M>{"S^{*}"}</M> to it would bring the gain to at least <M>{"G(S^{*})"}</M>, because gains never fall. That is <M>{"k"}</M> additions. By condition 3 each of them, made one after the other, helps no more than it would help <M>{"S"}</M> right now. So at least one of them helps <M>{"S"}</M> by a <M>{"k"}</M>-th of what is missing:</Prose>
<Equation>{"\\max_j G(S \\cup \\{j\\}) - G(S) \\;\\ge\\; \\frac{G(S^{*}) - G(S)}{k}"}</Equation>
<Prose>Greedy takes the best addition, so every step leaves at most <M>{"1 - 1/k"}</M> of the missing gain. After <M>{"k"}</M> steps at most <M>{"(1 - 1/k)^k"}</M> is missing, and that is below <M>{"1/e \\approx 0.37"}</M>.</Prose>
<Prose>Condition 3 holds for lowest errors: on every dataset a setting helps by the amount it lies below the lowest error so far, and that lowest error only falls as the list grows. Feurer and colleagues (2022) prove the statement for lists of learning pipelines, and also for holdout scores with that same fourth condition.</Prose>
<p className="amet-branch-end">End of the deeper part.</p>
</div>

<H2>{"5. Is it better than not remembering?"}</H2>
<Prose>A list built on past datasets looks good on them; it was chosen to. The question is the next dataset. So hide one: build the list without it, start on it as if it were Monday, score, and take the next one. This is <strong>leave one dataset out</strong>. It is cross-validation with datasets in the place of rows. We leave out a fifth at a time, which is cheaper.</Prose>
<Prose>Leaving out <em>rows</em> does not answer this question, however carefully it is done. It tells you how a setting does on more rows of the same dataset, not how a habit of starting does on another one.</Prose>
<Prose>And the past has to beat something. These rivals never open the drawer:</Prose>
<ul><li><strong>Random settings</strong>, with the same number of tries.</li>
<li><strong>The library default, then random ones.</strong> The fairer rival: nobody starts at random when a default lies there for free.</li>
<li><strong>Search from scratch.</strong> Start with the library default and two random settings, then let a smooth curve through the results propose each next try (Bayesian optimisation, from <a href={automl}>AutoML & Neural Architecture Search (NAS)</a>). We average ten random starts for each dataset.</li></ul>
<Prose>One more rival does open the drawer, but only to throw bad settings away: <strong>random among the 12 best on average</strong>.</Prose>
<Table caption="Mean regret in points, 160 datasets like the past" headings={heads} rows={levels('like', [...main, 'all 72'])} />
<LikeFigure />
<Prose>The five logbooks, each without another fifth, share most of their rows. So the intervals below hold for logbooks like this one, not for every logbook. Four tries is what the office has, and we had named it as the main comparison beforehand. Here is the covering list against each rival, dataset by dataset.</Prose>
<Table caption="Covering list after four tries, 160 datasets like the past" headings={['Rival, four tries', 'List minus rival, points [95% interval]', 'Datasets where the list was better']} rows={against('like', 'portfolio', ['random', 'library, then random', 'search from scratch', 'best singles in order', 'random among the 12 best'], 4)} />
<Prose>Read it from top to bottom. Against random settings the gain is large: 1.3 points. Half of that is gone if the rival may start with the library default. And against random picks among twelve generally good settings only 0.3 is left, and the interval reaches 0. So <strong>most of the gain comes from avoiding settings that are nearly always bad</strong>. That the settings make up for each other’s failures adds a little: the list beats the best singles in order by 0.4. But against the twelve it is not settled.</Prose>
<Prose>That last line is a miss. Before this run we wrote down that the list would beat the twelve. In trial runs on 200 other datasets it had, by 0.30 points [0.01, 0.58]. Here it is 0.29 [−0.03, 0.61]: the same small size, and this time the interval reaches 0.</Prose>
<Prose>Experience also fades. After sixteen tries the list and the search from scratch are equal (−0.04 [−0.20, 0.11]), and a quarter of a point is left against random settings. By then the new dataset has told you most of what the logbook knew. Remembering pays when tries are few.</Prose>
<Prose>One line of the table may surprise you. Trying all 72 settings is no better than eight well-chosen ones. With so many scores to choose from, the lowest one can owe its place to luck.</Prose>
<H3>{"How many past datasets does it take?"}</H3>
<Prose>We kept 40 datasets for the exam and drew smaller logbooks from the other 120, twelve times for each size.</Prose>
<Table caption="Smaller logbooks, mean regret in points on the same 40 datasets" headings={['Past datasets', 'Best single default, 1 try', 'The same, unluckiest of 12 logbooks', 'Covering list, 4 tries']} rows={sizes} />
<Prose>On these 40, the library default has {fixed(data.sizes.rivals['library default'][0], 1)} points, and the library default followed by three random settings {fixed(data.sizes.rivals['library, then random'][1], 1)}. A favourite learned from one or two datasets is clearly worse than the library’s, and with twenty it still was not ahead. The list needs less: from five datasets on, it was ahead of its rival. Do not take the exact sizes home. They come from twelve draws and one family that we made. When the past is too small in general is the subject of <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a>.</Prose>

<H2>{"6. Look first, or try first?"}</H2>
<Prose>The covering list is the same for every dataset. But you have the new one on your screen. Should you not look at it first, find past datasets that resemble it, and start with what worked there?</Prose>
<Prose>To compare datasets you need a few numbers that describe each of them. A good source is <strong>a cheap look</strong>: run five quick models (nearest neighbour, a straight line, a one-split tree, a full tree, naive Bayes) and write down their errors, together with the numbers of rows, columns and classes. If the straight line does badly and the nearest neighbour well, the rule is probably wavy. Papers call this landmarking. Then the nearest past datasets are those whose numbers are closest.</Prose>
<Prose>The look itself takes time. The next table leaves that time out and says “look not billed”; the bill comes right after it.</Prose>
<Table caption="Looking first: mean regret in points, 160 datasets like the past" headings={heads} rows={levels('like', ['random past datasets', 'nearest datasets', 'list of the ten nearest', 'portfolio'])} />
<Prose>Does looking find anything? The first two rows say yes. The winning setting of the <em>nearest</em> past dataset is better than that of a random one by 1.7 points after one try. The third row builds a covering list from the ten nearest datasets only, and it is the best start in the table. (We found this variant, and the number ten, while we were still trying things out on other datasets.)</Prose>
<Prose>Now the bill. We timed it on 12 datasets: the five quick models took as long as 4.0 tries (the median; from 2.0 to 5.1). For datasets as small as ours, a try is quick as well. So the honest comparison puts <em>look plus one try</em> beside five tries of the plain list, and <em>look plus four</em> beside eight. For datasets like the past, the lead is then gone: {span(data.like.billed['look, 1 from list of the ten nearest minus portfolio of 5'])} and {span(data.like.billed['look, 4 from list of the ten nearest minus portfolio of 8'])}. With many more rows a try gets slow faster than some of the quick models do, and the bill may turn out differently. We did not measure that.</Prose>
<H3>{"Every try is a look"}</H3>
<Prose>There is a look that you have paid for already. Your first try produced a number, and the logbook knows how that number goes together with others. For each past dataset it holds the error of your first setting and of every other setting.</Prose>
<OneTryFigure />
<Prose>In the upper panel the two settings are near neighbours on the map. Knowing one, you know the other, so trying both is a waste. In the lower panel the dots form a loose cloud. On some datasets where the first setting did badly, the second was much better. Those are the dots far below the line.</Prose>
<Prose>Put this into numbers. From the logbook take the mean <M>{"m_j"}</M> of each column and the <strong>covariance</strong> <M>{"S_{jt}"}</M> of two columns: positive if two settings tend to be good and bad on the same datasets. You try setting <M>{"t"}</M> and see the error <M>{"y"}</M>. If errors are roughly bell-shaped, the expected error of any other setting moves to</Prose>
<Equation>{"m_j + \\frac{S_{jt}}{S_{tt}}\\,(y - m_t)"}</Equation>
<Prose>and its doubt shrinks to <M>{"S_{jj} - S_{jt}^2 / S_{tt}"}</M> (squared spread). An example with three settings. Their means are 20, 22 and 21, every variance is 25. P goes together with Q (covariance 20) and against R (−10). You try P and get 28, which is 8 worse than usual.</Prose>
<ul><li><strong>Q</strong>: 22 + (20/25) · 8 = 28.4, with a spread of 3.0.</li><li><strong>R</strong>: 21 − (10/25) · 8 = 17.8, with a spread of 4.6.</li></ul>
<Prose>Before the try, Q and R looked nearly the same. Now you know to try R. This is the update of a <a href={gp}>Gaussian process</a>, with one difference. There you usually <em>assume</em> that neighbouring settings behave alike. Here the logbook <em>measures</em> which settings go together, wherever they lie on the map.</Prose>
<FlowCheck prompt="Suppose that P had scored exactly its past mean, 20. What would you now expect of Q and R, and has the try taught you nothing?"><Prose>The expected errors stay at 22 and 21, because the surprise is 0. But the spreads still shrink, to 3.0 and 4.6. You have learned that the dataset is an ordinary one for P.</Prose></FlowCheck>
<Prose>We call this start the <strong>past table</strong>. After each try it updates all expected errors and spreads, and then tries the setting with the largest expected gain over the best so far. (We mix in 10% of a smooth covariance, because 72 columns are many for 128 rows, and count 1.2 points of noise per error. Both numbers were chosen on other datasets, before this run.) To see whether the <em>measured</em> covariance matters, we give a second version the same past means but only the usual assumption that neighbours behave alike.</Prose>
<Table caption="Learning from each try: mean regret in points, 160 datasets like the past" headings={heads} rows={levels('like', ['search from scratch', 'past average, smooth spread', 'past table', 'portfolio'])} />
<Prose>The measured covariance helps: after four tries the past table is ahead of its double by 0.36 points [0.07, 0.65]. But it does not beat the plain covering list. The difference is 0.19 in favour of the list, with an interval from −0.11 to 0.49. For Mondays like the others, a list on a sheet of paper does as well as the clever method.</Prose>

<H2>{"7. A Monday unlike the others"}</H2>
<Prose>All of this leaned on resemblance. Now we break it on purpose. We made 50 datasets with 2 or 3 columns and a much wavier rule than any in the logbook. The best setting on average is no longer a gamma of 0.3 but of 10, with a <M>{"C"}</M> of about 3. Nobody tells the office.</Prose>
<Table caption="Mean regret in points, 50 wavier datasets that we made to be unlike the past" headings={heads} rows={levels('wavy', [...main, 'past average, smooth spread', 'past table', 'all 72'])} />
<UnlikeFigure />
<Prose>First, <strong>the favourite misleads</strong>. The best single default is worse than the library’s by 1.97 points [1.27, 2.68]. Its close relatives fail with it: drawing from the 12 best on average, or trying the best singles in order, still leaves you 8 to 10 points behind after four tries. Here the variety of the covering list earns its keep. After four tries it is ahead of the 12 best by 6.4 points [5.1, 7.7], and ahead of the library default followed by random ones by 2.1 [1.3, 2.9].</Prose>
<Prose>Why does a list from the old datasets work here at all? Its third setting has a gamma of 3. It is there because some past datasets need a very local model, and the first two settings left them uncovered. After that the list has little more to offer. From the fourth try to the eighth it does not improve, and by then the search from scratch is better by 1.21 points [0.35, 2.07]. The list was written for other Mondays, and it does not listen.</Prose>
<Prose>The past table does listen. After one bad result it leaves the neighbourhood at once: on 44 of the 50 datasets its second try has a gamma of 3. Its regret falls from 11.4 to 5.3 with that single step, while the list is still at 11.4. But this lead lasts one try. After three tries the list is at 3.3 and the past table at 4.1 (difference 0.79 [−0.21, 1.80]). After four they are level, and after eight the past table is ahead by 1.1 [0.1, 2.1].</Prose>
<Prose>The early lead also hangs on one list. All 50 datasets started from the same logbook, and in it the very local setting comes third. We left out each fifth of the logbook in turn. After two tries the list then stood anywhere from 5.1 to 12.0, the past table from 5.1 to 5.8, and once the lead was gone. Another logbook can put the right setting second.</Prose>
<Prose>And here we missed twice more. We had written down that after four tries the past table would beat both the list and its double with the smooth covariance. In the trial runs it had, by 1.65 points [0.86, 2.45] and 1.93 [1.13, 2.73]. On these 50 new datasets it did not: 0.03 [−0.88, 0.95] against the list, −0.25 [−1.46, 0.97] against its double. The second and third try, and the smaller logbooks, we looked at only after the results. In short: <strong>level after three and four tries, better after eight</strong>.</Prose>
<Prose>The lab shows four single Mondays: two like the past, which are the first two of the last fifth, and the first two wavier ones. Each uses the logbook of its table above. We chose the one it opens on, a wavier Monday on which the two ways part early: after two tries the covering list is still 17.9 points above the best setting. Switch to the past table, then give both a third try.</Prose>
<TriesLab />
<Prose>On that Monday the past table is at 4.5 after two tries and lands on the best setting with its third. The list is at 2.6 by then. (With eight tries the past table slips back to 1.8. You keep the setting with the best cross-validation score, and a later try scored a little better there without being better.) On the other wavier Monday it is the other way round: the third setting of the list is the best one, and the past table is still 3.7 points behind after four tries. Single Mondays are like that, which is why the tables use many of them.</Prose>
<Prose>And the cheap look, with its bill? On the wavier datasets it can be worth its price, if there is time for enough tries after it.</Prose>
<Table caption="A look, then the covering list of the ten nearest, against the plain list at the same bill" headings={['After the look', 'Against', 'Like the past, difference in points', 'Wavier, difference in points']} rows={bill} />
<H3>{"A second shift, and two warnings"}</H3>
<Prose>One built shift shows that a favourite <em>can</em> mislead. It says nothing about how often. So we built another, without a guess about its outcome: 25 datasets with a simple straight rule on two or three columns, hidden among 12 to 30. This time the logbook served well. The best single default beat the library’s by 1.28 points [0.55, 2.01], and the covering list needed only two tries to come down to 1.6. The best setting on average here is the very one that stands second on the list. What counts is not whether a dataset is new in some way, but whether the settings it needs are among those the past has taught you.</Prose>
<Prose>Could you have noticed? Two signs cost nothing or little. The first: compare your first result with its column in the logbook. An error more than about two spreads above the mean is a warning. The second: measure how far the dataset lies from its nearest past dataset in the cheap look, and take the distance that only 5% of ordinary datasets exceed as the line.</Prose>
<Table caption="How often a warning came" headings={['Datasets', 'First try far worse than usual', 'Far from every past dataset']} rows={[['like the past', '3%', '5%'], ['wavier (favourite misleads)', '32%', '58%'], ['straight rule, many useless columns (favourite helps)', '0%', '64%']]} />
<Prose>Both miss many of the wavier datasets. And the second cries out just as loudly at the straight ones, where the past was a good guide. “Unlike the past” and “the past misleads” are two different things. So a large distance alone is no reason to drop the list.</Prose>
<Prose>What about bad first results? We tested the rule “leave the list and go on with the past table”. This test was made after we had seen the results above.</Prose>
<Table caption="Leaving the list for the past table, minus staying with it, in points [95% interval]" headings={['When', 'Datasets', '3 tries', '4 tries', '8 tries']} rows={leave} />
<Prose>With three or four tries, leaving the list is not settled as better. The next settings on the list are there for the datasets on which the first ones fail, so finishing it is already a way out. With time for about eight tries, leaving paid on the wavier datasets. On ordinary ones it gained nothing. Going on with a search that forgets the logbook was worse on the wavier datasets, by {fixed(data.leave['2 wavier search'].after[1][0], 1)} points after four tries when the first two were bad. The general question belongs to <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a>.</Prose>

<H2>{"8. Real datasets"}</H2>
<Prose>So far we made the family ourselves. Now for datasets that nobody made for this purpose: those that ship with scikit-learn and statsmodels. They come from 17 sources, among them breast cancer, wine, handwritten digits, diabetes, sunspots, sea temperatures (elnino), two surveys (anes96 and fair) and the US economy (macrodata). From them we form 41 questions with a class as the answer, with at most 300 training rows each. Rows are split at random, also where they follow each other in time, and where one person fills several rows (modechoice, randhie). That is fine for comparing settings, but these are not honest forecasts.</Prose>
<Prose>Six of the questions use the same digits, four the same patients. Such <strong>relatives</strong> must be on the same side. If you examine the office on one digits question while five others are in the logbook, it may know the answer already. So the whole source is left out:</Prose>
<LeaveOutFigure />
<Prose>The sources are also what we count. We average the questions within a source, and the interval is over 17 numbers, not 41. (The sources are the same ones that we used while trying things out; only the splits into training and fresh rows are new.)</Prose>
<Table caption="Mean regret in points, 41 questions from 17 real sources, the source left out" headings={heads} rows={levels('real', [...main, 'past table', 'nearest datasets', 'list of the ten nearest', 'all 72'])} />
<RealDotsFigure />
<Prose>What may we say? After four tries <strong>the covering list beat random settings</strong> on these small bundled datasets, by 0.85 points [0.18, 1.52], on 14 of 17 sources. No single source carries this: leave out any one of them and the mean stays between 0.70 and 1.05.</Prose>
<Prose>What may we not say?</Prose>
<ul><li>That the list beats a start with the library default (−0.82 [−1.64, 0.00]) or a search from scratch (−0.94 [−1.95, 0.06]). The averages point that way, but the intervals reach 0.</li>
<li>That covering helped. Against random picks among the 12 best on average the list is behind by 0.21, and the interval runs from −0.78 to 1.21. Nothing here shows more than the use of avoiding bad settings.</li>
<li>That the further tries of the list paid. Its first try is the best single default, with 2.56. After four tries it stands at 2.74 (difference 0.18 [−0.97, 1.33]). The best singles in order have 2.42.</li>
<li>That the learned single default beats the library’s. The mean difference of 1.56 points looks impressive, but its interval runs from 3.60 better to 0.48 worse.</li>
<li>That a look first pays. With its bill, look plus four tries against eight tries of the list, the difference is 0.07 [−0.79, 0.94].</li>
<li>That one of the ways that open the drawer is the best. Their order changes from column to column.</li></ul>
<Prose>Seventeen sources are few. They are small and old, and somebody chose them because they are handy in a library.</Prose>
<H3>{"How much do relatives flatter?"}</H3>
<Prose>With relatives left in, hardly anything changed in this table: the covering list went from 2.74 to 2.76 after four tries, and the winners of the nearest datasets from 2.10 to 1.95. That is not a licence. In the made-up world we can measure it cleanly. We replaced one row of the logbook, once by a fresh sample from the very rule of the exam dataset, once by its very rows.</Prose>
<Table caption="One relative in the logbook, 40 made-up datasets, regret in points" headings={['Past datasets', 'Start', 'Without relative', 'Change with a relative', 'Change with the same rows']} rows={leak} />
<Prose>The leak flatters small logbooks and ways that <em>look things up</em>. A list made from 159 datasets barely notices one of them. How to split tasks in general is the subject of <a href={split}>Meta-Train / Meta-Test Split</a>.</Prose>

<H2>{"9. What to do on Monday"}</H2>
<ol><li><strong>Start with the library default</strong> unless you have a logbook of some size, and always write its result down beside yours.</li>
<li><strong>Keep the logbook complete.</strong> Same settings for every dataset, bad results too, dials in units that adapt to the data, and the source of each dataset.</li>
<li><strong>Turn it into a short covering list</strong> and check that list by leaving out one source at a time, next to the rivals of section 5. On ordinary and on real datasets, random picks among your dozen best settings may do as well. What the list adds is cover for a Monday unlike the others: 6.4 points on our wavier datasets.</li>
<li><strong>Compare each result with the past.</strong> If the first tries are far worse than usual and you have time for about eight, go on with the past table. With three or four tries, finish the list. That a dataset only <em>looks</em> different is no reason to leave it.</li>
<li><strong>With sixteen tries or more</strong>, do not expect much from the past. Search.</li></ol>
<Prose>Larger systems do much the same, with thousands of settings instead of 72. We quote these results and did not run the systems.</Prose>
<ul><li>Feurer and colleagues (2015) started a search from the winners of the most similar past datasets, 57 in all. For a support vector machine with two dials a search from scratch caught up after about 10 tries. For a large space with many kinds of model, no search had fully caught up even after 50.</li>
<li>Auto-sklearn 2.0 (Feurer and colleagues, 2022) dropped the comparison of datasets and uses a covering list of 32 pipelines. One reason was the cost of describing a dataset, another that descriptions are not always defined. On 39 new datasets and with ten minutes each, their normalised error was 5.98 from scratch, 5.29 from the nearest datasets and 3.70 with the list. The authors checked their 208 past datasets by hand for overlap with the 39.</li>
<li>Pfisterer and colleagues (2018) found that such lists compete with random search that has several times as many tries, for several kinds of model. They gained little for random forests, which hardly need tuning.</li>
<li>AutoGluon, a widely used library, has used a learned covering list in its presets <code>best_quality</code> and <code>high_quality</code> since version 1.0. In the documentation that we read on 26 December 2026 (version 1.6.1), two newer presets stand above them. These use networks trained on many tables.</li>
<li>Salinas and colleagues (2020) turn errors into ranks and then into bell-shaped scores before they learn from many datasets, and Feurer and colleagues (2018, RGPE) weight past models by how well they rank the new tries.</li></ul>
<Prose>Two neighbours go further than this lesson. A network can be trained on so many datasets that it predicts for a new table directly, with no setting to choose (<a href={networks}>Transformer-Based Meta-Learners (TNP, In-Context Learners)</a>). Its past must be checked for relatives just as strictly. And experience can shape other choices than settings: the network’s wiring (<a href={architectures}>Meta-Learned Architectures: Adapting Architecture Search Across Tasks</a>) or the update rule itself (<a href={optimisers}>Learned Optimizers & Learning to Optimize</a>).</Prose>
<Table caption="Which start, when" headings={['You have', 'Start with', 'What we saw', 'What stays open']} rows={[
  ['one try', 'library default, or the best single default of a large logbook', 'learned default ahead by 0.3 points at home, behind by 2 on the wavier datasets', 'on real data no settled gain over the library'],
  ['four to eight tries, a logbook', 'covering list', 'after four tries ahead of random settings on all three kinds of data. Against random picks among the 12 best: 0.3 better [−0.03, 0.61] at home, 6.4 better [5.1, 7.7] on the wavier datasets, 0.2 worse [−0.78, 1.21] on real ones', 'on real data, four tries of the list were no better than one try of the best single default'],
  ['first tries far worse than usual, time for about eight', 'go on with the past table; with three or four tries, finish the list', 'on the wavier datasets level after three and four tries, 1.5 better after eight. Looked at only after the results', 'one shift and one logbook, both ours; no gain on ordinary datasets'],
  ['time for a cheap look and four more tries', 'covering list of the nearest datasets', 'worth its bill on the wavier datasets, not on ordinary or real ones', 'datasets with many rows'],
  ['sixteen tries or more', 'search from scratch', 'level with the covering list', 'larger spaces: in published work the past helps for longer']]} />
<Prose>All our own numbers belong to one kind of model with two dials, on small datasets.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds the datasets and the 72 settings, the second the ways to start. Filling all logbooks takes about 13 minutes of processor time and comparing the starts two more; the filled logbooks lie beside the programs, so you can go straight to <code>compare_starts.py</code>. The <a href={files + 'README.md'}>README</a> lists everything, and <a href={files + 'data-provenance.md'}>this page</a> says where each number comes from. In the programs the covering list is called <code>portfolio</code>.</Prose>
<Program file="starts.py" />
<Program file="worlds.py" />
<Prose>This is what the sums by hand look like as a program’s output.</Prose>
<Output file="hand_tables.stdout.txt">{`Which setting is the default? Errors in percent, one row per dataset
  mean error               P 17.333  Q 16.000  R 21.000  T 17.667   lowest: Q
  mean rank                P 2.000  Q 3.000  R 2.667  T 2.333   lowest: P
  mean normalised regret   P 0.417  Q 0.667  R 0.600  T 0.350   lowest: T
  mean error               P 17.333  Q 16.000  R 21.000  T 17.667  U 39.000   lowest: Q
  mean rank                P 2.000  Q 3.333  R 3.333  T 2.333  U 4.000   lowest: P
  mean normalised regret   P 0.184  Q 0.356  R 0.600  T 0.272  U 0.750   lowest: P
A list that covers: mean over the datasets of the lowest error in the list
  greedy R 15.0
  greedy RQ 11.75
  greedy RQP 9.5
  best pair PQ 9.5
  gain over a fixed worst score of 30: greedy pair 18.25, best pair 20.5, share 0.89
One try changes the others: means 20, 22, 21; variance 25; P with Q +20, P with R -10; P scores 28
  Q: expected 28.4, spread 3.0
  R: expected 17.8, spread 4.6`}</Output>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper, task 6 a computer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three gardens — warm-up"}</H3>
<Prose>A plant nursery has tried three watering plans in three gardens and logged the loss of plants in percent. First garden: 10, 14 and 12 for plans 1, 2 and 3. Second garden: 30, 22 and 27. Third garden: 8, 9 and 16. Which plan is the default by mean loss, by mean rank and by mean normalised regret?</Prose>
<details><summary>Hint</summary><Prose>For the normalised regret, subtract the lowest loss of each garden and divide by its range: 4, 8 and 8.</Prose></details>
<details><summary>Solution</summary><Prose>Mean loss 16, 15 and 18.3: plan 2. Ranks (1, 3, 2), (3, 1, 2), (1, 2, 3), so mean ranks 1.67, 2 and 2.33: plan 1. Normalised regret 0.33, 0.38 and 0.71: plan 1. The second garden, with its large losses, decides the first average.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two plans"}</H3>
<Prose>The nursery can try two plans in the next garden and keep the better one. Which plan does the greedy list add to its first, and what is the value of each possible pair with it?</Prose>
<details><summary>Hint</summary><Prose>The list starts with the best plan by mean loss. For each garden take the lower loss of the pair.</Prose></details>
<details><summary>Solution</summary><Prose>It starts with plan 2. With plan 1 the lowest losses are 10, 22 and 8, mean 13.33. With plan 3 they are 12, 22 and 9, mean 14.33. Add plan 1.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. After one bad result"}</H3>
<Prose>From many past gardens the nursery knows: plan X has mean loss 30 and variance 16. Plan Y has mean 34 and covariance 8 with X. Plan Z has mean 35 and covariance −12 with X. In a new garden X loses 36. Which plan would you try next?</Prose>
<details><summary>Hint</summary><Prose>X is 6 worse than usual. Multiply by covariance over variance.</Prose></details>
<details><summary>Solution</summary><Prose>Y: 34 + (8/16) · 6 = 37. Z: 35 − (12/16) · 6 = 30.5. Try Z, although it is the worst of the three on average.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A result that is too good"}</H3>
<Prose>A colleague has a logbook of 40 datasets. Twenty-five of them are monthly exports of the same shop. They leave out one dataset at a time and report that the winner of the nearest past dataset is nearly always the best setting. What do you ask for?</Prose>
<details><summary>Hint</summary><Prose>Which dataset is nearest to the export of March?</Prose></details>
<details><summary>Solution</summary><Prose>The nearest one is another month of the same shop. Leave out the shop as a whole. Ask for the library default and one learned default beside it: if one setting is always best for the shop, no looking is needed. And count sources, not datasets: there are at most 16 here.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The bill"}</H3>
<Prose>Describing a dataset costs you as much as six tries, and you can afford eight in all. A table shows that “describe, then two tries” beats “two tries of the list”. Is that the comparison you need? And on which kind of Monday would you still look?</Prose>
<details><summary>Hint</summary><Prose>What else could you do with the time?</Prose></details>
<details><summary>Solution</summary><Prose>No. It must be compared with eight tries of the list, and also with eight tries of a search. Looking can still pay when a dataset may be unlike the past, because then the list runs out of good ideas. In our wavier world it did so with four tries after the look, and not with only one. It can also pay when a try is far more expensive than the look, as with many rows. That you would have to time.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Program a covering list"}</H3>
<Prose>Write a function that takes a table (datasets in rows, settings in columns) and a length, and returns the greedy list with its value at each length. Test it on the second small logbook of section 4, which must give R, Q, P with 15, 11.75 and 9.5. Then use it on the three gardens.</Prose>
<details><summary>Hint</summary><Prose>Keep one number per dataset: the lowest error so far. For each setting that is not in the list yet, take the mean of the smaller of the two.</Prose></details>
<details><summary>Solution</summary><Program file="practice_list.py" /><Output file="practice_list.stdout.txt">{`nursery: [('plan 2', 15.0), ('plan 1', 13.33), ('plan 3', 13.33)]`}</Output><Prose>Plan 3 is added at the end without lowering anything. A list may stop there.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two bad tries — open"}</H3>
<Prose>Your first two tries on a new dataset both score far worse than on any past dataset. Give two explanations, a way to tell them apart, and say what you would do with the two tries that are left.</Prose>
<details><summary>Hint</summary><Prose>Is the setting bad, or the dataset hard?</Prose></details>
<details><summary>Solution</summary><Prose>Either the dataset is hard for every setting, for example because many labels are wrong. Or it is unlike the past and needs settings from another region. Two tries near each other cannot separate the two. A third one far away on the map can: if it is much better, the region was wrong. If it is just as bad, the dataset is probably hard, and more tuning will not help much. Look at the data then. If you work with a covering list, its next settings often lie far away already, because they are there for datasets on which the first ones fail. So with two tries left, going on with the list is reasonable. In our test, leaving it after two bad tries was not settled as better before about eight tries.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Pfisterer and colleagues (2018), <a href="https://arxiv.org/abs/1811.09409">Learning Multiple Defaults for Machine Learning Algorithms</a>. The most readable account of covering lists.</li>
<li>Feurer and colleagues (2022), <a href="https://arxiv.org/abs/2007.04074">Auto-Sklearn 2.0</a>. Section 3.1 gives the reasons for a list in place of nearest datasets.</li>
<li>Pineda-Arango and colleagues (2021), <a href="https://arxiv.org/abs/2106.06257">HPO-B</a>: a ready-made logbook with 176 search spaces and 196 datasets, if you want to test a way of starting without filling a table yourself.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 24 to 26 December 2026.</Prose>
<ul><li>Pfisterer, van Rijn, Probst, Müller and Bischl (2018), <a href="https://arxiv.org/abs/1811.09409">Learning Multiple Defaults for Machine Learning Algorithms</a>, version 3: greedy lists, leaving one dataset out, comparison with random search.</li>
<li>Feurer, Eggensperger, Falkner, Lindauer and Hutter (2022), <a href="https://arxiv.org/abs/2007.04074">Auto-Sklearn 2.0: Hands-free AutoML via Meta-Learning</a>, section 3, its corollaries and table 2 (holdout, 10 minutes, normalised balanced error).</li>
<li>Feurer, Springenberg and Hutter (2015), <a href="https://cdn.aaai.org/ojs/9354/9354-13-12882-1-2-20201228.pdf">Initializing Bayesian Hyperparameter Optimization via Meta-Learning</a>, AAAI. The published figures show the best of 40 variants.</li>
<li>Probst, Boulesteix and Bischl (2019), <a href="https://arxiv.org/abs/1802.09596">Tunability: Importance of Hyperparameters of Machine Learning Algorithms</a>: the best default as the lowest mean over datasets, checked on datasets left out.</li>
<li>Gijsbers, Pfisterer, van Rijn, Bischl and Vanschoren (2021), <a href="https://arxiv.org/abs/2106.05767">Meta-Learning for Symbolic Hyperparameter Defaults</a>, section 6.2.</li>
<li>Pfahringer, Bensusan and Giraud-Carrier (2000), Meta-Learning by Landmarking Various Learning Algorithms, ICML: quick models as a description of a dataset, tested mostly on artificial ones.</li>
<li>Feurer, Letham, Hutter and Bakshy (2018), <a href="https://arxiv.org/abs/1802.02219">Practical Transfer Learning for Bayesian Optimization</a>, sections 4.2 and 4.3.</li>
<li>Wang and colleagues (2021), <a href="https://arxiv.org/abs/2109.08215">Pre-trained Gaussian Processes for Bayesian Optimization</a>: mean and covariance learned from past datasets.</li>
<li>Salinas, Shen and Perrone (2020), <a href="https://arxiv.org/abs/1909.13595">A Quantile-Based Approach for Hyperparameter Transfer Learning</a>, section 4.</li>
<li>scikit-learn 1.7.2, documentation of <a href="https://scikit-learn.org/1.7/modules/generated/sklearn.svm.SVC.html">SVC</a>: <code>C=1.0</code> and <code>gamma='scale'</code>, which is 1 / (number of columns × variance).</li>
<li>AutoGluon, <a href="https://auto.gluon.ai/stable/whats_new/v1.0.0.html">release notes of version 1.0</a>: the learned list in the presets <code>best_quality</code> and <code>high_quality</code>; and <a href="https://auto.gluon.ai/stable/tutorials/tabular/tabular-essentials.html">documentation of version 1.6.1</a> for the presets above them, both read on 26 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now read a table of past datasets by settings, pick a default from it and say which average you used. You can build a covering list by hand and state what its guarantee covers. You can update your expectations after one try, test a way of starting by leaving out whole sources, and put the fair rivals beside it: the library default, random picks among a dozen good settings, and a search from scratch, which had caught up after about sixteen tries.</Prose>
<Prose>In one line: experience should change your first few tries, mostly by keeping you away from bad settings, and your first few tries should tell you whether to believe it.</Prose>
<Prose>Lessons that continue from here: <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> for logbooks that are too small, <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> for new tasks unlike the old ones, and <a href={architectures}>Meta-Learned Architectures: Adapting Architecture Search Across Tasks</a> for experience with network designs.</Prose>
</section>
</div> };
