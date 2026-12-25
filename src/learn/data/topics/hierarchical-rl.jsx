import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AgreeFigure, EndingFigure, FieldsFigure, NotebookFigure, RelabelFigure, ShareFigure, SolvedFigure, ThreeWaysFigure } from '../../components/lesson-labs/hierarchical-rl-reading-flow/HrlFigures.jsx';
import { ArrivalLab, CrossingLab, PlanLab, TimeLab } from '../../components/lesson-labs/hierarchical-rl-reading-flow/HrlLabs.jsx';
import { Table } from '../../components/lesson-labs/hierarchical-rl-reading-flow/HrlShared.jsx';
import { ownRows, sameRows } from '../hierarchical-rl-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/hierarchical-rl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="hrl-branch" aria-label={`Deeper branch: ${title}`}><p className="hrl-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="hrl-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), planning = topic('value-iteration-policy-iteration'), steps = topic('monte-carlo-temporal-difference-td-methods'), exploration = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), offpolicy = topic('on-policy-off-policy-importance-sampling'), qlearning = topic('q-learning-sarsa'), contracts = topic('rl-environment-contracts-termination-evaluation');
const dqn = topic('dqn-rainbow-extensions'), td3 = topic('ddpg-td3-continuous-action-spaces'), shaping = topic('reward-shaping-intrinsic-motivation-curiosity-rnd'), atari = topic('r2d2-agent57-atari-scale-rl'), models = topic('model-based-rl-dreamer-muzero-world-models'), imitation = topic('inverse-rl-imitation-learning-gail-dagger-bc'), offline = topic('offline-rl-conservative-q-learning-cql');

