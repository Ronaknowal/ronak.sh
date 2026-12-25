import { Prose, H2, H3 } from '../../components/content';
import { CodeBlock } from '../../components/content/Code.jsx';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/off-policy-reading-flow/OffPolicyShared.jsx';
import { BiasFigure, CorrectionFigure, EpisodeFigure, LogFigure, LongLogsFigure, PoliciesFigure, PumpFigure, RatiosFigure, TargetsFigure, TriangleFigure, TwoWorldsFigure } from '../../components/lesson-labs/off-policy-reading-flow/OffPolicyFigures.jsx';
import { AveragesLab, SumLab, WorthLab } from '../../components/lesson-labs/off-policy-reading-flow/OffPolicyLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';
import '../../components/lesson-labs/camera-geometry-reading-flow/camera-geometry-reader.css';
import '../../components/lesson-labs/off-policy-reading-flow/off-policy-reader.css';

const files = '/learn-code/off-policy/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={`${files}${file}.stdout.txt`} filename={`${file}.stdout.txt`} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash) => lesson(id, 'math-foundations', hash);
const rl = id => lesson(id, 'reinforcement-learning');
const sampling = hash => math('monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts', hash);
const causal = math('causal-inference-do-calculus', '#9-estimate-an-identified-quantity');

