import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CloudFigure, CompareFigure, DinnerFigure, FamiliesFigure, FivePeopleFigure, InnerStepFigure, LoopsFigure, NewYearsFigure, PeopleFigure, SeaFigure, StateFigure, TradeFigure, TrailFigure } from '../../components/lesson-labs/meta-problem-reading-flow/MprobFigures.jsx';
import { LeaningLab, LoopsLab, OwnWalkerLab, RunnersLab } from '../../components/lesson-labs/meta-problem-reading-flow/MprobLabs.jsx';
import { Table } from '../../components/lesson-labs/meta-problem-reading-flow/MprobShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-problem/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const bayes = topic('bayesian-inference-conjugate-priors'), transfer = topic('transfer-learning-fine-tuning-strategies'), validation = topic('cross-validation-hyperparameter-tuning'), maml = topic('maml-model-agnostic-meta-learning'), recurrent = topic('recurrent-meta-learners-rl-snail'), prototypes = topic('prototypical-networks'), episodes = topic('episodic-training'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines'), overfitting = topic('meta-overfitting-when-meta-learning-helps');

export default { title: 'Meta-Learning Problem Formulation', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mprob-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Averages, variances and the normal distribution, as in Random Variables, Expectation & Covariance; a gradient step and its step size, as in Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS); why a model is scored on data that it was not fitted to, as in Cross-Validation & Hyperparameter Tuning.">Learn what many past tasks can teach you about a new one with very little data. Work out the best answer exactly, then let two loops find it from data, and see when sharing hurts.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 5 and 7, section 8 up to “Runners join”, and the short section 11. The parts marked “Deeper” can wait.</Prose>

<Prose>Mara is walking five kilometres to your house, and dinner should be ready when she arrives. You have timed two of her walks: 8 minutes per kilometre on one, 10 on the other. Going by her alone, she needs 45 minutes. But your walking app has seen a thousand other people, and they take 12 minutes per kilometre on average. Going by them, she needs 60. Which do you believe?</Prose>

<H2>{"1. Two walks and a dinner"}</H2>
<DinnerFigure />
<Prose>Both answers can be wrong. Two walks are few: perhaps she had the wind behind her. And the average knows nothing about Mara.</Prose>
<Prose>Two words help. A person’s <strong>typical pace</strong> is what they would average over very many walks. One timed walk is the typical pace plus chance: hills, mud, a dog. You want the typical pace and only have the walks.</Prose>
<Prose>Something between 9 and 12 sounds sensible. But where between? With only Mara’s two walks we cannot tell. The other people can help, and in a surprising way: not by their pace, but by showing us how good a guess from two walks usually is.</Prose>

<H2>{"2. Every past person is one example"}</H2>
<Prose>For each past person the app has two early walks and five later ones. So we can play the dinner game with them. Hide the later walks, guess from the first two, then look.</Prose>
<FivePeopleFigure />
<Prose>Each person has become <em>one dot</em>. A thousand people give a thousand examples of the question “what do two walks say about later ones?” Here are sixty:</Prose>
<CloudFigure />
<Prose>If we could believe two walks fully, the dots would lie around the diagonal. If two walks said nothing, they would lie around the flat line. They do neither. They lean.</Prose>
<Prose>That is the idea of the whole subject. Now its words. A <strong>task</strong> is a data source with a loss; here, one person and the squared error of a guessed pace. <strong>Meta-learning improves, over many tasks, the way a learner adapts to one task, judged by how the adapted learner does on examples it did not adapt on.</strong></Prose>
<Prose>Why should other people say anything about Mara? Because we assume that all tasks are drawn from one source, the <strong>task distribution</strong> <M>{"p(\\mathcal{T})"}</M>. We write <M>{"\\mathcal{T}_i \\sim p(\\mathcal{T})"}</M> and call everything that it can bring a <strong>family of tasks</strong>. Here the family is all the people whom the app could meet, not Mara’s relatives. Past tasks come from it, and we assume that new tasks come from the same one. The app cannot check this assumption by looking at past people. Section 7 breaks it.</Prose>
<Table caption="The words, and what they are for the walkers" headings={['Word', 'Meaning', 'Here']} rows={[
  [<>past tasks, <M>{"\\mathcal{T}_1, \\dots, \\mathcal{T}_{N_{\\text{task}}}"}</M></>, 'tasks to learn from (papers: meta-train tasks)', 'people in the app'],
  [<>family, or task distribution, <M>{"p(\\mathcal{T})"}</M></>, 'the source that tasks are drawn from; past and new tasks are assumed to share it', 'all people whom the app could meet'],
  ['new tasks', 'tasks met later (papers: meta-test tasks)', 'Mara'],
  [<>support set <M>{"S_i"}</M></>, <>the <M>{"K"}</M> examples that a task adapts on (“<M>{"K"}</M> shots”)</>, <>the first 2 walks, <M>{"K = 2"}</M></>],
  [<>query set <M>{"Q_i"}</M></>, <>the <M>{"Q"}</M> other examples that score the result</>, <>5 later walks, <M>{"Q = 5"}</M></>],
  [<>shared parameters, such as <M>{"\\theta"}</M></>, 'learned from all past tasks, the same for everyone', 'the average pace, the trust in two walks'],
  [<>adapted parameters <M>{"\\phi_i"}</M></>, 'what is worked out afresh for one task', 'the guessed pace of person i']]} />
<Prose>We say “training set” for neither, because there are two kinds of data to learn from. Usually an example is a pair of an input <M>{"x"}</M> and an answer <M>{"y"}</M>. A walk has no input, only a pace; that keeps our sums short. And where a task has classes, <M>{"K"}</M> and <M>{"Q"}</M> count examples for each class: see <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>.</Prose>
<Prose>The dots lean towards the middle. By how much <em>should</em> they?</Prose>

