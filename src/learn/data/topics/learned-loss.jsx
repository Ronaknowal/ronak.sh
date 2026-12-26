import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { FormulaFigure, LoopsFigure, PullsFigure, StairsFigure, StepFigure, StrengthsFigure, TreeFigure, TripsFigure, WayFigure, person, personCost } from '../../components/lesson-labs/learned-loss-reading-flow/MlossFigures.jsx';
import { PenaltyLab, ShapeLab, StepLab } from '../../components/lesson-labs/learned-loss-reading-flow/MlossLabs.jsx';
import { Table, fixed } from '../../components/lesson-labs/learned-loss-reading-flow/MlossShared.jsx';
import data from '../learned-loss-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/learned-loss/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const losses = topic('loss-functions-ce-mse-focal-contrastive-triplet'), penalties = topic('regularization-l1-l2-elastic-net-dropout'), problem = topic('meta-learning-problem-formulation'), maml = topic('maml-model-agnostic-meta-learning'), implicit = topic('implicit-maml-imaml'), promises = topic('pac-bayes-bounds-for-meta-learning'), optimizers = topic('learned-optimizers-learning-to-optimize'), logbook = topic('automl-as-meta-learning'), beliefs = topic('bayesian-meta-learning-bmaml-versa'), weights = topic('meta-learned-data-augmentation-curriculum'), strategies = topic('evolution-strategies-es-cma-es-openai-es'), intervals = topic('hypothesis-testing-confidence-intervals');

/* Tables read the measured numbers directly and round once, here. */
const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
const LISTS = ['5 trips', '20 trips', '100 trips'], best = data.fixed['5 trips']['best possible'], own = '75% point of one’s own trips';
const ARMS = [['squared', 'squared error', '1'], ['own level', 'judged score with its own lopsidedness', '2'], ['judged', 'judged score', '1'], ['squared + extra', 'squared error + extra', '2'], ['rounded corner', 'judged score with a rounded corner', '2'], ['extra + cap above', 'squared error + extra, cap above', '3'], ['extra + two caps', 'squared error + extra, two caps', '4'], ['free loss', 'free loss', '14']];
const NAME = Object.fromEntries(ARMS.map(([k, n]) => [k, n]));
const main = [...ARMS.map(([k, n, d]) => [n, d, ...LISTS.map(l => fixed(data.mean[300][l][k], 2))]),
  ['belief counted from the past, told how trips arise', '–', ...LISTS.map(l => fixed(data.mean[300][l]['counted belief'], 2))],
  [own + ', no past', '0', ...LISTS.map(l => fixed(data.fixed[l]['own 75% point'], 2))], ['best possible, told everything', '–', ...LISTS.map(l => fixed(data.fixed[l]['best possible'], 2))]];
const pm = ([m, w]) => `${m > 0 ? '+' : ''}${fixed(m, 3)} ± ${fixed(w, 3)}`;
const STAIR = [['plain', 'squared error, common step .1'], ['step', 'squared error, own step'], ['extra', 'extra, common step .1'], ['step extra', 'extra, own step'], ['step extra caps', 'extra and two caps, own step'], ['free loss at step .1', 'free loss, common step .1'], ['shifted start, own step', 'squared error, own step, learned start']];
const longer = STAIR.map(([k, n]) => [n, ...['5', '20', '1000'].map(j => fixed(mean(data.stairs[k][j]), 2))]);
const few = [['squared', 0], ['judged', 0], ['squared + extra', 0], ['rounded corner', 0], ['extra + two caps', 0], ['free loss', 0], ['free, stopped early', 0], ['counted belief', 0]].map(([k]) => { const s = data.sets[30]['5 trips'][k]; return [NAME[k] ?? { 'free, stopped early': 'free loss, stopped early', 'counted belief': 'belief counted from the past' }[k], fixed(mean(s), 2), `${fixed(Math.min(...s), 2)} to ${fixed(Math.max(...s), 2)}`, data.mean[300]['5 trips'][k] ? fixed(data.mean[300]['5 trips'][k], 2) : '–']; });
const RULES = [['one strength, towards 0', 'one strength, towards 0'], ['one strength, towards the average', 'one strength, towards the average'], ['seven learned', 'seven strengths, learned'], ['seven counted, one by one', 'seven strengths, counted commuter by commuter'], ['seven counted, all together', 'seven strengths, counted from all together']];
const pen = RULES.map(([k, n]) => [n, ...['28 trips, 10 past', '28 trips, 30 past', '12 trips, 10 past', '12 trips, 30 past'].map(c => { const v = data.penalties.miss[c][k]; return `${fixed(mean(v), 2)} (${fixed(Math.max(...v), 2)})`; })]);
const WORLDS = [['5 trips', 'as in the past'], ['chance .4', 'hold-up on 40% of all days'], ['no hold-ups', 'no crossing on the way'], ['mean 20', 'hold-ups of 20 minutes on average']];
const carried = [...WORLDS.map(([l, n]) => [n, ...['squared', 'judged', 'extra + two caps', 'free loss', 'counted belief'].map(k => fixed(data.mean[300][l][k], 2)), fixed(data.fixed[l]['best possible'], 2)]),
  ['a second number, for rain', ...['squared', 'judged', 'extra + two caps', 'free loss'].map(k => fixed(mean(data.elsewhere[k]), 2)), '–', '–']];