export const sections = [['1-a-whistle-instead-of-a-step', '1. A whistle instead of a step'], ['2-what-a-whistle-is-worth', '2. What a whistle is worth'], ['3-planning-with-whistles', '3. Planning with whistles'], ['4-the-best-plan-the-pieces-allow', '4. The best plan the pieces allow'], ['5-two-ways-to-learn-a-whistle-s-value', '5. Two ways to learn a whistle’s value'], ['6-better-values-or-better-steps', '6. Better values or better steps?'], ['7-any-cell-can-be-the-goal', '7. Any cell can be the goal'], ['8-sent-to-the-trough-ended-at-the-oak', '8. Sent to the trough, ended at the oak'], ['9-when-luck-is-relabelled', '9. When luck is relabelled'], ['10-when-the-whistles-are-learned-too', '10. When the whistles are learned too'], ['11-when-to-decide-in-larger-pieces', '11. When to decide in larger pieces'], ['12-practice', '12. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Hierarchical RL (Options, Goal-Conditioned, HAM)', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="hrl-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Return, discount and the Bellman equations, as in MDPs, Bellman Equations & Dynamic Programming; sweeps of value iteration, as in Value Iteration & Policy Iteration; the update of Q-Learning & SARSA; and the difference between an episode that ends and one that is cut, as in RL Environment Contracts, Termination & Evaluation.">Let an agent decide in pieces larger than one step: give a value to a choice that takes time, count what such choices save when planning, separate better data from better values when learning, teach one policy to reach any goal, turn failed walks into useful ones, and see when that goes wrong.</LessonIntro>

<Prose opening="exploration">In the first lab, set both times to 1 first. In the second, compare “moves” with “gates only” for the two goals. In the third, move the goal from a gate into the middle of a field. In the last, find the smallest number of extra goals that fools the dog.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 3, 5 to 9 and 11. Sections 4 and 10 are deeper branches.</Prose>

<Prose>A young sheepdog stands in the corner of a farm with four fields. Hedges divide the fields, and each hedge has one gate. In another field, far away, is a water trough. The dog takes one step at a time and hears “good dog” only at the trough. Wandering step by step, it needs about a thousand steps to get there for the first time. So the handler teaches it whistles: one whistle means “go to that gate”. Now the way is a handful of decisions instead of nineteen. Does the dog learn it sooner? Sometimes much sooner, sometimes later, and with whistles alone it may never reach the trough. What decides which?</Prose>

<H2>{"1. A whistle instead of a step"}</H2>
<Prose>Here is the farm. We invented it, like every world in this lesson.</Prose>
<FieldsFigure />
<Prose>There are 124 cells. In each the dog can go up, down, left or right, and a step into a hedge leaves it where it is. We will use two goals: gate s, 15 steps from D, and the trough T, 19 steps from D in the middle of a field. Reaching the goal pays 1 and ends the walk. Everything else pays 0. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much, with <M>{"\\gamma=0.95"}</M> unless we say otherwise.</Prose>
<Prose>The whistle “go to gate w” is more than a name for the gate. To obey it the dog must know three things. Such a triple is called an <strong>option</strong>:</Prose>
<ul><li><strong>Where it may start</strong>, a set of cells <M>{"I_o"}</M>: here every cell of the field, and its other gate.</li>
<li><strong>What to do</strong> in each cell, an inner policy <M>{"\\pi_o(a\\mid s)"}</M>: here the next step on the shortest way to the gate.</li>
<li><strong>When to stop</strong>, a chance <M>{"\\beta_o(s)"}</M> to end on arriving in <M>{"s"}</M>: here 1 at the gate and 0 elsewhere.</li></ul>
<Prose>A single move is an option too: it may start anywhere, does one thing and ends after one step. So we can put moves and whistles into one list of choices. The farm has eight whistles, two for each field.</Prose>
<Prose>Two remarks on the letters. In other lessons <M>{"\\beta(a\\mid s)"}</M> is the policy that made the data; <M>{"\\beta_o"}</M> with the small <M>{"o"}</M> is something else, an ending. And Sutton and Barto’s book writes an option without a start set, with a function that says how likely it is to go <em>on</em>. The triple above is the form of Sutton, Precup and Singh (1999).</Prose>
<Prose>The steps in between are still there. Every one is taken, costs time and can be observed. What has changed is only that nothing is <em>decided</em> there. What, then, is a choice worth that takes eight steps?</Prose>

<H2>{"2. What a whistle is worth"}</H2>
<Prose>Take a smaller case with easier numbers. A whistle takes 3 steps or 5, each with chance 1/2. Every step costs 1. The gate is worth 10 once the dog is there, and <M>{"\\gamma=0.9"}</M>. The value of the whistle has two parts: what is earned on the way, and what the gate still counts on arrival.</Prose>
<Table caption="The whistle, worked by hand" headings={['Steps', 'Earned on the way', 'The gate counts']} rows={[['3', '−1 − 0.9 − 0.81 = −2.71', '0.9³ = 0.729'], ['5', '−2.71 − 0.729 − 0.6561 = −4.0951', '0.9⁵ = 0.59049'], ['mean', '−3.40255', '0.659745']]} />
<Prose>Together: <M>{"-3.40255 + 0.659745\\cdot 10 = 3.1949"}</M>. In general, with <M>{"k"}</M> for the random number of steps,</Prose>
<Equation>{"\\begin{aligned}Q(s,o)=\\mathbb{E}\\big[&R_1+\\gamma R_2+\\dots\\\\&+\\gamma^{k-1}R_k+\\gamma^k V(S_k)\\big]\\end{aligned}"}</Equation>
<Prose>where <M>{"R_1,\\dots,R_k"}</M> are the rewards while the option runs and <M>{"V(S_k)"}</M> is the best value over all choices in the cell where it stops. This is the <a href={mdp}>Bellman equation</a> again, with one change: the discount depends on how long the choice took. A decision problem whose choices take a random time is called a <strong>semi-Markov decision process</strong>. Sutton, Precup and Singh prove that an MDP with a fixed set of options always is one.</Prose>
<Prose>Two shortcuts look harmless and are wrong. One factor γ for the whole whistle gives −4 + 9 = 5. And <M>{"\\gamma"}</M> to the mean time gives 0.6561 instead of 0.6597, since the mean of a power is not the power of the mean.</Prose>
<Prose>How much does the time matter? Change the two times and the discount.</Prose>
<TimeLab />
<Prose>With both times at 1 the two answers agree, because the whistle is then an ordinary move. At <M>{"\\gamma=0.9"}</M> and with this gate, a single γ overrates a whistle more the longer it is. That is no general rule. At <M>{"\\gamma=0.5"}</M> the error is 2.50 when both times are 3, and at 7 it has turned into −0.09.</Prose>
<H3>{"When the walk stops inside a whistle"}</H3>
<Prose>A walk can <em>end</em>, at the goal, or be <em>cut</em> from outside, by a clock. <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a> explains why the two need different values. With options there are three cases:</Prose>
<Table caption="What to add after the k rewards of an option" headings={['What happened', 'Value that follows']} rows={[['The walk ended. That ends the option too.', 'nothing'], ['The option ended and the walk goes on, or was cut on this very step.', <M key="a">{"\\gamma^k\\,\\max_{o'}Q(S_k,o')"}</M>], ['The walk was cut while the option was still running.', <span key="b"><M>{"\\gamma^k\\,Q(S_k,o)"}</M>, the same option</span>]]} />
<Prose>The third row is easy to get wrong. The dog had not finished its whistle, so it was not free to choose, and the best choice in that cell would promise too much. Say an option needs 10 steps to a reward of 0.2, and a free dog in any cell on the way could do something worth 0.5. The value is 0.126. Cut after 3 steps, the rule gives 0.126 again. With the best choice it gives 0.429.</Prose>
<Prose>The paper gives the value of arriving in a cell with an option still running. Using it where a walk is cut is our step. For a single move the rule is the one you know: a move has always ended after one step.</Prose>
<Program file="whistle_value.py" />
<Output file="whistle_value.py: output">{`3 steps: reward -2.71000, discount on the gate 0.729000
5 steps: reward -4.09510, discount on the gate 0.590490
mean:    reward -3.40255, discount on the gate 0.659745
value of the whistle: 3.1949
with one gamma for the whole whistle: 5.0000
gamma to the mean time: 0.6561, not 0.6597

never cut:                       0.1260
cut after 3 steps, same option:  0.1260
cut after 3 steps, best choice:  0.4287`}</Output>
<Prose>Now that whistles have values, we can plan with them. Is that less work?</Prose>

<H2>{"3. Planning with whistles"}</H2>
<Prose><a href={planning}>Value iteration</a> sweeps over all cells and gives each the best of its choices. A whistle can carry a value across a whole field in one sweep. But it is also one more choice to look at, in every cell and every sweep. So count <strong>choices looked at</strong>: sweeps times choices per sweep.</Prose>
<Prose>Which choices bring the value home sooner? Compare the four sets for each goal, and move the sweeps one by one.</Prose>
<PlanLab />
<Prose>With moves alone the shaded area grows by one ring of cells per sweep. With whistles beside the moves it jumps to the gates, and the work falls to less than half for the trough and to a quarter for the gate. With gates only, gate s is even cheaper, but the trough is lost: no whistle stops there, and only the cells whose way to a gate happens to cross it ever hear of it. The start keeps the value 0. “Far corners” are whistles too, one for each field, and they only cost.</Prose>
<Program file="options_plan.py" />
<Output file="options_plan.py: output">{`cells in the inner plans of the whistles: 248

goal: trough, 19 steps from D
  moves                        19 sweeps x 492 choices =  9,348
  moves and gates               6 sweeps x 738 choices =  4,428
  gates only                    1 sweeps x 246 choices =    246   wrong value in 119 cells, start 0.0000
  moves and corners            19 sweeps x 615 choices = 11,685
  moves, start at 1            18 sweeps x 492 choices =  8,856
  moves and gates, start at 1  18 sweeps x 738 choices = 13,284

goal: gate s, 15 steps from D
  moves                        18 sweeps x 492 choices =  8,856
  moves and gates               3 sweeps x 738 choices =  2,214
  gates only                    3 sweeps x 246 choices =    738
  moves and corners            17 sweeps x 614 choices = 10,438
  moves, start at 1            17 sweeps x 492 choices =  8,364
  moves and gates, start at 1  17 sweeps x 738 choices = 12,546

from row 3, column 5 to the trough: best 15, nearest gate first 17, by the trees 19
the nearest gate costs 2 steps or more from 5 of the 30 cells of the first field
from D: best 19, by the trees 21
commands kept: 21 steps; asked again after every step: 19 steps`}</Output>
<Prose>The last sweep, which only finds that nothing changes, is not counted. When the moves stay in the list, the final values are exactly those of the moves alone: extra choices cannot change the best value, since every whistle is made of moves.</Prose>
<Prose>Look at the lines that start at 1. There every cell begins with too high a value, and whistles save <em>no</em> sweep. They cost half as much again. A hopeful value is not found by looking further but by waiting until every hopeful choice has been looked at and lowered, and whistles are more such choices. Sutton, Precup and Singh say plainly that options are not guaranteed to reduce the work.</Prose>
<Prose>There are two more honest entries for the bill. Full sweeps are a wasteful way to plan here: working backwards from the goal, moves alone need one visit per cell. And somebody had to make the whistles, an inner plan over 248 cells. That is paid once, so it can pay back only if the same whistles serve for many goals.</Prose>
<Prose>With gates only, one goal was reached by the best way and the other not at all. How good can a plan be that has to use the pieces it is given?</Prose>

<Branch title="the best plan the pieces allow" next="5. Two ways to learn a whistle’s value">
<H2>{"4. The best plan the pieces allow"}</H2>
<Prose>Let the dog start in row 3, column 5, near the middle of the first field. Here are three ways to the trough.</Prose>
<ThreeWaysFigure />
<Prose>The first two come from the same program: “leave each field by a gate, and in the last field go to the trough”. The third comes from a poorer one: “in each field on the way, call at the tree first”.</Prose>
<Table caption="Steps to the trough from row 3, column 5" headings={['Program', 'How the parts are chosen', 'Steps']} rows={[['leave each field by a gate', 'the best of all plans the program allows', '15, the best there is'], ['leave each field by a gate', 'each part best by itself: the nearest gate', '17'], ['call at the tree in each field on the way', 'the best of all plans the program allows', '19']]} />
<Prose>In the second row each part is perfect. Gate n is 3 steps away and gate w is 4, so “leave the field” is done in the fastest way. But the longer half of the trip is the one behind the gate, and nobody asked about it. This happens from 5 of the 30 cells of that field.</Prose>
<Prose>For one fixed program there are therefore three values: the best overall, the best the program allows, called <strong>hierarchically optimal</strong>, and what comes out when every part is best on its own, called <strong>recursively optimal</strong>. Dietterich (2000) named the last two. For one program each is at most as good as the one before. The 19 is no exception. It is the hierarchical optimum of another program. The trough’s own field has no tree to call at; with one the number would differ.</Prose>
<H3>{"HAM: leave some choices open"}</H3>
<Prose>Such a program can be written as a small machine with four kinds of state: <em>act</em>, <em>call</em> another machine, <em>choose</em>, and <em>stop</em>. This is a <strong>hierarchy of abstract machines</strong>, HAM, by Parr and Russell (1997). The programmer fixes what is known (“leave the field by a gate”) and leaves the rest open (“which gate?”). Learning happens at the open choices only. Between two of them time passes, so this is again a semi-MDP, and its best solution is the hierarchical optimum: 15 in our case, never better than the program allows.</Prose>
<H3>{"MAXQ: parts that do not ask who called them"}</H3>
<Prose>Dietterich’s <strong>MAXQ</strong> splits a value into what the current part will earn and what is left to earn when it is done, the <em>completion</em>. A part learned this way need not know which trip it serves. It can be shared, and it can ignore every detail that does not matter to it. The price is the 17: a part that does not know the trip cannot choose the gate for the trip. One can pay each part a bonus for finishing in the right place, but to set those bonuses one must already know what the places are worth.</Prose>
<H3>{"Keep the command, or ask again"}</H3>
<Prose>A third way to lose steps is to be obedient. Suppose the plan is: at a gate, call “to the tree of the next field”; anywhere else, call the next gate. From D, with every command kept to its end, the dog needs 21 steps. If it asks again after every step and drops a command as soon as another is worth more, it needs 19: one step behind gate w, the plan’s own next choice is already the better one.</Prose>
<Prose>Sutton, Precup and Singh prove that this <strong>interruption</strong> never makes a policy over options worse, in any MDP: stop an option whenever going on with it is worth less than what the policy would get by choosing afresh. The values used must be the true ones of that policy. And there is a price again, since asking after every step gives back the saving in decisions.</Prose>
</Branch>

<H2>{"5. Two ways to learn a whistle’s value"}</H2>
<Prose>So far the farm was known. Now the dog has to learn it by walking, with <a href={qlearning}>Q-learning</a> and a table. The first way treats a whistle as one <strong>whole</strong>. When it stops after <M>{"k"}</M> steps, add up its rewards and move its value once towards</Prose>
<Equation>{"\\begin{aligned}&R_1+\\gamma R_2+\\dots+\\gamma^{k-1}R_k\\\\&\\quad+\\gamma^k\\max_{o'}Q(S_k,o')\\end{aligned}"}</Equation>
<Prose>with the changes of section 2 for walks that end or are cut. It is an <a href={steps}>n-step target</a> whose length is chosen by the option. Such a target is right only if the steps in between were chosen by the policy we are learning about, or were all best moves. Here the option itself chose them, so it is right for the option. The method works for a whistle one cannot look into, but learns only about whistles that were blown.</Prose>
<Prose>The second way <strong>looks inside</strong>. After every single step, ask: which whistles would have made this same move here?</Prose>
<AgreeFigure />
<Prose>All of them learn from the step. If the option would have ended in the new cell <M>{"z"}</M>, a fresh choice follows; if not, it goes on. So its target is</Prose>
<Equation>{"\\begin{aligned}r+\\gamma\\big[&(1-\\beta_o(z))\\,Q(z,o)\\\\&+\\beta_o(z)\\max_{o'}Q(z,o')\\big]\\end{aligned}"}</Equation>
<Prose>and only <M>{"r"}</M> if the walk ended. This is <strong>intra-option learning</strong>. Several whistles learn at once, and even one that was never blown can be learned. No <a href={offpolicy}>importance ratio</a> is needed, because the inner policy is certain: the move is given, and what follows is computed from the table. For such options the paper proves that the values converge if every move is tried again and again in every cell, with the usual shrinking step sizes.</Prose>
<H3>{"What looking inside cannot do"}</H3>
<Prose>It sounds like free learning. Does it make the dog quicker? Compare the option’s target with the target of the move it makes, <M>{"r+\\gamma\\max Q(z,\\cdot)"}</M>. The bracket mixes a maximum with one of the values under that maximum, so it is never larger than the maximum. And both are updated on exactly the same steps. So if both start equal and use the same step size, the option’s value never passes the move’s. The largest value in a cell always belongs to a move as well, and nothing that the moves learn changes.</Prose>
<Program file="look_inside.py" />
<Output file="look_inside.py: output">{`random worlds: 200
largest gap between the moves learned with and without options: 1.7763568394002505e-15
largest amount by which an option passed its move: 9e-16`}</Output>
<Prose>What is left is rounding. The argument needs certain inner policies, moves that are learned too, equal starts and equal step sizes. Looking inside matters when one of these is missing: when moves are not among the choices, or when you want the value of a whistle that has not been blown. But a dog that learns its moves anyway does not reach the trough sooner through it.</Prose>
<Prose>So if whistles help a learner, the help must come from elsewhere. From where?</Prose>

<H2>{"6. Better values or better steps?"}</H2>
<Prose>A whistle changes two things at once. It changes <em>what the dog learns</em> from its steps, since a value can jump from a gate straight back to the place where the whistle was blown. And it changes <em>which steps the dog takes</em>. We look at the steps first, and then keep the steps the same and change only the learning.</Prose>
<H3>{"Which steps: the first arrival"}</H3>
<Prose>A dog that has never found the goal has nothing to go by. It draws at random among all its choices, whistles included. How long until it arrives for the first time? For 124 cells this is a set of linear equations, so the means below are exact and nothing is sampled. Move the goal and change the whistles. “Keep going” means four choices without any aim: walk in one direction until the hedge.</Prose>
<ArrivalLab />
<Prose>Gate s is found about 21 times sooner with the gate whistles: 43 steps instead of 895. The trough is found <em>later</em>: 2,518 instead of 1,075. Every whistle ends at a gate, and the trough lies in the middle of a field. A dog that wanders near it is soon called away again. Whistles to the far corners make both searches many times longer. Whistles are not simply “better exploration”. They move the search to certain places, and that helps the search when the goal lies near such a place. It is not enough that the way leads through one: of the 90 cells in the three fields behind a gate, only 46 are found sooner.</Prose>
<Program file="first_arrival.py" />
<Output file="first_arrival.py: output">{`mean steps from D to the first arrival      trough   gate s
moves                  never cut            1,075      895
moves and gates        never cut            2,518       43
moves and keep going   never cut            1,157      439
moves and corners      never cut           20,891   15,907
moves                  cut at 300 steps     2,233    1,411
moves and gates        cut at 300 steps     2,702       43
moves and keep going   cut at 300 steps     1,763      567
moves and corners      cut at 300 steps   415,153  153,447
gates: the faster way to look for 56 of 123 goal cells (never cut)
keep: the faster way to look for 104 of 123 goal cells (never cut)
corners: the faster way to look for 11 of 123 goal cells (never cut)`}</Output>
<Prose>The lab uses walks that are never cut. The lower half of the output has the cut after 300 steps that our learning runs use.</Prose>
<H3>{"The same steps, four learners"}</H3>
<Prose>Now the values. One dog wanders at random among moves and gate whistles. Four learners watch the <em>same</em> steps. The first learns the moves only. The second also learns the whistles by looking inside, the third by the whole update. The fourth has no whistles in its table at all: when a walk is over, it goes through it once more, <strong>from the last step back to the first</strong>. Then the reward at the end can reach every cell of the walk in one go.</Prose>
<Prose>In all runs the step size is 1, since no move is a matter of chance, tables start at 0, and a walk is cut after 300 steps. Every 50 steps we ask what the learned table would do without random choices. The task counts as <strong>solved</strong> the first time this way from D arrives within 10% of the shortest: 20 steps for the trough, 16 for gate s. We stop at 60,000 steps. In every median a run that is not solved by then counts as later than all solved ones, and we print how many there are.</Prose>
<Table caption="The same steps: median steps until solved (95% interval over 100 runs); runs not solved by 60,000" headings={['What is learned', 'Goal: the trough', 'Goal: gate s']} rows={sameRows} />
<Prose>Compare run by run, since all four saw the same steps:</Prose>
<ul><li><strong>Looking inside</strong> solved the task at the same check as the moves alone in all 100 runs, for both goals. It had to, by section 5.</li>
<li><strong>The whole update</strong> solves it sooner: by 1,800 steps for the trough (median difference, 95% interval 1,500 to 2,100) and by 775 for gate s (750 to 850). For the trough it was sooner in 90 runs and later in 2. This is the one long jump: once a gate has a value, the place where the whistle was blown gets one too, many steps away.</li>
<li><strong>Replaying backwards</strong> is sooner still: by 1,800 steps against the whole update for the trough (1,500 to 2,350), and by 50 for gate s (50 to 100), which is one of our checks. It uses no whistle values at all.</li></ul>
<Prose>So on the same steps a whistle’s value does help, and a much simpler tool helps more here. This holds for steps that nobody chose with the learned values; the next test is different. <a href={dqn}>Replay</a> and <a href={steps}>targets over several steps</a> also carry a reward back faster, the latter under the condition of section 5.</Prose>
<H3>{"Each dog makes its own steps"}</H3>
<Prose>A real learner uses what it has learned to choose its steps. Here is the rule, the same for every dog. As long as all learned values in a cell are 0, it draws among all its choices, whistles included. After that it takes the best learned choice and draws among equals. With chance ε it ignores all this and draws at random. For each dog and each goal we tried five values of ε, from 0.1 to 1, on separate runs and kept the best. For the dog with moves only that was 1. So it never uses what it has learned to choose its steps: it walks at random, and we only look at what its table would do.</Prose>
<Program file="whistles.py" />
<Table caption="Each dog’s own steps: median steps until solved (95% interval over 100 runs); runs not solved by 60,000" headings={['May choose', 'Learns values for', 'Goal: the trough', 'Goal: gate s']} rows={ownRows} />
<Prose>The third row is the important one. This dog hears whistles but has no values for them. They reach it only as random choices, and so they change its steps and nothing else.</Prose>
<SolvedFigure />
<Prose>For the trough this dog needs 6,000 steps, against 18,000 for the dog with moves only: 3.0 times sooner (95% interval 2.6 to 3.4). With values for the whistles the figure is 4,325, so 1.4 times sooner again (1.1 to 1.6). Of all the steps that whistles save here, 88% are saved without giving them any value (82% to 96%). For gate s the share is about the same, 86% (84% to 89%). But a share can hide a lot. There the dog with values needs 150 steps instead of 850, still 5.7 times sooner (4.2 to 6.6), though in 1 run of 100 it was not done by 60,000: its way had 27 steps.</Prose>
<Prose>Most of the gain is in the steps. Looking inside adds nothing to it. The whole update adds one long jump. Can backward replay, without any whistle, take its place? On the same steps it was sooner for both goals. When each dog makes its own steps, compare the second row of the table with the fifth. For the trough it is 3,800 steps against 4,325, and that is not settled: the data allow anything from 2,000 steps in favour of replay to 925 against it. For gate s it is 1,175 against 150: the dog with whistle values is sooner by 1,025 steps (800 to 1,250), about 8 times.</Prose>
<Prose>Backward replay has a price that a median does not show. With moves alone it solves the trough in 3,800 steps, and 3 runs of 100 are not solved by 60,000; each of them ends with a way of 23 steps. In the drawing its line rises early and then flattens below the top. The slowest 10% of its runs need more than about 36,000 steps (16,000 to 47,000). For the dog with whistle values that number is about 9,600 (8,500 to 11,000). Replay without whistles is 4.7 times sooner than moves without it (3.4 to 6.6).</Prose>
<Prose>Two more rows are worth a look. With whistles to the far corners, 0 of 100 runs solved the trough and 1 of 100 solved gate s in 60,000 steps. (Counts are uncertain too. The exact 95% interval for 0 of 100 is 0 to 3.6%, for 1 it is 0 to 5.4%, and for 3 it is 0.6 to 8.5%.) And “keep going”, a random walk that merely lasts, was 1.8 times sooner than single moves for the trough (1.6 to 2.0) but slower for gate s: 7,975 steps against 5,200.</Prose>
<Prose>How far does this carry? Finding the goal first is not the same as solving the task first. With our cut, the dog with gate whistles finds the trough later on average than the dog with moves (2,702 and 2,233 steps in the output above) and still solves it much sooner. “Keep going” finds gate s sooner and solves it later. We did not test why. Each dog uses its own best ε, so the dogs differ in that too. The intervals cover the luck of the runs. They do not cover another farm, other step sizes or other values of ε. We had seen the direction of these results in trial runs; the numbers come from fresh ones.</Prose>
<Program file="whistle_tables.py" />
<Output file="whistle_tables.py: output">{`SAME STEPS, goal trough: median steps to solved (95% interval), runs not solved
  moves            7,050 (6,350 to 7,750)       0 of 100
  looking inside   7,050 (6,350 to 7,750)       0 of 100
  whole            5,450 (4,550 to 6,425)       0 of 100
  backward replay  2,850 (2,100 to 3,750)       0 of 100
  looking inside and moves solved at the same check in 100 runs
  moves minus whole: 1,800 (1,500 to 2,100); whole sooner in 90, later in 2
  moves minus backward replay: 3,925 (3,600 to 4,150); backward replay sooner in 100, later in 0
  whole minus backward replay: 1,800 (1,500 to 2,350); backward replay sooner in 97, later in 2
SAME STEPS, goal gate: median steps to solved (95% interval), runs not solved
  moves            1,000 (950 to 1,050)         0 of 100
  looking inside   1,000 (950 to 1,050)         0 of 100
  whole            200 (150 to 200)             0 of 100
  backward replay  100 (100 to 150)             0 of 100
  looking inside and moves solved at the same check in 100 runs
  moves minus whole: 775 (750 to 850); whole sooner in 100, later in 0
  moves minus backward replay: 850 (800 to 900); backward replay sooner in 100, later in 0
  whole minus backward replay: 50 (50 to 100); backward replay sooner in 64, later in 8
OWN STEPS, goal trough: epsilon, median steps to solved, runs not solved, median first arrival, share of steps begun at random
  moves            1.0  18,000 (17,000 to 19,850)      0 of 100  first   1,924  random 1.00
  moves, replay    0.8  3,800 (2,750 to 5,200)         3 of 100  first   1,924  random 0.80
  gates            0.6  6,000 (5,400 to 6,700)         0 of 100  first   1,945  random 0.66
  gates, replay    0.8  2,500 (2,100 to 3,275)         0 of 100  first   1,945  random 0.82
  gates, whole     0.6  4,325 (3,950 to 5,400)         0 of 100  first   1,945  random 0.62
  keep             0.8  9,975 (9,550 to 11,100)        0 of 100  first   1,462  random 0.83
  corners          0.1  60,050 (60,050 to 60,050)    100 of 100  first  60,050  random 0.10
  moves minus gates: 12,000 (10,700 to 13,950); ratio 3.0 (2.6 to 3.4)
  moves minus gates, whole: 13,675 (12,199 to 15,550); ratio 4.2 (3.3 to 4.7)
  gates minus gates, whole: 1,675 (450 to 2,500); ratio 1.4 (1.1 to 1.6)
  moves minus moves, replay: 14,200 (12,350 to 16,300); ratio 4.7 (3.4 to 6.6)
  moves minus keep: 8,025 (6,500 to 9,875); ratio 1.8 (1.6 to 2.0)
  moves, replay minus gates, whole: -525 (-2,000 to 925); ratio 0.9 (0.6 to 1.2)
  moves, replay: 10% of the runs need more than 36,150 steps (16,235 to 46,650)
  gates, whole: 10% of the runs need more than 9,585 steps (8,520 to 11,350)
  share of the gain kept without values for the whistles: 0.88 (0.82 to 0.96)
  moves, replay, not solved: greedy path in steps (None: never arrives) [23, 23, 23]
OWN STEPS, goal gate: epsilon, median steps to solved, runs not solved, median first arrival, share of steps begun at random
  moves            1.0  5,200 (4,650 to 6,300)         0 of 100  first     865  random 1.00
  moves, replay    0.8  1,175 (1,000 to 1,425)         0 of 100  first     865  random 0.80
  gates            0.1  850 (800 to 900)               0 of 100  first      35  random 0.11
  gates, replay    0.1  200 (100 to 250)               0 of 100  first      35  random 0.19
  gates, whole     0.1  150 (125 to 200)               1 of 100  first      35  random 0.09
  keep             0.8  7,975 (7,700 to 8,550)         0 of 100  first     521  random 0.83
  corners          0.1  60,050 (60,050 to 60,050)     99 of 100  first  60,050  random 0.10
  moves minus gates: 4,350 (3,800 to 5,450); ratio 6.1 (5.4 to 7.4)
  moves minus gates, whole: 5,050 (4,500 to 6,150); ratio 34.7 (25.5 to 43.0)
  gates minus gates, whole: 700 (650 to 750); ratio 5.7 (4.2 to 6.6)
  moves minus moves, replay: 4,025 (3,450 to 5,100); ratio 4.4 (3.6 to 5.7)
  moves minus keep: -2,775 (-3,525 to -1,700); ratio 0.7 (0.6 to 0.8)
  moves, replay minus gates, whole: 1,025 (800 to 1,250); ratio 7.8 (5.8 to 10.0)
  moves, replay: 10% of the runs need more than 4,110 steps (3,255 to 5,600)
  gates, whole: 10% of the runs need more than 1,020 steps (515 to 2,150)
  share of the gain kept without values for the whistles: 0.86 (0.84 to 0.89)
  gates, whole, not solved: greedy path in steps (None: never arrives) [27]
GOALS: median share of pairs that arrive within 50 steps, at 5,000, 20,000 and 40,000 steps
  own     epsilon 1.0  updates a step 1.0  0.010 (0.008 to 0.011)  0.044 (0.042 to 0.047)  0.095 (0.090 to 0.098)
  older   epsilon 1.0  updates a step 5.0  0.009 (0.008 to 0.011)  0.048 (0.044 to 0.050)  0.114 (0.108 to 0.118)
  random  epsilon 1.0  updates a step 5.0  0.024 (0.022 to 0.026)  0.140 (0.134 to 0.145)  0.323 (0.319 to 0.336)
  later   epsilon 1.0  updates a step 4.6  0.155 (0.152 to 0.157)  0.312 (0.306 to 0.313)  0.424 (0.422 to 0.430)
  later minus older at 5,000 steps: 0.146 (0.143 to 0.148)
  later minus older at 20,000 steps: 0.264 (0.258 to 0.268)
  later minus older at 40,000 steps: 0.309 (0.305 to 0.319)
  later minus random at 5,000 steps: 0.132 (0.128 to 0.134)
  later minus random at 20,000 steps: 0.172 (0.163 to 0.178)
  later minus random at 40,000 steps: 0.100 (0.088 to 0.108)
  older minus own at 5,000 steps: -0.001 (-0.002 to 0.002)
  older minus own at 20,000 steps: 0.003 (-0.001 to 0.006)
  older minus own at 40,000 steps: 0.019 (0.012 to 0.025)
  all goals, 10 runs, share at 1,000, 2,000 and 5,000 steps: 0.346 0.746 1.000  updates a step 124
EXACT 95% INTERVALS for counts out of 100
    0 of 100: 0.0% to 3.6%
    1 of 100: 0.0% to 5.4%
    3 of 100: 0.6% to 8.5%
   92 of 100: 84.8% to 96.5%
   99 of 100: 94.6% to 100.0%
  100 of 100: 96.4% to 100.0%
FIRST ARRIVAL: cells of the three fields behind a gate that are found sooner with gate whistles: 46 of 90`}</Output>
<Prose>Eight whistles, made by hand for four gates. Could a dog learn to go <em>anywhere</em>?</Prose>

<H2>{"7. Any cell can be the goal"}</H2>
<Prose>There are eight whistles because somebody chose four gates. Why not a whistle for every cell? Then one policy takes the goal as a second input: “from here, towards that goal, which step?” This is a <strong>goal-conditioned policy</strong>, and its value is written</Prose>
<Equation>{"Q(s,a;g),"}</Equation>
<Prose>the value of move <M>{"a"}</M> in cell <M>{"s"}</M> when the goal is <M>{"g"}</M>. (In other lessons <M>{"g"}</M> is a slope. Here it is always a goal.) Our farm is small enough for a table with one layer per goal. With many states, one network gets <M>{"g"}</M> as an extra input, so that what it learns about one goal can carry over to its neighbours.</Prose>
<Prose>First a decision: does reaching the goal end the walk? For us it does. The dog earns 1, and nothing follows. One can also let the walk go on, with a reward of −1 for each step that does not arrive at the goal and 0 for each that does. If the dog can stay at the goal at no cost, the two are the same task on another scale:</Prose>
<Equation>{"v_{-1}(s)=\\frac{v_{\\text{ends}}(s)-1}{1-\\gamma}"}</Equation>
<Prose>From D to the trough that is 0.397 against (0.397 − 1)/0.05 = −12.06, and the best moves are the same. Trouble comes from mixing the two: under the second choice the goal is no ending, so the value that follows must not be dropped there. Say which one you use and keep to it.</Prose>
<Prose>Now the useful part. Where a step leads does not depend on the goal the dog had in mind. Only the reward and the ending do. So one step can teach every layer of the table: for goal 1 it was a step that did not arrive, for goal 2 as well, and for the cell it reached it was a success. If every step is used for all 123 other goals, the table fills quickly. We gave the dog random starts and random goals and cut each walk after 50 steps. It learns when a walk is over, from the last step back to the first, as in section 6. All goal dogs on this page do. After 5,000 steps in the farm the dog arrives for practically every pair of start and goal (median of 10 runs: 100.0%).</Prose>
<Prose>But that takes over a hundred updates for each step, and with a network and millions of possible goals it cannot be done. Which few goals are worth the work?</Prose>

<H2>{"8. Sent to the trough, ended at the oak"}</H2>
<Prose>The dog was sent to the trough, wandered, and was called off beside an old oak. For the goal “trough” this walk says very little: five steps, no reward. But suppose the oak had been the goal. Then it was a perfect success.</Prose>
<RelabelFigure />
<Prose>That is <strong>hindsight relabelling</strong>, from Hindsight Experience Replay, HER, by Andrychowicz and colleagues (2017). Store the walk as it was. Store it again with a goal that was reached. The moves stay. The <em>reward</em> and the <em>ending</em> are worked out afresh for the new goal: here the last step pays 1 and ends the walk. A cut is still a cut for any goal that was not reached. The learner must be <a href={offpolicy}>off-policy</a>, since the moves were chosen with another goal in mind. In the paper the learner was DDPG, and any off-policy method with <a href={dqn}>replay</a> will do.</Prose>
<Prose>HER’s best rule draws the extra goals from what was reached <em>later in the same walk</em>. Call their number per step <M>{"m"}</M>. In its simulated robot tasks <M>{"m=4"}</M> or 8 worked best, and more did worse.</Prose>
<Prose>Is it the new goals that help, or simply more updates? We compare four dogs. Each uses a step for its own goal. Three get four more updates per step: with later goals, with goals drawn at random without looking, or with four steps out of older walks, each with the goal it was walked for.</Prose>
<ShareFigure />
<Prose>After 20,000 steps, later goals bring the dog home from 31% of all pairs of start and goal. With four steps from older walks it is 5%, although that dog makes slightly more updates per step (5.0 against 4.6). The difference is 26 points (95% interval over 30 runs, 26 to 27). So more updates alone do not explain the gain. Between the older rows and no extra rows we see no difference at this point: 4.8% against 4.4%, and the data allow anything from −0.1 to 0.6 points. After 40,000 steps the older rows are ahead by 2 points (1 to 3).</Prose>
<Prose>One more thing differs between those two dogs: the order of the extra updates. Later goals are taught along the walk, from its last step back to its first. The older rows come one by one in random order. After section 6 that could matter, and it does: a dog that learns only its own goal, but from the first step of a walk to the last, stands at 0.5% instead of 4.2%. So we took goals and order apart, 10 more runs each. This test was added after a review of the lesson, with the direction already known.</Prose>
<Program file="goal_order.py" />
<Output file="goal_order.py: output">{`share of pairs that arrive after 20,000 steps, median of 10 runs (95% interval)
  own goal, last step to first               0.042 (0.035 to 0.046)
  4 rows of older walks, random order        0.050 (0.044 to 0.054)
  4 later goals of this walk                 0.314 (0.307 to 0.322)
  own goal, first step to last               0.005 (0.005 to 0.006)
  older walks, whole and backwards           0.050 (0.044 to 0.053)
  later goals of older walks, random order   0.260 (0.256 to 0.267)
later goals of older walks minus 4 rows of older walks, random order: 0.209 (0.204 to 0.218)
later goals of older walks minus older walks, whole and backwards: 0.210 (0.205 to 0.219)`}</Output>
<Prose>Replaying older walks whole and backwards, but still for the goal they had, does not help: 5.0% again. Rows of older walks in random order, now with later goals, reach 26%. Compared with the same kind of rows for their old goals that is 21 points more (20 to 22), and the goals are all that differs. So the gain lies mostly in the goals.</Prose>
<Prose>Random goals lie between, with 14%. A goal drawn at random teaches something only if the step reached it, or if the table already knows a way to it from the next cell. The gap to later goals is 17 points after 20,000 steps (16 to 18) and 10 points after 40,000 (9 to 11), so on this map random goals are catching up. All four dogs did best with ε = 1, and no larger share exists. So they all walk at random and differ only in what they learn from it.</Prose>
<Prose>No whistle and no hierarchy took part in this. A step was only used for more questions. It is also not <a href={shaping}>reward shaping</a>: there a payment is added to the reward, here the goal is changed and the reward stays what it was for that goal.</Prose>
<Prose>So hindsight looks like free success. Where is the catch?</Prose>

<H2>{"9. When luck is relabelled"}</H2>
<Prose>So far every move did what it should. Now the dog stands at a stream. A wet plank leads across in one step, but it holds only half of the time. Otherwise the dog falls and is carried down to a pond. A bridge further along takes 5 steps and never fails. Both ways end the walk. The plank is worth 0.5 and the bridge <M>{"0.95^4=0.8145"}</M>. The bridge is right.</Prose>
<Prose>Send the dog across the plank 100 times, always for the goal “far bank”, and add <M>{"m=4"}</M> later goals to each step. In 50 crossings it arrives. Those rows are kept once for the goal they had and copied four times for the goal that was reached, which is the far bank again: 250 rows that say “arrived”. In 50 crossings it falls. Those are kept once, 50 rows that say “fell”. But the copies go to the goal that <em>they</em> reached, the pond. The table for the far bank never sees them. It hears of 250 successes and 50 falls, and believes in the plank with 250/300 = 0.833.</Prose>
<Prose>For a plank that holds with chance <M>{"p"}</M>, the belief settles at</Prose>
<Equation>{"\\frac{p\\,(1+m)}{1+m\\,p}"}</Equation>
<Prose>This is exact for the plank, because the walk is over after one step and “later” can only mean the place reached. In longer walks the size is different and the reason is the same.</Prose>
<Prose>How many extra goals does it take to fool the dog? Then draw the extra goals at random instead.</Prose>
<CrossingLab />
<Prose>In the lab every number is an average. With a chance of 1/2, three extra goals give 0.8, still below the bridge. Four give 0.833, and the choice flips. With random goals a fall is copied for the far bank as often as a success, so the share stays honest.</Prose>
<Program file="plank.py" />
<Output file="plank.py: output">{`true worth: plank 0.5  bridge 0.8145
the plank with m later goals, by the formula: m=0: 0.500 m=1: 0.667 m=2: 0.750 m=3: 0.800 m=4: 0.833 m=8: 0.900
0 later goals: plank learned as 0.502 (0.414 to 0.559), 0 of 100 dogs take it, they earn 0.815 on average
1 later goals: plank learned as 0.664 (0.609 to 0.710), 0 of 100 dogs take it, they earn 0.815 on average
3 later goals: plank learned as 0.802 (0.753 to 0.818), 3 of 100 dogs take it, they earn 0.805 on average
4 later goals: plank learned as 0.833 (0.790 to 0.844), 92 of 100 dogs take it, they earn 0.525 on average
4 random goals: plank learned as 0.497 (0.442 to 0.575), 0 of 100 dogs take it, they earn 0.815 on average`}</Output>
<Prose>The program lets 100 dogs learn from 4,000 walks each. One choice in five is random, and a value is the plain average of the targets seen so far. With 4 later goals 92 of 100 (95% interval 84.8 to 96.5%) end up on the plank, and the 100 dogs earn 0.525 on average instead of 0.815. With 3, where the formula says 0.8, it is 3 of 100 (0.6 to 8.5%): that is just below the bridge’s 0.8145, and chance does the rest. With none, with 1, and with 4 <em>random</em> goals it is 0 of 100 (0 to 3.6%).</Prose>
<Prose>More walks do not help, because the rows are chosen by their outcome. A rule for one-step updates: relabelling is safe if the next state is certain, or if the new goal is chosen without looking at what followed. Schramm and colleagues (2022) state both halves of the problem: HER has no such bias in deterministic worlds and keeps one in random worlds however long it learns. Their method, USHER, corrects it with weights. In the text of the HER paper itself we found no discussion of it.</Prose>
<Prose>One thing has stood still so far. The whistles, or the goals, were given, and the dog obeyed. What if that is learned at the same time?</Prose>

<Branch title="when the whistles are learned too" next="11. When to decide in larger pieces">
<H2>{"10. When the whistles are learned too"}</H2>
<H3>{"A handler and a dog who both learn"}</H3>
<Prose>Let a handler learn when to blow which whistle, while the dog is still learning to obey. The handler keeps a notebook: “blew for gate n; the dog arrived, or not”. At first the dog obeyed one time in five. Now it obeys nine times in ten.</Prose>
<NotebookFigure />
<Prose>Every row was true when it was written. But for the handler the dog is part of the world, and that world has changed. The average of the notebook, 0.317, describes no dog that ever lived. Using the new rows only would be right and wasteful. There are two cleverer repairs, and both rewrite the <em>whistle</em> in the row:</Prose>
<ul><li>Write down the place where the dog really went, as if that had been the whistle. The rows then look like those of a dog that always obeys. This is the hindsight action of <strong>HAC</strong> (Levy and colleagues, 2019). It has the fault of section 9: a dog that always obeys is too good to be true. HAC therefore also tests some whistles with the dog as it is.</li>
<li>Write down the whistle for which <em>today’s</em> dog would most likely have made the same moves. This is the correction of <strong>HIRO</strong> (Nachum and colleagues, 2018). It tries ten candidates: the old whistle, the place reached, and eight drawn around that place.</li></ul>
<Prose>In HIRO a whistle is a wanted change of the state, both levels learn with <a href={td3}>TD3</a>, and the lower level is paid for making that change. In the paper’s own comparison the version without the correction can do quite well; on the two harder tasks, Ant Push and Ant Fall, the correction clearly helps. Rewriting the handler’s choice is not the relabelling of an expert’s actions in <a href={imitation}>imitation learning</a>: nobody here knows the right action.</Prose>
<Prose>The arrangement itself, a manager who sets goals and a worker who is paid for reaching them and not for the final reward, is called <strong>feudal</strong>. The FeUdal Networks paper (Vezhnevets and colleagues, 2017) takes the idea from Dayan and Hinton (1993). Its manager gives directions in a learned space, and its worker also gets a part of the real reward.</Prose>
<H3>{"Letting the options grow"}</H3>
<Prose>Can options be learned from the final reward alone, with nobody naming a gate? <strong>Option-critic</strong> (Bacon, Harb and Precup, 2017) gives every option a trainable inner policy and a trainable ending, and follows the gradient of the return for both. The rule for the ending is short. In a cell <M>{"z"}</M> with option <M>{"o"}</M> running, look at</Prose>
<Equation>{"Q(z,o)-V(z),"}</Equation>
<Prose>the value of going on minus the average value of choosing afresh. If it is negative, the chance to end goes up. If it is positive, it goes down.</Prose>
<Prose>Now suppose the fresh choice is always the best one. Then <M>{"V(z)=\\max_{o'}Q(z,o')"}</M>, and the difference is never positive. The ending can only become more likely or stay. Nothing in the reward ever says “keep going”. The authors saw their options shrink during training, and expected it, because single moves are enough to solve any MDP. They add a small <strong>margin</strong> to the difference, so that an option may run on while it is almost as good as the best. Harb and colleagues (2018) read such a margin as a price for each switch. Without it, in the game they show, the options ended at every step.</Prose>
<Prose>We ran the two gradients on the farm with exact values, without samples or noise: two options, the trough, starts from every cell, three starting tables.</Prose>
<EndingFigure />
<Program file="option_critic_exact.py" />
<Output file="option_critic_exact.py: output">{`best possible value, mean over all starts: 0.661
margin 0.0: three starting tables
  update   0: value 0.088 to 0.090, chance to end 0.498 to 0.501, steps with the busier option 51% to 59%
  update  25: value 0.411 to 0.425, chance to end 0.505 to 0.507, steps with the busier option 52% to 65%
  update 100: value 0.602 to 0.603, chance to end 0.531 to 0.541, steps with the busier option 58% to 68%
  update 200: value 0.631 to 0.631, chance to end 0.524 to 0.542, steps with the busier option 56% to 69%
  update 400: value 0.645 to 0.645, chance to end 0.501 to 0.526, steps with the busier option 54% to 69%
margin 0.01: three starting tables
  update   0: value 0.088 to 0.090, chance to end 0.498 to 0.501, steps with the busier option 51% to 59%
  update  25: value 0.411 to 0.424, chance to end 0.480 to 0.481, steps with the busier option 53% to 66%
  update 100: value 0.603 to 0.603, chance to end 0.409 to 0.437, steps with the busier option 59% to 68%
  update 200: value 0.632 to 0.633, chance to end 0.318 to 0.354, steps with the busier option 54% to 72%
  update 400: value 0.646 to 0.646, chance to end 0.221 to 0.277, steps with the busier option 54% to 78%
margin 0.05: three starting tables
  update   0: value 0.088 to 0.090, chance to end 0.498 to 0.501, steps with the busier option 51% to 59%
  update  25: value 0.407 to 0.426, chance to end 0.378 to 0.384, steps with the busier option 58% to 71%
  update 100: value 0.602 to 0.606, chance to end 0.176 to 0.190, steps with the busier option 69% to 75%
  update 200: value 0.631 to 0.633, chance to end 0.100 to 0.111, steps with the busier option 69% to 83%
  update 400: value 0.643 to 0.646, chance to end 0.057 to 0.077, steps with the busier option 64% to 87%`}</Output>
<Prose>Our options do <em>not</em> shrink to one step without a margin. The chance to end rises from 0.50 to about 0.53 and then falls back a little. It can fall because the choice of options is random in 5% of the cases: <M>{"V"}</M> is then an average, a little below the best, and the best option gets a small push to go on. Our reading of the rest, which we did not test: both options soon become about equally good everywhere, and then nothing pulls either way. What the runs do show is that the length is set by the margin. With 0.05 the options run on for more than ten steps, with 0 for about two, and the value is the same to within 0.004. So the reward did not care. A second collapse is known too, one option doing all the work. Here the busier option had at most 87% of the steps.</Prose>
</Branch>

<H2>{"11. When to decide in larger pieces"}</H2>
<Prose>What do larger studies say? Nachum and colleagues (2019) took four simulated tasks with a four-legged robot and separated the possible benefits: learning over longer times, and exploring over longer times. Then they gave each to an agent <em>without</em> a hierarchy. With rewards added over a few steps, and exploration that keeps to one direction for a while, the flat agents did about as well as the hierarchical one on most of the tasks. Each of the two flat agents fell short on one. Their conclusion is that most of the benefit was exploration. They tested few designs and few tasks, five runs each, and did not test whether the parts can be used again. Jong, Hester and Stone (2008) had found the same direction in small rooms: replay alone matched options that had been discovered, an optimistic start removed their effect, and options offered everywhere pulled the walker back to the doors.</Prose>
<Prose>Exploration is not the last word, though. Park and colleagues (2025) learn from fixed logs, where nothing is explored at all. On four hard robot tasks many methods stopped improving even with up to a billion steps of data. Making the horizon shorter, with n-step targets and with a policy in two levels, helped substantially. (An n-step target is <a href={steps}>right only for the policy that chose the steps in between</a>, or if they were all best moves. In a log that is not a given.) They report four runs for most of it and an idealised setting, with states instead of pictures and logs that cover the task. There the gain lies in how far values and decisions have to reach. This is what we had read by December 2026, not a survey. For learning from logs see <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>.</Prose>
<Table caption="Questions to ask before adding a level" headings={['Question', 'If yes', 'If no']} rows={[['Do the pieces lead to places the task needs?', 'learning can be faster: with gate whistles it was, for both goals we tried', 'they may only add choices or carry the learner away: with the far corners 1 of 200 runs was solved'], ['Will single moves stay available?', 'the best plan stays possible', 'the best plan may be lost: compare it with the best the pieces allow'], ['Have you tried the cheap rivals?', 'say how much is left for the hierarchy. Against backward replay we found: not settled for the trough, about 8 times sooner for gate s', 'the gain may belong to random moves that last, targets over several steps, replay in reverse order or hindsight goals'], ['Can luck decide where a step leads?', 'choose hindsight goals with care', 'relabelling is safe'], ['Will the same pieces serve many tasks?', 'the cost of making them is shared; we did not test this', 'count that cost too']]} />
<Prose>So, back to the dog. As we read our runs, a whistle helps when it takes the dog to places the task needs; it costs when it carries the dog past the place that matters, or only adds choices. That is a reading of two goals on one farm, not a law. And before you thank the whistle, ask how far a cheaper rival gets without it.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>Each task has a world of its own. Try it before you open the hint.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Tea or a cold drink"}</H3>
<Prose>Boiling the kettle takes 2 or 4 minutes, each with chance 1/2. Each minute costs 1, and the tea is worth 6 when it is ready. A cold drink now is worth 2. With <M>{"\\gamma=0.9"}</M>, which do you take? Which would you take with a single γ for the whole wait?</Prose>
<details><summary>Hint</summary><Prose>Work out the two waits one by one: what is paid on the way, and what the tea still counts.</Prose></details>
<details><summary>Solution</summary><Prose>Two minutes: −1.9 + 0.81 · 6 = 2.96. Four minutes: −3.439 + 0.6561 · 6 = 0.4976. The mean is 1.7288, less than 2: take the cold drink. A single γ gives −3 + 0.9 · 6 = 2.4 and boils the kettle.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. One step of the round"}</H3>
<Prose>A postman follows the option “finish this street”. One step pays 1. In the new place the option would end with chance 0.25. Going on with it is worth 4 there, and the best choice is worth 6. <M>{"\\gamma=0.9"}</M>. (a) What is the look-inside target? (b) What is it if the working day <em>ends</em> on this step? (c) What if the recording is only <em>cut</em> there?</Prose>
<details><summary>Hint</summary><Prose>Which of the two events tells you something about what is still to come?</Prose></details>
<details><summary>Solution</summary><Prose>(a) 0.75 · 4 + 0.25 · 6 = 4.5, so 1 + 0.9 · 4.5 = 5.05. (b) Nothing follows: 1. (c) The cut says nothing about the street, so the target is 5.05 again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The tractor’s way out"}</H3>
<Prose><em>Needs section 4.</em> A tractor must leave a barn and reach a yard. By the near door it is out in 2 minutes and needs 9 more. By the far door it is out in 4 and needs 5 more. A gap in the fence takes 3 and then 4, but the driver’s instructions say “leave by a door”. Name the best time overall, the hierarchically optimal time and the recursively optimal time. If a learner chooses only the door and is judged by the whole trip, which does it find?</Prose>
<details><summary>Hint</summary><Prose>For each of the three, ask what may be chosen and what the choice is judged by.</Prose></details>
<details><summary>Solution</summary><Prose>Overall: the gap, 3 + 4 = 7. Within the instructions, judged by the whole trip: the far door, 4 + 5 = 9. Each part best by itself: the near door, since 2 is less than 4, and then 9, together 11. A learner at the open choice, judged by the whole trip, finds 9.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A kite over the roof"}</H3>
<Prose>You throw a line over a roof. A throw works with chance 0.12, and either way the attempt is over. Using the ladder always works and is worth 0.35. Every attempt was made for the goal “over the roof”. What does a table believe about the throw after relabelling with 2 later goals per step? With 4? What would you change?</Prose>
<details><summary>Hint</summary><Prose>Count the rows that land in the table for “over the roof”, from 100 throws.</Prose></details>
<details><summary>Solution</summary><Prose>With 2: 12 · 3 = 36 rows that worked and 88 that did not, 36/124 = 0.290. The ladder is still chosen. With 4: 60 and 88, 60/148 = 0.405, and the throw is chosen, wrongly. Draw the extra goals without looking at where the line fell, or keep only the goal the throw was made for, or weight the rows.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A replay function under review"}</H3>
<Prose>A colleague stores one row per finished option: the rewards on the way, the place where it stopped, two flags for the walk, and whether the option itself had ended. This function builds the learning target, for the old goal or for a new one. It has three faults. Find them, and give one small test for each.</Prose>
<CodeBlock language="python" filename="target.py">{`GAMMA = 0.95


def target(row, Q, goal):
    """row: rewards, place, terminated, truncated, option, option_ended."""
    total = sum(GAMMA ** i * r for i, r in enumerate(row["rewards"]))
    if row["terminated"] or row["truncated"]:
        return total
    return total + GAMMA * max(Q[goal][row["place"]].values())`}</CodeBlock>
<details><summary>Hint</summary><Prose>Take a row of three steps with rewards 0, 0, 0 that stops at a place which is then made the goal. Then a row that was cut in the middle of the option.</Prose></details>
<details><summary>Solution</summary><Prose>First, a new goal keeps the old rewards and the old ending. Second, the value after <M>{"k"}</M> steps is discounted once instead of <M>{"k"}</M> times. Third, a cut is treated as an end; if the option was still running, its own value belongs there, and otherwise the best one. The repaired function, and the tests:</Prose>
<CodeBlock language="python" filename="target_repaired.py">{`GAMMA = 0.95


def target(row, Q, goal):
    """The walk ends with reward 1 at the goal; every other step pays 0."""
    k, place = len(row["rewards"]), row["place"]
    if place == goal:                                    # worked out afresh for this goal
        return GAMMA ** (k - 1)
    values = Q[goal][place]
    after = max(values.values()) if row["option_ended"] else values[row["option"]]
    return GAMMA ** k * after                            # a cut is no end


row = dict(rewards=[0, 0, 0], place="oak", terminated=False, truncated=True, option="w", option_ended=False)
Q = {"oak": {"oak": {"w": 0.0, "n": 0.0}}, "trough": {"oak": {"w": 0.4, "n": 0.6}}}
assert abs(target(row, Q, "oak") - 0.95 ** 2) < 1e-12                                # new reward, new ending
assert abs(target(row, Q, "trough") - 0.95 ** 3 * 0.4) < 1e-12                       # cut: the same option goes on
assert abs(target({**row, "option_ended": True}, Q, "trough") - 0.95 ** 3 * 0.6) < 1e-12   # k steps, free to choose
print("three tests passed")`}</CodeBlock>
<Prose>The function asks only where the option stopped. If it passed the new goal on the way, the row has to be shortened to that step first.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Which way does the ending move?"}</H3>
<Prose><em>Needs section 10.</em> In one cell option A is worth 5.0 and option B 4.8. A fresh choice always takes the better one. In option-critic, which way does the chance to end move for A and for B with a margin of 0, of 0.1 and of 0.5?</Prose>
<details><summary>Hint</summary><Prose>Compute “value of going on, minus value of choosing afresh, plus margin” for each.</Prose></details>
<details><summary>Solution</summary><Prose>The fresh choice is worth 5.0. For A the sums are 0, 0.1 and 0.5: no push, down, down. For B they are −0.2, −0.1 and 0.3: up, up, down. With 0.5 even the worse option learns to run on. A large margin buys length with value.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Five robots in a warehouse"}</H3>
<Prose>A team trains robots to fetch parcels and counts how many of 100 runs succeed after a million steps. All five agents were tuned alike. (We made the numbers up for this task.)</Prose>
<Table caption="Runs that succeed" headings={['Agent', 'Of 100 runs']} rows={[['flat', '31'], ['two levels; the upper one chooses every 10 steps', '78'], ['the same two levels; the upper one chooses at every step', '40'], ['flat, each random move is held for 10 steps', '74'], ['flat, targets over 10 steps', '35']]} />
<Prose>95% intervals for some differences, in points: 78 − 74: −8 to 16. 74 − 31: 31 to 55. 35 − 31: −9 to 17. 78 − 40: 25 to 51. The team writes: “Hierarchy works because it carries rewards back faster.” Which parts of that sentence do the numbers support, which do they speak against, and which do they leave open?</Prose>
<details><summary>Hint</summary><Prose>For each pair of rows, say in words the one thing that differs. An interval that holds 0 is not a proof of equality.</Prose></details>
<details><summary>Solution</summary><Prose>“Hierarchy works”: the two-level agent beats the flat one here. But a flat agent with held moves gets 43 of the 47 points. Whether two levels are better than that is not settled: from 8 points worse to 16 better. “Because it carries rewards back faster”: longer targets alone show no gain, though anything from −9 to 17 points is possible, so the sentence has no support. It is not refuted either, since longer targets might help only together with something else. The third row says that two levels without lasting choices lose most of the gain. All this fits one reading, that choices which last are what helped, probably in exploring. It is still one task, and nothing was tested about using the same parts again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A marching band"}</H3>
<Prose>A band has 40 pieces to learn. Practised directly, a piece takes 2 hours. If the turns are drilled first, which costs 6 hours once, a piece takes half an hour less. But in every fourth piece the turns are danced in a form of their own. There the drilled turn must be unlearned, and the piece takes a quarter of an hour <em>more</em>. Does the drill pay for 40 pieces? Counting with the average piece, from how many pieces on? Which number would you check first, and what does this have in common with task 3?</Prose>
<details><summary>Hint</summary><Prose>Work out the mean saving per piece, with the pieces that lose time counted in.</Prose></details>
<details><summary>Solution</summary><Prose>Of 40 pieces, 30 save half an hour and 10 lose a quarter: 15 − 2.5 = 12.5 hours, more than 6, so 6.5 hours are left. On average a piece saves 0.3125 hours, and 6/0.3125 = 19.2: the drill pays from 20 pieces on. Check the share of pieces with turns of their own first. If it were two in three, the drill would never pay. As in task 3, a part that is best by itself need not be the best part of the whole.</Prose></details></div>
</section>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, section 17.2. Three pages on options, after section 3 of this lesson.</li>
<li><a href="https://arxiv.org/abs/1707.01495">Andrychowicz and colleagues (2017), Hindsight Experience Replay</a>. Short and clear; read it after section 8, and ask at each task whether luck plays a part.</li>
<li><a href="https://arxiv.org/abs/1909.10618">Nachum and colleagues (2019), Why Does Hierarchy (Sometimes) Work So Well in Reinforcement Learning?</a> A model of how to separate explanations.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Unless a line says otherwise, we read the parts that the lesson uses and not the whole paper.</Prose>
<ul><li>Sutton, Precup and Singh (1999), Between MDPs and semi-MDPs: A Framework for Temporal Abstraction in Reinforcement Learning, Artificial Intelligence 112: options, planning, interruption, intra-option learning.</li>
<li>Parr and Russell (1997), Reinforcement Learning with Hierarchies of Machines, NIPS 10. Most of the paper.</li>
<li><a href="https://arxiv.org/abs/cs/9905014">Dietterich (2000), Hierarchical Reinforcement Learning with the MAXQ Value Function Decomposition</a>.</li>
<li>Jong, Hester and Stone (2008), The Utility of Temporal Abstraction in Reinforcement Learning, AAMAS. Almost the whole paper.</li>
<li><a href="https://arxiv.org/abs/1609.05140">Bacon, Harb and Precup (2017), The Option-Critic Architecture</a>, and <a href="https://arxiv.org/abs/1709.04571">Harb and colleagues (2018), When Waiting Is Not an Option: Learning Options with a Deliberation Cost</a>.</li>
<li><a href="https://arxiv.org/abs/1707.01495">Andrychowicz and colleagues (2017), Hindsight Experience Replay</a>: the main text and part of the appendix.</li>
<li><a href="https://arxiv.org/abs/2207.01115">Schramm and colleagues (2022), USHER: Unbiased Sampling for Hindsight Experience Replay</a>. First half.</li>
<li><a href="https://arxiv.org/abs/1703.01161">Vezhnevets and colleagues (2017), FeUdal Networks for Hierarchical Reinforcement Learning</a>.</li>
<li><a href="https://arxiv.org/abs/1805.08296">Nachum, Gu, Lee and Levine (2018), Data-Efficient Hierarchical Reinforcement Learning</a>: HIRO.</li>
<li><a href="https://arxiv.org/abs/1712.00948">Levy and colleagues (2019), Learning Multi-Level Hierarchies with Hindsight</a>: HAC.</li>
<li><a href="https://arxiv.org/abs/1909.10618">Nachum and colleagues (2019), Why Does Hierarchy (Sometimes) Work So Well in Reinforcement Learning?</a> The main text.</li>
<li><a href="https://arxiv.org/abs/2006.01782">Dabney, Ostrovski and Barreto (2020), Temporally-Extended ε-Greedy Exploration</a>: random moves that last. First pages.</li>
<li><a href="https://arxiv.org/abs/2506.04168">Park and colleagues (2025), Horizon Reduction Makes RL Scalable</a>.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now describe an option by its start, its inner policy and its ending; compute the value of a choice that takes a random time, and what to add when a walk is cut inside it; count what options save in planning and when they only cost; test whether a gain comes from better steps or better values; store a walk for a goal it was not meant for; and see when luck makes that wrong. After section 4 you can also tell the best plan of a program from the best plan, and after section 10 say which way an option’s ending moves and why a learning dog unsettles its handler.</Prose>
<Prose>Where this leads: <a href={models}>Model-Based RL (Dreamer, MuZero, World Models)</a> learns the map that section 3 took as given. <a href={shaping}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a> and <a href={atari}>R2D2, Agent57 & Atari-Scale RL</a> attack long searches with payments for new places instead of whistles. <a href={topic('decision-transformer-sequence-modeling-for-rl')}>Decision Transformer & Sequence Modeling for RL</a> gives a policy a wanted return as its extra input, where section 7 gave it a goal.</Prose>
</section>
</div> };