<H2>{"3. How far to trust two walks"}</H2>
<Prose>To know the right answer, we made the walkers up. Typical paces <M>{"\\phi_i^*"}</M> are drawn from a normal distribution with mean <M>{"\\mu = 12"}</M> and spread <M>{"\\sigma_{\\text{task}} = 1.5"}</M>. One walk adds a chance part with spread <M>{"\\sigma = 3"}</M>. (A spread is a standard deviation. All paces are in minutes per kilometre.)</Prose>
<Prose>Whatever we guess, the next walk brings its own chance part, and its square is 9 on average. Nobody can avoid that. What we can work on is the rest, the <strong>avoidable error</strong>: the average squared distance between our guess and the typical pace. (Papers say excess risk.)</Prose>
<Prose>Let <M>{"m_i"}</M> be the mean of the person’s <M>{"K"}</M> walks. Mix it with the average of everyone, with a weight <M>{"w"}</M> on the person:</Prose>
<Equation>{"\\phi_i = (1 - w)\\,\\mu + w\\, m_i"}</Equation>
<Prose>Two things can go wrong. We pull a special person towards the average; that costs <M>{"\\sigma_{\\text{task}}^2 = 2.25"}</M> if we pull all the way. Or we follow the luck of a few walks; that costs <M>{"\\sigma^2 / K = 4.5"}</M> if we follow it all the way. The two have nothing to do with each other, so their squares add:</Prose>
<Equation>{"\\text{avoidable error} = (1-w)^2 \\sigma_{\\text{task}}^2 + w^2\\, \\frac{\\sigma^2}{K}"}</Equation>
<TradeFigure />
<Prose>At the lowest point the slope is zero: <M>{"-2(1-w)\\,\\sigma_{\\text{task}}^2 + 2w\\,\\sigma^2/K = 0"}</M>. Solve for <M>{"w"}</M>:</Prose>
<Equation>{"w = \\frac{K}{K + K_0}, \\qquad K_0 = \\frac{\\sigma^2}{\\sigma_{\\text{task}}^2}"}</Equation>
<Prose>Here <M>{"K_0 = 9 / 2.25 = 4"}</M>. So <strong>knowing the family is worth four extra walks</strong>, all at the average pace. Mara has 2 walks of her own, and what we know about people in general counts as 4: weight one third. Her pace is 12 − (12 − 9)/3 = 11, and she needs 55 minutes.</Prose>
<Table caption="Avoidable error of three guesses" headings={['Timed walks', 'Weight on the person', 'Person alone', 'Everyone’s average', 'Best mix']} rows={[['1', '1/5', '9', '2.25', '1.8'], ['2', '1/3', '4.5', '2.25', '1.5'], ['4', '1/2', '2.25', '2.25', '1.125'], ['12', '3/4', '0.75', '2.25', '0.5625']]} />
<Prose>With two walks, the plain average of other people beats Mara’s own walks, and the mix beats both. Do not expect wonders, though. Most of the miss is the day itself. Over 5 km the typical miss is 18.4 minutes from the person alone, 16.8 from the average and 16.2 from the mix.</Prose>
<Prose>In the lab, make people more alike or more different, and time more walks. When does the line lie flat?</Prose>
<LeaningLab />
<Prose>When is this mix the best possible? Among straight lines, always, as long as people and walks are drawn independently and the chance part has mean zero and the same spread for everyone. Among <em>all</em> rules we need more. Normal distributions for both people and walks are enough; section 8 shows a family where a line is not. If you know <a href={bayes}>Bayesian Inference & Conjugate Priors</a>, you have met this mix as a posterior mean, with <M>{"\\kappa_0"}</M> for our <M>{"K_0"}</M>. What is new is where the prior comes from: from other tasks.</Prose>
<Prose>But we cheated. We used 12, 1.5 and 3, and in real life nobody tells us those numbers. Can the app find the rule from past walks alone?</Prose>

