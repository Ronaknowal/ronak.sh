import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BeigeFigure, FewFigure, HeldFigure, MarksFigure, PlansFigure } from '../../components/lesson-labs/transfer-meta-reading-flow/TransferMetaFigures.jsx';
import { BlendLab, PatchLab } from '../../components/lesson-labs/transfer-meta-reading-flow/TransferMetaLabs.jsx';
import { Table, fixed, signed } from '../../components/lesson-labs/transfer-meta-reading-flow/TransferMetaShared.jsx';
import { CELLS, DIFFS, GLOSS, ONEPULL, WORLDS } from '../transfer-meta-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/transfer-meta/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Note = ({ children }) => <p className="tmeta-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const mechanics = topic('transfer-learning-fine-tuning-strategies'), formulation = topic('meta-learning-problem-formulation'), nway = topic('few-shot-learning-n-way-k-shot-setup'), episodic = topic('episodic-training'), maml = topic('maml-model-agnostic-meta-learning'), reptile = topic('reptile'), bayes = topic('bayesian-inference-conjugate-priors'), ridge = topic('regularization-l1-l2-elastic-net-dropout'), intervals = topic('hypothesis-testing-confidence-intervals'), overfit = topic('meta-overfitting-when-meta-learning-helps'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines'), benchmarks = topic('meta-learning-benchmarks');

/* Every measured number comes from the saved runs. */
const ONE = 'one answer', SHARED = 'shared plus correction', PRACTISE = 'practise', READY = 'products', ALONE = 'marks alone', SAME = 'same ten', THREE = 'practise, three marks', FIRST = 'corrections, one decay', ALL = 'shared plus correction, all steps';
const at = (cell, arm, K, habit = 'habit', digits = 2) => fixed(CELLS[cell][arm][habit][K], digits);
const gap = (key, digits = 2) => { const [m, lo, hi] = DIFFS[key]; return `${signed(m, digits)}, interval ${signed(lo, digits)} to ${signed(hi, digits)}`; };
const NAMES = { [ONE]: 'one answer for all', [SHARED]: 'shared layer plus correction', [PRACTISE]: 'practising', [READY]: 'ready products', [ALONE]: 'ready products, no past', [SAME]: 'practising, scored on the same marks', untrained: 'untrained eye' };
const row = (cell, arm, habit, Ks, digits, name = NAMES[arm]) => [name, ...Ks.map(K => at(cell, arm, K, habit, digits))];
const after = Ks => Ks.map(K => `Error after ${K} ${K === '1' ? 'mark' : 'marks'}`);
const list = values => values.map(v => fixed(v, 2)).join(', ');
const from = values => `${fixed(Math.min(...values), 2)} to ${fixed(Math.max(...values), 2)}`;