export default {
title: 'On-Policy, Off-Policy & Importance Sampling',
readTime: '~75 min read + programs and practice',
hasIntegratedGuide: true,
content: () => <div className="cg-lesson ofp-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites={<><a href={rl('mdps-bellman-equations-dynamic-programming')}>MDPs, Bellman Equations & Dynamic Programming</a>: policy, return, and the values v and q. <a href={rl('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a>: averaging returns, and targets that contain a guess. <a href={math('random-variables-expectation-covariance')}>Random Variables, Expectation & Covariance</a>: average and variance.</>}>
Given a log made by one policy, work out what another policy would have earned. You will correct the average, find out when no correction is possible, measure how far to trust the number, and see which learning rules need a correction at all.
</LessonIntro>
<Prose>A crew looks after a pump. Each morning they either run it or service it, and every choice and its result goes into a log. The crew had odd habits: they serviced a good pump half of the time and mostly kept running a worn one. In their log, a three-day episode earns 3.875 on average. Now someone proposes a new policy: usually run the pump while it is good, and usually service it once it is worn. What would that have earned? Nobody wants to risk the pump to find out, so the log has to answer.</Prose>
<Prose opening="route">On a first pass read sections 1 to 6, then 9 and 10. Sections 7 and 8 are marked “Deeper” and can wait; practice 3 needs section 7. Programs and their printed results follow the sections they belong to.</Prose>

<H2>{"1. Two policies, one log"}</H2>
<Prose>The pump is in one of two states, good or worn. Here is everything that can happen from one morning to the next.</Prose>
<PumpFigure />
<Prose>Running a good pump earns 4, but half of the time the pump is worn afterwards. A worn pump still runs, for 1. Service costs 1 and always gives back a good pump. An episode is three mornings and starts with a good pump. We add up the rewards without a discount (<M>{"\\gamma=1"}</M>), which is safe because every episode ends after the third morning. We invented this pump so that every answer can be computed exactly.</Prose>
<Prose>Two policies meet in this story. The new policy runs a good pump more often and a worn pump less often.</Prose>
<PoliciesFigure />
<Prose>The policy that made the choices in the log is the <strong>behaviour policy</strong>, written <M>{"\\beta(a\\mid s)"}</M>. The policy we want to know about is the <strong>target policy</strong>, <M>{"\\pi(a\\mid s)"}</M>. If they are the same, we learn <strong>on-policy</strong>. If they differ, we learn <strong>off-policy</strong>. Neither of these two policies looks at the morning number. The best choice could depend on how many mornings are left, so the number still belongs to the state.</Prose>
<Prose>Why would anyone learn off-policy? Sometimes the log is all there is, as here. Sometimes a careful learner must keep trying things, while the policy it wants to learn about does not. And sometimes the policy has changed since the data was collected, and throwing the old data away would be a waste.</Prose>
<Prose>Five episodes from the log look like this. <M>{"G"}</M> is the return, the sum of the three rewards.</Prose>
<LogFigure />
<Prose>Averaging <M>{"G"}</M> over a long log gives 3.875. That is a correct answer to the wrong question: it is the value of <M>{"\\beta"}</M>. We want the value of <M>{"\\pi"}</M> from a good pump, <M>{"v_\\pi"}</M>. For this small world the Bellman equation gives it exactly: <strong>6.41</strong>. A real log comes without that number. We keep it aside to check our estimates.</Prose>

<H2>{"2. Count each episode as often as the new policy would make it"}</H2>
<Prose>Start with one morning and a good pump. The log runs it in half of the cases. The new policy would run it in four fifths. So the log contains too few runs, and each one should count <M>{"\\tfrac{4/5}{1/2}=1.6"}</M> times. It contains too many services, and each should count <M>{"\\tfrac{1/5}{1/2}=0.4"}</M> times. Check it on the reward of that morning:</Prose>
<Equation label="One morning, reweighted">{"\\begin{aligned}\\text{log, reweighted}\\quad&\\tfrac12\\cdot1.6\\cdot4+\\tfrac12\\cdot0.4\\cdot(-1)=3\\\\ \\text{new policy}\\quad&\\tfrac45\\cdot4+\\tfrac15\\cdot(-1)=3\\end{aligned}"}</Equation>
<Prose>This is <strong>importance sampling</strong>: draw from one distribution, and weight each draw so that the average belongs to another. <a href={sampling('#2-spend-randomness-on-the-right-calculation')}>Monte Carlo Methods & MCMC</a> derives it for a single draw. <a href={lesson('recommender-systems-collaborative-filtering-matrix-factorization', 'classical-ml', '#12-optional-distinguish-logged-rewards-from-a-new-policy')}>Recommender Systems</a> uses it for logs with one decision, and <a href={causal}>Causal Inference</a> for treatments. The new part here is that one choice changes the state in which the next one is made.</Prose>
<Prose>So take a whole episode. How much more often would the new policy produce it?</Prose>
<EpisodeFigure />
<Prose>The chance of an episode is a product: the chance of each action, times the chance of what the pump then does. The pump does not know which policy chose the action. Its chances appear above and below the line, and they cancel. Only the <strong>ratio</strong> of each step is left,</Prose>
<Equation label="Ratio of one step">{"\\rho_t=\\frac{\\pi(A_t\\mid S_t)}{\\beta(A_t\\mid S_t)},"}</Equation>
<Prose>and episode <M>{"i"}</M> gets the product of its ratios, the <strong>episode ratio</strong></Prose>
<Equation label="Ratio of an episode">{"W_i=\\rho_{0:T-1}=\\rho_0\\,\\rho_1\\cdots\\rho_{T-1}."}</Equation>
<Prose>When we speak of a single episode, we leave out the index and write <M>{"W"}</M>. The rest follows as for one morning. The chance of an episode under <M>{"\\beta"}</M>, times <M>{"W"}</M>, is its chance under <M>{"\\pi"}</M>. So averaging <M>{"W\\,G"}</M> over the log is averaging <M>{"G"}</M> over what the new policy would do:</Prose>
<Equation label="Off-policy identity">{"\\mathbb E_\\beta\\bigl[W\\,G\\bigr]=\\mathbb E_\\pi\\bigl[G\\bigr]=v_\\pi."}</Equation>
<Prose>Our pump has only sixteen possible episodes, so a program can list them all and add them up.</Prose>
<Program file="pump_world.py" />
<Output file="pump_world.py" />
<Prose>The two chance columns are the two policies. The last column turns one into the other. Run, service, run has a chance of 3% under <M>{"\\beta"}</M> and 24% under <M>{"\\pi"}</M>, so it counts 7.68 times. Three services in a row hardly count at all.</Prose>
<Prose>Notice what we did not need. We never used how likely the pump is to wear out, so the method works without a model. We did need <M>{"\\beta(A_t\\mid S_t)"}</M>, the chance with which the log’s policy took the action that it took. The best moment to write that number down is when the action is chosen.</Prose>

<H2>{"3. What the log cannot tell you"}</H2>
<Prose>A ratio can make a rare choice count more. It cannot do anything for a choice that never happened. Suppose the crew had <em>never</em> serviced a worn pump, and everything else stayed the same. Then both of these worlds fit their log.</Prose>
<TwoWorldsFigure />
<Prose>In world A service repairs a worn pump, as before. In world B it costs 6 and repairs nothing. The new policy services worn pumps, so it is worth 6.41 in one world and 1.46 in the other. Yet the two logs are the same, episode by episode, and average 4.16 in both. No calculation on this log can tell the worlds apart, however long the log is.</Prose>
<Prose>The condition we need is <strong>coverage</strong>: wherever <M>{"\\pi"}</M> can get to, every action that <M>{"\\pi"}</M> might take must have a chance under <M>{"\\beta"}</M>,</Prose>
<Equation label="Coverage">{"\\pi(a\\mid s)>0\\;\\Rightarrow\\;\\beta(a\\mid s)>0."}</Equation>
<Prose>What happens if you calculate anyway? With an endless log the average of <M>{"W\\,G"}</M> settles at 3.35. The other average, which section 4 introduces, settles at 7.53. Both look calm, and both are wrong.</Prose>
<Prose>There is one warning sign. With coverage, the ratios average exactly 1, because they turn chances that add to 1 into other chances that add to 1. Here they average only 0.445. The missing 0.555 is the chance that <M>{"\\pi"}</M> does something the log has never seen. In a finite log the average ratio also moves by luck, so compare its distance from 1 with its own standard error. For 400 episodes of our covered log, that error is about 0.085.</Prose>
<FlowCheck prompt={<>Turn it round. The log contains an action that the new policy never takes. Is that a problem?</>}><Prose>Not for being right. Such an episode gets a ratio of 0 and drops out of the sum. Coverage asks only that the log contains what <M>{"\\pi"}</M> does. But every dropped episode is data you paid for and cannot use.</Prose></FlowCheck>

<H2>{"4. Two averages"}</H2>
<Prose>Take the five episodes of section 1 again and give each its ratio.</Prose>
<Table caption="Five logged episodes with their ratios" headings={['Episode', 'W', 'G', 'W × G']} rows={[['service, run, service (worn)', '1.920', '2', '3.840'], ['service, service, run', '0.256', '2', '0.512'], ['run, service, service', '0.256', '2', '0.512'], ['service, service, service', '0.064', '−3', '−0.192'], ['run, run, service', '1.024', '7', '7.168'], ['Sum', '3.520', '10', '11.840']]} />
<Prose>There are two natural ways to finish. We can divide by the number of episodes: <M>{"11.84/5=2.37"}</M>. Or we can divide by how much the episodes count together: <M>{"11.84/3.52=3.36"}</M>. For a log of <M>{"N"}</M> episodes these are the <strong>ordinary</strong> and the <strong>weighted</strong> estimate:</Prose>
<Equation label="Ordinary and weighted estimates">{"\\begin{aligned}\\hat v_{\\text{ordinary}}&=\\frac1N\\sum_{i=1}^N W_iG_i\\\\ \\hat v_{\\text{weighted}}&=\\frac{\\sum_i W_iG_i}{\\sum_i W_i}\\end{aligned}"}</Equation>
<Prose>Neither is near 6.41. Five episodes are very few, and this log happens to contain none of the episodes that count most. How do the two behave over many logs?</Prose>
<BiasFigure />
<Prose>These curves are exact. The ordinary estimate is <strong>unbiased</strong>: its average is 6.41 at every size of log. But it is wild. With one episode its spread is 13.6, and one possible value is <M>{"7.68\\times7=53.8"}</M>, although no episode can earn more than 12.</Prose>
<Prose>The weighted estimate is a true average of returns that were seen, so it always stays between the smallest and the largest of them. It pays with a <strong>bias</strong>. With a single episode the ratio cancels, <M>{"W_1G_1/W_1=G_1"}</M>, and what is left is the plain return of the log: 3.875 on average, the value of the wrong policy. As the log grows, the bias fades.</Prose>
<Prose>Try it: which of the two would you rather have for a log of 5 episodes, and which for 200?</Prose>
<AveragesLab />
<Prose>With one or two episodes most ordinary estimates lie far too low, and a few lie far too high. Only their average is right. The weighted estimates lie closer together. For this pump the weighted estimate is the better bet at every size shown: what the bias costs is always less than what the smaller spread saves. That is common, but no law guarantees it. What can be said in general, with coverage and when the averages involved are finite: the ordinary estimate is unbiased, and both settle at <M>{"v_\\pi"}</M> as the log grows.</Prose>
<Program file="exact_bias.py" />
<Output file="exact_bias.py" />
<Prose><strong>Deeper: how can the bias of a fraction be exact?</strong> The sum in the denominator is the trouble. The program removes it with <M>{"1/x=\\int_0^\\infty e^{-ux}\\,du"}</M>. Inside the integral the episodes separate into a product, because <M>{"e^{-u(W_1+W_2)}=e^{-uW_1}e^{-uW_2}"}</M>, and each factor is an average over sixteen episodes. For two episodes we can also add up all 256 pairs, and the two answers agree.</Prose>
<H3>{"One episode at a time"}</H3>
<Prose>The weighted estimate does not need the whole log in memory. Let <M>{"U"}</M> be the sum of the ratios so far. For each new episode, first add its ratio to <M>{"U"}</M>, then move the estimate:</Prose>
<Equation label="Running weighted estimate">{"\\begin{aligned}U&\\leftarrow U+W_i\\\\ V&\\leftarrow V+\\frac{W_i}{U}\\,(G_i-V)\\end{aligned}"}</Equation>
<Prose>With all ratios equal to 1 this is the ordinary running mean, with steps 1, 1/2, 1/3 and so on.</Prose>

<H2>{"5. How many episodes is the log worth?"}</H2>
<Prose>In a reweighted log a few episodes do most of the work. Each bar below is one episode, and its height is the episode ratio.</Prose>
<RatiosFigure />
<Prose>In the upper log one bar holds a third of the whole weight. The log has 20 episodes, but it behaves like a smaller one. How much smaller? Suppose for a moment that the ratios are fixed numbers and that every return has the same variance <M>{"\\sigma^2"}</M>. Then the weighted average has variance <M>{"\\sigma^2\\sum W_i^2/(\\sum W_i)^2"}</M>. A plain average of <M>{"m"}</M> returns has variance <M>{"\\sigma^2/m"}</M>. Set them equal and solve for <M>{"m"}</M>:</Prose>
<Equation label="Effective sample size">{"\\mathrm{ESS}=\\frac{\\bigl(\\sum_i W_i\\bigr)^2}{\\sum_i W_i^2}."}</Equation>
<Prose>This is the <strong>effective sample size</strong>. It is <M>{"N"}</M> when all ratios are equal and 1 when a single episode carries everything. The upper log is worth 6.1 of its 20 episodes. (The quantity of the same name in <a href={sampling('#7-measure-the-error-caused-by-dependence')}>Monte Carlo Methods & MCMC</a> measures something else: how much a chain of <em>dependent</em> draws is worth.)</Prose>
<Prose><strong>Do not trust a high value alone.</strong> The formula never looks at the returns, and it knows nothing about episodes that did not occur. The lower log shows this. Each of its episodes is a single choice. The new policy takes a certain action half of the time, and the log’s policy takes it once in a hundred times. In 50 episodes that action is missing with a chance of <M>{"0.99^{50}=0.605"}</M>. Then all ratios are equal, <M>{"0.5/0.99=0.505"}</M>, and the formula reports a perfect 50 of 50, although half of what the new policy does has never been seen. The average ratio of 0.505 is the only alarm.</Prose>
<Prose>Now to what makes ratios uneven. One cause is the distance between the two policies. The other is length: every further step multiplies in another ratio. The lab moves the target policy away from the log’s policy. At distance 1 it is our new policy. It shows which share of a very long log is left.</Prose>
<WorthLab />
<Prose>At distance 0 nothing is lost at any length. At distance 1 a three-morning log keeps 26% of its worth, and an eight-morning log 2%. The loss is a multiplication per step, so long episodes are the hard case for this whole family of methods. The share applies to long logs. In short ones the effective sample size varies and is higher on average, because the rare, heavy episodes are often missing: about 6.8 of 20 for our pump, where 26% would be 5.2.</Prose>

<H2>{"6. A reward does not depend on later choices"}</H2>
<Prose>So far the reward of the first morning is multiplied by all three ratios. But what the crew does on the third morning cannot change what the first one earned. Do we need those later ratios?</Prose>
<TriangleFigure />
<Prose>We do not. Stand at any state and look at the next ratio before the action is drawn. Its average is</Prose>
<Equation label="The next ratio averages one">{"\\sum_a\\beta(a\\mid s)\\,\\frac{\\pi(a\\mid s)}{\\beta(a\\mid s)}=\\sum_a\\pi(a\\mid s)=1."}</Equation>
<Prose>(The first step needs coverage.) Once a reward has been paid, everything still to come multiplies it by 1 on average. Such factors do not move the average. Usually they only add noise, so we may leave them out. Each reward keeps the ratios up to its own action:</Prose>
<Equation label="Per-decision estimate">{"\\hat v_{\\text{per-decision}}=\\frac1N\\sum_{i=1}^N\\sum_{t=0}^{T-1}\\gamma^t\\rho^{(i)}_{0:t}\\,R^{(i)}_{t+1}."}</Equation>
<Prose>This is <strong>per-decision</strong> importance sampling. It is unbiased under the same conditions. For the episode in the drawing it gives 32.32 instead of 53.76. The weighted version divides once for each morning: the reward total of morning <M>{"t"}</M> by the sum of the ratios <M>{"\\rho_{0:t}"}</M>.</Prose>
<Prose>The program below has all of these estimators as short functions on two tables, rewards and ratios. It applies them to the five episodes, and then to thousands of separate logs. The last two rows of each table belong to section 8.</Prose>
<Program file="off_policy_estimators.py" />
<Output file="off_policy_estimators.py" />
<Prose>“Typical error” is the root of the mean squared distance from 6.41, so it contains both bias and spread. The plain average of the log stays wrong by about 2.5 however long the log is. Per-decision ratios cut the error of the ordinary estimate by almost 40% at every size.</Prose>
<Prose>With weighting the gain is smaller, and it does not last. The weighted per-decision estimate is ahead at 5 and 20 episodes and slightly behind at 100 (0.531 against 0.505). Leaving out a factor that averages 1 usually removes noise, but not always. An extreme case shows why: a task pays +1 and then −1, whatever you do. Every return is 0, so the ordinary estimate is 0 in every log. The per-decision estimate is an average of <M>{"\\rho_0-\\rho_0\\rho_1"}</M>, which is right on average and wrong in almost every log. The noise in the two rewards had cancelled, and now it does not.</Prose>

<H2>{"7. Deeper: when the variance is infinite"}</H2>
<Prose>More episodes make the spread smaller, in proportion to <M>{"1/\\sqrt N"}</M>. That rule assumes a finite variance to begin with. With products of ratios, that can fail.</Prose>
<Prose>Take a second pump. It survives each day of running with chance 0.8, and the episode ends when it fails. The return is the number of days it ran, 5 on average. The target policy always runs it. The crew that made the log runs it with a chance <M>{"p_{\\text{run}}"}</M> each day and otherwise stops it, which ends the episode. An episode with a stop gets ratio 0. An episode that ran for <M>{"k"}</M> days until the pump failed gets <M>{"W=1/p_{\\text{run}}^k"}</M>.</Prose>
<Prose>The variance is finite only if the average of <M>{"(W\\,G)^2"}</M> is. Collect that average by the length of the episode:</Prose>
<Equation label="Average squared term">{"\\begin{aligned}\\mathbb E\\bigl[(WG)^2\\bigr]&=\\sum_{k\\ge1}\\underbrace{0.2\\cdot0.8^{k-1}p_{\\text{run}}^k}_{\\text{chance}}\\;\\underbrace{\\frac{1}{p_{\\text{run}}^{2k}}}_{W^2}\\;k^2\\\\ &=\\sum_{k\\ge1}0.2\\cdot0.8^{k-1}\\,\\frac{k^2}{p_{\\text{run}}^{k}}.\\end{aligned}"}</Equation>
<Prose>Long episodes are rare but count enormously. Which effect wins? Watch the contributions day by day. The scale is logarithmic: each line stands for 100,000 times the one below it.</Prose>
<SumLab />
<Prose>The sum is finite only while <M>{"0.8/p_{\\text{run}}<1"}</M>. A crew that stops the pump on one day in five, or more often, makes a log with infinite variance, for a perfectly ordinary task whose value is 5.</Prose>
<Prose>What does that look like in practice? We made 400 logs of each size.</Prose>
<LongLogsFigure />
<Program file="infinite_variance.py" />
<Output file="infinite_variance.py" />
<Prose>At 0.9 the estimates close in on 5 as usual. At 0.5, even with 100,000 episodes, the middle estimate is 3.99, and 80% of the logs answer too low. The very long episodes that should lift the average are missing from most logs, and the few logs that contain one overshoot.</Prose>
<Prose>You may read that such an estimate never settles. More carefully: the average of <M>{"W\\,G"}</M> itself is finite, and that is enough for the law of large numbers, so the estimate does approach 5. What fails is the usual speed, and with it every error bar that is built on a variance. Weighting helps only in part here (4.20 at 100,000), since its ratios are the same.</Prose>

<H2>{"8. Deeper: start from a guess, correct it with the log"}</H2>
<Prose>Until now the log had to supply the whole value. Suppose we also have a rough idea of the values, from a simple model or an expert. On its own it may be wrong. Used as a starting point, it leaves only its mistakes for the log to correct.</Prose>
<Prose>Write <M>{"\\hat Q(s,a)"}</M> for the guess, and <M>{"\\hat V(s)=\\sum_a\\pi(a\\mid s)\\hat Q(s,a)"}</M> for its average under the target policy. Go through an episode from the last step to the first:</Prose>
<Equation label="Doubly robust estimate">{"\\begin{aligned}\\hat v_t&=\\hat V(S_t)+\\rho_t\\,\\bigl(\\text{surprise}_t\\bigr)\\\\ \\text{surprise}_t&=R_{t+1}+\\gamma\\hat v_{t+1}-\\hat Q(S_t,A_t)\\end{aligned}"}</Equation>
<Prose>After the last step <M>{"\\hat v"}</M> is 0. This is the <strong>doubly robust</strong> estimate. For the pump our guess is crude: today’s reward, repeated for every morning that is left. Here it is at work on run, service, run.</Prose>
<CorrectionFigure />
<Prose>On the third morning the guess for running a good pump is 4, the reward is 4, and nothing needs correcting. On the second morning the guess for service was −2: two mornings at −1. In fact service costs 1 and makes a good last morning possible, so the surprise is <M>{"-1+3-(-2)=4"}</M>, and it counts 3 times. The episode ends up at 13.8. The per-decision estimate gave it 32.32, the ordinary one 53.76.</Prose>
<Prose>Why is the average still right with a wrong guess? By section 6, <M>{"\\rho_t"}</M> times <M>{"\\hat Q(S_t,A_t)"}</M> averages exactly <M>{"\\hat V(S_t)"}</M>. The guess is added once and taken away once. This works for any guess that was fixed without looking at the log being scored, as long as <M>{"\\beta"}</M> is known.</Prose>
<Prose>Look again at the last rows of the table in section 6. The crude guess alone says 9.0. Corrected by the log, it averages close to 6.41, with a slightly smaller error than the per-decision estimate (1.71 against 1.86 at 20 episodes). With exact values as the guess the error falls to 0.53. It does not fall to 0, because whether the pump wears out is still luck. A bad enough guess can also add noise.</Prose>
<Prose>The name comes from the case in which <M>{"\\beta"}</M> is not recorded and has to be estimated too. Then, for a long log, the answer comes out right if <em>either</em> the estimated <M>{"\\beta"}</M> or the guessed <M>{"\\hat Q"}</M> is right. Not both need to be, but one must. The two should be fitted on other episodes than the ones they are applied to. <a href={causal}>Causal Inference</a> shows the one-decision version and how to split the data.</Prose>
<Prose><strong>Other ways round the long product.</strong> Retrace cuts each ratio off at 1. The tree-backup method averages over actions with <M>{"\\pi"}</M> instead of dividing by <M>{"\\beta"}</M>. Another family weights each <em>state</em> by how much more often the target policy visits it, and so avoids the product over steps. Each gives something up: longer paths fade out faster, or a further quantity has to be estimated. <a href={rl('a3c-impala-scalable-distributed-rl') + '#7-two-limits-two-jobs'}>A3C, IMPALA & Scalable Distributed RL</a> uses cut ratios while training.</Prose>

<H2>{"9. Why one-step Q-learning needs no ratio"}</H2>
<Prose>We have been judging a fixed policy. Most learning methods also update a value after every step, from data made by some other policy. Do they all need ratios?</Prose>
<Prose>The best action values satisfy the optimality equation from <a href={rl('mdps-bellman-equations-dynamic-programming')}>MDPs, Bellman Equations & Dynamic Programming</a>:</Prose>
<Equation label="Optimality equation for action values">{"\\begin{aligned}q_*(s,a)=\\sum_{s',r}&\\,p(s',r\\mid s,a)\\\\ &\\times\\bigl[r+\\gamma\\max_{a'}q_*(s',a')\\bigr].\\end{aligned}"}</Equation>
<Prose>The sum is an average over what the world does after action <M>{"a"}</M> in state <M>{"s"}</M>. A logged step is one sample of exactly that. So replace the average by the one next state that occurred, and <M>{"q_*"}</M> by the current table <M>{"Q"}</M>. This gives a target,</Prose>
<Equation label="One-step target">{"R_{t+1}+\\gamma\\max_{a'}Q(S_{t+1},a'),"}</Equation>
<Prose>and <strong>one-step Q-learning</strong> moves <M>{"Q(S_t,A_t)"}</M> a little towards it after every step. The actions come from <M>{"\\beta"}</M>, and the values are those of the best policy. That is off-policy, and there is no ratio in sight. Why is that allowed?</Prose>
<Prose>Ask one question about every action that appears in a target: was it given, sampled or computed?</Prose>
<TargetsFigure />
<ul><li><strong>Given.</strong> The result is stored under this action. We ask what happens <em>after</em> it, so it does not matter how often <M>{"\\beta"}</M> takes it.</li>
<li><strong>Sampled.</strong> <M>{"\\beta"}</M> drew this action, and the target treats it as typical. If the target policy would choose differently, it needs its ratio.</li>
<li><strong>Computed.</strong> The target looks at all actions in the table. Nothing was drawn, so there is nothing to correct.</li></ul>
<Prose>The one-step target contains <M>{"A_t"}</M>, which is given, and the maximum, which is computed. The next state is sampled, but by the pump, and the pump behaves the same for every policy. No sampled action is left.</Prose>
<Prose>Check it on the first morning with a good pump. After running, the pump is still good or worn, half of the time each. With two mornings left, the best values are 6.5 for a good pump and 3 for a worn one, so the target is <M>{"4+6.5=10.5"}</M> or <M>{"4+3=7"}</M>. The average is 8.75, which is exactly <M>{"q_*"}</M>, whoever decided to run.</Prose>
<Prose>The other two targets in the drawing do contain a sampled action. In <M>{"R_{t+1}+\\gamma V(S_{t+1})"}</M> for the value of a <em>state</em>, the action <M>{"A_t"}</M> is part of what we average over. A two-step target for the value of an action under <M>{"\\pi"}</M> contains <M>{"A_{t+1}"}</M>, so its later part needs <M>{"\\rho_{t+1}"}</M>:</Prose>
<Equation label="Two-step target with its ratio">{"R_{t+1}+\\gamma\\rho_{t+1}\\bigl(R_{t+2}+\\gamma V(S_{t+2})\\bigr)."}</Equation>
<Program file="which_targets_need_a_ratio.py" />
<Output file="which_targets_need_a_ratio.py" />
<Prose>Without a ratio, the value of the state comes out as 5.36 instead of 6.41, and the two-step target as 6.25 instead of 7.11. More data does not repair either. Some systems use several steps without any ratio all the same, and accept the bias in exchange for less noise. That is a choice to make knowingly, and sometimes it works well.</Prose>
<Prose>“No ratio” does not mean “any log will do”. Coverage is still needed: a pair that never occurs is never updated, and the maximum may then pick a number that nobody has checked. For values that settle at <M>{"q_*"}</M> in a table, every pair must <a href={rl('exploration-vs-exploitation-greedy-ucb-thompson-sampling')}>keep being tried</a>, and the steps must shrink in the right way. <a href={rl('q-learning-sarsa') + '#7-what-the-theorems-promise'}>Q-Learning & SARSA</a> gives those conditions. Also, <M>{"\\beta"}</M> still decides <em>which</em> pairs are updated often. In a table each pair has its own number and this only changes the speed. In a network, pairs share weights, and it can matter a great deal: see <a href={rl('dqn-rainbow-extensions') + '#2-when-learning-runs-away'}>DQN & Rainbow Extensions</a>.</Prose>
<Prose><strong>Deeper: whole episodes and a greedy target.</strong> If <M>{"\\pi"}</M> always takes the best action, the ratio is 0 for any other action. Then an estimate from whole returns learns only from the end of an episode, after the last action that was not the best one. The one-step target learns from every step. This is one reason why it is so widely used.</Prose>

<H2>{"10. Before you act on the number"}</H2>
<Prose>An off-policy estimate usually ends in a decision: do we try the new policy? Report these points along with it.</Prose>
<ol><li><strong>Where <M>{"\\beta"}</M> comes from.</strong> Recorded when the action was chosen, or estimated afterwards? If estimated, from what?</li>
<li><strong>Coverage.</strong> List the actions the new policy takes that are rare or absent in the log. Do this before computing anything.</li>
<li><strong>The average ratio,</strong> with its standard error. An average far from 1, compared with that error, points to missing actions or a wrong <M>{"\\beta"}</M>.</li>
<li><strong>The effective sample size,</strong> and the share of the largest single ratio.</li>
<li><strong>Two estimators.</strong> If ordinary and weighted disagree widely, the log is too short for the question.</li>
<li><strong>An interval,</strong> for example by <a href={math('hypothesis-testing-confidence-intervals')}>drawing episodes again with replacement</a>. It can only reuse episodes that occurred, so it is too narrow when an important one is missing.</li>
<li><strong>The value of the log itself.</strong> The plain average is a safe comparison, because it needs no ratio.</li></ol>
<Prose>And the question we began with? The new policy is worth 6.41 per episode, and the crew’s habits earned 3.875, so it deserves a trial. A log of 100 episodes would have been enough to see that: the weighted estimate then typically misses 6.41 by about 0.5.</Prose>
<Prose>If an estimate passes these points, the next step is a small, supervised trial of the new policy. Those episodes are on-policy and need no correction.</Prose>
<Prose>One danger does not show up in any of these numbers. Suppose the crew also listened to the pump, serviced it when it rattled, and did not write that down. Then the recorded state does not explain their choices. The ratios are wrong although every recorded number is correct. <a href={causal}>Causal Inference</a> calls this a hidden common cause. The remedy is to record what the decision was based on.</Prose>
<H3>{"In a library"}</H3>
<Prose>For real logs there are maintained tools. SCOPE-RL is one of them. Its documentation, read in December 2026, uses these names. We did not run it here.</Prose>
<Table caption="Our functions and SCOPE-RL’s names (not run here)" headings={['This lesson', 'SCOPE-RL']} rows={[[<Id>ordinary</Id>, 'Trajectory-wise Importance Sampling (TIS)'], [<Id>per_decision</Id>, 'Per-Decision Importance Sampling (PDIS)'], [<Id>weighted</Id>, 'Self-Normalized Trajectory-wise Importance Sampling'], [<Id>weighted_per_decision</Id>, 'Self-Normalized Per-Decision Importance Sampling'], [<Id>doubly_robust</Id>, 'Doubly Robust (DR)']]} />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Hints in a quiz — core"}</H3>
<Prose>A quiz app may show a hint before each of two questions. The app that made the log showed a hint with chance 1/4. The proposed app would show one with chance 1/2. The reward is the number of points for each question. Four players:</Prose>
<Table caption="Four logged players" headings={['Player', 'Question 1', 'Question 2']} rows={[['A', 'hint, 0 points', 'hint, 3 points'], ['B', 'no hint, 1 point', 'no hint, 1 point'], ['C', 'no hint, 0 points', 'hint, 2 points'], ['D', 'no hint, 1 point', 'no hint, 0 points']]} />
<Prose>By hand, compute (a) the ordinary, (b) the weighted and (c) the per-decision estimate, and (d) the effective sample size. (e) No player got more than 3 points. How does your answer to (a) fit with that?</Prose>
<details><summary>Hint</summary><Prose>There are only two step ratios: one for a hint and one for no hint.</Prose></details>
<details><summary>Solution</summary><Prose>The step ratios are 2 for a hint and <M>{"\\tfrac{1/2}{3/4}=\\tfrac23"}</M> for none. The episode ratios are 4, 4/9, 4/3 and 4/9, with sum 56/9. The returns are 3, 2, 2 and 1.</Prose><Prose>(a) <M>{"(12+\\tfrac89+\\tfrac83+\\tfrac49)/4=16/4=4"}</M>.</Prose><Prose>(b) <M>{"16\\,/\\,\\tfrac{56}{9}=\\tfrac{18}{7}\\approx2.57"}</M>.</Prose><Prose>(c) A: <M>{"2\\cdot0+4\\cdot3=12"}</M>. B: <M>{"\\tfrac23+\\tfrac49=\\tfrac{10}{9}"}</M>. C: <M>{"0+\\tfrac43\\cdot2=\\tfrac83"}</M>. D: <M>{"\\tfrac23"}</M>. The sum is 148/9, divided by 4: <M>{"\\tfrac{37}{9}\\approx4.11"}</M>.</Prose><Prose>(d) <M>{"(56/9)^2/(16+\\tfrac{16}{81}+\\tfrac{16}{9}+\\tfrac{16}{81})=\\tfrac{49}{23}\\approx2.13"}</M> of 4.</Prose><Prose>(e) The four ratios add up to 6.2, not 4. By luck this log contains more of what the new app would do than expected, and the ordinary estimate does not divide by that. It is right on average, not in each log. The weighted estimate cannot leave the range of 1 to 3.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A small slip in the code — core"}</H3>
<Prose>A colleague writes the per-decision estimate like this. It runs, and on the pump it settles at 3.76.</Prose>
<CodeBlock language="python" filename="colleague.py">{`total = 0.0
for episode in log:
    product = 1.0
    for state, action, chance, reward in episode:
        total += product * reward
        product *= pi[state][action] / chance
estimate = total / len(log)`}</CodeBlock>
<Prose>(a) What is wrong? (b) Which reward is most clearly treated wrongly, and what does the code compute for it? (c) Design the smallest test that would have caught this, with its expected result.</Prose>
<details><summary>Hint</summary><Prose>Write down the factor of the very first reward.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The reward is added before the ratio of its own action is multiplied in. The two lines must change places.</Prose><Prose>(b) The first reward gets the factor 1, so its average is that of the log’s policy: <M>{"\\tfrac12\\cdot4-\\tfrac12=1.5"}</M> instead of 3. The later rewards each miss one ratio too.</Prose><Prose>(c) A task with a single step. With the pump and one morning the answer must be 3, from the calculation in section 2, and the code returns about 1.5. A test with <M>{"\\pi=\\beta"}</M> would not notice anything, because all ratios are then 1.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Paid on the last day — deeper"}</H3>
<Prose>A lamp survives each day of use with chance 0.9. The target policy uses it every day until it fails. The only reward is 1, paid on the day it fails, and rewards are discounted with <M>{"\\gamma=0.9"}</M>, so a failure on day <M>{"k"}</M> gives <M>{"0.9^{k-1}"}</M>. The log’s policy uses the lamp each day with chance <M>{"p"}</M> and otherwise ends the episode. (a) For which <M>{"p"}</M> is the variance of the ordinary estimate finite? (b) Decide for <M>{"p=0.7"}</M> and <M>{"p=0.8"}</M>. (c) What is the true value? (d) Without the discount the return is always 1. Is <M>{"p=0.8"}</M> still fine?</Prose>
<details><summary>Hint</summary><Prose>Which factor does one more day add to chance × ratio² × return²?</Prose></details>
<details><summary>Solution</summary><Prose>(a) One more day multiplies the chance by <M>{"0.9\\,p"}</M>, the squared ratio by <M>{"1/p^2"}</M> and the squared return by <M>{"0.9^2"}</M>. Together that is <M>{"0.9^3/p=0.729/p"}</M>. The sum is finite if this is below 1, so for <M>{"p>0.729"}</M>.</Prose><Prose>(b) <M>{"p=0.7"}</M>: the factor is 1.041, infinite. <M>{"p=0.8"}</M>: 0.911, finite. The average square is <M>{"\\tfrac{0.1}{0.8}\\,/\\,(1-0.91125)=1.408"}</M>.</Prose><Prose>(c) <M>{"\\sum_k0.1\\cdot0.9^{k-1}\\cdot0.9^{k-1}=0.1/(1-0.81)=0.526"}</M>.</Prose><Prose>(d) No. The factor is now <M>{"0.9/0.8>1"}</M>. A discount makes late rewards small, and here that was just enough to tame the large ratios. The ordinary estimate has infinite variance although every return is the same number. The weighted estimate would be exactly 1 as soon as one episode counts.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Which targets need a ratio? — core"}</H3>
<Prose>The data comes from <M>{"\\beta"}</M>. For each target for <M>{"Q(S_t,A_t)"}</M>, name the ratio or ratios it needs and where they go.</Prose>
<ol><li>The value under <M>{"\\pi"}</M>, from <M>{"R_{t+1}+\\gamma Q(S_{t+1},A_{t+1})"}</M>, where <M>{"A_{t+1}"}</M> is what the log did next.</li>
<li>The value under <M>{"\\pi"}</M>, from <M>{"R_{t+1}+\\gamma\\sum_a\\pi(a\\mid S_{t+1})Q(S_{t+1},a)"}</M>.</li>
<li>The value under <M>{"\\pi"}</M>, from three rewards and then <M>{"V(S_{t+3})"}</M>.</li>
<li>The value under <M>{"\\beta"}</M>, from the target in 1.</li></ol>
<details><summary>Hint</summary><Prose>Given, sampled or computed? Then ask which policy did the sampling, and which one we want.</Prose></details>
<details><summary>Solution</summary><ol><li><M>{"A_{t+1}"}</M> is sampled, so <M>{"Q(S_{t+1},A_{t+1})"}</M> gets the factor <M>{"\\rho_{t+1}"}</M>. The reward <M>{"R_{t+1}"}</M> does not.</li>
<li>None. The next action is computed: the sum runs over all actions with the chances of <M>{"\\pi"}</M>. This target has the same average as the corrected target 1, without the noise of a drawn action. <a href={rl('q-learning-sarsa') + '#3-three-ways-to-read-the-next-state'}>Q-Learning & SARSA</a> gives it a name.</li>
<li><M>{"A_{t+1}"}</M> and <M>{"A_{t+2}"}</M> are sampled. <M>{"R_{t+1}"}</M> carries no ratio, <M>{"R_{t+2}"}</M> carries <M>{"\\rho_{t+1}"}</M>, and both <M>{"R_{t+3}"}</M> and <M>{"V(S_{t+3})"}</M> carry <M>{"\\rho_{t+1}\\rho_{t+2}"}</M>. Putting the full product on every term is also right on average, but usually noisier.</li>
<li>None. The action is sampled, but by the policy we ask about. All ratios are 1: this is on-policy.</li></ol></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. The third button — core"}</H3>
<Prose>A machine has three buttons, and an episode is one press. The log pressed them with chances 0.7, 0.3 and 0. The new policy would use 0.2, 0.5 and 0.3. Button 1 pays 4 on average and button 2 pays 6. Every payment lies between 0 and 10. (a) With an endless log, where do the ordinary and the weighted estimate settle? (b) What is the most precise true statement you can make about the value of the new policy? (c) How would you spend 50 further presses?</Prose>
<details><summary>Hint</summary><Prose>Split the value into a part the log knows and a part it does not.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Ordinary: <M>{"0.2\\cdot4+0.5\\cdot6=3.8"}</M>. Weighted: <M>{"3.8/0.7=5.43"}</M>.</Prose><Prose>(b) The missing part is 0.3 times something between 0 and 10. So the value lies between 3.8 and 6.8, and the log cannot narrow it down. The ordinary estimate silently assumes that button 3 pays 0, the weighted one that it pays 5.43, the average of the other two with the new policy’s weights.</Prose><Prose>(c) All on button 3. Its unknown payment is the only thing that keeps the interval wide.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. One episode at a time — core, code"}</H3>
<Prose>Write a class <Id>RunningAverage</Id> with a method <Id>add(ratio, total)</Id> that keeps the weighted estimate up to date without storing episodes. It must agree with the formula for the whole log. Test it on ratios 0, 0, 2, 0.5, 0 and 3 with returns 7, 1, 4, 10, −2 and 6. What should it answer after the first episode?</Prose>
<details><summary>Hint</summary><Prose>What is <M>{"U"}</M> after the first episode?</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="running_average.py">{`class RunningAverage:
    def __init__(self):
        self.value, self.total_ratio = None, 0.0   # None: nothing known yet

    def add(self, ratio, total):
        if ratio == 0:                             # the target policy never does this
            return self.value
        self.total_ratio += ratio
        old = 0.0 if self.value is None else self.value
        self.value = old + ratio / self.total_ratio * (total - old)
        return self.value


ratios, totals = [0, 0, 2, 0.5, 0, 3], [7, 1, 4, 10, -2, 6]
average = RunningAverage()
print([average.add(ratio, total) for ratio, total in zip(ratios, totals)])
print(sum(ratio * total for ratio, total in zip(ratios, totals)) / sum(ratios))`}</CodeBlock>
<CodeBlock kind="output" language="text" filename="running_average.stdout.txt">{`[None, None, 4.0, 5.2, 5.2, 5.636363636363637]
5.636363636363637`}</CodeBlock>
<Prose>With ratio 0 first, the update would divide 0 by 0. Skipping it is right: an episode the target policy cannot produce says nothing about it. Before the first useful episode the honest answer is “nothing known”, not 0, because 0 would look like an estimate.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Ship it? — core"}</H3>
<Prose>You receive this report. “We evaluated the new policy on 400 logged episodes of 12 steps. The weighted estimate is 9.1; the old policy earned 6.0. The effective sample size is 3. The average ratio is 0.6. An interval from drawing the episodes again with replacement is 8.7 to 9.4. We recommend switching.” Write a reply of five to eight sentences: what the numbers support, what you suspect, what you would ask for, and what you would do next.</Prose>
<details><summary>What a good reply contains</summary><Prose>The estimate rests on about three episodes, so neither 9.1 nor a gain of 3.1 is supported. The narrow interval is no comfort: it draws again from the same few episodes and cannot know of others.</Prose><Prose>The average ratio of 0.6 has two readings. With an effective sample size of 3 in 400, the ratios are so uneven that their average has a standard error of about 0.35, so 0.6 could be bad luck. (<M>{"\\sum W^2=(400\\cdot0.6)^2/3=19{,}200"}</M>, so the squared ratio averages 48.) Or actions of the new policy are missing from the log. The report cannot tell which.</Prose><Prose>Ask for: how the chances of the old policy were obtained; a list of the new policy’s actions that are rare or absent in the log; the ordinary and per-decision estimates; the three heaviest episodes, to read by hand.</Prose><Prose>Then: do not switch. Shorten the question (fewer steps, or a new policy closer to the old one), or run a small supervised trial. It would be just as wrong to conclude that the new policy is bad. The log simply does not say.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition (2020 printing), sections 5.5 to 5.7. The same two averages on a game of blackjack (example 5.4), and an example with infinite variance (example 5.5).</li>
<li><a href="https://web.stanford.edu/class/archive/cs/cs234/cs234.1254/slides/lecture10post.pdf">Stanford CS234, lecture 10</a> (slides, 2025). Off-policy evaluation as a tool for decisions, with importance sampling and its limits.</li>
<li><a href="https://arxiv.org/abs/1911.06854">Voloshin, Le, Jiang and Yue, Empirical Study of Off-Policy Policy Evaluation</a>. Many estimators on many tasks. Read it when you have to choose one for a real log.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li>Sutton and Barto, 2020 printing (linked above): behaviour and target policy, coverage, ordinary and weighted estimates (section 5.5), the running update (5.6), learning from the tails of episodes (5.7), per-decision ratios (5.9), ratios in multi-step targets (7.3) and tree backup (7.5). The caption of its figure 5.4 says that ordinary estimates with infinite variance do not converge to the true value; section 7 says why we put it differently. Its section 5.9 says that the weighted per-decision estimates its authors know of do not settle at the true value. The one used here divides once per time step, and it does settle there: the average for each time step comes out right on its own (Thomas and Brunskill, below, treat this version).</li>
<li><a href="https://arxiv.org/abs/1511.03722">Jiang and Li (2016), Doubly Robust Off-policy Value Evaluation for Reinforcement Learning</a>: per-decision and weighted estimates, the recursion of section 8, and its unbiasedness for a guess made without the log.</li>
<li><a href="https://arxiv.org/abs/1604.00923">Thomas and Brunskill (2016), Data-Efficient Off-Policy Policy Evaluation for Reinforcement Learning</a>: when the weighted estimates settle at the right value, and how their bias moves from the old policy’s value to the new one’s.</li>
<li><a href="https://arxiv.org/abs/1910.06508">Liu, Bacon and Brunskill (2020), Understanding the Curse of Horizon in Off-Policy Evaluation via Conditional Importance Sampling</a>: cases in which per-decision ratios do not help.</li>
<li><a href="https://warwick.ac.uk/fac/sci/statistics/research/crism/workshops/lms2018/owen_-_4.pdf">Owen (2018), lecture slides on importance sampling</a>: effective sample size and its assumptions. <a href="https://arxiv.org/abs/1511.01437">Chatterjee and Diaconis</a> study how many samples are needed, and why an estimated variance is a poor alarm.</li>
<li><a href="https://arxiv.org/abs/1606.02647">Munos and colleagues (2016), Safe and Efficient Off-Policy Reinforcement Learning</a>: ratios cut at 1 (Retrace), and tree backup in the same frame. <a href="https://arxiv.org/abs/1810.12429">Liu and colleagues (2018)</a> weight states instead of paths (abstract).</li>
<li><a href="https://arxiv.org/abs/1901.07510">Hernandez-Garcia and Sutton (2019), Understanding Multi-step Deep Reinforcement Learning</a>: ratios in multi-step targets, and experiments in which leaving them out worked well. <a href="https://mcmachado.github.io/cmput655/f23/slides/lecture_5_12.pdf">Machado, CMPUT 655</a> (slides, 2023): why one-step Q-learning needs none.</li>
<li><a href="https://github.com/hakuhodo-technologies/scope-rl">SCOPE-RL</a>: names of the estimators, read on 24 December 2026.</li>
<li><a href="/learn-code/off-policy/data-provenance.md">About the data</a> and <a href="/learn-code/off-policy/README.md">how to run the programs</a>, including the <a href="/learn-code/off-policy/test_off_policy.py">checks</a> that do not depend on luck.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: a log averages to the value of the policy that made it. Multiplying each episode by how much more often the target policy would produce it moves the average to the target policy. The world’s own chances cancel, so no model is needed, but the log must contain what the target policy does. Dividing by the number of episodes is right on average and wild. Dividing by the sum of ratios is calmer and leans towards the old policy while the log is short. Uneven ratios shrink a log, a little more with every step. Rewards need only the ratios up to their own action. And a learning target needs a ratio only for actions that were sampled.</Prose>
<Prose>You have the essentials if you can, without the page: compute both averages for three short episodes; describe two worlds that one log cannot tell apart; say what an effective sample size does not see; explain why a later ratio may be dropped; and go through a target action by action to decide whether it needs a ratio. Given someone’s off-policy estimate, name the first three numbers you would ask for.</Prose>
<Prose><a href={rl('q-learning-sarsa')}>Q-Learning & SARSA</a> turns the one-step target of section 9 into complete learning methods. <a href={rl('ppo-proximal-policy-optimization')}>PPO</a> reuses recent data with one ratio per step and limits how far it may move. <a href={rl('offline-rl-conservative-q-learning-cql')}>Offline RL & Conservative Q-Learning</a> learns a policy, not just a value, from a fixed log, where missing actions become the main problem. In <a href={lesson('grpo-rloo-kto-advanced-preference-methods', 'large-language-models')}>GRPO, RLOO & KTO</a> the episode is a written answer, and each step is a token.</Prose></section>
</div> };