<H2>{"4. Two loops"}</H2>
<Prose>Give the app a learner that everybody knows: gradient descent. Its guess for a person starts at a shared value <M>{"\\theta"}</M> and takes one step on the person’s support walks. As the loss of a guess <M>{"\\phi"}</M> on some walks <M>{"D"}</M> we take half the mean squared error:</Prose>
<Equation>{"L_i(\\phi; D) = \\frac{1}{2|D|} \\sum_{y \\in D} (y - \\phi)^2"}</Equation>
<Prose>The half is only there to make the slope simple. It is <M>{"\\phi"}</M> minus the mean of the walks. (The errors that we report are without the half.) So one step of size <M>{"\\alpha"}</M> gives</Prose>
<Equation>{"\\phi_i = \\theta - \\alpha\\,(\\theta - m_i) = (1 - \\alpha)\\,\\theta + \\alpha\\, m_i"}</Equation>
<Prose>Look at the form: it is the mix of section 3. The start <M>{"\\theta"}</M> plays the average, and the step size <M>{"\\alpha"}</M> is the trust in the person’s own walks. If the app learns a good start and a good step size, it has found the best mix. More steps would move the guess further towards <M>{"m_i"}</M>.</Prose>
<Prose>Try it by hand, with bad values to begin with: <M>{"\\theta = 10"}</M> and <M>{"\\alpha = 0.5"}</M>. Take two past people from the drawing in section 2, Cleo and Ben. The means of their five later walks are 11 and 13. This is the <strong>inner loop</strong>: adapt to one task.</Prose>
<InnerStepFigure />
<Prose>Now the <strong>outer loop</strong>: change what is shared. Let <M>{"e_i"}</M> be the adapted pace minus the mean of the later walks. How does the score change with <M>{"\\theta"}</M> and <M>{"\\alpha"}</M>? Follow the chain rule through the step:</Prose>
<Equation>{"\\frac{\\partial L_i}{\\partial \\theta} = e_i\\,(1 - \\alpha), \\qquad \\frac{\\partial L_i}{\\partial \\alpha} = e_i\\,(m_i - \\theta)"}</Equation>
<Table caption="One outer step by hand" headings={['Person', 'Support', 'Adapted pace', 'Mean of later walks', 'e', 'Slope for θ', 'Slope for α']} rows={[['Cleo', '8, 10', '9.5', '11', '−1.5', '−0.75', '+1.5'], ['Ben', '13, 15', '12', '13', '−1', '−0.5', '−4'], ['average', '—', '—', '—', '—', '−0.625', '−1.25']]} />
<Prose>With the outer step sizes <M>{"\\eta_\\theta = 0.4"}</M> and <M>{"\\eta_\\alpha = 0.04"}</M> we get <M>{"\\theta = 10.25"}</M> and <M>{"\\alpha = 0.55"}</M>. Half of <M>{"e_i^2"}</M>, averaged over the two people, falls from 0.8125 to 0.6348. (The full loss also holds the scatter of each person’s own later walks, which no guess can change.)</Prose>
<Prose>Notice that the two people disagree. Cleo’s later walks say “trust two walks less”, Ben’s say “trust them more”. No single task can tell how far to trust. Only many tasks together can.</Prose>
<LoopsFigure />
<Prose>Write <M>{"U"}</M> for the inner loop: shared parameters and a support set go in, adapted parameters come out. Then the problem of meta-learning is</Prose>
<Equation>{"\\begin{aligned}&\\min_{\\theta,\\,\\alpha}\\; \\frac{1}{N_{\\text{task}}} \\sum_{i=1}^{N_{\\text{task}}} L_i(\\phi_i;\\, Q_i) \\\\ &\\text{with } \\phi_i = U(\\theta, \\alpha, S_i)\\end{aligned}"}</Equation>
<Prose>The support set stands inside, the query set outside. For each outer step one usually draws a small group of tasks, the <strong>meta-batch</strong> of <M>{"M"}</M> tasks. In the lab <M>{"M = 4"}</M>, and the start is far off at 8.</Prose>
<LoopsLab />
<Prose>Did you see the trust go up at first, and only then down? As long as the shared start is bad, it is wise to believe the person more. The two shared numbers depend on each other.</Prose>
<Prose>In our program all 1,000 past people take part in every outer step. The core is short:</Prose>
<CodeBlock language="python" filename="the two loops, from two_loops.py">{`m = support.mean(axis=1)
target = query.mean(axis=1)
for step in range(steps):
    phi = theta - alpha * (theta - m)          # inner loop, one step for each person
    e = phi - target                           # score on the later walks
    g_theta, g_alpha = (e * (1 - alpha)).mean(), (e * (m - theta)).mean()
    theta -= eta_theta * g_theta               # outer loop
    alpha -= eta_alpha * g_alpha`}</CodeBlock>
<Prose>We ran it 20 times, each time with 1,000 freshly drawn past people. The avoidable error of the learned rule was 1.505 in the middle run and never above 1.522. The best possible is 1.5. The app has found the rule, and nobody told it 12, 1.5 or 3.</Prose>
<Prose>Here the outer problem is so simple that an ordinary tool solves it in one call. A line through the thousand dots has the slope <M>{"\\alpha"}</M> and the height <M>{"(1-\\alpha)\\,\\theta"}</M>, so <code>numpy.polyfit</code> must give the same answer. So must, nearly, a model with one random offset for each person, which statisticians have long used for such data. We ran all three on the same people:</Prose>
<Output file="library_routes.stdout.txt">{`two loops:        theta 12.141, alpha 0.362
numpy.polyfit:    theta 12.141, alpha 0.362
statsmodels:      theta 12.053, K0 3.48, weight for 2 walks 0.365`}</Output>
<Prose>Why bother with loops, then? Because <M>{"\\phi"}</M> is usually the weights of a network, and no such call exists. The two loops stay the same. Only the chain rule through the inner steps gets longer; <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a> takes it up.</Prose>
<Prose><strong>Deeper: “bilevel”.</strong> Papers often call this a bilevel problem. Strictly, that means the inner line is a minimisation too:</Prose>
<Equation>{"\\phi_i = \\arg\\min_{\\phi}\\; L_i(\\phi; S_i) + \\frac{\\lambda}{2}\\,(\\phi - \\theta)^2"}</Equation>
<Prose>For the walkers its answer is again our mix, with the weight <M>{"1/(1 + \\lambda)"}</M>. The best pull is therefore <M>{"\\lambda = K_0 / K"}</M>. A few gradient steps are a stand-in for this minimum. Take the pull away and minimise to the end: then <M>{"\\phi_i = m_i"}</M> whatever <M>{"\\theta"}</M> is, and there is nothing left for the outer loop to learn. So “start here and stop early” or “stay near” is part of the method, not a detail.</Prose>
<Prose>One thing in the outer line may seem wasteful. Why wait for later walks? The first two are right there.</Prose>