export const sections = [['1-a-colour-nobody-asked-for', '1. A colour nobody asked for'], ['2-two-plans-one-table', '2. Two plans, one table'], ['3-by-hand-the-average-and-the-first-mark', '3. By hand: the average and the first mark'], ['4-two-hundred-past-clients', '4. Two hundred past clients'], ['5-what-practising-adds', '5. What practising adds'], ['6-twenty-past-clients', '6. Twenty past clients'], ['7-every-classifier-does-it-already', '7. Every classifier does it already'], ['8-a-stranger-the-bill-and-the-choice', '8. A stranger, the bill and the choice'], ['9-practice', '9. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Transfer Learning vs. Meta-Learning', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="tmeta-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Reusing a trained network and adapting it, as in Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; past and new tasks, as in Meta-Learning Problem Formulation; few examples at hand and how such exams are scored, as in Few-Shot Learning & N-Way K-Shot Setup.">Decide between two ways of using past data for a new task with few examples: train a good model and adapt it, or train the adapting itself.</LessonIntro>

<Prose>You paint houses and mix every colour yourself from eight tubs of pigment. Two hundred past clients each marked 20 test patches, from “love it” to “never”. Tomorrow a new client comes and will mark five. Then you must say how they would like any other mix. Your past clients did not agree: what one loved, another hated. Should you learn one good forecast from everything you have and adjust it tomorrow? Or should you spend tonight practising the visit itself: take an old client, look at a few marks, forecast the others?</Prose>

<H2>{"1. A colour nobody asked for"}</H2>
<Prose>Start with one quality of a colour, its warmth. (The clients are made up.) One past client’s liking rises by 1 for each step of warmth. Another’s falls by 1. What single line forecasts both best?</Prose>
<BeigeFigure />
<Prose>A flat one. It says “no liking either way” for every colour. It is the best single answer, and it suits neither client. When the two likes are 1.1 and 0.9, the same recipe gives a line that suits both almost perfectly.</Prose>
<BlendLab />
<Prose>So a model can be fitted correctly to all past data and still be worthless tomorrow. This is one of the things that decide our question. Here is the answer in short; the rest of the page earns it:</Prose>
<ul>
<li><strong>Do past tasks agree?</strong> Then one model is enough, and practising adds next to nothing. If they contradict one another, one model fails. But giving each past client a small correction of their own repairs most of that. It is still transfer learning.</li>
<li><strong>How many past tasks are there?</strong> With 200 contradicting clients, practising is ahead by a little. With 20, neither plan was reliably ahead, and the settings of the plans mattered far more than the choice between them.</li>
<li><strong>Do you need training at all?</strong> A ready description of the colour with a simple rule is a serious rival. It lost to both good plans wherever all of them used the same good rule for tomorrow. With the good rule on its side it won against both when they had a cruder one and few marks, and for a client from outside who gave 100 marks.</li>
</ul>

<H2>{"2. Two plans, one table"}</H2>
<Prose>Both plans use the same network. Its first part turns the eight amounts of pigment into 32 numbers, such as “how warm”. We call it the <strong>eye</strong>, <M>{"f_\\theta(x)"}</M>. Its last layer <M>{"w"}</M> holds the client’s <strong>likes</strong>: how much each of those numbers counts, for or against. The forecast is their product, summed: <M>{"w\\cdot f_\\theta(x)"}</M>. A constant is included. How to freeze, replace and tune such parts is the subject of <a href={mechanics}>Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify</a>.</Prose>
<Prose>What differs is what the training is asked to do well.</Prose>
<PlansFigure />
<ul>
<li><strong>Transfer</strong>: the past trains a model; nobody adapts anything <em>during</em> that training. It has two forms. <em>One answer for all</em> uses one layer <M>{"w"}</M> for every client. <em>Shared layer plus correction</em> gives client <M>{"i"}</M> the layer <M>{"w+c_i"}</M>, and holds the corrections <M>{"c_i"}</M> small.</li>
<li><strong>Practising</strong>, or meta-learning: the adapting runs <em>inside</em> the training. Ten marks of a past client give a layer. The other ten judge it.</li>
</ul>
<Table caption="The two plans, as one decision" headings={['Question', 'Transfer', 'Practising']} rows={[
['What is made small?', 'the error on the past clients’ marks, with the stored layers', 'the error on marks that the adapted layer has not seen'],
['What is stored?', 'the eye and the shared layer; the corrections show how much clients differ', 'the eye, a usual layer, and how strongly to hold on to it'],
['What happens tomorrow?', 'the client’s marks move the shared layer', 'the same'],
['What must be fixed tonight?', 'how small to hold the corrections', 'how many marks to practise with, here ten']]} />
<Prose>In code the difference is a few lines. Here <code>usual</code> is the stored layer. The function <code>practise</code> pulls the new layer towards it, as <a href={ridge}>ridge regression</a> pulls weights towards 0. Practising with a last layer solved in one stroke is not our idea: R2-D2 (Bertinetto and colleagues, 2019) does it with ridge regression, MetaOptNet (Lee and colleagues, 2019) with several linear classifiers.</Prose>
<Program file="plans.py" />
<Output file="plans.py: output">{`one answer              1.803904   training program 1.803904
shared plus correction  1.383626   training program 1.383626
practise                1.852547   training program 1.852547`}</Output>
<Note>The values belong to an untrained eye and mean nothing by themselves. They show that these lines and the program that did the training compute the same thing.</Note>
<Prose>Look at the third row of the table: tomorrow is the same in both plans. How should a few marks move the stored layer?</Prose>

<H2>{"3. By hand: the average and the first mark"}</H2>
<Prose>Stay with warmth alone. Both past clients judged three patches of warmth −1, 0.5 and 2. With likes 1 and −1 the best single like is 0, and it leaves everything unexplained. With 1.1 and 0.9 it is 1 and leaves 1%.</Prose>
<Prose>Now a new client marks one patch of warmth 2 with 1.6. If you knew nothing else, you would say their like is 1.6/2 = 0.8. But a mark is not exact; let its slips have a typical size of 0.5. And you know the past clients. So take the <em>usual</em> like and correct it:</Prose>
<Equation>{"\\begin{aligned}\\text{new like}&=\\text{usual}+\\frac{x\\,(y-x\\cdot\\text{usual})}{x^2+\\text{pull}}\\\\[6pt]\\text{pull}&=\\frac{(\\text{size of slips})^2}{(\\text{spread of past likes})^2}\\end{aligned}"}</Equation>
<Prose>Here <M>{"x"}</M> is the warmth of the patch and <M>{"y"}</M> the mark. The bracket is what the mark says beyond the usual like. The pull holds the like near the usual one: strongly if past clients were alike, weakly if they differed.</Prose>
<ul>
<li>Past likes 1 and −1: usual 0, spread 1, pull 0.25/1 = 0.25. New like 0 + 2 · 1.6/(4 + 0.25) = <strong>0.753</strong>. The mark is trusted.</li>
<li>Past likes 1.1 and 0.9: usual 1, spread 0.1, pull 0.25/0.01 = 25. New like 1 + 2 · (1.6 − 2)/(4 + 25) = <strong>0.972</strong>. The mark hardly counts.</li>
</ul>
<Prose>If likes and slips follow normal distributions, this is the best possible use of the mark (<a href={bayes}>Bayesian Inference & Conjugate Priors</a>). The past gives two things: a usual like, and how far clients stray from it. Watch both at work, mark by mark.</Prose>
<PatchLab />
<Prose>Now let the past clients agree and set the new client’s like to −1.5. Even after eight marks the corrected line has the wrong direction. Past clients who agree make you quick with the usual client and slow with an unusual one.</Prose>
<FlowCheck prompt="Past clients contradict each other, and the new client has given no mark yet. What does the stored average tell you?">Nothing useful: the usual like is 0, so every colour gets the same forecast. What the past still gives is the spread, which tells you to trust the first mark.</FlowCheck>
<Program file="clients.py" />
<Output file="clients.py: output">{`past clients contradict: likes [1.0, -1.0]
   best single like 0.00, leaves 1.00
   one mark of 1.6 at warmth 2: pull 0.25, new like 0.753
past clients agree: likes [1.1, 0.9]
   best single like 1.00, leaves 0.01
   one mark of 1.6 at warmth 2: pull 25.00, new like 0.972`}</Output>
<Prose>So far the eye was given: warmth was known. In truth it must be learned from the marks, and here the average does more harm. If one layer must serve clients who cancel each other out, the best forecast is 0 whatever the eye sees. The training never <em>asks</em> the eye to see warmth. With a correction for each client it does: warmth now explains marks, up for one client and down for the other.</Prose>
<Prose>That is what the training asks for. What a real network then learns has to be measured.</Prose>

<H2>{"4. Two hundred past clients"}</H2>
<Prose>In our made-up world three hidden qualities decide: warmth, which counts only up to a point; the distance from a middle brightness; and two pigments that must go together. Each client has three likes, one for each quality. We compare two extremes. In the first, likes point in all directions, so on average they cancel out. In the second, all clients have the same likes.</Prose>
<Prose>Each past client gives 20 marks. All three plans train the same network from the same start, for 1,500 steps of 25 clients. Then 300 new clients come. The error is the share of their taste left unexplained: 0 is perfect, and <strong>1 is what you get by saying “no liking either way”</strong>.</Prose>
<Prose>Tomorrow’s rule must also be fair. So every plan gets the same good one, which we call the <strong>learned habit</strong>. Work out the last layers of the past clients on the finished eye. Store their average and their spread, in every direction. Then use the marks as in section 3. Beside the plans stands a rival without any training of an eye, the <strong>ready products</strong>: the eight amounts and all their products in pairs, 44 numbers and a constant, with the same learned habit.</Prose>
<MarksFigure />
<Table caption="200 past clients, learned habit: taste left unexplained, mean of five worlds" headings={['Plan and past clients', ...after(['1', '3', '5', '10', '30'])]} rows={[
...[ONE, SHARED, PRACTISE, READY].map(arm => row('0/200', arm, 'habit', ['1', '3', '5', '10', '30'], 2, `${NAMES[arm]}; clients contradict each other`)),
...[ONE, SHARED, PRACTISE, READY].map(arm => row('1/200', arm, 'habit', ['1', '3', '5', '10', '30'], 3, `${NAMES[arm]}; clients agree`))]} />
<Prose><strong>When clients contradict each other, one answer fails.</strong> After five marks it leaves {at('0/200', ONE, '5')}, no better than saying nothing. The shared layer with corrections leaves {at('0/200', SHARED, '5')}, practising {at('0/200', PRACTISE, '5')}. The corrections close 97% of the distance between one answer and practising. So the big step is not from transfer to meta-learning. It is from one answer to an answer for each client.</Prose>
<Prose>Practising keeps a small lead of {fixed(DIFFS['shared-practise'][0], 3)}. Is it more than luck? We take the difference within each of the five worlds and compute a <strong>95% t interval</strong>, a range made to hold the true mean difference in 95 of 100 repetitions (<a href={intervals}>how it is computed</a>). It runs from {fixed(DIFFS['shared-practise'][1], 3)} to {fixed(DIFFS['shared-practise'][2], 3)} and does not contain 0. We call such a lead <em>settled</em>.</Prose>
<Prose><strong>When clients agree, all three trained plans are alike</strong>: {at('1/200', ONE, '5', 'habit', 3)}, {at('1/200', SHARED, '5', 'habit', 3)} and {at('1/200', PRACTISE, '5', 'habit', 3)} after five marks. Practising is not worse, only not worth its trouble. The simplest plan, one answer, needs no marks at all.</Prose>
<Prose><strong>The ready products lose in both worlds</strong>, {at('0/200', READY, '5')} and {at('1/200', READY, '5', 'habit', 3)}. But they are far ahead of one answer when clients contradict each other. Bad transfer is worse than no learned eye.</Prose>
<H3>{"What did the eye learn?"}</H3>
<Prose>We test the guess of section 3. Take each finished eye and try to read the three directions of taste off its 32 numbers, with a straight formula. 1 means fully readable, 0 not at all. An untrained eye stands beside them, since even random numbers hold something.</Prose>
<HeldFigure />
<Prose>With contradicting clients, one answer ends below the untrained eye: training wiped out what chance had put there. The other two plans hold all three directions. So the marks of tomorrow find nothing to hold on to after one answer, and that fits its failure.</Prose>
<Prose>Do not stretch this to “it learns only what is asked”. With agreeing clients one answer is asked for a single direction, yet it often holds a second and sometimes a third. What survives without being asked for is luck, and differs from world to world.</Prose>

<H2>{"5. What practising adds"}</H2>
<Prose>Practising differs from transfer in two ways: it adapts during the training, and it is judged on marks the adapted layer has not seen. Which one makes its small lead? Keep the first and take away the second. This arm adapts to ten marks and is judged on <em>the same ten</em>.</Prose>
<Table caption="Contradicting clients, learned habit, mean of five worlds" headings={['Training', '200 past clients, error after 5 marks', '20 past clients, error after 5 marks']} rows={[[PRACTISE, 'judged on other marks'], [SAME, 'judged on the same marks'], [SHARED, 'no adapting: shared layer plus correction']].map(([arm, name]) => [name, at('0/200', arm, '5'), at('0/20', arm, '5')])} />
<Prose>The lead is gone, and more: judged on the same marks, practising falls behind the plain corrections. Its loss against real practising is settled for 200 clients ({gap('same-practise')}) and for 20 ({gap('few same-practise')}). So adapting during training is not the helpful part by itself. Being judged on <strong>marks the rule has not seen</strong> is. (Each arm had settings of its own. This arm also learned from only ten marks of a client at each step. In two earlier tuning worlds we let it adapt to all twenty and judged it on them. It trailed practising in the same way, 0.22 and 0.24 against 0.18 and 0.17.) What else can go wrong when a learner can do well without looking at the examples is the subject of <a href={overfit}>Meta-Overfitting & When Meta-Learning Helps</a>.</Prose>
<H3>{"One pull for everything"}</H3>
<Prose>So far everybody used the learned habit tomorrow. There is a simpler way, and <code>plans.py</code> shows it: keep the stored layer and hold on to it with <em>one</em> pull, the same in every direction. We call it the plan’s <strong>own rule</strong>. How do the same eyes do with it?</Prose>
<Table caption="200 past clients who contradict each other: the rule of tomorrow, mean of five worlds" headings={['Eye and tomorrow’s rule', ...after(['1', '3', '5', '10', '30'])]} rows={[
row('0/200', SHARED, 'own', ['1', '3', '5', '10', '30'], 2, 'shared layer plus correction, own rule'), row('0/200', PRACTISE, 'own', ['1', '3', '5', '10', '30'], 2, 'practised with ten marks, own rule'), row('0/200', THREE, 'own', ['1', '3', '5', '10', '30'], 2, 'practised with three marks, own rule'), row('0/200', READY, 'habit', ['1', '3', '5', '10', '30'], 2, 'ready products, learned habit'), row('0/200', PRACTISE, 'habit', ['1', '3', '5', '10', '30'], 2, 'practised with ten marks, learned habit')]} />
<Prose>The simple rival, still with its learned habit, now <strong>beats</strong> both plans when marks are few. After three marks it is {at('0/200', READY, '3')} against {at('0/200', SHARED, '3', 'own')} and {at('0/200', PRACTISE, '3', 'own')}. (After one mark it is ahead too, but its lead over practising is not settled.) After five marks it still beats transfer’s own rule, {at('0/200', READY, '5')} against {at('0/200', SHARED, '5', 'own')}.</Prose>
<Prose>An obvious guess is that ten marks were the wrong practice for a visit with three. So we practised with three. After three marks this leaves {at('0/200', THREE, '3', 'own')}: a little better, and still far behind the products. The number of marks is not the main cause.</Prose>
<Prose>The rule is. Look at the first and the last line for practising: the same eye, the same marks, only another rule, and {at('0/200', PRACTISE, '3', 'own')} becomes {at('0/200', PRACTISE, '3')}. What makes the difference? The learned habit has a pull for each direction, as strong as past clients were alike there. We took that away and kept its average: with one pull everywhere, {at('0/200', PRACTISE, '3')} goes up to {fixed(ONEPULL['3'], 2)}. The products need the habit as well: with one pull they leave {at('0/200', READY, '3', 'own')}. Three marks cannot settle 33 numbers. They can settle a few, if you know in which directions clients differ.</Prose>
<Prose>For use this means: fit the learned habit on the finished eye, whichever plan trained it. It needs only the past marks you already have.</Prose>

<H2>{"6. Twenty past clients"}</H2>
<Prose>Many people expect practising to need many past tasks: each client is only one exercise. So take away 180 of the 200 contradicting clients and see which plan suffers more.</Prose>
<FewFigure />
<Table caption="20 past clients who contradict each other, learned habit, mean of five worlds" headings={['Plan', ...after(['1', '3', '5', '10', '30', '100'])]} rows={[SHARED, PRACTISE, READY].map(arm => row('0/20', arm, 'habit', ['1', '3', '5', '10', '30', '100'], 2)).concat([row('0/20', ALONE, 'own', ['1', '3', '5', '10', '30', '100'], 2)])} />
<Prose>Both plans suffer, and <strong>neither is reliably ahead</strong>. After five marks the corrections leave {at('0/20', SHARED, '5')} and practising {at('0/20', PRACTISE, '5')}. In three of the five worlds the corrections lead, in two practising does. The difference, corrections minus practising, is {gap('few shared-practise 5')}: the interval contains 0. After ten marks practising is nominally ahead, and that is not settled either ({gap('few shared-practise 10')}).</Prose>
<Note>Error after five marks in worlds 920 to 924. Shared layer plus correction: {list(WORLDS['0/20'][SHARED])}. Practising: {list(WORLDS['0/20'][PRACTISE])}. The search stopped the training of the corrections after 1,000 steps. With all 1,500 they leave {at('0/20', ALL, '5')} after five marks and {at('0/20', ALL, '10')} after ten. There practising’s lead after ten marks just reaches settled ({gap('few all-practise 10', 3)}). Among so many comparisons such an interval is a hint, not a finding.</Note>
<Prose>The simple rival loses to both plans at every number of marks, also after 100: {at('0/20', ALONE, '100', 'own')} without the past against {at('0/20', SHARED, '100')} and {at('0/20', PRACTISE, '100')}. The learned habit helps the products less here than with 200 clients, since a spread in 45 directions is badly known from 20 clients.</Prose>
<H3>{"How this comparison went wrong, twice"}</H3>
<Prose>We did not get here at once. The first two versions of this section said something else.</Prose>
<Table caption="Error after five marks with 20 past clients, as our care for the rival grew" headings={['Version', 'Shared layer plus correction', 'Practising', 'Where measured']} rows={[
['1. one step size for the training, 0.01', '0.95 to 1.07', '0.31 to 0.57', 'three tuning worlds'],
['2. more step sizes and decays, for both plans alike', at('0/20', FIRST, '5'), at('0/20', PRACTISE, '5'), 'mean of the five worlds'],
['3. the corrections get a decay of their own', at('0/20', SHARED, '5'), at('0/20', PRACTISE, '5'), 'mean of the same five worlds']]} />
<Prose>In version 1 transfer looked useless. Its best step size lay at the edge of our list, so we made the list longer. In version 2 practising led in all five worlds, by {fixed(DIFFS['few one decay-practise 5'][3], 2)} to {fixed(DIFFS['few one decay-practise 5'][4], 2)}, and we were ready to publish that.</Prose>
<Prose>Then a reviewer found a fault, <strong>after we had seen those results</strong>. Decay pulls weights towards 0. We had used one value of it for two different things: the eye and the clients’ corrections. With few clients the eye needed a strong decay, and that strangled the corrections. Practising never had this problem, since it learns its pull by itself. We chose the corrections’ own decay on the tuning worlds again and scored the five worlds a second time. The lead was gone.</Prose>
<Prose>Two rules to keep. <strong>If a rival’s best setting lies at the edge of what you tried, you have not yet measured the rival. If one dial moves two things in the rival, split it.</strong> The plan that you expect to lose deserves your hardest look. The next section shows that whole papers have turned on this.</Prose>

<H2>{"7. Every classifier does it already"}</H2>
<Prose>A layer for each past client may sound like a special trick. For classes it is the ordinary thing. A classifier over 64 past classes stores one column of weights for each class. Classes do not have to share an answer, so they cannot cancel out. After training you drop the columns, keep the eye and fit new ones to the few examples. That is why plain transfer is so strong in few-shot classification.</Prose>
<Prose>For some years this rival was often missing or badly set. Four studies put it back. Each row has its own conditions; <strong>compare within a row, never across rows</strong>.</Prose>
<Table caption="What happened when the plain rival was treated well (accuracy in %)" headings={['Study', 'Plain rival', 'Methods that practise', 'Conditions']} rows={[
['Chen and colleagues, 2019', '65.6, a classifier with a new last layer', 'class averages (prototypical networks) 62.0, MAML 51.3', 'from miniImageNet to birds, 5 classes, 5 examples each; ResNet-18; the classifier trained 400 passes, the others 40,000 exams. Within miniImageNet with a four-layer network, the usual classifier reached 62.5, one that scores by angles 66.4, class averages 64.2'],
['Tian and colleagues, 2020', '62.0 with 1 example, 79.6 with 5: one classifier, eye frozen, logistic regression tomorrow', 'MetaOptNet 62.6 and 78.6', 'miniImageNet, 5 classes; ResNet-12; the classifier trained 100 passes; the rival’s numbers are quoted from its own paper'],
['Wang and colleagues, 2021', '77.7 after 3.7 hours on graphics cards: a last layer for each past task', 'MetaOptNet 78.6 after 85.6 hours', 'miniImageNet, 5 classes, 5 examples; ResNet-12. Over eight settings the plain rival was better in 4, level in 2, worse in 2'],
['Triantafillou and colleagues, 2020', 'mean rank 2.9 for fine-tuning', 'class averages 2.65, a mix of class averages and first-order MAML 1.85', 'ten data sets, trained on ImageNet only, numbers of classes and examples vary; network, picture size and step sizes tuned for each method. The practising methods could also start from a classifier trained the plain way, if that helped them. Rank 1 is best']]} />
<Prose>Read them together. The plain rival is close and sometimes ahead. In the one study here that timed both, it was much cheaper. It is not always best: in the last row a practised method has the better mean rank. But that method may have begun as a plain classifier, so the row speaks for doing both, one after the other. No row says “transfer beats meta-learning”, and none says the reverse.</Prose>
<Prose>A tempting rule is “the more varied the past tasks, the better for meta-learning”. Our painter seems to support it. Miranda and colleagues (2022) speak against it: in their made-up classification tasks, more variety favoured the plain classifier. Both can be true, since their classifier has a column for each class and our “one answer” has none. What hurt us was not variety. It was <em>contradiction under one shared answer</em>.</Prose>
<Prose><a href={episodic}>Episodic Training</a> makes this comparison on drawn signs, with small exams against a classifier. There the order depended on how well each side was tuned, on the number of training steps and on the kind of exam, and a method without a network was hard to beat.</Prose>
<FlowCheck prompt="A data set holds forecasting tasks for 300 shops. Somebody trains one network on all shops together and calls it “the transfer baseline”. What is missing?">A layer, or a correction, for each shop. If shops react to the weather in opposite ways, the single network averages them away. The stronger form of transfer costs almost nothing extra.</FlowCheck>

<H2>{"8. A stranger, the bill and the choice"}</H2>
<Prose>One day somebody comes who cares about something no past client ever judged. Say half of their taste is about gloss. We let such clients visit the eyes trained on 200 contradicting clients.</Prose>
<Table caption="A client from outside: half of the taste is new. Each plan’s own rule, mean of five worlds" headings={['Plan', 'Error after 10 marks', 'Error after 30 marks', 'Error after 100 marks']} rows={[SHARED, PRACTISE, SAME, READY, ALONE].map(arm => row('0/200', arm, 'far', ['10', '30', '100'], 2))} />
<Prose>Practising stops at about 0.5, the new half. More marks do not help, for its eye has <strong>lost</strong> most of the gloss. One can test that as in section 4. From an untrained eye {from(GLOSS.untrained)} of the gloss can be read. After practising it is {from(GLOSS.practise)}, after training with corrections {from(GLOSS[SHARED])}. No past mark spoke of gloss.</Prose>
<Prose>In the ready products {from(GLOSS[READY])} of it can be read, since nobody trained them. With 100 marks <strong>the simple rival wins clearly</strong> over both plans, {at('0/200', READY, '100', 'far')} against {at('0/200', PRACTISE, '100', 'far')} and {at('0/200', SHARED, '100', 'far')}. It does not even need the past.</Prose>
<Prose>Best of all is the arm judged on the same marks, the loser of section 5. It was never asked about gloss either, yet its eye <em>kept</em> it: {from(GLOSS[SAME])} can be read. So a last layer can learn something new, if the eye still shows it. Why this training keeps more, we did not test.</Prose>
<Prose>In this test only the last layer could adapt. With 100 marks one might also tune the eye itself; <a href={maml}>MAML</a> and <a href={reptile}>Reptile</a> learn a start for that. How to test on shifted tasks is the subject of <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a>.</Prose>
<H3>{"The bill"}</H3>
<Prose>Training costs once, adapting costs for every new task. Let the two plans cost <M>{"C_1<C_2"}</M> to train and <M>{"c_1>c_2"}</M> for each new task. If both are good enough, the dearer training pays off after</Prose>
<Equation>{"\\frac{C_2-C_1}{c_1-c_2}\\ \\text{new tasks}."}</Equation>
<Prose>With a solved last layer, as here, both plans do the same thing tomorrow. Then <M>{"c_1=c_2"}</M>, and practising never pays off by speed, only by accuracy. It can pay if the alternative is a long fine-tuning for each task.</Prose>
<H3>{"How to choose"}</H3>
<ol>
<li><strong>Score a ready description with a simple rule</strong> and the learned habit. Good enough? Stop here.</li>
<li><strong>Train one model on all past tasks. Then give each past task a small correction.</strong> Does that clearly help on held-out examples of the past tasks? If not, the tasks agree: keep the one model.</li>
<li><strong>If it helps, keep the corrections</strong>, and search their decay apart from the eye’s. For classes this is an ordinary classifier. Fit the learned habit on the finished eye.</li>
<li><strong>Count your past tasks.</strong> Few of them? Then settings decide more than the plan. Try both plans, with the same care for each.</li>
<li><strong>Practise if a small gain matters</strong>, or if each new task must be cheap. Judge on examples the rule has not seen, and use the learned habit here too.</li>
<li><strong>Test on tasks that differ from the past as tomorrow’s will.</strong> If they ask for something new, collect examples of it, and check whether your eye still shows it. If not, a ready description may.</li>
</ol>
<Prose>Unsure whether the learned habit can be trusted? Test it on past tasks that you left out when you fitted it.</Prose>
<Note>Steps 4 and 5 rest mostly on this one made-up world. Step 2 follows from the arithmetic of section 3. Steps 1 and 3 have support from the papers as well.</Note>
<Table caption="What decides it" headings={['Situation', 'First choice', 'What we saw', 'The simple rival (ready products)']} rows={[
['Past tasks agree', 'one model', 'all three trained plans alike', 'loses'],
['They contradict each other, 200 past tasks', 'one eye, a correction for each task, the learned habit', 'practising ahead by a small, settled amount; one answer worthless', 'loses, but beats one answer; with the learned habit it beats both plans after 3 marks if they use one pull for everything'],
['They contradict each other, 20 past tasks', 'corrections with a decay of their own; try practising with the same care', 'neither reliably ahead', 'loses at every number of marks'],
['The new task asks for something new', 'collect examples of it', 'the eyes of both plans had lost most of it; they stop near the new half', 'wins with 100 marks']]} />
<Prose>So, tonight, with 200 clients who contradict one another and five marks tomorrow: do not learn one forecast for everybody. Give every past client a correction and fit the learned habit on the finished eye, and you have most of what can be had. With one pull for everything in place of the habit, that plan would lose even to the ready products with the habit. If the last bit matters, practise the visit, judged on marks you did not look at. If your clients had agreed, you could simply have gone to bed.</Prose>
<Note>Limits. One made-up world with five random versions, one training run for each plan and version. Eight versions were planned; the agreed computing time ended after five, and that was decided by the clock, before any score was seen. With 20 clients the same five worlds were scored again after the fault of section 6 was found. Each way was offered the same four stops, 150, 500, 1,000 and 1,500 steps, and chose its own on the tuning worlds: practising took 1,500, while the corrections and “same ten” with 20 contradicting clients took 1,000. Three times as many, three times as many, tried in one tuning world with contradicting clients, changed no order (one answer 0.981, corrections 0.235, practising 0.176 after five marks). The settings for agreeing clients were chosen on clients who agree nine tenths. All tried settings are in the files of this lesson.</Note>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three against one"}</H3>
<Prose>Four past clients have the likes 2, 2, 2 and −2 for warmth. What is the best single like, and which share of the liking does it leave unexplained? A new client gives −1.5 to a patch of warmth 1. Slips have size 1. What is your new forecast of their like?</Prose>
<details><summary>Hint</summary><Prose>The best single like is the mean. For the share, compare squared distances from the mean with squared likes. The spread is the root of the mean squared distance.</Prose></details>
<details><summary>Solution</summary><Prose>The mean is 1. The squared distances are 1, 1, 1 and 9, mean 3. The squared likes are all 4. So 3/4 stays unexplained, although three of four clients agree completely.</Prose><Prose>The pull is 1/3. New like: 1 + 1 · (−1.5 − 1)/(1 + 1/3) = 1 − 1.875 = −0.875. One mark was enough to change the sign, because the past had shown that such clients exist.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. What was the eye asked for?"}</H3>
<Prose>Three past clients have likes for three qualities: (1, 0, 0), (−1, 0, 0) and (0, 2, 0). Which qualities does the training ask the eye for (a) with one answer for all, (b) with a correction for each client? (c) A new client has likes (0, 0, 1). Which plan prepares you?</Prose>
<details><summary>Hint</summary><Prose>For (a), average the three lists. For (b), ask which qualities appear in at least one list.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The average is (0, 2/3, 0): only the second. The first cancels out. (b) The first and the second. (c) Neither asks for the third. It may still be readable from the eye by luck, so test before you rely on it. A ready description that contains the third quality would do.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. When does it pay?"}</H3>
<Prose>Plan A trains for 3 hours and needs half an hour for each new task. Plan B trains for 60 hours and needs 0.01 hours for each. Both are accurate enough. From which new task on is B cheaper in total?</Prose>
<details><summary>Hint</summary><Prose>How much does B save with each task?</Prose></details>
<details><summary>Solution</summary><Prose>B costs 57 hours more to train and saves 0.49 hours per task: 57/0.49 = 116.3. So from the 117th task on. Check: 116 tasks cost 61 against 61.16 hours, 117 cost 61.5 against 61.17.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Read a report"}</H3>
<Prose>“We have 40 past machines, each with some hours of sensor data. Our meta-learner forecasts a new machine from ten readings, with 9 points less error than transfer learning. Transfer learning was one network trained on all machines, with step size 0.001, the smallest of three that we tried.” Which questions do you ask first?</Prose>
<details><summary>Hint</summary><Prose>Two of them are about the rival: its form, and its settings. Another is about something that is not in the report at all.</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. (1) Did the rival have a correction for each machine? One network for machines that react in opposite ways can fail for that reason alone. (2) What happens below 0.001? The best setting lies at the edge of the list, so the rival has not been measured yet. (3) Was the meta-learner searched more widely? (4) What does a simple rule on a ready description reach, such as the last value plus the usual daily curve? (5) How does the 9 vary over other random starts and other sets of machines?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Bicycle saddles"}</H3>
<Prose>A shop sets saddles by one formula from leg length. For three riders it notes, on two visits each, how many millimetres higher they then moved the saddle. The same six numbers could have come in two ways:</Prose>
<Table caption="Millimetres above the formula" headings={['Rider', 'Way 1, first visit', 'Way 1, second visit', 'Way 2, first visit', 'Way 2, second visit']} rows={[['A', '12', '10', '12', '−11'], ['B', '−11', '−9', '10', '−9'], ['C', '1', '−3', '1', '−3']]} />
<Prose>In which way is a correction for each rider worth having? Show it with numbers: use the first visit to correct the forecast for the second. Which plan follows in each case?</Prose>
<details><summary>Hint</summary><Prose>Compare the mean squared error on the second visits with and without the correction.</Prose></details>
<details><summary>Solution</summary><Prose>Way 1. Without correction the squares are 100, 81 and 9, mean 63.3. With the first visit as correction the misses are −2, 2 and −4, mean square 8. The leftovers belong to the riders, so use a correction for each, or practise.</Prose><Prose>Way 2. Without correction: 121, 81 and 9, mean 70.3. With it the misses are −23, −19 and −4, mean square 302. The leftovers do not repeat, and a correction only adds noise. Keep the one formula.</Prose><Prose>The size of the leftovers is the same in both. Only the second visit tells the cases apart. In practice you would shrink the correction, as in section 3, and look at more than three riders.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Twenty riders or two thousand"}</H3>
<Prose>In the shop, riders do differ, and you now want a network that forecasts the saddle height from many body measures. You have data of 20 past riders. A partner offers you data of 2,000. What changes in your choice between transfer and practising, what stays the same, and what would you test?</Prose>
<details><summary>Hint</summary><Prose>Which of the two things that the past supplies, the eye and the learned habit, becomes better known? And what does section 6 leave open?</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. With 20 riders neither plan has earned your trust beforehand. Run both, search each with the same care, give the corrections their own decay, and score on riders left out. Do it over several splits, since the order can change from one to the next. Also run the simple rule: with 20 riders the habit is badly known, so pull its spread towards an equal one if left-out riders say so.</Prose><Prose>With 2,000, eye and habit are both better known. In our world practising had a small settled lead at 200 past clients. I would start with corrections for each rider, and practise only if such a gain matters. Nobody measured 2,000 here, so this is a guess to be tested: train on 200, 600 and 2,000 and compare the two plans each time.</Prose><Prose>What stays: riders who differ need more than one answer, however many there are. And check that the partner’s riders are like yours.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A clinic in a new town"}</H3>
<Prose>Thirty clinics have each fitted a forecast of how long patients stay. A new clinic opens. It has records of 60 patients, and it also measures something that no earlier clinic did. What can be reused, what must be collected, and which rival belongs in the comparison?</Prose>
<details><summary>Hint</summary><Prose>Sort the new clinic’s needs into two parts: what earlier clinics also asked, and what only this one asks.</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. The eye for the common measurements can be reused, and with it the usual layer and its spread. The new measurement appears in no past data, so its effect must come from the 60 patients. Add it as an extra input to the last layer, with its own pull. Compare with a simple model on the 60 patients alone, and with the same reused model without the new measurement. Score on patients who were not used for fitting. If the reused eye stops improving while the simple model still does, the new part matters, and more patients are worth more than another training method.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1904.04232">Chen and colleagues (2019), A Closer Look at Few-Shot Classification</a>. The plain classifier gets the same care as the new methods. Read it after section 7.</li>
<li><a href="https://arxiv.org/abs/2106.09017">Wang, Zhao and Li (2021), Bridging Multi-Task Learning and Meta-Learning</a>. A layer for each past task against practising, with training times.</li>
<li><a href="https://arxiv.org/abs/1805.08136">Bertinetto and colleagues (2019), Meta-Learning with Differentiable Closed-Form Solvers</a>. Practising with a last layer solved in one stroke, for classes.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1904.04232">Chen and colleagues (2019)</a>: training lengths in section 4; the table for miniImageNet and the one from miniImageNet to birds.</li>
<li><a href="https://arxiv.org/abs/2003.11539">Tian and colleagues (2020), Rethinking Few-Shot Image Classification: a Good Embedding Is All You Need?</a>: table 1, the simple form without distillation.</li>
<li><a href="https://arxiv.org/abs/2106.09017">Wang, Zhao and Li (2021)</a>: tables 3 and 4.</li>
<li><a href="https://arxiv.org/abs/1903.03096">Triantafillou and colleagues (2020), Meta-Dataset</a>: table 1, trained on ImageNet only, and the appendix on tuning. More about the collection in <a href={benchmarks}>Meta-Learning Benchmarks</a>.</li>
<li><a href="https://arxiv.org/abs/2208.01545">Miranda and colleagues (2022)</a>: a fair comparison of a classifier and MAML with little and much variety. On miniImageNet with 5 classes and 5 examples, MAML’s and the classifier’s intervals overlap.</li>
<li><a href="https://arxiv.org/abs/1805.08136">Bertinetto and colleagues (2019)</a>, section 3, and <a href="https://arxiv.org/abs/1904.03758">Lee and colleagues (2019), Meta-Learning with Differentiable Convex Optimization</a>, section 3: solving the last layer inside each exam and judging it on separate pictures.</li>
<li>The words used for tasks and exams: <a href={formulation}>Meta-Learning Problem Formulation</a> and <a href={nway}>Few-Shot Learning & N-Way K-Shot Setup</a>.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from and every setting that was tried</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what the two plans make small, what they store and what they do on the day of the new task; show with two clients why one answer can be right on average and worthless for everybody; correct a usual like by one mark; name the strong form of transfer that belongs in every comparison; say which part of practising made its lead here; search the rival as carefully as your favourite; and say where a ready description with a simple rule wins or draws: with the learned habit, against plans that use one pull for everything and get few marks; and with 100 marks from a client who wants something new.</Prose>
<Prose>Where this leads: <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a> and <a href={reptile}>Reptile</a> practise with a few training steps instead of a solved last layer. <a href={overfit}>Meta-Overfitting & When Meta-Learning Helps</a> asks what a learner can memorise about its past tasks. <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> continues with the client from outside.</Prose>
</section>
</div> };
