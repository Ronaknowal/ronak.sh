import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/rl-contracts-reading-flow/RlcShared.jsx';
import { BatchFigure, ClockFigure, ConstantFigure, DockFigure, ExchangeFigure, HorizonFigure, MiddleFigure, ProfileFigure, RunsFigure, TasksFigure, TwoStopsFigure } from '../../components/lesson-labs/rl-contracts-reading-flow/RlcFigures.jsx';
import { LimitLab, StudyLab, TargetLab } from '../../components/lesson-labs/rl-contracts-reading-flow/RlcLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/rl-contracts/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module = 'reinforcement-learning', hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const mdp = lesson('mdps-bellman-equations-dynamic-programming');
const prediction = lesson('monte-carlo-temporal-difference-td-methods');
const qLearning = lesson('q-learning-sarsa');
const hypothesis = lesson('hypothesis-testing-confidence-intervals', 'math-foundations', '#9-choose-and-check-a-different-method');
const tuning = lesson('cross-validation-hyperparameter-tuning', 'classical-ml');
const effect = lesson('effect-sizes-cohen-s-d-hedges-g', 'llm-evaluation');
const sims = lesson('simulation-environments');
const pomdp = lesson('partial-observability-belief-states-recurrent-policies');
const dqn = lesson('dqn-rainbow-extensions');
const gae = lesson('baselines-advantage-estimation-gae');

const LOOP = `obs, info = env.reset(seed=0)
over = False
while not over:
    action = choose(obs)
    obs, reward, terminated, truncated, info = env.step(action)
    over = terminated or truncated`;

const RLIABLE = `import numpy as np
from rliable import library, metrics

scores = {"keeps": keeps, "stops": stops}        # arrays, runs x tasks
point, interval = library.get_interval_estimates(
    scores, lambda x: np.array([metrics.aggregate_iqm(x)]), reps=50000)`;

const GYM_BATCH = `import gymnasium as gym
import numpy as np

envs = gym.vector.SyncVectorEnv(
    [lambda: gym.make("CartPole-v1") for _ in range(8)],
    autoreset_mode=gym.vector.AutoresetMode.NEXT_STEP)
obs, info = envs.reset(seed=0)
skip = np.zeros(8, bool)                     # rows whose action is ignored
for _ in range(steps):
    actions = choose(obs)
    next_obs, reward, terminated, truncated, info = envs.step(actions)
    store(obs, actions, reward, next_obs, terminated, keep=~skip)
    skip = terminated | truncated            # the next row only restarts these
    obs = next_obs`;