<H2>{"5. Score on walks the inner loop has not seen"}</H2>
<Prose>Suppose the outer loop scores the adapted pace on the same two walks. We ran the 20 runs again with this one change.</Prose>
<TrailFigure />
<Prose>The trust climbs to 1 in every run. The learned rule is “believe the two walks completely”, with an avoidable error of 4.5 instead of 1.5. The scores looked wonderful all the way.</Prose>
<Prose>This had to happen. On the person’s own support walks the squared error is</Prose>
<Equation>{"(1-\\alpha)^2\\,(m_i - \\theta)^2 + \\text{a part without } \\theta \\text{ or } \\alpha"}</Equation>
<Prose>It is smallest at <M>{"\\alpha = 1"}</M>, whatever the start. A learner that is marked on the examples it adapted to learns to copy them. That is the lesson of <a href={validation}>Cross-Validation & Hyperparameter Tuning</a>, one level up: now <em>each task</em> needs its own held-out examples.</Prose>
<Prose>Go back to the lab in section 4 and switch “Score on” to “the same walks” to watch it happen.</Prose>
<Prose>The start gets stuck as well. It set out at 8 and stopped between 9.2 and 9.3 in all 20 runs, far from 12. The reason is in the formula <M>{"\\phi_i = (1-\\alpha)\\,\\theta + \\alpha\\, m_i"}</M>: at trust 1 the start has no effect on the guess any more, so its slope is 0 and nothing moves it.</Prose>
<Prose>But be careful with the slogan “without a query set nothing works”. The support score is wrong about the trust, and the runaway trust then stops the start. What if the trust cannot run away? We held it fixed at 1/3 and let both scores learn the start alone. Now both found good starts. Over the 20 runs their errors differed by less than 0.005 on average: the mean difference was −0.0015, with a 95% interval from −0.0050 to 0.0029. The average of the support walks still says where people are; it cannot say how far to trust them. Bai and colleagues (2021) prove a similar thing for linear models. Without a split the shared centre is right, and can even be estimated more precisely, when the data really follow the model. Without that condition it can settle on a wrong value.</Prose>
<FlowCheck prompt="Your outer loss falls quickly to almost nothing. New people are served no better than by their own mean. What do you check first?"><Prose>Whether the outer score uses support examples. Then the learned trust: a value near 1 is the trace of this fault. Overlap can also be hidden, for example when one long walk was cut into two recordings and one half landed on each side.</Prose></FlowCheck>
<Prose>For richer tasks there is a second trap. If one fixed model can answer every past task without looking at the support set, the outer loop may learn to ignore the support set. The query score stays good on past tasks, and new tasks are not adapted to at all (Yin and colleagues, 2020). <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> is about this. How to build the tasks for training is the subject of <a href={episodes}>Episodic Training</a>.</Prose>
<Prose>We had a thousand past people. What if there are ten?</Prose>

<H2>{"6. Deeper: how many past people?"}</H2>
<Prose>For the outer loop, people are the examples. With few of them it can overfit like any learner. We tried 4,000 sets of past people for each size and three ways to use them. The first is the <strong>free line</strong>: start and trust fitted freely, which is where the two loops end. The second estimates the average and the <strong>two spreads</strong>, within and between people, and puts them into the formula of section 3. The third gives everyone the average of all walks.</Prose>
<PeopleFigure />
<Table caption="Median avoidable error, and how often the free line loses (4,000 repeats for each row; person alone: 4.5)" headings={['Past people', 'Free line', 'Two spreads', 'Everyone', 'Free line worse than person alone', 'Free line worse than everyone']} rows={[['3', '4.02', '2.32', '2.78', '45.6%', '63.5%'], ['5', '2.74', '2.05', '2.58', '23.2%', '47.1%'], ['10', '2.03', '1.75', '2.41', '4.3%', '25.5%'], ['20', '1.74', '1.62', '2.33', '0.2%', '7.0%'], ['50', '1.59', '1.55', '2.28', '0.0%', '0.2%'], ['100', '1.55', '1.53', '2.27', '0.0%', '0.0%']]} />
<Prose>We show medians for a reason. With three people the slope of the free line can be so wild that its average error is infinite; any average you print is an accident.</Prose>
<Prose>With three people the free line is usually worse than simply giving everyone the average. From 50 people on it beats both simple rules in more than 95% of the sets. The two spreads get there with 10, because this method already knows the form of the answer. That knowledge is worth many people, as long as it is true. Section 9 has a case where it is not.</Prose>
<Prose>Can more walks for each person replace more people? Only in part. If the average is taken over <M>{"N_{\\text{task}}"}</M> people with <M>{"n"}</M> walks each, its own squared error is</Prose>
<Equation>{"\\frac{\\sigma_{\\text{task}}^2 + \\sigma^2 / n}{N_{\\text{task}}}"}</Equation>
<Prose>More walks shrink only the second part. The first says that you have met only so many people, and no amount of data about them changes that. Baxter (2000) worked this out in general: one needs enough tasks, and enough examples in each.</Prose>

<H2>{"7. When sharing hurts"}</H2>
<Prose>The best mix wins on average. You are not an average. Take a person whose typical pace lies <M>{"d"}</M> away from 12. For them the pull costs <M>{"(1-w)^2 d^2"}</M>, and it saves <M>{"(1 - w^2)\\,\\sigma^2/K"}</M> of chance. With the best <M>{"w"}</M>, sharing helps this person as long as</Prose>
<Equation>{"d^2 < 2\\,\\sigma_{\\text{task}}^2 + \\sigma^2 / K"}</Equation>
<Prose>For two walks that is <M>{"d < 3"}</M>: typical paces between 9 and 15, or 95.4% of the family. The others would be served better by their own walks. Mark a person in the lab and look for the crossing.</Prose>
<OwnWalkerLab />
<Prose>There are four ways to be hurt.</Prose>
<Prose><strong>An unusual person.</strong> Someone who strolls at 17 pays for everyone else’s gain. The mean over tasks does not show it, so look at single tasks too. With more walks the harm to each such person becomes small, but more people are touched: at 12 walks the shared rule helps 87.3% of the family.</Prose>
<Prose><strong>Another number of walks.</strong> The trust 1/3 was learned for two walks. Hold it there and time twelve. The average error is 1.083, although the person alone has 0.75 and the best mix 0.5625. From nine walks on, this shared rule is worse than no sharing, on average. The repair is to share <M>{"K_0"}</M> instead of <M>{"\\alpha"}</M>: “the family is worth four walks” is true for any <M>{"K"}</M>.</Prose>
<Prose><strong>Another family.</strong> We assumed that new tasks come from the same <M>{"p(\\mathcal{T})"}</M> as the past ones. Break that assumption: give the rule to runners, whose typical paces lie around 6 with the same spreads. It pulls them towards 12, and the avoidable error is 17.5 instead of 4.5. Nothing in the two walks warns the rule, because it has never seen a runner. <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> deals with such shifts.</Prose>
<Prose><strong>Too few past people.</strong> With ten of them, a freely fitted start and trust lose to the plain average about one time in four. Section 6 has the details.</Prose>
<Prose>What if tasks have nothing in common? Then <M>{"\\sigma_{\\text{task}}"}</M> is large, the best trust goes to 1 and the gain goes to 0. That is no loss: “ignore the others” is one of the rules that the outer loop can choose, if it sees enough tasks.</Prose>
<Prose><strong>Deeper: a famous surprise.</strong> Estimate four or more quantities together, each measured once, with normal errors of the same known spread, and pull all of them towards their common average by an amount worked out from the data. The expected <em>total</em> squared error is then always lower than without the pull, even if the quantities have nothing to do with each other. (For a pull towards a value fixed beforehand, three are enough.) This is Stein’s result. Efron and Morris (1977) used it on 18 baseball batters. The estimate was better for 16 of them, and the total squared error fell from 0.077 to 0.022. Total, not each: the other two batters are our stroller again.</Prose>
<Prose>So far everything shared was a line. That was enough only because our family is so simple.</Prose>

