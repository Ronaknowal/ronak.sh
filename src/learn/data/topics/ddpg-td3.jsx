import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChainFigure, DelayFigure, GapsFigure, LoopFigure, PlaneFigure, PostFigure, ReturnFigure, SpikeFigure, TanhFigure, TwoCriticsFigure } from '../../components/lesson-labs/ddpg-td3-reading-flow/DtdFigures.jsx';
import { BackLab, PairLab, PromiseLab, SlopeLab } from '../../components/lesson-labs/ddpg-td3-reading-flow/DtdLabs.jsx';
import { AddedFigure, PendulumFigure, ReturnsFigure, RoomsCurves } from '../../components/lesson-labs/ddpg-td3-reading-flow/DtdRuns.jsx';
import { Table } from '../../components/lesson-labs/ddpg-td3-reading-flow/DtdShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ddpg-td3/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Branch = ({ title, next, children }) => <section className="dtd-branch" aria-label={`Deeper branch: ${title}`}><p className="dtd-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="dtd-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const dqn = topic('dqn-rainbow-extensions'), qLearning = topic('q-learning-sarsa'), policyGradient = topic('policy-gradient-methods-reinforce-a2c'), contracts = topic('rl-environment-contracts-termination-evaluation'), offPolicy = topic('on-policy-off-policy-importance-sampling'), sac = topic('sac-soft-actor-critic-maximum-entropy-rl'), offline = topic('offline-rl-conservative-q-learning-cql');

