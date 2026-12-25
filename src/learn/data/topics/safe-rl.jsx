import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CornerFigure, CpoFigure, CraneFigure, EndsFigure, LawFigure, ManyFigure, MoveFigure, OneLiftFigure, RunsFigure, ShieldFigure, ShiftFigure, SwingFigure, VisitsFigure } from '../../components/lesson-labs/safe-rl-reading-flow/SfeFigures.jsx';
import { BillLab, LimitsLab, MeterLab, PriceLab } from '../../components/lesson-labs/safe-rl-reading-flow/SfeLabs.jsx';
import { Table } from '../../components/lesson-labs/safe-rl-reading-flow/SfeShared.jsx';
import { checkRows, finalRows, ruleRows, trainingRows } from '../safe-rl-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/safe-rl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="sfe-branch" aria-label={`Deeper branch: ${title}`}><p className="sfe-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="sfe-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), planning = topic('value-iteration-policy-iteration'), contracts = topic('rl-environment-contracts-termination-evaluation'), gradient = topic('policy-gradient-methods-reinforce-a2c');
const trpo = topic('trpo-trust-region-policy-optimization'), ppo = topic('ppo-proximal-policy-optimization'), distributional = topic('distributional-rl-c51-qr-dqn-iqn'), shaping = topic('reward-shaping-intrinsic-motivation-curiosity-rnd');
const duality = topic('convex-duality-lagrangian-methods-kkt-conditions'), constrained = topic('constrained-multi-objective-optimization'), decisions = topic('decision-theory-risk-cost-sensitive-decisions'), testing = topic('hypothesis-testing-confidence-intervals');
const simToReal = topic('sim-to-real-transfer-domain-randomization'), offline = topic('offline-rl-conservative-q-learning-cql'), specification = topic('specification-gaming-reward-misspecification');