export default { title: 'RL Environment Contracts, Termination & Evaluation', readTime: '~95 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="rlc-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Returns, discounting, action values and the Q-learning update with its next-state guess; mean, spread and a 95% interval. No neural networks are used, and no RL library is needed.">An episode is over. Did the task end, or did we only stop watching? You will see how an environment reports the difference, what a learner must do with it, and what goes wrong when it does not. Then the same care moves one level up: how to score a learner, and how to tell whether one learner is better than another.</LessonIntro>
<Prose opening="exploration">In the first two labs, change one control at a time and read the sentence below the controls. In the third, draw new studies several times: how much the answer changes is the point.</Prose>
<Prose opening="route">The lesson fits two sittings: sections 1 to 6 are about the environment and the target, sections 7 to 11 about comparing learners. For a first pass, leave out the parts marked “Deeper”, the long programs and practice 6 and 7.</Prose>

<Prose>A cart works on a dock. At the far end stands a pile, and every step spent loading there pays 3. A ferry leaves from the same place: boarding pays 30 once, and the work is over. Loading for good is worth far more than one ferry ticket. Two copies of one learning program practise in shifts of 6 steps, and they differ in half a line of code. One learns to load. The other usually learns to board the ferry. Then we test both over 6 steps, the length they were trained with, and the one that boards scores 30 against 12. Which copy has the bug, and what is wrong with the test?</Prose>
<DockFigure />
<Prose>The planks are numbered 0 to 4. The cart can go left, stay, or go right. Moves are certain and pay nothing, left from plank 0 changes nothing, and an episode starts on a random plank. We discount with <M>{"\\gamma=0.95"}</M>: a reward that comes <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> times as much. Before we can find the bug, we need to know exactly what the program hears from the dock.</Prose>

<H2>{"1. One exchange: reset and step"}</H2>
<Prose>The learner never sees the dock itself. It holds an object, called <Id>env</Id> for environment, that plays the world. The object says which actions are legal and what an observation looks like (here: actions 0, 1, 2 and one plank number), and it answers two calls.</Prose>
<ExchangeFigure />
<ul>
<li><Id>reset()</Id> starts an episode and returns the first <strong>observation</strong>, what the agent gets to see. On the dock this is the whole state, the plank number.</li>
<li><Id>step(action)</Id> plays one step. It returns the reward for <em>this</em> action and the observation that follows it.</li>
</ul>
<Prose>In full, <Id>step</Id> returns five things. This is the contract of Gymnasium, the most widely used Python interface for such environments, and our dock follows it.</Prose>
<CodeBlock language="python" filename="one_episode.py">{LOOP}</CodeBlock>
<Table caption="What one step returns" headings={['Name', 'Meaning', 'On the dock']} rows={[
  ['obs', 'the next observation', 'the new plank'],
  ['reward', 'pay for the action just taken', '0, 3 or 30'],
  ['terminated', 'the task itself is over', 'true after boarding'],
  ['truncated', 'the episode was cut from outside', 'true when the shift is up'],
  ['info', 'extra facts for people and logs', 'empty'],
]} />
<Prose>Three details matter later. The observation that comes with the last step is a real one: the cart did arrive there, although it takes no action from it. After an episode is over, the only legal call is <Id>reset()</Id>; our dock refuses a further step with an error. And <Id>info</Id> is not for the policy: an agent that reads it may be using something it will not have at work.</Prose>
<Prose>Two of the five values say “over”. Why is one not enough?</Prose>

<H2>{"2. Ended, or cut"}</H2>
<Prose>Here are two episodes from plank 2, four steps each.</Prose>
<TwoStopsFigure />
<Prose>The first cart boarded the ferry. The task has no future: whatever we wait for, nothing more will be paid. This is <strong>terminated</strong>: the episode <em>ended</em>. The second cart was loading when our shift clock rang. The pile is still there and loading would have gone on paying 3 a step. We did not see it, because we stopped watching. This is <strong>truncated</strong>: the episode was <em>cut</em>.</Prose>
<Prose>One question separates them: <em>if nobody had stopped the run, would anything more happen that counts?</em> If yes, the episode was truncated. If no, it was terminated. A time limit is the usual reason for stopping a run, but not the only one.</Prose>
<Table caption="Seven ways for an episode to be over" headings={['What happened', 'Flag', 'Why']} rows={[
  ['A maze robot reaches the exit', 'terminated', 'reaching it was the task'],
  ['A walking robot falls, and the task says a fall is final', 'terminated', 'the rules pay nothing after a fall'],
  ['A maze robot has used the 200 steps we allow while it learns', 'truncated', 'the maze is still there'],
  ['The disk with the logs is full and we stop the program', 'truncated', 'the robot could have gone on'],
  ['A quiz gives 60 seconds and points only within them', 'terminated', 'after the bell nothing counts: the clock belongs to the task'],
  ['A drone leaves the area its camera covers', 'it depends', 'terminated if leaving is a rule of the task, truncated if only our view ends'],
  ['The robot reaches the exit exactly on step 200', 'both', 'the task is over, and the limit was hit as well'],
]} />
<Prose>The drone shows that the answer is not in the event but in the task. Whoever writes the environment has to decide, and write it down. When both flags are true, there is no future, so <Id>terminated</Id> decides. With several agents, one of them can leave while the others go on; <a href={lesson('multi-agent-rl-marl') + '#8-at-the-show-only-your-own-view'}>Multi-Agent RL (MARL)</a> adds a third mask for that.</Prose>
<Prose>Where does the time limit live? Usually not in the task. A <strong>wrapper</strong> is an object that holds an environment and answers the same calls, changing something on the way. <Id>TimeLimit</Id> counts the steps and sets <Id>truncated</Id> when the limit is reached; the dock inside knows nothing about it.</Prose>
<Prose>So the flags describe two different facts. What should a learner do with each?</Prose>

<H2>{"3. The value after the last step"}</H2>
<Prose>Q-learning (<a href={qLearning}>Q-Learning & SARSA</a>) moves an entry of its table towards a target: the reward plus the discounted value of what comes next, read from the table itself. Using a stored guess for the rest is called <strong>bootstrapping</strong>. At a boundary the question is whether there is a rest.</Prose>
<ul>
<li>After an ending there is none. The target is the reward alone.</li>
<li>After a cut there is a rest, and we have a guess for it: the value of the last observation. The target keeps it.</li>
</ul>
<Equation label="Target at a boundary">{"\\text{target}=r+\\gamma\\,(1-\\text{terminated})\\,V(s')"}</Equation>
<Prose>Here <M>{"s'"}</M> is the observation returned by the last step, and <M>{"V(s')"}</M> is its value: in Q-learning, the largest entry of its row. The flag counts as 1 or 0. <Id>truncated</Id> does not appear at all. In the lab, which boundaries make the two rules differ?</Prose>
<TargetLab />
<Prose>Only one case differs: cut, and not ended. A cart at the pile earns 3 and is cut off. The correct target is <M>{"3+0.95\\cdot 60=60"}</M>. The faulty half line writes <Id>terminated or truncated</Id> in place of <Id>terminated</Id> and gets 3. If the stored value is still 0, as at the start of learning, the two agree; the damage grows as the table learns.</Prose>
<Prose>This also explains why the older single flag, usually called <Id>done</Id>, was split: it could say that an episode was over, and the learner could not tell which target to use. The combined flag still has its uses: it decides when to call <Id>reset()</Id> and, for a learner that adds up several rewards, where the sum is cut.</Prose>
<Prose>Another way to see the rule: pretend that a task which ends goes on for ever in a resting state that pays 0. Then every episode has a future, and after an ending its value happens to be 0. A cut has no such state.</Prose>
<H3>{"Deeper: targets over several steps, traces and stored rows"}</H3>
<Prose>A learner that adds up several rewards before it bootstraps (<a href={prediction + '#4-what-bias-means-here-and-how-far-to-look'}>Monte Carlo & Temporal Difference Methods</a>) meets the boundary in the middle of its sum. Say it wants <M>{"n"}</M> rewards. Let <M>{"k"}</M> be the number it really gets before the first flag, or <M>{"n"}</M> if no flag comes first. Then</Prose>
<Equation label="Target over several steps">{"\\begin{aligned}\\text{target}=\\;&\\sum_{i=1}^{k}\\gamma^{\\,i-1}r_{t+i}\\\\&+\\gamma^{k}\\,(1-\\text{terminated})\\,V(s_{t+k})\\end{aligned}"}</Equation>
<Prose>where <Id>terminated</Id> is the flag of the <M>{"k"}</M>-th of these steps. Example with <M>{"n=5"}</M>: a cart on plank 3 moves right, loads once, and is cut after these <M>{"k=2"}</M> steps on plank 4. The target is <M>{"0+0.95\\cdot 3+0.95^2\\cdot 60=57"}</M>, exactly what plank 3 is worth. The power of <M>{"\\gamma"}</M> is <M>{"k"}</M>, not <M>{"n"}</M>.</Prose>
<Table caption="Two flags, two jobs" headings={['Expression', 'Decides']} rows={[
  ['terminated', 'whether the value of the last observation is kept'],
  ['terminated or truncated', 'where a sum of rewards or a trace is cut, and when to reset'],
]} />
<Prose>There is a third case, in which no flag is set. Many learners collect a fixed number of rows, say 2,048, and then pause to update. If the collected piece <strong>runs out</strong> in the middle of an episode, nothing happened to the episode: the environment reports neither flag. The sum has to be cut there, because the next rewards are not collected yet, and the value of the last observation is kept. But nothing is reset. After the update the same episode goes on.</Prose>
<Prose>A learner that stores rows for later use must store <Id>terminated</Id>, not the combination: once the two are merged, no later step can separate them. And a learner that uses complete returns only, with no stored guess, has no repair for a cut episode. Its return is missing a part, and averaging it as if it were complete is an error.</Prose>
<Prose>The kept value is a guess. While the table is poor, the target at a cut is poor too, like every other bootstrapped target. What the rule removes is the error that would remain however long we train. How large is that error?</Prose>

<H2>{"4. A wrong mask is a shorter sight"}</H2>
<Prose>We can compute where both copies of the program are heading. Let both practise with random actions, so that they see the same data, and call them <strong>keeps</strong> (the correct target keeps the value at a cut) and <strong>stops</strong> (the faulty one treats a cut as an ending). With a limit of 6 steps, these are the values their tables settle on for plank 4:</Prose>
<Table caption="Exact values on plank 4, training limit 6" headings={['Copy', 'left', 'stay (load)', 'right (board)', 'Choice']} rows={[
  ['keeps', '54.2', '60', '30', 'load'], ['stops', '20.8', '28.3', '30', 'board']]} />
<Prose>Loading for good pays 3 a step for ever, <M>{"3/(1-0.95)=60"}</M>. “Stops” sees only 28.3 of that, a little less than the ferry pays, and boards. Where does the number come from?</Prose>
<Prose>Most loading steps are followed by another step, and some are the last one of a shift. Let <M>{"c"}</M> be the share of visits to (plank 4, stay) that fall on the last step before a cut. Here <M>{"c=0.112"}</M>. In that share of its updates, “stops” replaces the value of what follows by 0, so on average its target is</Prose>
<Equation label="Average faulty target">{"r+\\gamma\\,(1-c)\\,V(s')"}</Equation>
<Prose>That is the target of a learner with a smaller discount, <M>{"0.95\\cdot(1-0.112)=0.844"}</M>. And since boarding is the best action “stops” knows on plank 4, the next value is 30, so loading is worth <M>{"3+0.844\\cdot 30=28.3"}</M>. The faulty copy is not random or broken. It solves another task correctly, one in which the future counts for less. The share <M>{"c"}</M> differs from entry to entry, and so does this hidden discount.</Prose>
<Prose>Loading beats the ferry as long as <M>{"3/(1-\\gamma')>30"}</M>, so the discount <M>{"\\gamma'"}</M> must stay above 0.9. How long must the training limit be before the faulty copy gets it right?</Prose>
<LimitLab />
<Prose>At the starting settings the choice flips between limits 11 and 12. A longer limit makes cuts rarer and the bug smaller, but even at 50 steps “stops” values loading at 52.1, not 60. Its choice is right and its numbers are wrong. Set the ferry to pay 5 and both copies always load: a fault in the target does not have to show in the behaviour. That will matter in section 10.</Prose>
<Prose>These are the values after endless practice. In 100 real runs of 20,000 steps, does the same thing happen?</Prose>
<Program file="mask.py" />
<Output file="mask.py" />
<Prose>“Keeps” finds the best plan in every run. “Stops” boards in 74 of 100. In the other 26 it loads, because 28.8 and 30 are close and the table still moves with every update. A bug that shows in three runs out of four is easy to meet and easy to miss.</Prose>
<Prose>The share <M>{"c"}</M> came from a fixed way of acting. When the policy improves during learning, it visits the planks at other times, <M>{"c"}</M> changes, and the faulty target aims at something that moves with the behaviour. The formula holds for a table and a fixed behaviour. In other cases, too, the faulty learner leaves out a part of the future. Whether its values then come out too low or too high depends on the rewards: here they are positive and the values are too low. Where every step costs something, the forgotten part is a cost, and the values are too high.</Prose>
<H3>{"The opposite mistake"}</H3>
<Prose>What if a program never drops the value and bootstraps after real endings as well? In our table nothing happens at first sight: nobody ever acts from the ferry, so its row stays 0. The damage appears when the program reads the <em>first observation of the next episode</em> by mistake, as batches make easy (section 6). Then boarding seems to pay 30 <em>and</em> start a new shift, and with limit 6 the values on plank 4 become 175, 189 and 198.</Prose>
<Prose>One look exposes this. No step pays more than 3 except the ferry, once, so no value on the dock can exceed 60. Work out such a bound for your own task and check the learned values against it; it costs one line.</Prose>
<FlowCheck prompt={<>A task pays at most 2 per step and never ends. With <M>{"\\gamma=0.9"}</M>, a learned value reads 31. What do you know?</>}><Prose>No value can exceed <M>{"2/(1-0.9)=20"}</M>, so something is wrong: the target, the mask, or the learning itself is running away.</Prose></FlowCheck>
<Prose>So far the shift was our idea, and the task went on without it. What if the task really does end after 6 steps?</Prose>

<H2>{"5. When the clock belongs to the task"}</H2>
<Prose>Suppose the dock closes after 6 steps and only pay within them counts. By the question of section 2, step 6 is now an ending. With a known number of steps we can simply add up the pay, without a discount, and work backwards from the last step, as <a href={mdp + '#4-work-backwards-from-the-last-hour'}>MDPs, Bellman Equations & Dynamic Programming</a> does. That lesson shows that the time left is then part of the situation. Here is what it means for our cart.</Prose>
<ClockFigure />
<Prose>Read the column of plank 4 from the top. With 6 to 2 steps left the cart should load. With 1 step left it should board: 30 now, and there is no later to lose. The best plan does both, load and then leave on the very last step.</Prose>
<Prose>The same plank asks for different actions at different times, so a policy that sees only the plank cannot follow this plan. <strong>The number of steps left has to be part of the observation.</strong> How much does it cost to leave it out?</Prose>
<Program file="clock.py" />
<Output file="clock.py" />
<Prose>With the clock the mean over the five starting planks is 39. Without it, always boarding gives 30, never boarding 12, and the best we found, boarding with chance 0.73 at every step on plank 4, gives 30.49. More training cannot close this gap, since the missing thing is information.</Prose>
<Prose>Steps left and steps used carry the same information when the limit never changes. If it varies from episode to episode, show the steps left.</Prose>
<Table caption="Two kinds of limit" headings={['Question', 'The limit is ours', 'The limit belongs to the task']} rows={[
  ['Flag at the limit', 'truncated', 'terminated'],
  ['Value of the last observation', 'keep it', 'drop it'],
  ['Steps left in the observation', 'no', 'yes'],
]} />
<Prose>Why not show the clock always, to be safe? If the limit is only ours, a policy that sees it can learn a last-moment habit, such as boarding on step 6, that makes no sense at work. Note also that Gymnasium’s <Id>TimeLimit</Id> always reports <Id>truncated</Id>. If the limit belongs to your task, your own environment has to report <Id>terminated</Id>, as the class <Id>Shift</Id> in <Id>dock.py</Id> does.</Prose>
<Prose>One dock, one episode at a time, was simple. Real training programs run many environments side by side. What do they hand back when one episode ends and the others go on?</Prose>

<H2>{"6. A batch that restarts itself"}</H2>
<Prose>A batch, called a vector environment, plays several copies in step: one action for each copy goes in, one row for each copy comes out. When one copy finishes, it must be reset while the others continue. There are three ways to do this, and they put the last observation in different places.</Prose>
<BatchFigure />
<ul>
<li><strong>Next step.</strong> The last observation comes back normally. On the following call this copy ignores its action and returns the first observation of a new episode, with reward 0 and both flags false. That row is not a step of the task. Do not learn from it.</li>
<li><strong>Same step.</strong> The copy resets at once and returns the <em>new</em> episode’s first observation. The true last one moves to <Id>{"info[\"final_obs\"]"}</Id> (<Id>final_observation</Id> before version 1.0). A target that needs it must read it there.</li>
<li><strong>Disabled.</strong> Nothing restarts by itself. You reset the finished copies with a mask.</li>
</ul>
<Prose>Gymnasium has used all three. Older versions reset in the same step, newer ones wait for the next step by default, and since version 1.1 you can choose. Code written for one rule runs without any error under another, so check which rule your version uses. The program solves our dock exactly for the mistakes this invites.</Prose>
<Program file="autoreset.py" />
<Output file="autoreset.py" />
<Prose>With limit 6, reading the restarted observation at a cut lowers the value of loading from 60 to 48.9. Storing the ignored rows lowers it to 45.8. Neither changes the choice on this dock; both are wrong. With no mask on top, the values explode and the cart boards.</Prose>
<Prose>With the library, collecting correctly under the next-step rule looks like this. We have not run it here, because Gymnasium was not installed on our machine; <Id>choose</Id>, <Id>store</Id> and <Id>steps</Id> stand for your own code.</Prose>
<CodeBlock language="python" filename="gymnasium_batch.py">{GYM_BATCH}</CodeBlock>
<H3>{"Deeper: what a seed repeats"}</H3>
<Prose>A seed fixes a stream of random numbers. Seed the environment once, at the first <Id>reset(seed=...)</Id>, and call plain <Id>reset()</Id> afterwards. Passing the same seed every time replays one single start:</Prose>
<Program file="seeds.py" />
<Output file="seeds.py" />
<Prose>The third line is a quieter trap. A Gymnasium batch given seed <M>{"k"}</M> seeds its copies with <M>{"k,k+1,k+2"}</M> and so on. Runs with seeds 0 and 1 and eight copies each then share seven environment seeds, although we will soon want to call them independent. Spawn the seeds from one <Id>SeedSequence</Id> per run instead, and give the agent its own generator, so that a change in how the agent explores does not change the world it meets.</Prose>
<Prose>The learner now treats every boundary correctly. The opening still has an open half: the test said 30 against 12, in favour of the copy with the bug.</Prose>

<H2>{"7. Fix the test before you run it"}</H2>
<Prose>Our test asked: how much does each plan earn in 6 steps? Boarding earns 30 at once. Loading first has to walk to the pile and earns 12 on average over the five starts. Both numbers are correct. But we want a cart that works for as long as there is work, and 6 steps is only the length we trained with. How do the two plans compare in a longer test?</Prose>
<HorizonFigure />
<Prose>The lines cross at 12 steps. In a test of 100 steps, loading scores 294 and boarding still 30. So here is the full answer to the opening: the copy that boards has the bug, because it treats a cut as an ending, and the test hid it, because it stopped at the same place. <strong>The length of a test is part of the question.</strong> Choose it from the job, not from the training limit.</Prose>
<Prose>Several other choices can turn a comparison round as well. Settle them before the first run and write them down.</Prose>
<Table caption="Decide before you run" headings={['Choice', 'A sound default', 'Why']} rows={[
  ['Which score', 'evaluation return: separate episodes, exploration off', 'training return also contains the cost of exploring; use it when mistakes made while learning are what you pay for'],
  ['Which policy', 'the one you would really use', 'a policy that draws its actions can score differently from its most likely action'],
  ['When', 'at a step count fixed in advance', 'the best of many noisy scores is too high on average'],
  ['Budget', 'the same number of environment steps for all', 'more steps alone can win'],
  ['Settings', 'the same search for every learner, on seeds that are not used again', 'a tuned method beats an untuned one'],
  ['Length and episodes', 'from the job; the same for all', 'see the drawing'],
]} />
<Prose><a href={qLearning + '#5-two-scores-for-one-learner'}>Q-Learning & SARSA</a> shows how training return and evaluation return can rank two learners differently. The advice on separate seeds is the reinforcement-learning form of <a href={tuning}>tuning on data that is kept apart from the test</a>.</Prose>
<Prose>Suppose all this is settled and we run the program. Then we change nothing but the seed and run it again. How far apart are the two scores?</Prose>

<H2>{"8. One run is one sample"}</H2>
<Prose>The dock is so small that we could solve it exactly. To see how unlike two runs can be, we need tasks where learning can fail. The question stays the same: <em>does the half line of code matter?</em></Prose>
<Prose>In CartPole a pole stands on a cart, and pushes to the left or right must keep it upright. Every step pays 1, and the episode ends when the pole falls. The learner is tabular Q-learning again, with the four measurements cut into 162 table cells. It trains for 30,000 steps with a time limit of 50. Then its greedy policy is tested in 10 episodes of up to 500 steps. We trained 200 runs of each copy. Within a copy, nothing differs but the seed. Each copy uses the step size that did best for it in separate tuning runs (section 11).</Prose>
<RunsFigure />
<Prose>Look at “keeps” alone. One program, one task, and the scores go from 14 to 494. The short white mark is the mean. A single run could have shown you almost any story.</Prose>
<Prose>So the unit of evidence is a <strong>run</strong>: one complete training with its own seed. More test episodes do not replace runs. Let <M>{"\\sigma_{\\text{run}}^2"}</M> be the variance of true quality from run to run, and <M>{"\\sigma_{\\text{ep}}^2"}</M> the variance from episode to episode within a run. With <M>{"N"}</M> runs and <M>{"K"}</M> test episodes for each, independent of each other, the average score has variance</Prose>
<Equation label="Variance of the average score">{"\\frac{\\sigma_{\\text{run}}^2}{N}+\\frac{\\sigma_{\\text{ep}}^2}{N K}"}</Equation>
<Prose>A larger <M>{"K"}</M> shrinks the second part only. An error bar over 100 episodes of one trained policy describes that policy. It says nothing about the program that produced it.</Prose>
<Prose>What does this do to a usual comparison of 5 runs against 5? Take two groups of 5 from the 200 “keeps” runs, so that there is <em>no</em> difference to find. Half of the time their means differ by more than 33 points, and one time in ten by more than 81, although the mean of all runs is only 150. And if you train 5 times and report the best run, you report 245 on average.</Prose>
<Prose>Henderson and others (2018) made the same test with a published method: two groups of five runs of one algorithm, differing only in their seeds, gave learning curves that looked like two different algorithms. How many runs are enough, and how should we sum them up?</Prose>

<H2>{"9. The middle half, an interval, and what it covers"}</H2>
<Prose>The runs in the last drawing have a long tail, so a few lucky runs pull the mean up. The median ignores them, but it also ignores nearly everything else. A common compromise is the <strong>interquartile mean</strong> (IQM): sort the runs, drop the lowest and the highest quarter, and average the rest. Here it is for the first eight “keeps” runs, rounded.</Prose>
<MiddleFigure />
<Prose>If the number of runs is not a multiple of 4, we round the number dropped at each end down, as SciPy’s <Id>trim_mean</Id> does.</Prose>
<Prose>The IQM has a price: <strong>it can drop up to a quarter of failed runs without a trace.</strong> So always state the number of failed runs next to it, and say beforehand what counts as failed. And if your question is about average cost or regret, where every failure is paid for, use the mean.</Prose>
<Prose>One number needs an interval. The <a href={hypothesis}>bootstrap</a> imitates a repeat of the study: draw <M>{"N"}</M> runs from your <M>{"N"}</M> runs with replacement, compute the IQM, do this some thousand times, and take the range that holds the middle 95%. The thing we redraw is the run, never the episode. To compare two learners, redraw both and look at the interval of the <em>difference</em>. Two separate intervals may overlap although the difference is settled.</Prose>
<Prose>Such an interval is an approximation, and with few runs a poor one. We can check it here, because we have 200 runs of each copy. Treat them as the whole population, draw small studies from them, and count. What happens at 3 runs, and from how many runs on can you trust the result?</Prose>
<StudyLab />
<Prose>Compare “keeps” with itself first. Any interval that leaves out 0 is then a false alarm, and there should be about 5 in 100. From 10 runs on this is roughly what you get. At 3 runs there are far more. A larger count, 2,000 studies for every row, gives:</Prose>
<Table caption="Small studies drawn from the 200 runs, in percent" headings={['Runs per learner', 'interval of one learner contains its true IQM', 'false alarm: “keeps” differs from itself', 'the real gap is found']} rows={[
  ['3', '74', '20', '43'], ['5', '90', '7', '35'], ['10', '94', '4', '56'], ['20', '94', '5', '87'], ['50', '96', '4', '100']]} />
<Prose>In the first row nothing is dropped, because a quarter of 3 rounds down to 0. The “IQM” of 3 runs is simply their mean, so 43 against 35 is not a gain from having fewer runs.</Prose>
<Prose>With 3 runs the “95%” interval is no such thing: it is too narrow, and it also reports a difference between a learner and itself far too often. So its finds of the real gap are worth little. Ten runs are a sensible least, and even they miss a gap as large as this one in 44 of 100 studies. An interval that contains 0 therefore means <em>not settled</em>. It does not mean <em>equal</em>.</Prose>
<Prose>And know what an interval leaves out. It answers: what if we repeated the final runs with new seeds? It does not cover the settings we chose from a few noisy tuning runs, nor the choice of tasks.</Prose>
<Prose>One more distinction. The interval shrinks as you add runs, since it is about the average. The spread of the runs does not shrink. Someone who will train once should look at the spread: 90% of the “keeps” runs lie between 37 and 281.</Prose>
<FlowCheck prompt="A paper reports 3 runs per method and two intervals that do not touch. What would you ask for?"><Prose>More runs, at least about 10 per method, all scores as dots, and the interval of the difference. With 3 runs, false alarms are common.</Prose></FlowCheck>
<Prose>On CartPole with a training limit of 50, the bug costs a lot. Does it elsewhere?</Prose>

<H2>{"10. Several tasks: look before you add up"}</H2>
<Prose>Before you look at more results: must the correct target score higher? No, for three reasons.</Prose>
<ul>
<li>Training stops early. An error in the target can still be small, or by luck push the learner the right way.</li>
<li>A coarse table puts different situations into one cell. Then even the correct target is not promised the best policy.</li>
<li>A cut counted as 0 is a hidden payment. If all rewards are negative, 0 is a prize and being cut looks attractive. If they are positive, 0 is a penalty.</li>
</ul>
<Prose>The correct target is still the one to use. It aims at the values of the task itself, as the dock shows exactly. And in a task that never ends, what it aims at ranks the plans in the same order wherever the scale of rewards happens to have its zero. A score cannot show either. Keep this in mind while you look at the next drawing.</Prose>
<Prose>We ran both copies on three more tasks: a pendulum that must be swung up, a weak car that must rock its way up a hill, and the courier grid of <a href={mdp + '#6-the-courier-grid'}>MDPs, Bellman Equations & Dynamic Programming</a>. CartPole appears twice, with a training limit of 50 and with its usual 500. These are our own programs, written from Gymnasium’s documented equations; the pendulum has three torques here.</Prose>
<Prose>Points on CartPole and costs on Mountain Car cannot be compared. A <strong>normalised score</strong> puts them on one scale by two reference points, both of which must be named:</Prose>
<Equation label="Normalised score">{"\\frac{\\text{score}-\\text{random moves}}{\\text{simple rule}-\\text{random moves}}"}</Equation>
<Prose>0 is as good as random moves, and 1 as good as a rule we wrote by hand, such as “push the way the car already moves”.</Prose>
<TasksFigure />
<Table caption="Task by task, 200 runs per learner" headings={['Task, training limit', 'IQM, keeps', 'IQM, stops', 'difference [95%]', 'failed runs, keeps / stops']} rows={[
  ['CartPole, 50', '143', '72', '71 [57, 84]', '6 / 11'], ['CartPole, 500', '115', '108', '7 [−13, 26]', '13 / 16'], ['Pendulum, 50', '−826', '−763', '−62 [−136, 11]', '27 / 13'],
  ['Mountain Car, 200', '−702', '−836', '134 [6, 258]', '91 / 110'], ['Courier grid, 20', '3.0', '2.9', '0.1 [−0.2, 0.5]', '18 / 22']]} />
<Prose>A run counts as failed if it never reaches the hill (Mountain Car), scores no better than the average of random moves (CartPole, Pendulum), or scores 0 or less (grid).</Prose>
<Prose>Go through the table one line at a time. With a training limit of 50, the bug halves the IQM on CartPole. With the usual limit of 500, the same bug on the same task leaves no settled difference. A likely reason is that few episodes get that long: even in the final tests, the average episode lasted under 140 steps. On Mountain Car “keeps” is ahead, though the interval comes close to 0. On the grid the difference is not settled. On the pendulum it is not settled either, and there the wrong target has the higher IQM.</Prose>
<Prose>On Mountain Car look at the dots as well. Most runs either never reach the hill or score better than −400, and only few lie near the IQM itself. So look at the failures: 91 against 110 of 200. The difference is −9.5 percentage points with an interval of [−19, 0], so the counts alone do not settle it.</Prose>
<Prose>The same question has to be asked where the answer is less welcome. On the pendulum “keeps” failed 27 times and “stops” 13 times. This difference, 7 points [1, 13], leaves out 0 and favours the <em>wrong</em> target. On CartPole and the grid the failure counts are not settled.</Prose>
<H3>{"Deeper: profile and probability of improvement"}</H3>
<Prose>Is there a fair way to add the tasks up? A <strong>performance profile</strong> keeps more than one number. For every level it shows the share of runs that score above it, averaged over the tasks. We use the four tasks, with CartPole at limit 50.</Prose>
<ProfileFigure />
<Prose>A higher line is better. Where it falls through 0.5, half of the runs are above that level. If two lines cross, the better learner depends on the level you need. The <strong>probability of improvement</strong> answers another question: if I train each learner once on the same task, how often does the first one win? It is the share of pairs, with ties counted as one half, averaged over the tasks. 0.5 means no advantage. It says how often, not by how much; for that, see <a href={effect}>Effect Sizes (Cohen’s d, Hedges’ g)</a> (planned).</Prose>
<Prose>For our four tasks the probability of improvement is 0.57. The IQM over all runs together is 0.50 for “keeps” and 0.42 for “stops”, with a difference of [0.03, 0.12]: settled. The grid hardly takes part in this total: nearly all its scores lie at the top of the scale, and only 15 of the 200 grid runs of each learner fall into the middle half that is averaged. Now replace one task by its more usual version, CartPole with a limit of 500. The difference becomes [−0.01, 0.08]: not settled. Nothing changed but our choice of tasks. <strong>A total answers for the tasks someone picked, so the table for each task always stands beside it.</strong> With 57 games the choice of the summary matters as much; <a href={lesson('r2d2-agent57-atari-scale-rl') + '#10-one-number-for-57-games'}>R2D2, Agent57 & Atari-Scale RL</a> compares several on two real programs.</Prose>
<Prose>One warning before the report: a learner with a wrong target can still score higher, so a score cannot prove that a target is right. Compare with exact values on a tiny task, check the bound of section 4, and test every row of the flag table by hand.</Prose>
<H3>{"Deeper: what if we move the zero?"}</H3>
<Prose>We can try out the third reason. Add a constant <M>{"c"}</M> (not the share <M>{"c"}</M> of section 4) to every reward. In a task that never ends, this adds <M>{"c/(1-\\gamma)"}</M> to the value of every state under every policy, so no policy gains on another. CartPole does end, and there a constant alone would change the task: it pays for staying, or charges for it. So we also credit a true ending with <M>{"c/(1-\\gamma)"}</M>, which keeps the ranking of policies. Both tables start at the same shifted value. All scores below use the original rewards.</Prose>
<ConstantFigure />
<Prose>“Keeps” scored the same at every constant, in all 200 runs of both tasks. With the shifted start and the credit at endings, the constant drops out of everything it compares. For “stops” it does not drop out, and the score can change. We trained it with the same seeds at each constant, so we can redraw the changes run by run. We use means in this experiment, because the mean of the changes is the change of the means, which is not true of the IQM. On Pendulum the mean of “stops” fell by 228 [182, 275] from constant 0 to 5, and by another 140 [110, 171] from 5 to 17. On CartPole it rose by 61 [47, 75] from 0 to −1. From −1 to −2 the change is not settled.</Prose>
<Prose><strong>If its table starts at the shifted value and endings are credited, the correct learner does not react to an arbitrary constant. The wrong one still does.</strong> Depending on that constant, “stops” came out far below “keeps” or with no settled difference, and in one longer experiment ahead of it. We might have reported any of these.</Prose>
<Prose>Do not expect this from a program in which you only add a constant. If the table starts at 0 as usual, the correct learner reacts too: 0 is then a high or a low first guess, and that changes what it explores. In that case the learner reacts to its start, while the target it uses is still right.</Prose>
<Prose>Ahead? With no constant and 200,000 training steps on Pendulum, the wrong target had a mean of −522 against −569. The difference of the means is 47 [2, 91], and that of the IQMs, our usual summary, is 72 [13, 126]. The step sizes had been tuned at 60,000 steps. The interval of the means ends close to 0, as does the one for the IQM on Mountain Car, and among the 28 intervals of this study one or two such findings by chance would be no surprise. The interval of the IQMs is clearer, and it speaks for the wrong target. A wrong target can lead, so a score cannot prove that a target is right.</Prose>
<Prose>The pattern fits the third reason: a cut worth 0 is a prize where rewards are negative and a penalty where they are positive. But the constant changed three things together: what a cut is worth, the value both tables start from, and with it the exploration. We did not separate them. A note on tuning: at constants 5 and 17, “stops” chose 0.9, the largest step size we offered. At 17 the tuning scores were flat from 0.3 to 0.9, and in 30 extra runs at 5, a step of 1.0 did no better.</Prose>
<Prose>So how do you know that a target is right, if the score cannot tell? Compare with exact values on a tiny task like the dock, check the bound of section 4, and test every row of the flag table with a hand-made episode. These tests take a second.</Prose>

<H2>{"11. A report you can defend"}</H2>
<Prose>Here is the whole study in the form in which we would hand it to a colleague.</Prose>
<Table caption="The study in nine lines" headings={['Item', 'What we did']} rows={[
  ['Question', 'does keeping the value at a cut change what tabular Q-learning achieves?'],
  ['Tasks and limits', 'CartPole 50 and 500, Pendulum 50, Mountain Car 200, courier grid 20, while training'],
  ['Budget', '30,000, 60,000, 60,000 and 1,000 steps; CartPole the same at both limits; Pendulum once more with 200,000'],
  ['Settings', 'exploration 0.1; step size from six values, 30 tuning runs each, chosen by IQM separately for each copy, task and limit; for “stops” also for each constant; not tuned again for 200,000 steps'],
  ['Final runs', '200 fresh seeds per copy and task; the same ones at every constant'],
  ['Score', 'evaluation return, greedy, 10 episodes, at most 500, 200, 1,000 and 100 steps'],
  ['Summary', 'every run, IQM, failed runs, 95% bootstrap interval of the difference; means for the experiment with the constant, with the IQM beside them'],
  ['Seen beforehand', 'pilot runs on all tasks. The limit of 50 on CartPole was chosen because a pilot showed a gap there; so 500 is reported beside it. The scores of CartPole 50 and Pendulum, from the experiment with the constant, were already known when we decided to run only the other three comparisons'],
  ['Not corrected', 'the report prints 28 intervals for differences, each at 95% by itself'],
]} />
<Prose>The last two lines matter as much as the others. Our seeds were fresh, but our choices were not blind, and a reader should know that. The intervals cover the seeds of the final runs only. They do not cover the choice of step size, which can be a close call: for “stops” on CartPole with limit 50, step sizes 0.1 and 0.5 had tuning scores of 83.4 and 83.3. They do not cover the choice of tasks either.</Prose>
<Prose>Two programs did the work. This one trains and saves the score of <em>every</em> run, so that anyone can recompute the summaries. The line that this lesson is about is <Id>no_future</Id>.</Prose>
<Program file="compare.py" />
<Prose>And this one turns saved scores into the numbers above.</Prose>
<Program file="report.py" />
<Output file="report.py" />
<Prose>The usual library for this is <Id>rliable</Id>, from the authors of the IQM proposal. Its repository was archived in October 2025, so it still works as a reference but is no longer developed. The call looks like this; we have not run it here. It expects one array per learner with a row for each run and a column for each task.</Prose>
<CodeBlock language="python" filename="rliable_route.py">{RLIABLE}</CodeBlock>
<Prose>Our <Id>iqm</Id> gives the same number as <Id>scipy.stats.trim_mean</Id> with 0.25, and <Id>chance_ahead</Id> the same as SciPy’s Mann–Whitney statistic divided by the number of pairs. <Id>test_report.py</Id> checks both.</Prose>
<Prose>Two recent papers go further. Burushkina and Thomas (2026) point out that percentile intervals for the IQM have no guaranteed coverage, and derive intervals that do. Tanaka and Mahmood (June 2026) propose to report the spread of single runs, from the 5th to the 95th percentile, beside the average.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Seven ways to be over — core"}</H3>
<Prose>Give the flag for each, and the answer to the test question that leads to it. Two of them need an assumption: state it.</Prose>
<ol>
<li>The physics engine of a simulator produces infinite numbers, and the program restarts it.</li>
<li>An advertising campaign has 30 days. Money that is left afterwards is worthless.</li>
<li>A delivery robot’s battery is empty in the middle of the street.</li>
<li>A chess game is declared a draw because 50 moves passed without a capture or a pawn move.</li>
<li>A patient in a study of daily doses moves to another city, and the study loses sight of them.</li>
<li>A heating controller writes one log file per day, and each file is loaded as an episode.</li>
<li>A video game shows “level complete”, and the points of all levels are added up.</li></ol>
<details><summary>Hint</summary><Prose>Ask for each what would be paid next if nobody had intervened. In case 3, who picks up the robot?</Prose></details>
<details><summary>Solution</summary><ol>
<li>Truncated. The simulated world would have gone on; only our program failed. The last observation may be broken, so it is safest to drop this last step altogether.</li>
<li>Terminated. After day 30 nothing counts. The days left belong in the observation.</li>
<li>Depends. If a stranded robot earns nothing more, or if being stranded is a failure by the rules, terminated. If somebody recharges it and the work goes on, the episode does not even end there: the wait is a cost.</li>
<li>Terminated. The rule belongs to chess. The number of moves since the last capture or pawn move must be in the observation, or the draw comes as a surprise.</li>
<li>Truncated. Treatment and health continue; we no longer see them.</li>
<li>Truncated at every midnight. The house stays as warm as it was. Loading the days as one long run would avoid the cut.</li>
<li>Depends. If the next level follows, the task goes on and neither flag is due. If the task is defined as this one level, terminated.</li></ol></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Five rows from a batch — core"}</H3>
<Prose>A batch uses the same-step rule. The learner’s stored values are A 10, B 4, C 20, D 6, and <M>{"\\gamma=0.9"}</M>. Compute the five targets. Then repair the code.</Prose>
<Table caption="Five rows as the batch returns them" headings={['Row', 'reward', 'terminated', 'truncated', 'obs', 'final obs']} rows={[['1', '1', 'no', 'no', 'B', '—'], ['2', '0', 'no', 'yes', 'A', 'C'], ['3', '5', 'yes', 'no', 'A', 'D'], ['4', '2', 'yes', 'yes', 'B', 'C'], ['5', '−1', 'no', 'yes', 'D', 'B']]} />
<CodeBlock language="python" filename="to_repair.py">{`done = terminated | truncated
target = reward + gamma * (1 - done) * V[obs]`}</CodeBlock>
<details><summary>Hint</summary><Prose>For each row decide first whether a value is kept at all, and only then whose value it is.</Prose></details>
<details><summary>Solution</summary><Prose>Row 1: <M>{"1+0.9\\cdot4=4.6"}</M>. Row 2: cut, so the value of the true last observation C is kept, <M>{"0+0.9\\cdot20=18"}</M>. Row 3: 5. Row 4: 2, since the ending decides. Row 5: <M>{"-1+0.9\\cdot4=2.6"}</M>, with B and not D.</Prose>
<CodeBlock language="python" filename="repaired.py">{`over = terminated | truncated
last_obs = np.where(over, final_obs, obs)
target = reward + gamma * (1 - terminated) * V[last_obs]`}</CodeBlock>
<Prose>The faulty code has two mistakes. Repairing the mask alone would give 9 for row 2, computed from the first observation of the next episode.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Aim the sensor — core"}</H3>
<Prose>A probe records data for a fixed number of steps, and nothing counts afterwards. In any step it can aim its sensor, which costs 4. In every step after that it earns 1. Without aiming it earns 0. With how many steps left is aiming worth it? What must the policy see? What would a learner do that treats the end as truncated?</Prose>
<details><summary>Hint</summary><Prose>With <M>{"h"}</M> steps left, the aiming itself uses one of them. How many paying steps remain?</Prose></details>
<details><summary>Solution</summary><Prose>Aiming with <M>{"h"}</M> steps left earns <M>{"-4+(h-1)=h-5"}</M>. It pays from 6 steps left; with 5 it makes no difference; below that it is a loss. The policy must see whether the sensor is aimed <em>and</em> the number of steps left. A learner that keeps the value after the end believes that the income goes on, and would aim even on the last step if its discount is close enough to 1: with <M>{"\\gamma"}</M>, aiming seems worth <M>{"-4+\\gamma/(1-\\gamma)"}</M>, which is positive for <M>{"\\gamma>0.8"}</M>.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. The sum that ran on — core"}</H3>
<Prose>A learner uses three rewards per target and <M>{"\\gamma=0.5"}</M>. Its log shows the rewards 4, 2, 6. After the second one the time limit cut the episode; the 6 already belongs to the next episode. The last observation before the reset has value 8, and the observation after the third reward has value 12. The program reports the target 8 for the first step. How did it get this number, and what is correct? What if the second step had ended the task?</Prose>
<details><summary>Hint</summary><Prose>Write down the program’s four summands. Which of them come from another episode?</Prose></details>
<details><summary>Solution</summary><Prose>It computed <M>{"4+0.5\\cdot2+0.25\\cdot6+0.125\\cdot12=8"}</M>, straight across the cut. Correct: two rewards, then the value of the last observation of the old episode, <M>{"4+0.5\\cdot2+0.25\\cdot8=7"}</M>. After a true ending: <M>{"4+0.5\\cdot2=5"}</M>. The number 8 looks harmless, which is why such faults survive; a test with one hand-made episode finds it.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Six runs each — core"}</H3>
<Prose>Learner A scored 62, 71, 66, 59, 64, 190 and learner B 70, 74, 69, 77, 72, 20. Compute mean, median and IQM of each, and the chance that a run of B beats a run of A. Compute a 95% bootstrap interval for the difference of the IQMs with <Id>report.py</Id>. Which sentence may you publish?</Prose>
<details><summary>Hint</summary><Prose>A quarter of 6 is 1.5; round it down. For the chance, count over all 36 pairs.</Prose></details>
<details><summary>Solution</summary><Prose>Means 85.3 and 63.7, medians 65 and 71, IQMs 65.75 and 71.25. The mean prefers A because of one run, the other two prefer B. B wins 23 of the 36 pairs, a chance of 0.64. The interval of IQM(A) − IQM(B) is about −11 to 60 (it moves by a few points with the seed of the bootstrap).</Prose><Prose>A sentence you may publish: “With six runs each, we cannot say which learner is better; B was ahead in the typical run, and each learner had one run far away from its others.” Show all twelve scores, look into the runs with 190 and 20, and train more. With six runs the interval itself is likely to be too narrow.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Review a report — full route"}</H3>
<Prose>“We tuned the step size of our method on seeds 0 to 2 and report its best checkpoint on these seeds. The baseline uses its published settings. Error bars show the standard error over 100 test episodes. Episodes were cut at 200 steps in training and in the test. Our method wins.” Find at least five problems, order them by importance, and write the protocol you would accept.</Prose>
<details><summary>Hint</summary><Prose>Go through the lines of the table in section 11 and ask what the report says about each.</Prose></details>
<details><summary>Solution</summary><Prose>One defensible order:</Prose><ol>
<li>Three runs are too few for any interval.</li>
<li>The error bars describe three trained policies, not the method; the spread between runs is missing.</li>
<li>Settings were chosen on the same seeds that are reported.</li>
<li>Only one side was tuned.</li>
<li>The best checkpoint is the maximum of noisy numbers, so it is too high.</li>
<li>The test uses the training limit without a reason, and the report does not say how the cut was treated in the target.</li></ol>
<Prose>Acceptable: the same search for both on tuning seeds; at least 10 fresh seeds for each; the score at a fixed final step; a test length taken from the task; all runs shown with IQM, failed runs and the interval of the difference; a statement of how each boundary enters the target, and of what had been seen beforehand.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. The same seeds for both — full route"}</H3>
<Prose>In <Id>compare.py</Id> the two copies train on separate seeds. A colleague proposes to give run <M>{"i"}</M> of both copies the same seed and to redraw <em>pairs</em>, to cancel some of the luck. When does this narrow the interval? Extend the program, try it on CartPole with limit 50, and decide.</Prose>
<details><summary>Hint</summary><Prose><M>{"\\operatorname{Var}(X-Y)=\\operatorname{Var}X+\\operatorname{Var}Y-2\\operatorname{Cov}(X,Y)"}</M>. Measure the correlation of the paired scores first.</Prose></details>
<details><summary>Solution</summary><Prose>Pairing helps only if the shared randomness makes the two scores move together, so that the covariance is positive.</Prose><Program file="paired.py" /><Output file="paired.py" />
<Prose>The correlation is 0.02, and the interval is hardly narrower. Decision: pairing does no harm here, and it brings next to nothing. A likely reason: the two learners soon act differently and meet different states, so the shared random numbers no longer mean the same thing. Pairing can pay when the runs share something that lasts, for example the same randomly built maze for both learners. And the seeds must be shared in the runs themselves: pairing separate runs in a table afterwards cancels nothing.</Prose>
</details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://farama.org/Gymnasium-Terminated-Truncated-Step-API">Farama Foundation, Deep Dive: Gymnasium’s Terminated and Truncated Step API</a>. Why the single flag was split, with the mistakes it caused in tutorials.</li>
<li><a href="https://farama.org/Vector-Autoreset-Mode">Farama Foundation, Vector Environment Autoreset Modes</a>. The three rules of section 6, with training code for each.</li>
<li><a href="https://arxiv.org/abs/2304.01315">Patterson, Neumann, White and White, Empirical Design in Reinforcement Learning</a>. A long, readable guide to experiments, with a list of common errors.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://gymnasium.farama.org/api/env/">Gymnasium documentation, Env</a>: the five values, both flags, seeding. Also the pages on <a href="https://gymnasium.farama.org/api/wrappers/misc_wrappers/">wrappers</a>, <a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/">CartPole</a>, <a href="https://gymnasium.farama.org/environments/classic_control/mountain_car/">Mountain Car</a> and <a href="https://gymnasium.farama.org/environments/classic_control/pendulum/">Pendulum</a>, and the source of <a href="https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/vector/sync_vector_env.py">the synchronous batch</a> for the reset rules and for seed <M>{"k,k+1,\\dots"}</M></li>
<li><a href="https://arxiv.org/abs/1712.00378">Pardo, Tavakoli, Levdik and Kormushev, Time Limits in Reinforcement Learning</a>, version 4: keeping the value at a cut, and time left as part of the observation. Our dock follows the spirit of their examples; the numbers are ours.</li>
<li><a href="https://arxiv.org/abs/2108.13264">Agarwal, Schwarzer, Castro, Courville and Bellemare, Deep Reinforcement Learning at the Edge of the Statistical Precipice</a> (2021): IQM, intervals over runs, performance profiles, probability of improvement. Code: <a href="https://github.com/google-research/rliable">rliable</a>.</li>
<li><a href="https://arxiv.org/abs/1709.06560">Henderson and others, Deep Reinforcement Learning that Matters</a>: two groups of five runs.</li>
<li><a href="https://arxiv.org/abs/2606.06746">Tanaka and Mahmood</a> (4 June 2026), on spread against uncertainty; read in large part. <a href="https://rlj.cs.umass.edu/2026/papers/Paper28.html">Burushkina and Thomas, Confidence Intervals for the Interquartile Mean</a>, Reinforcement Learning Journal 7 (2026); only the abstract was read.</li>
<li>Barto, Sutton and Anderson (1983): the 162 cells of the CartPole table. We took the cut points from later descriptions and did not read the paper itself.</li>
<li><a href="/learn-code/rl-contracts/README.md">How to run the programs</a> and <a href="/learn-code/rl-contracts/data-provenance.md">where the numbers come from</a>. The pages above were read on 24 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: an ending is a fact about the task, a cut is a fact about our experiment. After an ending the future is worth 0; after a cut the learner keeps its guess, read from the last observation of the old episode. In the opening, the copy that boards the ferry has the bug, and the 6-step test hid it because it was as short as the training. A score belongs to one run. To compare learners, train many runs of each, show them all, give the interval of the difference, and say how you chose everything else. And a score never proves that a target is right.</Prose>
<Prose>You have the essentials if you can, without the page: say for a new story whether its end is an ending or a cut; write the target for all four pairs of flags, for a sum of several rewards, and for a collected piece that runs out; explain why a wrong mask acts like a smaller discount; decide whether the clock belongs in the observation; find the last observation in a batch; and turn two lists of scores into a sentence that is true.</Prose>
<Prose>Several lessons continue from here. <a href={sims}>Simulation Environments</a> opens the <Id>step</Id> call and shows what a simulator computes in it. <a href={pomdp}>Partial Observability: Belief States & Recurrent Policies</a> treats tasks that hide more than the clock. <a href={dqn}>DQN & Rainbow Extensions</a> stores the flag in a replay buffer, and <a href={gae}>Baselines, Advantage Estimation & GAE</a> applies the same rule to a sum over many steps. <a href={lesson('safe-rl-constrained-mdps')}>Safe RL & Constrained MDPs</a> applies it to a second sum, the cost.</Prose></section>
</div> };
