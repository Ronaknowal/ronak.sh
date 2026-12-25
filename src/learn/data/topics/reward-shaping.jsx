import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { EndsFigure, PacingFigure, ReachFigure, StreamsFigure, TelevisionFigure, WanderFigure, WiringFigure } from '../../components/lesson-labs/reward-shaping-reading-flow/RshFigures.jsx';
import { HallLab, PaymentLab, PictureLab, TargetLab } from '../../components/lesson-labs/reward-shaping-reading-flow/RshLabs.jsx';
import { Table } from '../../components/lesson-labs/reward-shaping-reading-flow/RshShared.jsx';
import { televisionRows, icmRows, tableRows } from '../reward-shaping-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/reward-shaping/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="rsh-branch" aria-label={`Deeper branch: ${title}`}><p className="rsh-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="rsh-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), exploration = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), qlearning = topic('q-learning-sarsa'), contracts = topic('rl-environment-contracts-termination-evaluation');
const ppo = topic('ppo-proximal-policy-optimization'), dqn = topic('dqn-rainbow-extensions'), rlvr = topic('rlvr-reinforcement-learning-with-verifiable-rewards'), agent57 = topic('r2d2-agent57-atari-scale-rl'), specification = topic('specification-gaming-reward-misspecification');

export const sections = [['1-one-point-somewhere-in-the-house', '1. One point, somewhere in the house'], ['2-paid-for-coming-closer', '2. Paid for coming closer'], ['3-pay-for-the-change-in-a-score', '3. Pay for the change in a score'], ['4-the-same-learner-in-other-clothes', '4. The same learner in other clothes'], ['5-pay-for-what-is-new', '5. Pay for what is new'], ['6-a-network-s-error-in-place-of-a-count', '6. A network’s error in place of a count'], ['7-the-television', '7. The television'], ['8-a-target-that-moves-away', '8. A target that moves away'], ['9-two-streams-of-reward', '9. Two streams of reward'], ['10-making-the-sizes-comparable', '10. Making the sizes comparable'], ['11-reading-montezuma-s-revenge', '11. Reading Montezuma’s Revenge'], ['12-practice', '12. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Reward Shaping & Intrinsic Motivation (Curiosity, RND)', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="rsh-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Return, discount and the Bellman equations, as in MDPs, Bellman Equations & Dynamic Programming; count bonuses and the optimistic start, as in Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling); the update of Q-Learning & SARSA; and the difference between an episode that ends and one that is cut, as in RL Environment Contracts, Termination & Evaluation. For sections 6 to 10, a network trained on squared error.">Help a learner whose reward is rare, without teaching it the wrong thing: find when an extra payment changes the best behaviour, prove which payment never does, pay for novelty with counts, ICM and RND, predict what each does in front of a television, and read a famous result together with its budget.</LessonIntro>

<Prose opening="exploration">In the first lab, look for the payment at which the robot changes its mind, then switch the kind of payment. In the third, compare one picture with endless pictures for each bonus. In the fourth, begin with the bonus that never changes.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 3, 5 to 8 and 11. Sections 4, 9 and 10 are deeper branches.</Prose>

<Prose>A ring is lost somewhere in a house of six rooms. A robot gets one point when it stands on the ring, and nothing at any other time. It starts by wandering, and almost every evening ends with no point and nothing learned. So we want to help. We could pay it a little for every step that brings it closer. We could pay it for seeing something it has not seen before. Both sound harmless. Will it still fetch the ring? And what will it do if there is a television in one of the rooms?</Prose>

<H2>{"1. One point, somewhere in the house"}</H2>
<Prose>Here is the house. We invented it, like every world in this lesson.</Prose>
<WanderFigure />
<Prose>There are 68 cells of floor. In each cell the robot can go up, down, left or right, or press a button, which does nothing for now. Walking into a wall leaves it where it is. Reaching the ring pays 1 and ends the evening. An evening without the ring is cut after 100 steps, and the robot starts again at S. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much, with <M>{"\\gamma = 0.95"}</M> here.</Prose>
<Prose>The shortest way to the ring has 17 steps, so the best return from the start is <M>{"0.95^{16} = 0.44"}</M>. A reward like this, 0 nearly everywhere, is called <strong>sparse</strong>.</Prose>
<Prose>How long does a robot wait that picks each action at random? We can work it out exactly. The mean number of steps from a cell is 1 plus the average of the same number over the five next cells. That is one linear equation per cell.</Prose>
<Program file="rare_reward.py" />
<Output file="rare_reward.py: output">{`cells 68, shortest way 17 steps, best value at the start 0.4401
wandering, never sent back: 1,736.5 steps on average
one evening of 100 steps reaches the ring with chance 0.3635%
so it takes 275.1 evenings, or 27,491 steps, on average
of the steps of an evening, 68.0% are spent in the first room, 12.1% in the room below it`}</Output>
<Prose>With the evenings cut at 100 steps, the first point takes 27,491 steps on average, for a walk of 17. The robot spends two thirds of its time in the first room, and every evening it begins there again.</Prose>
<Prose><a href={qlearning}>Q-learning</a> with ε-greedy choices does no better at first. Its table starts at 0 and every reward so far was 0, so all actions are tied and the tie is broken at random. Until the first point, it <em>is</em> the random walk, whatever ε is. After the first point there is a second wait. One-step updates carry the value back at most one step per successful evening at first, and successful evenings are rare.</Prose>
<Prose>Nothing on the way says “warmer” or “colder”. Can we add that ourselves?</Prose>

<H2>{"2. Paid for coming closer"}</H2>
<Prose>We know the house, so let us pay <M>{"c_{\\text{near}}"}</M> for every step that brings the robot nearer to the ring, counted along the floor. A step away costs nothing. The ring still pays 1. Look at the ring’s room, for two sizes of the payment, once the robot has learned the best behaviour:</Prose>
<PacingFigure />
<Prose>At 0.12 it walks up to the ring, steps back, and steps up again. Each approach is paid and no retreat is charged. It never takes the ring, because the ring ends the evening and with it the income.</Prose>
<Prose>Where does this begin? Stand beside the ring. Taking it is worth <M>{"1 + c_{\\text{near}}"}</M>. Stepping back and forth pays <M>{"c_{\\text{near}}"}</M> on the second step, the fourth, the sixth and so on:</Prose>
<Equation>{"c_{\\text{near}}(\\gamma + \\gamma^3 + \\dots) = \\frac{c_{\\text{near}}\\,\\gamma}{1-\\gamma^2}"}</Equation>
<Prose>For <M>{"\\gamma = 0.95"}</M> that is <M>{"9.74\\,c_{\\text{near}}"}</M>. It is more than <M>{"1 + c_{\\text{near}}"}</M> as soon as <M>{"c_{\\text{near}}"}</M> is above 0.1144. This is the limit for this house and this discount. Below it the payment does no harm: the best way is still the one of 17 steps. Above it, the best behaviour under the new reward earns a real return of 0.</Prose>
<Prose>So the learner is not at fault. It found the best behaviour for the reward we wrote, and we wrote something else than we meant. That is a small case of <strong>reward hacking</strong>. The gap between what is checked and what is intended also matters for language models, see <a href={rlvr}>RLVR (Reinforcement Learning with Verifiable Rewards)</a>. The full subject is <a href={specification}>Specification Gaming & Reward Misspecification</a> (planned).</Prose>
<Prose>It has happened outside invented houses. In 1998 Randløv and Alstrøm taught a simulated bicycle to ride to a goal. They paid it for heading towards the goal and did not fine it for heading away, and it rode in circles.</Prose>
<Prose>Can you find the limit yourself, and is there a kind of payment that has none? The second kind in this lab gives each cell a score, and pays for the change in that score. Section 3 says exactly how.</Prose>
<PaymentLab />
<FlowCheck prompt="Would a fine for each step away, as large as the payment for a step nearer, stop the pacing?"><Prose>Here, yes. A round then brings nothing before discounting. With the discount, the payment that comes first counts a little more than the fine after it. For pacing that begins beside the ring the fine comes first, so the round loses a little. But we would rather not have to check every loop by hand.</Prose></FlowCheck>

<H2>{"3. Pay for the change in a score"}</H2>
<Prose>Give each state a number <M>{"\\Phi(s)"}</M>, a score of how good the place seems. It is called a <strong>potential</strong>. Going from <M>{"S_t"}</M> to <M>{"S_{t+1}"}</M>, pay the change, with the later score discounted:</Prose>
<Equation>{"R^{\\text{shape}}_{t+1} = \\gamma\\,\\Phi(S_{t+1}) - \\Phi(S_t)"}</Equation>
<Prose>This is <strong>potential-based reward shaping</strong>, from Ng, Harada and Russell (1999). Going up is paid and going down is charged. Say one cell has score 2 and the next has 3. The step up pays 0.95 · 3 − 2 = 0.85. The step back pays 0.95 · 2 − 3 = −1.1. The round, seen from its start, brings 0.85 − 0.95 · 1.1 = −0.195, which is exactly <M>{"-(1-\\gamma^2)\\cdot 2"}</M>. That small loss is not a price for walking. Standing still for two steps costs the same.</Prose>
<H3>{"Why the best behaviour cannot change"}</H3>
<Prose>Add up the payments of a whole episode of <M>{"T"}</M> steps, discounted:</Prose>
<Equation>{"\\begin{aligned}&\\big(\\gamma\\Phi(S_1)-\\Phi(S_0)\\big)\\\\&+\\gamma\\big(\\gamma\\Phi(S_2)-\\Phi(S_1)\\big)+\\dots\\\\&=\\gamma^T\\Phi(S_T)-\\Phi(S_0)\\end{aligned}"}</Equation>
<Prose>Every score in the middle appears twice, once with plus and once with minus. If the last score is 0, only <M>{"-\\Phi(S_0)"}</M> is left. The start does not depend on what the robot does. So every way of behaving loses the same amount, and their order stays as it was.</Prose>
<Prose>The same can be read off the <a href={mdp}>Bellman equation</a>. In the real task, <M>{"q_*(s,a)"}</M> is the mean of <M>{"R_{t+1} + \\gamma \\max_{a'} q_*(S_{t+1},a')"}</M>. Try <M>{"q_*(s,a) - \\Phi(s)"}</M> as the solution of the shaped task:</Prose>
<Equation>{"\\begin{aligned}&R_{t+1}+\\gamma\\Phi(S_{t+1})-\\Phi(s)\\\\&\\;+\\gamma\\max_{a'}\\big[q_*(S_{t+1},a')-\\Phi(S_{t+1})\\big]\\\\&=R_{t+1}+\\gamma\\max_{a'}q_*(S_{t+1},a')-\\Phi(s)\\end{aligned}"}</Equation>
<Prose>The two terms with <M>{"\\gamma\\Phi(S_{t+1})"}</M> cancel, and the mean of the last line is <M>{"q_*(s,a)-\\Phi(s)"}</M>. It fits, and with <M>{"\\gamma < 1"}</M> the equation has only one solution. In every state the same number is taken from every action. So the best action stays best, and an action that was nearly best stays exactly as near.</Prose>
<Prose>The score may be nonsense and this still holds. We gave each cell a random score with a spread of 3 and solved the shaped house: the values agreed with <M>{"q_*(s,a) - \\Phi(s)"}</M> to 3 · 10<sup>−15</sup>, which is rounding.</Prose>
<Prose>The paper also proves a converse. If a payment is <em>not</em> of this form, then <em>some</em> world exists in which it changes the best behaviour. It does not say that yours is that world. The same fact returns in <a href={topic('inverse-rl-imitation-learning-gail-dagger-bc') + '#5-which-reward-was-it'}>Inverse RL & Imitation Learning (GAIL, DAgger, BC)</a>: behaviour alone cannot tell such rewards apart. Our payment for steps nearer is not of this form, and below 0.1144 it was harmless in our house.</Prose>
<H3>{"When the evening ends, and when it is cut"}</H3>
<Prose>The proof needed the last score to be 0. Here is a hall: a street door at one end, three places, and the ring at the other end. Both ends finish the evening. Only the ring pays. The robot starts beside the door. What if the door has a good score, and we pay it on the way out?</Prose>
<HallLab />
<Prose>With a kept score of 1.2 the robot walks out into the street. Leaving pays 0.95 · 1.2 at once, and no later step ever takes it back. The ring is worth 0.95² = 0.90 from here, so the change comes at a score of 0.95. The repair is one rule: <strong>on arrival at a real ending, use score 0</strong>, whatever number belongs to that place. It is not enough that all endings share the same score, because <M>{"\\gamma^T"}</M> still weighs an early ending more than a late one.</Prose>
<Prose>A cut is different. When we stop an evening after 100 steps, the robot’s world has not ended, we have only stopped watching. By the rule of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>, the target then keeps the value of the last state. So it must keep that state’s score as well:</Prose>
<EndsFigure />
<Table caption="The last step of an evening, one-step target" headings={['The evening …', 'Value of the last state', 'Score of the last state']} rows={[['ends', '0', '0'], ['is cut', 'kept', 'kept'], ['is cut, and rewards are only added up with no value at the end', 'left out', '0']]} />
<Prose>In the third case the sum would still hold <M>{"\\gamma^T\\Phi(S_T)"}</M>, which differs from run to run. So add the value there or set the score to 0. Grzes (2017) asks for 0 wherever a trajectory stops. That fits returns that end there. The split into “ends” and “is cut” is our own reading, and section 4 tests it.</Prose>
<H3>{"Safe is not the same as helpful"}</H3>
<Prose>The proof is about the best behaviour, not about how soon a learner finds it. We ran Q-learning with 10% random actions and three scores, 100 runs each, 20,000 steps a run:</Prose>
<Table caption="Shaping in the house: when is the ring found for the first time? “Later” means that fewer than half of the runs found it in 20,000 steps" headings={['Score of a cell', 'Runs that never found it', 'Median first step']} rows={tableRows.shaping} />
<Prose>The first score is the true best value. The second counts rows plus columns to the ring and ignores the walls. That is a poor map, and still a great help: without any score, 54 of 100 such runs never found the ring (section 5). The third prefers cells near the start. It leaves the best behaviour untouched, as the proof says, and yet not one of 100 runs found the ring in 20,000 steps. With 30% random actions it was again none of 100.</Prose>
<Prose>The first score shows what an ideal potential does. With <M>{"\\Phi = v_*"}</M>, the best action in each cell has a shaped reward of exactly 0 and every worse one is negative. Looking one step ahead is then enough. But whoever knows <M>{"v_*"}</M> has already solved the task.</Prose>
<FlowCheck prompt="A robot gets Φ = 5 for standing in the kitchen and 0 elsewhere, γ = 0.95. What does it get for walking in, what for each step it stays, and what for walking out?"><Prose>In: 0.95 · 5 − 0 = 4.75. Staying: 0.95 · 5 − 5 = −0.25 a step. Out: 0 − 5 = −5. The large payment at the door is a loan, not a gift.</Prose></FlowCheck>

<H2>{"4. The same learner in other clothes"}</H2>
<Branch title="shaping and starting values" next="5. Pay for what is new">
<Prose>A score per state, known in advance: is that really a reward? For a table learner it is something more familiar. Take two Q-learners. One starts at 0 and is paid for shaping. The other gets no payment, but its table starts at <M>{"\\Phi(s)"}</M> for every action. Give both the same experience. Write <M>{"Q"}</M> for the first table and suppose the second is <M>{"Q + \\Phi"}</M>, as it is at the start. The first one’s error on a step is</Prose>
<Equation>{"\\begin{aligned}&R_{t+1}+\\gamma\\Phi(S_{t+1})-\\Phi(S_t)\\\\&\\;+\\gamma\\max_{a'}Q(S_{t+1},a')-Q(S_t,A_t)\\end{aligned}"}</Equation>
<Prose>Move each <M>{"\\Phi"}</M> to the <M>{"Q"}</M> beside it. That is precisely the second one’s error. So both entries change by the same amount, and the tables stay <M>{"\\Phi"}</M> apart for ever. Wiewiora (2003) proved this. Any rule that looks only at differences between the actions of one state, such as greedy or ε-greedy, then chooses the same for both.</Prose>
<Program file="same_learner.py" />
<Output file="same_learner.py: output">{`potential kept    at a cut: tables differ by at most 1.9e-15, other best action on 0 of 20,000 steps
potential dropped at a cut: tables differ by at most 1.3, other best action on 13,054 of 20,000 steps`}</Output>
<Prose>The second line is the test of our rule for cuts. The program keeps the value at a cut but drops the score. The two learners part, and on 13,054 of 20,000 steps they prefer different actions.</Prose>
<Prose>So potential-based shaping tells a table learner what a good first guess would have told it, and nothing more. Two limits: the result is for tables, and for scores that depend on the state alone. A network has no cell to fill in. But you can add <M>{"\\Phi(s)"}</M> to its output, which plays the same part.</Prose>
</Branch>

<H2>{"5. Pay for what is new"}</H2>
<Prose>All this needs somebody who knows roughly where the ring is. If nobody does, we can still say “go where you have not been”. In <a href={exploration}>Exploration vs Exploitation</a> a rarely tried arm got a bonus, larger the fewer its tries. There was only one state. Now there are 68, and four things change.</Prose>
<H3>{"The bonus has to travel"}</H3>
<Prose>In a bandit the bonus is added at the moment of choosing: value plus <M>{"c_{\\text{bonus}}/\\sqrt{N(s,a)}"}</M>. In a house that says “try the other door <em>here</em>”. It never says “cross two rooms, there is an untried door over there”. For that, the bonus must be part of the reward, so that the update carries it back like any other value:</Prose>
<Equation>{"R^{\\text{int}}_{t+1} = \\frac{c_{\\text{bonus}}}{\\sqrt{N(S_{t+1})}}"}</Equation>
<Prose>Here <M>{"N(s)"}</M> counts the visits to a state, this one included. Such a reward, made by the learner for itself, is called <strong>intrinsic</strong>. We say <em>bonus</em>, and <em>real reward</em> (<M>{"R^{\\text{ext}}"}</M>, extrinsic) for the ring.</Prose>
<ReachFigure />
<H3>{"What was never tried must look good"}</H3>
<Prose>This one surprised us. Pay the bonus, start the table at 0, always take the best action. The robot’s first action is paid. Now that action is worth more than 0, and all the others in that cell are still 0. So it takes the same action again, for ever. The bonus rewards what was <em>seen</em>. It says nothing about what was not.</Prose>
<Prose>Two cures are common. Mix in random actions. Or start the table at the most that the bonuses could ever be worth, <M>{"c_{\\text{bonus}}/(1-\\gamma)"}</M>, so that an untried action always looks at least as good. That is the <strong>optimistic start</strong> of <a href={exploration}>Exploration vs Exploitation</a>, now for a whole table.</Prose>
<Prose>Here are 100 runs of 20,000 steps for each version, with <M>{"c_{\\text{bonus}} = 0.1"}</M>. <em>Found</em> is the step of the first ring. <em>Solved</em> asks more: a second table learns from the real reward only, on the same steps, and we check every 250 steps whether its best path reaches the ring within 20 steps. In trial runs we had tried the bonus in several sizes, from 0.001 to 3. The table shows only 0.1.</Prose>
<Table caption="Looking for the ring, 100 runs of 20,000 steps each. “Later” means that fewer than half of the runs made it" headings={['Learner', 'Never found', 'Median first step', 'Never solved', 'Median solved']} rows={tableRows.search} />
<Prose>Read it from the top. Random actions alone miss the ring in about half of the runs. A bonus at the choice helps some. The paid bonus with greedy choices from zero stays where it began, in all 100 runs. With 30% random actions every run finds the ring. With an optimistic start it is found about seven times sooner.</Prose>
<Prose>Look at the last two rows. An optimistic start <em>without</em> any bonus already does most of it, since no step here costs anything and each disappointment sends the robot elsewhere. Adding the bonus finds the ring 401 steps sooner (difference of the medians, 95% interval 163 to 527). For “solved” the interval runs from 0 to 375 steps, so that gain is not settled. In a small table an optimistic start is the baseline to beat.</Prose>
<Prose>Two notes on numbers, for the whole lesson. We take differences before rounding, so they can be 1 away from what the rounded table entries give. And we compare many versions, while each interval stands alone: among many intervals, a few will miss.</Prose>
<Prose>There are proofs for such methods. MBIE-EB (Strehl and Littman, 2008) learns a model of the world, adds a bonus of this form and plans with it. Jin and colleagues (2018) prove a regret bound for Q-learning with a bonus from upper confidence bounds, in tasks with episodes of fixed length. Both start from optimistic values.</Prose>
<H3>{"What to count when nothing repeats"}</H3>
<Prose>A robot with a camera never sees the same picture twice. Every count is 1, so every bonus is the same and says nothing. And with a network there is no table to fill with optimistic values. Three ways out:</Prose>
<ul><li><strong>Count something coarser.</strong> Turn each observation into a short code and count the codes (Tang and colleagues, 2017).</li>
<li><strong>Read a count from a model of the observations.</strong> Let a model give the observation the probability <M>{"\\rho"}</M> before it learns from it and <M>{"\\rho'"}</M> after. If the model were a plain counter, the count would follow from the two: <M>{"\\hat N = \\rho(1-\\rho')/(\\rho'-\\rho)"}</M>. With 0.10 before and 0.11 after, it is 0.10 · 0.89/0.01 = 8.9 earlier visits. This is the <strong>pseudo-count</strong> of Bellemare and colleagues (2016).</li>
<li><strong>Use a network’s error.</strong> A network is bad at what it has rarely seen. Section 6 builds on that.</li></ul>
<FlowCheck prompt="Our robot counts cells. Why is this help that a robot with a camera does not have?"><Prose>Somebody told it that the cell is what matters. Everything else it sees is left out of the count. A camera delivers everything at once, and nothing says which part is “the place”.</Prose></FlowCheck>

<H2>{"6. A network’s error in place of a count"}</H2>
<Prose>Three errors have been used as bonuses. In each picture, look at the two things that are compared.</Prose>
<WiringFigure />
<Prose><strong>A forward guess.</strong> A network sees the observation and the action and guesses the next observation. The bonus is how wrong it was. This is often called curiosity: go where you cannot yet tell what will happen.</Prose>
<Prose><strong>ICM</strong>, the intrinsic curiosity module of Pathak and colleagues (2017), makes the same guess, but about learned <em>features</em> <M>{"\\text{feat}_w(o)"}</M> instead of raw pictures. The features are trained on another task: given two successive observations, name the action that was taken between them. The idea is that features trained like this keep what the robot’s actions change and have no reason to keep the rest, such as leaves moving in the wind.</Prose>
<Prose><strong>RND</strong>, random network distillation (Burda and colleagues, 2018), does not guess the future at all. Take a network with random weights and freeze it, <M>{"f_{\\text{fix}}"}</M>. Train a second one, <M>{"f_w"}</M>, to copy its output on the observations that the robot meets:</Prose>
<Equation>{"R^{\\text{int}}_{t+1} = \\lVert f_w(O_{t+1}) - f_{\\text{fix}}(O_{t+1})\\rVert^2"}</Equation>
<Prose>On observations like those it has trained on, the copy is good and the bonus small. On something else it is bad. The output of <M>{"f_{\\text{fix}}"}</M> means nothing. It is only a question that the copy can learn to answer in familiar places first.</Prose>
<Table caption="What each bonus measures" headings={['Bonus', 'Question it asks', 'Trained on']} rows={[['forward guess', 'can I say what comes next?', 'the next observation'], ['ICM', 'can I say what comes next, in the part that my actions explain?', 'the action (features) and the next features'], ['RND', 'have I trained on observations like this one?', 'the output of a frozen random network']]} />
<Prose>We want the error to mean “rarely seen”. But an error can be large for other reasons. The RND paper lists four: too little training data here; chance in the thing to be predicted; a network too weak, or missing information; and training that does not get there. The copy in RND has a target without chance, and a network of the same kind can represent it. So the second and third reasons are gone by design. The first is the one we want.</Prose>
<Prose>Is that enough? Put a television in the house.</Prose>

<H2>{"7. The television"}</H2>
<Prose>First the television alone, without any robot. A picture here is 16 dots, each black or white. Before you use the lab, decide for each bonus: does it die away if one picture is shown again and again? If two take turns at random? If no picture ever returns?</Prose>
<PictureLab />
<Prose>The forward guess here is the average picture so far. For one still picture it is soon exact. With two pictures in random order it can never know which comes next, so its error stays, however long it watches. The count and RND do not care about the order. For them two pictures, or eight, are soon old.</Prose>
<Prose>Endless pictures are another matter. The count stays at 1, and rightly so: each picture <em>is</em> new. RND falls, because the copy also gets better on pictures it has not seen, but after 400 looks it still pays something.</Prose>
<H3>{"With the robot in the house"}</H3>
<Prose>Now the robot sees which cell it is in and, in the television room, also the picture. We compare three televisions. <em>Fresh pictures</em>: a new random picture at every step. <em>Few pictures</em>: one of 8, at random. <em>A remote</em>: a new random picture only when the robot presses the button in that room.</Prose>
<Prose>Each bonus drives the same Q-learning table with a zero start. Each arm has 20 runs of 20,000 steps. We measure the share of the last 5,000 steps that the robot spends in the television room. A robot that moves at random spends 12.1% of an evening there.</Prose>
<TelevisionFigure />
<Table caption="Share of the last 5,000 steps in the television room: median of 20 runs (95% interval); then the number of runs that ever found the ring" headings={['Bonus', 'No television', 'Fresh pictures', 'Few pictures', 'A remote']} rows={televisionRows} />
<Prose>Some care before the conclusions. All arms use 30% random actions and bonus size 0.1 after scaling. We set both after our first pilots had failed. The learning rate of each network was chosen without a television, from 10 runs per setting: the rate at which most runs found the ring. For ICM and the forward guess fewer than 5 of 10 found it at any rate, so there we took the rate with the most cells seen. We added that second rule after a look at the ICM trials, before the final runs. These networks are tiny, and nothing here says how large ones do. The small ICM and the forward guess are weak explorers in this house even without a television, so we judge them only by the share of time, against their own first column.</Prose>
<ul><li><strong>The forward guess watches.</strong> With each kind of television it spends about 90% of its time there. This is the <strong>noisy TV problem</strong>: chance can never be predicted, so it always pays.</li>
<li><strong>RND watches too, when the pictures are endless.</strong> Its target has no chance in it, but there is always another picture that it has not trained on. RND removes the error that comes from <em>chance in what happens next</em>. It does not remove the error that comes from <em>endless variety</em>.</li>
<li><strong>Few pictures separate the two.</strong> The share for RND is 51 points lower than for the forward guess (95% interval 50 to 54). It is not free of the television: its share rose to 64% early in the run and then stayed near 40% for the last 8,000 steps.</li>
<li><strong>The count is not a fair rival.</strong> It was told that only the cell matters. A count of whole observations would pay about 1 for every fresh picture, as in the lab above.</li></ul>
<Prose>So both matter: <em>how</em> surprise is measured, as few pictures show, and what it is measured <em>on</em>, as the count of cells shows. The second was the reason for learned features. Yet with every television our ICM spent more than 80% of its time in that room. Why?</Prose>
<H3>{"Were the features trained enough?"}</H3>
<Prose>One suspicion: in a run of 20,000 steps our features get only 1,000 small updates. So we trained features beforehand, on random steps from all cells with the same television, and then froze them. One group got 1,000 updates, one 12,000. This is a test of a cause and not a fair race, since the other methods got no such extra training. We also measured the features themselves: how much do they move when only the picture changes, compared with when only the place changes?</Prose>
<Table caption="ICM with features trained beforehand: share of time in the television room in the last 5,000 steps, median of 20 runs (95% interval)" headings={['Features', 'Television', 'Share of time', 'Movement by picture ÷ by place']} rows={icmRows} />
<Prose>More training did what it should to the features. With fresh pictures the ratio fell from 3.48 before any training to 0.08. The share of time fell as well, by 42 points (95% interval 30 to 55) between 1,000 and 12,000 updates. But at 35% it is still 20 points (8 to 32) above the same agent without a television. We had fixed beforehand what would count as an escape, an interval wholly below 25%, and this is not one. Our small ICM did not ignore the fresh pictures, even with features trained beforehand. We do not know why.</Prose>
<Prose>With few pictures it is different. After 12,000 updates the share is 16%, and 15% without a television. The difference is 1 point (95% interval −10 to 7), so no pull of the television was shown there.</Prose>
<Prose>The remote is a different case. There the share stays at 69% even after 12,000 updates, 33 points above fresh pictures (23 to 45), and the features still move with the picture: the ratio is 0.74. When the robot presses, the picture changes, so the picture tells which action was taken. Features that are trained to name the action have a reason to keep it.</Prose>
<Prose>The paper’s agent, in a 3-D maze with noise over 40% of the picture, still solved its task. Our world, network and budget are different, so this does not test that result.</Prose>
<Prose>The remote is not our idea either. In a large study of curiosity without any real reward, Burda and colleagues (2018) put a television with a remote into a 3-D maze. The agents learned the maze much more slowly, though some still reached the goal in the end.</Prose>
<FlowCheck prompt="The forward guess spends 91% of its time in front of fresh pictures. How much of that may you blame on the television?"><Prose>Not all of it. Without a television the same robot already spends 23% of its time in that room, more than a random walk’s 12%. The television added a little under 70 points. That is why the first column has to be read first.</Prose></FlowCheck>

<H2>{"8. A target that moves away"}</H2>
<Prose>A novelty bonus shrinks as a place gets familiar. That is what we want, since in the end only the real reward should count. But the value of a place was learned from bonuses that will never be paid again.</Prose>
<Prose>Take the smallest case: one place that leads back to itself. On visit <M>{"k"}</M> it pays <M>{"1/\\sqrt{k}"}</M>. Its true value after <M>{"k"}</M> visits is the discounted sum of the bonuses still to come, and that falls with <M>{"k"}</M>. How closely does a learner follow? It depends on the step size. Start with the bonus that never fades, and look at the step size <M>{"1/k"}</M>.</Prose>
<TargetLab />
<Prose>The step size <M>{"1/k"}</M> gives a plain average. It fails here, for two separate reasons:</Prose>
<ul><li><strong>Looking ahead.</strong> Keep the bonus at 1 for ever. The true value is <M>{"1/(1-0.95) = 20"}</M>, and nothing fades. After 10,000 visits <M>{"1/k"}</M> has reached 7.77. The learner builds on its own next value, which is still too low, and its steps die before it gets there. <a href={qlearning}>Q-Learning & SARSA</a> shows the same slowness.</li>
<li><strong>Fading.</strong> Now set <M>{"\\gamma = 0"}</M>, so there is no looking ahead, and let the bonus fade. The average of all past bonuses is 0.020 after 10,000 visits, and the bonus is 0.010. The average remembers richer days. But it is only a factor of 2.</li></ul>
<Prose>With both together, the value after 10,000 visits is 1.78 instead of 0.20. So a learner with a bonus needs a step size that does not die <em>too fast</em>. A constant 0.1 is first too low, then too high, and ends at 0.20. A step size of <M>{"20/(19+k)"}</M>, which also goes to 0, does well on the steady bonus (19.96) and has come down to 0.40 on the fading one.</Prose>
<Prose>One more consequence. The bonus depends on how often a place was visited, and the state does not contain that. So for the learner the reward of a state changes with time, and the promise “the best behaviour does not change” is not available. What we can say is weaker. <strong>If the bonus fades to nothing, the original task returns in the end, provided that the learner is still learning.</strong></Prose>
<FlowCheck prompt="An agent’s bonus is nearly 0 everywhere, but its step size has also shrunk to nearly 0. It still walks to a corner that was new long ago. Why?"><Prose>Its table still holds the value of the old bonuses, and it can no longer be corrected. The task has returned, but the learner has stopped listening.</Prose></FlowCheck>

<H2>{"9. Two streams of reward"}</H2>
<Branch title="two streams of reward" next="11. Reading Montezuma’s Revenge">
<Prose>Bonus and real reward behave differently. One fades and the other does not. They may need different discounts. And they need not stop at the same moment. RND therefore learns two values with one network, <M>{"V_{\\text{ext}}"}</M> for the real reward and <M>{"V_{\\text{int}}"}</M> for the bonus, each with its own discount <M>{"\\gamma_{\\text{ext}}"}</M> and <M>{"\\gamma_{\\text{int}}"}</M>. The policy is trained on a weighted sum of the two advantages. In the paper’s final setting the discounts are 0.999 for the real reward and 0.99 for the bonus, the weights are 2 and 1, and only the real return stops when an episode ends.</Prose>
<Prose>If both had the same discount and the same endings, two values would be the same as one: for a fixed policy, the value of a sum is the sum of the values. In the paper’s test with episodic bonuses, two heads gave no benefit over one. This fits our small proof, although the authors had expected otherwise. Two heads are useful only if you make them differ.</Prose>
<H3>{"Does the bonus stop when the evening ends?"}</H3>
<StreamsFigure />
<Prose>Imagine a sofa and a ladder. Sitting on the sofa pays a bonus of 0.1 a step for ever, worth 0.1/0.05 = 2. The ladder holds one time in five and then shows a loft, which pays a bonus once. After the loft the robot is back on a sofa. Four times in five it falls and the evening ends, and the next evening begins at the sofa. If the bonus return stops at the fall, falling costs all later bonuses, and the ladder is worth it only for a loft of more than 8.10. If the bonus return runs on into the next evening, 0.50 is enough. An agent that must dare something to find anything needs the second.</Prose>
<Prose>The real reward should not run on. Suppose a prize of 1 lies 4 steps away and a prize of 3 lies 17 steps away, and each ends the evening. Within one evening the far prize is better, 1.32 against 0.86. If the return runs on, the robot can take the near prize again every evening, and that is worth 4.62 against 2.27. That is a different task from the one we set.</Prose>
<Prose>There is a second reason for letting the bonus run on. If it stops at an ending, then endings are bad for the bonus, and “stay alive” leaks into a signal that was meant to know nothing about the task. All this is about real endings. At a cut, both streams keep the value of the last state.</Prose>
<H3>{"Two maxima do not add"}</H3>
<Prose>One trap, if you learn action values with a maximum. Let two actions have real values 1 and 0 and bonus values 0 and 0.9. The two maxima add up to 1.9. But no single action gets that: the best sum is 1.0. So both streams must be backed up with the <em>same</em> next action, the one that is best for the sum. RND avoids the trap, since it learns the values of the policy that it follows, with <a href={ppo}>PPO</a>.</Prose>
<Output file="two_streams.py: output">{`sitting on the sofa is worth 2.0 in bonus
bonus return stops at a fall     : climb if the loft pays more than 8.10
bonus return runs on after a fall: climb if the loft pays more than 0.50
real reward, stops at the end:  1 after 4 steps 0.86, 3 after 17 steps 1.32
real reward, runs on:           1 after 4 steps 4.62, 3 after 17 steps 2.27
two maxima 1.9, best sum 1.0`}</Output>
</Branch>

<H2>{"10. Making the sizes comparable"}</H2>
<Branch title="scaling" next="11. Reading Montezuma’s Revenge">
<Prose>A network’s error has no natural size. It depends on the network, on the observations and on how long it has trained. So RND divides the bonus by a running standard deviation of the <em>discounted sum</em> of bonuses. It does not subtract a mean. That would turn a small bonus into a fine, and in a task that can end, a fine for every step is a reason to end it.</Prose>
<Prose>The observations need scaling too. RND centres each input, divides it by its spread and clips the result to [−5, 5]. Usually a network can adapt to badly scaled inputs. The frozen network cannot, because it never learns. Our test: 16 dials, 8 loud ones around 200 that mean nothing, and 8 quiet ones that say where we are. The copy trains on ten places. Does it have a larger error at a place it has not seen?</Prose>
<Output file="scaling.py: output">{`chance that a new place has the larger error; mean error new / known
raw             median 0.50, runs 0.49 to 0.53; ratio 0.99
divided by 255  median 0.50, runs 0.49 to 0.53; ratio 0.99
whitened        median 0.99, runs 0.97 to 1.00; ratio 6.40`}</Output>
<Prose>Without scaling the bonus cannot tell a new place from a known one: 0.50 is a coin toss. Dividing everything by 255, as one does with pictures, changes nothing, because loud stays loud beside quiet. With each dial scaled by itself, the new place has the larger error in 99% of the pairs.</Prose>
<Prose>This output comes from our first trial itself, 10 runs. Later we repeated it on 10 other seeds, without changing anything: the three medians were 0.51, 0.50 and 0.98.</Prose>
</Branch>

<H2>{"11. Reading Montezuma’s Revenge"}</H2>
<Prose>Montezuma’s Revenge is an Atari game in which the first points need a long series of right moves. DQN, which did well on many other games, scored about nothing. That made it the best-known test for bonuses. RND’s main result: a mean score of 8,152, against 2,497 for the same PPO agent without the bonus. The paper puts the average human at 4,753.</Prose>
<Prose>Before you conclude anything, ask what it cost. The agent played 128 copies of the game for 30,000 rounds of 128 decisions, with 4 frames to a decision: 128 · 30,000 · 128 · 4 = 1.97 billion frames. At 60 frames a second that is about 380 days without a break.</Prose>
<Table caption="What the result shows and what it does not" headings={['Claim', 'Supported?', 'Why']} rows={[
  ['In this game, with this agent and budget, the bonus finds rooms that chance does not', 'yes', 'same agent with and without the bonus. Pseudo-counts had shown it in 2016: 15 rooms against 2 after 50 million frames'],
  ['Bonuses help in general', 'no', 'in the RND paper’s own table PPO without the bonus does as well or better on Pitfall (0 against −3) and Solaris (3,387 against 3,282)'],
  ['It learns from little experience', 'no', '1.97 billion frames'],
  ['The game is solved', 'no', 'a few runs passed the first level, not often. The authors note that the bonus handles local choices, but not, for example, saving keys for the last doors'],
  ['The number is precise', 'not quite', 'the runs per setting are few (3 to 10, depending on the figure), and the authors saw clear differences between them']]} />
<Prose>A fairer general test came from Taïga and colleagues (2020). They gave several bonuses the same agent, the same tuning and 200 million frames, with 5 runs each. On Montezuma’s Revenge the bonuses gave higher scores, ICM only by a little, and RND was no better than the older pseudo-counts. Over the whole set of games, none of the bonus methods except NoisyNet clearly improved on ε-greedy, and bonuses hurt about as many games as they helped. (NoisyNet, noise in the weights, is part of <a href={dqn}>DQN & Rainbow Extensions</a>.)</Prose>
<Prose>Be careful with much larger scores as well. Go-Explore (Ecoffet and colleagues, 2019) returned to saved states of a deterministic game while it was searching. That is a different permission, not only a better method. Its authors also name a weakness of fading bonuses, <strong>detachment</strong>. The bonus on the way to a frontier gets used up. If the learner turns to another region for a while, nothing pays it to come back.</Prose>
<Prose>Another detail to look for is <em>sticky actions</em>. With them the game sometimes repeats the last action whatever the agent chose, so that a memorised series of moves does not work. They were proposed by Machado and colleagues (2018). RND used them with probability 0.25. They also make the next picture partly a matter of chance: in RND’s paper, an agent paid for forward errors ended up walking back and forth between two rooms.</Prose>
<H3>{"Which payment, when?"}</H3>
<Table caption="Where to start" headings={['Your situation', 'Start with', 'Check']} rows={[
  ['you know roughly which states are good', 'the change in a score, γΦ(next) − Φ(now)', 'score 0 at real endings; is it found sooner?'],
  ['few states, and you can keep a table', 'an optimistic start', 'does a bonus add anything to it?'],
  ['many states that repeat in some coarse form', 'counts of codes', 'is the code neither too coarse nor too fine?'],
  ['pictures, and the world is mostly predictable', 'RND or a forward guess, with scaling', 'share of time in front of anything random'],
  ['the reward is not rare', 'no bonus', 'ε-greedy, tuned as carefully as its rival']]} />
<Prose>Back to the house. Will the robot still fetch the ring? With a payment of 0.1144 or more for every step closer, it paces beside the ring and never takes it. If it is paid for the change in a score, with score 0 at real endings, the best behaviour is still to fetch the ring. Every other payment changes the best behaviour in some world, and you must check yours. If the payment fades to nothing, the original task returns in the end, provided that the learner is still learning. And the television? A robot that is paid for its own surprise may well sit down and watch. So before you use a curiosity bonus, ask what it would do in front of one.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>Tasks 1 to 3 need paper. Task 4 is code. Tasks 5 to 7 ask for reasons.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The runner — core"}</H3>
<Prose>A runner’s form has three levels, 1, 2 and 3. Each day they do one thing. Training raises the form by one level (at 3 it stays). Resting lowers it by one (at 1 it stays). At level 3 they may instead run the race. That is worth 1 and ends the season. A trainer adds 0.4 for each day on which the form gets better, and nothing on a day when it gets worse or on race day. <M>{"\\gamma = 0.9"}</M>. The runner is at level 3. Does the best plan race? From which payment on does it not? Then give a payment that never stops the race.</Prose>
<details><summary>Hint</summary><Prose>What is the shortest loop that is paid again and again? Write its value as a geometric series.</Prose></details>
<details><summary>Solution</summary><Prose>Racing is worth 1. The loop “rest, train” pays 0, 0.4, 0, 0.4 and so on: 0.4 · 0.9/(1 − 0.81) = 1.89. So the runner never races. The two are equal at a payment of 0.19/0.9 = 0.211.</Prose><Prose>A safe payment: a score that rises with the form, say 0.4 times the level, paid as 0.9 · score(next) − score(now), with score 0 once the season is over. At level 3 racing then pays 1 + 0 − 1.2 = −0.2. Looping for ever has a real return of 0, so with shaping it is worth 0 − 1.2 = −1.2. Racing is ahead by exactly 1, as without a trainer.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two exits — core"}</H3>
<Prose>A guide robot stands in a museum hall. One step leads out by the north exit, which pays 1, or by the south exit, which pays 0.5. Both end the tour. <M>{"\\gamma = 0.9"}</M>. The scores are 2 for the hall, 1 for the north exit and 3 for the south exit. The program uses them as they are. Which exit is chosen? Repair it. Then: a tour is cut by the clock just after the robot has stepped from the corridor (score 1.5) into the hall. What is the correct one-step target for that step?</Prose>
<details><summary>Hint</summary><Prose>For the last question, first find the value of the hall in the repaired, shaped task.</Prose></details>
<details><summary>Solution</summary><Prose>North: 1 + 0.9 · 1 − 2 = −0.1. South: 0.5 + 0.9 · 3 − 2 = 1.2. It leaves by the south, the worse exit. With score 0 at both exits: 1 − 2 = −1 and 0.5 − 2 = −1.5. Now north wins, by the real difference of 0.5.</Prose><Prose>The hall’s best shaped value is −1. The tour was cut, not ended, so the target keeps the score and the value: 0 + (0.9 · 2 − 1.5) + 0.9 · (−1) = −0.6. Check: without shaping, the step into the hall is worth 0.9 · 1 = 0.9, and 0.9 − 1.5 = −0.6. Dropping only the score would give −2.4.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The forgotten factor — core"}</H3>
<Prose>A library’s shaping wrapper pays <M>{"\\Phi(S_{t+1}) - \\Phi(S_t)"}</M>, without <M>{"\\gamma"}</M>. Endings are handled correctly, with score 0. How does this differ from the safe payment? A drone hovers at a spot with score 2. It can land now, which pays 1 and ends the flight, or hover for ever, which pays nothing. <M>{"\\gamma = 0.9"}</M>. What does the best plan do with the wrapper, and with the safe payment? For which scores of the spot does the fault change the choice?</Prose>
<details><summary>Hint</summary><Prose>Subtract the two payments. What is left depends on one place only.</Prose></details>
<details><summary>Solution</summary><Prose>The wrapper pays <M>{"(1-\\gamma)\\,\\Phi(S_{t+1})"}</M> more at each step. That is a rent for being in a place with a high score.</Prose><Prose>With the wrapper, landing gives 1 + 0 − 2 = −1, and hovering gives 2 − 2 = 0 at every step. So the drone hovers for ever. With the safe payment, hovering costs 0.9 · 2 − 2 = −0.2 a step, −2 in all, and landing gives −1. It lands.</Prose><Prose>In general the wrapper gives 1 − score for landing and 0 for hovering, so the choice changes when the score is above 1, the size of the real reward. If all scores are 0 or less, hovering never wins. But then the rent is negative, and it can make a near, small prize beat a better one further off.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two faults in a wrapper — core"}</H3>
<Prose>Find both faults, write one test for each that fails, and repair the code. The learner that uses it keeps the value of the last observation when an episode is truncated.</Prose>
<CodeBlock language="python" filename="wrapper.py">{`class Shaped:
    def __init__(self, env, phi, gamma):
        self.env, self.phi, self.gamma = env, phi, gamma

    def reset(self, seed=None):
        obs, info = self.env.reset(seed)
        self.last = self.phi(obs)
        return obs, info

    def step(self, action):
        obs, reward, terminated, truncated, info = self.env.step(action)
        score = 0.0 if truncated else self.phi(obs)
        reward += self.gamma * score - self.last
        self.last = score
        return obs, reward, terminated, truncated, info`}</CodeBlock>
<details><summary>Hint</summary><Prose>Test with a tiny environment of two states whose <code>step</code> returns exactly what you tell it to.</Prose></details>
<details><summary>Solution</summary><Prose>The two kinds of stop are swapped. At a real ending the score is paid out, and at a cut it is dropped. The line should be <code>score = 0.0 if terminated else self.phi(obs)</code>.</Prose><Prose>Test 1: <M>{"\\Phi = 2"}</M> before and 3 after, reward 0, terminated, <M>{"\\gamma = 0.9"}</M>. Require a reward of −2. The faulty code gives 0.7. Test 2: the same step, truncated. Require 0.7. The faulty code gives −2. If an environment reports both flags on one step, the ending counts, and the repaired line handles that too.</Prose><CodeBlock language="python" filename="test_wrapper.py">{`class Fake:
    def __init__(self, terminated, truncated):
        self.flags = terminated, truncated
    def reset(self, seed=None):
        return 0, {}
    def step(self, action):
        return 1, 0.0, *self.flags, {}

def shaped_reward(terminated, truncated):
    env = Shaped(Fake(terminated, truncated), lambda s: [2.0, 3.0][s], 0.9)
    env.reset()
    return env.step(0)[1]

assert abs(shaped_reward(True, False) - (-2.0)) < 1e-9
assert abs(shaped_reward(False, True) - 0.7) < 1e-9
assert abs(shaped_reward(True, True) - (-2.0)) < 1e-9`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Which bonus stays high? — core"}</H3>
<Prose>Four scenes: snow falling outside a window; a slot machine that shows one of 6 symbols at random when the robot pulls its lever; a corridor that nobody has entered, with nothing moving in it; and a wall clock with a minute hand, where one step takes a minute. For a forward guess, for ICM with well-trained features, and for RND, say which bonuses stay high after long training. Where can you not be sure?</Prose>
<details><summary>Hint</summary><Prose>Ask three things of each scene. Is the next view a matter of chance? Does the robot’s action explain it? How many different views are there?</Prose></details>
<details><summary>Solution</summary><Prose><strong>Snow.</strong> The forward guess stays high, because the flakes fall by chance. ICM has no reason to keep them in its features. How completely it drops them in practice you would have to measure. RND meets new views all the time. Its bonus falls only as far as the copy carries over from old flakes to new ones.</Prose><Prose><strong>Slot machine.</strong> The forward guess stays high. So may ICM: a changed symbol shows that the lever was pulled, so the features have a reason to keep the symbol, and which one comes is chance. RND fades, since there are only 6 views.</Prose><Prose><strong>Corridor.</strong> All three start high and fade. This is the case they were made for.</Prose><Prose><strong>Clock.</strong> The forward guess fades, because the next minute follows from this one. For ICM it fades too, whether the features keep the hand or not. RND also fades, as the hand has 60 positions and all come round again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Counting codes — core"}</H3>
<Prose>Pictures A, B and C all get the code 01, picture D gets 10. So far A was seen 5 times, B 10 times, C never and D 8 times. The bonus is <M>{"1/\\sqrt{N}"}</M>, where <M>{"N"}</M> is the count of the code with the present visit included. What is the bonus on the next visit to C, and to D? What would C get if every picture had its own code? Describe a code that is far too coarse and one that is far too fine, by the bonuses they give.</Prose>
<details><summary>Hint</summary><Prose>Which visits does C inherit?</Prose></details>
<details><summary>Solution</summary><Prose>C: the code was seen 15 times, so <M>{"1/\\sqrt{16} = 0.25"}</M>. D: <M>{"1/\\sqrt{9} = 0.33"}</M>. The picture that was never seen gets less than one seen 8 times. With its own code C would get 1.</Prose><Prose>Far too coarse, one code for everything: all places get the same bonus and it falls together everywhere. Nothing looks new. Far too fine, a code for each single view: the bonus is 1 almost everywhere and never falls. Everything looks new. Either way it gives no direction. A useful code puts two pictures together when they are the same place for your task.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A claim and a transfer — deeper"}</H3>
<Prose>(a) A report says: “Our curiosity bonus doubles the score on a hard exploration game: 3 seeds, 1 billion frames. The baseline ran with its default settings.” What is missing, and what test would you ask for? (b) A music service adds a reward to its recommender for every song that is new to the user. Which faults of this lesson could appear, and what would you change?</Prose>
<details><summary>Hint</summary><Prose>For (b), what is the endless supply here, and which behaviour earns the bonus without pleasing anybody?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Missing: how the bonus was tuned and on how many settings, the single runs, the scores on games that are not hard to explore, and the curve at smaller budgets. The test: the same agent with and without the bonus, equal tuning on games that are not scored, more seeds with an interval for the difference, a wide set of games that was fixed beforehand, and all games reported, including the losses. A tuned ε-greedy belongs among the rivals.</Prose><Prose>(b) New songs never run out, so the bonus never fades, and it does not depend on whether the user likes them. The recommender can earn it by playing what nobody asked for. The change in a score is no use here, because “new” is not a place with a value. Better: pay for what the service <em>learns</em> about the taste of the user, let the payment fade as the uncertainty falls, keep it small beside the real reward, and check on held-out users that listening and satisfaction do not suffer.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, section 17.4, on designing reward signals. Read it after section 3 of this lesson. Section 8.3 has Dyna-Q+, an early bonus for actions that have not been tried for a long time.</li>
<li><a href="https://arxiv.org/abs/1810.12894">Burda, Edwards, Storkey and Klimov (2018), Exploration by Random Network Distillation</a>. Section 2 explains the sources of error and the two streams clearly. Read it after section 9.</li>
<li><a href="https://arxiv.org/abs/2109.11052">Taïga, Fedus, Machado, Courville and Bellemare (2020), On Bonus-Based Exploration Methods in the Arcade Learning Environment</a>. A model of a fair comparison.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Ng, Harada and Russell (1999), Policy Invariance Under Reward Transformations: Theory and Application to Reward Shaping, ICML: the theorem, its converse and the remarks.</li>
<li><a href="https://arxiv.org/abs/1106.5267">Wiewiora (2003), Potential-Based Shaping and Q-Value Initialization are Equivalent</a>.</li>
<li>Grzes (2017), Reward Shaping in Episodic Reinforcement Learning, AAMAS: the score of the last state.</li>
<li>Randløv and Alstrøm (1998), Learning to Drive a Bicycle Using Reinforcement Learning and Shaping, ICML.</li>
<li>Strehl and Littman (2008), An Analysis of Model-Based Interval Estimation for Markov Decision Processes: MBIE-EB.</li>
<li><a href="https://arxiv.org/abs/1807.03765">Jin, Allen-Zhu, Bubeck and Jordan (2018), Is Q-Learning Provably Efficient?</a></li>
<li><a href="https://arxiv.org/abs/1606.01868">Bellemare and colleagues (2016), Unifying Count-Based Exploration and Intrinsic Motivation</a>: pseudo-counts and the room counts.</li>
<li><a href="https://arxiv.org/abs/1705.05363">Pathak, Agrawal, Efros and Darrell (2017), Curiosity-Driven Exploration by Self-Supervised Prediction</a>: ICM and its test with noise.</li>
<li><a href="https://arxiv.org/abs/1808.04355">Burda, Edwards, Pathak, Storkey, Darrell and Efros (2018), Large-Scale Study of Curiosity-Driven Learning</a>: endings that leak the task, and the television with a remote.</li>
<li><a href="https://arxiv.org/abs/1901.10995">Ecoffet, Huizinga, Lehman, Stanley and Clune (2019), Go-Explore</a>.</li>
<li><a href="https://arxiv.org/abs/1611.04717">Tang and colleagues (2017), #Exploration</a>: counting hash codes. Abstract read.</li>
<li><a href="https://arxiv.org/abs/1709.06009">Machado and colleagues (2018), Revisiting the Arcade Learning Environment</a>: sticky actions. Abstract read.</li>
<li><a href="https://arxiv.org/abs/2402.07411">Forbes and colleagues (2024), Potential-Based Reward Shaping for Intrinsic Motivation</a>: many bonuses can change the best policy; the authors propose a way to turn them into potential form. Abstract read.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now compute how long an undirected search waits; find the size at which a payment changes the best behaviour; prove that a potential does not, and handle it at an end and at a cut; explain why a bonus from a zero start can trap a learner; say what a forward guess, ICM and RND each measure and test them on something random; choose a step size for a bonus that fades; and take a famous score apart into budget, runs and rivals.</Prose>
<Prose>Where this leads: <a href={agent57}>R2D2, Agent57 & Atari-Scale RL</a> uses two bonuses at once, one within an episode and one over the whole training, and learns how much to explore. <a href={topic('hierarchical-rl-options-goal-conditioned-ham')}>Hierarchical RL (Options, Goal-Conditioned, HAM)</a> shortens a long search with larger decisions instead of payments. If a payment is meant to prevent harm, <a href={topic('safe-rl-constrained-mdps') + '#4-price-or-amount'}>Safe RL & Constrained MDPs</a> compares it with a limit. To see the agent under RND’s result, go to <a href={ppo}>PPO (Proximal Policy Optimization)</a>.</Prose>
</section>
</div> };
