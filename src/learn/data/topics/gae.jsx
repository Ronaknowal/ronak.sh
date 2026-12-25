import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrivalFigure, MayReadFigure, NormaliseFigure, OneWalkFigure, PushFigure, RunsFigure, TrailFigure, WalkFigure, WeightsFigure } from '../../components/lesson-labs/gae-reading-flow/GaeFigures.jsx';
import { BaselineLab, BoundaryLab, LambdaLab } from '../../components/lesson-labs/gae-reading-flow/GaeLabs.jsx';
import { Table } from '../../components/lesson-labs/gae-reading-flow/GaeShared.jsx';
import { arms, noWarmUp } from '../gae-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/gae/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const gradients = topic('policy-gradient-methods-reinforce-a2c'), prediction = topic('monte-carlo-temporal-difference-td-methods'), contracts = topic('rl-environment-contracts-termination-evaluation'), ppo = topic('ppo-proximal-policy-optimization'), rlhf = topic('rlhf-reinforcement-learning-from-human-feedback', '#7-assign-credit-along-the-prefix'), grpo = topic('grpo-rloo-kto-advanced-preference-methods');

export default { title: 'Baselines, Advantage Estimation & GAE', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="gae-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The policy gradient, REINFORCE and a one-step critic, as in Policy Gradient Methods (REINFORCE, A2C); returns, TD errors and n-step returns, as in Monte Carlo & Temporal Difference (TD) Methods; expectation and variance, as in Random Variables, Expectation & Covariance.">Judge an action by how much better things went than expected. See why this never moves the average gradient, how the expectation can be used in place of rewards that are still far away, and what that hides.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7, 9 and 12, and skip the paragraphs marked “Deeper”. Sections 8, 10 and 11 can wait.</Prose>

<Prose>On the first morning of a five-day walk you may pack a heavy rope. It costs you 2 points of comfort. Four mornings later there is a river, and with a rope you always get across. This walk ended with 16 points. Was packing the rope a good idea?</Prose>

<H2>{"1. A score needs an expectation"}</H2>
<TrailFigure />
<Prose>The trail is invented, and small enough to know everything about it. At the hut you <strong>carry</strong> the rope (reward −2) or <strong>leave</strong> it (0). On each of three days you take the ridge, which pays 6 in sun and 0 in rain, equally likely, or the valley, which always pays 2. At the river, walkers with a rope get 10. The others get 10 or 0, equally likely. Then the walk is over. We add up the rewards as they are. (With a discount <M>{"\\gamma"}</M>, a reward that comes <M>{"k"}</M> steps later would count only <M>{"\\gamma^k"}</M> of its size. For now <M>{"\\gamma = 1"}</M>.) The state is the morning and whether the rope is in the pack.</Prose>
<OneWalkFigure />
<Prose>This is the walk with 16 points. Each bar is the reward of one step, in points. The choice at the hut had a part in the −2 and in the 10. The 6, the 2 and the 0 came from later choices and from the weather. So 16 is a mixture of the action and of everything else.</Prose>
<Prose>Even without weather, 16 alone would say little. It would be good news if walks from this hut usually bring 5, and bad news if they usually bring 25. What we want to know is how much better carrying is than what we expected at the hut. For a policy <M>{"\\pi"}</M> this is the <strong>advantage</strong>:</Prose>
<Equation>{"A_\\pi(s,a) = q_\\pi(s,a) - v_\\pi(s)"}</Equation>
<Prose>Our policy carries the rope with chance 1/4 and takes the ridge with chance 1/2. A day is then worth 3/2 + 2/2 = 2.5 on average. So carrying is worth −2 + 7.5 + 10 = 15.5, and leaving 0 + 7.5 + 5 = 12.5. The value of the hut is 1/4 · 15.5 + 3/4 · 12.5 = 13.25. The advantages are +2.25 for carrying and −0.75 for leaving. The rope is a good idea, by 3 points.</Prose>
<Prose>A learner does not have this calculation. It has walks. How can it subtract an expectation without cheating?</Prose>

<H2>{"2. Subtracting it leaves the average alone"}</H2>
<Prose>Recall the policy gradient from <a href={gradients}>Policy Gradient Methods</a>: multiply the return that followed an action by the <strong>score</strong>, the slope of <M>{"\\log \\pi_\\theta(a\\mid s)"}</M>, and take the average. Here the choice at the hut has one adjustable number, the logit of carrying. With chance <M>{"p"}</M> of carrying, the score is <M>{"1-p"}</M> for carrying and <M>{"-p"}</M> for leaving. At <M>{"p = 1/4"}</M> that is 3/4 and −1/4.</Prose>
<Prose>Now subtract a number from the return, a <strong>baseline</strong>. We take 13.25, the value of the hut.</Prose>
<Table caption="Average push on the logit of carrying, with and without the baseline 13.25" headings={['Action', 'Chance', 'Score', 'Mean return', 'Return × score', 'Minus 13.25', 'That × score']} rows={[['carry', '1/4', '3/4', '15.5', '11.625', '2.25', '1.6875'], ['leave', '3/4', '−1/4', '12.5', '−3.125', '−0.75', '0.1875'], ['average', '1 in all', '0', '13.25', '0.5625', '0', '0.5625']]} />
<Prose>The averages use the chances: 1/4 · 11.625 − 3/4 · 3.125 = 0.5625, and 1/4 · 1.6875 + 3/4 · 0.1875 = 0.5625. Both are the true slope of the expected points. It is positive: carry more often.</Prose>
<PushFigure />
<Prose>Without the baseline, walks that carry push hard one way and walks that leave push the other way, and the answer is what is left over. With it, both kinds of walk push gently in the same direction. A walk that left the rope was slightly below expectation, so it too says: leave it less often.</Prose>
<Prose>This is no accident. Let <M>{"\\text{base}(s)"}</M> be any number fixed before the action is drawn. (Papers write <M>{"b(s)"}</M>.) Its part of the average is</Prose>
<Equation>{"\\begin{aligned}&\\sum_a \\pi_\\theta(a\\mid s)\\,\\nabla\\log\\pi_\\theta(a\\mid s)\\,\\text{base}(s) \\\\ &= \\text{base}(s)\\,\\nabla\\sum_a \\pi_\\theta(a\\mid s) \\\\ &= \\text{base}(s)\\,\\nabla 1 = 0\\end{aligned}"}</Equation>
<Prose>The first step uses that <M>{"\\pi\\,\\nabla\\log\\pi = \\nabla\\pi"}</M>. The second: chances always add up to 1, and the slope of a constant is 0. In our table it reads 1/4 · 3/4 + 3/4 · (−1/4) = 0. The average score is 0, so a number that multiplies every score equally drops out.</Prose>
<Prose>What the proof needs:</Prose>
<ul>
<li>The chances are differentiable in <M>{"\\theta"}</M>, and which actions are possible does not depend on <M>{"\\theta"}</M>. With continuous actions the sum is an integral, and the slope must be allowed to move inside it.</li>
<li>The baseline is a constant when we differentiate. It may use the state and everything that happened earlier.</li>
<li>For a whole walk, use the argument at each step, given all that came before.</li>
</ul>
<Prose>The average does not change. So why should we bother?</Prose>

<H2>{"3. It changes the noise"}</H2>
<Prose>We never see the average. We see a few walks. One walk’s estimate is (return − baseline) × score, and it varies a lot:</Prose>
<Table caption="One walk’s estimate of the slope at the hut, exact over all 81 possible walks" headings={['Baseline', 'Average', 'Variance']} rows={[['0', '0.5625', '44.64'], ['10', '0.5625', '8.07'], ['13.25, the value', '0.5625', '4.27'], ['14.75, the best', '0.5625', '3.84'], ['20', '0.5625', '9.01'], ['30', '0.5625', '47.45']]} />
<Prose>Subtracting the value cuts the variance to a tenth, which is worth as much as ten times as many walks. But a bad baseline is no help: 30 is worse than none.</Prose>
<Prose>Where does 14.75 come from? The average is fixed, so the variance is least where the average <em>square</em> of the estimate is least. That is a parabola in the baseline, and its lowest point is</Prose>
<Equation>{"\\text{base}_*(s) = \\frac{\\mathbb{E}\\bigl[|\\text{score}|^2\\, G \\mid s\\bigr]}{\\mathbb{E}\\bigl[|\\text{score}|^2 \\mid s\\bigr]}"}</Equation>
<Prose>It is an average of the returns too, but each return counts by the squared length of its score. The rare action has the longer score, so its return counts more. With two actions the chances simply swap: 3/4 · 15.5 + 1/4 · 12.5 = 14.75. This holds for one step in one state and one draw, when we add up the variances of all components of the gradient.</Prose>
<Prose>What moves and what stays when the baseline changes? Move the baseline first. Then set the chance of carrying to 0.50 and compare the two marks on the curve.</Prose>
<BaselineLab />
<Prose>The average never moves with the baseline. At chance 0.50 both scores have the same length, and the two marks fall together at 14. Elsewhere the value is not the best baseline, but it stays close to it.</Prose>
<Prose>So why does nearly everybody use <M>{"v_\\pi"}</M> and not <M>{"\\text{base}_*"}</M>? The value can be learned by fitting returns, one number per state. The best baseline also needs the squared scores, which change with every update of the policy. And the value can do a second job, which starts in section 5.</Prose>
<p className="gae-deeper"><strong>Deeper: how much is lost.</strong> Every baseline costs <M>{"\\mathbb{E}[|\\text{score}|^2\\mid s]\\,(\\text{base}-\\text{base}_*)^2"}</M> more variance than the best one. Here the first factor is 3/16, and 3/16 · 1.5² = 0.42, the gap between 4.27 and 3.84. (Greensmith and colleagues prove results of this kind for average rewards in long-running tasks.) Less variance is also not the whole story. For natural policy gradient on a three-armed bandit, Chung and colleagues show a case where the baseline of least variance can settle on a wrong arm, while a noisier one does not. That is a statement about one algorithm, and we do not carry it over to the plain gradient.</p>

<H2>{"4. Baselines that cheat"}</H2>
<Prose>The proof stands on one condition: the baseline is fixed before the action is drawn.</Prose>
<MayReadFigure />
<Prose>Three ways to break it:</Prose>
<ul>
<li><strong>It knows the action.</strong> Subtract 15.5 from walks that carry and 12.5 from walks that leave. Both kinds of walk are now exactly as good as expected, and the average push is 0 instead of 0.5625. The learner stands still. The lost part is <M>{"\\nabla\\sum_a \\pi_\\theta(a\\mid s)\\,\\text{base}(s,a)"}</M>. A method that uses such a baseline must add this part back.</li>
<li><strong>It has seen the result.</strong> Fit the critic to this batch until it reproduces every return, then subtract it. Every advantage is 0. A half-fitted critic does the same harm by half. So compute the advantages first, and only then update the critic. A baseline learned from <em>earlier</em> walks is safe.</li>
<li><strong>It is differentiated along with the policy.</strong> If policy and critic share a network, gradients of the policy’s part must not run into the baseline. In code: stop the gradient at the advantage.</li>
</ul>
<Prose>The first case is not only theory. Tucker and colleagues looked at several published methods with baselines that depend on the action. In the released code of some they found steps that added bias, and once those were removed, the methods gained nothing over a baseline that uses the state only, in the tasks they tested.</Prose>
<FlowCheck prompt="A critic for the hut reads the weather forecast for all three days, printed before you choose. Is it a legal baseline? What if it reads the weather that really came?"><Prose>The forecast is legal: it is there before the choice. The real weather is not covered by our proof, because it comes after the choice. On this trail your choice at the hut does not influence the weather, so the average would still be right. But that is a fact about this trail that you would have to know, and it fails as soon as an action can change what the baseline reads.</Prose></FlowCheck>
<Program file="baseline_table.py" />
<Output file="baseline_table.py: output, last lines">{`Baselines that cheat
knows the action:       average 0.0000
fitted to this walk:    average 0.0000
the part that was lost: 0.5625`}</Output>
<Prose>The value of the state is a legal baseline and a good one. What exactly do we multiply the score with, once we subtract it?</Prose>

<H2>{"5. Estimate an advantage"}</H2>
<Prose>The return minus the value, <M>{"G_t - v_\\pi(S_t)"}</M>, has the mean <M>{"A_\\pi(s,a)"}</M> for the action that was taken. But it still holds the luck of all later days. A critic <M>{"V"}</M>, our estimate of <M>{"v_\\pi"}</M>, can also stand in for that later part. Take one real reward and let the critic guess the rest:</Prose>
<Equation>{"\\delta_t = R_{t+1} + \\gamma V(S_{t+1}) - V(S_t)"}</Equation>
<Prose>This is the TD error of <a href={prediction}>Monte Carlo & Temporal Difference (TD) Methods</a>. If <M>{"V = v_\\pi"}</M>, its mean given state and action is exactly the advantage. So one step already gives an estimate of the advantage.</Prose>
<Prose>Take our walk with the 16 points: carry, ridge in sun, valley, ridge in rain, river. The rewards are −2, 6, 2, 0, 10. The critic knows only the day, and its rounded guesses are 13, 14, 11, 9 and 6.</Prose>
<WalkFigure />
<Prose>One column is one step, and heights are points. At the hut we expected 13. After the choice we hold −2 and expect 14 more, together 12. So the TD error is −1. The sunny ridge brings +3, the valley 0, the rainy ridge −3, and the river +4, because 10 came where 6 was expected.</Prose>
<Prose>Between one step and the whole walk we can look <M>{"n"}</M> steps ahead:</Prose>
<Equation>{"\\begin{aligned}\\hat A_t^{(n)} = {}& R_{t+1} + \\dots + \\gamma^{n-1} R_{t+n} \\\\ &+ \\gamma^n V(S_{t+n}) - V(S_t)\\end{aligned}"}</Equation>
<Prose>The hat says that this is an estimate. For the hut, the five looks give</Prose>
<Table caption="Advantage of packing the rope, by length of the look" headings={['Steps', 'Rewards', 'Next guess', 'Minus 13']} rows={[['1', '−2', '14', '−1'], ['2', '4', '11', '2'], ['3', '6', '9', '2'], ['4', '6', '6', '−1'], ['5', '16', 'none: the walk is over', '3']]} />
<Prose>Compare this with the TD errors −1, 3, 0, −3, 4. Each look is their running sum: −1, then −1 + 3 = 2, then 2, then −1, then 3. The guesses in between cancel, because each is added by one TD error and subtracted by the next. With <M>{"\\gamma"}</M> below 1 the sum is <M>{"\\hat A_t^{(n)} = \\delta_t + \\gamma\\delta_{t+1} + \\dots + \\gamma^{n-1}\\delta_{t+n-1}"}</M>.</Prose>
<Prose>Five looks, five answers, from −1 to 3. Which one should we use?</Prose>

<H2>{"6. Mix every look: GAE"}</H2>
<Prose>Use all of them. Give the one-step look the weight <M>{"1-\\lambda"}</M>, each longer look <M>{"\\lambda"}</M> times the weight before, and all that is left to the look that reaches the end. With <M>{"\\lambda = 1/2"}</M> the weights are 1/2, 1/4, 1/8, 1/16 and 1/16:</Prose>
<Equation>{"\\begin{aligned}&\\tfrac12(-1) + \\tfrac14(2) + \\tfrac18(2) \\\\ &+ \\tfrac1{16}(-1) + \\tfrac1{16}(3) = 0.375\\end{aligned}"}</Equation>
<Prose>This mixture is <strong>generalised advantage estimation</strong>, GAE. It looks like a lot of work for every step. But each look is a sum of TD errors, so let us count how often each TD error appears.</Prose>
<WeightsFigure />
<Prose>One row is one look, as tall as its weight. Its blocks are the TD errors that it adds up. The first TD error is in all five looks, so its total weight is 1. The second is in all looks except the shortest: 1/2. Each later one has half the weight of the one before. In general, the TD error <M>{"l"}</M> steps later has the weight <M>{"(\\gamma\\lambda)^l"}</M>:</Prose>
<Equation>{"\\hat A_t^{\\lambda} = \\delta_t + \\gamma\\lambda\\,\\delta_{t+1} + (\\gamma\\lambda)^2\\,\\delta_{t+2} + \\dots"}</Equation>
<Prose>Such a sum needs only one pass from the back:</Prose>
<Equation>{"\\hat A_t^{\\lambda} = \\delta_t + \\gamma\\lambda\\,\\hat A_{t+1}^{\\lambda}"}</Equation>
<Prose>On our walk: 4 at the river. Then −3 + 1/2 · 4 = −1. Then 0 + 1/2 · (−1) = −0.5. Then 3 − 0.25 = 2.75. And at the hut −1 + 1.375 = 0.375, the same number as the mixture. One pass gives the estimate for every step.</Prose>
<ul>
<li>With <M>{"\\lambda = 0"}</M> only the TD error is left.</li>
<li>With <M>{"\\lambda = 1"}</M> the guesses in between cancel, and the estimate is <M>{"G_t - V(S_t)"}</M> if the walk is followed to its end.</li>
</ul>
<Prose>The same numbers can train the critic: <M>{"\\hat A_t^{\\lambda} + V(S_t)"}</M> is the lambda-return <M>{"G_t^{\\lambda}"}</M>, a target for <M>{"V(S_t)"}</M>.</Prose>
<Prose>Every step to a smaller <M>{"\\lambda"}</M> replaces real rewards by guesses. What does that cost?</Prose>

<H2>{"7. What the critic cannot see"}</H2>
<Prose>Let the critic know only which morning it is. It has learned the right averages for each morning, over walks with and without a rope: 13.25, 13.75, 11.25, 8.75 and 6.25. It has no way to tell that a rope is in the pack. Such a critic is not far-fetched. Any network that has not yet understood why something matters is in the same position.</Prose>
<Prose>Now follow the rope. We call <strong>credit</strong> the average estimate for carrying minus the average estimate for leaving. The truth is 3. The bars show, step by step, how far the TD errors of the two kinds of walk differ on average, in points.</Prose>
<ArrivalFigure />
<Prose>A critic that sees the rope raises its guess at once: the next morning is worth 5 more. Together with the cost of 2, the full credit of 3 arrives at the hut. For the blind critic, nothing changes on the next morning. It sees only the cost. The gain comes four steps later, at the river, as a surprise of +5 for walks with the rope over those without. To count for the choice at the hut, it must be carried back over four steps, and each step multiplies it by <M>{"\\lambda"}</M>. So the credit is</Prose>
<Equation>{"-2 + 5\\,\\lambda^4"}</Equation>
<Prose>With <M>{"\\lambda = 1"}</M> it is 3, as it should be. With <M>{"\\lambda = 0.8"}</M> it is 0.05. Below <M>{"\\lambda = 0.4^{1/4} = 0.795"}</M> it is negative: on average, this learner is taught to leave the rope at home. More walks do not help. They only make it more certain.</Prose>
<Prose>Now we can also read the five looks of section 5. The one-step look gave our walk −1 for packing the rope: it held the cost, and this critic’s next guess did not know about the rope.</Prose>
<Table caption="Estimate of the slope at the hut from one walk: average / variance. The truth is 0.5625" headings={['λ', 'Blind critic', 'Sees half', 'Exact critic']} rows={[['0', '−0.375 / 0.19', '0.094 / 0.01', '0.5625 / 0.42'], ['0.5', '−0.316 / 0.43', '0.123 / 0.32', '0.5625 / 0.72'], ['0.8', '0.009 / 1.36', '0.286 / 1.47', '0.5625 / 1.79'], ['0.9', '0.240 / 2.36', '0.401 / 2.50', '0.5625 / 2.71'], ['0.95', '0.389 / 3.16', '0.476 / 3.26', '0.5625 / 3.38'], ['1', '0.5625 / 4.27', '0.5625 / 4.27', '0.5625 / 4.27']]} />
<Prose>“Sees half” means that its guesses lie halfway between those of the blind critic and the exact ones. Read down one column at a time. A smaller <M>{"\\lambda"}</M> has less variance in every column. What it costs depends on the critic: with a blind one even the sign, with an exact one nothing.</Prose>
<Prose>When is a small lambda worth its bias? The expected squared error is the squared bias plus the variance divided by the number of walks. Start with a blind critic and 100 walks and raise lambda. Then give the critic better sight, and at last change the number of walks. One bar stands for one lambda, and the amber frame marks yours. In every state the bars are drawn so that the tallest one fills the height; its size is printed above them.</Prose>
<LambdaLab />
<Prose>Two things move the best <M>{"\\lambda"}</M>. The better the critic sees, the smaller it can be. And the more walks you average, the larger it should be: averaging removes noise but never bias. With a single walk the lab prefers <M>{"\\lambda = 0"}</M> even for the blind critic. Do not make much of that. One walk says almost nothing here, and a squared error does not care whether the sign is right.</Prose>
<H3>{"A wrong value is not always a wrong gradient"}</H3>
<Prose>Take the exact critic and add 5 to all its guesses, except that nothing is added after the end. With <M>{"\\lambda = 1"}</M> every advantage is now 5 too low on average. Yet the average gradient is still 0.5625. We have only chosen another baseline, and section 2 says that this is harmless. (The variance goes up, to 6.14.)</Prose>
<Prose>So an error in the advantage bends the gradient only if its average <em>depends on the action</em>. The blind critic’s error does: it is wrong about walks with the rope in another way than about walks without it. The GAE paper calls an estimate that leaves the gradient right <strong>γ-just</strong>.</Prose>
<p className="gae-deeper"><strong>Deeper: why an exact critic makes every lambda right.</strong> If <M>{"V = v_\\pi"}</M>, then each later TD error has the mean 0, given <M>{"S_t"}</M> and <M>{"A_t"}</M>: from any later state, things go on average as expected. Fading numbers of mean 0 changes no average. Lambda below 1 is a bet that the critic is good, and you lose exactly as much as it is not.</p>
<p className="gae-deeper"><strong>Deeper: a longer look is not better step by step.</strong> For the blind critic, looks of 1, 2, 3 and 4 steps all have the same average, −0.375 for the slope, while their variance grows from 0.19 to 2.86. Only the fifth step reaches the river. So for a fixed <M>{"n"}</M>, a look that ends just before the effect has all the bias and most of the noise. The mixture always keeps a little weight on the long looks.</p>
<Program file="lambda_error.py" />
<Prose><M>{"\\gamma"}</M> also makes later things count less. Is it the same tool under another name?</Prose>

<H2>{"8. Gamma changes the question"}</H2>
<Prose>In the formula they stand side by side, as <M>{"(\\gamma\\lambda)^l"}</M>. To tell them apart, give the learner a perfect critic. We just saw that <M>{"\\lambda"}</M> is then harmless. Now we want the plain sum of points, but train with a discount, and with the critic that is exact for that discount.</Prose>
<Table caption="Credit of carrying with an exact critic for each gamma" headings={['γ', 'Credit']} rows={[['1', '3'], ['0.95', '2.07'], ['0.9', '1.28'], ['0.8', '0.05'], ['0.75', '−0.42']]} />
<Prose>The credit is <M>{"-2 + 5\\gamma^4"}</M>. At <M>{"\\gamma = 0.75"}</M> it is negative although the critic makes no mistake. Leaving the rope really is better if a point tomorrow is worth only three quarters of a point today. The estimate is right, but for another question.</Prose>
<ul>
<li><M>{"\\gamma"}</M> decides <strong>what</strong> is estimated. It sets the size of the values too.</li>
<li><M>{"\\lambda"}</M> decides <strong>how</strong> we estimate it: how far we follow real rewards before we trust a guess.</li>
</ul>
<Prose>If the task itself has a discount, for example a chance that everything stops each day, then <M>{"\\gamma"}</M> is part of the question and brings no bias. If you really want the sum and use <M>{"\\gamma"}</M> below 1 only to calm the noise, it is a second source of bias, and a better critic does not remove it. In practice both are tuned.</Prose>
<Prose>One more thing about <M>{"\\gamma"}</M>. Common code leaves out the <M>{"\\gamma^t"}</M> in front of each step. That update need not be the gradient of any function; in some tasks it still is one. <a href={gradients + '#6-is-that-really-the-slope-of-j'}>Policy Gradient Methods</a> looks at this more closely.</Prose>

<H2>{"9. Ends, cuts and pieces that run out"}</H2>
<Prose>So far every walk was followed to the river. Real training collects a fixed number of steps, a <strong>rollout</strong>, and three things can happen in it. An episode <strong>ended</strong>: the task was over (<code>terminated</code>). It was <strong>cut</strong>: something outside stopped it, such as a step limit (<code>truncated</code>). Or the piece simply <strong>ran out</strong> in the middle of an episode.</Prose>
<Prose>Two questions, and they have different answers:</Prose>
<ol>
<li><strong>Is there a value after this step?</strong> Only a true end says no. After a cut or when the piece runs out, the walk would have gone on, so we keep the critic’s guess.</li>
<li><strong>Do the errors of the next row belong to this walk?</strong> No after an end, and no after a cut: the next row is another walk. After the last row there is no next row, and the sum starts from 0.</li>
</ol>
<Prose>So the backward pass has two switches, each 0 or 1. Write <M>{"e_t = 1"}</M> if the episode ended with this step and <M>{"c_t = 1"}</M> if it was cut:</Prose>
<Equation>{"\\begin{aligned}\\delta_t &= R_{t+1} + \\gamma(1-e_t)\\,V(S_{t+1}) - V(S_t)\\\\ \\hat A_t^{\\lambda} &= \\delta_t + \\gamma\\lambda\\,(1 - \\max(e_t, c_t))\\,\\hat A_{t+1}^{\\lambda}\\end{aligned}"}</Equation>
<Prose>If both flags are true, terminated decides: there is no value after the step. And <M>{"S_{t+1}"}</M> is the state that the action really led to, the last observation of the old walk. It is not the first observation of the next one, which many programs store in that place.</Prose>
<Prose>Which link does each boundary cut? Here are six steps of a rollout with <M>{"\\gamma = 1"}</M>. It was cut after step 1, ended after step 3, and ran out after step 5. Choose a step and change what happens after it.</Prose>
<BoundaryLab />
<Prose>With <M>{"\\lambda = 0"}</M> a boundary changes only its own step. With a larger <M>{"\\lambda"}</M> a mistake travels back through the whole walk. Here is what four common mistakes do to this rollout, with <M>{"\\lambda = 1/2"}</M>. The walk after the cut starts in a state with the value 3.</Prose>
<Table caption="Advantages of the six steps, correct and with one mistake each" headings={['Version', '0', '1', '2', '3', '4', '5']} rows={[['correct', '4.5', '3', '6', '2', '2.5', '−1'], ['the cut read as an end', '0.5', '−5', '6', '2', '2.5', '−1'], ['value of the new walk’s first state', '2', '−2', '6', '2', '2.5', '−1'], ['the sum runs across the cut', '6', '6', '6', '2', '2.5', '−1'], ['running out read as an end', '4.5', '3', '6', '2', '−0.5', '−7']]} />
<Prose>In the second row, step 1 falls from +3 to −5. Nothing was wrong with the action. The learner is told that being cut off is terrible.</Prose>
<Prose>This also limits what was said about <M>{"\\lambda = 1"}</M>. It is free of the critic’s error only if the walk is followed to its true end. Cut every walk on our trail after three steps, keep the guess for the next morning, and <M>{"\\lambda = 1"}</M> with the blind critic gives the slope −0.375 again: the river was never seen.</Prose>
<Prose>If a time limit belongs to the task, running out of time is a true end, and the state should show how much time is left. <a href={contracts + '#5-when-the-clock-belongs-to-the-task'}>RL Environment Contracts, Termination & Evaluation</a> treats this choice.</Prose>
<Program file="gae.py" />
<Output file="gae.py: output">{`One walk: carry, ridge in sun, valley, ridge in rain, river
TD errors       [-1.  3.  0. -3.  4.]
lambda = 0.0     [-1.  3.  0. -3.  4.]
lambda = 0.5     [ 0.375  2.75  -0.5   -1.     4.   ]
lambda = 1.0     [3. 4. 1. 1. 4.]
as a mix, 0.5   [ 0.375  2.75  -0.5   -1.     4.   ]

Six steps of a rollout: cut after step 1, ended after step 3, ran out after step 5
TD errors       [ 3.  3.  5.  2.  3. -1.]
advantages      [ 4.5  3.   6.   2.   2.5 -1. ]
critic targets  [9.5 9.  9.  6.  7.5 6. ]`}</Output>
<Prose>The function works on many environments at once, one per column. <a href={files + 'test_gae.py'}>test_gae.py</a> compares it with the literal mixture on 500 random rollouts and makes sure that each of the four mistakes is caught.</Prose>
<H3>{"What libraries do at a cut"}</H3>
<Prose>We read these sources in December 2026. None of the libraries is installed here, so this code was not run.</Prose>
<CodeBlock language="python" filename="library_routes.py (not run here)">{`# TorchRL: two flags. done cuts the sum, terminated removes the value.
# Leave terminated out, and every cut is read as an end.
from torchrl.objectives.value.functional import generalized_advantage_estimate
advantage, target = generalized_advantage_estimate(
    gamma, lam, state_value=V, next_state_value=V_next, reward=R,
    done=terminated | truncated, terminated=terminated)

# RLax: one discount per step does both jobs. At a cut, add the guess to the
# reward yourself, and set the discount to 0. values has one entry more than r_t.
import rlax
paid = R + gamma * V_next * (truncated & ~terminated)
advantage = rlax.truncated_generalized_advantage_estimation(
    paid, gamma * ~(terminated | truncated), lam, values)`}</CodeBlock>
<Prose>Stable-Baselines3 also adds <M>{"\\gamma V"}</M> of the last observation to the reward when a time limit cuts an episode. Our test file checks that this gives the same advantages as two flags. The single-file PPO of CleanRL joins the two flags into one and does not add the guess, so there a cut is read as an end. In Gymnasium’s vector environments, look up how they restart. By default the restart takes a step of its own, and that row must be left out of the training data. In the same-step mode the true last observation is in <code>infos["final_obs"]</code>.</Prose>

<H2>{"10. Normalising advantages"}</H2>
<Prose>Many programs subtract the mean of the advantages in a batch and divide by their standard deviation before the update. The benefit is clear: the size of the step no longer depends on the scale of the rewards. If a game pays in thousands instead of ones, you need not search for a new step size.</Prose>
<Prose>Is it harmless? Subtracting a constant is, by section 2. But the batch mean contains the very action we judge. In a single state this shrinks the average update by the factor <M>{"1 - 1/N"}</M> for <M>{"N"}</M> draws and leaves its direction (see <a href={grpo}>GRPO, RLOO & KTO</a>). The mean also changes signs: an action slightly better than expected is pushed <em>down</em> if the rest of the batch did better still.</Prose>
<Prose>Dividing can do more. Take one state and two actions with chance 1/2 each. The steady one always pays 1. The other pays 20 with chance 0.1 and otherwise 0, so 2 on average. The true slope points toward it: −0.25 for the steady action. Here are two batches of four draws, and the average push of each batch on the logit of the steady action.</Prose>
<NormaliseFigure />
<Prose>Most batches do not hold the 20. In them the steady action looks better, and dividing by their small spread <em>enlarges</em> the push. In the rare batch with a 20, the spread is large and the push toward the better action shrinks to about an eighth. Every batch now counts about equally, whatever was at stake in it.</Prose>
<Table caption="Average push toward the steady action, exact over all batches. The true slope is −0.25" headings={['Batch', 'Mean subtracted', 'Also divided']} rows={[['2', '−0.125', '+0.200'], ['4', '−0.188', '+0.288'], ['8', '−0.219', '+0.255']]} />
<Prose>The average update points the wrong way. With a chance of 0.2 for the 20 it still does. This is a built case with rare, large rewards and small batches. In five control tasks, Andrychowicz and colleagues found that normalising per minibatch did not matter much. So use it, but when rewards are rare and large, look at the update without the division too.</Prose>
<Prose>Some edges in code: with one item, or when all are equal, the spread is 0, so add a small constant. Leave padding out of mean and spread. When all advantages are nearly 0, dividing blows up noise. And because the push changes its size, a fixed entropy bonus changes its relative weight.</Prose>

<H2>{"11. Two critics on one long trail"}</H2>
<Prose>All numbers so far were about one estimate. Does the same pattern show in a learner that updates many times? We take the same trail with 20 days instead of 3. More weather lies between the rope and the river. A blind critic now needs <M>{"\\lambda"}</M> above 0.957 to give the rope the right sign.</Prose>
<Prose>The learner starts with our policy, which is worth 55.75 points. The best it can reach is 68: carry, and always take the ridge. The best without a rope is 65. In each update it walks 8 times. For the first 40 updates only the critic learns, by fitting returns. Then policy and critic learn together for 150 updates. The score of a run is the exact expected number of points of its final policy, worked out and not sampled.</Prose>
<Prose>There are two critics, one that knows only the day and one that also sees the rope, and six values of <M>{"\\lambda"}</M> for each. A last group uses no baseline. We tried ten step sizes for each arm on 60 practice runs, kept the best of them, and then made 200 new runs. (At first there were seven step sizes. Some arms chose the largest or the smallest, so we added three for all arms before the 200 runs. No choice changed.) So two arms can differ in their step size too. In the drawing, one row is one arm and one dot is one run. The cross is the interquartile mean, the mean of the middle half.</Prose>
<RunsFigure arms={arms} />
<ul>
<li><strong>The critic that knows only the day.</strong> With <M>{"\\lambda"}</M> at 0, 0.5 and 0.9 not one of 200 runs ends up carrying the rope (chance above 1/2). They learn the ridge, but no run passes 65. With <M>{"\\lambda = 1"}</M>, 82% carry, and the score is 65.66, better than with 0 by 0.45 to 0.94.</li>
<li><strong>The critic that sees the rope.</strong> The order turns around. <M>{"\\lambda = 0"}</M> reaches 67.86 and <M>{"\\lambda = 1"}</M> only 65.73. The difference lies between 1.91 and 2.36. Between 0 and 0.5 it is not settled.</li>
<li><strong>No baseline</strong> reaches 59.63. The best step size we tried for it was 0.05. For the critics it lay between 0.2 and 3.2.</li>
</ul>
<Prose>The intervals are 95% bootstrap intervals over the runs. Look at the dots too. Even with the better critic and <M>{"\\lambda = 0"}</M>, about one run in five does not carry the rope and ends at 65 or lower, which the mean of the middle half does not show. And at <M>{"\\lambda = 1"}</M> the two critics are close, 65.66 and 65.73. There the critic is only a baseline, and these runs show no clear gain from seeing the rope: sees rope minus day only lies between −0.13 and +0.28.</Prose>
<H3>{"Why the critic had a head start"}</H3>
<Prose>In our first trials, policy and critic started together, and the results made no sense to us: even the critic that sees the rope did badly with <M>{"\\lambda = 0"}</M>. So we added the 40 updates of warm-up. At the same time we went from 4 to 8 walks per update. Then we fixed the settings above. Here is the version without warm-up, also with 8 walks, scored in the same way, with the policy learning in all 190 updates and with step sizes chosen anew.</Prose>
<Table caption="Without warm-up: interquartile mean, and share of runs that carry the rope" headings={['λ', 'Day only: points', 'Day only: carry', 'Sees rope: points', 'Sees rope: carry']} rows={[0, 1, 2, 3, 4, 5].map(i => [String(noWarmUp[i].lam), noWarmUp[i].iqm.toFixed(2), `${noWarmUp[i].carry}%`, noWarmUp[i + 6].iqm.toFixed(2), `${noWarmUp[i + 6].carry}%`])} />
<Prose>With <M>{"\\lambda = 0"}</M> only 9 of 200 runs now carry the rope, although the critic could see it. A likely reason, which we did not test separately: at the start the critic’s guesses are all 0. It <em>can</em> see the rope, but it does not know yet that a rope is worth anything. In that time it teaches like a blind one, and the policy may give up the rope before the critic learns its value. For the critic that sees the rope, <M>{"\\lambda = 0.9"}</M> is now 0.40 to 1.17 points ahead of 0, and 0.55 to 1.21 ahead of 1. For the critic that knows only the day, the points no longer separate 0 and 1 (0 minus 1 lies between −0.14 and +0.48), although 70.5% carry the rope with 1 and nobody with 0.</Prose>
<Prose>So “what the critic sees” changes during training. A critic that starts from zero knows nothing at first. This may be one reason why values between the two ends work well in practice.</Prose>
<Program file="train_trail.py" />
<Output file="train_trail.py print: with warm-up">{`With 40 warm-up updates. Start 55.75, best without a rope 65.0, best 68.0
critic  lambda  step   IQM    95% interval  median  carry     minus lambda 0      minus lambda 1
day       0.0   3.2  64.95  64.95 to 64.95  64.95    0%    +0.00 to +0.00     -0.94 to -0.45
day       0.5   3.2  64.93  64.81 to 64.95  64.95    0%    -0.15 to -0.00     -1.00 to -0.48
day       0.9   0.4  64.48  64.42 to 64.52  64.51    0%    -0.54 to -0.43     -1.41 to -0.92
day      0.95   0.4  63.91  63.77 to 64.05  63.75   12%    -1.18 to -0.90     -2.01 to -1.47
day      0.98   0.2  64.51  64.17 to 64.85  64.14   46%    -0.78 to -0.10     -1.48 to -0.82
day       1.0   0.2  65.66  65.41 to 65.90  65.71   82%    +0.45 to +0.94     +0.00 to +0.00
rope      0.0   3.2  67.86  67.73 to 67.95  67.95   80%    +0.00 to +0.00     +1.91 to +2.36
rope      0.5   1.6  67.85  67.61 to 67.90  67.90   78%    -0.21 to +0.09     +1.84 to +2.32
rope      0.9   0.4  67.27  67.13 to 67.38  67.43   82%    -0.74 to -0.44     +1.33 to +1.74
rope     0.95   0.4  66.39  66.12 to 66.60  66.59   75%    -1.73 to -1.25     +0.41 to +0.88
rope     0.98   0.2  66.10  65.91 to 66.26  66.12   83%    -1.95 to -1.59     +0.20 to +0.53
rope      1.0   0.2  65.73  65.51 to 65.93  65.80   82%    -2.36 to -1.91     +0.00 to +0.00
none      1.0  0.05  59.63  59.36 to 59.88  59.65   60%
at lambda 1, critic that sees the rope minus critic that knows the day: -0.13 to +0.28`}</Output>
<Prose>The <a href={files + 'train_trail.txt'}>full output</a> holds both groups. What these runs can show is the mechanism: tables instead of networks, one late effect, one critic that is blind on purpose. They do not tell you the best <M>{"\\lambda"}</M> for a robot.</Prose>

<H2>{"12. Choose lambda, gamma and a critic"}</H2>
<Table caption="Signs, checks and repairs" headings={['What you see', 'What to check', 'What may help']} rows={[
['An action with a late effect is never learned', 'Does the critic’s guess change right after the action?', 'Show the critic what the action changed. If you cannot, a larger λ'],
['The gradient changes wildly from batch to batch', 'Compare λ = 0.9 with 1 on the same rollout', 'A smaller λ, more walks, or more updates of the critic'],
['λ = 0 and λ = 1 disagree in the sign for one kind of action', 'Average each over many walks: noise fades, bias stays', 'Trust λ = 1 on finished walks and repair the critic'],
['Advantages drop sharply just before a step limit', 'Set one flag by hand and follow it through the code', 'Two masks, and the last observation of the old walk'],
['All advantages have the same sign', 'The critic’s mean error', 'A baseline error only: more critic updates']]} />
<Prose>Better sight is the best repair, because it removes bias, and then a smaller <M>{"\\lambda"}</M> can remove noise. A common number for the quality of a critic is the <strong>explained variance</strong>, the share of the spread of the returns that its guesses account for; <a href={ppo + '#8-the-instruments'}>PPO</a> uses it. On our short trail it is 0.20 for the blind critic and 0.30 for the exact one. Both look poor, because most of the spread is weather that no critic can know. So the number alone does not tell you whether luck or the rope is missing.</Prose>
<Prose>As starting values, look at what was measured, and for what:</Prose>
<ul>
<li>The GAE paper (2016) found <M>{"\\lambda"}</M> from 0.92 to 0.99 and <M>{"\\gamma"}</M> from 0.96 to 0.99 best for balancing a pole, over 21 runs. For a walking 3D figure with two legs it was <M>{"\\lambda"}</M> from 0.96 to 0.99 and <M>{"\\gamma"}</M> from 0.99 to 0.995, over 9 runs.</li>
<li>Andrychowicz and colleagues (2020) trained more than 250,000 agents on five simulated bodies. <M>{"\\lambda = 0.9"}</M> did well in all five, and GAE seemed better than n-step looks. Correct treatment of cuts made no visible difference there, with limits of 1,000 steps.</li>
<li>Pardo and colleagues (2018) show tasks in which it does matter. There is no contradiction: how much a cut hurts depends on how often it happens and on what comes after it.</li>
</ul>
<Prose>So 0.9 to 0.99 is a sensible place to begin, not a law. The same estimator works on text, where each token is a step and the reward often comes only at the end; see <a href={rlhf}>RLHF</a>. It can also be read as a change of the rewards by the critic’s guesses, followed by a steeper discount; <a href={topic('reward-shaping-intrinsic-motivation-curiosity-rnd', '#3-pay-for-the-change-in-a-score')}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a> explains the first half.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three doors — warm-up"}</H3>
<Prose>A policy opens door 1, 2 or 3 with chances 0.5, 0.3 and 0.2. The doors always pay 4, 10 and 1. There is one logit per door, so the score of door <M>{"a"}</M> has the component <M>{"1 - \\pi(k)"}</M> for <M>{"k = a"}</M> and <M>{"-\\pi(k)"}</M> for the others. Compute the gradient, the value and the baseline of least variance. Then compare the variance, added over the three components, for the baselines 0, the value, the best one and 10.</Prose>
<details><summary>Hint</summary><Prose>First find the squared length of the three scores. The gradient has a short form: chance times (pay − value).</Prose></details>
<details><summary>Solution</summary><Prose>Value: 2 + 3 + 0.2 = 5.2. Gradient: 0.5 · (−1.2) = −0.6, 0.3 · 4.8 = 1.44, 0.2 · (−4.2) = −0.84. Squared lengths: 0.25 + 0.09 + 0.04 = 0.38 for door 1, 0.25 + 0.49 + 0.04 = 0.78 for door 2, and 0.25 + 0.09 + 0.64 = 0.98 for door 3. Weighted with the chances: 0.19, 0.234 and 0.196, together 0.62. Best baseline: (0.19 · 4 + 0.234 · 10 + 0.196 · 1)/0.62 = 5.316. Variances: 23.50 with 0, 5.983 with the value, 5.975 with the best, 19.58 with 10. The value loses almost nothing. A baseline of 10 looks sensible, because one door pays it, but it is nearly as bad as none.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A piece with a cut — core"}</H3>
<Prose>Four steps, <M>{"\\gamma = \\lambda = 1/2"}</M>. Rewards 3, −1, 2, 4. Guesses before each step 2, 4, 1, 2. The episode is cut after the second step, and the critic’s guess for its last observation is 6. The piece runs out after the fourth step, with the guess 4 for what follows. Compute the advantages and the critic’s targets.</Prose>
<details><summary>Hint</summary><Prose>First all four TD errors. Every one of them keeps the value after its step here. Then go backwards and stop once.</Prose></details>
<details><summary>Solution</summary><Prose>TD errors: 3 + 2 − 2 = 3; −1 + 3 − 4 = −2; 2 + 1 − 1 = 2; 4 + 2 − 2 = 4. The factor for passing back is 1/4. From the back: 4; 2 + 1 = 3; then the cut, so −2 alone; 3 − 0.5 = 2.5. The advantages are 2.5, −2, 3, 4. Adding the guesses gives the targets 4.5, 2, 4, 6.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The deposit — core"}</H3>
<Prose>A customer can pay a deposit of 3 now. Two steps later it brings 8. The critic gives the same guesses whether the deposit was paid or not. For which <M>{"\\lambda"}</M> does the average estimate favour paying, with <M>{"\\gamma = 1"}</M> and with <M>{"\\gamma = 0.9"}</M>? Now fix <M>{"\\gamma = 1"}</M> and <M>{"\\lambda = 0.5"}</M>. What is the average credit of paying before the critic sees the deposit, and what is it once the critic sees it and has learned exact values? In which steps does the credit arrive in each case?</Prose>
<details><summary>Hint</summary><Prose>Write down the TD errors of both choices and subtract them. In which steps do they differ? For the last part, ask where the guess of a critic that knows about the deposit goes up.</Prose></details>
<details><summary>Solution</summary><Prose>The guesses are equal in both cases, so they cancel in the difference. What remains is −3 in the present step and +8 in the TD error two steps later, which arrives with the weight <M>{"(\\gamma\\lambda)^2"}</M>. The credit is <M>{"-3 + 8(\\gamma\\lambda)^2"}</M>. It is positive when <M>{"\\gamma\\lambda > \\sqrt{3/8} = 0.612"}</M>. With <M>{"\\gamma = 1"}</M> that means <M>{"\\lambda > 0.612"}</M>, with <M>{"\\gamma = 0.9"}</M> it means <M>{"\\lambda > 0.680"}</M>. With <M>{"\\gamma = 1"}</M> and <M>{"\\lambda = 0.5"}</M> the credit is −3 + 8/4 = −1 before: −3 from the present step and +2 from the step two later. Afterwards the guess for the next state is 8 higher when the deposit was paid. The TD errors of the present step then differ by −3 + 8 = +5, and the later ones do not differ any more. So the whole credit of 5 arrives in the present step, for every <M>{"\\lambda"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Three faults — core"}</H3>
<Prose>This code trains, but badly. The environment restarts on its own, and <code>obs[t + 1]</code> is always the observation with which the next step begins. Find three faults, repair them, and describe one test for each that would have found it.</Prose>
<CodeBlock language="python" filename="faulty_rollout.py">{`V = critic(obs)                       # T + 1 values, one per observation
A, later = np.zeros(T), 0.0
for t in reversed(range(T)):
    done = terminated[t] or truncated[t]
    delta = reward[t] + gamma * V[t + 1] * (not done) - V[t]
    later = delta + gamma * lam * (not done) * later
    A[t] = later
A = (A - A.mean()) / (A.std() + 1e-8)
target = A + V[:-1]                   # what the critic is trained on`}</CodeBlock>
<details><summary>Hint</summary><Prose>Two faults concern the step before a restart. For the third, ask in which units <code>target</code> is.</Prose></details>
<details><summary>Solution</summary><Prose>(1) A cut is read as an end: the value after it is dropped. Use <code>(not terminated[t])</code> in <code>delta</code> and keep <code>done</code> in the next line. (2) With only that change, the code would read <code>V[t + 1]</code>, the value of the <em>restarted</em> episode. Store the last observation of the old episode and use its value at a cut. (3) The advantages are normalised before the critic’s target is built. The target is then a small number without unit added to a value in points, and the critic can never leave the neighbourhood of its present guesses. Build the target first.</Prose>
<Prose>Tests: a one-step rollout with reward 0, value 1, last observation worth 1, <M>{"\\gamma = 1"}</M>, cut: the advantage must be 0. The same with 100 as the value of the restarted episode: still 0. And for the third: with <M>{"\\lambda = 1"}</M> on a finished episode, the targets must equal the returns.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The next piece arrives — stretch"}</H3>
<Prose>You have computed the advantages <code>old</code> of a piece that ran out. Later the next piece arrives, computed with the same critic. Write a function that corrects <code>old</code> as if both pieces had been one, without going through the old rewards again. Test it against <code>gae</code> on random pieces. When is the correction not allowed?</Prose>
<details><summary>Hint</summary><Prose>How much of the first new advantage would have reached the last old step? And the one before it? What stops it on the way?</Prose></details>
<details><summary>Solution</summary><Prose>The old sum started from 0 after its last row. In one long pass it would have started from the first new advantage, faded by <M>{"\\gamma\\lambda"}</M> for each step back, up to the first boundary. The TD errors do not change, because the value after the last row was already in use.</Prose>
<CodeBlock language="python" filename="join_pieces.py">{`import numpy as np
from gae import gae

def join(old, over, first_new, gamma, lam):
    """over[t] is True if the episode ended or was cut after old step t."""
    fixed, extra = old.copy(), first_new
    for t in reversed(range(len(old))):
        if over[t]:
            break
        extra *= gamma * lam
        fixed[t] += extra
    return fixed

rng = np.random.default_rng(0)
for _ in range(500):
    T, cut_at = 12, int(rng.integers(1, 12))
    reward, value, after = rng.normal(size=(3, T))
    ended, cut = rng.random((2, T)) < 0.1
    on = ~(ended | cut)[:-1]
    after[:-1][on] = value[1:][on]
    rows = (reward, value, after, ended, cut)
    whole, _ = gae(*rows, 0.97, 0.9)
    old, _ = gae(*(x[:cut_at] for x in rows), 0.97, 0.9)
    new, _ = gae(*(x[cut_at:] for x in rows), 0.97, 0.9)
    joined = join(old, (ended | cut)[:cut_at], new[0], 0.97, 0.9)
    assert np.allclose(np.append(joined, new), whole)
print("equal on 500 random rollouts")`}</CodeBlock>
<Prose>It is not allowed if the critic was updated between the pieces: the last old TD error then holds a guess that the first new one no longer subtracts. And if the policy was updated, the new steps show the results of another policy.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three claims — core"}</H3>
<Prose>Judge each claim, with a reason or a small example. (a) “Eight walks start in the same state. For each walk I use the mean return of the <em>other seven</em> as the baseline. That is the same batch, so it bends the gradient.” (b) “My task never ends. I collect pieces of 128 steps, with <M>{"\\gamma = 0.99"}</M> and <M>{"\\lambda = 1"}</M>. The critic’s last guess is faded by <M>{"0.99^{128} = 0.28"}</M>, so on average about 0.28 of its error gets into my advantages.” (c) “In one kind of state my critic is much too low. No matter: I subtract the batch mean, and that repairs it.”</Prose>
<details><summary>Hint</summary><Prose>(a) What does the condition of the proof really ask for? (b) How far is the end of the piece from its last step? (c) Try two kinds of state with two advantages each.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Wrong. The baseline must not depend on the action it judges. The other walks were drawn independently of it, so for this walk their mean is just a number. (b) Wrong. 0.28 is the weight for the first step only. For the last step it is 0.99. Over the 128 steps the average is <M>{"0.99\\,(1 - 0.99^{128})/(128 \\cdot 0.01) = 0.56"}</M>, twice as much. (The guess that is subtracted at each step is a baseline. An error there does not bend the average gradient.) (c) Wrong. Let the true advantages be +1 and −1 in both kinds of state, and let the critic be 5 too low in the first. The estimates are 6 and 4, then 1 and −1. Their mean is 2.5, which leaves 3.5 and 1.5, then −1.5 and −3.5. Now the bad action in the first kind of state is still pushed up, and the good action in the second is pushed down. The average gradient survives, apart from the small effect of section 10, because one number for all is still a legal baseline. But the noise stays. Only a baseline <em>per state</em> removes it.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1506.02438">Schulman and colleagues, High-Dimensional Continuous Control Using Generalized Advantage Estimation</a>. Read its sections 2 and 3 after section 7 of this lesson. Section 4 has the reading as reward shaping.</li>
<li><a href="https://arxiv.org/abs/2006.05990">Andrychowicz and colleagues, What Matters In On-Policy Reinforcement Learning?</a> A very large comparison of choices like those in section 12 of this lesson, with the full protocol.</li>
<li><a href="https://arxiv.org/abs/1802.10031">Tucker and colleagues, The Mirage of Action-Dependent Baselines</a>. A careful measurement of where the variance really comes from.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Sutton and Barto, Reinforcement Learning: An Introduction, second edition (2020 printing), section 13.4: the same proof for a baseline that depends on the state.</li>
<li><a href="https://arxiv.org/abs/1506.02438">Schulman and colleagues (2016)</a>, arXiv version 6: γ-just estimates, equation 16, the settings and numbers of runs quoted in section 12 of this lesson.</li>
<li><a href="https://www.jmlr.org/papers/v5/greensmith04a.html">Greensmith, Bartlett and Baxter (2004)</a>, Variance Reduction Techniques for Gradient Estimates in Reinforcement Learning, JMLR 5: baselines of least variance and the cost of other ones. Our formula for one state is derived in section 3 of this lesson and is not theirs.</li>
<li><a href="https://arxiv.org/abs/1301.2315">Weaver and Tao (2001)</a>, The Optimal Reward Baseline for Gradient-Based Reinforcement Learning: the swapped chances for two actions, which they credit to Dayan.</li>
<li><a href="https://arxiv.org/abs/2008.13773">Chung and colleagues, Beyond Variance Reduction</a>, version 3: the three-armed case in section 3 of this lesson. We read only the abstract and the introduction of this paper.</li>
<li><a href="https://arxiv.org/abs/1802.10031">Tucker and colleagues (2018)</a>: baselines that depend on the action, and what the released code did.</li>
<li><a href="https://arxiv.org/abs/1712.00378">Pardo and colleagues (2018), Time Limits in Reinforcement Learning</a>: keeping the value at a cut, and the change this needs in GAE.</li>
<li><a href="https://arxiv.org/abs/1906.07073">Nota and Thomas, Is the Policy Gradient a Gradient?</a>, version 3 of October 2026: the missing <M>{"\\gamma^t"}</M>.</li>
<li>Sources read in December 2026: <a href="https://github.com/pytorch/rl/blob/main/torchrl/objectives/value/functional.py">TorchRL</a>, <a href="https://github.com/google-deepmind/rlax/blob/master/rlax/_src/multistep.py">RLax</a>, <a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/common/on_policy_algorithm.py">Stable-Baselines3</a> and <a href="https://github.com/vwxyzjn/cleanrl/blob/master/cleanrl/ppo.py">CleanRL</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a> and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now prove in one line that a baseline leaves the average gradient alone, and name baselines for which this is false; compute the baseline of least variance and say why the value is used instead; work out n-step advantages and GAE by hand; say which way a blind critic bends the gradient and what a larger lambda does about it; keep lambda and gamma apart; write a backward pass that is right at ends, cuts and where a piece runs out; and say what normalising can do to the average update.</Prose>
<Prose>So was packing the rope a good idea? Yes, it is worth 3 points on average, although the 16 points of one walk could not show it. A good baseline removes noise and leaves the average gradient right. A critic’s guess in place of real rewards removes noise too, but the estimate then misses whatever the critic cannot see.</Prose>
<Prose>Lessons that build on this one: <a href={topic('trpo-trust-region-policy-optimization')}>TRPO</a> and <a href={ppo}>PPO</a> use these advantages and ask how far one update may go. <a href={topic('a3c-impala-scalable-distributed-rl')}>A3C, IMPALA & Scalable Distributed RL</a> corrects them when the data come from a slightly older policy.</Prose>
</section>
</div> };
