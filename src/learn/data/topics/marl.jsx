import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrowsFigure, CirclingFigure, CrossFigure, CrossingFigure, LeavingFigure, LoopFigure, OrderFigure, RehearsalFigure, RopeFigure, RunsFigure, ShadowFigure, StageFigure } from '../../components/lesson-labs/marl-reading-flow/MarFigures.jsx';
import { HabitLab, MixLab, RopeLab, UsherLab } from '../../components/lesson-labs/marl-reading-flow/MarLabs.jsx';
import { Table } from '../../components/lesson-labs/marl-reading-flow/MarShared.jsx';
import { armRows, outputs, effectRows } from '../marl-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/marl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Branch = ({ title, next, children }) => <section className="mar-branch" aria-label={`Deeper branch: ${title}`}><p className="mar-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="mar-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), qlearning = topic('q-learning-sarsa'), partial = topic('partial-observability-belief-states-recurrent-policies'), gradients = topic('policy-gradient-methods-reinforce-a2c'), gae = topic('baselines-advantage-estimation-gae'), ppo = topic('ppo-proximal-policy-optimization'), ddpg = topic('ddpg-td3-continuous-action-spaces'), contracts = topic('rl-environment-contracts-termination-evaluation');
const gan = topic('generative-adversarial-networks-gan-fundamentals'), duality = topic('convex-duality-lagrangian-methods-kkt-conditions'), selfplay = topic('self-play-population-based-training'), landmark = topic('landmark-rl-systems-alphago-alphazero-muzero'), safe = topic('safe-rl-constrained-mdps');

