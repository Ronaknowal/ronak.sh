import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { FloorsFigure, HideFigure, LearnersFigure, NotebookFigure, OneDogFigure, RivalFigure, SharesFigure, StairsFigure } from '../../components/lesson-labs/meta-pacbayes-reading-flow/MpbFigures.jsx';
import { GapsLab, KennelsLab, PriceLab } from '../../components/lesson-labs/meta-pacbayes-reading-flow/MpbLabs.jsx';
import { Table } from '../../components/lesson-labs/meta-pacbayes-reading-flow/MpbShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-pacbayes/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const problem = topic('meta-learning-problem-formulation'), concentration = topic('concentration-inequalities-hoeffding-bernstein-chernoff'), entropy = topic('entropy-cross-entropy-kl-divergence'), pac = topic('pac-learning-vc-dimension'), rademacher = topic('rademacher-complexity-generalization-bounds'), bayesian = topic('bayesian-meta-learning-bmaml-versa'), overfitting = topic('meta-overfitting-when-meta-learning-helps'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines');

export default { title: 'PAC-Bayes Bounds for Meta-Learning', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mpb-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Tasks, support sets and adaptation, as in Meta-Learning Problem Formulation; a promise about an error rate from independent examples, as in Concentration Inequalities (Hoeffding, Bernstein, Chernoff); KL divergence, as in Entropy, Cross-Entropy & KL Divergence.">Learn what a few past tasks with a few examples each allow you to promise about the next task, what every part of the promise costs, and when a plain check on hidden examples promises more.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 without the parts marked “Deeper”, and then section 9.</Prose>

<Prose>You run a boarding kennel. In its first week every new dog is walked eight times, and somebody notes how hard it rained and whether the dog went out or stayed in the doorway. A small program reads the eight notes and from then on tells the staff: this dog will go out in rain like today’s, or it will not. It has done this for a hundred dogs, and on the noted walks it errs in only one case out of ten. Now you want to print a promise for new owners: “After eight walks we predict your dog, and we err in at most … of 100 cases.” Which number may stand there? And will it impress anybody?</Prose>

<H2>{"1. A number to sign"}</H2>
<Prose>An honest promise has to say three things.</Prose>
<ul><li><strong>About what?</strong> About the error of the program <em>after</em> it has adapted to a dog’s eight walks.</li>
<li><strong>Averaged over what?</strong> Over new dogs from the same source, and over the walks they happen to get. It is not a statement about the one dog that arrives on Saturday.</li>
<li><strong>How sure?</strong> Your hundred dogs are partly luck. Another hundred would give another number. We ask that at most 5 of 100 kennels like yours sign a number that is too low. We write <M>{"\\delta = 0.05"}</M> for this chance of a false promise.</li></ul>
<Prose>There is one more test, and it has nothing to do with statistics. Somebody who tosses a coin errs in half of all cases and needs no walks to promise it. So <strong>a promise of 0.5 or more is worthless</strong>, however correct it is. We shall say so each time it happens, and it will happen often.</Prose>
<Prose>In the words of <a href={problem}>Meta-Learning Problem Formulation</a>, each dog is a task, its eight walks are the support set with <M>{"K = 8"}</M>, and the hundred earlier dogs are the past tasks. The program that turns eight walks into predictions is the learner.</Prose>
<Prose>To see whether a promise is true we must know the truth. So we invented the dogs. Rain has a strength from 1 to 6, all equally likely. Every dog has a <strong>limit</strong>: up to that strength it goes out, above it stays in. In 5 of 100 walks a dog does the opposite, for reasons of its own. Most dogs in our family have limit 3, and the limits 1 to 6 have the shares 10, 25, 40, 15, 5 and 5 percent.</Prose>
<Prose>Begin small. What can eight walks promise about <em>one</em> dog?</Prose>

<H2>{"2. One dog, eight walks"}</H2>
<Prose>Here is the notebook of one dog. A rule “limit <M>{"t"}</M>” predicts “goes out” when the rain is at most <M>{"t"}</M>. There are seven such rules, and below the walks you see how many errors each one makes.</Prose>
<NotebookFigure />
<Prose>The rule “limit 3” makes no error. Does it never err? Of course not. Even if 3 is the dog’s true limit, it errs in 5 of 100 walks. Eight walks were too few to show it.</Prose>
<Prose>Suppose that you had written down “limit 3” <em>before</em> the walks. Then the eight walks are a fair test, and <a href={concentration}>Hoeffding’s inequality</a> gives a promise. With <M>{"\\hat{R}"}</M> for the share of errors on the walks and <M>{"R"}</M> for the true error, a chance of at least <M>{"1 - \\delta"}</M> belongs to</Prose>
<Equation>{"R \\le \\hat{R} + \\sqrt{\\frac{\\ln(1/\\delta)}{2K}}"}</Equation>
<Prose>Here that is <M>{"0 + \\sqrt{3.00/16} = 0.433"}</M>. You can do better by asking directly: how large may the true error be, if eight walks without an error should still happen in at least 5 of 100 cases? Solve <M>{"(1 - R)^8 = 0.05"}</M> and get 0.312. Without errors that is the exact limit. With some errors on the walks we use a safe limit that is somewhat larger than the exact one, called Chernoff’s form: for one error in eight walks it gives 0.537, where the exact limit is 0.471. Its formula stands in the deeper part of section 4. We call it the <strong>sharper form</strong> and print it next to the square root from now on. The square root is easier to take apart; of these two, the sharper form is the one to use.</Prose>
<Prose>But you did not write down “limit 3” beforehand. You chose it <em>because</em> it made no error. Among seven rules one will often look good by luck. The choice has to be paid for.</Prose>

<H2>{"3. Pay for choosing"}</H2>
<Prose>The plain way is a list. Write down all seven rules before the walks and give each of them a seventh of the 5%. Then all seven promises hold together, and you may pick any rule you like. (This is the union bound.) In the formula, <M>{"\\ln(1/\\delta)"}</M> becomes <M>{"\\ln(7/\\delta)"}</M>:</Prose>
<Equation>{"0 + \\sqrt{\\frac{\\ln 7 + \\ln 20}{16}} = 0.556"}</Equation>
<Prose>Worthless: a coin does as well. The sharper form gives 0.461, hardly better.</Prose>
<Prose>There is a second way to pay, and it is the one that will carry us to many dogs. Our program does not really pick one rule. It spreads its belief: much on limit 3, a little on 2 and 4. Write such <strong>shares</strong> down twice:</Prose>
<ul><li><M>{"\\pi"}</M>, the shares <em>before</em> the walks. Papers call them the <strong>prior</strong>.</li>
<li><M>{"\\rho"}</M>, the shares <em>after</em> the walks. Papers call them the <strong>posterior</strong>.</li></ul>
<Prose>For each prediction the program draws a rule from its shares and follows it. And the price is how far the shares have moved, measured by the <a href={entropy}>KL divergence</a>:</Prose>
<Equation>{"\\text{price} = \\mathrm{KL}(\\rho\\,\\|\\,\\pi) = \\sum_{t} \\rho(t)\\,\\ln\\frac{\\rho(t)}{\\pi(t)}"}</Equation>
<Prose>If all shares end on limit 3, only one term is left: <M>{"\\ln(1/\\pi(3))"}</M>. From even shares the price is <M>{"\\ln 7 = 1.95"}</M>. From shares that already lay near 3 it is 0.27. A small change of mind is cheap.</Prose>
<SharesFigure />
<Prose>With this price the promise reads as follows. With a chance of at least <M>{"1 - \\delta"}</M>, for <em>all</em> shares <M>{"\\rho"}</M> at once,</Prose>
<Equation>{"R(\\rho) \\le \\hat{R}(\\rho) + \\sqrt{\\frac{\\mathrm{KL}(\\rho\\|\\pi) + \\ln(2\\sqrt{K}/\\delta)}{2K}}"}</Equation>
<Prose>This is a <strong>PAC-Bayes bound</strong>, in the form that Maurer proved in 2004. (PAC stands for “probably approximately correct”; <a href={pac}>PAC Learning & VC Dimension</a> explains the name.) It needs four things. The walks are independent and come from this dog. Each error counts between 0 and 1. The shares before were fixed without looking at these walks. And the promise is about a rule <em>drawn</em> from the shares after.</Prose>
<Prose>Notice what it does not need: the shares before do not have to be <em>right</em>. Bad ones cost more, but the promise stays true. In <a href={bayesian}>Bayesian Meta-Learning (BMAML, VERSA)</a> a prior says what you believe. Here it only sets prices.</Prose>
<Prose>Now our dog. All shares on limit 3, from even shares: <M>{"\\sqrt{(1.95 + 4.73)/16} = 0.646"}</M>, sharper 0.566. Both are worthless, and both are <em>worse</em> than the plain list with 0.556 and 0.461. Why bother with shares, then?</Prose>
<Prose>For one rule picked out of seven, do not bother. The list is cheaper, because the shares carry a larger logarithm, 4.73 in place of 3.00. Shares pay off in three other cases. The shares after may stay spread out: even shares and a mild trust in the walks cost 0.69 and not 1.95, though the errors on the walks rise a little. The list may have no end, like all settings of a neural network. And, most important here, there may be many dogs. Then the large logarithm is paid <em>once</em>, and each dog adds only its own price.</Prose>
<Prose>In the lab, the dog is the one from the notebook. “Trust” says how strongly the program follows the walks: each wrong prediction divides the share of a rule by <M>{"e^{\\beta}"}</M>, where <M>{"\\beta"}</M> is the trust. (In <a href={problem}>Meta-Learning Problem Formulation</a> trust was a weight between 0 and 1. Here it can be any number from 0 up.) The square root stays above the coin here, whatever you do. Can you get the sharper form below it?</Prose>
<PriceLab />
<Prose>With trust 0 nothing moves and nothing is paid. The promise is bad all the same: eight walks are eight walks. The best you can do is to have the shares sharply around 3 before you begin. But how could you know that? For this dog alone you cannot. The other dogs know.</Prose>

<H2>{"4. The same trick, one floor up"}</H2>
<Prose>Most dogs have a limit near 3. So a hundred past dogs can tell you which shares before are good for the next one. They can also tell you how much trust eight walks deserve. A pair of the two, shares before and a trust, is one <strong>learner</strong>.</Prose>
<Prose>You know by now that choosing has to be paid for. We use the plain way again: before the first dog arrives, write a list of learners. Ours has <M>{"G = 174"}</M>. The shares before are even, or lie more or less sharply around one of the limits 0 to 6, and the trust is 0, 1, 2, 4, 8 or 16. (In trial runs the list had 110 learners and the best one stood at its edge, so we lengthened it once, before the final runs.) After the hundred dogs, pick any learner from the list. The price of that choice is <M>{"\\ln G = 5.16"}</M>, once for the whole kennel.</Prose>
<FloorsFigure />
<Prose>Which error do you know? The error on the noted walks, <M>{"\\hat{R}"}</M>, averaged over the past dogs. Which one do you want? The error for new dogs, <M>{"R"}</M>. Between them lie <strong>two gaps</strong>.</Prose>
<ol><li><strong>Few walks for each dog.</strong> The learner has adapted to the very walks that it is marked on. On other walks of the <em>same</em> dogs it would err more often.</li>
<li><strong>Few dogs.</strong> You picked the learner because it suited <em>these</em> hundred dogs. Other dogs would suit it a little less.</li></ol>
<Prose>Each gap gets its own square root. Half of the 5% goes to each; we fixed that beforehand, and another division would only change a logarithm. With <M>{"N_{\\text{task}}"}</M> past dogs, <M>{"K"}</M> walks each, and <M>{"\\text{price}_i"}</M> for what dog <M>{"i"}</M> cost:</Prose>
<Equation>{"\\begin{aligned} R \\le \\hat{R} &+ \\underbrace{\\sqrt{\\frac{\\sum_i \\text{price}_i + \\ln G + \\ln\\frac{4\\sqrt{N_{\\text{task}} K}}{\\delta}}{2\\,N_{\\text{task}} K}}}_{\\text{gap one: few walks}} \\\\ &+ \\underbrace{\\sqrt{\\frac{\\ln G + \\ln\\frac{4\\sqrt{N_{\\text{task}}}}{\\delta}}{2\\,N_{\\text{task}}}}}_{\\text{gap two: few dogs}} \\end{aligned}"}</Equation>
<Prose>Read it slowly. The first root counts <em>walks</em>, 800 of them, and pays for every dog. The second counts <em>dogs</em>, only 100, and pays for the choice of the learner alone. In both the third part is the price of being 95% sure.</Prose>
<Prose>Take a mild learner: shares before loosely around 3, trust 1. After a hundred dogs it looks like this.</Prose>
<StairsFigure />
<Prose>The promise is 0.532, which is worthless; the sharper form, 0.485, is next to nothing. The truth is 0.142. We can tell because we made the dogs up; the kennel cannot. The first gap is really 0.043 and we had to allow 0.190. The second is really about zero and we had to allow 0.243.</Prose>
<Prose>What does each number do?</Prose>
<Table caption="The numbers in the promise" headings={['More of …', 'does this', 'and leaves this']} rows={[
  [<>past dogs, <M>{"N_{\\text{task}}"}</M></>, 'closes gap two', <>gap one stops at <M>{"\\sqrt{\\text{average price}/(2K)}"}</M></>],
  [<>walks for each dog, <M>{"K"}</M></>, 'closes gap one', 'gap two as it was'],
  ['price of a dog', 'opens gap one: the learner follows eight walks more closely', 'gap two as it was'],
  [<>learners on the list, <M>{"G"}</M></>, 'opens both gaps, but only by a logarithm', 'the prices of the dogs'],
  [<>accepted chance of a false promise, <M>{"\\delta"}</M></>, 'hardly anything: from 5% to 50% the sharper promise falls from 0.485 to 0.456', 'nearly all of both gaps']]} />
<Prose>The promise needs this: past dogs and new dogs are drawn independently from one source; the walks of a dog are independent; an error counts between 0 and 1; the list and the shares on it were written down before the first dog; and new dogs are treated by the same recipe with the same eight walks.</Prose>
<Prose>One pair of words you will meet in papers. They allow shares over the learners as well: a <strong>hyper-prior</strong> before the past tasks and a <strong>hyper-posterior</strong> after them. An even list from which one is picked, with its price <M>{"\\ln G"}</M>, is the simplest case.</Prose>

<div className="mpb-branch">
<p className="mpb-branch-head"><strong>Deeper: why the bound is true.</strong> You can go on with section 5 and lose nothing.</p>
<Prose><strong>A lemma for one rule.</strong> Take <M>{"n"}</M> independent observations, each wrong with the chance <M>{"R"}</M>, and let <M>{"\\hat{R}"}</M> be the share of wrong ones. Write <M>{"\\mathrm{kl}(a\\|b)"}</M> for the KL divergence between two coins with the chances <M>{"a"}</M> and <M>{"b"}</M>. Then</Prose>
<Equation>{"\\begin{aligned}\\mathbb{E}\\, e^{\\,n\\,\\mathrm{kl}(\\hat{R}\\|R)} &= \\sum_{k=0}^{n} \\binom{n}{k} \\left(\\tfrac{k}{n}\\right)^{k} \\left(1 - \\tfrac{k}{n}\\right)^{n-k} \\\\ &\\le 2\\sqrt{n}\\end{aligned}"}</Equation>
<Prose>The true <M>{"R"}</M> has cancelled in every term. For <M>{"n = 8"}</M> the sum is 4.25 and the limit 5.66. Maurer proved the limit from 8 on; for 1 to 7 you can add up the terms, and we did. Errors between 0 and 1 are no worse than yes or no, by his lemma 3.</Prose>
<Prose><strong>All rules together.</strong> Average the lemma over rules drawn from <M>{"\\pi"}</M>. The two averages may change places, but only because <M>{"\\pi"}</M> does not depend on the walks. By Markov’s inequality, with a chance of at least <M>{"1 - \\delta"}</M>,</Prose>
<Equation>{"\\mathbb{E}_{h \\sim \\pi}\\, e^{\\,n\\,\\mathrm{kl}(\\hat{R}(h)\\|R(h))} \\le \\frac{2\\sqrt{n}}{\\delta}"}</Equation>
<Prose><strong>Change of shares.</strong> For any <M>{"\\rho"}</M> and any function <M>{"f"}</M> of a rule, Jensen’s inequality gives</Prose>
<Equation>{"\\begin{aligned}\\ln \\mathbb{E}_{\\pi}\\, e^{f} &= \\ln \\mathbb{E}_{\\rho}\\left[\\tfrac{\\pi}{\\rho}\\, e^{f}\\right] \\\\ &\\ge \\mathbb{E}_{\\rho} f - \\mathrm{KL}(\\rho\\|\\pi)\\end{aligned}"}</Equation>
<Prose>Here the price appears, for every <M>{"\\rho"}</M> at once. Put <M>{"f = n\\,\\mathrm{kl}"}</M>. Since kl is convex, the average can move inside:</Prose>
<Equation>{"\\mathrm{kl}\\big(\\hat{R}(\\rho)\\,\\|\\,R(\\rho)\\big) \\le \\frac{\\mathrm{KL}(\\rho\\|\\pi) + \\ln(2\\sqrt{n}/\\delta)}{n}"}</Equation>
<Prose>The largest <M>{"R"}</M> that satisfies this is the sharper form. With <M>{"\\mathrm{kl}(a\\|b) \\ge 2(a - b)^2"}</M> it turns into the square root. For one rule named beforehand no price is due, and Chernoff’s bound is a little tighter: with a chance of at least <M>{"1 - \\delta"}</M>, the true error <M>{"R"}</M> is at most the largest value that satisfies <M>{"\\mathrm{kl}(\\hat{R}\\|R) \\le \\ln(1/\\delta)/K"}</M>. This promises only an upper limit, which is all we need. That is the sharper form of section 2. For a rule picked from a list of seven, <M>{"\\delta/7"}</M> takes the place of <M>{"\\delta"}</M>.</Prose>
<Prose><strong>Gap two.</strong> Use the lemma with dogs as observations. For a fixed learner, the true errors after adapting to dog 1, dog 2 and so on are independent numbers between 0 and 1, and their mean is <M>{"R"}</M>. So <M>{"n = N_{\\text{task}}"}</M>, and the “rules” are the learners.</Prose>
<Prose><strong>Gap one.</strong> Now hold the dogs fixed and use all <M>{"n = N_{\\text{task}} K"}</M> walks. The choice is the learner <em>and</em> one rule for each dog. The price of such a joint choice is the sum of the single prices. One point needs care: walks of different dogs have different chances of an error. But moving two chances together while their sum stays the same can only raise the average of a convex function of the count, so equal chances, as in the lemma, are the worst case. Give each gap half of <M>{"\\delta"}</M>, and <M>{"2\\sqrt{n}/\\delta"}</M> becomes <M>{"4\\sqrt{n}/\\delta"}</M>.</Prose>
<Prose><strong>The general form.</strong> With shares <M>{"\\bar\\pi"}</M> over the learners before and <M>{"\\bar\\rho"}</M> after, and <M>{"\\pi_g"}</M> for the shares before of learner <M>{"g"}</M>, replace <M>{"\\ln G"}</M> by <M>{"\\mathrm{KL}(\\bar\\rho\\|\\bar\\pi)"}</M> in both roots and the prices by</Prose>
<Equation>{"\\mathbb{E}_{g \\sim \\bar\\rho} \\sum_i \\mathrm{KL}(\\rho_i\\|\\pi_g)"}</Equation>
<Prose><M>{"R"}</M> and <M>{"\\hat{R}"}</M> are then averages over learners drawn from the shares after, <M>{"\\bar\\rho"}</M>. The bound holds for all <M>{"\\bar\\rho"}</M> at once. It even holds for every choice of the shares after, so in gap one the trust need not be paid for: <M>{"\\ln 29"}</M>, for the 29 different shares before, would do. For the mild learner that turns 0.485 into 0.482.</Prose>
<Prose><strong>Relatives in the papers.</strong> The two steps go back to Pentina and Lampert (2014). Amit and Meir (2018) give square roots, one for each past task, and average them. The closest relative is theorem 3.2 of Zakerinia, Behjati and Lampert (2024). There the average over learners stands outside the first root, and the first root pays for the choice of the prior only. Ours is proved above and is not copied from them. For one learner picked from our list it is slightly smaller; for spread shares neither is always smaller.</Prose>
<p className="mpb-branch-end">End of the deeper part.</p>
</div>

<H2>{"5. What a hundred dogs buy"}</H2>
<Prose>We drew many kennels of each size. Each one picks from the list the learner with the lowest promise and signs it. These are the numbers in the middle of the crowd.</Prose>
<Table caption="Median over 2,000 kennels (1,000 kennels for 1,000 dogs), eight walks for each dog" headings={['Past dogs', 'Promise, square root', 'Promise, sharper form', 'True error of the learner picked by the sharper form', 'Worth something?']} rows={[
  ['5', '1.51', '0.99', '0.11', 'worthless'], ['10', '1.14', '0.93', '0.11', 'worthless'], ['20', '0.88', '0.79', '0.11', 'worthless'], ['50', '0.64', '0.60', '0.11', 'worthless'],
  ['100', '0.51', '0.48', '0.14', 'next to nothing; square root worthless'], ['200', '0.42', '0.39', '0.18', 'a little'], ['1,000', '0.29', '0.27', '0.18', 'yes']]} />
<Prose>That is the answer to “a handful”. With five or ten past tasks the promise is correct and worthless. A bound of 1 or more, like the first one, even allows more errors than there are cases. Papers call that <strong>vacuous</strong>, which means empty, and everything below 1 “non-vacuous”. Do not be impressed by that word alone: 0.93 is non-vacuous.</Prose>
<Prose>Which gap stands in the way? That depends on the learner. Set the numbers yourself.</Prose>
<GapsLab />
<Prose>Try the strong learner with 5,000 dogs. More dogs no longer help it, because it pays a high price for each. Give every dog 64 walks, and the promise drops. Now go down to 10 dogs with 128 walks: no number of walks closes the second gap.</Prose>
<H3>{"The best promise is not the best learner"}</H3>
<Prose>Something in the table looks wrong. With more dogs, the true error of the picked learner goes <em>up</em>, from 0.11 to 0.18. Here are all 174 learners after 1,000 dogs.</Prose>
<LearnersFigure />
<Prose>The lowest promise, 0.270, belongs to “limit 3 for every dog”. It does not adapt, so it pays nothing for the dogs, and its true error is 0.178. The best learner errs in only 0.085 of the cases. Its promise is 0.489, because its shares move a lot for each dog and eight walks do not pay for that. Even with endless dogs its promise would stay at 0.408.</Prose>
<Prose>With up to 20 dogs this did not happen in our kennels: every pick adapted. The parts that are the same for all learners are then large, and a large root grows only slowly when the price of adapting is added. The sharper form begins to pick learners that do not adapt at about 100 dogs (32% of the kennels). The square root begins sooner: 66% at 50 dogs. So keep apart: the bound tells you what you may <em>sign</em>. It does not tell you which learner is <em>best</em>.</Prose>
<Prose><strong>Deeper: more walks for each dog.</strong> At 1,000 dogs the pick changes with <M>{"K"}</M>. The sharper form chooses no adapting at 4 and 8 walks and starts to adapt at 16.</Prose>
<Table caption="Learner with the lowest promise (sharper form) for 1,000 dogs" headings={['Walks for each dog', 'Trust of the pick', 'Promise', 'True error of the pick', 'Lowest true error on the list']} rows={[['4', '0', '0.280', '0.177', '0.116'], ['8', '0', '0.270', '0.178', '0.085'], ['16', '1', '0.257', '0.095', '0.062'], ['32', '1', '0.209', '0.061', '0.052'], ['64', '1', '0.172', '0.051', '0.050']]} />
<Prose>So far you have taken our word that the promises hold. Do they?</Prose>

<H2>{"6. Ten thousand kennels"}</H2>
<Prose>We drew 10,000 kennels with a hundred dogs each and compared every signed promise with the truth. <strong>None was broken.</strong> Nor was any in the 13,000 kennels behind the table. With 95% confidence, 0 of 10,000 means a chance below 0.03%, where 5% were allowed.</Prose>
<Prose>Is that good news? Only half. It shows that the bound is far too careful. And it is a weak test: a promise this loose would hide a mistake in the formula as well. That the bound is true rests on the proof. To check our <em>counting</em> we need a tight promise, one that really breaks in nearly 5% of the kennels.</Prose>
<Prose>Take one learner only, fixed beforehand: “limit 3 for every dog”, with the true error 0.1775. It never looks at the walks, so every walk is a fair test for it. Use <strong>one walk of each dog</strong>. Then a hundred dogs are a hundred independent yes-or-no answers, and the exact upper limit for such a count is known (<code>binomtest</code> in SciPy computes it). Its chance of being broken can be added up exactly: 4.5% with a hundred dogs, 4.7% with a thousand. That is what an honest 95% looks like.</Prose>
<Prose>Now a tempting step. Each dog has eight walks. Why not count all 800? Watch what happens.</Prose>
<KennelsLab />
<Prose>With one vote for each walk the promises look best and break most. In 40,000 kennels 9.7% were broken (95% interval 9.5 to 10.0%), about twice what was allowed. With 50 walks for each dog it is 26.4% (26.0 to 26.8%), and a thousand dogs with 50 walks do no better: 26.0% (25.5 to 26.4%).</Prose>
<Prose>The walks of one dog are not independent answers to a question about <em>dogs</em>. If a dog has limit 6, all its walks say so together. More walks tell you more about this dog, not about how many such dogs there are. <strong>For a promise about new tasks, the task is the unit: one dog, one vote.</strong> This is also why gap two counts dogs.</Prose>
<FlowCheck prompt="A colleague tests a few-shot method on 5 new languages with 2,000 sentences each and reports an interval from 10,000 independent sentences. What is wrong?"><Prose>If the claim is about new languages, there are five votes, not 10,000. The interval is honest only for a claim about these five languages.</Prose></FlowCheck>
<Prose>The learner that does not adapt was easy to test. But that test had a virtue that we can borrow: nobody was marked on a walk that they had already seen.</Prose>

<H2>{"7. The plain rival: hide one walk"}</H2>
<Prose>Take a past dog and hide one of its eight walks. Let the learner adapt to the other seven and predict the hidden one. Do this for each of the eight in turn and average. That gives <em>one</em> number for this dog.</Prose>
<HideFigure />
<Prose>Average these numbers over the past dogs and call the result <M>{"\\hat{R}_{\\text{hide}}"}</M>. The dogs are independent, and each number has, on average, exactly the error that this learner has on new dogs after seven walks. So the first gap is <em>gone</em>: nothing was marked on a walk it had adapted to. What remains is a choice from a list with <M>{"N_{\\text{task}}"}</M> votes, as in section 3:</Prose>
<Equation>{"R \\le \\hat{R}_{\\text{hide}} + \\sqrt{\\frac{\\ln G + \\ln(1/\\delta)}{2\\,N_{\\text{task}}}}"}</Equation>
<Prose>We use its sharper form and let the same kennels sign again, with the same list and the same 5%.</Prose>
<RivalFigure />
<Table caption="The same kennels, two ways to promise (sharper forms, medians)" headings={['Past dogs', 'Bound: promise', 'Bound: true error of its pick, 8 walks', 'Hidden walk: promise', 'Hidden walk: true error of its pick, 7 walks']} rows={[['5', '0.99', '0.11', '0.87', '0.10'], ['10', '0.93', '0.11', '0.68', '0.10'], ['20', '0.79', '0.11', '0.50', '0.09'], ['50', '0.60', '0.11', '0.33', '0.09'], ['100', '0.48', '0.14', '0.25', '0.09'], ['200', '0.39', '0.18', '0.19', '0.09'], ['1,000', '0.27', '0.18', '0.13', '0.09']]} />
<Prose>The hidden walk promised less error than the bound in <em>every</em> kennel at every size, and it picked the better learner. For a handful of dogs it is worthless too: 0.68 at ten dogs, and at twenty it only draws level with the coin. From fifty dogs on it says something. None of its promises was broken either.</Prose>
<Prose>One thing is not quite equal. The rival’s promise is for a learner that has seen <strong>seven</strong> walks, not eight. For the best learner on the list that is a true error of 0.091 and not 0.085. So print “after seven walks”. If you let new dogs have eight, that will hardly do harm, but the promise does not cover it.</Prose>
<Prose>A second plain way is to pick the learner on half of the dogs and to count hidden walks on the other half. Then the choice is free, because the second half did not take part in it. In our kennels its median promise was a little lower at every size: 0.22 at a hundred dogs.</Prose>
<CodeBlock language="python" filename="the two promises, shortened from bounds.py">{`# seen: errors on the noted walks
# paid: average price of a dog
def bound(seen, paid, tasks, walks,
          learners, delta):
    n = tasks * walks
    pick = log(learners)
    one = tasks * paid + pick
    one += log(4 * sqrt(n) / delta)
    two = pick
    two += log(4 * sqrt(tasks) / delta)
    # sharper form, gap after gap
    half = largest_error(seen, one / n)
    return largest_error(half, two / tasks)

def hidden_walk(wrong, tasks,
                learners, delta):
    room = log(learners / delta) / tasks
    return largest_error(wrong, room)`}</CodeBlock>
<Prose>If a held-out example does so well, what is the bound good for?</Prose>

<H2>{"8. Deeper: when a loose bound still helps"}</H2>
<Prose><strong>As a shopping list.</strong> This is its main use. The two roots tell you which kind of data is missing before you collect any. If gap two is the wide one, watching the old dogs for longer will not close it; go and find new dogs. If gap one is wide, a hundred more dogs change little.</Prose>
<Prose><strong>As a warning.</strong> The bound names what makes a promise expensive: a learner that moves far from its shares before, on few examples. The same thing lets a learner overfit. Several methods therefore add such a price to their training loss. Whether that helps is a question for a test, as section 5 has shown. <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> looks at the overfitting itself.</Prose>
<Prose><strong>When little can be spared.</strong> Hiding a walk from past dogs costs little, because there are many dogs. But suppose that you owe a promise about <em>one</em> new dog, from its own walks. Then you can keep back a part of them, or use all and pay with the one-dog bound of section 3. We let both ways choose their settings on other dogs and then compared them.</Prose>
<Table caption="One dog alone: mean promise and mean true error over 40,000 dogs" headings={['Walks', 'All walks, bound: promise', 'All walks: true error', 'Split: promise', 'Split: true error']} rows={[['10', '0.53', '0.082', '0.55', '0.137'], ['20', '0.38', '0.059', '0.37', '0.102'], ['40', '0.27', '0.052', '0.24', '0.071'], ['80', '0.20', '0.050', '0.16', '0.055']]} />
<Prose>With 10 or 20 walks the promises are about equally good (and at 10 both are worthless). With more walks the split promises less error. But the learner that used all walks errs less in every row, because it has learned from more. That is the honest case for the bound: with few examples it lets you learn from all of them and still sign something.</Prose>
<Prose>Foong and colleagues (2021) asked the same question with 30 to 60 examples and learned both the prior and the form of the bound, to make it as tight as they could. PAC-Bayes came level with the common Chernoff limit on held-out data. The exact limit on held-out data was still better.</Prose>
<Prose><strong>With real networks.</strong> The numbers there are better than you may expect, and need care:</Prose>
<Table caption="Published bounds (read on 25 December 2026)" headings={['Study', 'Data', 'Bound', 'Error or loss on test data']} rows={[
  ['Dziugaite and Roy (2017), one task', 'two-class MNIST, networks with random weights', '0.161 to 0.223', 'error about 0.034'],
  ['Zakerinia and colleagues (2024)', 'a small two-class family of tasks', 'below 1 from 10 tasks on; earlier bounds above 1 for fewer than 20', 'not compared here'],
  ['Farid and Majumdar (2021)', 'two-class tasks, 10,000 past tasks with 10 examples, 500 more for the prior', '0.221; earlier bounds 0.342 and, without a guarantee, 1.05', 'loss about 0.166']]} />
<Prose>The first bound is far from the truth and still far below a coin. The authors knew of no such bound before for networks with more weights than examples. The last row shows a <em>loss</em> scaled to lie between 0 and 1 and not a share of errors, so our coin line does not apply to it. The 1.05 in that row was computed without a correction that the other two include. The authors say that it therefore carries no guarantee, and that it would be similar with the correction. And look at the counts: ten thousand past tasks are not a handful.</Prose>

<H2>{"9. When the promise is void, and what to sign"}</H2>
<Prose>A promise can be loose and true. It can also be tight and void, if one of its conditions is broken. Three ways to do it:</Prose>
<Prose><strong>Look first, choose the prior later.</strong> Imagine a dog that decides by tossing a coin, so every rule errs in half of all cases. Let the rules be all 64 tables that say “goes” or “stays” for each strength of rain. Somebody picks the table that fits eight walks best and claims: “these were my shares before, so I pay nothing.” Of 400,000 such promises 11.0% were broken (95% interval 10.9 to 11.1%). Those who paid <M>{"\\ln 64"}</M> broke none.</Prose>
<Prose><strong>Meet other dogs.</strong> Our kennel with 1,000 dogs may sign 0.27 for “limit 3 for every dog”. Now a breeder of Newfoundlands moves in next door, and only dogs with limit 6 arrive. The true error is 0.50. No sum over past dogs can warn you; “from the same source” was the first condition on the list. A learner that adapts suffers much less here: 0.107. <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> is about such cases.</Prose>
<Prose><strong>Read an average as a promise to one dog.</strong> This is the most common way. Look at who bears the errors:</Prose>
<OneDogFigure />
<Prose>With “limit 3 for all”, the many dogs with limit 3 are served almost perfectly and the few with limit 6 no better than by a coin. The average hides that. The best learner spreads its errors more evenly, but an average it remains.</Prose>
<Prose>So what may stand on your leaflet? You have a hundred past dogs with eight walks each. The bound over tasks would let you print 48 of 100, which is true and not worth the ink. Hide one walk of each dog instead, and a typical kennel can sign:</Prose>
<Prose><em>“After seven walks our program predicts whether a dog goes out in the rain. Averaged over new dogs like those we have had, it errs in at most 25 of 100 cases. We state such numbers by a method that is wrong at most once in twenty times.”</em></Prose>
<Prose>The truth is 9 of 100. You cannot print that, because a hundred dogs do not prove it. And with a handful of dogs, print nothing yet. Say what you have seen, and collect more <em>dogs</em>.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds every promise as a function, the second the world and the exact errors. The many kennels, their output and the tests are listed in the <a href={files + 'README.md'}>README</a>. For one vote per task you need no program of ours: <code>scipy.stats.binomtest(wrong, n, alternative="less").proportion_ci(0.95).high</code> gives the exact limit. We know of no common library that offers the bound over tasks.</Prose>
<Program file="bounds.py" />
<Program file="dogs.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper and a calculator. Use the square-root forms.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which sentence did they prove? — warm-up"}</H3>
<Prose>A firm learns from 300 lifts how to tell, after ten rides, whether a lift door needs repair. It proves an error of at most 0.23 with 95% confidence. Which reading is right? (a) For 95 of 100 new lifts the error is at most 0.23. (b) The chance that your lift is judged wrongly is at most 0.05. (c) Averaged over new lifts from the same source, the error is at most 0.23; the way in which the number was found fails for at most 5 of 100 collections of 300 lifts. (d) The error will be about 0.23.</Prose>
<details><summary>Hint</summary><Prose>Ask of each sentence what is averaged and what is random.</Prose></details>
<details><summary>Solution</summary><Prose>(c). Sentence (a) turns an average into a statement about single lifts. Sentence (b) confuses the confidence with the error rate. Sentence (d) reads a limit as an estimate; the true error is usually much lower.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The kettle timer — core"}</H3>
<Prose>A timer predicts whether the water boils within two minutes, by one of four rules A to D. On 50 trials rule B errs three times, fewer than the others, and you put all shares on B. Compute the promise for one kettle (<M>{"\\delta = 0.05"}</M>) if the shares before were (a) even, (b) 0.7 on B, (c) 0.1 on B. (d) What does the plain list of four promise? (e) Which of the four promises is false because its shares before were wrong?</Prose>
<details><summary>Hint</summary><Prose>With all shares on one rule the price is <M>{"\\ln(1/\\pi(B))"}</M>. And <M>{"\\ln(2\\sqrt{50}/0.05) = 5.64"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The error on the trials is 0.06. (a) Price 1.39: 0.06 + √(7.03/100) = 0.325. (b) Price 0.36: 0.305. (c) Price 2.30: 0.342. (d) 0.06 + √(ln 80/100) = 0.269, the best of the four, because only one rule is used. (e) None. A bad guess costs 0.037 more than the good one and breaks nothing, as long as it was made before the trials.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Couriers for sale — core"}</H3>
<Prose>A parcel service wants to predict late deliveries for a new courier. It can buy records of 40 couriers with 50 trips each, or of 400 couriers with 5 trips each. It will pick one of 20 learners listed beforehand. Compute both gaps for both offers, once if a courier costs 0.2 on average and once if the price is 3. Which offer is better, and is the promise worth anything if the errors on the noted trips are 0.05?</Prose>
<details><summary>Hint</summary><Prose>Both offers have 2,000 trips. So in gap one only the sum of the prices differs, and gap two does not depend on the price at all.</Prose></details>
<details><summary>Solution</summary><Prose>Gap two is 0.340 for 40 couriers and 0.114 for 400. Gap one at the price 0.2: 0.069 and 0.151. Together 0.409 against 0.265, so buy many couriers; with the 0.05 the promise is 0.315. Gap one at the price 3: 0.181 and 0.550. Together 0.521 against 0.664. Now fewer couriers with more trips are better, but both promises are worthless. A learner that adapts strongly needs trips; a cautious one needs couriers.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. How many fresh tasks? — core"}</H3>
<Prose>A finished learner is tried on 60 fresh tasks, with one unseen example from each, and errs on 9. It was fixed before the test. What may you promise with 95% confidence? How many fresh tasks would bring the margin down to 0.05?</Prose>
<details><summary>Hint</summary><Prose>One rule named beforehand, with tasks as votes.</Prose></details>
<details><summary>Solution</summary><Prose>0.15 + √(3.00/120) = 0.308. For a margin of 0.05 you need <M>{"\\ln 20/(2 \\cdot 0.05^2) = 599.1"}</M>, so 600 tasks. Taking more examples from the same 60 tasks does not replace them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three reports — diagnosis"}</H3>
<Prose>Each report has one fault. Name it, say whether the number is void or only badly described, and give the smallest repair. (a) “Our prior was centred on the average of the trained weights of the same 80 tasks from which the bound was computed. The KL is tiny.” (b) “We used 300 tasks: 100 time windows from each of three machines. The bound promises 0.12 for new machines.” (c) “We computed a separate 95% promise for each of 20 methods, on the same fresh tasks. The best says 0.18, with 95% confidence.”</Prose>
<details><summary>Hint</summary><Prose>What was fixed before the data? What is the unit? How many promises were made?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Void. The prior has seen the data that it is priced on. Repair: compute it on some tasks and the bound on the others. (b) Void for new machines: windows of one machine share the machine, so there are three votes. Repair: promise only for new windows of these three machines, if the windows are independent, or find more machines. (c) The confidence is wrong, since the best of 20 was picked. Repair: use <M>{"\\delta/20"}</M> for each, which costs only a logarithm.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Spread instead of picking — coding, stretch"}</H3>
<Prose>Do not pick one learner. Hide a walk for each dog as in section 7, take the eight learners with the lowest score, and give them equal shares. The price over the list falls from <M>{"\\ln 174 = 5.16"}</M> to <M>{"\\ln(174/8) = 3.08"}</M>. Compute the sharper bound over tasks for the one best and for the eight, with 20, 100 and 1,000 dogs. Does spreading help? Then try the same with the hidden walk itself.</Prose>
<details><summary>Hint</summary><Prose>Average the errors and the prices of the eight learners first, then put them into the general form at the end of section 4. For the hidden walk, note that shares carry the logarithm <M>{"\\ln(2\\sqrt{N_{\\text{task}}}/\\delta)"}</M> and a list only <M>{"\\ln(1/\\delta)"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>We ran 1,000 kennels for each size. For the bound, spreading helps a little: the median promise falls from 0.925 to 0.863 with 20 dogs, from 0.677 to 0.631 with 100 and from 0.489 to 0.468 with 1,000, and it is lower in 90 to 96% of the kennels. It is still worthless up to 100 dogs. The true error rises slightly, from 0.085 to 0.090 with 100 dogs, because the other seven are a little worse than the best. For the hidden walk, spreading makes the promise worse: 0.247 becomes 0.265 with 100 dogs. There the shares save 2.08 on the list but bring in <M>{"\\ln(2\\sqrt{100}) = 3.00"}</M>, which the list did not have to pay. (The program is <a href={files + 'practice_spread.py'}>practice_spread.py</a>.)</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Pierre Alquier, <a href="https://arxiv.org/abs/2110.11216">User-friendly introduction to PAC-Bayes bounds</a>. Section 2 proves a first bound step by step; section 3 compares the forms.</li>
<li>Foong, Bruinsma, Burt and Turner (2021), <a href="https://arxiv.org/abs/2106.03542">How Tight Can PAC-Bayes be in the Small Data Regime?</a> The fairest comparison with held-out data that we know.</li>
<li>For one task and other ways to measure how rich a list of rules is: <a href={rademacher}>Rademacher Complexity & Generalization Bounds</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Maurer (2004), <a href="https://arxiv.org/abs/cs/0411099">A Note on the PAC Bayesian Theorem</a>: theorem 1, lemma 3 and the bound with <M>{"\\ln(2\\sqrt{n}/\\delta)"}</M>.</li>
<li>Pentina and Lampert (2014), <a href="https://arxiv.org/abs/1311.2838">A PAC-Bayesian Bound for Lifelong Learning</a>, theorem 1.</li>
<li>Amit and Meir (2018), <a href="https://arxiv.org/abs/1711.01244">Meta-Learning by Adjusting Priors Based on Extended PAC-Bayes Theory</a>, theorem 2. The denominators there are <M>{"2(m_i - 1)"}</M> and <M>{"2(n - 1)"}</M>, with <M>{"n"}</M> tasks and <M>{"m_i"}</M> examples.</li>
<li>Zakerinia, Behjati and Lampert (2024), <a href="https://arxiv.org/abs/2402.04054">More Flexible PAC-Bayesian Meta-Learning by Learning Learning Algorithms</a>, theorem 3.2 and figure 1.</li>
<li>Farid and Majumdar (2021), <a href="https://arxiv.org/abs/2102.06589">Generalization Bounds for Meta-Learning via PAC-Bayes and Uniform Stability</a>, table 1.</li>
<li>Dziugaite and Roy (2017), <a href="https://arxiv.org/abs/1703.11008">Computing Nonvacuous Generalization Bounds for Deep (Stochastic) Neural Networks</a>, table 1.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_meta_pacbayes.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now read a bound over tasks as a sentence: about what, averaged over what, how sure. You can work out the price of moving from shares before to shares after, name the two gaps and say which data closes which. You can tell a worthless promise from a useful one, set a hidden example against the bound, and find the broken condition in a promise that is too good.</Prose>
<Prose>In one line: with a handful of past tasks you can promise something true, but hardly anything useful; more tasks and examples that were kept hidden change that.</Prose>
<Prose>Lessons that continue from here: <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> for what goes wrong inside the first gap, <a href={bayesian}>Bayesian Meta-Learning (BMAML, VERSA)</a> for priors as beliefs, and <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> for new tasks from another source.</Prose>
</section>
</div> };