<H2>{"8. Three ways to carry what is shared"}</H2>
<Prose>Methods differ in what is shared and in what happens inside a task. A common map has three kinds. (Papers call them families of methods. We keep “family” for tasks.) It is a reading map, not a law; some methods fit two of them.</Prose>
<H3>{"Start well"}</H3>
<Prose>You know this one. The shared part is a start <M>{"\\theta"}</M>, perhaps with step sizes. Inside a task, a few gradient steps lead from it to <M>{"\\phi_i"}</M>. Papers say optimisation-based or gradient-based. <a href={maml}>MAML</a> is the best-known example.</Prose>
<H3>{"Remember"}</H3>
<Prose>Here a network reads the support examples one after another and keeps what matters in a state. Nothing is trained inside the task; the state <em>is</em> the adaptation. For walkers a tiny memory is enough: count the walks and add them up. The answer is <M>{"(4 \\cdot 12 + \\text{sum}) / (4 + \\text{count})"}</M>.</Prose>
<StateFigure />
<Prose>After both walks it says 11, as before. We built this memory by hand. In practice a recurrent network learns for itself, over many tasks, what to keep; the shared part is that reading network. Papers say model-based or black-box. See <a href={recurrent}>Recurrent Meta-Learners (RL², SNAIL)</a>.</Prose>
<H3>{"Compare"}</H3>
<Prose>For the third kind we need a question with labels, so for once the task changes. Until now one task was one person. Now <strong>one task is one household</strong>, with a class for each person in it. Mara and Ben share a phone, and it has recorded a new walk. <em>Whose is it?</em> For each walk we know the pace and the length of a stride. The support set holds three walks of each, so here <M>{"K = 3"}</M> counts walks <em>per person</em>. The query is the new walk.</Prose>
<CompareFigure />
<Prose>The new walk, with pace 13 and stride 0.62 metres, belongs to whoever is nearer. Mara’s walks centre on (9, 0.60), Ben’s on (14, 0.80). Taken as plain numbers, the squared distances are 16.0 to Mara and 1.03 to Ben. So it is Ben?</Prose>
<Prose>But minutes and metres are not the same kind of thing. Suppose walks from many <em>other households</em>, our past tasks here, have taught us how much one person’s walks usually vary: by 3 in pace, but only by 0.04 metres in stride. Divide each difference by its usual spread, and then square and add:</Prose>
<Table caption="Whose walk is it?" headings={['Distance to', 'Plain numbers', 'In usual spreads']} rows={[['Mara', '16.0', '(4/3)² + (0.02/0.04)² = 2.03'], ['Ben', '1.03', '(1/3)² + (0.18/0.04)² = 20.4']]} />
<Prose>It is Mara’s. People change their pace all the time and their stride hardly ever. That is the shared knowledge: <strong>a measure of likeness</strong>. Inside the task a query example is compared with the support examples of its own task, and nothing is trained. Papers say metric-based or non-parametric. In real methods a network learns the measure, as in <a href={prototypes}>Prototypical Networks</a>.</Prose>
<Table caption="The three kinds side by side" headings={['Kind', 'Shared', 'Adapted, for one task', 'Work for a new task']} rows={[['start well', 'a start, step sizes', 'parameters after a few steps', 'gradient steps'], ['remember', 'a network that reads', 'its state', 'read the support set once'], ['compare', 'a measure of likeness', 'the stored support examples, or a centre for each class', 'measure distances']]} />
<Prose>Hospedales and colleagues (2021) offer finer questions that work for every method: <em>what</em> is shared, <em>how</em> is the outer problem solved, and <em>for which goal</em>?</Prose>