export default { title: 'DDPG, TD3 & Continuous Action Spaces', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="dtd-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Q-learning with a network, a replay buffer and a target network, as in DQN & Rainbow Extensions; the policy gradient theorem, actor and critic, as in Policy Gradient Methods (REINFORCE, A2C); the chain rule and backpropagation; slopes of functions with several inputs.">Learn to choose amounts: a force, an angle, a heater setting. See how a second network replaces the search for the best amount, why it finds the mistakes of its teacher, and what the three changes of TD3 repair.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 8, 10 and 11, and skip every part marked “Deeper”. Section 9 compares the published method with its program and can wait.</Prose>

<Prose>A gardener asks thirty visitors how pleasant the greenhouse felt, each at a different heater setting. The answers are scattered. So the gardener draws a smooth curve through them and turns the heater to the highest point of the curve. There the curve promises a certain comfort. Is that promise too high, too low, or fair on average? And would it help to ask for a second curve?</Prose>

<H2>{"1. When the actions are amounts"}</H2>
<Prose>Q-learning improves a policy with one small word, “maximum”. The target of <a href={qLearning}>Q-Learning & SARSA</a> is</Prose>
<Equation>{"R_{t+1} + \\gamma \\max_{a'} Q(S_{t+1}, a')"}</Equation>
<Prose>Here <M>{"\\gamma"}</M> is the discount: a reward that comes <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much. In <a href={dqn}>DQN</a> the actions are a few buttons. The network gives one value for every button in a single pass, and the largest is found at once. A heater setting is not a button. It can be 0.3 or 0.31 or anything in between. The network cannot have one output for each, so the amount goes <em>in</em>, and one value comes out.</Prose>
<TwoCriticsFigure />
<Prose>Now the maximum is a problem of its own, and it has to be solved for every step in every batch. There are several ways round it.</Prose>
<ul>
<li><strong>Make a list.</strong> Try a few levels of the amount. For one heater this is fine. A robot arm with 7 joints and only 3 levels for each has 3<sup>7</sup> = 2,187 combinations. With 11 levels it has 19,487,171.</li>
<li><strong>Search each time.</strong> Try random amounts, keep the best ones, try again near them. QT-Opt does this for grasping robots. It works, but each search costs many passes.</li>
<li><strong>Allow only simple curves.</strong> NAF gives <M>{"Q"}</M> the form of a single smooth hill in <M>{"a"}</M>, whose top can be read off. Then it cannot show two good amounts with a bad one between them.</li>
<li><strong>Learn where the top is.</strong> A second network, the <strong>actor</strong>, reads the state and names an amount. The value network, the <strong>critic</strong>, says how good it is. The actor is adjusted so that the critic’s value goes up.</li>
</ul>
<Prose>DDPG and TD3 take the last way. The search is not repeated for each state; what was found is stored in the actor. A maximum then costs one pass through each network. If you have one or two amounts and a rough choice is enough, a list and DQN may still be the simpler tool.</Prose>
<Prose>But an actor that walks uphill does not promise the highest top. Suppose a post stands in the middle of the road. You can steer round it on the right, which is worth 1, or on the left, which is worth 0.7.</Prose>
<PostFigure />
<Prose>An actor that starts a little left of the post ends on the left. It has found a top, not the best top. Nor can it answer “left or right, either will do”: it names one amount for each state, and an average of the two good amounts is the post.</Prose>
<Prose>So the plan is to walk uphill. Which way is up?</Prose>

<H2>{"2. The slope that teaches the actor"}</H2>
<Prose>Back to the greenhouse, in a version so simple that everything can be computed. We made it up for this lesson. The state <M>{"s"}</M> is how many degrees it is too warm (+) or too cold (−). The action <M>{"a"}</M> is how many degrees the heating or cooling adds in this step. A tenth of the difference is lost by itself, so the next state is <M>{"0.9\\,s + a"}</M>. The reward is <M>{"-(s^2 + 0.5\\,a^2)"}</M>: being off costs, and so does energy. The discount is 0.9. A day starts at +4 or at −2 with equal chance, and the task never ends. Engineers call such a problem linear-quadratic: the next state is a weighted sum, and the cost is made of squares.</Prose>
<Prose>The policy has one adjustable number, <M>{"k"}</M>. It cools in proportion to the temperature: <M>{"\\mu(s) = -k\\,s"}</M>. We write <M>{"\\mu"}</M> for a policy that <em>names</em> an action, without any dice. How should <M>{"k"}</M> change?</Prose>
<Prose>Look at one state, <M>{"s = 4"}</M>, with <M>{"k = 0.2"}</M>. The action is −0.8. Two small questions lead to the answer. If <M>{"k"}</M> grows a little, what happens to the action? It goes down 4 times as much, because <M>{"\\mu = -k \\cdot 4"}</M>. If the action goes up a little, what happens to its value <M>{"q"}</M>? In this world <M>{"q_\\mu(s, a)"}</M> can be written down exactly, and its slope at −0.8 is −8.396. More heating is bad, more cooling is good. Multiply the two slopes, and you have the chain rule.</Prose>
<ChainFigure />
<Prose>At this state a larger <M>{"k"}</M> helps, with slope 33.59. But <M>{"k"}</M> also decides the next action, and the one after it. Each later state adds its own product, and it counts less by the factor <M>{"\\gamma"}</M> for each step. The whole journey from <M>{"s = 4"}</M> gives 60.08. The average over the two starts is 37.55.</Prose>
<Prose>Is that the true slope of the expected return <M>{"J"}</M>? We can compute <M>{"J"}</M> for any <M>{"k"}</M>, so we can look. Moving <M>{"k"}</M> a tiny bit up and down also gives 37.55.</Prose>
<ReturnFigure />
<Prose>In general the actor is a network with weights <M>{"\\theta"}</M>, and <M>{"d_\\mu(s)"}</M> is the expected number of visits to a state, where a visit at step <M>{"t"}</M> counts <M>{"\\gamma^t"}</M>. This is the <strong>deterministic policy gradient</strong>:</Prose>
<Equation>{"\\begin{aligned}\\nabla_\\theta J = \\sum_s\\, & d_\\mu(s)\\; \\nabla_\\theta\\, \\mu_\\theta(s) \\\\ & \\cdot \\nabla_a\\, q_\\mu(s, a)\\Big|_{a = \\mu_\\theta(s)}\\end{aligned}"}</Equation>
<Prose>With states that are amounts too, the sum becomes an integral. The proof follows the same path as our journey. The value of a state is <M>{"v(s) = q(s, \\mu_\\theta(s))"}</M>. A change of <M>{"\\theta"}</M> changes it in two ways: through this action, which gives the product of the two slopes, and through the value of the next state, which counts <M>{"\\gamma"}</M> and splits in the same two ways again. Unroll this, and the visits appear.</Prose>
<Prose>Try it. Move <M>{"k"}</M> and watch the slope of <M>{"q"}</M> at the policy’s action. At which <M>{"k"}</M> does no state want a change?</Prose>
<SlopeLab />
<Prose>Near <M>{"k = 0.628"}</M> all three buttons for the start give 0. There the policy already names the top of <M>{"q"}</M> in every state.</Prose>
<Prose>Four things were used on the way.</Prose>
<ol>
<li>The action is an amount, and the actor’s output changes smoothly with its weights.</li>
<li>The value changes smoothly with the action. A door that slams, a contact or a reward that jumps breaks this. The published theorem also asks that the <em>chances</em> of the next states change smoothly with the action. Our greenhouse has no chances at all, and there the plain chain rule is enough.</li>
<li>The visits are those of the present policy.</li>
<li>The slope is that of the true <M>{"q_\\mu"}</M>. A learned critic can be nearly right in height and wrong in slope, and only the slope reaches the actor.</li>
</ol>
<Prose>Where the value is flat, the slope is 0 and the actor stands still, however good some distant amount may be. If a reward is 0 almost everywhere, DDPG can lock itself in even when a few rewarded steps are in its buffer; Matheron and colleagues show this in a world with one dimension.</Prose>
<FlowCheck prompt="Two critics give the policy’s action the value 5. The first says that 0.1 more is worth 5.2, the second says 4.8. Both have the true height. Do they teach the actor the same?"><Prose>No. One pushes the action up, the other down. The value at the action itself does not enter the update; only the slope there does.</Prose></FlowCheck>
<Branch title="the same slope from a random policy, and whose states count" next="3. DDPG: one update, then the loop">
<Prose><a href={policyGradient}>Policy Gradient Methods</a> gets a slope from a policy with dice: draw an action, multiply its value by its score. That needs no slope of <M>{"q"}</M>. What does the new way gain? We asked both for the slope at <M>{"s = 4"}</M>, −8.396, from a single draw of a bell curve with spread <M>{"\\sigma"}</M>. On average both are right. The table shows how far one draw is off.</Prose>
<Table caption="Spread of one estimate of the slope −8.396" headings={['σ', 'score × q', 'score × (q − q of the mean action)', 'slope of the critic']} rows={[['1', '38.0', '14.5', '0'], ['0.1', '293.1', '11.9', '0'], ['0.01', '2,921.7', '11.9', '0']]} />
<Prose>With a good baseline the random way does not explode when the dice get small. But it stays noisy, and the noise grows with the number of amounts. With 1, 4, 10 and 50 equal rooms, and the reward averaged over them, the spread is 1.4, 2.2, 3.3 and 7.3 times the slope itself. The critic’s slope has no such noise. The price is that you need a critic that can be differentiated, and that you inherit every error of its slope. As <M>{"\\sigma"}</M> goes to 0, the gradient of the random policy approaches the deterministic one, under conditions that the theorem of Silver and colleagues lists.</Prose>
<Prose><strong>Whose states?</strong> The formula weighs the states by the visits of the present policy, with <M>{"\\gamma^t"}</M>. DDPG will simply take states from its buffer. If the policy can be right in every state, as with our <M>{"k"}</M> and the true <M>{"q"}</M>, this changes nothing: every state asks for 0.628. If the policy is too simple, it matters. Take the same greenhouse with one fixed setting for all temperatures, and starts at +4 in 8 of 10 days and at −2 in the others. The best fixed setting is −0.137. Without the fading weights, over 20 steps, the climb ends at −0.106. With states spread evenly from −4 to 4 it ends at 0, which is doing nothing. Common code leaves out the <M>{"\\gamma^t"}</M> in front of each step. That update need not be the gradient of any function; in some tasks it still is one.</Prose>
</Branch>
<Prose>In the greenhouse we knew <M>{"q"}</M>. In a real task nobody does. It has to be learned while the actor is already leaning on it.</Prose>

<H2>{"3. DDPG: one update, then the loop"}</H2>
<Prose><strong>Deep Deterministic Policy Gradient</strong> puts two known parts together: the critic of DQN, with its replay buffer and slow target network, and the actor of section 2. Let <M>{"Q_w"}</M> be the critic with weights <M>{"w"}</M>, and <M>{"\\mu_\\theta"}</M> the actor.</Prose>
<Prose>What does the critic learn? The value of an action if afterwards the <em>actor</em> chooses. So the maximum in the target is replaced by the actor’s choice:</Prose>
<Equation>{"\\begin{aligned}y &= R + \\gamma\\,(1 - \\text{terminated})\\; Q_{w^-}(S', a') \\\\ a' &= \\mu_{\\theta^-}(S')\\end{aligned}"}</Equation>
<Prose>The minus signs mark slow copies. <a href={dqn}>DQN</a> explains why a target should not move with the network it teaches. Here the target contains two networks, so both need a slow copy. After every update each slow weight moves a small part <M>{"\\kappa"}</M> of the way to the new one, for example <M>{"\\kappa = 0.005"}</M>. (Papers write <M>{"\\tau"}</M> for this number.)</Prose>
<LoopFigure />
<Prose>One target by hand, with the greenhouse and <M>{"k = 0.2"}</M>. The buffer holds the step <M>{"s = 4"}</M>, <M>{"a = -1"}</M>, reward −16.5, next state 2.6. The slow actor names −0.52 for the next state, not the action that was played there. A perfect slow critic says −12.33 for it. The target is −16.5 + 0.9 · (−12.33) = −27.6.</Prose>
<Prose>Three points are easy to miss.</Prose>
<ul>
<li><strong>Old data are allowed.</strong> The buffer holds actions of older, noisier policies. For the critic that is no problem: it asks “what is <em>this</em> action worth, if the actor goes on?” The next action is computed, not taken from the data, so no ratio of chances is needed. <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a> has the reason.</li>
<li><strong>The actor’s step must not touch the critic.</strong> The slope flows through <M>{"Q_w"}</M> to <M>{"\\theta"}</M>, but only <M>{"\\theta"}</M> is moved. A critic that could also be moved would learn to praise.</li>
<li><strong>An end is not a cut.</strong> If the task itself ended, nothing follows and the value of the next state is dropped. If only a time limit cut the episode, the value stays, and the stored next state is the last one of that same episode, not the start of the next. So the buffer stores <code>terminated</code>, and never “terminated or truncated”; see <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>.</li>
</ul>
<Prose>Here is the whole agent. It is written for both methods of this lesson; for DDPG, read it with one critic and without smoothing.</Prose>
<Program file="td3.py" />
<Prose>The data come from the policy that is being trained. Is that enough to find the slope?</Prose>

<H2>{"4. Noise added from outside"}</H2>
<Prose>No. Suppose the gardener always follows the rule <M>{"a = -0.2\\,s"}</M> to the letter. In the records every warm day has its fixed amount of cooling. The records show how good the rule is. They never show what a little more cooling would have done.</Prose>
<PlaneFigure />
<Prose>In our greenhouse the critic needs three numbers, for <M>{"s^2"}</M>, <M>{"s\\,a"}</M> and <M>{"a^2"}</M>. Without noise, these three columns are multiples of one another. Infinitely many critics fit the data equally well, and they disagree about the slope in <M>{"a"}</M>, the only thing the actor asks for.</Prose>
<Prose>A policy with dice brings its own variety. Ours has none, so noise is added from outside, to the action that is played:</Prose>
<Equation>{"A = \\text{clip}\\big(\\mu_\\theta(S) + a_{\\max}\\,\\sigma_{\\text{exp}}\\,\\xi\\big)"}</Equation>
<Prose>Here <M>{"\\xi"}</M> is a fresh draw from a standard bell curve for each amount, <M>{"a_{\\max}"}</M> is the largest amount that is allowed, <M>{"\\sigma_{\\text{exp}}"}</M> is a share of it, often 0.1, and “clip” cuts the result to the allowed range. The buffer stores the action that was really played. The target uses <M>{"\\mu_{\\theta^-}"}</M> without this noise, and so does every evaluation. The noise belongs to the way data are collected, not to the policy.</Prose>
<Prose>More noise shows the slope better and plays worse. Two habits help: start with some thousand steps of random actions, before the actor knows anything; and keep old data, which add variety of their own.</Prose>
<Prose>DDPG’s authors used noise that keeps its direction for a while (an Ornstein-Uhlenbeck process), so that a heavy body is really moved. Push a free mass 20 times with noise of equal spread: if neighbouring pushes have the correlation 0.85, its speed ends with a spread of 13.2, and with independent pushes 4.5. The authors of TD3 saw no gain from it in their tasks and use independent noise. That is the simpler start.</Prose>
<Prose>The clip in the formula was not explained. What does a limit do to an actor?</Prose>

<H2>{"5. Actions with limits"}</H2>
<Prose>A heater has a largest setting, a motor a largest force. The usual actor computes any number <M>{"u"}</M> and squeezes it into the range: <M>{"a = a_{\\max} \\tanh(u)"}</M>.</Prose>
<TanhFigure />
<Prose>The squeeze sits in the chain of section 2, so its slope is one more factor. At <M>{"u = 1"}</M> it is 0.42, at 2 it is 0.071, at 3 it is 0.0099. An actor near the limit hears the critic 100 times more softly. If the critic pushed the action to the edge early in training and later changes its mind, how long does the way back take? Below, the critic now wants the action 0, and each update has the step size 0.1.</Prose>
<BackLab />
<Prose>From <M>{"u = 1"}</M> it is a short walk. From <M>{"u = 4"}</M> it takes thousands of updates, although the critic is clear all the time. Such an actor is called <strong>saturated</strong>. The second curve is a repair by Hausknecht and Stone. They drop the tanh and shrink the critic’s slope by the room that is left in the direction of the push. Near the upper limit a push further up is small, but a push back keeps its full size.</Prose>
<Prose>Many actions at the limit are not always a fault. To swing up a heavy pendulum, full force one way and then the other is close to the best plan. So a large share at the limit is a question. Look at the critic’s slope there. If it points outwards, the actor sits where it is told to. If it points inwards and nothing moves, the actor is stuck.</Prose>
<Prose><strong>Units.</strong> Let the network, the buffer and the critic work with shares of <M>{"a_{\\max}"}</M>, from −1 to 1, and multiply only where the action goes to the machine. Or carry <M>{"a_{\\max}"}</M> through every formula, as our program does. Both are right; a mixture is not. Then “noise 0.2” means one thing in one line and another thing in the next.</Prose>
<p className="dtd-deeper"><strong>Deeper: what the evidence says.</strong> Hausknecht and Stone trained two agents for each way of keeping the limits, and only the inverted slopes learned their football task. That is little evidence for a general rule. Bjorck and colleagues found that failing runs of a DDPG-like agent on control from camera pictures sat at the limits, and that a small penalty on <M>{"u"}</M> and normalised features before the last layer made the runs more alike. Seyde and colleagues report that policies which use only the extremes do well on several standard tasks.</p>
<Prose>Limits hold the action. Nothing yet holds the critic’s promises.</Prose>

<H2>{"6. The actor finds the critic’s mistakes"}</H2>
<Prose>Now the gardener’s question. Thirty visitors have answered, each at a random setting between −2 and 2. The true comfort at setting <M>{"a"}</M> is <M>{"1 - 0.5\\,(a - 0.5)^2"}</M>, but each answer is off by noise with spread 1. The critic is a smooth curve through the answers. The actor starts somewhere and climbs to the nearest top. Because we know the truth, we can check the promise.</Prose>
<PromiseLab />
<Prose>Ask new visitors a few times. Mostly the curve is too high at the stop, seldom too low. Then set the noise to 0: the error is almost gone.</Prose>
<Table caption="Promise minus truth, mean of 2,000 fresh curves" headings={['Answers', 'Noise', 'At a random setting', 'Where the actor stops', 'A second curve, own answers, same place']} rows={[['10', '1', '0.06', '0.68', '0.06'], ['30', '1', '0.04', '0.46', '0.00'], ['100', '1', '0.01', '0.26', '0.00'], ['1,000', '1', '0.00', '0.07', '0.00'], ['30', 'none', '0.02', '0.01', '−0.01']]} />
<GapsFigure />
<Prose>The same curve is nearly fair at a setting that nobody chose, and too high at the setting that was chosen <em>because</em> the curve is high there. A second curve through other answers is fair at that place, because it had no part in the choice. The fault is not in the fit. It is in choosing by the fit and then believing the same fit. <a href={qLearning}>Q-Learning & SARSA</a> calls this maximisation bias. There a maximum was taken over a table. Here nobody takes a maximum; walking uphill is enough.</Prose>
<Prose>More answers help: with 1,000 the error is 0.07. But in a long task the promise does not stay where it is. It goes into the next target, and from there into the target before it. If every target is too high by the same small error <M>{"e"}</M>, the values end up too high by <M>{"e/(1-\\gamma)"}</M>. With <M>{"\\gamma = 0.99"}</M>, that is 100 times the error of one step.</Prose>
<Prose>The paper on TD3 proves that such an actor-critic overestimates, under conditions: the actor’s step is small enough, and at the policy that the true slope would give, the critic is on average not below the truth. So “overestimates” is what to expect, not a law for every critic at every moment.</Prose>
<Prose>A second curve judged fairly. Can it be used?</Prose>

<H2>{"7. Two critics, and what they share"}</H2>
<Prose>TD3 stands for <strong>Twin Delayed Deep Deterministic policy gradient</strong>. Its first change is a second critic. Both critics learn from the same target, and the target takes the smaller of the two slow values at the slow actor’s action:</Prose>
<Equation>{"\\begin{aligned}y = R &+ \\gamma\\,(1 - \\text{terminated}) \\\\ &\\cdot \\min\\big(Q_1^-(S', a'),\\, Q_2^-(S', a')\\big)\\end{aligned}"}</Equation>
<Prose>For a reward of −1, a discount of 0.9 and the two values 3.0 and 2.4, the target is −1 + 0.9 · 2.4 = 1.16. The actor still climbs the first critic only.</Prose>
<Prose>Why should the smaller be better? Where the first critic is too high by mistake, the second probably does not make the same mistake. “Probably” carries the whole idea. In the lab, first give each critic its own answers. Then give both the same.</Prose>
<PairLab />
<Table caption="Thirty answers with noise 1, two small networks of 30 random units: mean error where the actor of the first one stops (2,000 pairs)" headings={['The second critic learns from', 'First critic', 'Second critic', 'Smaller of two']} rows={[['its own answers', '0.38', '0.02', '−0.07'], ['the same answers', '0.37', '0.28', '0.26']]} />
<Prose>With its own answers the second critic takes the whole error away, and a little more. With the same answers it takes away only a part. The two networks started from different weights, but they learned the same noise. At a fixed setting their errors have the correlation 0.94. And the second way is how TD3 trains: one buffer, one batch, two critics.</Prose>
<Prose>This can be said exactly. Taking the smaller lowers the first critic’s promise by exactly as much as it lies above the second, and by nothing where they agree. It cannot tell a mistake from a fair value: it removes disagreement, not error.</Prose>
<Prose><strong>It can also go too far.</strong> At an action that nobody chose, two fair guesses with spread <M>{"\\sigma"}</M> whose errors have the correlation <M>{"c"}</M> are fair one by one, but the smaller of the two is too low by <M>{"\\sigma\\sqrt{(1-c)/\\pi}"}</M> on average, if the errors follow bell curves. For unrelated errors that is 0.56 <M>{"\\sigma"}</M>, for a correlation of 0.95 it is 0.13 <M>{"\\sigma"}</M>. With more critics it gets lower: 0.85 for three unrelated ones, 1.54 for ten.</Prose>
<Prose>Is too low better than too high? A sure action worth 0.8 now beats an uncertain one worth 1.0, whose smaller guess averages 0.44 when the spread is 1. That can be useful caution, or a better action missed. The authors of TD3 prefer it: a value that is too low is not chased by the actor, so it does not spread in the same way. Others show the cost. The authors of WD3 measure values that are too low in TD3, and those of OAC describe actors that settle on a false top of the lower bound and stop looking.</Prose>
<p className="dtd-deeper"><strong>Deeper: what is proved.</strong> For tables, with every state and action visited for ever, step sizes that shrink in the right way and bounded rewards, the update with the smaller of two reaches the optimal values. For networks there is no such proof.</p>
<Prose>Errors of noise are one source of false tops. Two others are haste and sharp peaks.</Prose>

<H2>{"8. Wait, and smooth"}</H2>
<Prose><strong>Wait.</strong> A critic that has just started knows nothing, yet the actor already follows it. In the greenhouse of section 2, let a critic with its three numbers start from 0, and let the actor start at <M>{"k = 0"}</M>. The best <M>{"k"}</M> is 0.628. The actor first runs the wrong way.</Prose>
<DelayFigure />
<Prose>TD3’s second change is to move the actor only at every second critic update. The wrong turn shrinks from −0.28 to −0.19. But look at the white dotted line. There the actor moves at every update, with half the step size, and the path is almost the same. In this small world, waiting is mostly a slower actor. Nor does it cure a step that is too long: with an actor step of 0.2 the run blows up whether the actor moves at every, every 2nd or every 5th update, while half that step settles. The authors argue that waiting gives the critic time to become less wrong. Section 10 tests waiting against a slower actor again, with networks.</Prose>
<Prose><strong>Smooth.</strong> A network can form a narrow false peak, and an actor will find it. TD3’s third change blurs the critic in the target:</Prose>
<Equation>{"\\begin{aligned}a' &= \\text{clip}\\big(\\mu_{\\theta^-}(S') + a_{\\max}\\, n\\big) \\\\ n &= \\text{cut}\\big(\\sigma_{\\text{smooth}}\\,\\xi,\\ \\pm c_{\\text{smooth}}\\big)\\end{aligned}"}</Equation>
<Prose>The usual spread <M>{"\\sigma_{\\text{smooth}}"}</M> is 0.2, cut at 0.5. Both are shares of <M>{"a_{\\max}"}</M>. Averaged over many draws, a next action is as good as its neighbourhood, not as good as one lucky point.</Prose>
<SpikeFigure />
<Prose>In the drawing, the spike of height 2 adds only 0.49 after the averaging, and the broad hill on the left is the best place again. For the visitors’ curves the gain is smaller, because their false tops are not so narrow: with 30 answers the error at the stop falls from 0.46 to 0.36. There is a price. Without noise in the answers, where the promise was fair, smoothing makes it a little too low (−0.01, and −0.04 with the spread 0.4), because it also averages over a true top. And it assumes that similar actions have similar values, which is false next to a cliff.</Prose>
<Prose>This noise looks like the noise of section 4, but it has another place and another job. Exploration noise changes what is <em>played</em>, so that the critic sees more. Smoothing noise changes only what the <em>target</em> asks, and no machine ever carries it out.</Prose>
<Program file="promise.py" />
<Output file="promise.stdout.txt">{`promise minus truth, mean of 2,000 data sets
answers noise | random setting  actor's stop  second curve there | true comfort there | smoothed 0.2, 0.4
     10     1 |           0.06          0.68                0.06 |               0.42 |         0.58  0.42
     30     1 |           0.04          0.46                0.00 |               0.56 |         0.36  0.22
    100     1 |           0.01          0.26                0.00 |               0.74 |         0.18  0.07
  1,000     1 |           0.00          0.07                0.00 |               0.95 |         0.02 -0.04
     30     0 |           0.02          0.01               -0.01 |               0.93 |        -0.01 -0.04

two small networks, 30 answers: at the first one's stop
answers noise | first  second  smaller | errors together at a = 0 (correlation)
own         1 |  0.38    0.02    -0.07 | 0.02
own         0 |  0.04    0.00     0.00 | 0.01
shared      1 |  0.37    0.28     0.26 | 0.94
shared      0 |  0.04    0.00     0.00 | 0.03

smaller of N fair, unrelated guesses with spread 1:
  1: 0.00, 2: -0.56, 3: -0.85, 5: -1.16, 10: -1.54
smaller of two, correlation c, -sqrt((1-c)/pi): 0: -0.56, 0.5: -0.40, 0.8: -0.25, 0.95: -0.13
a false spike, height 2, width 0.05, averaged: 0: 2.00, 0.05: 1.41, 0.1: 0.89, 0.2: 0.49`}</Output>
<Prose>Each change answers one fault in a small world. Put together in a large one, do they help?</Prose>

<H2>{"9. TD3 as published and as released"}</H2>
<Prose>This section is for readers who want to use or to read the original program. On a first pass, go on at “10. Two worlds, measured”.</Prose>
<Prose>Here is one update of TD3 in full. It is DDPG with the three changes marked.</Prose>
<CodeBlock language="text" filename="one update of TD3">{`take a batch of steps (s, a, r, s', terminated) from the buffer

a' = slow actor(s') + noise, noise cut, a' clipped to the limits       # smoothing
y  = r + gamma * (1 - terminated) * min(slow Q1(s', a'), slow Q2(s', a'))   # smaller of two
move Q1 and Q2 towards y

every 2nd time:                                                        # waiting
    move the actor up the slope of Q1(s, actor(s))
    move all slow copies a small part of the way`}</CodeBlock>
<Prose>In the last lines two things wait: the actor and the slow copies. A test that switches on “waiting” as a whole cannot tell which of the two did the work. Section 10 separates them.</Prose>
<Prose>The authors keep their program on the web, and say themselves that it is no longer exactly the one of the paper. If you compare your numbers with theirs, these differences matter:</Prose>
<Table caption="The paper and the released program (commit 34770cc, July 2023)" headings={['Setting', 'Paper', 'Program']} rows={[['hidden units', '400 and 300', '256 and 256'], ['step size of Adam', '0.001', '0.0003'], ['batch', '100', '256'], ['random steps at the start', '10,000 on HalfCheetah and Ant, 1,000 elsewhere', '25,000'], ['smoothing noise', '0.2, cut at 0.5; no word on units', 'both multiplied by the largest action']]} />
<Prose>And what did each change bring in the paper? Its second table has the mean return of the last ten evaluations, over 10 runs of a million steps. The first row is DDPG with the authors’ own settings.</Prose>
<Table caption="One change at a time, and all together (Fujimoto and colleagues, 2018, table 2)" headings={['Method', 'HalfCheetah', 'Hopper', 'Walker2d', 'Ant']} rows={[['DDPG, retuned', '8,401', '1,062', '2,362', '564'], ['+ waiting', '7,589', '1,465', '2,460', '896'], ['+ smoothing', '9,023', '908', '2,961', '872'], ['+ smaller of two', '6,470', '1,134', '3,979', '3,819'], ['TD3, all three', '9,533', '3,305', '4,565', '4,185'], ['TD3 without smaller of two', '9,793', '1,837', '2,579', '850']]} />
<Prose>Alone, most changes move the return little. The great exception is the smaller of two: about 1,600 more on Walker2d and about 3,250 more on Ant. On HalfCheetah it is 1,900 lower, and there TD3 is better off without it. Together the three beat the first row in all four tasks. The table prints no spread between runs, so a small difference in it settles nothing.</Prose>

<H2>{"10. Two worlds, measured"}</H2>
<Prose>We first looked for this fault in Pendulum and did not find it. We then built these rooms so that it can appear. At blur 2 the critic showed it in every tuning run, but learning rarely beat leaving the heating alone. So we added a weaker blur, and we show all three. These rooms were made to show the fault. They are not a sample of real tasks.</Prose>
<Prose><strong>The rooms.</strong> The greenhouse now has four rooms, so a state is four temperatures and an action is four amounts, each from −1 to 1. Each room behaves as in section 2, and the reward is the average over the rooms. A run starts within 2 degrees of the goal and is cut, not ended, after 20 steps. The learner reads the reward through a <strong>blur</strong>: noise with spread 0, 1 or 2 is added. To compare: without blur, the rewards of random actions have a spread of about 1.1. All scores use the reward without blur.</Prose>
<Prose><strong>The runs.</strong> DDPG and TD3 use the same small networks, with two hidden layers of 64 units, 6,000 steps, and one update from 64 stored steps after each step. We chose the step size of each method on 6 practice runs for each value, once for blur 2 and once for blur 1. The choice was 0.001, except for TD3 at blur 1. There our first list, 0.0003 to 0.01, gave 0.003. After the results were known, we tried two smaller values for both methods, and by the same rule 0.0001 came out best for TD3, narrowly. DDPG kept 0.001. We show TD3 at both step sizes. At blur 2 the smaller values were not tried, and without blur we took 0.001 as it was, without tuning. Then we made 10 new runs for each arm. None is left out. Before the new runs we wrote down six questions; the program prints the answers. Its last part, and TD3 at 0.0001, came later.</Prose>
<Output file="questions.stdout.txt">{`runs that beat doing nothing (-5.43 or better)
  blur0: ddpg 10 of 10, td3 10 of 10
  blur1: actor-and-copies-every-2 9 of 10, actor-every-2 9 of 10, ddpg 9 of 10, half-actor-step 10 of 10, smaller-of-two 8 of 10, smoothing 8 of 10, td3 10 of 10, td3 at step 0.003 7 of 10
  blur2: ddpg 3 of 10, td3 5 of 10
1 return, TD3 against DDPG
  blur0: -2.77 against -2.63, difference -0.14 [-1.29, 1.23]
  blur1, td3 at step 0.0001: -3.80 against -3.90, difference 0.11 [-0.89, 1.15]
  blur1, td3 at step 0.003: -4.47 against -3.90, difference -0.57 [-1.98, 0.92]
  blur2: -5.74 against -6.43, difference 0.68 [-2.06, 2.82]
2 smaller of two against DDPG, blur1
  level: -0.78 against 0.05, difference -0.83 [-1.49, 0.05]
  added error: 0.31 against 0.22, difference 0.09 [0.01, 0.21]
3 return, actor every 2nd against half the actor's step, blur1
  return: -3.94 against -3.80, difference -0.14 [-1.26, 1.13]
4 return, actor and copies every 2nd against actor every 2nd, blur1
  return: -4.07 against -3.94, difference -0.14 [-1.26, 0.88]
5 DDPG runs with an added error above 0
  blur0 6 of 10, blur1 10 of 10, blur2 10 of 10, pendulum 3 of 10
6 DDPG's added error, blur 2 against blur 0
  added error: 0.48 against 0.03, difference 0.45 [0.35, 0.58]
not planned: TD3's critic against DDPG's, blur1
  level, td3 at step 0.0001: -0.01 against 0.05, difference -0.05 [-1.26, 0.82]
  added error, td3 at step 0.0001: 1.19 against 0.22, difference 0.97 [0.57, 1.54]
  level, td3 at step 0.003: -2.71 against 0.05, difference -2.76 [-5.12, -1.19]
  added error, td3 at step 0.003: 0.45 against 0.22, difference 0.23 [0.08, 0.41]`}</Output>
<Prose>The first number is always the mean of the middle half of the runs. In brackets stands a 95% interval for the difference. If it contains 0, the question is not settled.</Prose>
<H3>{"Does the actor’s choice add error?"}</H3>
<Prose>We take states from the buffer, and find the true value of an action by letting the actor play on. Then we compare two errors of the critic in the same states: at the actor’s action, which we call the <strong>level</strong>, and at a random action. The difference is the <strong>added error</strong>, the part that belongs to the choice.</Prose>
<AddedFigure />
<Prose>Without blur the added error is near 0. It grows with the blur, in this world, with everything else equal, the step size 0.001 included. That is the gardener’s fault again, now in a network that learns from its own targets.</Prose>
<Prose>In Pendulum the critic is also too high, by about 17. But it is too high by about the same amount at random torques: the added error is above 0 in only 3 of 10 runs. If we had printed only the 17, it would have looked like proof of the actor’s fault. How much does this say? We ran DDPG only, for 8,000 steps. Its step size, 0.001, came from early trials and was not tuned here. So we found no sign of the fault with these settings; other settings may show it. In the early trials noisy rewards did not bring it out either, so noise alone was not enough there. One explanation fits, but we did not test it. A single push of 0.05 seconds hardly matters in this world. The best and the worst torque differ by 8 on average, while the values of the states have a spread of 47.</Prose>
<H3>{"What do the changes do?"}</H3>
<Prose>First the rooms with blur 1. Each of the five rows after DDPG changes one thing and keeps DDPG’s step size, 0.001. They were run at that one step size only, and another one could give another picture. TD3 has all changes, and neither of its rows has the step size of the others. So no row shows what TD3 loses without one of its parts.</Prose>
<Table caption="Rooms with blur 1, 10 runs for each row, means of the middle half" headings={['Method', 'Return', 'Beat doing nothing', 'Level', 'Added error']} rows={[['DDPG', '−3.90', '9 of 10', '0.05', '0.22'], ['+ smaller of two', '−3.71', '8 of 10', '−0.78', '0.31'], ['+ actor every 2nd update', '−3.94', '9 of 10', '−0.15', '0.21'], ['+ actor and slow copies every 2nd', '−4.07', '9 of 10', '−1.99', '0.23'], ['half the actor’s step', '−3.80', '10 of 10', '−0.21', '0.18'], ['+ smoothing', '−3.83', '8 of 10', '−0.77', '0.20'], ['TD3, step size 0.0001', '−3.80', '10 of 10', '−0.01', '1.19'], ['TD3, step size 0.003', '−4.47', '7 of 10', '−2.71', '0.45']]} />
<ul>
<li><strong>Smaller of two.</strong> Its level is lower by 0.83, but the interval just contains 0. Its added error did not shrink. It was even a little larger, 0.31 against 0.22, and that interval only just leaves out 0, which is weak evidence when thirteen intervals are printed. This is no contradiction to section 7. The smaller value enters only the <em>target</em>. The actor still climbs the first critic, mistakes included.</li>
<li><strong>Do small reductions add up?</strong> A second critic may lower each target only a little, as in section 7. But a target that is lower by a small amount lowers the next one too. With <M>{"\\gamma = 0.9"}</M> a small amount can grow to <M>{"\\gamma/(1-\\gamma) = 9"}</M> times its size. It can, but it need not. TD3’s level is −2.71 at step size 0.003, and −0.01 at 0.0001, with the same three changes. In the practice runs it was −2.99 at 0.001, but 0.26 at 0.0003 and −0.31 at 0.01. So a low level is not a fixed mark of TD3; it depends on the step size. Nor does it need a second critic: with one critic, and actor and slow copies at every second update, it was −1.99.</li>
<li><strong>A level near 0 can hide the fault.</strong> This comparison was not planned. At step size 0.0001 TD3’s level is −0.01, and its critic looks right. But at random actions it is too low, by about 1, and the added error is 1.19, against 0.22 for DDPG at 0.001. At 0.003 it is 0.45. Is that TD3’s doing? In the practice runs DDPG at 0.0001 had an added error of 1.20 as well. So in these rooms the large added error came with the small step size, for both methods. We have not tested why. The two methods did not fare alike there: in those six practice runs DDPG learned to control the rooms once (return −7.23), TD3 six times (−3.69).</li>
<li><strong>Waiting.</strong> Is it more than being slower? The actor at every second update against an actor with half the step size: not settled, the difference in return can be anything from −1.26 to 1.13. Whether it matters that the slow copies wait as well: not settled either.</li>
</ul>
<H3>{"Who controls better?"}</H3>
<ReturnsFigure />
<Prose>All of this holds for a budget of 6,000 steps. The next drawing shows how DDPG got there at blur 1. The runs go up and down from check to check, which is why a run’s result is the mean of its last two checks. Returns below −20 are drawn at the lower edge.</Prose>
<RoomsCurves />
<Prose>At blur 1, DDPG learned to control these rooms, that is, to beat doing nothing clearly, in 9 of 10 runs, and TD3 in 10 of 10 at step size 0.0001 and in 7 of 10 at 0.003. The difference in return to DDPG is not settled at either step size. At blur 2 the runs are mostly no better than leaving the heating alone, 3 of 10 and 5 of 10, so we draw no conclusion from their returns, and TD3 might have a better step size below our list there, too. Without blur all runs control the rooms; those step sizes were not tuned there. And even the best runs stay below a simple rule, cooling by 0.628 times the temperature, which nobody had to train.</Prose>
<Prose>So TD3 did not beat DDPG on this page. In the paper it did, in all four tasks of the table in section 9. Neither result cancels the other. Our rooms have 4 amounts, 6,000 steps, small networks, and at blur 1 and 2 a tuned step size for each method. The paper has simulated bodies, a million steps and larger networks. In these rooms the actor’s fault grew with the blur, and the runs show how to measure it. They settle little about any single change, and they do not say which method to prefer.</Prose>
<H3>{"Pendulum, with its curve"}</H3>
<Prose>The motor of this pendulum is too weak to lift it in one go. It has to swing. A policy from a fine table of states, made with the known equations, scores −140 on 1,000 other starts. Doing nothing scores about −1,225.</Prose>
<PendulumFigure />
<Prose>By 8,000 steps, 8 of 10 DDPG runs are above −200, close to the table. The other two ended at −218 and −516. In these runs 41% of the actions stand at the limit, in good runs too. Here that is no fault: for the policy from the table, the best torque is at the limit in 90% of the states.</Prose>
<Program file="compare.py" />
<Prose><strong>And the gardener?</strong> The promise at the top of the curve is, on average, too high, because the setting was chosen where the curve is high. A second curve helps if it is drawn through other visitors’ answers; drawn through the same answers, it repeats most of the mistake.</Prose>

<H2>{"11. Choose, check, repair"}</H2>
<Prose><strong>Is this the right tool?</strong> A few buttons: DQN. One or two amounts where a rough choice will do: a list of levels and DQN are worth a first try. Many amounts, or fine control, and steps that are expensive enough to be used again and again: an actor with a critic, as here. Cheap steps from many simulators at once: a policy gradient with a random policy is often simpler to keep stable. Several equally good but different actions: one named action per state is the wrong form.</Prose>
<Prose><strong>DDPG or TD3?</strong> They cost nearly the same, and the changes are three settings. The paper’s table speaks for TD3 on larger tasks, our small rooms settle nothing. So TD3 is a fair start, and a DDPG run beside it, with its own step size, shows whether you need the changes. Try a wide list of step sizes for each. Our first list for TD3 was too short: two values 30 times apart did about equally well in practice, the two between them did a little worse, and the critic’s errors were quite different.</Prose>
<Prose>When a run fails, measure before you change something. In a simulator you can get the truth: put it into a stored state, let the actor play on, and add up the rewards.</Prose>
<Table caption="Measure first" headings={['Measure', 'What it tells', 'Then']} rows={[
['return without noise, beside doing nothing and a simple rule', 'whether anything was learned at all', 'if not: signs, units and ends first, methods later'],
['critic minus truth at the actor’s action and at a random action, same states', 'the difference is what the actor’s choice adds; the rest is a level that all actions share', 'a difference: more data, less noisy rewards or another step size; the smaller of two keeps part of it out of the target. A shared level: look at the ends, the slow copies, the start values'],
['how far the two critics lie apart', 'how much the smaller of two can change; not how wrong they are', 'almost no distance: a second critic does little here'],
['share of actions at the limit, and the slope of the critic there', 'slope outwards: the actor sits where it is told to; inwards: it is stuck', 'stuck: smaller actor steps, a small penalty on u, inverted slopes'],
['spread of the stored actions in similar states', 'whether the critic can know the slope', 'more exploration noise, more random steps'],
['the same run with other seeds', 'whether a difference is more than luck', 'at least 10 runs before a judgement'],
]} />
<Prose><strong>With a library.</strong> In Stable-Baselines3 the same agent takes a few lines. We did not run them here.</Prose>
<CodeBlock language="python" filename="library.py (not run here)">{`import numpy as np
from stable_baselines3 import TD3
from stable_baselines3.common.noise import NormalActionNoise

n = env.action_space.shape[0]
model = TD3("MlpPolicy", env,
            action_noise=NormalActionNoise(np.zeros(n), 0.1 * np.ones(n)),  # sigma_exp
            learning_starts=1000,        # random steps
            tau=0.005,                   # our kappa
            policy_delay=2,              # actor_every, and the slow copies
            target_policy_noise=0.2,     # sigma_smooth
            target_noise_clip=0.5)       # c_smooth
model.learn(50_000)`}</CodeBlock>
<Prose>Watch two things. Without the argument <code>action_noise</code> nothing is added, and a named action explores nothing. And the library works with actions from −1 to 1 inside, so its noise is a share of the limit, as here. Its DDPG is its TD3 with one critic, no waiting and a smoothing noise that is cut at 0.</Prose>
<Prose>One question stays open. Our noise comes from outside, and somebody has to choose its size. What if the policy kept its own randomness, and were rewarded for it? That is the idea of SAC.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A dimmer — warm-up"}</H3>
<Prose>A lamp has one setting <M>{"a"}</M>, and there is one decision. The true comfort is <M>{"3a - a^2 - 1"}</M>. The actor is a single number, <M>{"\\mu = \\theta"}</M>. The critic has learned <M>{"Q_w(a) = 2.5a - a^2"}</M>. At <M>{"\\theta = 1"}</M>: which slope moves the actor, and which should? Where does the actor stop, what does it lose there, and what does the critic promise?</Prose>
<details><summary>Hint</summary><Prose>The actor never sees the true comfort. It stops where the slope that it does see is 0.</Prose></details>
<details><summary>Solution</summary><Prose>The critic’s slope is 2.5 − 2 = 0.5, and that one moves the actor. The true slope is 3 − 2 = 1. It stops at 1.25. The true comfort there is 3.75 − 1.5625 − 1 = 1.1875, and the best is 1.25 at 1.5, so it loses 0.0625. The critic promises 3.125 − 1.5625 = 1.5625, too high by 0.375. The constant −1, which the critic missed, changes the promise but not the stop.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two joints — core"}</H3>
<Prose>A finger joint accepts forces up to 0.5, a shoulder up to 40. Give the spread of the exploration noise (share 0.1), the spread of the smoothing noise (share 0.2) and its cut (share 0.5) for both joints. A colleague uses the single spread 4 for the exploration noise of both. If the finger’s actor says 0, how often is the played force at the limit?</Prose>
<details><summary>Hint</summary><Prose>How many spreads away from 0 is the finger’s limit?</Prose></details>
<details><summary>Solution</summary><Prose>Exploration: 0.05 and 4. Smoothing: 0.1 and 8, cut at 0.25 and 20. With spread 4 the finger’s limit is only 0.5/4 = 0.125 spreads away. A bell curve lies within ±0.125 spreads in 10% of the draws. So the finger is at one of its limits in 90% of the steps, whatever the actor says. The buffer then says almost nothing about small forces. The opposite mistake, 0.05 for both, moves the shoulder by about a thousandth of its limit and explores nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Two logs — core"}</H3>
<Prose>In log 1 the critic minus the truth is −12 at the actor’s action and −40 at random actions in the same states. In log 2 the two numbers are +35 and +90. A friend says: “In log 1 the critic is too low, so nobody can be exploiting it. In log 2 it is too high at the actor’s action, so the actor has found its mistakes.” Answer the friend. In log 2, what would you measure next?</Prose>
<details><summary>Hint</summary><Prose>Subtract first. Then ask which part of the error the actor’s choice could have caused.</Prose></details>
<details><summary>Solution</summary><Prose>Both sentences are wrong. Log 1: −12 − (−40) = +28. The whole critic is too low, but it is 28 less low exactly where the actor went. The actor’s choice adds error there. Log 2: 35 − 90 = −55. The critic is wrong almost everywhere, and the actor stands where it is <em>less</em> wrong than elsewhere. One fitting story is that the buffer is full of actions close to the actor’s, so the critic knows them better than random ones. To test it, measure the error at the stored actions too, and compare it with the distance to the nearest stored action. The +90 is still a warning. If the actor moves towards actions that were hardly ever played, it can walk into that error later.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Four critics — stretch"}</H3>
<Prose>You have four critics. Design a target that is less low than the smallest of the four and lower than their mean. Find its mean error by simulation when the four errors are independent draws from a standard bell curve. Then let all pairs have the correlation 0.9. What does that say about training all four on one buffer?</Prose>
<details><summary>Hint</summary><Prose>Sort the four. For errors that share a part, draw the shared part once and add an own part for each.</Prose></details>
<details><summary>Solution</summary><Prose>There are many good answers. Smallest: −1.03. Second smallest: −0.30. Mean of the two smallest: −0.66. Smaller of two within each pair, then the mean of the pairs: −0.56, as with two critics but with less scatter. With the correlation 0.9, every one of these shrinks by the factor <M>{"\\sqrt{0.1} = 0.32"}</M>: the smallest is at −0.33 and the second smallest at −0.09. The part that all four share is untouched. On one buffer the critics may share most of their errors, and then the choice of the rule matters much less than the number of critics suggests.</Prose>
<CodeBlock language="python" filename="four_critics.py">{`import numpy as np

rng = np.random.default_rng(0)
own, common = rng.normal(size=(1_000_000, 4)), rng.normal(size=(1_000_000, 1))
common -= common.mean()          # the shared part is fair on average
for c in (0.0, 0.9):
    e = np.sort(np.sqrt(c) * common + np.sqrt(1 - c) * own, axis=1)
    print(c, "smallest", e[:, 0].mean().round(2), "second", e[:, 1].mean().round(2),
          "mean of two smallest", e[:, :2].mean().round(2))`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Repair the update — core"}</H3>
<Prose>This update of DDPG runs without an error message. It has four faults. Find them, and give for each a test that fails now and passes after the repair.</Prose>
<CodeBlock language="python" filename="faulty_update.py">{`import torch

def update(actor, critic, slow_actor, slow_critic,
           opt_actor, opt_critic, batch, gamma=0.99, kappa=0.005):
    obs, action, reward, next_obs, terminated, truncated = batch
    ended = torch.maximum(terminated, truncated)
    with torch.no_grad():
        next_action = slow_actor(next_obs) + 0.1 * torch.randn_like(action)
        y = reward + gamma * (1 - ended) * slow_critic(next_obs, next_action)
    critic_loss = ((critic(obs, action) - y) ** 2).mean()
    opt_critic.zero_grad(); critic_loss.backward(); opt_critic.step()

    actor_loss = -critic(obs, actor(obs)).mean()
    opt_actor.zero_grad(); opt_critic.zero_grad()
    actor_loss.backward()
    opt_actor.step(); opt_critic.step()

    with torch.no_grad():
        for old, new in zip(slow_critic.parameters(), critic.parameters()):
            old.lerp_(new, kappa)`}</CodeBlock>
<details><summary>Hint</summary><Prose>Go through the lines with four questions. Which randomness belongs in a target? What does a time limit say about the future? Whose weights may the actor’s loss change? Which networks need a slow copy that moves?</Prose></details>
<details><summary>Solution</summary><Prose>First, exploration noise sits in the target. Test: two updates with the same batch and different random seeds must give the same critic. Second, a cut counts as an end. Test: switching <code>truncated</code> from 0 to 1 must change nothing. Third, the actor’s loss also moves the critic, because <code>opt_critic.step()</code> comes after it, and it teaches the critic to praise. Test: the critic’s new weights must not depend on the weights of the live actor. Fourth, the slow actor is never moved. Test: its weights must differ after an update. We ran the four tests: all four fail with the program above and pass with this one.</Prose>
<CodeBlock language="python" filename="repaired_update.py">{`import torch

def update(actor, critic, slow_actor, slow_critic,
           opt_actor, opt_critic, batch, gamma=0.99, kappa=0.005):
    obs, action, reward, next_obs, terminated, truncated = batch
    with torch.no_grad():
        y = reward + gamma * (1 - terminated) * slow_critic(next_obs, slow_actor(next_obs))
    critic_loss = ((critic(obs, action) - y) ** 2).mean()
    opt_critic.zero_grad(); critic_loss.backward(); opt_critic.step()

    actor_loss = -critic(obs, actor(obs)).mean()
    opt_actor.zero_grad(); actor_loss.backward(); opt_actor.step()

    with torch.no_grad():
        for slow, now in ((slow_actor, actor), (slow_critic, critic)):
            for old, new in zip(slow.parameters(), now.parameters()):
                old.lerp_(new, kappa)`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three claims — core"}</H3>
<Prose>Judge each claim, with a reason or a better experiment. (a) “Our gripper can only be open or closed. The actor names a number from −1 to 1, and the gripper opens above 0. So DDPG can learn when to open it, because the critic’s slope says which way to go.” (b) “We went from two critics to four and the return rose, so overestimation was the problem.” (c) “The critic’s loss on the buffer is 0. So its values are right.”</Prose>
<details><summary>Hint</summary><Prose>(a) Draw the true value over the number from −1 to 1. (b) What else changed, and what was never measured? (c) What does the loss compare the critic with, and at which actions?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The reason is wrong. All numbers above 0 do the same, and so do all numbers below. The true value is two flat pieces with a step between them, and its slope is 0 on both. A smooth critic draws a ramp, and the actor follows the slope of that drawing, which the world does not have. It may work by luck. With two choices, give each its own value and take the larger. (b) It does not follow. Nobody measured the critic against the truth. Four critics also change how low the target is, how much the actor’s slope scatters if it uses their mean, and the computing. Better: measure the error at the actor’s action and at random actions before and after, and add an arm that lowers the target by the same amount without more critics. (c) Wrong. The loss compares the critic with its own target, at stored actions. Take a world where every reward is 0, so every true value is 0, and <M>{"\\gamma = 0.9"}</M>. The buffer holds one step, and the actor’s next action was never played. If the critic says 100 there and 90 for the stored step, the target is 0 + 0.9 · 100 = 90 and the loss is 0. Compare with rewards that were really added up.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Search instead of climbing — build"}</H3>
<Prose>In <code>promise.py</code>, replace the climbing actor by a search: take 64 random settings and choose the one that the curve rates highest. Use 30 answers with noise 1 and many fresh curves. Compare the promise error and the true comfort of both. Before you run it: which of the two will promise too much by more? And if this search stood in the target of a critic network, how many passes would one batch of 64 steps need?</Prose>
<details><summary>Hint</summary><Prose>The climber stops at the nearest top, good or bad. Where does the search stop?</Prose></details>
<details><summary>Solution</summary><Prose>In our run over 400 curves the climber’s promise error was 0.42 and its true comfort 0.58. The search had the error 0.51 and the comfort 0.81. The better searcher finds higher tops, and so also higher mistakes; it still ends in better places, because it does not get stuck on a small hill. So a promise error alone does not rank two methods. In a target, each next state needs 64 values: 64 · 64 = 4,096 pairs of state and action instead of 64, for every batch.</Prose>
<CodeBlock language="python" filename="search.py">{`import numpy as np
import promise as p

rng, truth, rows = np.random.default_rng(1), p.truth(p.GRID), []
for _ in range(400):
    curve = p.bump_curve(*p.answers(rng, 30, 1))
    climbed = p.climb(curve, rng.integers(len(p.GRID)))
    tried = rng.integers(len(p.GRID), size=64)
    found = tried[curve[tried].argmax()]
    rows.append([curve[climbed] - truth[climbed], truth[climbed], curve[found] - truth[found], truth[found]])
print("climb: error, comfort; search: error, comfort", np.mean(rows, axis=0).round(2))`}</CodeBlock></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>OpenAI Spinning Up, <a href="https://spinningup.openai.com/en/latest/algorithms/ddpg.html">DDPG</a> and <a href="https://spinningup.openai.com/en/latest/algorithms/td3.html">TD3</a>. Short second explanations with pseudocode.</li>
<li>Fujimoto, van Hoof and Meger (2018), <a href="https://arxiv.org/abs/1802.09477">Addressing Function Approximation Error in Actor-Critic Methods</a>. Read sections 4 and 5 after section 8 of this lesson.</li>
<li><a href="https://github.com/sfujim/TD3">The authors’ program</a>. Short enough to read in one sitting.</li>
<li>Ciosek and colleagues (2019), <a href="https://arxiv.org/abs/1910.12807">Better Exploration with Optimistic Actor-Critic</a>. The case against being too careful.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Silver, Lever, Heess, Degris, Wierstra and Riedmiller (2014), <a href="https://proceedings.mlr.press/v32/silver14.html">Deterministic Policy Gradient Algorithms</a>, with its supplement: the theorem, its conditions, and the limit of small dice.</li>
<li>Lillicrap and colleagues (2016), <a href="https://arxiv.org/abs/1509.02971">Continuous Control with Deep Reinforcement Learning</a>: DDPG, the example of the arm with 7 joints, the noise that keeps its direction.</li>
<li>Fujimoto, van Hoof and Meger (2018), <a href="https://arxiv.org/abs/1802.09477">arXiv 1802.09477</a>: the overestimation argument with its conditions, the three changes, the proof for tables, table 2. <a href="https://github.com/sfujim/TD3/blob/34770ccdcb51df6f6c7d85c1ba7e40d71b940d16/TD3.py">TD3.py</a> at the commit that we read.</li>
<li>Hausknecht and Stone (2016), <a href="https://arxiv.org/abs/1511.04143">Deep Reinforcement Learning in Parameterized Action Space</a>: three ways to keep limits.</li>
<li>Bjorck, Gomes and Weinberger (2022), <a href="https://arxiv.org/abs/2110.11222">Is High Variance Unavoidable in RL?</a>: failing runs at the limits.</li>
<li>Seyde and colleagues (2021), <a href="https://arxiv.org/abs/2111.02552">Is Bang-Bang Control All You Need?</a> We read the abstract.</li>
<li>Matheron, Perrin and Sigaud (2019), <a href="https://arxiv.org/abs/1911.11679">The Problem with DDPG</a>: locked in with rare rewards.</li>
<li>He and Hou (2020), <a href="https://arxiv.org/abs/2006.12622">WD3</a>: values that are too low in TD3. The paper argues for its own method.</li>
<li>Gu and colleagues (2016), <a href="https://arxiv.org/abs/1603.00748">NAF</a>, and Kalashnikov and colleagues (2018), <a href="https://arxiv.org/abs/1806.10293">QT-Opt</a>: other ways to the maximum. We read the abstracts.</li>
<li>Nota and Thomas (2020), <a href="https://arxiv.org/abs/1906.07073">Is the Policy Gradient a Gradient?</a>, version 3: the update without <M>{"\\gamma^t"}</M>.</li>
<li>Stable-Baselines3, <a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/ddpg/ddpg.py">ddpg.py</a> and <a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/td3/td3.py">td3.py</a>, read on 24 December 2026.</li>
<li>Gymnasium, <a href="https://gymnasium.farama.org/environments/classic_control/pendulum/">Pendulum</a>: equations, limits and rewards.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_td3.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a maximum over amounts is a problem and what an actor gives up when it replaces the search; derive the deterministic policy gradient with the chain rule and check it against an exact answer; write one DDPG update with its slow copies, ends and cuts; keep exploration noise and smoothing noise apart; tell a saturated actor from a good one at the limit; measure how much of a critic’s error the actor’s choice adds; and say what each change of TD3 repairs and what it cannot.</Prose>
<Prose>In one line: an actor climbs its critic, so it finds the good actions and the mistakes alike.</Prose>
<Prose>Lessons that continue from here: <a href={sac}>SAC (Soft Actor-Critic) & Maximum Entropy RL</a>, where the policy holds its own noise; <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>, where the critic is asked about actions that no data show; <a href={topic('representation-learning-for-rl-curl-drq-data-augmentation')}>Representation Learning for RL (CURL, DrQ, Data Augmentation)</a>, where the state is a picture; <a href={topic('model-based-rl-dreamer-muzero-world-models')}>Model-Based RL (Dreamer, MuZero, World Models)</a>, where part of the practice takes place inside a learned model; and <a href={topic('multi-agent-rl-marl')}>Multi-Agent RL (MARL)</a>, where several actors change each other’s world.</Prose>
</section>
</div> };