export default { title: 'Meta-Learned Loss Functions & Regularizers', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mloss-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Squared error and lopsided losses, as in Loss Functions (CE, MSE, Focal, Contrastive, Triplet); what a penalty does, as in Regularization (L1, L2, Elastic Net, Dropout); the two loops of Meta-Learning Problem Formulation; the slope through one step from MAML (Model-Agnostic Meta-Learning).">Learn how past tasks can shape the loss or the penalty that you train with, how to read what such a loss has found, and how to tell a better loss from a hidden step size.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6 and section 8 without the parts marked “Deeper”.</Prose>

<Prose>An advice service tells people how many minutes before the train they must leave home. On many routes lies a level crossing, and on some days the barrier is down. A new user has logged five trips. Being a minute early costs one point: you wait on the platform. Being a minute late costs three. The service could train its advice on the average of the five trips, or directly on the score that counts. But it also has the trips of hundreds of past users. Can they teach it <em>what to train on</em>, so that ordinary training steps end in a better place?</Prose>
<Prose>In brief: yes. A free loss, with 14 numbers learned from 300 past commuters, closes almost nine tenths of the gap between plain squared error and the best possible advice. It also beats training on the judged score itself. But when we draw this loss, it says something simple: <strong>aim about two minutes later, and let no single trip pull too hard</strong>. That sentence, written as a formula with four dials, cannot be told apart from the free loss here: the difference is not settled. And whoever knows <em>how</em> trips arise can count that from the past and calculate, which is better still. With a hundred trips of one’s own, training on the judged score beats every learned loss except its own lopsided form, against which it is not settled.</Prose>

<H2>{"1. Judged by one score, trained on another"}</H2>
<Prose>Here are five trips of one commuter. On four days the way took about half an hour. On one day the barrier was down.</Prose>
<WayFigure />
<Prose>Squared error ends at the average. One closed barrier pulls it up by several minutes, and the commuter waits on the platform every other day. The <strong>judged score</strong> (three points for a late minute, one for an early minute) ends at a trip that has a quarter of all trips above it. You know this from <a href={losses}>Loss Functions</a>: at rest, three times the share above equals one times the share below. We call that place the 75% point. For this commuter it costs {fixed(personCost(person.judged), 1)} points a trip, the average {fixed(personCost(person.squared), 1)}. The best advice would cost {fixed(personCost(person.best), 1)}, but to find it you must know the commuter’s true habits.</Prose>
<Prose>One commuter proves nothing, so we take 3,000 new ones. In the words of <a href={problem}>Meta-Learning Problem Formulation</a>, each commuter is a task, a trip is an example, and only one number is adapted: the advice <M>{"\\phi"}</M>. The simplest help from the past is a <strong>pull to the average</strong> trip, which is 31.4 minutes. (In practice you would count it from past trips; we give every loss the exact value.) How strong the pull should be is tuned on past commuters.</Prose>
<ul><li>Squared error with its pull to the average costs {fixed(data.mean[300]['5 trips'].squared, 2)} a trip.</li>
<li>The judged score with its pull to the average costs {fixed(data.mean[300]['5 trips'].judged, 2)}.</li>
<li>The best possible advice after five trips costs {fixed(best, 2)}.</li></ul>
<Prose>Why is it not best to train on exactly the score that counts? With five trips, the judged score looks almost only at the <em>order</em> of the trips. Its advice rests on or near one of them, and that one may be a stray. The average uses all five, but aims at the wrong point. Something between the two should do better.</Prose>
<Prose><strong>The commuters are invented.</strong> Usual times differ by about 5 minutes around 30. The spread from day to day is between 1 and 4 minutes. A hold-up happens on 0, 10, 20 or 40% of the days, and lasts 8 minutes on average. Because we made this world, we can calculate the expected cost of every advice exactly, and also the best possible advice. The price is that sizes found here say nothing about other problems. For those, we read published tests in sections 5 to 7.</Prose>

<H2>{"2. A loss with numbers of its own"}</H2>
<Prose>For training, a loss matters only through its slope: through how hard each example pulls. Call trip minus advice the <strong>surprise</strong> <M>{"u = y - \\phi"}</M>. For squared error the pull of a trip is <M>{"u"}</M> itself (we leave out the factor 2). Far trips pull hard. For the judged score it is +3 for a trip above the advice and −1 below, however far away.</Prose>
<Prose>So a new loss is a new curve for the pull. Nothing stops us from giving that curve numbers of its own, <M>{"\\theta"}</M>. One training step is then</Prose>
<Equation>{"\\phi \\leftarrow \\phi + \\alpha\\,\\bigl[\\,\\overline{v_\\theta(y-\\phi)} - \\lambda(\\phi - s)\\bigr]"}</Equation>
<Prose>The bar means the average over the commuter’s trips, <M>{"v_\\theta"}</M> is the pull of a trip, <M>{"\\alpha"}</M> the step size, <M>{"s"}</M> the average trip and <M>{"\\lambda"}</M> the strength of the pull to it. The steps go on until the advice stops moving. That is its <strong>place of rest</strong>.</Prose>
<LoopsFigure />
<Prose>The <strong>inner loop</strong> trains the advice of one commuter with the loss as it is. The <strong>outer loop</strong> looks where many past commuters ended, judges that by the score that counts on 20 <em>later</em> trips of the same people, and changes <M>{"\\theta"}</M>. The judged score is used only outside. That is why the two may differ.</Prose>
<Prose>How does this differ from a <a href={optimizers}>learned optimiser</a>? A learned optimiser changes <em>how we walk</em>. A learned loss changes <em>where the walk comes to rest</em>. It sees the examples, not only the slope, and you can hand it to any optimiser. With very few steps, though, the two cannot be told apart: three times the loss with step .1 is the same walk as the loss itself with step .3. Section 5 comes back to this.</Prose>
<Prose>(Papers do not agree on letters. Bechtle and colleagues call the numbers of the loss <M>{"\\phi"}</M> and the model <M>{"\\theta"}</M>, the other way round.)</Prose>

<H2>{"3. One step, followed backwards"}</H2>
<Prose>In which direction should <M>{"\\theta"}</M> change? For one step we can find out by hand. Take a loss with two numbers: trips above the advice pull with <M>{"p\\,u"}</M>, trips below with <M>{"q\\,u"}</M>. At <M>{"p = q = 1"}</M> it is squared error. Leave out the pull to the average.</Prose>
<ul><li>The advice starts at 20. The trips took 18 and 26, so they pull with −2 and +6.</li>
<li>The mean pull is 2. With step .5 the new advice is 21.</li>
<li>A later trip takes 24 minutes. We are 3 minutes late, and that costs 9.</li></ul>
<Prose>Now backwards. One more minute of advice would save 3 points. How does the advice answer to <M>{"p"}</M>? Only the trip above feels it: with step .5 and two trips, the advice grows by .5 · 6 / 2 = 1.5 for each unit of <M>{"p"}</M>. For <M>{"q"}</M> it falls by .5 · 2 / 2 = .5. Multiply along the arrows:</Prose>
<StepFigure />
<Prose>So <M>{"p"}</M> should go up and <M>{"q"}</M> down: trips above must pull harder. An outer step of size .1 gives <M>{"p = 1.45"}</M> and <M>{"q = 0.85"}</M>. Repeat the training from 20, and the advice is 21.75. The cost has fallen from 9 to 6.75. This is the slope through a training step from <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>. There it changes the start; here it changes the loss.</Prose>
<Prose>Does one later trip always want a larger <M>{"p"}</M>? Move the later trip below the advice and watch the signs.</Prose>
<StepLab />
<Prose>They flip. One past trip is noise; only the average over many past commuters says which way the loss should lean.</Prose>
<Program file="by_hand.py" />
<Output file="by_hand.stdout.txt">{`p 1.00, q 1.00: advice 21.00, cost 9.00, slope in p -4.50, in q 1.50
p 1.45, q 0.85: advice 21.75, cost 6.75, slope in p -4.50, in q 1.50
p 1.90, q 0.70: advice 22.50, cost 4.50, slope in p -4.50, in q 1.50
check by small changes: -4.50, 1.50`}</Output>
<Prose>With many steps, one more term appears, because an earlier change of the advice also changes the later pulls. Write <M>{"D"}</M> for how strongly the advice answers to <M>{"\\theta"}</M>. Then in every step</Prose>
<Equation>{"D \\leftarrow (1 - \\alpha H)\\,D + \\alpha\\,\\frac{\\partial\\,\\overline{v_\\theta}}{\\partial \\theta}"}</Equation>
<Prose><M>{"H"}</M> says how fast the total pull weakens when the advice moves by one minute. For squared error it is <M>{"1 + \\lambda"}</M>.</Prose>
<Prose>The same chain drives <strong>ML3</strong>, a well-known method of Bechtle and colleagues (2021). There the loss is a small network with two hidden layers of 40 units. It sees the prediction and the target and answers with one number. Its weights follow the slope of the task’s own loss through the updated model.</Prose>

<H2>{"4. What a free loss finds"}</H2>
<Prose>Now free the whole curve. We fix 13 surprises between −12 and +18 minutes, and learn the pull at each of them, with straight lines between. With the pull to the average that makes 14 numbers. The loss starts as squared error with an extra, trains 300 past commuters for 60 steps, and is changed 250 times by the slope of the judged score.</Prose>
<Prose>Beside it we need fair rivals. All of them get the same past commuters and a tuned pull to the average, and dials that were found by trying a few hundred settings:</Prose>
<ul><li><strong>Extra:</strong> squared error, plus a constant pull <M>{"b"}</M> upwards.</li>
<li><strong>Caps:</strong> a trip may pull at most so hard, above, or above and below. In other words, a cap is a weight on a far trip.</li>
<li><strong>Judged score with a rounded corner:</strong> its pull climbs from −1 to +3 in a straight line over some minutes, in place of a jump. Or with its own lopsidedness in place of 3 : 1.</li>
<li><strong>Counted belief:</strong> no loss at all. Count from past trips how usual times, spreads and hold-ups are distributed, ask which of these fit a new commuter’s trips, and take the advice with the least expected cost. <a href={beliefs}>Bayesian Meta-Learning</a> teaches this way. It is <em>told</em> more than the others: that days are bell-shaped, that hold-ups are exponential, and which spreads and chances exist.</li></ul>
<Table caption="Cost per trip on new commuters. Learned from 300 past commuters who trained on five trips each; mean over 8 past sets. New commuters: 3,000 with 5 trips, 1,000 with 20, 600 with 100" headings={['Trained on', 'Learned numbers', '5 trips', '20 trips', '100 trips']} rows={main} />
<Prose>With five trips, the free loss beats squared error and the judged score by a wide margin. It also beats the extra alone and the rounded corner. So the corner of the judged score is a part of the trouble, but not all of it. The counted belief is better than every loss, and practically the best possible. Now look at the learned pulls.</Prose>
<PullsFigure />
<Prose>The thin lines wobble, but they agree on three things. At surprise 0 the pull is already upwards. Around 0 it changes quickly. And from about 2 minutes above the advice it hardly grows any more: a trip that took 40 minutes longer counts like one that took 5 minutes longer. In words: <strong>aim later, and let no single trip pull too hard</strong>. The extra is about 1.8 minutes; the caps lie near 1.3 minutes above and 3.8 below.</Prose>
<Prose>As a formula, that sentence is squared error with an extra and two caps. In the table it scores {fixed(data.mean[300]['5 trips']['extra + two caps'], 3)}, the free loss {fixed(data.mean[300]['5 trips']['free loss'], 3)}. The difference is {pm(data.against[300]['5 trips']['extra + two caps'])} over the 8 past sets (<a href={intervals}>95% interval</a>). The interval holds 0, so the difference is not settled. You can read the bent line in a second way: it is a judged score whose corner is rounded over about 5 minutes, and which is less lopsided than 3 : 1.</Prose>
<Prose><strong>An honest word on the order of things.</strong> We wrote the sentence down after looking at learned losses. Then we fixed all forms, and tested them on past commuters and an exam that nobody had looked at. So the free loss did not win, but it was the instrument that found the dials. That is the way of working to take home: <strong>learn the loss freely, draw it, say in one sentence what it does, then tune that sentence.</strong></Prose>
<Prose>Can you find a good loss yourself? Start from squared error, and first look for the best extra. Then lower the caps.</Prose>
<ShapeLab />
<Prose>The lab uses the first 600 commuters of the exam and one fixed pull to the average. So its numbers differ a little from the table. Two equal caps without an extra do little. But try a low cap below with a higher one above: trips above then pull harder than trips below, and that is an extra in disguise.</Prose>
<Prose><strong>Could a computer have written the sentence?</strong> We also let a small search write formulas for the pull. It builds them from the surprise, a few constants, plus, minus, times, minimum and maximum, keeps the best and mixes them. In 7 of 8 searches, each with about 600 candidates, it found an extra <em>and</em> a cap above. A typical result is min(u, 4) + 2. The eighth found only the extra.</Prose>
<FormulaFigure />
<Prose>This supports the sentence, but it does not prove it independently: we had put the minimum into the box of parts. How published searches work, and what they cost, stands in section 7.</Prose>

<H2>{"5. Where a big gain comes from"}</H2>
<Prose>Reports about learned losses often look much better than our table. Let us build such a report. We allow only five training steps, start at the average trip, drop the pull to the average, and give both sides the same step size, .1. That sounds fair. The plain loss costs {fixed(mean(data.stairs.plain[5]), 2)}, the free loss {fixed(mean(data.stairs['free loss at step .1'][5]), 2)}: a gain of {fixed(mean(data.stairs.plain[5]) - mean(data.stairs['free loss at step .1'][5]), 1)} points. What is it made of?</Prose>
<StairsFigure />
<Prose>The largest stair has nothing to do with what a loss <em>means</em>. For squared error, five steps with step size <M>{"\\alpha"}</M> cover the share <M>{"1-(1-\\alpha)^5"}</M> of the way to rest. That is 41% at step .1, and about 90% at the step of .35 to .41 that it picks for itself. We call this stair <strong>distance walked</strong>, because more steps do the same: with step .1, the plain loss reaches {fixed(mean(data.stairs.plain[20]), 2)} after 20 steps. A learned loss can simply pull harder, and so walk further with the same step.</Prose>
<Prose>The order of counting matters. Distance first: it earns {fixed(mean(data.stairs.plain[5]) - mean(data.stairs.step[5]), 2)}, the extra {fixed(mean(data.stairs.step[5]) - mean(data.stairs['step extra'][5]), 2)}, the caps {fixed(mean(data.stairs['step extra'][5]) - mean(data.stairs['step extra caps'][5]), 2)}. Extra first: it earns {fixed(mean(data.stairs.plain[5]) - mean(data.stairs.extra[5]), 2)}, then distance {fixed(mean(data.stairs.extra[5]) - mean(data.stairs['step extra'][5]), 2)}, and the caps {fixed(mean(data.stairs['step extra'][5]) - mean(data.stairs['step extra caps'][5]), 2)}. Distance is the largest part either way, in all 8 past sets.</Prose>
<Prose><strong>And if we train longer than the loss was made for?</strong> All rows were tuned for five steps.</Prose>
<Table caption="Tuned for five steps, then used for longer: cost per trip" headings={['Trained on', 'After 5 steps', 'After 20 steps', 'After 1,000 steps']} rows={longer} />
<Prose>Losses with a good place of rest hardly suffer. Two rows go wrong, and both had hidden something. With the small common step, the extra grew to 6 or 7 minutes to make up for the missing distance. Walk on, and it overshoots. In the last row, the shift was learned into the <em>start</em> in place of the loss. After five steps it cannot be told apart from an extra with its own step ({fixed(mean(data.stairs['shifted start, own step'][5]), 3)} against {fixed(mean(data.stairs['step extra'][5]), 3)}, not settled); later the walk forgets its start. So ask of any learned loss what it is making up for.</Prose>
<Prose>The published evidence fits this in part:</Prose>
<ul><li>In the regression and image-pair tests of ML3, the learned and the plain loss both use the fixed step .001. No search of the step for the plain loss is reported there.</li>
<li>Raymond and colleagues (2023) checked this point for their own learned losses. At a badly chosen small step the lead over cross-entropy was, in their words, artificially large. With heavily tuned rivals, gains became hard to get. <em>But</em> with a well-chosen step a lead remained in their test on small images, and they conclude that it is not primarily a matter of step size.</li></ul>
<Prose>So “it is all step size” would be wrong as well. Give the plain loss its own step, and look at what is left.</Prose>
<FlowCheck prompt="A learned loss at step .01 beats squared error at step .01 after ten steps. After 5,000 steps both are equal. What did the learned loss most likely provide?">Distance. If its place of rest were better, it would stay ahead after 5,000 steps. (With networks, stopping early can itself matter, so there the check is weaker.)</FlowCheck>

<H2>{"6. A penalty learned from past tasks"}</H2>
<Prose>A penalty can be learned in the same way. Take a second service, for commuters without a crossing. Their time depends on seven effects: a usual time, rain, a school day, a heavy bag, darkness, market day, weekend. That makes seven weights, and only eight trips to find them. This job is judged by squared error, so that we know the best penalty exactly.</Prose>
<Prose>A usual ridge penalty (<a href={penalties}>Regularization</a>) holds all weights back with one strength. But the past shows that a heavy bag costs nearly everybody the same minute, while rain costs some people nothing and others ten. So each weight gets its own strength <M>{"\\lambda_j"}</M>, and its own centre <M>{"\\mu_j"}</M>:</Prose>
<Equation>{"\\sum_k (y_k - x_k^\\top w)^2 + \\sum_j \\lambda_j (w_j - \\mu_j)^2"}</Equation>
<Prose>The outer loop fits the weights on eight trips of a past commuter, judges them on that commuter’s other trips, and changes strengths and centres. The fitted weights are a place of rest, too; <a href={implicit}>Implicit MAML & iMAML</a> shows how to get a slope from such a place.</Prose>
<StrengthsFigure />
<Prose>The learned strengths are large where people hardly differ, and small where they differ a lot. For squared error and independent effects this is no surprise. The best strength is known:</Prose>
<Equation>{"\\lambda_j = \\frac{\\text{variance of the day noise}}{\\text{variance of effect } j \\text{ between commuters}}"}</Equation>
<Prose>With day noise 3 this gives 9 / 9 = 1 for rain, and 9 / 0.04 = 225 for the bag. So the question must be asked: why learn the strengths through training, if we can <em>count</em> the spreads of past effects?</Prose>
<Table caption="Typical miss in minutes on 4,000 new commuters, mean over 8 past sets (worst set in brackets). Best possible: 1.74; past average alone: 5.72; own trips alone: 6.09" headings={['Penalty', '10 past commuters with 28 trips each', '30 past, 28 trips each', '10 past, 12 trips each', '30 past, 12 trips each']} rows={pen} />
<Prose>Seven strengths help a lot. That they were <em>learned</em> does not. With long records, counting and learning are not settled apart; with short ones counting is better, but only if done with care. The obvious way fits every past commuter alone, and takes the spread of the results. With 12 trips for seven weights that is shaky, and in one of eight sets it went badly wrong ({fixed(Math.max(...data.penalties.miss['12 trips, 10 past']['seven counted, one by one']), 2)}). The better way looks for the averages, spreads and noise that make <em>all</em> past trips together most likely. It fits nobody alone. Averages and spreads counted like this are again a belief about new commuters, as in <a href={beliefs}>Bayesian Meta-Learning</a>. What can be promised for a new task, when such a belief comes from few past tasks, is the question of <a href={promises}>PAC-Bayes Bounds for Meta-Learning</a>.</Prose>
<PenaltyLab />
<Prose>Look at the bag and at school days: with one strength, chance moves them by minutes. With seven they stay near what everybody has. The lab uses the strengths from one of the eight past sets, with 12 trips from each past commuter, so its averages differ a little from the table. “Seven counted from all” is the last row of the table. A single commuter can still be unlucky, whichever penalty you choose.</Prose>
<Prose>When, then, is learning worth it? When the best strengths can <em>not</em> be counted: with networks, with other scores, with weights that depend on each other. <strong>MetaReg</strong> (Balaji and colleagues, 2018) learned one strength for each weight of the last layer, so that steps on photographs also help on sketches or paintings. For art paintings, a ResNet-18 rose from 79.9% to 83.7% correct. A plain L1 penalty with strength 1 stayed at 79.7%. A search for one <em>common</em> strength is not reported, and it is the rival we would ask for first.</Prose>

<H2>{"7. Deeper: searching for formulas"}</H2>
<Prose>This branch can be skipped. A loss need not be a curve with numbers. It can be a <em>formula</em>, and then the search changes its structure. Formulas are kept as trees:</Prose>
<TreeFigure />
<Prose>Start with a crowd of random trees. Train with each one briefly, and score it. Keep the best, and make new trees by swapping branches between two of them or by growing a new branch. After some rounds, tune the constants in the winner. No slope is needed, and at the end you can read the result. (<a href={strategies}>Evolution Strategies</a> treats searches that change numbers only.)</Prose>
<Prose>Gonzalez and Miikkulainen (2020) did this for image classifiers. Their parts were the true label <M>{"x"}</M>, the prediction <M>{"y"}</M>, 1 and −1, the logarithm, square and root, and the four operations. One search on handwritten digits, with trainings of 2,000 steps, found a loss that they called <strong>Baikal</strong>:</Prose>
<Equation>{"-\\frac{1}{n}\\sum_i \\Bigl[\\log y_i - \\frac{x_i}{y_i}\\Bigr]"}</Equation>
<Prose>On ten full trainings it reached 99.33% correct, cross-entropy 98.99%, and Baikal with tuned constants 99.47%. All used the step .01; no search for cross-entropy is reported. What does the formula say? For two classes, it is lowest near a prediction of .71 and not at 1. It holds back confidence. Later work found two links to <em>label smoothing</em>, which trains towards 90% and 10%, say, in place of 100% and 0%. Gonzalez and colleagues showed that every amount of label smoothing can be written in their family of losses. And Raymond and colleagues found that some of their learned losses behave very much like it. A known trick with one dial again: it belongs among the rivals.</Prose>
<Prose><strong>The bill.</strong> The search behind Baikal needed 11,120 partial trainings on the digits. A later method, TaylorGLO, keeps the form fixed and searches only its few numbers. It needed 448 for a better result (99.51%). A loss can also be adjusted <em>during</em> one single training. Then nothing is prepared, but each training gets dearer: for one network on small images, Raymond and colleagues report 5.56 hours for their method <strong>AdaLFL</strong>, against 1.50 for the plain loss and 1.85 for a loss learned beforehand with ML3. Baik and colleagues (2021) let the loss adapt to each few-shot task as well.</Prose>
<Prose>Our own bill, for comparison: one free loss took 250 rounds with 300 commuters, or 75,000 short trainings with slopes. The dials took 432 tries for each form, about 130,000 trainings without slopes, because we searched three times. That was needed: a single search sometimes missed the caps.</Prose>

<H2>{"8. Longer, elsewhere, and when to do it"}</H2>
<Prose>Does a learned loss still work when something changes? First, more trips of one’s own. The pull to the average is made weaker in proportion, for every row alike.</Prose>
<TripsFigure />
<Prose>At 20 trips the judged score is ahead of the sentence (by .017 ± .013) and of the forms with an extra or one cap; against the free loss, the rounded corner and its own lopsided form it is not settled. Even the 75% point of one’s own trips, with no past at all, is ahead of the sentence. At 100 trips the judged score is ahead of every learned loss except the judged score with its own lopsidedness (not settled, .03 ± .05), by {fixed(-data.against[300]['100 trips'].judged[0], 2)} against the free loss. The extra is right on average over all commuters, but wrong for each one. With few trips that is a small error; with many it is the error that stays. By then the 75% point of one’s own trips needs no past at all. Only the counted belief, told how trips arise, remains slightly better.</Prose>
<Prose>Second, <strong>few past commuters</strong>. With 30 in place of 300, and 16 past sets:</Prose>
<Table caption="Learned from 30 past commuters: cost per trip, five trips of one’s own" headings={['Trained on', 'Mean over 16 past sets', 'Best and worst set', 'For comparison: 300 past']} rows={few} />
<Prose>Here the sentence beats the free loss: by {fixed(-data.against[30]['5 trips']['extra + two caps'][0], 2)} ± {fixed(data.against[30]['5 trips']['extra + two caps'][1], 2)}, and in 15 of 16 sets. A part of this comes from one set in which the free loss went far astray; without it the lead is .09 ± .06. Stopping the free loss early prevents such accidents, but the sentence stays ahead ({fixed(mean(data.sets[30]['5 trips']['free, stopped early']) - mean(data.sets[30]['5 trips']['extra + two caps']), 2)} ± .05). Against the judged score with one dial, the free loss is not settled (.03 ± .14 in its favour); stopped early, it is ahead of it (.08 ± .05). The counted belief hardly notices the small past.</Prose>
<Prose>Third, <strong>other routes and another model</strong>. The losses are taken over unchanged.</Prose>
<Table caption="Losses learned on the old routes, used elsewhere: cost per trip" headings={['New situation', 'Squared error', 'Judged score', 'Extra, two caps', 'Free loss', 'Old counted belief', 'Best possible there']} rows={carried} />
<Prose>The lead over squared error stays everywhere. The lead over the judged score shrinks where there are no hold-ups, because then nothing needs a cap. The last row adds a second adapted number for rainy days and uses ten trips. The shape of the loss knows nothing about the number of weights, and still works. In published tests this goes both ways: ML3 used one learned loss for control networks of other depths with success. But Raymond and colleagues carried losses from a data set with 10 kinds of images to one with 100, and on two of the networks they tried, AlexNet and VGG-16, every learned loss was worse than cross-entropy.</Prose>
<Prose>Back to the advice service. <strong>Can past commuters teach it what to train on? Yes, and the lesson fits in one sentence.</strong> With five trips it should tell each trip to pull a little upwards, and none too hard. If it trusts its picture of how hold-ups arise, it should count that picture and calculate; this was best in every test above in which we ran it, settled everywhere but against the lopsided judged score at 100 trips. And when a user has logged a hundred trips, it can forget the past, and train on what it is judged by.</Prose>
<Table caption="What to do, and what we saw" headings={['Your situation', 'Do', 'What we saw', 'What stays open']} rows={[
  ['few examples, many past tasks, you know how the data arise', 'count a belief and calculate', 'practically the best possible, also with 30 past commuters', 'it was told the true form; a wrong form was tried only in the changed routes'],
  ['few examples, many past tasks, you do not know', 'learn a free loss, draw it, say it, tune the sentence', `with 300 past commuters not settled (${pm(data.against[300]['5 trips']['extra + two caps'])}), with 30 the sentence ahead`, 'one adapted number; networks'],
  ['few examples, few past tasks', 'one to four dials on a plain loss', 'free loss against the judged score not settled; stopped early, ahead of it', 'other families'],
  ['many examples of your own', 'train on the judged score', 'ahead of every learned loss at 100 trips but its own lopsided form (not settled)', 'scores without a slope'],
  ['a penalty for each weight', 'count spreads from all past tasks together', 'against learned not settled with long records, better with short ones', 'networks, dependent effects'],
  ['you read a report', 'ask for the plain loss with its own step, and for longer training', 'distance walked was the largest part of a gain of 1.9 points', 'elsewhere a rest remained after tuning']]} />
<Prose>Two neighbours learn something else from past tasks. <a href={weights}>Meta-Learned Data Augmentation & Curriculum</a> changes the examples and their order. And <a href={logbook}>AutoML as Meta-Learning</a> uses a record of past tuning to choose settings.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds all losses, the search for dials and the free loss with its slopes; the second runs the main table. One free loss takes a few seconds on one processor thread. All scores lie beside the programs, so <code>summarise.py</code> prints the tables at once. The <a href={files + 'README.md'}>README</a> lists everything, and <a href={files + 'data-provenance.md'}>this page</a> says where each number comes from.</Prose>
<Program file="losses.py" />
<Program file="main_run.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper, task 6 a computer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. One step — warm-up"}</H3>
<Prose>An advice starts at 30. Three trips took 28, 29 and 37 minutes. Use the loss of section 3 with <M>{"p = q = 1"}</M> and step .3. A later trip takes 33. Give the new advice, the cost, and the slopes in <M>{"p"}</M> and <M>{"q"}</M>.</Prose>
<details><summary>Hint</summary><Prose>First the two mean pulls, above and below, each divided by three trips.</Prose></details>
<details><summary>Solution</summary><Prose>Above: 7 / 3. Below: (2 + 1) / 3 = 1. New advice 30 + .3 · (7/3 − 1) = 30.4. Cost 3 · 2.6 = 7.8. Slope in p: −3 · .3 · 7/3 = −2.1. In q: +3 · .3 · 1 = +.9.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The same walk"}</H3>
<Prose>A learned loss turns out to be exactly four times squared error. It was used with step .05. Which step gives plain squared error the same walk? What does a comparison of the two at step .05 show?</Prose>
<details><summary>Hint</summary><Prose>What stands in front of the mean pull in the step?</Prose></details>
<details><summary>Solution</summary><Prose>Step .2. The comparison shows only that the plain loss had a badly chosen step. This holds for plain steps. An optimiser that divides by the size of the slope, such as Adam, takes the factor out again.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Read a pull"}</H3>
<Prose>A learned pull is min(u, 4) + 1. A commuter’s trips took 30, 31 and 45 minutes; there is no pull to the average. Where does the advice come to rest? Compare with the average.</Prose>
<details><summary>Hint</summary><Prose>Guess which trip is capped. Set the sum of the pulls to zero, and check the guess.</Prose></details>
<details><summary>Solution</summary><Prose>Guess that 45 is capped: (30 − φ) + (31 − φ) + 4 + 3 · 1 = 0, so φ = 34. Check: 45 − 34 = 11 is above 4. The average is 35.33. Without the extra, the capped rule would rest at 32.5.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two strengths"}</H3>
<Prose>Readings have noise of size 4. One effect differs between past tasks with spread 2, another with spread .5. Give the best strengths of their penalties. Which effect may a few new examples change?</Prose>
<details><summary>Hint</summary><Prose>Variances, not spreads.</Prose></details>
<details><summary>Solution</summary><Prose>16 / 4 = 4 and 16 / .25 = 64. The first. The second stays close to its average unless there is a lot of evidence.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A report to check"}</H3>
<Prose>“Our learned loss needs a third of the steps of cross-entropy, both with step .001. The search took 9,000 trainings.” Name four things that you would ask for.</Prose>
<details><summary>Hint</summary><Prose>One for the step, one for the length, one for a known loss, one for the bill.</Prose></details>
<details><summary>Solution</summary><Prose>Cross-entropy with its own best step: a third of the steps may just mean a pull three times as hard. The scores at full length. A known loss with one tuned dial, such as label smoothing. And who pays: 9,000 trainings must be saved later, on tasks for which the loss was tested. You could also ask for another data set, and for several repeats.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Let far trips fade"}</H3>
<Prose>With a cap, a trip far above the advice still pulls with full strength. Perhaps it should pull <em>less</em>, the further away it is. Add a dial to the pull with two caps: above the cap, divide the capped pull by <M>{"1 + (u - \\text{cap})/f"}</M>. Tune <M>{"f"}</M> with 300 past commuters. Does it help?</Prose>
<details><summary>Hint</summary><Prose>Now the pull can fall, so there may be several places of rest. Walk there with steps from the average trip. Start with a large <M>{"f"}</M>, at which the dial does almost nothing.</Prose></details>
<details><summary>Solution</summary><Prose>In our three past sets there is no clear gain: {[0, 1, 2].map(i => { const r = Object.values(data.practice)[i]; return `${i ? ', ' : ''}${fixed(r['two caps'], 3)} against ${fixed(r['with fade'], 3)}`; })} with the new dial. That is a hair better in two sets and worse in one. The learned <M>{"f"}</M> stayed large, between {fixed(Math.min(...Object.values(data.practice).map(r => r['fade distance'])), 0)} and {fixed(Math.max(...Object.values(data.practice).map(r => r['fade distance'])), 0)} minutes: hardly any fading. The program is <code>practice_dials.py</code>.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Another price — open"}</H3>
<Prose>The service changes its score: now a late minute costs one point, like an early minute. Which of the dials of section 4 do you expect to change, and in which direction? Which one stays useful? Write down your guess before you run it.</Prose>
<details><summary>Hint</summary><Prose>At this price the best advice is the middle of a commuter’s trips. On which side of the middle do hold-ups put the average?</Prose></details>
<details><summary>Solution</summary><Prose>Several answers are good if they give reasons. Ours: the extra shrinks, and for squared error alone it even turns negative, since hold-ups pull the average above the middle. In three past sets it became −.4. But that helped little: the cost went from about 3.41 to 3.37. A cap above, which removes just those far pulls, brought 3.13. Training on the judged score itself, now the absolute error, gave 3.20. So the cap is the dial that stays.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Bechtle and colleagues (2021), <a href="https://arxiv.org/abs/1906.05374">Meta-Learning via Learned Loss</a>. Section III has the chain of our section 3 in general form.</li>
<li>Barron (2019), <a href="https://arxiv.org/abs/1701.03077">A General and Adaptive Robust Loss Function</a>. One dial leads from squared error to losses whose pull fades; a good rival for any learned loss.</li>
<li>Raymond and colleagues (2023), <a href="https://arxiv.org/abs/2209.08907">Learning Symbolic Model-Agnostic Loss Functions via Meta-Learning</a>. Its section 5.5 separates the loss from the step size.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026.</Prose>
<ul><li>Bechtle, Molchanov, Chebotar, Grefenstette, Righetti, Sukhatme and Meier (2021), <a href="https://arxiv.org/abs/1906.05374v4">Meta-Learning via Learned Loss</a>, sections III-A, IV-A1 and IV-A3.</li>
<li>Balaji, Sankaranarayanan and Chellappa (2018), <a href="https://proceedings.neurips.cc/paper/2018/hash/647bba344396e7c8170902bcf2e15551-Abstract.html">MetaReg: Towards Domain Generalization using Meta-Regularization</a>, sections 3.2 and 3.3, table 4.</li>
<li>Gonzalez and Miikkulainen (2020), <a href="https://arxiv.org/abs/1905.11528">Improved Training Speed, Accuracy, and Data Utilization Through Loss Function Optimization</a>, sections III, IV-B, IV-C and V-A. The square brackets in the formula are ours.</li>
<li>Gonzalez and Miikkulainen (2021), <a href="https://arxiv.org/abs/2002.00059">Optimizing Loss Functions Through Multivariate Taylor Polynomial Parameterization</a>, section 6.2.</li>
<li>Gonzalez, Qiu and Miikkulainen, <a href="https://arxiv.org/abs/2010.00788v5">Effective Regularization Through Evolutionary Loss-Function Metalearning</a>, theorem 3.</li>
<li>Raymond, Chen, Xue and Zhang (2023), <a href="https://arxiv.org/abs/2209.08907v3">Learning Symbolic Model-Agnostic Loss Functions via Meta-Learning</a>, sections 5.1 and 5.5, table 4, appendix A.5.</li>
<li>Raymond, Chen, Xue and Zhang, <a href="https://arxiv.org/abs/2301.13247v3">Meta-Learning Adaptive Loss Functions</a>, section 5.2 and table 2.</li>
<li>Baik, Choi, Kim, Cho, Min and Lee (2021), <a href="https://arxiv.org/abs/2110.03909">Meta-Learning with Task-Adaptive Loss Function for Few-Shot Learning</a>, abstract only.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write a loss as a pull with numbers of its own, and follow the judged score back through a step to those numbers. You can draw a learned loss, find its place of rest and say it in a sentence. You can take a large gain apart into distance walked, a shift and a shape. And you know why the best strength of a penalty is noise over spread.</Prose>
<Prose>In one line: past tasks can teach what to train on, but in our world a sentence with four dials could not be told apart from the free loss (not settled), a belief counted from the past did better, and with a hundred examples the judged score itself did better than every learned loss but its own lopsided form.</Prose>
<Prose>Lessons that continue from here: <a href={beliefs}>Bayesian Meta-Learning (BMAML, VERSA)</a> for beliefs counted from tasks, <a href={weights}>Meta-Learned Data Augmentation & Curriculum</a> for learned weights on examples, and <a href={optimizers}>Learned Optimizers & Learning to Optimize</a> for learning how to walk.</Prose>
</section>
</div> };
