import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ActorCriticFigure, BellFigure, CorridorFigure, EpisodeFigure, HillFigure, PushFigure, RolloutFigure, SoftmaxFigure, SpreadFigure, SquareFigure, UnrollFigure, VisitsFigure } from '../../components/lesson-labs/policy-gradients-reading-flow/PgmFigures.jsx';
import { BonusLab, ClimbLab, DrawsLab } from '../../components/lesson-labs/policy-gradients-reading-flow/PgmLabs.jsx';
import { RunsFigure } from '../../components/lesson-labs/policy-gradients-reading-flow/PgmRuns.jsx';
import { Table } from '../../components/lesson-labs/policy-gradients-reading-flow/PgmShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/policy-gradients/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Branch = ({ title, next, children }) => <section className="pgm-branch" aria-label={`Deeper branch: ${title}`}><p className="pgm-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="pgm-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), td = topic('monte-carlo-temporal-difference-td-methods'), baselines = topic('baselines-advantage-estimation-gae'), contracts = topic('rl-environment-contracts-termination-evaluation'), rlhf = topic('rlhf-reinforcement-learning-from-human-feedback', '#5-turn-sampled-reward-into-a-gradient'), offPolicy = topic('on-policy-off-policy-importance-sampling'), ppo = topic('ppo-proximal-policy-optimization');