export const sections = [['1-the-same-rope-another-partner', '1. The same rope, another partner'], ['2-best-against-what-you-do', '2. Best against what you do'], ['3-the-side-door', '3. The side door'], ['4-two-learners-one-poor-habit', '4. Two learners, one poor habit'], ['5-whose-work-was-it', '5. Whose work was it?'], ['6-one-team-value-from-separate-scores', '6. One team value from separate scores'], ['7-a-critic-that-sees-everything', '7. A critic that sees everything'], ['8-at-the-show-only-your-own-view', '8. At the show, only your own view'], ['9-the-loop-line-by-line', '9. The loop, line by line'], ['10-four-teams-on-a-small-stage', '10. Four teams on a small stage'], ['11-who-was-the-score-measured-with', '11. Who was the score measured with?'], ['12-choose-check-repair', '12. Choose, check, repair'], ['practice', 'Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Multi-Agent RL (MARL)', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mar-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The Bellman equations, as in MDPs, Bellman Equations & Dynamic Programming; the update of Q-Learning & SARSA; the difference between a state and what an agent sees, as in Partial Observability, Belief States & Recurrent Policies. For sections 7 to 10: an actor with a critic, as in PPO (Proximal Policy Optimization), and a critic that takes the action as an input, as in DDPG, TD3 & Continuous Action Spaces. No game theory is needed.">Say what breaks when the others learn too. Compute the problem that one agent faces inside a game, find the pairs of habits that hold each other in place, share out credit for a team’s reward, tell which team values a sum or a monotone mix can hold, train with a critic that sees everything while each agent acts on its own view, and report a score together with the partner it was measured with.</LessonIntro>

<Prose opening="exploration">In the first lab, move Joss’s chance slowly past 0.35 and 0.20. In the second, begin with two stools and raise ε in small steps. In the third, start from the dark change and then type a table of your own. In the last, look for the one habit whose score never depends on the usher.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 8, 10 and 11, without the deeper branches at the ends of sections 3 and 6. Section 9 is a deeper branch as a whole: the training program, line by line.</Prose>

<Prose>Between two scenes, the stage of a small theatre goes dark for a few seconds. Mira waits in the left wing, Joss in the right, and they cannot talk. The big backdrop needs both of them at the same moment. Mira has tried it several times. Each time Joss was busy with something else, and it fell. So now she carries stools. Joss has the same story to tell about Mira. Each of them has learned something true. Why does the backdrop stay on the floor?</Prose>
<StageFigure />

<H2>{"1. The same rope, another partner"}</H2>
<Prose>Start with a smaller job. A rope hangs from the ceiling of the stage, and it is either free or tangled. We invented it, like every scene in this lesson. While the rope is free, both can lift it together: that pays the team 10, and it stays free. If one lifts while the other tidies up, it pays nothing and the rope tangles. If both tidy, that pays 2 and the rope stays free.</Prose>
<Prose>A tangled rope is free again at once if both work on it, for no pay. If one works and the other tidies, the pay is 1 and the rope is free with chance 0.5. If both tidy, the pay is 2 and it stays tangled.</Prose>
<Prose>This looks like a <a href={mdp}>Markov decision process</a>, with states, acts and rewards. Only the act is now a pair. Write <M>{"a^{\\text{Mira}}"}</M> and <M>{"a^{\\text{Joss}}"}</M> for the two acts. The name on top says whose act it is, and it is never a power in this lesson. Both together are the <strong>joint act</strong>:</Prose>
<Equation>{"\\begin{aligned}&\\mathbf{a} = (a^{\\text{Mira}}, a^{\\text{Joss}})\\\\&p(s', r \\mid s, \\mathbf{a})\\end{aligned}"}</Equation>
<Prose>A world with states, one set of acts for each agent, chances that depend on the joint act, and a reward for each agent is a <strong>stochastic game</strong>, also called a Markov game. With one agent it is an MDP. With one state it is a table. Here both receive the same reward, so the two are a <strong>team</strong>.</Prose>
<LoopFigure />
<Prose>Now look through Mira’s eyes. Suppose Joss has a fixed habit: when the rope is free he lifts with some chance, and when it is tangled he always works on it. Then his act is one more thing that happens by chance, like the weather. Average over it, and what is left has only Mira’s acts in it:</Prose>
<Equation>{"\\begin{aligned}&p^{\\text{Mira}}(s', r \\mid s, a) =\\\\&\\;\\sum_{b} \\pi^{\\text{Joss}}(b \\mid s)\\; p\\big(s', r \\mid s, (a, b)\\big)\\end{aligned}"}</Equation>
<Prose>That is an ordinary MDP, and everything you know about MDPs applies to it. But it has Joss’s policy <M>{"\\pi^{\\text{Joss}}"}</M> inside it.</Prose>
<RopeFigure />
<Prose>The rope did not change between these two bars, and neither did Mira’s act. Joss did. The values follow. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much, here with <M>{"\\gamma = 0.9"}</M>:</Prose>
<Table caption="What Mira faces while the rope is free. The better act is the one with the higher value." headings={['Joss lifts with chance', 'reward of lifting, on average', 'value of lifting', 'value of tidying', 'better']} rows={[['0.9', '9', '82.57', '67.82', 'lift'], ['0.5', '5', '34.48', '30.48', 'lift'], ['0.2', '2', '14.48', '14.52', 'tidy'], ['0.1', '1', '15.17', '16.87', 'tidy']]} />
<Prose>Where exactly does her best act change? The lab solves her MDP for every habit of his.</Prose>
<RopeLab />
<Prose>When the rope is free, she should lift as long as he lifts with a chance above 0.203. When it is tangled, she should work on it above 0.352. With <M>{"\\gamma = 0"}</M> only the reward of this step counts.</Prose>
<Prose>If Joss is learning, his habit changes from week to week. Three things follow for a Mira who runs <a href={qlearning}>Q-learning</a> on her own acts and rewards:</Prose>
<ol>
<li><strong>Her target moves.</strong> The proof that Q-learning finds the best values needs one fixed MDP. She has a different one every week. The proof does not apply. That does not mean that she cannot learn: such learners often settle, and section 4 shows where.</li>
<li><strong>Her old notes go out of date.</strong> A stored step (state, her act, reward, next state) was produced with an older Joss. A replay buffer mixes many Josses into one.</li>
<li><strong>The joint act repairs the notes.</strong> With his act written down as well, the chances <M>{"p(s', r \\mid s, \\mathbf{a})"}</M> are the same whoever chose it. Old steps are true again. Section 7 builds on this.</li>
</ol>
<Prose>The first point is called <strong>non-stationarity</strong>. If the best thing for Mira depends on Joss, and the best thing for Joss on Mira, what would it even mean to have solved the game?</Prose>

<H2>{"2. Best against what you do"}</H2>
<Prose>Back to the dark stage, with one decision and no state. Each picks one job: the backdrop, a wagon, or the stools. The number is what the change is worth to the team.</Prose>
<Table caption="The dark change. Rows: Mira’s act. Columns: Joss’s act. Both receive the number in the cell." headings={['Mira', 'Joss: backdrop', 'Joss: wagon', 'Joss: stool']} rows={[['backdrop', '11', '−30', '0'], ['wagon', '−30', '7', '6'], ['stool', '0', '0', '5']]} />
<Prose>The nine numbers are not ours. They are the <strong>climbing game</strong> of Claus and Boutilier (1998), with new names for the acts. We keep it for five sections, because it shows five different troubles.</Prose>
<Prose>An act that is best for Mira while Joss does one given thing is her <strong>best response</strong> to it. If he is at the wagon, her best response is the wagon: 7 beats −30 and 0. In the drawing, every arrow is somebody who would rather do something else.</Prose>
<ArrowsFigure />
<Prose>Two cells have no arrow. In each of them both are giving a best response to the other. That is a <strong>Nash equilibrium</strong>: nobody can gain by changing <em>alone</em>.</Prose>
<Prose>Read the last word again, because three things are not promised:</Prose>
<ul>
<li>It need not be good. At wagon and wagon they get 7, although 11 exists. Mira alone could only move to −30 or 0.</li>
<li>It need not be the only one. Here there are two, and somebody has to choose.</li>
<li>It does not say that learners get there.</li>
</ul>
<Prose>Let them follow the arrows, one after the other. From two stools, Mira moves to the wagon (6), then Joss follows (7), and there they stay. Joss first ends at the same place. From Mira at the backdrop and Joss at the wagon, it depends on who moves first: if she does, they end at 7. If he does, they end at 11.</Prose>
<Prose>Teams are one kind of game. In a <strong>contest</strong>, what one gains the other loses. Between the two lie <strong>mixed</strong> games, with some common and some opposed interests, such as traffic or trade. Does every game have a pair of acts that holds still?</Prose>

<H2>{"3. The side door"}</H2>
<Prose>A child without a ticket wants to see the play. There are two ways in. From the side door the whole stage is visible, worth 1. From a window it is partly hidden, worth 0.6. One usher can guard one of the two. If they meet, the child is sent away with 0. The usher loses what the child gains.</Prose>
<Prose>Suppose the child always takes the door. Then the usher stands at the door. Then the child takes the window, the usher moves to the window, and the child is back at the door. No pair of fixed choices holds still.</Prose>
<Prose>The way out is to choose by chance. Let the usher guard the door with chance <M>{"y"}</M>. Going to the door then pays the child <M>{"1 - y"}</M> on average, and going to the window <M>{"0.6\\,y"}</M>:</Prose>
<CrossingFigure />
<Prose>Left of the crossing the child does better at the door, right of it at the window. The usher wants the higher of the two lines to be as low as possible, and that is where they cross: <M>{"1 - y = 0.6\\,y"}</M>, so <M>{"y = 0.625"}</M>, and the child gets 0.375. In the same way the child finds the chance <M>{"x"}</M> of the door that leaves the usher nothing to exploit: <M>{"0.6\\,(1 - x) = x"}</M>, so <M>{"x = 0.375"}</M>.</Prose>
<Prose>Choosing by chance is called a <strong>mixed</strong> strategy. (It has nothing to do with the mixed games of section 2.) These two mixed habits are an equilibrium. The number 0.375 is the <strong>value</strong> of the contest: the child can secure it against any usher, and the usher can keep any child down to it.</Prose>
<Prose>Did you expect the child to go to the better door more often? It goes there <em>less</em> than half the time. The door is worth more, so it is guarded more.</Prose>
<Prose>Nash proved that every finite table game has at least one equilibrium, if mixed habits are allowed. How the usher and the child might <em>find</em> it is another matter.</Prose>
<Branch title="several tries, and two learners that circle" next="4. Two learners, one poor habit">
<H3>{"Several tries"}</H3>
<Prose>Now let a child who is caught try again, but with one try fewer. With <M>{"h"}</M> tries left, being met is worth <M>{"v_{h-1}"}</M> instead of 0. So each number of tries has its own small table, and we can solve them backwards, starting from <M>{"v_0 = 0"}</M>:</Prose>
<Equation>{"v_h = \\text{val}\\begin{pmatrix} v_{h-1} & 1\\\\ 0.6 & v_{h-1}\\end{pmatrix}"}</Equation>
<Prose>Here <M>{"\\text{val}"}</M> is the value of the contest with this table, rows for the child and columns for the usher. It stands where the Bellman equation of an MDP has a maximum.</Prose>
<Table caption="The side door with several tries." headings={['tries left', 'value for the child', 'child takes the door', 'usher guards the door']} rows={[['1', '0.375', '0.375', '0.625'], ['2', '0.540', '0.265', '0.735'], ['3', '0.593', '0.115', '0.885']]} />
<Prose>With more tries the value creeps up to 0.6, which is what an unguarded window pays. Shapley introduced such games and this backward step in 1953. <strong>Minimax-Q</strong> (Littman, 1994) learns the same values from play, by putting <M>{"\\text{val}"}</M> into the target of Q-learning. It needs two agents with exactly opposed rewards. For larger tables, <M>{"\\text{val}"}</M> is a linear program, an example of <a href={duality}>duality</a>.</Prose>
<H3>{"Two learners that circle"}</H3>
<Prose>Let both adjust their chances a little at every step, each uphill on its own average pay. Both start near the balance, at 0.5.</Prose>
<CirclingFigure />
<Prose>They do not settle. After 500 steps their distance from the balance is 0.154, after 5,000 it is 0.242, and after 20,000 it is 0.400. Their <em>average</em> habit over all those steps is close to it: 0.376 and 0.629. Two networks trained against each other can circle in the same way, and <a href={gan}>GAN Fundamentals</a> explains why. What to do about it is the subject of <a href={selfplay}>Self-Play & Population-Based Training</a>.</Prose>
</Branch>
<Prose>Here is the program behind sections 1 to 3, with its output.</Prose>
<Program file="games.py" />
<Output file="games.py: output">{outputs.games}</Output>

<H2>{"4. Two learners, one poor habit"}</H2>
<Prose>Back to the shared reward and the dark stage. Give Mira three numbers, one for each of her acts, and let her keep a running average of the reward she got with it. Joss does the same. Neither knows what the other did. They are <strong>independent learners</strong>.</Prose>
<Prose>At the beginning both try everything. What does Mira see, on average, from a partner who does each job a third of the time?</Prose>
<ShadowFigure />
<Prose>The backdrop is part of the best pair, and it looks worst of all. The wagon is little better. A stool hurts nobody, so it wins. For Joss it is the same: −6.33, −7.67 and 3.67. So both begin with stools. The good act stands in the shadow of what happens when the partner does something else. This is called <strong>relative overgeneralisation</strong>.</Prose>
<Prose>But section 2 said that two stools do not hold still. The wagon is better against a partner with a stool. Why do they not climb on from there?</Prose>
<Prose>Because the partner still explores. With <M>{"\\varepsilon"}</M>-greedy choices, a hand takes its best act most of the time and, with chance <M>{"\\varepsilon"}</M>, any of the three. Against such a Joss, the wagon risks −30 again and again. Call a pair of habits <strong>steady</strong> if each hand’s favourite act is the best one against the other hand’s favourite <em>with its exploration</em>. In this lab the two take turns to improve.</Prose>
<HabitLab />
<Prose>From two stools they rest at 7 when <M>{"\\varepsilon"}</M> is small, at 6 from 0.09 to 0.11, and at 5 from 0.12 on. (At exactly 0.12 the wagon and the stool are level for Mira, and she stays where she is.) The pairs worth 6 and 5 are no equilibria of the table. They are equilibria of the game <em>with the exploration in it</em>. If they begin at the backdrop they stay there, up to an <M>{"\\varepsilon"}</M> of about 0.52.</Prose>
<Prose>This answers the question from the beginning. Mira learned the right answer to a partner who was still trying things out, and so did Joss. Those two right answers hold each other in place.</Prose>
<Prose>Do real learners behave like this? We ran 2,000 pairs of independent learners for 3,000 rounds each, with step size 0.1. To compare, a single mind had one table for all nine pairs and chose both acts:</Prose>
<Program file="dark_change.py" />
<Output file="dark_change.py: output">{outputs.dark}</Output>
<Prose>With <M>{"\\varepsilon = 0.1"}</M> only 122 of 2,000 independent pairs end at the backdrop, and most end with two stools. By the arrows of the lab they should climb on to the pair worth 6. But beside a Joss with stools, Mira’s wagon and stool differ by only 0.17 on average, and with step size 0.1 a single fall moves her average for the wagon by about 3.5.</Prose>
<Prose>The single mind never ends with stools. With <M>{"\\varepsilon = 0.1"}</M> most of its runs stop at 7. The two hands stray to the backdrop in the same round only about once in 900 rounds, and one such try moves its value only a tenth of the way to 11. With more exploration all 2,000 runs find 11. The third learner in the table builds its team value as a sum. We come to it in section 6.</Prose>
<Prose>One mind for all is no general way out. It needs everybody’s view at the moment of acting, and its table grows quickly: ten agents with three acts each have <M>{"3^{10}"}</M> = 59,049 joint acts. In 1998 Claus and Boutilier also tried learners that keep a value for each joint act but choose only their own, guessing the partner’s act from how often it occurred. On this kind of game those did little better than independent ones.</Prose>
<Prose>So part of the trouble is this: Mira gets one number for what <em>two</em> people did. Can we tell how much of it was her work?</Prose>

<H2>{"5. Whose work was it?"}</H2>
<Prose>Take a simpler evening. Each of <M>{"n_{\\text{ag}}"}</M> hands puts one prop in its place and gets it right half the time. The team’s reward is the number of right props. How well does the reward tell Mira whether she was right?</Prose>
<Prose>On average it tells the truth: her good act raises it by 1. But everybody else’s luck is added to it. The correlation between her own act and the reward is <M>{"1/\\sqrt{n_{\\text{ag}}}"}</M>. That is 0.71 for two hands, 0.45 for five and 0.14 for fifty. This is the <strong>credit assignment problem</strong> of teams. (The word is also used for an act whose reward comes many steps later.)</Prose>
<Prose>One remedy asks: <em>what would the team have got if everybody else had done just what they did, and I had acted as I usually do?</em> With a value <M>{"q(s, \\mathbf{a})"}</M> for the joint act, that is</Prose>
<Equation>{"\\begin{aligned}\\hat A^{\\text{Mira}} ={}& q\\big(s, (a^{\\text{Mira}}, a^{\\text{Joss}})\\big)\\\\ &- \\sum_{a} \\pi^{\\text{Mira}}(a)\\; q\\big(s, (a, a^{\\text{Joss}})\\big)\\end{aligned}"}</Equation>
<Prose>The sum runs over Mira’s acts. Joss’s act stays as it was. This is <strong>counterfactual credit</strong>, and it is the idea of <strong>COMA</strong> (Foerster and others, 2018). In the evening with the props, the others’ luck now cancels completely.</Prose>
<Prose>On the dark stage, let both still do each job a third of the time, and say Joss was at the wagon. Mira’s usual result beside him is (−30 + 7 + 0)/3 = −7.67. So the wagon gets a credit of 7 + 7.67 = 14.67, the backdrop −30 + 7.67 = −22.33, and the stool 7.67.</Prose>
<FlowCheck prompt="What is the counterfactual credit when there is only one agent?"><Prose>The ordinary <a href={gae}>advantage</a>: the value of the act minus the average value of the policy’s acts. The second term is a baseline. It does not depend on the agent’s own act, so it leaves the average policy gradient as it was.</Prose></FlowCheck>
<Prose>This credit needs a value for joint acts. Another idea is to build the credit into the value from the start.</Prose>

<H2>{"6. One team value from separate scores"}</H2>
<Prose>Give each hand its own score <M>{"U^i(o^i, a^i)"}</M>, computed from its own view <M>{"o^i"}</M> and its own act. Here <M>{"i"}</M> stands for Mira or Joss. Then combine the scores into one team value <M>{"Q_{\\text{tot}}"}</M>, and train that on the team’s reward.</Prose>
<Prose>Why would one do this? Because of the maximum. Q-learning needs the best joint act, and there may be thousands. But suppose <M>{"Q_{\\text{tot}}"}</M> never falls when one of the scores rises. Then each hand can pick the act with its own highest score, and together those acts have a highest <M>{"Q_{\\text{tot}}"}</M>. Nobody needs to ask the others, neither in training nor at the show. A <M>{"U^i"}</M> alone is not a value, only a score that helps to choose.</Prose>
<Prose>Two ways to combine are well known:</Prose>
<ul>
<li><strong>VDN</strong>, value decomposition networks (Sunehag and others, 2017), adds the scores: <M>{"Q_{\\text{tot}} = U^{\\text{Mira}} + U^{\\text{Joss}}"}</M>.</li>
<li><strong>QMIX</strong> (Rashid and others, 2018) feeds them to a small mixing network whose weights cannot be negative. Those weights are produced from the full state. So the mix can bend, and it can change from state to state, but it always rises with each score.</li>
</ul>
<Prose>What does each form allow? Draw the team’s value with one line for each act of Mira:</Prose>
<OrderFigure />
<Prose>In a sum, changing her act adds the same amount whatever Joss does. In a monotone mix the amount may depend on him, but the <em>order</em> of her acts may not. On the dark stage the order does depend on him: with Joss at the backdrop her best act is the backdrop, with Joss at the wagon it is her worst. Neither form can hold this table.</Prose>
<Prose>What do they do instead? They fit it as well as they can, and then choose by the fit. Type any table of your own.</Prose>
<MixLab />
<Prose>With all nine pairs equally frequent, both forms pick the two stools. The best sum misses by 175.1 on average, squared, and the best mix by 110.8.</Prose>
<Branch title="which data, which fit, and why the values matter" next="7. A critic that sees everything">
<H3>{"It depends on the data"}</H3>
<Prose>A learner does not see all pairs equally often. Let both hands favour the backdrop and explore with chance <M>{"\\varepsilon"}</M>. Now the pair worth 11 carries most of the weight:</Prose>
<Table caption="What the best fit chooses when the data come from around the pair worth 11." headings={['ε of both hands', 'best sum', 'best monotone mix']} rows={[['0.10', 'picks 11', 'picks 11'], ['0.25', 'picks 11', 'picks 11'], ['0.30', 'picks 11', 'no single pick: four pairs, worth 11, 0, 0 and 5'], ['all pairs equally often', 'picks 5', 'picks 5']]} />
<Prose>So “QMIX fails on this game” is too strong. The form cannot hold the table. How far the hands stray decides what it still holds on to. The mix gives up earlier than the sum here, because it has the freedom to fit other parts of the table better.</Prose>
<Prose>There can also be several best fits. For “do the same” (1 if both choose alike, 0 if not), equally good mixes favour different pairs. <strong>Weighted QMIX</strong> (Rashid and others, 2020) starts from both observations, and gives more weight to joint acts that are better than the present estimate.</Prose>
<H3>{"A right choice with a wrong value"}</H3>
<Prose>Take the table 0, 1 / 1, 8 from the QMIX paper. The best sum values the good pair at 6.5 instead of 8. It still picks that pair. But let the team choose one step earlier between this table and a sure 7. The sum goes for the sure 7. The mix holds the table exactly, and goes for 8. This is the paper’s own two-step game. Its trained networks gave 6.51 and 8.00.</Prose>
<H3>{"What a form can hold is not what training finds"}</H3>
<Prose>We did not train a VDN or QMIX network. The tables show which team values each form <em>can</em> hold, not how well it learns. The textbook of Albrecht, Christianos and Schäfer (2024, figure 9.15) prints trained networks on this very table, with even exploration. VDN ended at the pair worth 5. QMIX ended at a pair worth 6, with a fit that is worse than the best possible one.</Prose>
<Program file="factorise.py" />
<Output file="factorise.py: output">{outputs.factorise}</Output>
</Branch>
<Prose>Both forms buy an easy maximum by giving up some team values. The other way keeps the full value, and uses it only while training.</Prose>

<H2>{"7. A critic that sees everything"}</H2>
<Prose>An <a href={gradients}>actor-critic</a> method has two parts. The actor chooses. The critic only judges, and only during training. So the critic may read things that the actor will never see:</Prose>
<RehearsalFigure />
<Prose>This is <strong>centralised training with decentralised execution</strong>. Three well-known methods differ in what the critic reads and what it returns:</Prose>
<Table caption="Three critics that see more than the actors. In all three, each actor reads only its own view." headings={['Method', 'The critic reads', 'It returns', 'Made for']} rows={[['MADDPG (Lowe and others, 2017)', 'the views and acts of all agents', 'a value for the joint act; one critic per agent, each with its own reward', 'teams, contests and mixed games; based on DDPG'], ['COMA (Foerster and others, 2018)', 'the state and all acts', 'counterfactual credit, section 5', 'teams whose agents pick from a finite list of acts'], ['MAPPO (Yu and others, 2022)', 'the state, without the acts', 'one value for advantages', 'teams; based on PPO']]} />
<Prose>What does the wider view change? Take three questions one at a time.</Prose>
<Prose><strong>Are old steps still true?</strong> With all acts in the input, yes: that was the third point of section 1. MADDPG uses it for its replay buffer. But the critic’s target still moves. It looks ahead to everybody’s <em>next</em> act, and those change as the others learn. A critic without the acts, as in MAPPO, does not even have the first property. It is trained on fresh steps instead.</Prose>
<Prose><strong>Does it give better advice on average?</strong> Suppose every critic is exactly right. On the dark stage we can then add up the average push that each kind of signal gives to Mira’s policy, and how much the push varies from round to round:</Prose>
<Table caption="Exact critics on the dark change. Variance: summed over the push on Mira’s three acts." headings={['Signal for Mira', 'average push on backdrop, wagon, stool (both even)', 'variance, both even', 'variance, both 0.9 at the wagon']} rows={[['own value', '−0.963, −0.741, 1.704', '12.3', '55.4'], ['own value minus its average', 'the same', '4.4', '71.7'], ['joint value', 'the same', '146.1', '66.4'], ['joint value minus counterfactual average', 'the same', '121.1', '99.5']]} />
<Prose>The average push is identical. All four push Mira towards the stool. So a critic that sees everything does not by itself lead a team out of the corner. And its signal is noisier, because it follows Joss’s act of the moment, where the own value averages over it. Compare like with like: row 1 with row 3, row 2 with row 4. Lyu and others (2021) prove this for converged critics: the same average, and never less variance. Taking off an average does not always calm things either, as the last column shows.</Prose>
<Prose><strong>Then why use one?</strong> Because real critics are not exact. A critic that sees why the reward came can be right sooner. Whether that outweighs the noise has to be measured.</Prose>
<Prose>One warning about “everything”. The actor acts on what it <em>knows</em>, for instance on its notes from earlier steps. A critic that reads the whole stage but not those notes judges a policy it cannot fully see, and its values can be wrong on average. So the critic of our program also reads which pieces each hand has already seen.</Prose>
<Prose>The program for the numbers of sections 5 and 7:</Prose>
<Program file="credit.py" />
<Output file="credit.py: output">{outputs.credit}</Output>

<H2>{"8. At the show, only your own view"}</H2>
<Prose>There are two plays, and each evening one of them is on, with equal chances. Mira is told which. Joss has to bring the right set, and nobody tells him. The team gets 1 for the right set. How well can they do?</Prose>
<Prose>One mind with both views gets 1 every evening. But Joss acts alone. Whatever he learned, his act tonight cannot depend on something that never reaches him. The best team gets 0.5. A critic that knows the play does not change that. It improves the <em>lesson</em>, not the <em>evening</em>.</Prose>
<Prose>Now give Mira a red and a blue card to hold up where Joss can see it. The cards mean nothing yet, but the two can learn a code, and then they get 1 every evening. So the missing thing was a way for the news to travel. Problems like this, one team and separate views, are called Dec-POMDPs. What a single agent can do with an incomplete view is the subject of <a href={partial}>Partial Observability</a>.</Prose>
<H3>{"When one of them leaves first"}</H3>
<Prose>On another evening Mira’s work is done after the first step, and she goes home. Joss goes on. Each of the first three steps costs the team 1, and the fourth pays 10. How good was Mira’s last act?</Prose>
<LeavingFigure />
<Prose>With <M>{"\\gamma = 0.9"}</M>, the team’s returns from steps 4, 3 and 2 are 10, then −1 + 0.9 · 10 = 8, then −1 + 0.9 · 8 = 6.2. So the target for step 1 is −1 + 0.9 · 6.2 = 4.58.</Prose>
<Prose>A program that stores her exit as the end of an episode gets −1. It teaches her that leaving a job well done is worth nothing. Three masks keep the cases apart:</Prose>
<Table caption="Three masks for a team with one shared reward." headings={['Mask', 'What it says', 'What it does']} rows={[['terminated', 'the team’s evening has ended', 'no value after this step'], ['truncated', 'we stopped watching from outside', 'keeps the value of the last observation of this evening; sums end here'], ['acts', 'this agent had an act in this step', 'steps without an act teach the actor nothing; the critic still learns the team’s value']]} />
<Prose>The first two are explained in <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>. All three are written for one shared reward.</Prose>
<Prose>Libraries make the same distinction. PettingZoo’s parallel interface returns one terminated and one truncated flag for each agent, and its list of present agents may shrink during an episode. JaxMARL adds an entry <code>__all__</code> that says whether the episode has ended. The released MAPPO code keeps <code>active_masks</code>, for agents still in play, apart from <code>masks</code>, for the end of the episode. (Read on 25 December 2026.)</Prose>
<Program file="leaving.py" />
<Output file="leaving.py: output">{outputs.leaving}</Output>

<H2>{"9. The loop, line by line"}</H2>
<Branch title="the training program" next="10. Four teams on a small stage">
<Prose>This section explains the two programs behind section 10. The first is the stage. Its rules are told at the start of section 10.</Prose>
<Program file="strike_the_set.py" />
<Output file="strike_the_set.py: output">{outputs.strike}</Output>
<Prose>The second is the learner, <a href={ppo}>PPO</a>: collect a batch, compute advantages, make a few passes with the clipped ratio. Two switches are new, <code>shared</code> and <code>all_seeing</code>.</Prose>
<CodeBlock language="text" filename="one update">{`play NIGHTS nights:
    view[hand]    = own view of the hand + its label
    seen[hand]    = whole stage + both hands' notes + label    if all_seeing
                    view[hand]                                 otherwise
    action[hand]  ~ actor(view[hand])          # never reads "seen"
    value[hand]   = critic(seen[hand])
    reward        = one number for the team

advantage[hand], target[hand] = GAE(reward, value[hand], terminated of the team)
advantage = (advantage - mean) / spread    # over both hands' steps with an act

PASSES times, for each network:
    rows = both hands' rows    if shared, else the rows of its own hand
    actor:  clipped PPO loss with entropy bonus, on steps with an act
    critic: squared miss of target, on all steps of the team's night
    each network's gradient is cut to length 0.5 if it is longer`}</CodeBlock>
<Prose>With <strong>shared</strong> weights, one actor and one critic serve both hands. The advantages are centred and divided by their spread over both hands together, with shared and with separate weights.</Prose>
<Program file="team_ppo.py" />
<Prose>This is our small PPO, not a copy of MAPPO. We compared it with the released code (marlbenchmark/on-policy, commit de66d7a). The clipping range, the discounts, the entropy weight, one batch per pass and the use of the masks are the same. The released code also normalises the values and the inputs, clips the change of the value, uses a Huber loss, other starting weights and a recurrent layer by default, and makes 15 passes where we make 4. It cuts a network’s gradient at length 10 where we cut at 0.5, and it uses ReLU where we use tanh. Actor and critic have a step size each there, with the same default. Here one step size serves both.</Prose>
<Prose>The library route, not run here: PettingZoo for the interface, and EPyMARL (for PyTorch) or JaxMARL (for JAX) for the methods of this lesson. When we looked on 25 December 2026, PettingZoo’s newest release was 1.28.0 of 30 November 2026, and EPyMARL had been updated three days earlier. That update ends the habit, in its value-based methods and MADDPG, of treating a time limit from outside like a true ending.</Prose>
<Prose>The tests check parts that fail without an error message: an exit keeps the team’s value, a cut keeps the value of the last observation, and the all-seeing critic reads each hand’s notes.</Prose>
</Branch>

<H2>{"10. Four teams on a small stage"}</H2>
<Prose>Now both hands become networks. The show is over, and the stage has to be cleared. It has 3 × 5 cells. Mira starts at the left edge, Joss at the right, and two pieces stand on two other cells, drawn at random. A light piece needs one hand on its cell, and pays 1. A heavy piece needs both hands on its cell in the same step, and pays 3. Each step costs 0.1 until both are gone. After 12 steps the curtain rises, and that is a true ending.</Prose>
<Prose>Each hand sees both hands’ places, the clock and which pieces are left. It sees where a piece stands only once it has been within one cell of it, and then it keeps a note.</Prose>
<Prose>Three numbers help to read a score. The <strong>return</strong> is the sum of the rewards of a night. Hands that move at random get −0.58 on average. A simple rule by hand gets 3.51: go to a piece you have noted, otherwise walk towards the partner. It clears both pieces every night. If both hands were told everything, the best possible would be 3.55, so no team with separate views can pass that.</Prose>
<Prose>Two switches give four small PPO programs. The critic has only the hand’s own view, or it is all-seeing. And the hands have <strong>separate</strong> networks, or one actor and one critic with <strong>shared</strong> weights. A label tells a shared network which hand it is, so the two can still behave differently. Sharing brings something else with it: one shared network learns from the acts of both hands, and two separate networks from half each. With an own-view critic, these programs are independent PPO.</Prose>
<Prose>We trained each program 40 times, with 150 updates of 128 nights. Before the first 80 runs we fixed two questions. What does the all-seeing critic change, averaged over separate and shared networks? What does sharing change, averaged over both critics? The step size of each program was chosen from three values, on four other seeds.</Prose>
<Prose>The runs came in two batches of 80, and the second was not planned. In the first batch the all-seeing critic was ahead, but the interval ended close to 0. A review then trained 80 more teams with new seeds and found hardly any lead. So here are both batches, and all runs together:</Prose>
<RunsFigure />
<Table caption="The two questions: difference in return, 95% interval in brackets." headings={['Runs', 'all-seeing critic minus own view', 'shared minus separate']} rows={effectRows} />
<Table caption="Return after 150 updates, likeliest move, 2,000 nights per run. Each average leaves out the lowest and the highest quarter of the runs; in brackets the 95% interval." headings={['Program', 'step size', 'first batch', 'second batch', 'all 40 runs', 'lowest to highest run', 'runs that clear both pieces in 9 of 10 nights']} rows={armRows} />
<Prose>First, the plain fact: only 1 of the 160 runs reaches the hand rule, with 3.54 against 3.51. Untrained teams score about −1. The trained ones clear both pieces in 1,236 to 2,000 of 2,000 nights, and the hand rule always clears them.</Prose>
<ul>
<li><strong>The all-seeing critic</strong> is not settled. Over all runs it is ahead by 0.11, but the interval (0.02 to 0.20) only just misses 0, and the second batch alone has 0.05 (−0.07 to 0.15). Before we ran the second batch we had fixed a rule: an interval that ends within 0.02 of 0 settles nothing. Even the grouping matters at this size: the review computed the second batch in groups of ten teams, we in groups of twenty. The seeds were the same, but rounding differed, and with the review’s runs the interval over all 160 reaches 0. Whether the critic helps shared networks more is not settled either: 0.07 (−0.11 to 0.24).</li>
<li><strong>Sharing</strong> came out lower, by 0.13 over all 160 runs (0.04 to 0.22), each program at its own step size. The first batch alone did not show it: −0.02 (−0.18 to 0.10). We did not test what causes it.</li>
</ul>
<Prose>We ask two questions here, and two questions give chance two tries. With 97.5% intervals instead of 95%, the interval of the critic runs from 0.005 to 0.21 and that of sharing from −0.23 to −0.03.</Prose>
<Prose>The first batch alone would have told another story. It gave the critic a lead of 0.18 (0.02 to 0.30). Twenty runs per program were not enough for a difference of this size. An interval that ends close to 0 asks for more runs, not for a headline.</Prose>
<Prose>The shared programs learned faster at the start. After 25 updates of the final runs they stand at 2.13 and 2.28, the separate ones both at −0.26. That is easy to misread, because the shared ones also run with a step size ten times larger. The runs that chose the step sizes hold every program at the same three values, so they can help:</Prose>
<Table caption="Return after 25 updates, average of four runs each." headings={['Program', 'step size 0.001', 'step size 0.003', 'step size 0.01']} rows={[['separate, own view', '−0.37', '0.96', '1.61'], ['separate, all-seeing', '−0.29', '0.97', '1.86'], ['shared, own view', '−0.03', '1.59', '2.44'], ['shared, all-seeing', '−0.10', '1.74', '2.60']]} />
<Prose>In four tuning runs each, most of the gap goes with the step size: from 0.001 to 0.01 the separate programs gain about 2 as well. At equal step size, sharing is still ahead by 0.2 to 0.8. What stays open is why. One shared network learns from the acts of both hands and two separate ones from half each, so sharing and more data come together here.</Prose>
<Prose>Read these numbers with care. All four chosen step sizes lie at an edge of the three we tried. Afterwards we also ran the next value beyond each edge on the same four seeds, 0.0003 for separate and 0.03 for shared networks. It was worse each time, so no choice changes. When we chose the step sizes, both shared programs averaged 3.13 over four runs. In the final runs they reach 2.76 and 2.90. The best of several small averages often owes a part of its lead to luck, and that is why final runs need fresh seeds. The intervals cover the luck of the runs. They say nothing about other stages.</Prose>

<H3>{"What larger studies report"}</H3>
<Prose>One stage with 15 cells and two hands cannot rank methods. Larger studies disagree in an instructive way, so read each with its benchmark. SMAC is a set of small battles in the game StarCraft II, where each unit is an agent with its own view.</Prose>
<Table caption="Published comparisons. Different benchmarks, budgets and code: do not compare numbers across rows." headings={['Study', 'Tasks', 'What it reports']} rows={[['de Witt and others (2020)', 'SMAC maps', 'PPO with independent learners is as good as or better than the joint methods it was compared with, on several maps. With all-seeing critics in place of the own ones, it did substantially worse on some hard maps'], ['Yu and others (2022), MAPPO', 'SMAC with 6 runs per map; also particle worlds, football and the card game Hanabi', 'With and without the wide critic, PPO is highly similar on SMAC, and both do at least as well as QMIX on most maps, after an equally large search for settings. All are team tasks in which each agent picks from a finite list of acts, mostly with identical agents'], ['Papoudakis and others (2021)', '25 team tasks, 9 methods, 5 runs', 'No single winner. On sparse warehouse tasks the wide critic raised PPO’s return in most cases, for instance from 31.82 to 49.42 with four robots in the smallest one (table 3 there: the highest return during training, averaged over runs; 95% intervals ±10.71 and ±1.22), while VDN and QMIX did not learn these tasks. Methods without replay got ten times as many steps'], ['Ellis and others (2023), SMACv2', 'SMAC with random line-ups and starting places, 10 million steps, 3 runs', 'On many old maps, a policy that sees only its label and the clock does well. On the new ones it learned no good policy on any map. QMIX is generally ahead of MAPPO here and learns faster, with similar final results on several maps. MAPPO and the independent version are nearly equal. On the largest maps MAPPO was still improving at the end'], ['Tessera and others (2026)', '37 tasks in 5 suites', 'The authors report that policies without memory often match those with memory. (We read the abstract only.)']]} />
<Prose>Three lessons come out of these rows. First, a wide critic helped in some studies, changed little in others, and went with worse scores on some maps. Second, PPO with independent learners or with a wide critic is a strong baseline, if it is tuned with the same care. A new method has to beat it. Third, the benchmark decides a good deal. The two SMAC versions rank QMIX and MAPPO differently, and Papoudakis and others found that on the climbing game itself most methods end at the pair worth 7.</Prose>
<Prose>Even the same method on the same map is reported with very different success in different papers, as Gorsane and others (2022) found in 75 papers. So compare numbers only inside one study.</Prose>

<H2>{"11. Who was the score measured with?"}</H2>
<Prose>Go back to the two plays and the two cards. We trained 1,000 pairs, each on its own, with a small table for each hand. Every pair ended with a perfect score of 1. Now let Mira of one pair work with Joss of another.</Prose>
<Prose>Of all 999,000 meetings, 499,450 bring the right set every evening and 499,550 never do. The average is 0.50, which is what Joss would get by guessing. In 485 pairs red means the first play, in the other 515 it means the second. Both codes are perfect, and nothing in the task says which to use. This is the choice between equilibria from section 2.</Prose>
<Prose>So a score belongs to a <em>pair</em>. We call the score with the partner from the same training <strong>own play</strong>, and the score with partners from separate trainings <strong>cross-play</strong>. If the cards simply carried the names of the plays, one code would suggest itself, and the gap could close.</Prose>
<Prose>The teams of section 10 can take the same test. We gave it to the 80 teams of the first batch. For each of the four programs, let Mira of every run clear the stage with Joss of every run:</Prose>
<CrossFigure />
<Prose>With the partner from the same training they score 0.64 more than with partners from other runs of the same program (95% interval 0.60 to 0.68, average return over all four programs). Only 6 of the 80 Miras do better with some stranger than with their own partner. And this is a mild test: runs of one program share the code, the rewards and the way of learning. A person, or a team trained by somebody else, shares less.</Prose>
<Program file="summary.py" />
<Output file="summary.py: output">{outputs.summary}</Output>
<H3>{"Against an opponent"}</H3>
<Prose>In a contest the same warning is sharper, since the other side wants you to fail. Here are three children at the side door, each against three ushers:</Prose>
<Table caption="Average pay of the child, by its chance of taking the door." headings={['Child takes the door', 'usher always at the door', 'usher always at the window', 'usher half and half', 'worst case']} rows={[['never', '0.600', '0', '0.300', '0'], ['with chance 0.375', '0.375', '0.375', '0.375', '0.375'], ['always', '0', '1', '0.500', '0']]} />
<Prose>In a test against the third usher the child who always takes the door comes first. It is also the easiest one to stop.</Prose>
<UsherLab />
<Prose>How far the worst case lies below the value of the contest is the <strong>gap to the best answer</strong>, also called <strong>exploitability</strong>. It is 0 only for the balanced habit. To measure it for a trained policy, freeze the policy and train a new opponent against it. Littman did this in 1994 with a small game of football. His Q-learning players, trained against a random opponent or against each other, won none of their games against an opponent trained to beat them. His minimax-Q players won 35% and 37.5%.</Prose>
<Program file="cross_play.py" />
<Output file="cross_play.py: output">{outputs.cross}</Output>

<H2>{"12. Choose, check, repair"}</H2>
<Prose>Begin with two questions. <em>What may each agent read at the moment of acting?</em> That fixes the actor. <em>What may be read during training?</em> That fixes the critic or the mix. Then start with the plainest thing: independent PPO, with shared weights and a label if the agents have the same kind of body. Add a wide critic, a sum or a mix, and keep it only if it wins on your task with equal tuning.</Prose>
<Table caption="Signs, likely causes and a test for each." headings={['What you see', 'A likely cause', 'A test']} rows={[['The team settles on a safe, poor result', 'the good joint act is shadowed (section 4)', 'start one run at the good pair. If it stays there, the trouble is finding it'], ['Good in training, poor alone', 'the actor reads something it will not have', 'change the hidden part of the state and check that the act stays the same'], ['Scores swing for ever in a contest', 'two learners chase each other', 'freeze one side. If the other now settles, they were chasing'], ['One agent does nothing', 'the others earn the reward for it', 'measure the return with that agent replaced by random acts'], ['Replay hurts', 'old steps show old partners', 'use a smaller buffer or put the other acts in the critic'], ['Perfect at home, poor with others', 'a private code', 'cross-play between separate runs']]} />
<Prose>And the backdrop? Each of them learned a true thing about a partner who was still learning, so neither ever saw the backdrop go well. Rehearsing together and trying it at the same moment often enough would have shown it to them.</Prose>
<Prose>Training together is no guarantee, though. On our small stage 159 of 160 trained teams stayed below a simple rule written by hand. So keep such a rule beside every learned team.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The narrow bridge — core"}</H3>
<Prose>Two buses meet at a bridge with one lane. Each driver goes or waits. If both go, both lose 10. If one goes, that driver gains 3 and the other gains 1. If both wait, nobody gains. Find every equilibrium, with mixed habits too. How often do the buses crash in the mixed one? Which trouble does a timetable remove, and does it need punishments to work?</Prose>
<details><summary>Hint</summary><Prose>In the mixed equilibrium, going and waiting must pay a driver the same. Write both in terms of the <em>other</em> driver’s chance of going.</Prose></details>
<details><summary>Solution</summary><Prose>In fixed choices: the first goes and the second waits, or the other way round. A driver who changes alone falls from 3 to 0, or from 1 to −10.</Prose><Prose>Mixed: let the other go with chance <M>{"y"}</M>. Going pays −10<M>{"y"}</M> + 3(1 − <M>{"y"}</M>), waiting pays <M>{"y"}</M>. They are equal at <M>{"y = 3/14 = 0.214"}</M>. Both go at once with chance 0.214² = 0.046, about one meeting in 22. Each driver gains 0.214 on average, less than the <em>worse</em> place in either fixed equilibrium.</Prose><Prose>A timetable says which of the two fixed equilibria is meant. It needs no punishment: once a driver believes that the other follows it, following it is the best response.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The baker’s old notes — core"}</H3>
<Prose>Two bakers share an oven that is hot or cold. When it is hot, Ada bakes and earns 4 with every batch. It is hot again next time only if Ben tends the fire meanwhile. When it is cold, Ada tends it herself, earns 0, and it is hot next time. <M>{"\\gamma = 0.5"}</M>. In her notes Ben tended the fire 9 times out of 10. This month he does it 2 times out of 10. What is a hot oven worth to Ada under each habit? In a stored step (oven, her act, reward, next oven), which entry can no longer be trusted?</Prose>
<details><summary>Hint</summary><Prose>Write one equation for the hot oven and one for the cold oven, and put the second into the first.</Prose></details>
<details><summary>Solution</summary><Prose>Let Ben tend with chance <M>{"p"}</M>. Then <M>{"v_{\\text{hot}} = 4 + 0.5\\,[p\\,v_{\\text{hot}} + (1-p)\\,v_{\\text{cold}}]"}</M> and <M>{"v_{\\text{cold}} = 0.5\\,v_{\\text{hot}}"}</M>. So <M>{"v_{\\text{hot}} = 4 / (0.75 - 0.25\\,p)"}</M>: 7.62 for 0.9 and 5.71 for 0.2.</Prose><Prose>The reward of 4 depends only on the oven and her act, so it is still right. The next oven depends on Ben, so its frequencies in the notes are those of the old Ben. If the notes also said whether Ben tended the fire, each step would be true again, and she would only have to weigh them by his new habit.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Sum, mix or neither? — core"}</H3>
<Prose>Three tables, rows for one agent and columns for the other: (a) 2, 5 / 4, 7. (b) 0, 3 / 3, 3. (c) 4, 0 / 0, 3. Which can be written as a sum of two scores, which only as a monotone mix, and which as neither? For (c), compute the best sum when all four pairs are equally frequent, and say which pair it leads to.</Prose>
<details><summary>Hint</summary><Prose>Compare the gain from changing the row in the two columns. For the best sum with equal weights, add the row average and the column average and subtract the average of all.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The second row is 2 better in both columns: a sum. (b) The second row is 3 better in one column and 0 in the other. The gain differs, but it is never negative: a mix, no sum. (c) The second row is 4 worse in one column and 3 better in the other. The order turns round: neither.</Prose><Prose>For (c) the row averages are 2 and 1.5, the column averages too, and the overall average is 1.75. The best sum is 2.25, 1.75 / 1.75, 1.25. It leads to the pair worth 4, which is the best one. All its values are wrong, and its choice is right. The best monotone mix cannot hold (c) either, and leads to the same pair.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The credit without a trend — core"}</H3>
<Prose>Two warehouse robots share one reward. Robot A learns with a counterfactual credit. During training its habit wanders up and down without a trend, although its two acts are clearly not equally good. In the present state, A carries (0) or sweeps (1), and so does B. The value of a joint act is 6 if both carry, 1 if A carries and B sweeps, 2 if A sweeps and B carries, and 3 if both sweep. A does each act half the time. B carries with chance 0.25. This is the code:</Prose>
<CodeBlock language="python" filename="credit_of_a.py">{`def credit(q, policy_a, policy_b, a, b):
    """q[a, b]: value of the joint act. Credit of robot A for its act a, while B did b."""
    usual = (policy_b * q[a]).sum()
    return q[a, b] - usual`}</CodeBlock>
<Prose>For each act of A, compute the average credit over B’s acts, first as the code does it and then as it should be. Explain the wandering, repair the code, and write a test that tells the two versions apart.</Prose>
<details><summary>Hint</summary><Prose>Which robot’s acts does <code>usual</code> average over? Compare it with the formula of section 5.</Prose></details>
<details><summary>Solution</summary><Prose>The code holds A’s own act fixed and averages over B’s acts. So it measures B’s luck and not A’s work. When A carries, <code>usual</code> is 0.25 · 6 + 0.75 · 1 = 2.25. The credit is 3.75 if B carries and −1.25 if B sweeps, on average 0.25 · 3.75 − 0.75 · 1.25 = 0. When A sweeps, it is −0.75 and 0.25, on average 0 again. Every act gets 0 on average, so only chance moves the habit.</Prose><Prose>It should hold B’s act fixed and average over A’s acts: that is 4 if B carries and 2 if B sweeps. Carrying then gets 2 and −1, on average 0.25 · 2 − 0.75 · 1 = −0.25. Sweeping gets −2 and 1, on average +0.25. A is pushed towards sweeping, and with this B that is right: sweeping is worth 2.75 on average and carrying 2.25.</Prose><Prose>A test: for each act of B, the credits of A’s acts, weighted by A’s own habit, must add to 0.</Prose><CodeBlock language="python" filename="test_credit.py">{`import numpy as np

q = np.array([[6.0, 1.0], [2.0, 3.0]])
policy_a, policy_b = np.array([0.5, 0.5]), np.array([0.25, 0.75])
for b in (0, 1):
    mean = sum(policy_a[a] * credit(q, policy_a, policy_b, a, b) for a in (0, 1))
    assert abs(mean) < 1e-9`}</CodeBlock><Prose>The printed code fails it with 1.5 for the first act of B. The repair is one line: <code>usual = (policy_a * q[:, b]).sum()</code>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two drones, three proposals — core"}</H3>
<Prose>Two drones survey a field for a shared reward of −2, −2 and 12 in three steps. Then the survey is finished. Drone A lands during step 1. <M>{"\\gamma = 0.8"}</M>. For its last act, three colleagues propose these targets: −2, 4.08 and 10. Which is right, and what did the other two do? Then two changes: (a) The recording stops from outside after step 2, and the critic values the last observation at 11. (b) Each drone has its own contract instead. A gets 5 in the step in which it lands, and nothing afterwards.</Prose>
<details><summary>Hint</summary><Prose>Ask each time whose reward goes on after the landing.</Prose></details>
<details><summary>Solution</summary><Prose>Right is 4.08: from step 3 it is 12, from step 2 −2 + 0.8 · 12 = 7.6, from step 1 −2 + 0.8 · 7.6 = 4.08. The first colleague stored the landing as the end of the survey. The third added the final reward to the last act without discount and without the step between.</Prose><Prose>(a) From step 2 it is −2 + 0.8 · 11 = 6.8, from step 1 −2 + 0.8 · 6.8 = 3.44. The cut keeps a value, and the landing still ends nothing.</Prose><Prose>(b) Now the target is 5. A’s own reward really stops with its landing, so for A this <em>is</em> an ending. The same landing needs a different mask, because the reward belongs to somebody else.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. “Ready for human partners” — core"}</H3>
<Prose>Five runs of one program trained a team of two cooks. The report says: “9.1 of 10 points. Ready for human partners.” You ask for the scores of each first cook with each second cook:</Prose>
<Table caption="Points. Rows: first cook of a run. Columns: second cook of a run." headings={['First cook', 'run 1', 'run 2', 'run 3', 'run 4', 'run 5']} rows={[['run 1', '9.0', '2.1', '8.9', '9.2', '2.4'], ['run 2', '1.9', '9.3', '2.2', '2.0', '9.0'], ['run 3', '9.1', '2.3', '9.2', '8.8', '2.0'], ['run 4', '8.7', '2.2', '9.0', '9.1', '1.8'], ['run 5', '2.5', '9.1', '1.9', '2.1', '8.9']]} />
<Prose>Where does the 9.1 come from? What is the average with partners from other runs? What pattern do you see, and what would you test before the claim is made?</Prose>
<details><summary>Hint</summary><Prose>Write down, for each first cook, which second cooks it can work with.</Prose></details>
<details><summary>Solution</summary><Prose>9.1 is the average of the diagonal, own play. The 20 other cells average 4.86.</Prose><Prose>That average hides two groups. Runs 1, 3 and 4 understand each other, and so do runs 2 and 5. Inside a group strangers score 8.98 on average, across groups 2.12. The program finds one of two habits, and then all depends on whether the partner has the same.</Prose><Prose>A person may have either habit, or a third. The claim needs partners who had no part in the training: people, or at least agents from other programs, with the lowest scores reported and not only the average. Five runs are also few to say how often each habit appears.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The penalty game — main task"}</H3>
<Prose>Here is another table by Claus and Boutilier. Both hands have three acts. Both at the first or both at the third pays 10. Both in the middle pays 2. One at the first and the other at the third pays <M>{"k"}</M>, a penalty of 0 or less. All other pairs pay 0. For <M>{"k"}</M> = 0, −10, −30 and −100, find by hand up to which <M>{"\\varepsilon"}</M> a good corner is steady, and up to which <M>{"\\varepsilon"}</M> the middle is. Then let independent learners play at several values of <M>{"\\varepsilon"}</M>, at least 200 runs each, and count how many end in a good corner. You have succeeded when your two borders for each <M>{"k"}</M> agree with a search by program, and when you can say in which cases a steady corner is still missed.</Prose>
<details><summary>Hint</summary><Prose>With a partner who favours the first act, that act has chance <M>{"1 - 2\\varepsilon/3"}</M> and each other act <M>{"\\varepsilon/3"}</M>. Compare your three averages. The same program works for any table: only the nine numbers change.</Prose></details>
<details><summary>Solution</summary><Prose>Against a partner who favours the first act, that act averages <M>{"10(1 - 2\\varepsilon/3) + k\\,\\varepsilon/3"}</M> and the middle <M>{"2\\varepsilon/3"}</M>. The corner is steady up to <M>{"\\varepsilon = 30/(22 - k)"}</M>. Against a partner who favours the middle, the middle averages <M>{"2(1 - 2\\varepsilon/3)"}</M> and a corner <M>{"(10 + k)\\,\\varepsilon/3"}</M>. The middle is steady up to <M>{"\\varepsilon = 6/(14 + k)"}</M>, and always if <M>{"k"}</M> is −14 or lower. Borders above 1 mean “always”. At a border itself the two acts are level.</Prose><Output file="penalty_game.py: output">{outputs.penalty}</Output><Prose>A steady corner can still be missed. With <M>{"k = -30"}</M> and <M>{"\\varepsilon = 0.4"}</M> the corner is steady, yet only 16 of 2,000 runs end there. Steady means that a pair which is there stays there. It does not say that anybody arrives. While both hands still try everything, the first act averages (10 + 0 − 30)/3 = −6.67 and the middle 0.67. More exploration is not always better either: with <M>{"k = -10"}</M> the count rises from 1,025 to 1,847 and then falls to 706.</Prose><Prose>The program is <a href={files + 'penalty_game.py'}>penalty_game.py</a>. It uses the learner of section 4 with a new table.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://www.marl-book.com/">Albrecht, Christianos and Schäfer (2024), Multi-Agent Reinforcement Learning: Foundations and Modern Approaches</a>, MIT Press, free from the authors. Chapter 4 on kinds of solution after section 3 of this lesson, chapter 9 on deep methods after section 7. It also covers what we left out: correlated equilibrium, repeated games, learning without regret and models of other agents.</li>
<li><a href="https://arxiv.org/abs/2006.07869">Papoudakis and others (2021), Benchmarking Multi-Agent Deep Reinforcement Learning Algorithms in Cooperative Tasks</a>. Read it after section 10 for a broad comparison with its settings laid open. We read it in part, with its result tables.</li>
<li><a href="https://arxiv.org/abs/2003.02979">Hu and others (2020), “Other-Play” for Zero-Shot Coordination</a>. The start of it shows, with ten levers, why partners who trained apart fail together. Read it after section 11.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Littman (1994), Markov Games as a Framework for Multi-Agent Reinforcement Learning, ICML: stochastic games for learners, minimax-Q and the test against trained challengers. All but the last page read.</li>
<li>Claus and Boutilier (1998), The Dynamics of Reinforcement Learning in Cooperative Multiagent Systems, AAAI: the climbing game. In our table Mira is their agent B and Joss their agent A. Sections 1 to 5 read.</li>
<li>Tan (1993), Multi-Agent Reinforcement Learning: Independent vs. Cooperative Agents, ICML: sharing what is seen, learned or experienced speeds learning, and has a cost. Abstract, introduction and task description read.</li>
<li><a href="https://arxiv.org/abs/1706.05296">Sunehag and others (2017), Value-Decomposition Networks for Cooperative Multi-Agent Learning</a>. Method sections read.</li>
<li><a href="https://arxiv.org/abs/1803.11485">Rashid and others (2018), QMIX</a>, and <a href="https://arxiv.org/abs/2006.10800">Rashid and others (2020), Weighted QMIX</a>. Methods and the two-step game read.</li>
<li><a href="https://arxiv.org/abs/1706.02275">Lowe and others (2017), Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments</a>: MADDPG. Section 4 read.</li>
<li><a href="https://arxiv.org/abs/1705.08926">Foerster and others (2018), Counterfactual Multi-Agent Policy Gradients</a>: COMA. The passages on credit read.</li>
<li><a href="https://arxiv.org/abs/2102.04402">Lyu, Xiao, Daley and Amato (2021), Contrasting Centralized and Decentralized Critics in Multi-Agent Reinforcement Learning</a>. The comparison of average and variance read.</li>
<li><a href="https://arxiv.org/abs/2103.01955">Yu and others (2022), The Surprising Effectiveness of PPO in Cooperative, Multi-Agent Games</a>, with <a href="https://github.com/marlbenchmark/on-policy">its code</a>. Text read in part; four files of the code.</li>
<li><a href="https://arxiv.org/abs/2011.09533">de Witt and others (2020), Is Independent Learning All You Need in the StarCraft Multi-Agent Challenge?</a> Abstract, sections 5.2 and 5.3, parts of section 6 and the conclusion read.</li>
<li><a href="https://arxiv.org/abs/2212.07489">Ellis and others (2023), SMACv2</a>. Read in part.</li>
<li><a href="https://arxiv.org/abs/2209.10485">Gorsane and others (2022), Towards a Standardised Performance Evaluation Protocol for Cooperative MARL</a>. Abstract and the passage on QMIX read.</li>
<li><a href="https://arxiv.org/abs/2602.20804">Tessera and others (2026), Probing Dec-POMDP Reasoning in Cooperative MARL</a>. Abstract read.</li>
<li><a href="https://pettingzoo.farama.org/api/parallel/">PettingZoo, Parallel API</a>, <a href="https://github.com/bold-lab-ai/JaxMARL">JaxMARL</a> and <a href="https://github.com/uoe-agents/epymarl">EPyMARL</a>, opened on 25 December 2026.</li>
<li>Shapley (1953) and Nash (1950) are credited after Littman and after the textbook above; we did not read the originals.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now fix the others’ habits and compute the MDP that one agent faces; find best responses and equilibria in a table, and mixed habits in a small contest; explain how a partner’s exploration keeps a team at a poor pair; compute counterfactual credit; say whether a sum or a monotone mix can hold a table; say what a critic that sees everything changes, and what it cannot give; keep an exit apart from an ending; and ask, for every score, who the partner was.</Prose>
<Prose>Where this leads: in a contest, somebody has to provide the opponents. <a href={selfplay}>Self-Play & Population-Based Training</a> asks where the next opponent should come from. <a href={landmark}>Landmark RL Systems</a> adds search, for games in which players take turns. In finance, Multi-Agent RL & Market Simulation (planned) puts many learning traders into one market. When a wrong act can do harm, to a partner or to anybody else, <a href={safe}>Safe RL & Constrained MDPs</a> shows how to put a limit on that harm.</Prose>
</section>
</div> };