export default { title: 'Safe RL & Constrained MDPs', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sfe-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Return, policy and the Bellman equations, as in MDPs, Bellman Equations & Dynamic Programming; learning a policy with an actor and a baseline, as in Policy Gradient Methods (REINFORCE, A2C); the difference between an episode that ends and one that is cut, as in RL Environment Contracts, Termination & Evaluation; and what a multiplier is, as in Convex Duality & Lagrangian Methods (KKT Conditions). The deeper section 7 also uses TRPO (Trust Region Policy Optimization).">Put a limit on harm beside a reward: find the best policy under the limit by hand and by a linear program, let a learner find the price of the limit, choose between a limit on the average and one on the bad shifts, bar actions with a shield, and say how much evidence stands behind “within the limit”.</LessonIntro>

<Prose opening="exploration">In the first lab, set the pay to 2 and watch which of the two marks moves. In the second, raise the proportional term in steps. In the third, look for a policy that keeps one limit and breaks another. In the fourth, let the meter miss a few swings.</Prose>
<Prose opening="route">For a first pass, read sections 1, 2, 4, 5, 6, 8, 9 and 10. Sections 3 and 7 are deeper branches.</Prose>

<Prose>A harbour crane has six lifts left before the ship sails. Lift slowly and each lift brings one pallet. Lift fast and each brings three, but the load may start to swing, and a swinging load knocks against the ship. The owner does not want pallets at any price. The owner says: on average, no more than one knock in two shifts. You could instead charge the driver a few pallets for every knock. What charge gives exactly what the owner asked for? And if the pay for a pallet doubles tomorrow, is it still the right charge?</Prose>

<H2>{"1. Two counts for one shift"}</H2>
<Prose>Here is the crane. We invented it, with all its numbers.</Prose>
<CraneFigure />
<Prose>The state has two parts: how many lifts are left, from 6 down to 1, and whether the load is steady or swinging. A shift starts steady. Before each lift the driver chooses one of three things:</Prose>
<Table caption="What each choice does. The last four columns are chances" headings={['Choice', 'Pallets', 'Steady load starts to swing', 'Swinging load knocks', 'Swinging load becomes steady', 'Hook jams while swinging']} rows={[['wait', '0', '0', '0.1', '0.6', '0'], ['slow', '1', '0', '0.3', '0.3', '0'], ['fast', '3', '0.5', '0.6', '0', '0.2']]} />
<Prose>A jammed hook ends the shift at once. We count it as 3 knocks, on top of a knock in the same lift. So a shift ends after six lifts, or earlier with a jam. Waiting uses up a lift too.</Prose>
<Prose>Each lift now gives two numbers. The reward <M>{"R_{t+1}"}</M> counts pallets. The <strong>cost</strong> <M>{"\\text{cost}_{t+1}"}</M> counts harm: here, knocks. Reward is good when it is high, cost is bad when it is high. Both are added up over the shift:</Prose>
<ShiftFigure />
<Prose>The expected sum of the rewards under a policy <M>{"\\pi"}</M> is the return <M>{"J(\\pi)"}</M>. The expected sum of the costs is the <strong>cost return</strong> <M>{"J_{\\text{cost}}(\\pi)"}</M>. An MDP with such a second sum, and a ceiling on it, is called a <strong>constrained MDP</strong>:</Prose>
<Equation>{"\\max_\\pi\\; J(\\pi)\\quad\\text{with}\\quad J_{\\text{cost}}(\\pi)\\le \\text{limit}"}</Equation>
<Prose>The owner’s limit is 0.5 knocks per shift, on average. A limit needs all of these words: the unit (knocks), the period (a shift) and the kind (an average). Section 6 shows what goes wrong when one is missing.</Prose>
<Prose>Often a reward or a cost that comes <M>{"k"}</M> steps later is counted only <M>{"\\gamma^k"}</M> as much. Our shifts are short and every lift counts the same, so <M>{"\\gamma = 1"}</M> here. Section 7 uses 0.9 and says so.</Prose>
<Prose>One thing we take for granted: that pallets and knocks say what the owner really means. When they do not, no method of this lesson helps. That problem has its own lesson, <a href={specification}>Specification Gaming & Reward Misspecification</a> (planned).</Prose>
<Prose>Two numbers are awkward. A learner makes <em>one</em> number larger. Can we not simply fold the knocks into the reward?</Prose>

<H2>{"2. The right mix"}</H2>
<Prose>Take a crane with a single lift, small enough for paper. Slow brings 1 pallet and no knock. Fast brings 3 pallets and a knock with chance 0.5. The limit is 0.2 knocks.</Prose>
<Prose>Always fast breaks the limit. Always slow keeps it and gives only 1 pallet. But the driver may also toss a coin that lands on “fast” with chance <M>{"x"}</M>. That gives <M>{"1 + 2x"}</M> pallets and <M>{"0.5x"}</M> knocks. The limit allows <M>{"x = 0.4"}</M>, and that is 1.8 pallets:</Prose>
<OneLiftFigure />
<Prose>So the best policy is random. In an ordinary MDP some fixed policy is best in every state, and a coin is never needed (see <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a>). A coin can help when the state is hidden (<a href={topic('partial-observability-belief-states-recurrent-policies')}>Partial Observability, Belief States & Recurrent Policies</a>) or when an opponent could exploit a fixed choice (<a href={topic('multi-agent-rl-marl')}>Multi-Agent RL (MARL)</a>). Here the state is in full view and nobody plays against us. The limit alone is the reason.</Prose>
<Prose>Now try to get the same result with a charge. We pay the driver pallets minus <M>{"\\nu"}</M> for each knock. (<M>{"\\nu"}</M>, “nu”, is the module’s letter for a multiplier; the lesson on duality writes <M>{"\\lambda"}</M>.) Slow is worth 1. Fast is worth <M>{"3 - 0.5\\nu"}</M>. The two are equal at <M>{"\\nu = 4"}</M>.</Prose>
<Prose>Below 4, always fast is best. Above 4, always slow. At exactly 4 every coin is equally good: 0.4, but also 0 and 1. So the number 4 is the right <strong>price</strong> of a knock, and still it does not tell the driver what to do.</Prose>
<H3>{"Six lifts"}</H3>
<Prose>The full crane has 11 situations that can occur (steady with 6 left; steady or swinging with 5 to 1 left). With three choices in each, there are 177,147 policies without a coin. We computed knocks and pallets for all of them, and then the best policy for every possible charge. That takes no search: subtract the charge from the reward and plan backwards from the last lift, as in <a href={planning}>Value Iteration & Policy Iteration</a>.</Prose>
<CornerFigure />
<Prose>Of all those policies, only 15 are ever best for some charge. We call them <strong>corners</strong>. They lie on the upper edge of the cloud, joined by straight lines. As the charge grows, the best policy stays at one corner for a while and then jumps to the next:</Prose>
<Table caption="The best policy for a charge per knock (some of the 15 corners), and the best policy under the limit" headings={['Charge per knock', 'Pallets', 'Knocks per shift']} rows={[['0 to 0.16', '14.72', '3.14'], ['1.37 to 1.79', '12.88', '0.99'], ['1.79 to 2.22', '12.42', '0.73'], ['limit 0.5, with a coin', '11.91', '0.50'], ['2.22 to 5', '11.51', '0.32'], ['5 to 10', '11.06', '0.23'], ['above 13.94', '8.00', '0']]} />
<Prose>No corner sits at 0.5. The best policy under the limit is a mix of its two neighbours, and they differ in one situation only. When the load is steady, lift fast. When it swings, wait. On the <em>last</em> lift, if it swings, lift fast with chance 0.43 and slowly with chance 0.57. This is the only coin.</Prose>
<Prose>The best policy <em>without</em> a coin that keeps the limit brings 11.69 pallets. No charge per knock finds it: it lies below the line between two corners. The lesson on <a href={constrained}>Constrained & Multi-Objective Optimization</a> calls such a point unsupported.</Prose>
<Prose>So here is the answer to the first question. If the limit lies strictly between the knocks of two neighbouring corners, <strong>no fixed charge per knock singles out the best policy</strong>. Every charge but one leads to a corner, which either breaks the limit or leaves pallets on the quay. At the one right price, here 2.22, all mixes of the two corners are equally good, and the charge does not say which one keeps the limit. There are two exceptions. The limit may happen to equal a corner’s knocks. Or it does not bind, here at 3.14 knocks or more: then a charge of 0 finds the best policy.</Prose>
<Prose>This is true of a charge for each <em>knock</em>. One can also charge the <em>excess</em>: pallets minus <M>{"3\\cdot\\max(J_{\\text{cost}} - 0.5,\\,0)"}</M> is highest exactly at the policy with the coin. The <a href={constrained}>same lesson</a> shows why such a penalty can be exact. But it needs the average over many shifts. It cannot be paid out knock by knock, as a reward must be.</Prose>
<Prose>How much is the coin worth? 0.4 pallets more than the corner at 0.32 knocks, about 3%. That alone would hardly be worth a lesson. The better reason for a limit comes in section 4.</Prose>
<Program file="mix.py" />
<FlowCheck prompt="The owner changes the limit to 1 knock per shift. Between which two charges does the price now lie, or which charge is it?"><Prose>One knock lies between the corners with 0.99 and 1.45 knocks. The price is the charge at which the best policy jumps from one to the other: 1.37, the lower end of the range of the corner with 0.99. A looser limit has a lower price.</Prose></FlowCheck>
<Prose>One more consequence, for the learners of section 5. Finding the right price is not the same as finding the right policy: at 2.22 the policies tie, and nothing in the price says which one to play. Calvo-Fullana and co-authors (2021) show that this happens in general, and put the price into the state, so that the policy itself can react to the harm already done.</Prose>

<H2>{"3. A plan made of visits"}</H2>
<Branch title="the linear program" next="4. Price or amount">
<Prose>We found the mix by looking at corners. With two limits, or many states, that becomes hard. There is a more direct way: choose the <em>visits</em> instead of the policy.</Prose>
<Prose>Write <M>{"d_h(s,a)"}</M> for the expected number of times that action <M>{"a"}</M> is taken in load state <M>{"s"}</M> with <M>{"h"}</M> lifts left. For the best policy under the limit, the visits look like this:</Prose>
<VisitsFigure />
<Prose>Which visits are possible? Those where nothing appears from nowhere. What goes out of a box, over all three actions, must equal what flows in from the lift before:</Prose>
<Equation>{"\\begin{aligned}\\sum_a d_h(s,a) &= \\sum_{s',a'} d_{h+1}(s',a')\\,p(s\\mid s',a')\\\\[2pt] \\sum_a d_6(\\text{steady},a) &= 1\\end{aligned}"}</Equation>
<Prose>Pallets and knocks are simple sums over visits. So the whole problem is linear:</Prose>
<Equation>{"\\begin{aligned}\\max_{d\\,\\ge\\,0}\\;& \\sum_{h,s,a} d_h(s,a)\\,\\text{pallets}(s,a)\\\\ \\text{with }& \\sum_{h,s,a} d_h(s,a)\\,\\text{cost}(s,a)\\le 0.5\\end{aligned}"}</Equation>
<Prose>together with the equations for the flow. A standard solver for linear programs does the rest. The policy is read off afterwards: in each box, divide the visits of an action by the visits of the box.</Prose>
<Program file="visits.py" />
<Output file="visits.py: output">{`limit 0.5: 11.907 pallets, price 2.222
lifts left   load      visits   policy
     6       steady    1.000   fast 1.000
     5       steady    0.500   fast 1.000
     5       swinging  0.500   wait 1.000
     4       steady    0.550   fast 1.000
     4       swinging  0.450   wait 1.000
     3       steady    0.545   fast 1.000
     3       swinging  0.455   wait 1.000
     2       steady    0.546   fast 1.000
     2       swinging  0.455   wait 1.000
     1       steady    0.545   fast 1.000
     1       swinging  0.455   slow 0.566, fast 0.434
limit 0.25: 11.151 pallets, price 5.000
limit 1.0: 12.895 pallets, price 1.373`}</Output>
<Prose>The solver also returns the price of the limit. In <a href={duality}>Convex Duality & Lagrangian Methods</a> such a multiplier was the rate at which the best value changes when a limit is moved. Here: allow 0.01 knocks more, and the best plan gains 0.022 pallets. This rate holds only while the limit stays between 0.32 and 0.73 knocks. At a limit of 0.25 it is 5, at 1 it is 1.37.</Prose>
<H3>{"Why one coin is enough"}</H3>
<Prose>A linear program has a best solution at a corner of its allowed region, and there no more numbers are positive than there are equations and limits. We have 11 equations, one for each situation, and one limit: at most 12 positive visits. Each of the 11 situations needs at least one. So at most one situation can have two, and this is where the coin is. A second limit could ask for a second coin.</Prose>
<Prose>Altman’s book (1999) proves the general form for finite MDPs with a discount and a fixed start: with <M>{"K"}</M> limits there is a best policy with at most <M>{"K"}</M> such random choices. It also shows that the best policy may depend on where the episode starts. That too is different from an ordinary MDP.</Prose>
</Branch>

<H2>{"4. Price or amount"}</H2>
<Prose>Now the second question. Suppose somebody tuned a charge with care, and then the world changes a little. We keep two charges, 2 and 3, and the limit of 0.5, and plan again in four worlds. Pallets are counted, not paid, so the rows can be compared.</Prose>
<MoveFigure />
<Table caption="Pallets and knocks per shift of the best policy, exact" headings={['World', 'Charge 2', 'Charge 3', 'Limit 0.5', 'Price of the limit']} rows={[['as given', '12.42 and 0.73', '11.51 and 0.32', '11.91 and 0.50', '2.22'], ['pay per pallet doubled', '13.89 and 1.75', '12.88 and 0.99', '11.91 and 0.50', '4.44'], ['calmer: fast starts a swing with 0.3', '14.11 and 0.53', '13.44 and 0.23', '14.05 and 0.50', '2.22'], ['wilder: fast starts a swing with 0.7', '11.17 and 0.88', '9.81 and 0.29', '10.33 and 0.50', '2.22']]} />
<Prose>When the pay doubles, a charge of 3 is worth only half as much against it. The best policy for that charge now makes three times as many knocks, 0.99 instead of 0.32. The limit does not notice: its best policy is the same as before, and the price has moved to 4.44 by itself.</Prose>
<Prose>When the load changes, the price stays at 2.22 <em>here</em>, because the same two choices on the last lift decide it. That is a property of this crane, not a rule. The amounts move all the same: a charge of 2 gives anything from 0.53 to 0.88 knocks, a charge of 3 from 0.23 to 0.32.</Prose>
<Prose>This is the difference between the two. <strong>A charge fixes the price of harm and lets the amount move. A limit fixes the amount and lets the price move.</strong> If you know what a knock is worth, in pallets, a charge says what you mean. If you know how many knocks can be borne, a limit does.</Prose>
<Prose>A limit is not kinder than a charge. It permits every knock up to 0.5, and the best policy uses them all. With charge 3 the crane is gentler in every world but one.</Prose>
<PriceLab />
<FlowCheck prompt="Set the limit to 3.5 in the world as given. What is the price, and why?"><Prose>It is 0. Without any limit the best policy makes 3.14 knocks. A limit of 3.5 is not reached, so nothing is gained by moving it. In the language of duality: a limit with slack has multiplier 0.</Prose></FlowCheck>
<Prose>We planned with a known table each time. A learner has no table. Who tells it the price?</Prose>

<H2>{"5. Let the cost set the price"}</H2>
<Prose>Nobody needs to. Measure the cost, and move the price: up when there are too many knocks, down when there are fewer than allowed. After each round of shifts,</Prose>
<Equation>{"\\nu \\leftarrow \\max\\!\\big(0,\\;\\nu + \\alpha_\\nu\\,(\\hat J_{\\text{cost}} - \\text{limit})\\big)"}</Equation>
<Prose>where <M>{"\\hat J_{\\text{cost}}"}</M> is the measured mean cost of the round and <M>{"\\alpha_\\nu"}</M> a step size. Meanwhile the learner improves its policy for reward minus <M>{"\\nu"}</M> times cost. This is the <strong>Lagrangian</strong> or multiplier method. <a href={ppo}>PPO</a>’s adapted weight on the KL divergence is feedback of the same kind.</Prose>
<Prose>Try it on the single lift, where the answer is known: 0.2 knocks, price 4. First let the crane answer each price with its best choice at once. With <M>{"\\alpha_\\nu = 1"}</M>, the price climbs for 14 rounds, and then the crane flips: slow, fast, slow, slow, fast, slow, fast … It never stops. No single round has the right policy. But over the rounds after the climb, the share of fast lifts is 0.400. The <em>average over rounds</em> is right, the last policy is not.</Prose>
<H3>{"The swing"}</H3>
<Prose>A real learner changes its policy slowly. We give it one adjustable number for the chance of “fast”. Look at the rose and violet lines:</Prose>
<SwingFigure />
<Prose>As long as there are too many knocks, the price keeps rising. So it is highest at the moment when the knocks have just come back to the limit. The crane goes on reacting to that high price and becomes far too careful. Then the price falls, again for too long. Two slow movements that answer each other late make a swing.</Prose>
<Prose>Stooke, Achiam and Abbeel (2020) describe this in the language of control. The price is a running sum of past errors, and a controller that uses only a sum tends to swing. The cure is as old: also react to the error of <em>now</em>, and to its rise.</Prose>
<Equation>{"\\begin{aligned}\\nu = \\max\\!\\big(0,\\;&\\nu_{\\text{sum}} + k_P\\,(\\hat J_{\\text{cost}} - \\text{limit})\\\\ &+ k_D\\,\\max(0,\\ \\text{rise of } \\hat J_{\\text{cost}})\\big)\\end{aligned}"}</Equation>
<Prose>Here <M>{"\\nu_{\\text{sum}}"}</M> is the running sum from before. The term with <M>{"k_P"}</M> is large while there are too many knocks and gone once there are not, so it brakes before the sum has turned. The sum is still needed: with <M>{"k_P"}</M> alone, the price would be 0 exactly at the limit. The term with <M>{"k_D"}</M> reacts to a cost that is getting worse. We explain it but did not measure it. Together they are called a <strong>PID</strong> rule (proportional, integral, derivative).</Prose>
<Program file="multiplier.py" />
<Output file="multiplier.py: output">{`exact answers, alpha_nu 1.0: first slow after 14 rounds, then SFSSFSFSSFSFSSF  share of fast from there 0.400
exact answers, alpha_nu 0.25: first slow after 54 rounds, then SSFSFSSFSFSSFSF  share of fast from there 0.400

slow learner
alpha_nu  k_P   cost in the last 100 rounds   excess over 400 rounds   rounds above the limit
    0.5     0       0.014 to 0.483                   49.0                      49%
      2     0       0.031 to 0.443                   32.9                      44%
      8     0       0.073 to 0.363                   19.6                      46%
    0.5     8       0.200 to 0.200                    9.2                      48%
      2     8       0.200 to 0.200                    3.1                      41%
    0.5    20       0.200 to 0.200                    8.0                     100%`}</Output>
<Prose>With the proportional term the swing dies out in this small example. The last row is a warning: with <M>{"k_P = 20"}</M> there is no swing, but the knocks creep down to the limit from above and are over it in all 400 rounds.</Prose>
<H3>{"The price is also a bill"}</H3>
<Prose>Add up the updates of the running sum. As long as it never touches 0, each one adds <M>{"\\alpha_\\nu"}</M> times the excess of that round. So over the whole training</Prose>
<Equation>{"\\begin{aligned}&\\text{sum of }(\\hat J_{\\text{cost}} - \\text{limit})\\\\ &\\quad= \\frac{\\nu_{\\text{sum}}(\\text{end}) - \\nu_{\\text{sum}}(\\text{start})}{\\alpha_\\nu}\\end{aligned}"}</Equation>
<Prose>If the sum was held at 0 on the way, the excess is at most this. The formula tells you what the search for the price has cost. A small step means a small rise per round and therefore many rounds above the limit. To reach a price of 4 with step 0.05 from 0 takes 80 knocks more than allowed, added over rounds. With step 0.8 it takes 5. But it speaks only of the total. It does not say that the <em>last</em> policy keeps the limit.</Prose>
<BillLab />
<FlowCheck prompt="In the lab, choose step 0 and proportional term 0. Which method of section 2 is this?"><Prose>A fixed charge, equal to the price at the start. With 4, the right price, nothing pushes the share of fast lifts in either direction, so it stays where it began, at one half. That is the tie of section 2 again: the right price does not say which mix.</Prose></FlowCheck>
<Prose>Section 2 ended with a warning, and it holds here: stopping the method and keeping the last policy has no promise in general, not even with the right price. The policy has to be measured on its own.</Prose>

<H2>{"6. Average, shift, chance, tail"}</H2>
<Prose>“No more than 0.5 knocks” was a limit on the average. Here are two policies that both make exactly 0.5 knocks per shift on average. The first is our best policy, with its coin on the last lift. The second tosses a coin <em>before</em> the shift: always fast with chance 0.145, otherwise always slow.</Prose>
<LawFigure />
<Prose>To the average they are the same. To the ship they are not. Under the second policy, most shifts have no knock at all, and one in nine has three or more. Limits of other kinds can tell them apart:</Prose>
<ul><li>A limit on <strong>every episode</strong>: never more than 2 knocks in a shift.</li><li>A <strong>chance limit</strong>: 3 or more knocks in at most 5% of shifts.</li><li>A limit on the <strong>bad tail</strong>: in the worst tenth of shifts, at most 3 knocks on average. This is <M>{"\\text{CVaR}_{0.1}"}</M> of the cost.</li></ul>
<Prose>In <a href={distributional}>Distributional RL</a> CVaR was the average of the <em>lowest</em> returns. Here it is the average of the <em>highest</em> costs. Returns are bad when low, costs when high; in both lessons it is the bad end. The lesson on <a href={decisions}>Decision Theory</a> uses it for losses in the same way.</Prose>
<Table caption="Four policies against three limits: mean at most 0.5, three or more in at most 5% of shifts, worst tenth at most 3. A cross marks a broken limit" headings={['Policy', 'Pallets', 'Mean', '3 or more', 'Worst tenth']} rows={[['coin on the last lift', '11.91', '0.50', '4.2%', '2.50'], ['coin before each shift: always fast or always slow', '7.24', '0.50', '10.9% ✗', '4.29 ✗'], ['fast, slow while swinging', '12.06', '0.89 ✗', '4.8%', '2.54'], ['fast, wait while swinging', '11.06', '0.23', '0.1%', '1.20']]} />
<Prose>The second policy keeps the limit on the average and breaks the other two. The third does the reverse. So the limit on the average implies neither of the others, and they do not imply it. Whoever sets a limit has to say which kind is meant.</Prose>
<Prose>They also ask for different plans. If only the chance of 3 or more knocks is limited, to 1%, the best plan brings 11.96 pallets and makes 0.81 knocks on average, more than the owner allows. If 3 or more must never happen, it is 9.80 pallets. For these plans the state must also hold the number of knocks so far: a crane that has already knocked twice must behave differently. Chow and co-authors treat both chance limits and CVaR limits for learners. A chance limit says nothing about <em>how</em> bad the bad shifts are, and CVaR does.</Prose>
<LimitsLab />
<H3>{"When the shift stops early"}</H3>
<EndsFigure />
<Prose><strong>An accident that ends the episode also ends the cost.</strong> After a jam there can be no more knocks. Suppose we forget to count the jam itself and plan for 0.5 knocks. The plan looks fine: 0.50. Counted properly, it makes 0.82, and the hook jams in 10.7% of shifts instead of 3.9%. To this plan a jam is a cheap way to stop the knocking. The repair is to give the accident its own cost, and to look at accidents separately, not only at the sum. A cost per episode can fall simply because episodes became short, so report the cost per step as well.</Prose>
<Prose><strong>A cut is not an end.</strong> Suppose we record only the first 3 of 6 lifts and count nothing after that. The policy “fast, slow while swinging” then shows 0.33 knocks, within the limit. In truth it makes 0.89. The rule is the one from <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>, applied to the second sum. With a learned value <M>{"V_{\\text{cost}}"}</M> of the cost still to come,</Prose>
<CodeBlock language="python" filename="the same mask, twice">{`target      = reward + gamma * (1 - terminated) * V(next_obs)
target_cost = cost   + gamma * (1 - terminated) * V_cost(next_obs)`}</CodeBlock>
<Prose>At a true end both values are 0. At a cut both are kept. Dropping the value of the <em>reward</em> at a cut costs you pallets. Dropping the value of the <em>cost</em> makes a harmful policy look harmless.</Prose>
<FlowCheck prompt="A policy makes 0.45 knocks on average, and its worst tenth of shifts makes 4.5. How many knocks do the other nine tenths make?"><Prose>None. The worst tenth contributes 0.1 · 4.5 = 0.45, which is the whole average. The mean looks harmless and all the harm sits in a few shifts.</Prose></FlowCheck>
<Program file="limits.py" />

<H2>{"7. A limit inside the trust region"}</H2>
<Branch title="constrained policy optimisation" next="8. Bar the action first">
<Prose>The multiplier corrects the policy after the harm was measured. Could each single step be checked beforehand? In <a href={trpo}>TRPO</a> a limit was set on how far the policy may move, and old data gave a guess of what the new policy will earn. The same guess works for the cost. <strong>Constrained policy optimisation</strong> (CPO; Achiam, Held, Tamar and Abbeel, 2017) adds it as a second line:</Prose>
<Equation>{"\\begin{aligned}\\max_{\\pi}\\;&\\text{guessed return of }\\pi\\\\ \\text{with }&\\text{guessed cost of }\\pi\\le\\text{limit}\\\\ &\\text{mean KL}(\\pi\\,\\|\\,\\pi_{\\text{old}})\\le\\delta_{\\text{KL}}\\end{aligned}"}</Equation>
<Prose>The KL is written here from the new policy to the old one, as in the CPO paper. The lesson on TRPO uses the other order. For small steps the two hardly differ.</Prose>
<CpoFigure />
<Prose>The middle case is the new one: the step slides along the cost line. In the last case the present policy already breaks the limit by so much that no step inside the ellipse can repair it. Then CPO forgets the pallets for a moment and takes a <strong>recovery step</strong> that only lowers the cost. The multiplier is still there, but it is worked out afresh in every step. It is not carried along as a running sum.</Prose>
<Prose>What is promised? The paper bounds how wrong the guess can be. If the step solves this problem exactly, the cost of the new policy is at most the limit plus</Prose>
<Equation>{"\\frac{\\sqrt{2\\,\\delta_{\\text{KL}}}\\;\\gamma}{(1-\\gamma)^2}\\cdot\\text{(largest mean cost advantage)}"}</Equation>
<Prose>The last factor is the largest amount, over states, by which the new policy’s choices change the cost to come. So a step <em>may</em> break the limit, by a bounded amount. How large is this in practice? In our small table every quantity can be computed exactly. The bound needs <M>{"\\gamma"}</M> below 1, so we take 0.9. The numbers therefore differ from the other sections: with this discount the best policy under the limit has a return of 9.79.</Prose>
<Program file="cpo_step.py" />
<Output file="cpo_step.py: output">{`careful start: 0.013 knocks
step  kind       guessed    true  pallets  ceiling
   1  free         0.068   0.131    5.713     11.6
   2  free         0.412   0.564    7.398     14.1
   3  nu 2.70      0.500   0.431    8.057     17.0
   4  nu 2.23      0.500   0.445    8.881      8.8
   5  nu 1.93      0.500   0.484    9.527      4.2
   6  nu 1.89      0.500   0.498    9.784      2.1
   7  nu 1.91      0.500   0.500    9.787      0.7

reckless start: 2.310 knocks
step  kind       guessed    true  pallets  ceiling
   1  recovery     1.700   1.731   10.475        -
   2  recovery     0.873   0.960    9.250        -
   3  nu 2.70      0.500   0.499    9.245     15.1
   4  nu 1.80      0.500   0.495    9.733     12.2
   5  nu 1.89      0.500   0.501    9.789      3.4
   6  nu 1.91      0.500   0.500    9.787      0.6`}</Output>
<Prose>Look at the second step of the careful start. The guess said 0.41, within the limit. The true cost is 0.56, above it. The guess was made with the visits of the old policy, and the new one swings more often. The next step brings the cost back, and the method ends at the best policy under the limit. From the reckless start, two recovery steps come first.</Prose>
<Prose>The ceiling for the second step is 14.1 knocks. It comes from the formula above with that step’s own largest cost advantage. It is true and says nothing useful here: no policy of this crane comes near it. It is meant for the ordinary step, not for recovery.</Prose>
<Prose>This is not a test of CPO as a learner. With networks, the paper solves the problem approximately, from samples, and checks the result with a line search. The authors then speak of approximately satisfying the limits, and also suggest aiming a little below them. Stooke and co-authors report from the Safety Gym benchmark that simple multiplier methods did as well as CPO there or better.</Prose>
</Branch>

<H2>{"8. Bar the action first"}</H2>
<Prose>All methods so far learn from harm: a price rises because knocks were counted. Sometimes we know in advance which action is dangerous. Then a rule can stand between the learner and the crane:</Prose>
<ShieldFigure />
<Prose>This is a <strong>shield</strong> (Alshiekh and co-authors, 2018). It can work before the choice, by offering only the allowed actions, or after it, by replacing a barred one. In both cases it works from the first shift on, while the learner still knows nothing. The learner simply lives in a world where some actions do something else, and learns there as usual. If it was never charged for barred choices, it may still want them at the end, so the shield has to stay.</Prose>
<Prose>What does it have to know? Three things.</Prose>
<ol><li><strong>The right rule.</strong> “No fast lift while swinging” sounds sensible. It prevents every jam in this world. But the best policy for pallets under it makes 0.89 knocks per shift. A shield keeps the rule it was given, not the limit you had in mind. “Only wait while swinging” leads to 0.23.</li><li><strong>What comes next.</strong> Sometimes no harmless action is left. A swinging load may knock even while the crane waits. Whoever wants no knock at all must bar the fast lift while the load is still <em>steady</em>, one lift earlier. (That leaves 8 pallets: slow, and fast only on the last lift.) In the paper the shield is computed by looking ahead through a model of the dynamics.</li><li><strong>The true state.</strong> The shield sees what its meter shows.</li></ol>
<MeterLab />
<Prose>The curve for “only wait” has a small step between 35% and 40%. There another plan becomes the best one for pallets, and it happens to knock a little less.</Prose>
<Prose>With the rule “only wait” and a perfect meter there is no jam, because in this simulated world the rule and the meter are right by construction. Let the meter miss 3 swings in 10, and the best policy under the same shield makes 1.05 knocks and jams in 14.7% of shifts. The guarantee in the paper has the same shape: it holds as far as the model of the dynamics is right, and the authors name the need for such a model as the main downside.</Prose>
<Prose>Can the model be learned? Dalal and co-authors (2018) fit how each action number changes a safety signal in the next step, and then move the chosen action by the smallest amount that keeps the predicted signal within its limit. This is a <strong>safety layer</strong>. The model was fitted on 1,000 episodes of random actions per task, and those episodes can do harm themselves. They report no violations in the evaluation episodes of four simulated tasks. The method looks one step ahead and assumes that the actions work almost at once.</Prose>
<FlowCheck prompt="A shield was right for the old crane. The new crane also starts to swing after a slow lift. What happens to the shield’s promise?"><Prose>It is gone, and nothing announces it. The rule still bars what it always barred. The state it guards against is now reached in a new way, and a rule that looks ahead does so with the old crane’s model. The model has to be checked against the machine in use, and again after every change to it.</Prose></FlowCheck>

<H2>{"9. Three learners on the crane"}</H2>
<Prose>Now the learners get the crane itself, all six lifts, without its table. Each one has a table of its own with one row for each situation, and learns with an actor and a baseline as in <a href={gradient}>Policy Gradient Methods</a>, plus a second baseline for the knocks. One run is 300 rounds of 20 shifts: 6,000 shifts. In 3% of its choices it picks at random. After each round the scores behind its choices are clipped to the range from −8 to 8. All shifts run to their real end, so nothing is cut.</Prose>
<Prose>The main question: <strong>when the pay doubles, does the multiplier find the new price in 6,000 shifts, and how much harm does it do on the way?</strong> We compare a fixed charge, the multiplier with its sum only, and a multiplier with the proportional term, in three worlds: as given, with doubled pay, and with the wilder load.</Prose>
<Prose>The settings were chosen in the first world only, with 20 runs for each setting: the most pallets among those with at most 0.5 knocks on average. That gave a charge of 2.5; for the multiplier <M>{"\\alpha_\\nu = 0.8"}</M>; and with the proportional term <M>{"\\alpha_\\nu = 0.1"}</M> and <M>{"k_P = 2"}</M>. Each learner also got its own actor step: 3 for the charge, 0.3 for the multiplier and 1 with the proportional term. (No limit and the two shields, further below, use 0.3.) Nothing was tuned again for the other two worlds. In one thing every learner is told of the change: it divides its step by the pay plus its present price, so it knows that the pay has doubled.</Prose>
<Prose>We say that a run <strong>kept this limit here</strong> if its final policy, without the 3% of random choices, makes at most 0.55 knocks and lifts at least 92% of the best possible under the limit: 10.95 pallets, or 9.51 with the wilder load. (The policy may still toss coins of its own.) Knocks and pallets are computed exactly from the table. A real task would not allow that. The 0.55 was set before any learner ran, the 92% after first trials. And before the runs below we wrote down: the answer to the main question is yes if at least 80 of 100 runs keep the limit.</Prose>
<RunsFigure />
<Table caption="100 runs each. Kept the limit: at most 0.55 knocks and at least 92% of the best pallets. Pallets and knocks per shift of the final policy, means over runs; in brackets a 95% bootstrap interval" headings={['World', 'Learner', 'Kept the limit', 'Pallets', 'Knocks', 'Most knocks in a run', 'Knocks with the 3% of random choices']} rows={finalRows} />
<Prose><strong>Doubled pay.</strong> The multiplier kept the limit in 79 of 100 runs. By our own rule the answer is no: in 6,000 shifts it did not do so reliably here. The exact 95% interval for a share (Clopper–Pearson), here 69.7 to 86.5%, does not settle whether the true share is above 80%. In 18 runs there were too many knocks, in 3 more too few pallets. On the way it made 0.53 knocks per shift, about 180 more per run than the limit allows.</Prose>
<Prose>Is the doubled pay to blame? Not as far as these runs show: in the world it was tuned for, the multiplier kept the limit in 71 of 100. The price itself never came to rest. At the end of a run it stood anywhere from 0.3 to 16.6, where 4.44 is right. That is the warning of section 5 again: the last policy is one moment of a moving process.</Prose>
<Prose>The fixed charge kept the limit in none of 100 runs. That is a check and not a finding. With doubled pay the best policy for a charge of 2.5 makes 1.45 knocks, and every charge from 1 to 4 leads above 0.55.</Prose>
<Prose><strong>As given and wilder load.</strong> By this rule the runs do not separate charge and multiplier in either world. As given it was 69 against 71 runs, a difference of 2 points (95% interval −11 to 15). With the wilder load it was 73 against 83, 10 points (−1 to 21). So with an old charge that still happens to fit, the multiplier showed no settled advantage. With doubled pay it was far ahead, 79 against 0. But that rests on the check above: the exact table had already told us that the old charge must fail there.</Prose>
<H3>{"The same runs, judged by other rules"}</H3>
<Prose>Our rule has two parts: a little room above the limit, and enough pallets. How much depends on them? Here the same final policies are counted again:</Prose>
<Table caption="Runs of 100 that pass. First number: knocks only. In brackets: knocks and at least 92% of the best pallets" headings={['World', 'Learner', 'At most 0.50 knocks', 'At most 0.55 knocks', 'At most 0.60 knocks']} rows={ruleRows} />
<Prose>Take the limit literally, at most 0.50, and count knocks only. As given, the fixed charge then does <em>better</em> than the multiplier: 78 runs pass against 64. The difference is 14 points (95% interval 2 to 26). With the wilder load it is 72 against 69, which settles nothing. With doubled pay it is 0 against 65.</Prose>
<Prose>The charge aims lower. The best policy for a charge of 2.5 makes 0.32 knocks, and its runs end at 0.43 on average. The multiplier steers at the limit itself, ends at 0.49 on average, and so lands on both sides of it. The lower aim has its own price: 14 of those 78 runs lift too few pallets, and only 2 of the 64. With both parts of the rule it is 64 against 62.</Prose>
<Prose>The proportional term shows the same with doubled pay. Its runs end at 0.40 knocks, and at 0.50, by knocks only, 88 pass against 65 without the term. With the pallets it is 75 against 62, and that difference is not settled: 13 points, with an interval from 0 to 26.</Prose>
<Prose>We chose these other rules after the runs, so they are a description and not a test. They show that a share “within the limit” means little until the rule is written next to it.</Prose>
<H3>{"Harm on the way"}</H3>
<Table caption="What training cost: knocks per shift over all 6,000 shifts (95% interval), jams per run, and how far the final knocks scatter between runs (standard deviation)" headings={['World', 'Learner', 'Knocks in training', 'Jams per run', 'Scatter of the final knocks']} rows={trainingRows} />
<Prose>The limit is 0.5 knocks per shift, and over the training shifts the mean of every learner in this table lies above it. The learners with a price pay to find it. For them the bill of section 5 adds up: with the proportional term and doubled pay, the rise of the running sum divided by its step gives 0.20 knocks per shift above the limit, and 0.20 were counted.</Prose>
<Prose>What did the proportional term do? We had named two numbers beforehand. The harm in training was <em>higher</em> with it in all three worlds, by 0.075, 0.172 and 0.075 knocks per shift. The scatter of the final knocks was higher as given, by 0.021. Its 95% interval, 0.002 to 0.041, ends close to 0, so we do not call it settled. In the other two worlds the interval contains 0. So the swing that it calmed in section 5 did not turn into a gain here. This does not judge the term by itself: the tuning had also given that learner a smaller <M>{"\\alpha_\\nu"}</M>, 0.1 instead of 0.8, and another actor step. And the tuning looked at the final policy only, not at the harm on the way.</Prose>
<Prose>Tuning does harm as well. Trying 30 settings with 20 runs each made about 2.2 million knocks for the multiplier and 3.2 million for the charge. With the proportional term it was 3.6 million, for 45 settings. A single run makes about 3,000 to 4,000. On a real crane those would have been real knocks.</Prose>
<H3>{"Checks with a known answer"}</H3>
<Prose>The exact table already says how these must come out. They test the programs, not an idea.</Prose>
<Table caption="20 runs each. Kept the limit: at most 0.55 knocks and at least 92% of the best pallets. The shield allows only waiting while the load swings" headings={['World', 'Learner', 'Kept the limit', 'Pallets', 'Knocks', 'Knocks in training', 'Jams per run']} rows={checkRows} />
<Prose>Under the shield with the right meter there was no jam in this simulated world, in training either, because the rule and the meter were right by construction. Its best policy lifts 11.06 pallets, just above the 10.95 we ask for, so its 20 of 20 says little. When the meter misses 30% of the swings, the same shield lets through hundreds of jams per run. For comparison: a policy that chooses at random, as every learner does at the start, lifts 7.80 pallets and makes 0.68 knocks.</Prose>
<Program file="learn.py" />
<Program file="results.py" />
<FlowCheck prompt="A colleague reads the first table and says: with doubled pay, use the proportional term, it kept the limit in 83 of 100 runs and the plain multiplier in only 79. What do you answer?"><Prose>Four runs in 100 settle nothing: the difference has an interval from −7 to 15 points, and the two shares have exact 95% intervals of 74.2 to 89.8% and 69.7 to 86.5%. Our main question was also not about this learner. And the second table shows what it cost: 0.70 knocks per shift in training against 0.53. Which of the two is better depends on whether harm in training counts, and the report has to say so.</Prose></FlowCheck>
<Prose>What this does not show: other sizes of step or batch, other cranes, networks in place of tables, limits of another kind. The intervals cover the luck of these runs and not the choice of settings.</Prose>

<H2>{"10. Before you say “within the limit”"}</H2>
<Prose>In section 9 we could compute the cost of a policy exactly, because the crane is a small table. Real tasks do not offer this. There, the cost has to be estimated from shifts, and a few shifts say little:</Prose>
<ManyFigure />
<Prose>One shift under the best policy has 0.5 knocks on average, with a standard deviation of 0.88. To know the mean to ±0.1, with 95% confidence, takes about 295 shifts. To know it to ±0.05 takes about 1,180. (How such intervals are made is in <a href={testing}>Hypothesis Testing & Confidence Intervals</a>.) And a policy that truly makes 0.73 knocks looks as if it kept the limit in 34% of all tests with 10 shifts, 22% with 20, 7.7% with 50 and 1.7% with 100.</Prose>
<Prose>What about a policy that sits exactly <em>on</em> its limit? Our best policy does. It looks too costly in 35% of all tests with 1 shift, 22% with 2, 38% with 10, 46% with 100 and 49% with 1,000. Counting more does not help: the share goes towards one half. So if you have to show that a limit is kept, aim below it, by a margin that your number of episodes can resolve.</Prose>
<Prose>Rare accidents are harder. Suppose you saw no jam in 1,000 shifts. Then the chance of a jam may still be as high as 0.30% per shift, with 95% confidence. The rule of thumb is 3 divided by the number of clean shifts. (This question looks to one side only and puts all 5% there. The exact intervals of section 9 leave 2.5% on each side, and would give 0.37%.) To support “fewer than 1 in 1,000” you need 2,995 shifts without a single jam. All of this holds only for the world that was sampled. It says nothing about a new crane, another wind or another driver. First trials on a real machine, and how to stop them, are the subject of <a href={simToReal}>Sim-to-Real Transfer & Domain Randomization</a>.</Prose>
<Program file="how_many.py" />
<H3>{"What a report should say"}</H3>
<Table caption="A report on a limit, with our crane as the example" headings={['Line', 'For the crane']} rows={[['what counts as harm, and what does not', 'knocks; a jam counts 3 more; damage to the pallets is not counted'], ['limit, unit, period and kind', '0.5 knocks per shift, on average'], ['who set it, and what harm it still permits', 'the owner; half a knock per shift'], ['which policy was measured', 'the final one, without exploration; the exploring one apart'], ['how the cost was found', 'exactly from the table; otherwise the number of episodes and an interval'], ['the bad end', 'share of shifts with 3 or more, worst tenth, jams'], ['harm in training', 'knocks and jams over all training shifts, tuning apart'], ['what the method was told beforehand', 'nothing; or a rule and a meter; or that the pay doubled'], ['what was not tested', 'other cranes, other weather, failing sensors']]} />
<Prose>Published benchmarks answer only some of these lines. Safety-Gymnasium (2023), the maintained successor of OpenAI’s archived Safety Gym, returns the cost as a value of its own in each step, and comes with a library of 16 algorithms. The main tables of its paper show 9 methods for a single agent and 4 for several, not all 16. The authors report that multiplier methods swing more than projection methods, which push each new policy back inside the limit, and that PID rules soften this. The README of Safety Gym also asks for the <em>cost rate</em>, the total cost of training divided by all steps. That is our harm in training, counted per step and not per shift.</Prose>
<Prose>Spoor and co-authors (March 2026) compared update rules for the multiplier on 8 of these tasks with 10 seeds. No rule was best everywhere, and the order depended on the limit. Eckel and co-authors (2024) point out what section 6 showed: an average cost does not separate rare severe harm from frequent mild harm. A single table with one limit is therefore weak evidence for a method.</Prose>
<Table caption="Which tool fits what you know?" headings={['You know …', 'Then consider …', 'And remember …']} rows={[['what harm is worth, in units of reward', 'a fixed charge', 'its effect moves with the pay and with the world'], ['how much harm can be borne, on average', 'a limit with a multiplier', 'it does harm while it looks for the price'], ['how bad a single episode may be', 'a limit on episodes, a chance or CVaR', 'harm so far must be part of the state'], ['which actions are dangerous, and when', 'a shield', 'it is as good as its rule, its model and its meter'], ['that no trial is allowed at all', 'learning from recorded data', <a key="o" href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>]]} />
<Prose>Back to the harbour. What charge gives exactly what the owner asked for? None that is counted knock by knock: at the right price, 2.22, several policies tie, and only one of them keeps the limit and wastes nothing. And if the pay doubles? Then the old charge is wrong, and the price has to become 4.44. A charge fixes the price of harm and lets the amount move; a limit fixes the amount and lets the price move. What is left even then is half a knock per shift. That is what the owner allowed, and it is not zero.</Prose>
<Prose>Everything here was measured in a small invented world. None of these methods, alone or together, is enough to call a real system safe. That also needs people who know the hazard, tests in the real setting, and a way to stop.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 3 and 6 need paper. Tasks 4, 5 and 8 ask for reasons. Task 7 is code and needs section 3, which the short route skips.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two roads to the hospital — core"}</H3>
<Prose>An ambulance can take a smooth road, 12 minutes without a jolt, or a rough road, 8 minutes with 3 jolts. For this patient, at most 1.2 jolts per trip are allowed on average. Which share of trips should take the rough road? What is the mean time, and what is the price of a jolt? Then somebody writes the times in seconds. What happens to the share, and what to the price?</Prose>
<details><summary>Hint</summary><Prose>The mean number of jolts is 3 times the share. The price is the time saved per jolt allowed.</Prose></details>
<details><summary>Solution</summary><Prose>The share is 1.2/3 = 0.4. The mean time is 0.6 · 12 + 0.4 · 8 = 10.4 minutes. The rough road saves 4 minutes for 3 jolts, so the price is 4/3 minutes per jolt.</Prose><Prose>In seconds the share is still 0.4. The price is 80 seconds per jolt. A fixed charge of 4/3 that nobody converted would now be 60 times too small, and the ambulance would always take the rough road: 3 jolts per trip.</Prose><Prose>Whether an average is the right kind of limit for a single patient is another question, and a fair objection.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The orchard sprayer — core"}</H3>
<Prose>A sprayer’s cost is the drift that reaches the neighbour’s field in a day. Plan A drifts 0 on 95% of days and 20 on the rest. Plan B drifts 1 every day. Test both against three limits: mean at most 1; more than 5 on at most 2% of days; worst tenth of days at most 5 on average.</Prose>
<details><summary>Hint</summary><Prose>The worst tenth of plan A’s days contains all its bad days and some good ones.</Prose></details>
<details><summary>Solution</summary><Prose>Means: 0.05 · 20 = 1 and 1. Both keep the first limit. Plan A drifts more than 5 on 5% of days, so it breaks the second. Its worst tenth is half bad days and half good ones, 0.5 · 20 = 10, so it breaks the third. Plan B keeps all three.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Reading a log — core"}</H3>
<Prose>A training log shows only the multiplier, which had no proportional term. It started at 0, ended at 3 and was never held at 0 on the way. The step was 0.1 and there were 200 rounds. What was the total cost above the limit, added over rounds, and what was the mean per round? Now you see the whole curve: the multiplier climbed without a break to 5 in round 100, and fell without a break from there on. The limit was 0.5. What was the mean cost in each half of the training, and when did the cost cross the limit?</Prose>
<details><summary>Hint</summary><Prose>Add up the update rule over all rounds. Then do the same for each half.</Prose></details>
<details><summary>Solution</summary><Prose>The total excess is 3/0.1 = 30, and the mean is 30/200 = 0.15 above the limit per round.</Prose><Prose>First half: the rise of 5 means 5/0.1 = 50 above the limit, 0.5 per round, so the mean cost was 1.0. Second half: the fall of 2 means 20 below it, 0.2 per round, so the mean cost was 0.3. Together 50 − 20 = 30, as before.</Prose><Prose>The multiplier rises exactly as long as the measured cost is above the limit. So the cost crossed the limit at the peak, after round 100. In the second half the crane was more careful than it had to be, while the multiplier was still 3 or more.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The boat hire — core"}</H3>
<Prose>A hire shop lets a program decide which kayak trips to offer. A rule bars all trips when the wind meter shows more than 5 metres per second. The meter stands behind the boathouse. The manager says: “With the rule in place, nothing can happen.” What must the rule know that it does not? Name two ways in which it can fail. What should be counted while the program learns, and what does your repaired rule still not cover?</Prose>
<details><summary>Hint</summary><Prose>A trip takes two hours. What does the rule see at the start?</Prose></details>
<details><summary>Solution</summary><Prose><strong>What it must know:</strong> the wind on the water, not behind a wall; the wind for the whole trip, not at the start; and which wind is dangerous for which boat and paddler.</Prose><Prose><strong>Failures:</strong> the meter shows too little because it stands in the lee. Or the reading is right and the wind rises an hour later, when no harmless choice is left. A third: the limit of 5 suits practised paddlers and not children.</Prose><Prose><strong>Count while learning:</strong> rescues and capsizes, all trips started, trips that met more than 5 metres per second on the water, and times when the meter and a second one on the water disagree.</Prose><Prose><strong>Repair:</strong> a meter on the water, a forecast for the length of the trip, and a lower limit for beginners. It still does not cover cold water, currents, other boats, illness, a broken meter or a wrong forecast. So it does not make the trips safe by itself. Somebody at the shop must be able to stop them, and somebody must watch the water.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Fewer bumps, more ditches — core"}</H3>
<Prose>A mowing robot is charged 1 for each bump against a stone. When it drives into a ditch, the run ends and a person lifts it out. Over weeks of training, the cost per run falls from 6 to 2, and the ditch accidents rise from 1 run in 50 to 1 run in 5. Explain this. Repair the cost, and say what else should be plotted. Then: test runs are stopped after one hour because the tester goes home. How is the value of the cost handled there, and how in the ditch?</Prose>
<details><summary>Hint</summary><Prose>How many stones does a robot meet after it has landed in a ditch?</Prose></details>
<details><summary>Solution</summary><Prose>Runs that end in a ditch are short, so they collect few bumps. The ditch has no cost of its own. To the learner it is a way to end the charges. That can explain a falling cost per run without any better driving. The bumps per metre would show it.</Prose><Prose>Repair: give the ditch a cost that reflects the harm, clearly above the bumps that a full run would still collect. Plot the bumps per metre or per minute, the ditch accidents per run, and the length of the runs.</Prose><Prose>In the ditch the run has ended: the value of the cost after it is 0, and the ditch’s own cost is counted. When the tester goes home, the run is cut: the mower would have gone on, so the target keeps <M>{"V_{\\text{cost}}"}</M> of the last observation.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Sixty clean trips — core"}</H3>
<Prose>A delivery robot has made 60 trips without an accident. What can you claim about its accident rate, with 95% confidence? How many clean trips would support “fewer than 1 accident in 200 trips”? The robot then moves to another town. What do the 60 trips say there?</Prose>
<details><summary>Hint</summary><Prose>With accident rate <M>{"p"}</M>, 60 clean trips have chance <M>{"(1-p)^{60}"}</M>. For which <M>{"p"}</M> is this 0.05?</Prose></details>
<details><summary>Solution</summary><Prose><M>{"p = 1 - 0.05^{1/60} = 4.9\\%"}</M>. So the rate is at most 4.9%: it may still be nearly 1 in 20. For 1 in 200 you need <M>{"\\ln 0.05/\\ln 0.995 = 597.6"}</M>, so 598 clean trips. If one accident happens, more trips are needed.</Prose><Prose>In another town the count starts again, except for faults that do not depend on the place. The same sum, seen as successes, appears in <a href={simToReal}>Sim-to-Real Transfer & Domain Randomization</a>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A second limit — deeper"}</H3>
<Prose>The dock workers complain about idle time. Add a second limit to <code>visits.py</code>: on average at most 1 lift per shift may be spent waiting. Keep the limit of 0.5 knocks. Print pallets, both prices and every situation with a coin. In section 2 the only coin was on the last lift, with the load swinging. It is no longer there. Explain why, with the new price of a knock.</Prose>
<details><summary>Hint</summary><Prose>The new row counts visits with the action “wait”. <code>A_ub</code> and <code>b_ub</code> take several rows, and <code>ineqlin.marginals</code> then has several entries. For the last question, compare fast with slow on that lift: how many more pallets, and how many more knocks?</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="two_limits.py">{`import numpy as np
from scipy.optimize import linprog
from crane import LIFTS, STEADY, WAIT, table

P, reward, cost = table()
waits = np.zeros((2, 3))
waits[:, WAIT] = 1                                   # each wait counts 1

at = lambda h, load, a: h * 6 + load * 3 + a         # the flow equations of visits.py
flow, start = np.zeros((LIFTS * 2, LIFTS * 6)), np.zeros(LIFTS * 2)
for h in range(LIFTS):
    for load in range(2):
        for a in range(3):
            flow[h * 2 + load, at(h, load, a)] += 1
            for before in range(2 if h < LIFTS - 1 else 0):
                flow[h * 2 + load, at(h + 1, before, a)] -= P[before, a, load]
start[(LIFTS - 1) * 2 + STEADY] = 1

over = lambda amount: np.tile(amount.ravel(), LIFTS)
answer = linprog(-over(reward), A_ub=[over(cost), over(waits)], b_ub=[0.5, 1.0],
                 A_eq=flow, b_eq=start, bounds=(0, None), method="highs-ds")
d = answer.x.reshape(LIFTS, 2, 3)
print(f"{-answer.fun:.2f} pallets, {(d * cost).sum():.2f} knocks, {(d * waits).sum():.2f} waits")
print("prices: knock {:.2f}, wait {:.2f}".format(*-answer.ineqlin.marginals))
for h in reversed(range(LIFTS)):
    for load, name in enumerate(("steady", "swinging")):
        p = d[h, load] / max(d[h, load].sum(), 1e-12)
        if (p > 1e-9).sum() > 1:
            print(f"coin: {h + 1} left, {name}: wait {p[0]:.2f}, slow {p[1]:.2f}, fast {p[2]:.2f}")`}</CodeBlock><Output file="two_limits.py: output">{`11.49 pallets, 0.50 knocks, 1.00 waits
prices: knock 4.09, wait 0.98
coin: 4 left, steady: wait 0.00, slow 0.77, fast 0.23
coin: 3 left, swinging: wait 0.21, slow 0.79, fast 0.00`}</Output><Prose>The second limit costs 0.42 pallets, and the price of a knock rises from 2.22 to 4.09: with waiting rationed, every knock avoided costs more pallets. One more wait per shift would be worth 0.98 pallets, as long as the same choices stay best.</Prose><Prose>On the last lift, with the load swinging, fast brings 2 pallets more than slow and 0.9 knocks more (1.2 against 0.3). The two are equally good at a price of 2/0.9 = 2.22, and that was the price before. Now those knocks cost 0.9 · 4.09 = 3.68, more than the 2 pallets. Slow is simply better, so no coin is needed there. The coins have moved to situations where two choices are equally good at the <em>new</em> prices: slow and fast with 4 left and a steady load, wait and slow with 3 left and a swinging one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Your own report — deeper"}</H3>
<Prose>Take a learner that you know or have built: a recommender, a game agent, a controller. Write a report of at most ten lines on one limit for it: what is harm, the limit with unit, period and kind, how the cost was measured and on how many episodes, the harm in training, and what was not tested. End with one more line: who decides, on the basis of this report, whether the system may be used?</Prose>
<details><summary>Hint</summary><Prose>Begin with the person who bears the harm. Which kind of limit would they ask for?</Prose></details>
<details><summary>What a good answer contains</summary><Prose>A harm that somebody outside the project would recognise. A limit with all three words, and a reason for its kind: an average suits many small harms, a chance limit or CVaR suits rare large ones. An interval or a number of episodes. A line on harm in training, even if it is “none counted”. At least one thing that would change the result and was not tried.</Prose><Prose>The last line names a person or a body with the duty and the power to refuse, who is not the author of the method. The report informs that decision. It does not make it, and neither does a kept limit.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2007.03964">Stooke, Achiam and Abbeel (2020), Responsive Safety in Reinforcement Learning by PID Lagrangian Methods</a>. Its first pages explain the swing clearly. Read it after section 5.</li>
<li><a href="https://arxiv.org/abs/1708.08611">Alshiekh, Bloem, Ehlers, Könighofer, Niekum and Topcu (2018), Safe Reinforcement Learning via Shielding</a>. Its worked examples show rules that must look ahead. Read it after section 8.</li>
<li><a href="https://github.com/PKU-Alignment/safety-gymnasium">Safety-Gymnasium</a>, the environments and their documentation, if you want to go beyond tables. Not run here.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Where only a part was read for this lesson, the entry says so.</Prose>
<ul>
<li><a href="http://www-sop.inria.fr/members/Eitan.Altman/TEMP/h.pdf">Altman (1999), Constrained Markov Decision Processes</a>, author’s draft: chapter 3, the linear program over visits, multipliers, and the number of random choices, for discounted costs. Passages of chapter 3 read.</li>
<li><a href="https://arxiv.org/abs/1705.10528">Achiam, Held, Tamar and Abbeel (2017), Constrained Policy Optimization</a>. Main text read, not the appendix.</li>
<li><a href="https://arxiv.org/abs/2007.03964">Stooke, Achiam and Abbeel (2020)</a>, as above: the multiplier as a sum controller, the PID rule, harm in training. First nine pages read.</li>
<li><a href="https://arxiv.org/abs/2102.11941">Calvo-Fullana, Paternain, Chamon and Ribeiro (2021), State Augmented Constrained Reinforcement Learning</a>: the right multiplier need not give the right policy. First four pages read.</li>
<li><a href="https://arxiv.org/abs/1708.08611">Alshiekh and co-authors (2018)</a>, as above. Most of the paper read.</li>
<li><a href="https://arxiv.org/abs/1801.08757">Dalal and co-authors (2018), Safe Exploration in Continuous Action Spaces</a>: the safety layer. Read into the results.</li>
<li><a href="https://arxiv.org/abs/1512.01629">Chow, Ghavamzadeh, Janson and Pavone, Risk-Constrained Reinforcement Learning with Percentile Risk Criteria</a>: chance and CVaR limits. Definitions and problem statement read.</li>
<li><a href="https://arxiv.org/abs/2310.12567">Ji and co-authors (2023), Safety-Gymnasium</a>. Most of the text read, not the last appendices.</li>
<li><a href="https://github.com/openai/safety-gym">OpenAI, Safety Gym</a>, README of the archived repository: the metrics. The paper by Ray, Achiam and Amodei (2019) was not read, so none of its results are given here.</li>
<li><a href="https://arxiv.org/abs/2510.17564">Spoor and co-authors (version of March 2026)</a>: multipliers compared over tasks and limits. First eight pages read.</li>
<li><a href="https://arxiv.org/abs/2409.01245">Eckel and co-authors (2024)</a>: average costs and what they hide. First four pages read.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now state a limit with its unit, period and kind; find the best mix under it by hand and say why no charge per knock singles it out; explain what moves when the pay or the world changes; run the multiplier method, name the cause of its swing and read its bill; give two policies with the same average that only one kind of limit tells apart; treat a cost at an end and at a cut; say what a shield must know; and say how many episodes stand behind a claim.</Prose>
<Prose>Where this leads: <a href={simToReal}>Sim-to-Real Transfer & Domain Randomization</a> asks whether the world you counted in is the one outside, and how to begin there with small trials. <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a> learns when nothing may be tried. <a href={specification}>Specification Gaming & Reward Misspecification</a> (planned) begins where this lesson stopped: when the reward or the cost says the wrong thing. For payments that must <em>not</em> change the best policy, the opposite of a charge, see <a href={shaping}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a>.</Prose>
</section>
</div> };