export default { title: 'Policy Gradient Methods (REINFORCE, A2C)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="pgm-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="States, policies, returns and the values v and q, as in MDPs, Bellman Equations & Dynamic Programming; targets, TD errors and n-step returns, as in Monte Carlo & Temporal Difference (TD) Methods; expectation and variance; gradient steps on a small network.">Learn a policy directly: try actions, and make each one more likely in proportion to what followed it. See why this climbs the expected return, what makes it noisy, and how a learned critic turns it into A2C.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 9 and section 11, and skip every part marked “Deeper”. Section 10, on the entropy bonus, can wait.</Prose>

<Prose>A cleaning robot must find its dock. The dock is below the middle room of a building, and a corridor leads away from that room on each side. Through the robot’s camera the two corridors look the same. So whatever it decides to do “in a corridor”, it does in both. If it always goes east, it is home in two moves from the west side, and never from the east side. What should it do?</Prose>

<H2>{"1. Two corridors that look the same"}</H2>
<CorridorFigure />
<Prose>The building is invented. Similar small worlds are used in David Silver’s course and in Example 13.1 of Sutton and Barto’s book, a short corridor whose places all look alike and whose best rule is random too. Every move costs 1. The robot starts in the west corridor in 8 of 10 episodes and in the east corridor in the other 2. At an end wall the only move is back, and from the middle room the only move is down to the dock, where the episode ends. So there is one thing to decide: in a corridor, east or west?</Prose>
<Prose>Let the robot go east with chance <M>{"p"}</M>. From the west corridor, east is the right way. It then needs two moves: to the middle room and to the dock. A wrong turn costs two moves as well, to the end wall and back, and then it is where it was. On average it takes <M>{"1/p"}</M> tries of two moves each, so the value is <M>{"-2/p"}</M>. From the east corridor the right way is west, and the value is <M>{"-2/(1-p)"}</M>. With the shares of the two starts, the expected return is</Prose>
<Equation>{"J = -2\\left(\\frac{0.8}{p} + \\frac{0.2}{1-p}\\right)"}</Equation>
<HillFigure />
<Prose>Both simple plans are hopeless: at <M>{"p = 1"}</M> and at <M>{"p = 0"}</M> some episodes never end, and <M>{"J"}</M> falls without limit. A fair coin gives −4. The best is in between, at <M>{"p = 2/3"}</M>, with −3.6. The best rule is a random one.</Prose>
<Prose>This does not contradict <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a>. When the policy sees the full state of a finite problem in which later rewards count less, some policy without any randomness is best. Our robot does not see its state: two different places give one picture. A robot that remembered having just seen an end wall would do better still. We ask only for the best rule without memory; memory is the subject of <a href={topic('partial-observability-belief-states-recurrent-policies')}>Partial Observability</a>.</Prose>
<Prose>Could a value method find 2/3? It learns one number for “east in a corridor” and one for “west in a corridor” and takes the larger. That is always east or always west, plus some exploration. If it goes east but picks a random direction in 10% of the corridor moves, the average cost is 9.68 moves; with 30% it is 4.55. A share of 2/3 would reach the best rule here, but somebody would have to know that share. It is not learned.</Prose>
<Prose>So let us give the policy itself an adjustable number and learn that. We write <M>{"\\theta"}</M> for the adjustable numbers of a policy and <M>{"\\pi_\\theta(a \\mid s)"}</M> for the chance it gives to action <M>{"a"}</M> in state <M>{"s"}</M>. The robot has one number, and <M>{"p = 1/(1 + e^{-\\theta})"}</M> keeps <M>{"p"}</M> between 0 and 1. The aim is to change <M>{"\\theta"}</M> so that <M>{"J(\\theta)"}</M>, the expected return, goes up.</Prose>
<Prose>There are two more reasons to learn a policy directly.</Prose>
<ul>
<li><strong>An action can be an amount.</strong> A steering angle has infinitely many values. Taking the best action from <M>{"q"}</M> values is then a search of its own at every step. A policy that draws an amount from a bell curve needs no search.</li>
<li><strong>A small change stays small.</strong> A little change of <M>{"\\theta"}</M> changes the chances a little. In a value table, a tiny change can make another action the largest, and the behaviour jumps.</li>
</ul>
<Prose>The price: the direction of change must be estimated from random episodes and is noisy, each batch of episodes is normally used for one update and then thrown away, and climbing promises a good place nearby, not the best one of all.</Prose>
<Prose>We could draw the hill because we knew the building. The robot does not. How do you climb a hill that you cannot see?</Prose>

<H2>{"2. Try, score, push"}</H2>
<Prose>Take a problem with a single decision, so that nothing comes after it. The docked robot chooses one of three sweeping patterns. They earn 1, 2 and 6, but the robot learns a reward only by trying the pattern. Its policy has the chances 0.6, 0.3 and 0.1 at the moment, so</Prose>
<Equation>{"\\begin{aligned}J &= 0.6 \\cdot 1 + 0.3 \\cdot 2 + 0.1 \\cdot 6 \\\\ &= 1.8\\end{aligned}"}</Equation>
<Prose>We want the slope of <M>{"J = \\sum_a \\pi_\\theta(a)\\, r(a)"}</M>. The rewards do not depend on <M>{"\\theta"}</M>, so the slope is <M>{"\\sum_a r(a)\\, \\nabla \\pi_\\theta(a)"}</M>. But this sum runs over all actions, and the robot can only <em>draw</em> one at a time. A draw gives an average with the chances <M>{"\\pi_\\theta(a)"}</M> in it. So bring them in: multiply and divide by <M>{"\\pi_\\theta(a)"}</M>.</Prose>
<Equation>{"\\begin{aligned}\\nabla J &= \\sum_a \\pi_\\theta(a)\\, r(a)\\, \\frac{\\nabla \\pi_\\theta(a)}{\\pi_\\theta(a)} \\\\ &= \\mathbb{E}\\left[\\, r(A)\\, \\nabla \\log \\pi_\\theta(A) \\right]\\end{aligned}"}</Equation>
<Prose>The last step uses the slope of a logarithm, <M>{"\\nabla \\log x = \\nabla x / x"}</M>. The vector <M>{"\\nabla \\log \\pi_\\theta(a)"}</M> is called the <strong>score</strong> of action <M>{"a"}</M>. It says how to change <M>{"\\theta"}</M> to make that action more likely. The rule is now something the robot can do: draw an action, look at the reward, and take reward times score as an estimate of the slope. This is the <strong>score-function gradient</strong>.</Prose>
<Prose>Why divide by the chance? A common action is drawn often. Without the division it would be pushed often and would win for that reason alone.</Prose>
<Prose>For the check we need the scores. Our policy has one number per pattern, its <strong>logit</strong>, and the chances come from the softmax of the three logits. The next section shows why the score is then “1 for the drawn action, minus the chances”.</Prose>
<Table caption="One draw, for every pattern that can be drawn" headings={['Drawn', 'Chance', 'Reward', 'Score', 'Reward × score']} rows={[['pattern 1', '0.6', '1', '0.4, −0.3, −0.1', '0.4, −0.3, −0.1'], ['pattern 2', '0.3', '2', '−0.6, 0.7, −0.1', '−1.2, 1.4, −0.2'], ['pattern 3', '0.1', '6', '−0.6, −0.3, 0.9', '−3.6, −1.8, 5.4'], ['average', '–', '–', '0, 0, 0', '−0.48, 0.06, 0.42']]} />
<PushFigure />
<Prose>The drawing adds up the last column, each push already multiplied by its chance. The white marks are the averages. All three rewards are positive, so each draw pushes its own logit up. Still, logit 1 falls on average, because the pushes that come from the other two patterns are larger. A reward does not have to be negative to make an action rarer; it has to be worse than the rest.</Prose>
<Prose>Is −0.48, 0.06, 0.42 the true slope? For a softmax the exact slope for logit <M>{"k"}</M> is <M>{"\\pi(k)\\,(r(k) - J)"}</M>. That gives 0.6 · (1 − 1.8) = −0.48, 0.3 · 0.2 = 0.06 and 0.1 · 4.2 = 0.42. It is the same.</Prose>
<Prose>What was used on the way: the policy can be differentiated; it gives a chance above 0 to every action it might want to push; and neither the rewards nor the set of actions depend on <M>{"\\theta"}</M>. The rewards need no slope of their own, and nobody has to know a formula for them. That is the strength of the method.</Prose>

<H2>{"3. A policy with logits, and many draws"}</H2>
<SoftmaxFigure />
<Prose>In a real problem the logits come from a network that reads the observation. The network may be large, but its last step is the same softmax:</Prose>
<Equation>{"\\pi_\\theta(a \\mid s) = \\frac{e^{z_a}}{\\sum_b e^{z_b}}"}</Equation>
<Prose>Take the logarithm: <M>{"\\log \\pi_\\theta(a \\mid s) = z_a - \\log \\sum_b e^{z_b}"}</M>. The first part has the slope 1 for the drawn action’s own logit and 0 for the others. The slope of the second part for logit <M>{"z_k"}</M> is <M>{"\\pi_\\theta(k \\mid s)"}</M>. Together:</Prose>
<Equation>{"\\frac{\\partial \\log \\pi_\\theta(a \\mid s)}{\\partial z_k} = \\mathbb{1}[a = k] - \\pi_\\theta(k \\mid s)"}</Equation>
<Prose>For the drawing with the chances 0.31 and 0.69 and the draw “right”, the score is −0.31 and +0.31. Backpropagation carries it from the logits to all weights. With only two actions one number is enough, as for our robot: its score is <M>{"1 - p"}</M> after east and <M>{"-p"}</M> after west.</Prose>
<Prose>The average of many draws is right. How good is one? How many draws make a usable direction? Start with one draw per estimate and raise the number.</Prose>
<DrawsLab />
<Prose>One draw is a poor guide. For logit 1 it gives 0.4, −1.2 or −3.6, never anything near −0.48. The spread shrinks with the square root of the number of draws: 100 times as many draws make it 10 times smaller.</Prose>
<Prose>Then choose the rewards 11, 12 and 16. Every pattern earns 10 more, so nothing about the decision has changed, and the exact slope is the same. But the estimates are far wilder, because every draw now gives a big push to whatever was drawn. Remember this for section 7. With the rewards 2, 2 and 2 the exact slope is 0, while single estimates still point somewhere.</Prose>
<Program file="one_decision.py" />
<Output file="one_decision.py: output">{`three sweeping patterns, chances 0.6 0.3 0.1, rewards 1 2 6
  drawn 1: score [ 0.4 -0.3 -0.1]   reward x score [ 0.4 -0.3 -0.1]
  drawn 2: score [-0.6  0.7 -0.1]   reward x score [-1.2  1.4 -0.2]
  drawn 3: score [-0.6 -0.3  0.9]   reward x score [-3.6 -1.8  5.4]
  exact slope of J      [-0.48  0.06  0.42]
  finite differences    [-0.48  0.06  0.42]
  100,000 draws         [-0.477  0.062  0.415]
  spread of one draw    [1.259 0.98  1.654]

a dose of soap, mean 1, spread 0.5, reward 4 - (a - 3)^2
  one draw a = 1.6: reward 2.04, score [2.4  0.44]   reward x score [4.896 0.898]
  finite differences    [ 4.  -0.5]
  4,000,000 draws       [ 3.999 -0.501]

the same two scores from torch.distributions
  softmax, drawn 3      [-0.6 -0.3  0.9]
  Gaussian, a = 1.6     [2.4  0.44]`}</Output>
<Prose>The program checks the slope in four ways: exactly, by finite differences, by drawing, and with the scores from PyTorch. Its second half is about soap, where the action is not a pattern but an amount.</Prose>

<H2>{"4. An action that is an amount"}</H2>
<Prose>How much soap should go into the water? Any amount is possible, so there is no list of logits. Let the policy draw the amount from a bell curve with mean <M>{"\\mu"}</M> and spread <M>{"\\sigma"}</M>. This is a <strong>Gaussian policy</strong>. In a real problem a network gives <M>{"\\mu"}</M> for each observation, and <M>{"\\log \\sigma"}</M> is either another output or a separate number. We learn the logarithm because <M>{"\\sigma"}</M> must stay above 0.</Prose>
<BellFigure />
<Prose>The logarithm of the bell curve is <M>{"-\\log\\sigma - (a-\\mu)^2/(2\\sigma^2)"}</M> plus a constant, and its slopes are the two scores:</Prose>
<Equation>{"\\begin{aligned}\\frac{\\partial \\log \\pi}{\\partial \\mu} &= \\frac{a - \\mu}{\\sigma^2} \\\\[4pt] \\frac{\\partial \\log \\pi}{\\partial \\log \\sigma} &= \\left(\\frac{a - \\mu}{\\sigma}\\right)^2 - 1\\end{aligned}"}</Equation>
<Prose>Read them on the drawing. The drawn dose 1.6 lies above the mean 1, so the first score is positive, 0.6/0.25 = 2.4: a higher mean makes this dose more likely. It also lies more than one spread away, 1.2 of them, so the second is 1.44 − 1 = 0.44: a wider curve makes it more likely too. A dose within one spread would ask for a narrower curve.</Prose>
<Prose>In our example the reward is <M>{"4 - (a-3)^2"}</M>, and the learner does not know that. The dose 1.6 earns 2.04, so the two pushes are 4.896 and 0.898. With a step size of 0.1 the mean moves to 1.49, and the spread grows to 0.55, as the dashed curve shows.</Prose>
<Prose>Is this right on average? Here <M>{"J = 4 - (\\mu-3)^2 - \\sigma^2"}</M>, and its exact slopes are 4 for <M>{"\\mu"}</M> and −0.5 for <M>{"\\log\\sigma"}</M>. Four million draws gave 3.999 and −0.501. So this one draw widened the curve, but the average push makes it narrower: if you know nothing better, any spread only costs reward. Left alone, <M>{"\\sigma"}</M> shrinks towards 0, and with it the exploration.</Prose>
<Prose>Two practical rules. If an action has several independent amounts, add their log probabilities. And if the machine clips an amount to what it can do, keep the log probability of the unclipped draw: clipping is part of the world, not of the policy.</Prose>
<p className="pgm-deeper"><strong>Deeper: two other ways to a slope.</strong> If you had a formula for the reward and could differentiate it by the action, you could push the slope through the drawn amount, as in <a href={topic('vae-elbo')}>Variational Autoencoders</a>. That estimate is often less noisy, but a world does not hand out slopes. And for amounts, the sum over actions in section 2 becomes an integral. To move the slope inside it you need a mild condition: near <M>{"\\theta"}</M>, the reward times the slope of the density stays below one function with a finite integral. A Gaussian with rewards that grow no faster than a polynomial meets it.</p>
<Prose>One decision is not a journey. In the corridors, an action also decides what comes next. Which action deserves the push then?</Prose>

<H2>{"5. Many decisions: REINFORCE"}</H2>
<EpisodeFigure />
<Prose>Take the robot with <M>{"p = 0.5"}</M> and one of its episodes. It starts in the west corridor, goes west (wrong), comes back, goes east, and reaches the dock. That is four moves, so the return from the start is <M>{"G_0 = -4"}</M>. Only the first and the third move were choices.</Prose>
<Prose>Treat the whole episode as one big draw. Its chance is a product: the chance of the start, times the chance of each action, times the chance of each next state. The logarithm turns this product into a sum. Now take the slope with respect to <M>{"\\theta"}</M>. The start and the next states do not contain <M>{"\\theta"}</M>, so they drop out:</Prose>
<Equation>{"\\nabla \\log \\Pr(\\text{episode}) = \\sum_t \\nabla \\log \\pi_\\theta(A_t \\mid S_t)"}</Equation>
<Prose>This is why the robot needs no map: how the building reacts never appears. With section 2, the estimate of the slope from one episode is the return times the sum of the scores.</Prose>
<Prose>In our episode the scores are −0.5 for going west and +0.5 for going east, and the weight is −4 for both: (−4)(−0.5) + (−4)(0.5) = 0. The episode says nothing, although it clearly shows a bad turn and a good one.</Prose>
<H3>{"Only what came after"}</H3>
<Prose>The good turn is blamed for four moves, but two of them were over before it was made. An action cannot change the rewards that came before it. Such a reward, multiplied with the score, averages to 0: given everything so far, the reward is a fixed number, and the average score is 0 (last row of the table in section 2). So leave the earlier rewards out and weigh each score only by what followed, the <strong>reward to go</strong>. That is the return <M>{"G_t"}</M> from step <M>{"t"}</M> on.</Prose>
<Prose>Now the first choice has the weight −4 and the second −2: (−4)(−0.5) + (−2)(0.5) = +1. The push is towards east. The exact slope at <M>{"p = 0.5"}</M> is 1.2.</Prose>
<Prose>With a discount <M>{"\\gamma"}</M>, a reward that comes <M>{"k"}</M> steps later counts only <M>{"\\gamma^k"}</M> as much. So the rewards after step <M>{"t"}</M> count <M>{"\\gamma^t G_t"}</M> as seen from the start. This gives <strong>REINFORCE</strong>. The method is due to Ronald Williams (1992); this form, with reward to go and <M>{"\\gamma^t"}</M>, is the one in section 13.3 of Sutton and Barto’s book:</Prose>
<Equation>{"\\theta \\leftarrow \\theta + \\alpha \\sum_t \\gamma^t\\, G_t\\, \\nabla \\log \\pi_\\theta(A_t \\mid S_t)"}</Equation>
<ol>
<li>Play one episode with the present policy. Keep the rewards and the scores.</li>
<li>Go through the rewards from the back to get every <M>{"G_t"}</M>.</li>
<li>Add up the scores with their weights, and take one step up with step size <M>{"\\alpha"}</M>.</li>
<li>Throw the episode away and play the next one with the changed policy.</li>
</ol>
<Prose>Step 4 matters. The average in the formula is over episodes of the <em>present</em> policy. Data from another policy needs a correction, see <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a>.</Prose>
<Program file="reinforce.py" />
<Output file="reinforce.py: output">{`west corridor, p = 0.5: west (wrong), back, east, dock
  returns [-4.0, -3.0, -2.0, -1.0]   scores [-0.5, 0.0, 0.5, 0.0]
  whole return: estimate +0.0
  reward to go: estimate +1.0`}</Output>
<Prose>Does reward to go pay off when the robot really learns? We let it play 3,000 episodes, starting from a fair coin, many times over. The step size 0.001 did best for both weights among five, from 0.0003 to 0.03, in 100 tuning runs each. (The two smallest were added after 0.003, the smallest until then, had done best.) Then came 400 new runs for each. Both ways end close to the best, −3.6: the middle run has an expected return of −3.608 with the whole return and −3.604 with reward to go. The gap is settled but tiny: its 95% interval is 0.001 to 0.006.</Prose>
<Prose>A first set of 200 runs each gave −3.609 and −3.605, with an interval that just contains 0 (−0.0001 to 0.0059). We had already looked at those runs with another step size, 0.003, so we repeated the comparison on new ones. We report both sets.</Prose>
<Prose>The step size makes the bigger difference. In the tuning runs at 0.03, 74 of 100 runs with the whole return ended with an expected return below −10, but only 2 of 100 with reward to go. (These episodes are cut after 200 moves, and the cut counts as an end, because this learner has no values.)</Prose>
<Prose>We found the weight <M>{"\\gamma^t G_t"}</M> by following one episode. What does the update do on average, over all states that the policy visits?</Prose>

<H2>{"6. Is that really the slope of J?"}</H2>
<Prose>A change of <M>{"\\theta"}</M> does two things. It changes what the robot does in a state, and through that it changes which states it gets into. REINFORCE only pushes actions. Has it forgotten the second effect?</Prose>
<Prose>Define the <strong>expected visits</strong> to a state, where step <M>{"t"}</M> counts <M>{"\\gamma^t"}</M>:</Prose>
<Equation>{"d_\\pi(s) = \\sum_{t \\ge 0} \\gamma^t \\Pr(S_t = s)"}</Equation>
<Prose>These are visits, not chances: they do not add up to 1. (Papers often write <M>{"\\rho"}</M>, or divide by the sum.) The <strong>policy gradient theorem</strong> says</Prose>
<Equation>{"\\nabla J = \\sum_s d_\\pi(s) \\sum_a \\nabla \\pi_\\theta(a \\mid s)\\, q_\\pi(s, a)"}</Equation>
<VisitsFigure />
<Prose>Check it on the corridors at <M>{"p = 0.5"}</M> and <M>{"\\gamma = 1"}</M>. In both corridors the right turn has <M>{"q = -2"}</M> and the wrong one −6, a difference of 4. A small change of <M>{"\\theta"}</M> changes <M>{"p"}</M> by <M>{"p(1-p) = 0.25"}</M> of its size. So the push at each visit is 0.25 · 4 = +1 in the west corridor, where east is right, and −1 in the east corridor. The robot visits the west corridor 1.6 times on average and the east one 0.4 times. Together that is 1.6 − 0.4 = <strong>1.2</strong>. Differentiating <M>{"J"}</M> from section 1 directly also gives 1.2.</Prose>
<Prose>Notice what is missing: there is no slope of <M>{"d_\\pi"}</M>. The visits do change with <M>{"\\theta"}</M>. But their effect is not forgotten. It is already inside <M>{"q_\\pi"}</M>, which counts everything that follows from an action, new places included.</Prose>
<UnrollFigure />
<Prose>To see why, take the slope of a value. Since <M>{"v_\\pi(s) = \\sum_a \\pi_\\theta(a \\mid s)\\, q_\\pi(s,a)"}</M>, the product rule gives two parts:</Prose>
<Equation>{"\\begin{aligned}\\nabla v_\\pi(s) = {}& \\sum_a \\nabla \\pi_\\theta(a \\mid s)\\, q_\\pi(s,a) \\\\ &+ \\sum_a \\pi_\\theta(a \\mid s)\\, \\nabla q_\\pi(s,a)\\end{aligned}"}</Equation>
<ol>
<li>The first part is the push for the choice made now.</li>
<li>In the second part, <M>{"q_\\pi"}</M> is the next reward plus <M>{"\\gamma"}</M> times the value of the next state. The reward and the chances of the next state do not contain <M>{"\\theta"}</M>. So this part is <M>{"\\gamma"}</M> times the average of <M>{"\\nabla v_\\pi"}</M> at the next state.</li>
<li>That slope has two parts again, and so on: the boxes inside boxes. Each level brings one more factor <M>{"\\gamma"}</M>.</li>
<li>Collect all pushes that belong to the same state. Their weights add up to the sum over <M>{"t"}</M> of <M>{"\\gamma^t \\Pr(S_t = s)"}</M>, which is <M>{"d_\\pi(s)"}</M>.</li>
</ol>
<Prose>To estimate it from an episode, use the step from section 2 again: the sum over actions becomes a score of the drawn action, and <M>{"G_t"}</M> stands in for <M>{"q_\\pi"}</M>, because its average is <M>{"q_\\pi(S_t, A_t)"}</M>:</Prose>
<Equation>{"\\nabla J = \\mathbb{E}_\\pi\\Bigl[\\sum_t \\gamma^t\\, G_t\\, \\nabla \\log \\pi_\\theta(A_t \\mid S_t)\\Bigr]"}</Equation>
<Prose>That is REINFORCE, so on average it follows the slope of <M>{"J"}</M>. The conditions, for finitely many states and actions: bounded rewards, fixed chances for the start, a policy that can be differentiated, a world that does not depend on <M>{"\\theta"}</M>, and either <M>{"\\gamma < 1"}</M> or episodes that surely end after a finite average number of steps. The policy may see less than the state, as our robot does, as long as <M>{"q_\\pi"}</M> belongs to the true state.</Prose>
<H3>{"What common code leaves out"}</H3>
<Prose>Common code leaves out the <M>{"\\gamma^t"}</M> in front of each step. That update need not be the gradient of any function; in some tasks it still is one. The discount stays inside <M>{"G_t"}</M>; only the fading weight of late steps is gone. Chris Nota and Philip Thomas pointed this out, and found that all eight policy gradient programs in one widely used library do it. They also say that these programs have worked well in practice, and that the reason is an open question.</Prose>
<Prose>Where does the climb end, and what moves it? The lab shows <M>{"J"}</M> with the discount, and the two points where a climb comes to rest, with and without <M>{"\\gamma^t"}</M>. The height of the curve is drawn to a new scale for each discount.</Prose>
<ClimbLab />
<Prose>With <M>{"\\gamma = 1"}</M> the two updates are the same, and with half of the starts on each side both rest at 0.5, by symmetry. Otherwise they part. The discounted hill has its top further east, because with a discount a very long wrong walk hardly counts: what happens far in the future fades. With <M>{"\\gamma"}</M> at 0.7 and 80% in the west, the best plan is to go east always, at the edge of the curve, and to give up on the starts in the east.</Prose>
<Table caption="Corridors with 80% of the starts in the west, discount 0.9" headings={['Update', 'Rests at p', 'J, discount 0.9', 'J, no discount']} rows={[['with γᵗ (the theorem)', '0.745', '−2.874', '−3.716'], ['without', '0.697', '−2.887', '−3.616'], ['best for the plain total', '0.667', '−2.908', '−3.600']]} />
<Prose>In this world, leaving <M>{"\\gamma^t"}</M> out brings the robot nearer to the best plain total. That is one world and not a law. In an example of Nota and Thomas, the update without <M>{"\\gamma^t"}</M> leads to the worst policy there is.</Prose>
<Prose>What should you do? Say which total you want. If the discounted one is really your aim, put <M>{"\\gamma^t"}</M> back; late steps then hardly teach anything. If you want the plain total, as most people do, treat <M>{"\\gamma"}</M> as a tool that lowers the noise and shifts the answer a little, and report the plain total. We do the second in section 9.</Prose>
<Branch title="no hill has this slope" next="7. A critic instead of waiting">
<Prose>Two gates stand in a row. The policy passes the first with a chance set by <M>{"\\theta_1"}</M> and the second with a chance set by <M>{"\\theta_2"}</M>. Passing both pays 1. (Nota and Thomas use a problem with two such numbers for their argument.) Now walk once around a square in the plane of the two settings, from −1 to 1 on each side, and add up the update along the way. If the update is the slope of a hill, the sum tells you how much you have climbed. After a closed walk you are back at the same height, so it must be 0.</Prose>
<SquareFigure />
<Prose>With <M>{"\\gamma^t"}</M> it is 0. Without it, at a discount of 0.5, the four sides leave 0.107. No hill has this slope, whatever its shape. At a discount of 0.9 the sum is 0.021, and with no discount it is 0 again.</Prose>
<Program file="no_hill.py" />
<Output file="no_hill.py: output">{`gamma   way            east   north    west   south    sum
 0.50   with gamma^t  +0.062  +0.169  -0.169  -0.062  +0.000
 0.50   without       +0.062  +0.338  -0.169  -0.124  +0.107
 0.90   with gamma^t  +0.112  +0.304  -0.304  -0.112  +0.000
 0.90   without       +0.112  +0.338  -0.304  -0.124  +0.021
 1.00   with gamma^t  +0.124  +0.338  -0.338  -0.124  +0.000
 1.00   without       +0.124  +0.338  -0.338  -0.124  +0.000`}</Output>
</Branch>
<p className="pgm-deeper"><strong>Deeper: does the climb reach the top?</strong> With an unbiased estimate and step sizes that shrink in the right way, the climb approaches a point where the slope is 0. That need not be the best one. For one case there is more: a table with one logit per state and action, exact slopes, <M>{"\\gamma < 1"}</M>, a small enough step, and episodes that may start in every state. Then the values do reach the best ones in the limit (Agarwal and colleagues). It can take very long, because the slope is also nearly 0 close to every policy that hardly ever varies.</p>
<Prose>So REINFORCE is right on average. But one episode with four moves gave +1, another gives something else. How far apart are they?</Prose>

<H2>{"7. A critic instead of waiting"}</H2>
<SpreadFigure />
<Prose>The bars show the spread of the estimate from <em>one</em> episode in the corridors, at <M>{"p = 0.5"}</M>. Each bar reaches one spread (one standard deviation) to each side of the average. All four ways have the same average, 1.2, and all numbers are exact sums over every possible episode. The whole return has a spread of 8.28, seven times the slope itself. Reward to go brings it down to 6.21.</Prose>
<Prose>For the third bar, think of the raised rewards in the lab of section 3. A return of −4 is not bad news when −4 is what you expected. So subtract the expectation: weigh the score by <M>{"G_t - v_\\pi(S_t)"}</M>, how much better things went than usual. In general, any number <M>{"\\mathrm{base}(S_t)"}</M> that is fixed before the action is drawn can be subtracted without changing the average, a <strong>baseline</strong>. <a href={baselines}>Baselines, Advantage Estimation & GAE</a> proves it and asks which baseline is best.</Prose>
<Prose>The fourth bar goes one step further. Why wait for the end of the episode? Take one real reward and trust the value of the next state for the rest, as in <a href={td}>Monte Carlo & Temporal Difference (TD) Methods</a>. The weight is then the TD error:</Prose>
<Equation>{"\\delta_t = R_{t+1} + \\gamma V(S_{t+1}) - V(S_t)"}</Equation>
<Prose>The spread falls to 2.14, about a quarter of the first bar. As the spread shrinks with the square root of the number of episodes, that is worth about fifteen times as many episodes.</Prose>
<Prose>Of course the robot does not know <M>{"v_\\pi"}</M>. It must learn an estimate <M>{"V"}</M> along the way, with a TD method. Now two things learn together: the policy, called the <strong>actor</strong>, and <M>{"V"}</M>, called the <strong>critic</strong>.</Prose>
<ActorCriticFigure />
<Prose>Follow one move. The actor sees the state and acts; the world answers with a reward and the next state; the critic gives its values for both states; and the TD error compares what was expected with what came. If it is positive, things went better than expected: the action becomes more likely, and the value of the state goes up. If it is negative, both go down. The TD error estimates the <strong>advantage</strong> of the action, <M>{"A_\\pi(s,a) = q_\\pi(s,a) - v_\\pi(s)"}</M>.</Prose>
<Prose>Is that free? No. The average is right only if the critic is. With the true values, the fourth bar has the average 1.2. With wrong ones it has another average, and the climb goes somewhere else.</Prose>
<Prose>One case cannot be repaired by more training: a critic that sees only the camera picture must give both corridors the same value. If the update looks one step ahead with such a critic, the robot settles at <M>{"p = 0.8"}</M> and not at 2/3, no better than a fair coin. <a href={baselines}>Baselines, Advantage Estimation & GAE</a> shows what decides how much harm a wrong critic does, and how a longer look repairs it.</Prose>
<FlowCheck prompt="The critic is far too high in every state, by the same amount, and there is no discount. An action is followed by a next state inside the episode. Is its TD error wrong?"><Prose>No. The same error is added for the next state and subtracted for the present one. It cancels. Only at the end of the episode, where the value after the last step is 0, the error shows.</Prose></FlowCheck>

<H2>{"8. A2C: several environments, short pieces"}</H2>
<Prose>One move at a time is a poor way to train a network: each update rests on one sample, and neighbouring moves are much alike. Replaying old moves from a store, as value methods do, is not allowed here without a correction, because they come from older policies. The way out is to run several copies of the environment side by side. That is <strong>A2C</strong>, the advantage actor-critic in which all copies keep step.</Prose>
<RolloutFigure />
<Prose>A piece consists of <M>{"n"}</M> steps in each of <M>{"N"}</M> environments; here <M>{"n = 5"}</M> and <M>{"N = 4"}</M>. When the piece is full, every step in it gets a target: the real rewards that are left in the piece, and then the critic’s value for the rest. So step 1 looks five steps ahead and step 5 only one.</Prose>
<Prose>In the drawing, each row is one environment and each column one step. The last column shows what is added after the real rewards. The marks show the three ways in which the real rewards can stop.</Prose>
<ul>
<li><strong>Ended</strong> (terminated). Nothing follows, so the value is 0.</li>
<li><strong>Cut</strong> (truncated), for example by a time limit. The task would have gone on, so keep <M>{"V"}</M> of the last observation, the one reached <em>before</em> the environment starts again.</li>
<li><strong>Ran out.</strong> The piece is full and the episode goes on. Keep <M>{"V"}</M> of the observation reached.</li>
</ul>
<Prose>With <M>{"k"}</M> real rewards, the target is</Prose>
<Equation>{"\\begin{aligned}\\hat G_t = {}& R_{t+1} + \\dots + \\gamma^{k-1} R_{t+k} \\\\ &+ \\gamma^k\\,(1 - \\text{terminated})\\, V(S_{t+k})\\end{aligned}"}</Equation>
<Prose>If both flags are set, the end decides. In the program, <code>terminated</code> decides whether the value counts, and either flag cuts the sum. Mixing them up is a common silent mistake; <a href={contracts}>RL Environment Contracts</a> shows what it costs.</Prose>
<CodeBlock language="python" filename="targets of a piece, from a2c.py">{`target = np.zeros_like(reward, dtype=float)
ahead = value_next[-1]                                  # the piece ran out
for t in reversed(range(len(reward))):
    ahead = np.where(truncated[t], value_next[t], ahead)     # cut: value kept
    ahead = np.where(terminated[t], 0.0, ahead)              # ended: nothing left
    ahead = reward[t] + gamma * ahead
    target[t] = ahead`}</CodeBlock>
<Prose>Then comes one update. Libraries minimise, so everything that should go up gets a minus sign:</Prose>
<Equation>{"\\begin{aligned}\\text{loss} = {}& -\\operatorname{mean}\\bigl[(\\hat G_t - V(S_t))\\, \\log \\pi_\\theta(A_t \\mid S_t)\\bigr] \\\\ &+ c_v \\operatorname{mean}\\bigl[(\\hat G_t - V(S_t))^2\\bigr] \\\\ &- c_{\\text{ent}} \\operatorname{mean}\\bigl[H(\\pi_\\theta(\\cdot \\mid S_t))\\bigr]\\end{aligned}"}</Equation>
<ul>
<li>In the first line, <M>{"\\hat G_t - V(S_t)"}</M> is a weight, a plain number. No gradient may flow through it. In PyTorch this is <code>.detach()</code>.</li>
<li>The second line teaches the critic. Its target is held fixed too.</li>
<li>The third line rewards a policy that stays undecided. It is optional, and section 10 looks at it. <M>{"c_v"}</M> and <M>{"c_{\\text{ent}}"}</M> are weights.</li>
</ul>
<Prose>The “loss” has a misleading name. It is a trick to get the right slope from automatic differentiation. Its value says little: the data changes with every update, and the first line can go down while the robot gets worse. Watch the return in separate episodes, the entropy, and the error of the critic.</Prose>
<Prose>A little history: A3C came first, in 2016. There, 16 workers each ran their own environment and changed the shared weights without waiting for each other. OpenAI then published A2C, in which all wait and take one step together, and reported no sign that the noise of not waiting had helped.</Prose>
<Prose>Compared with that code, ours keeps two separate networks for actor and critic and uses the Adam optimiser. OpenAI’s version and Stable-Baselines3 use RMSProp, five steps per piece, <M>{"\\gamma = 0.99"}</M> and <M>{"c_v = 0.5"}</M>. They differ in the entropy weight: 0.01 in the first, 0 in the second (read in December 2026).</Prose>
<Program file="a2c.py" />
<Output file="a2c.py: output">{`A2C, 8 environments, 5 steps per piece, the same seed with two step sizes

step size 0.003
  steps  return  entropy  critic loss
  12000    65.5    0.433        74.63
  24000   261.4    0.357       227.84
  36000   500.0    0.201         0.00
  48000   500.0    0.157         0.00
  60000   500.0    0.209         0.00

step size 0.01
  steps  return  entropy  critic loss
  12000     9.2    0.000         0.38
  24000     9.4    0.000         0.24
  36000     9.2    0.000         0.46
  48000     9.2    0.000         0.05
  60000     9.7    0.000         0.25`}</Output>
<Prose>The program trains twice with the same random seed, and only the step size differs. With the small step the robot learns. With the large one it is stuck at the first line shown: the entropy is 0, so it always pushes to the same side, and the pole falls after 9 steps. At the end the critic’s error is tiny in both runs: a robot that always succeeds and one that always fails at once are equally easy to predict. So a small loss is not a good sign. Two runs prove nothing about step sizes, but this failure comes back in section 9.</Prose>
<Prose>For an action that is an amount, only the last layer changes: <code>SoftmaxPolicy</code> becomes <code>GaussianPolicy</code>, in the same file. Its <code>log_prob</code> takes the place of the other one, and <code>update</code> stays as it is. We test its scores but do not train it on a task here.</Prose>
<Prose>We now have four ways to weigh a score. What does each change bring when a network learns a real task?</Prose>

<H2>{"9. Our CartPole, measured"}</H2>
<Prose>In CartPole, a cart must keep a pole upright by pushing left or right. Every step pays 1, the episode ends when the pole falls, and it is cut after 500 steps. We use our own CartPole, written from Gymnasium’s documented equations. Random pushes last 22 steps on average; a simple rule written by hand reaches 500 every time. So this is an easy task, good for finding faults and too small for a ranking of methods.</Prose>
<Prose>Four ways to weigh the score compete, each with 60,000 steps and the same small networks:</Prose>
<ol>
<li><strong>REINFORCE</strong>: the reward to go alone.</li>
<li><strong>Minus average</strong>: the reward to go minus a running average of earlier returns, one number for all states.</li>
<li><strong>Minus V</strong>: the reward to go minus a learned <M>{"V(S_t)"}</M>. When an episode is cut at 500 steps, <M>{"V"}</M> also stands in for the missing rest.</li>
<li><strong>A2C</strong>: 8 environments, pieces of 5 steps.</li>
</ol>
<Prose>The time limit needs a word. The first two methods have no <M>{"V"}</M>, so for them a cut counts as an end: nothing is added after step 500. That breaks the rule of section 8, and it makes the last steps before the limit look worse than they are. The other two keep <M>{"V"}</M> of the last observation.</Prose>
<Prose>In all four, every update is also held back: if the gradient of a network is longer than 0.5, it is shortened to 0.5, each network on its own.</Prose>
<Prose>The first three use 8 whole episodes for one update. All leave out the outer <M>{"\\gamma^t"}</M> and report the plain total, with <M>{"\\gamma = 0.99"}</M>. The 8 episodes and the shape of a piece come from a small trial. The step size of each method was then the best of four, from 0.001 to 0.03, on three tuning runs. (The largest one, 0.03, was added for all four methods after three of them had picked 0.01, the largest until then.) After that came 12 fresh runs for each method. At ten points of every run we stop learning for a moment and play 20 separate episodes, always taking the likeliest action.</Prose>
<RunsFigure />
<Table caption="12 runs for each method. Score: average of the ten checks, at most 500" headings={['Method', 'Step size', 'Score (95% interval)', 'Last check', 'Failed', 'Episodes cut']} rows={[['REINFORCE', '0.003', '360 (286 to 403)', '460', '0 of 12', '3.5%'], ['minus average', '0.01', '401 (380 to 431)', '500', '1 of 12', '21.5%'], ['minus V', '0.01', '363 (300 to 417)', '489', '0 of 12', '10.6%'], ['A2C', '0.01', '292 (167 to 400)', '413', '4 of 12', '2.5%']]} />
<Prose>The score and the last check are interquartile means: the average of the middle half of the runs. A run has failed if its last check is below 200. The interval shows how far the score could move with other runs. The last column is the share of all training episodes that reached the limit and were cut.</Prose>
<Table caption="Differences between scores, with 95% intervals" headings={['Comparison', 'Difference', 'Interval', 'What differs']} rows={[['minus average, against REINFORCE', '+41', '−9 to 121', 'the zero point of the return, and the step size'], ['minus V, against minus average', '−38', '−108 to 19', 'a base for each state, and a value added at a cut'], ['A2C, against minus V', '−72', '−209 to 58', 'the whole package: targets, batches, number of updates']]} />
<Prose>Every interval contains 0. So none of the three differences is settled, and that does not mean that the methods are equal: 12 runs are too few to tell. The bars in section 7 were about the spread of one estimate, with exact values. Less spread there did not become a clear gain here.</Prose>
<Prose>The last column of the second table matters too. In every row at least two things differ, so even a clear difference would not tell us its reason. In the third row there are many: A2C made 1,500 updates per run, the others between 35 and 56 on average.</Prose>
<Prose>The most telling numbers in the first table are in the column “Failed”. Four A2C runs failed, and three of them in the same way: their entropy fell to nearly 0, the policy pushed to one side only, and the return stayed near 10 to the end. Two of these three had reached 500 before. Such a policy hardly tries anything else, so it hardly learns anything new. The limit on the gradient did not prevent this. We used no entropy bonus, and we did not repeat the runs with one or with a smaller step.</Prose>
<CodeBlock language="text" filename="repeat a run or the table">{`python compare.py run a2c 0.01 1000 12 my_runs
python compare.py table my_runs`}</CodeBlock>

<H2>{"10. Deeper: an entropy bonus"}</H2>
<Prose>A run can stop trying. Look at the exact slope in section 2 once more: <M>{"\\pi(k)\\,(r(k) - J)"}</M>. The chance <M>{"\\pi(k)"}</M> stands in front. An action that has become rare is hardly ever drawn, and even its average push is tiny. If a few lucky draws and a large step make a mediocre action nearly certain, the policy is locked in, and the better action has no way back.</Prose>
<Prose>The <strong>entropy</strong> <M>{"H(\\pi) = -\\sum_a \\pi(a) \\log \\pi(a)"}</M> measures how undecided the policy is: 0 when one action is certain, largest when all are equally likely (see <a href={topic('entropy-cross-entropy-kl-divergence')}>Entropy, Cross-Entropy & KL Divergence</a>). The <strong>entropy bonus</strong> adds <M>{"c_{\\text{ent}}"}</M> times its slope to every update, a steady push back towards the middle.</Prose>
<Prose>When does a bonus rescue a run? Two hundred robots learn the three sweeping patterns of section 2, each from 2,000 single draws. Every corner of the triangle is one pattern with certainty. Begin with step size 1 and no bonus, then add the bonus. Then do the same with step size 0.1.</Prose>
<BonusLab />
<Table caption="1,000 runs for each cell: share that ended on a wrong pattern, and average final reward (best possible: 6)" headings={['Step size', 'No bonus', 'Weight 0.1', 'Weight 0.3', 'Weight 1']} rows={[['0.1', '0%; 5.997', '0%; 5.996', '0%; 5.994', '0%; 5.907'], ['0.3', '3.8%; 5.847', '1.8%; 5.927', '0%; 5.998', '0%; 5.924'], ['1', '21.7%; 5.123', '15.4%; 5.384', '0.4%; 5.983', '0.9%; 5.938']]} />
<Prose>With step size 1, a bonus of weight 0.3 or 1 rescues nearly all of the lost runs; weight 0.1 rescues about a third. The shares move from one set of runs to the next, and 21.7% is a low one: four other sets of 1,000 runs lost between 24.8% and 25.8% without a bonus. With step size 0.1 no run is lost, and the bonus only costs reward: it pulls the policy away from the best action for good. For one decision, the exact climb ends at chances in proportion to <M>{"e^{r(a)/c_{\\text{ent}}}"}</M>. That is an average reward of 5.896 for weight 1 and 5.218 for weight 2. A smaller step is another cure.</Prose>
<Program file="entropy_runs.py" />
<Output file="entropy_runs.py: output">{`1,000 runs of 2,000 updates: share that ended on a wrong pattern, mean reward
step size      c_ent 0            c_ent 0.1          c_ent 0.3          c_ent 1
      0.1     0.0%    5.997      0.0%    5.996      0.0%    5.994      0.0%    5.907
      0.3     3.8%    5.847      1.8%    5.927      0.0%    5.998      0.0%    5.924
        1    21.7%    5.123     15.4%    5.384      0.4%    5.983      0.9%    5.938

where the exact climb ends: chances in proportion to exp(reward / c_ent)
  c_ent 0.3  chances [0. 0. 1.]   mean reward 6.000
  c_ent 1    chances [0.007 0.018 0.976]   mean reward 5.896
  c_ent 2    chances [0.067 0.111 0.821]   mean reward 5.218`}</Output>
<Prose>Published results point both ways. The A3C authors report better exploration on Atari games with a weight of 0.01. Andrychowicz and colleagues tested several such terms with PPO on five simulated robots and found clear help on only one of them. They offer two guesses: PPO’s own loss already limits how far a step can go, and a careful starting policy already explores enough.</Prose>
<Prose>Do not confuse two kinds of randomness. In the corridors, the best policy <em>is</em> random, and the climb finds 2/3 without any bonus. The bonus adds randomness whether the task needs it or not; there it would pull <M>{"p"}</M> towards 0.5. It also acts only at the states that are visited. It is not part of the reward, and the critic does not know of it. Putting entropy into the return itself is a different method, <a href={topic('sac-soft-actor-critic-maximum-entropy-rl')}>SAC</a>.</Prose>

<H2>{"11. Choose, and find the fault"}</H2>
<Table caption="Which method fits?" headings={['Situation', 'A sensible start', 'Why']} rows={[['A few actions, samples are expensive', 'a value method such as DQN', 'it may learn from old data many times'], ['The action is an amount, or the best rule is random', 'a policy gradient method', 'it draws the action and learns the chances'], ['Episodes are short, little code wanted', 'REINFORCE with a baseline', 'nothing to trust but real returns'], ['Episodes are long or never end', 'A2C, or PPO', 'a critic allows short pieces'], ['Runs break down after a large step', 'PPO or TRPO', 'TRPO limits how far one update moves the policy; PPO takes away the reward for moving far, which usually keeps it near']]} />
<Table caption="Symptoms, and what to check first" headings={['Symptom', 'Check']} rows={[['The policy gets worse from the first update', 'print the chance of one action before and after an update with a positive weight: it must go up'], ['The entropy falls to 0 early, the return stays low', 'a smaller step, a baseline, a small entropy bonus'], ['The critic’s error does not fall', 'compare V with real returns on a few episodes; look at the ends and cuts'], ['Good runs and hopeless runs with the same settings', 'this is common: report all runs, not the best one']]} />
<Prose>In practice you will often use a library. In Stable-Baselines3, A2C on CartPole takes three lines. We read its code and documentation in December 2026 but did not run it, because it is not installed here:</Prose>
<CodeBlock language="python" filename="sb3_route.py (not run here)">{`from stable_baselines3 import A2C
from stable_baselines3.common.env_util import make_vec_env

env = make_vec_env("CartPole-v1", n_envs=8)      # N, the copies side by side
model = A2C("MlpPolicy", env, n_steps=5,         # n, the length of a piece
            gamma=0.99, vf_coef=0.5, ent_coef=0.0, learning_rate=7e-4)
model.learn(total_timesteps=60_000)              # N x n steps for each update`}</CodeBlock>
<Prose>At a time limit this library adds <M>{"\\gamma V"}</M> of the last observation to the reward and then treats the step as an end. That gives the same target as our rule, and our tests check it.</Prose>
<Prose>The same estimator trains language models: an answer is an episode, each piece of text is an action, and a reward comes at the end. <a href={rlhf}>RLHF</a> starts from there. <a href={topic('grpo-rloo-kto-advanced-preference-methods')}>GRPO, RLOO & KTO</a> takes other answers to the same question as the baseline, in place of a critic.</Prose>
<Prose>Two weak points remain. The advantage is estimated in the simplest way, and nothing limits how far one update moves the policy. (A limit on the length of the gradient, as in section 9, is not a limit on how much the policy changes.) <a href={baselines}>Baselines, Advantage Estimation & GAE</a> works on the first. <a href={topic('trpo-trust-region-policy-optimization')}>TRPO</a> and <a href={ppo}>PPO</a> work on the second.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three snacks — warm-up"}</H3>
<Prose>A vending robot offers one of three snacks, with a softmax over three logits. The chances are 0.2, 0.2 and 0.6, and the customers’ ratings are 5, 0 and 3. Compute the exact slope for each logit. The third snack is the commonest and has a good rating. Why does its logit hardly move?</Prose>
<details><summary>Hint</summary><Prose>First compute the average rating. A logit moves with the chance of its action times something you can now read off.</Prose></details>
<details><summary>Solution</summary><Prose>The average is 1 + 0 + 1.8 = 2.8. The slopes are 0.2 · 2.2 = 0.44, 0.2 · (−2.8) = −0.56 and 0.6 · 0.2 = 0.12. The third snack is only 0.2 better than the average, and that average consists mostly of the snack itself. The slopes add up to 0, because raising all logits by the same amount changes nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two adjustable numbers — core"}</H3>
<Prose>A policy sees the observations X and Y. It chooses action 1 with chance 0.6 at X and 0.25 at Y; each chance comes from its own number through <M>{"1/(1+e^{-\\theta})"}</M>. One episode: X, action 1, reward 2; Y, action 0, reward 0; X, action 1, reward 4; end. The discount is 0.5. Give the REINFORCE update of both numbers for step size 1, with the <M>{"\\gamma^t"}</M> of the theorem and without it.</Prose>
<details><summary>Hint</summary><Prose>Three returns from the back, then three scores. X appears twice, so its number collects two pushes.</Prose></details>
<details><summary>Solution</summary><Prose>Returns: 4, then 0 + 2 = 2, then 2 + 1 = 3. Scores: 0.4 at X, both times, and −0.25 at Y. With the weights 1, 0.5 and 0.25: X gets 3 · 0.4 + 0.25 · 4 · 0.4 = 1.6, and Y gets 0.5 · 2 · (−0.25) = −0.25. Without them: X gets 1.2 + 1.6 = 2.8, and Y −0.5. The late step at X counts four times as much when the weights are left out.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The forgetful searcher — core"}</H3>
<Prose>A key lies in one of two identical drawers, nine times out of ten in the upper one. A searcher opens a drawer, closes it if it is empty, and at once forgets which one it was. Each opening costs 1. What is the best chance of choosing the upper drawer, and what does it cost on average? How much would a searcher with a memory save?</Prose>
<details><summary>Hint</summary><Prose>If the key is in a drawer that is chosen with chance <M>{"x"}</M>, how many openings does it take on average? Then weigh the two cases and set the slope to 0.</Prose></details>
<details><summary>Solution</summary><Prose>With chance <M>{"x"}</M> for the upper drawer the cost is <M>{"0.9/x + 0.1/(1-x)"}</M>. Its slope is 0 when <M>{"0.9/x^2 = 0.1/(1-x)^2"}</M>, so <M>{"3(1-x) = x"}</M> and <M>{"x = 0.75"}</M>. The cost is 1.2 + 0.4 = 1.6 openings. With a memory: upper drawer first, then the other, 0.9 · 1 + 0.1 · 2 = 1.1. A coin would need 2. Choosing the upper drawer with chance 0.9, as often as the key is there, costs 1 + 1 = 2 as well. Copying the chances of the world is not the best rule.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Learning that goes nowhere — core"}</H3>
<Prose>This update runs without an error message, but the policy does not learn. <code>policy(obs)</code> returns a distribution, <code>critic(obs)</code> has the shape (40, 1), and <code>target</code> has the shape (40,). Find three faults. For each, give a test that would have found it.</Prose>
<CodeBlock language="python" filename="faulty_update.py">{`def losses(policy, critic, obs, action, target):
    dist = policy(obs)
    action = dist.sample()
    advantage = target - critic(obs)
    policy_loss = -(dist.log_prob(action).mean() * advantage.detach().mean())
    critic_loss = (advantage ** 2).mean()
    return policy_loss, critic_loss`}</CodeBlock>
<details><summary>Hint</summary><Prose>Which action earned the target? What shape does the difference have? And is the mean of a product the product of the means?</Prose></details>
<details><summary>Solution</summary><Prose>First, the action is drawn again. The score then belongs to an action that nobody played, and the weight to another one. Test: call the function twice with the same data; the results must be equal. Second, (40,) minus (40, 1) gives a table of 40 by 40, every target against every value. Test: <code>assert advantage.shape == target.shape</code>; the repair is <code>critic(obs)[:, 0]</code>. Third, each score needs its own weight. The product of the two means pushes all played actions in the same direction. Test: two states, weight +1 in the first and −1 in the second; the first action must become more likely, the second less.</Prose>
<CodeBlock language="python" filename="repaired_update.py">{`def losses(policy, critic, obs, action, target):
    dist = policy(obs)
    advantage = target - critic(obs)[:, 0]
    policy_loss = -(dist.log_prob(action) * advantage.detach()).mean()
    critic_loss = (advantage ** 2).mean()
    return policy_loss, critic_loss`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The motor’s own units — core"}</H3>
<Prose>A Gaussian policy with mean 0 and spread 1 draws <M>{"a = 0.5"}</M>. The motor wants volts, so the program sends <M>{"m = 5 + 2a = 6"}</M>. It stores only <M>{"m"}</M>, and later computes the score with the policy’s mean 0 and spread 1 at 6. Compute both scores as they are and as they should be. Give two repairs, one of which stores nothing but <M>{"m"}</M>, and show that they agree.</Prose>
<details><summary>Hint</summary><Prose>If <M>{"a"}</M> has a bell curve, what curve does <M>{"5 + 2a"}</M> have? Write its mean and its spread with <M>{"\\mu"}</M> and <M>{"\\sigma"}</M> before you differentiate.</Prose></details>
<details><summary>Solution</summary><Prose>Right: 0.5 for the mean and 0.25 − 1 = −0.75 for the logarithm of the spread. As programmed: 6 and 36 − 1 = 35. The mean would be pushed twelve times too hard, and the spread in the wrong direction. Repair one: turn the volts back into <M>{"a = (m-5)/2"}</M>, or store <M>{"a"}</M>. Repair two: use the density of <M>{"m"}</M>, a bell curve with mean <M>{"5 + 2\\mu"}</M> and spread <M>{"2\\sigma"}</M>. Then <M>{"(m - 5 - 2\\mu)/(2\\sigma)"}</M> is the same number as <M>{"(a-\\mu)/\\sigma"}</M>. The two log densities differ only by the constant <M>{"\\log 2"}</M>, which has no slope. So the scores are equal.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Which tool, and how hard — stretch"}</H3>
<Prose>A robot chooses one of two tools and, for the chosen tool, a force. Each tool has its own mean force, and both share one spread. Write the log probability of the pair, the scores for all five adjustable numbers (two logits, two means, one log spread), and check them by finite differences. What is the score for the mean of the tool that was not chosen?</Prose>
<details><summary>Hint</summary><Prose>First the tool is drawn, then the force given the tool. Chances of steps multiply.</Prose></details>
<details><summary>Solution</summary><Prose>The log probabilities add up. The mean of the other tool played no part in the draw, so its score is 0.</Prose>
<CodeBlock language="python" filename="tool_and_force.py">{`import numpy as np

def log_prob(theta, tool, force):
    logits, means, log_sigma = theta[:2], theta[2:4], theta[4]
    log_choice = logits[tool] - np.log(np.exp(logits).sum())
    z = (force - means[tool]) / np.exp(log_sigma)
    return log_choice - log_sigma - 0.5 * z**2 - 0.5 * np.log(2 * np.pi)

def score(theta, tool, force):
    logits, means, sigma = theta[:2], theta[2:4], np.exp(theta[4])
    chosen = np.eye(2)[tool]
    z = (force - means[tool]) / sigma
    return np.concatenate([chosen - np.exp(logits) / np.exp(logits).sum(),
                           chosen * z / sigma, [z**2 - 1]])

rng = np.random.default_rng(0)
for _ in range(200):
    theta, tool, force = rng.normal(size=5), rng.integers(2), rng.normal()
    h = 1e-5 * np.eye(5)
    slopes = [(log_prob(theta + e, tool, force) - log_prob(theta - e, tool, force)) / 2e-5 for e in h]
    assert np.allclose(score(theta, tool, force), slopes, atol=1e-4)
print("equal in 200 random cases")`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Three claims — core"}</H3>
<Prose>Judge each claim, with a reason or a small example. (a) “This game has dice in it. So the best policy must be random, and I need a policy network.” (b) “I doubled all rewards. With plain gradient steps nothing changes, because the best policy is the same.” (c) “My robot pays 1 for each move until it is done. I add 10 to every reward so that all numbers are positive. That makes the estimates noisier, but the best policy cannot change.”</Prose>
<details><summary>Hint</summary><Prose>(a) Who is random, the world or the player? (b) Look at the size of one step. (c) Add up the rewards of a short and of a long episode.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Wrong. Dice belong to the world. If the player sees the full position and plays against the dice alone, a policy without randomness is among the best. (b) Half true. The best policy is the same, but every step is twice as long, as if the step size had been doubled, and that can decide between a good run and one that breaks down. With an entropy bonus, the bonus also weighs half as much. (c) Wrong. It holds for a single decision, or when every episode has the same length. Here each move would now pay +9, and the longest episodes would be the best ones: the robot learns never to finish.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Sutton and Barto, <a href="http://incompleteideas.net/book/the-book-2nd.html">Reinforcement Learning: An Introduction</a>, second edition, 2020 printing, chapter 13. Section 13.1: reasons to learn a policy, with Example 13.1, a short corridor whose best rule is random. 13.2: the theorem and its proof, without a discount. 13.3: REINFORCE; its box has the <M>{"\\gamma^t"}</M>. 13.4: baselines. 13.5: actor and critic, one step at a time. 13.7: Gaussian policies.</li>
<li><a href="https://spinningup.openai.com/en/latest/spinningup/rl_intro3.html">OpenAI Spinning Up, Part 3: Intro to Policy Optimization</a>. The same derivation for episodes of fixed length, with short PyTorch programs.</li>
<li><a href="https://arxiv.org/abs/2401.13662">Lehmann (2024), The Definitive Guide to Policy Gradients in Deep Reinforcement Learning</a>. Goes from the theorem to current algorithms, with a proof for continuous actions.</li>
<li><a href="https://arxiv.org/abs/1906.07073">Nota and Thomas, Is the Policy Gradient a Gradient?</a> Read the corrected version 3 after section 6.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Williams (1992), Simple Statistical Gradient-Following Algorithms for Connectionist Reinforcement Learning, Machine Learning 8: REINFORCE, for single decisions and for episodes.</li>
<li>Sutton, McAllester, Singh and Mansour (1999), <a href="https://proceedings.neurips.cc/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html">Policy Gradient Methods for Reinforcement Learning with Function Approximation</a>: the theorem, with visits that count <M>{"\\gamma^t"}</M>, and the reasons for learning a policy.</li>
<li><a href="https://arxiv.org/abs/1906.07073">Nota and Thomas (AAMAS 2020)</a>, version 3 of October 2026: the update without <M>{"\\gamma^t"}</M>, the library survey, the example that ends at the worst policy.</li>
<li><a href="https://arxiv.org/abs/1908.00261">Agarwal, Kakade, Lee and Mahajan</a>, version 5, theorem 5.1: when exact softmax climbing reaches the best values.</li>
<li><a href="https://arxiv.org/abs/1602.01783">Mnih and colleagues (2016)</a>: A3C, its n-step targets, the entropy term and its weight.</li>
<li><a href="https://openai.com/index/openai-baselines-acktr-a2c/">OpenAI, ACKTR & A2C (2017)</a>, and the <a href="https://github.com/openai/baselines/blob/master/baselines/a2c/a2c.py">a2c.py</a> of OpenAI Baselines: the version that waits, and its settings.</li>
<li><a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/a2c/a2c.py">Stable-Baselines3, a2c.py</a> and <a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/common/on_policy_algorithm.py">on_policy_algorithm.py</a>: settings, loss and the rule at a time limit. Read on 24 December 2026.</li>
<li><a href="https://arxiv.org/abs/2006.05990">Andrychowicz and colleagues (2020)</a>, section 3.8: tests of entropy and similar terms on five simulated robots.</li>
<li><a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/">Gymnasium, Cart Pole</a>: equations, limits and rewards.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_policy_gradients.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say when a policy should be learned directly; derive the score-function gradient for one decision and check it; write the scores of a softmax and of a Gaussian policy; trace REINFORCE with reward to go through an episode; state the policy gradient theorem and what common code leaves out; say what a critic brings and what error comes with it; and build A2C with correct targets at an end, at a cut, and where the piece runs out.</Prose>
<Prose>And the robot from the beginning? Without a memory, it should not always go the same way: if it goes east in two of three corridor moves, at random, it gets home in 3.6 moves on average, and no other rule of this kind does better.</Prose>
<Prose>In one line: make each action more likely in proportion to how much better things went than expected.</Prose>
<Prose>Lessons that build on this one: <a href={baselines}>Baselines, Advantage Estimation & GAE</a>, <a href={topic('trpo-trust-region-policy-optimization')}>TRPO</a> and <a href={ppo}>PPO</a>. For actions that are amounts without any randomness, see <a href={topic('ddpg-td3-continuous-action-spaces')}>DDPG & TD3</a>.</Prose>
</section>
</div> };