<H3>{"Deeper: runners join"}</H3>
<Prose>Now let half the people in the app be runners, with typical paces around 6 and the same spreads. A walk at 5 now says “probably a runner”, and a runner should be pulled towards 6, not towards the middle of all. What does the best rule look like? Move the second group away from the first:</Prose>
<RunnersLab />
<Prose>At 6 the best straight line has the avoidable error 3.21, the best rule of any form 2.93. Both numbers are exact. So the <em>form</em> of what is shared matters, not only the amount of data. In this world one gradient step on one number can only draw a line, however well start and step are learned.</Prose>
<Prose>Can a memory learn the bend? We gave a small recurrent network, with a state of 8 numbers, the two walks one at a time. It had to keep back a fifth of its past people to choose its step size and the length of training; the other methods used all of them. As a plain rival we also <strong>looked up similar past people</strong>: average the later walks of those whose first two walks had a similar mean. (That is none of the three kinds. It compares with past tasks, not with the support examples of its own task.) Before the final runs we had fixed what to say: “below the best line” if the 95% interval of the gain over the line lay above 0.05, and “not settled” otherwise.</Prose>
<FamiliesFigure />
<Prose>With 1,000 past people the network got below the best line in these runs. Its gain over starting well was 0.227 in the median, interval 0.168 to 0.246, and it was ahead in 20 of 20 runs. Looking up similar people gained 0.248 (0.245 to 0.263) without any network. With 20 past people the picture turns around. The line had a median of 3.54, looking up 3.84 and the network 5.00, which is worse than each person alone. A flexible rule needs more tasks. In the family without runners, with 1,000 past people, the network came to 1.53 and the line to 1.51: where a line is enough, the freedom buys nothing.</Prose>
<Prose>Do not read this as “networks that remember beat MAML”. Our adapted part is a single number. For deep networks, Finn and Levine (2018) show that one gradient step from a learned start can <em>approximate</em> any learning procedure that ignores the order of the examples. The network must be deep enough, the loss a squared error or a softmax cross-entropy, and with several shots and squared error no two examples may share an input; our walks have no input at all, so the theorem does not cover them.</Prose>

<H2>{"9. Deeper: forty years of a warm sea"}</H2>
<Prose>The walkers obey our formulas because we made them so. Now some data that nobody made up: the monthly temperature of the sea off Peru and Ecuador, 1950 to 2010. Now and then it is far too warm for months: an El Niño. <strong>One year is one task.</strong> June and July are its support examples, August to December its query examples. For every month we take the departure from that month’s usual temperature in the past years.</Prose>
<Prose>Past tasks are the 40 years up to 1989, new tasks the 21 years from 1990. We tried four pairs of support months, on the past years only, and kept this pair because it shows the point best.</Prose>
<SeaFigure />
<Prose>The learned trust in June and July is 0.60. Now ask the formula of section 3 instead. June and July of the same year lie close together, so chance looks tiny, and the formula says 0.98: believe them fully. Why do they differ? The formula assumes a level that stays. A warm sea does not stay equally warm until December. The formula cannot know that from June and July; the outer loop sees it in the query months:</Prose>
<Table caption="June and July against each later month, past years" headings={['Month', 'Slope of the line', 'Correlation']} rows={[['August', '0.80', '0.94'], ['September', '0.60', '0.84'], ['October', '0.60', '0.81'], ['November', '0.52', '0.69'], ['December', '0.47', '0.63']]} />
<Prose>The slopes fall for two reasons: the tie to June and July loosens, and departures of any kind are smaller later in the year. The correlations show the first reason alone.</Prose>
<Prose>When we leave out each past year in turn, the learned line has a mean squared error of 0.42, believing fully 0.67 and the month’s average 1.01. Is that enough to expect a win on new years? We said beforehand: probably not enough to settle it. One past year, 1983, supplies 61% of the gain over believing fully, and 21 new years are few.</Prose>
<NewYearsFigure />
<Table caption="21 new years, mean squared error in (°C)²" headings={['Rule', 'Error', 'Error minus that of the learned line, 95% interval over years', 'The same without 1997']} rows={[['learned line', '0.69', '—', '—'], ['believe June and July fully', '0.62', '−0.07 (−0.54 to 0.29)', '0.13 (−0.03 to 0.36)'], ['month’s average', '1.54', '0.85 (0.08 to 2.24)', '0.19 (0.04 to 0.35)']]} />
<Prose>Against “believe fully” the result is <strong>not settled</strong>. The learned line was better in 13 of 21 years, but one year outweighs all others. In June and July 1997 the sea was 3.7 degrees too warm, and it grew warmer still.</Prose>
<Prose>Looking back after the score: the past held one year of that size, 1983, and it went the other way: 4.4 degrees in June and July, then only 1.6. It is the same year that supplied 61% of the learned line’s gain in the past. So the forty tasks held one very warm year, and one example says little about the next. We found this explanation afterwards; it is not a test.</Prose>
<Prose>Against the month’s average the learned line has the lower error, but 1997 alone makes up most of that lead. The interval in the table comes from redrawing the years, which is shaky when one year weighs so much. The usual t interval runs from −0.53 to 2.24 and includes 0. Without 1997 the lead is small, 0.19, but its t interval stays above 0, from 0.02 to 0.36. All these intervals treat years as independent draws, which is not quite true of a climate.</Prose>

<H2>{"10. Deeper: what counts as meta-learning?"}</H2>
<Prose>The word is used loosely. One question sorts most cases: <strong>is there an outer score for how well the learner adapts?</strong></Prose>
<Table caption="Neighbours of meta-learning" headings={['Approach', 'Learns from many tasks', 'Scores how well it adapts', 'Meant for new tasks']} rows={[['one model trained on all data together', 'yes', 'no', 'no'], ['multitask learning', 'yes', 'no', 'usually not'], ['pretrain, then fine-tune', 'often one large task', 'no', 'yes'], ['tuning a setting by validation', 'usually one task', 'yes, by trial', 'no'], ['a hierarchical Bayesian model', 'yes', 'by how probable the data are, not by a query score', 'yes'], ['meta-learning', 'yes', 'yes', 'yes']]} />
<Prose>The borders are soft, and the survey by Hospedales and colleagues says so too. <a href={topic('transfer-learning-vs-meta-learning')}>Transfer Learning vs. Meta-Learning</a> compares two of the rows with care, and <a href={transfer}>Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify</a> covers the usual practice. It is often the rival to beat.</Prose>
<Prose>What can be shared is not limited to a start, a memory or a measure. It can be a loss, an optimiser, a choice of training data, or the structure of a network. And the idea is older than deep learning: Schmidhuber’s thesis on learning how to learn is from 1987. Large language models bring it back in another dress. They adapt to a few examples in the prompt without any gradient step; <a href={topic('in-context-learning-as-meta-learning')}>In-Context Learning as Meta-Learning</a> asks how far the comparison goes.</Prose>
<H2>{"11. Back to dinner"}</H2>
<Prose>Which do you believe, then, Mara or the thousand others? Both: her two walks for one third and the others for two thirds, so put dinner on the table in 55 minutes. And the one third is not a matter of taste. It is what the others taught you by the way their first walks predicted their later ones.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program below holds the family of walkers and all exact formulas, the second the two loops. The others, their output and their tests are listed in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="walkers.py" />
<Program file="two_loops.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 4 and 6 need only paper. Task 4 uses the last formula of section 6, and task 6 is easier after “Runners join”.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The oven in the holiday flat — warm-up"}</H3>
<Prose>Oven dials are wrong. Across ovens the fault has mean 0 and a spread of 8 degrees. Your thermometer is shaky: one reading of the fault has a spread of 4 degrees around the truth. You take one reading: this oven is 10 degrees too hot. What correction do you make? How many readings is “knowing all ovens” worth?</Prose>
<details><summary>Hint</summary><Prose>Which of the two spreads is <M>{"\\sigma_{\\text{task}}"}</M>?</Prose></details>
<details><summary>Solution</summary><Prose><M>{"K_0 = 16/64 = 0.25"}</M>: all ovens together are worth a quarter of a reading. The weight on your reading is 1/(1 + 0.25) = 0.8, so correct by 8 degrees. Ovens differ much more than the thermometer shakes, so here the single task speaks louder than the family.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three projects — core"}</H3>
<Prose>(a) A phone keyboard should suit a new typist after 20 sentences; logs of 50,000 typists exist. (b) A bakery chain has 300 branches. For each branch a sales forecast is fitted on that branch’s own year, and each works well. (c) A laboratory measures how well molecules stick to a protein; it has 400 old proteins with 100 measurements each, and new proteins will come with 16. For each project name task, support set, query set, shared and adapted parameters. One of them, as described, is not meta-learning. Which, and what would turn it into it?</Prose>
<details><summary>Hint</summary><Prose>Many data sets do not make meta-learning. Look for something that passes from one task to another.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Task: one typist. Support: 20 of their sentences; query: later sentences of the same typist. Shared: for example the starting weights of the language model and the step size. Adapted: the weights, or a small part of them, after those 20 sentences. (c) Task: one protein with its measurements. Support: 16 molecules; query: other molecules measured on the same protein. Shared: a network that describes molecules, or a measure of likeness. Adapted: a small predictor for this protein. Test it on proteins that were kept out completely.</Prose><Prose>(b) is not meta-learning. There are 300 tasks, but nothing passes between them, and nobody scores how fast a forecast adapts. To turn it into meta-learning, ask for the forecast of a branch that opened three weeks ago. Support: its first weeks; query: its later weeks. Shared: what makes a good start or how strongly to pull, learned by playing “three weeks old” with the 300 branches.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. One walk or four — core"}</H3>
<Prose>Half of the new users of the walking app arrive with one timed walk, the other half with four. The start is right, <M>{"\\theta = 12"}</M>. Your app allows only one number <M>{"\\alpha"}</M> for everybody. Find the best one and its avoidable error. What do you get if the app shares <M>{"K_0"}</M> instead?</Prose>
<details><summary>Hint</summary><Prose>Only the chance part <M>{"\\sigma^2/K"}</M> differs between the groups. Average it.</Prose></details>
<details><summary>Solution</summary><Prose>The chance part is on average (9 + 2.25)/2 = 5.625. The best single trust is 2.25/(2.25 + 5.625) = 2/7 = 0.286, with the error 2.25 · 5.625/7.875 = 1.607. With <M>{"K_0"}</M> shared, each group gets its own weight, 1/5 and 1/2, and the error is (1.8 + 1.125)/2 = 1.4625.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A budget of 120 walks — core"}</H3>
<Prose>You may pay for 120 timed walks to learn the average pace of the family. Plan A: 60 people, two walks each. Plan B: 12 people, ten walks each. Compute the squared error of the average under both. Is there anything that plan B is better for?</Prose>
<details><summary>Hint</summary><Prose>Use the formula at the end of section 6.</Prose></details>
<details><summary>Solution</summary><Prose>Plan A: (2.25 + 4.5)/60 = 0.1125. Plan B: (2.25 + 0.9)/12 = 0.2625, more than twice as much. For the average, meet new people. But plan B measures better how much one person’s walks vary: it has 12 · 9 = 108 comparisons within a person, plan A only 60. The spread between people needs many people again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three small steps — coding"}</H3>
<Prose>Change the inner loop to three equal steps on the same two walks. Which step size gives the best rule? Derive it, then check that Mara still gets 11. If you like, let the outer loop find it: write the loss with automatic differentiation and start at <M>{"\\alpha = 0.1"}</M>.</Prose>
<details><summary>Hint</summary><Prose>After each step, which part of the distance to <M>{"m_i"}</M> is left?</Prose></details>
<details><summary>Solution</summary><Prose>Each step leaves the share <M>{"1 - \\alpha"}</M> of the distance. After three steps the weight on the person is <M>{"1 - (1-\\alpha)^3"}</M>. It must be 1/3, so <M>{"\\alpha = 1 - (2/3)^{1/3} = 0.1264"}</M>.</Prose>
<CodeBlock language="python" filename="three_steps.py">{`alpha, phi = 1 - (2 / 3) ** (1 / 3), 12.0
for step in range(3):
    phi -= alpha * (phi - 9)
print(round(alpha, 4), round(phi, 4))      # 0.1264 11.0`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Switch boxes — stretch"}</H3>
<Prose>In half of all switch boxes pushing the handle turns the light up (+1), in the other half it turns it down (−1). A test push shows +1 or −1 plus chance with a spread of 0.5. (a) What is the best shared start <M>{"\\theta"}</M> for squared error? Is it a good answer for any box? (b) One test push shows 0.4. What do the best line and the best rule of any form answer?</Prose>
<details><summary>Hint</summary><Prose>For (b), compare how likely 0.4 is from a +1 box and from a −1 box. The ratio is <M>{"e^{2 \\cdot 0.4/0.25}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The mean, 0. It is wrong for every box: no box answers 0. A good <em>start</em> need not be a good <em>answer</em>; it is a place from which a little data takes you far. (b) The spread between boxes is 1, so the best line has the weight 1/(1 + 0.25) = 0.8 and answers 0.32. The chance of a +1 box is 1/(1 + e^(−3.2)) = 0.961, so the best rule answers 0.961 − 0.039 = 0.92. The line hesitates, the best rule has almost made up its mind. This is the bend of the runners in its strongest form.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two quiet apps — diagnosis"}</H3>
<Prose>Two teams learned start and trust from 5,000 past users with two walks each. Both logs look alike: the start settled near 12, the trust near 0, and new users are served hardly better than by the plain average. Each team also measured two spreads.</Prose>
<Table caption="From the logs" headings={['App', 'Learned trust', 'Spread between people', 'Spread of one person’s walks']} rows={[['A', '0.006', '0.2', '3'], ['B', '0.066', '1.5', '8']]} />
<Prose>Is something broken? What is going on in each app, and what would you advise?</Prose>
<details><summary>Hint</summary><Prose>Compute <M>{"K_0"}</M> for both. Then ask what twelve walks would change.</Prose></details>
<details><summary>Solution</summary><Prose>Nothing is broken. The best trusts are 0.009 and 0.066, and both loops found them closely. The reasons differ. In app A people are alike: the average is off by 0.04 in squared error, so there is nothing to gain. <M>{"K_0 = 225"}</M>. Advise A to use the average and stop. In app B people do differ, and the average costs 2.25, but single walks are so noisy that two of them say little: <M>{"K_0 = 28.4"}</M>. Advise B to collect more support walks, or cleaner ones. With twelve walks the best trust is 0.297 and the error falls from 2.25 to 1.58; for A twelve walks change 0.040 into 0.038.</Prose><Prose>We checked this with the two loops. For twelve walks they learned 0.064 for A (exact 0.051) and 0.315 for B (exact 0.297).</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Hospedales, Antoniou, Micaelli and Storkey (2021), <a href="https://arxiv.org/abs/2004.05439">Meta-Learning in Neural Networks: A Survey</a>. Sections 2 and 3 give the same problem in general form. What we call shared they write as ω, and the adapted model as θ.</li>
<li>Efron and Morris (1977), “Stein’s Paradox in Statistics”, Scientific American 236(5). The baseball batters, for a general reader.</li>
<li>Lilian Weng (2018), <a href="https://lilianweng.github.io/posts/2018-11-30-meta-learning/">Meta-Learning: Learning to Learn Fast</a>. A tour of the three kinds of method, with formulas.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Hospedales and colleagues (2021), <a href="https://arxiv.org/abs/2004.05439">arXiv 2004.05439</a>: definition, two levels, the three kinds of method, neighbours.</li>
<li>Finn, Abbeel and Levine (2017), <a href="https://arxiv.org/abs/1703.03400">Model-Agnostic Meta-Learning for Fast Adaptation of Deep Networks</a>, section 2: the inner step and the outer score on new samples of the same task.</li>
<li>Vinyals and colleagues (2016), <a href="https://arxiv.org/abs/1606.04080">Matching Networks for One Shot Learning</a>: comparing a query with the support set of its own task.</li>
<li>Franceschi and colleagues (2018), <a href="https://arxiv.org/abs/1806.04910">Bilevel Programming for Hyperparameter Optimization and Meta-Learning</a>: the strict two-level form and its stand-in by a few steps.</li>
<li>Grant and colleagues (2018), <a href="https://arxiv.org/abs/1801.08930">Recasting Gradient-Based Meta-Learning as Hierarchical Bayes</a>, section 3.1: stopping early acts as a normal prior in linear regression.</li>
<li>Bai and colleagues (2021), <a href="https://arxiv.org/abs/2010.05843">How Important is the Train-Validation Split in Meta-Learning?</a></li>
<li>Yin and colleagues (2020), <a href="https://arxiv.org/abs/1912.03820">Meta-Learning without Memorization</a>.</li>
<li>Finn and Levine (2018), <a href="https://arxiv.org/abs/1710.11622">Meta-Learning and Universality</a>: what one gradient step can approximate, with the conditions.</li>
<li>Baxter (2000), <a href="https://arxiv.org/abs/1106.0245">A Model of Inductive Bias Learning</a>: how many tasks, how many examples in each.</li>
<li>Schmidhuber, <a href="https://people.idsia.ch/~juergen/metalearning.html">page on metalearning</a>, with the 1987 thesis. He uses the word more narrowly than this lesson.</li>
<li>Sea temperatures: the <code>elnino</code> table of <a href="https://www.statsmodels.org/stable/datasets/generated/elnino.html">statsmodels</a>, from NOAA, public domain.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_meta_problem.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name the task, the family it is drawn from, the support and query sets and the shared and adapted parts of a new problem; work out how far to trust a few examples from two spreads; carry out an inner and an outer step by hand; say what goes wrong when the outer loop is scored on support examples, and what does not; tell who loses when others win on average; and describe the three kinds of method by what they share.</Prose>
<Prose>In one line: meta-learning uses many tasks to learn how to learn from a few examples, and it is judged on examples that the learner has not adapted to.</Prose>
<Prose>Lessons that continue from here: <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a> for tasks with classes, <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a> for keeping new tasks really new, and <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a> for the two loops with networks.</Prose>
</section>
</div> };
