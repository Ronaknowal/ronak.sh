import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/mdp-reading-flow/MdpShared.jsx';
import { BackupFigure, BatteryGraphFigure, BestFigure, DarkFigure, LoopFigure, MapFigure, MaxFigure, NewsFigure, PlansFigure, ReturnsFigure, SpreadFigure, SystemFigure } from '../../components/lesson-labs/mdp-reading-flow/MdpFigures.jsx';
import { ArrowsLab, FadeLab, HoursLab, PayLab } from '../../components/lesson-labs/mdp-reading-flow/MdpLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/mdp/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={`${file}.stdout.txt`}>{children}</CodeBlock>;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const algorithms = (id, hash = '') => lesson(id, 'data-structures-algorithms', hash);
const rl = id => lesson(id, 'reinforcement-learning');

export default { title: 'MDPs, Bellman Equations & Dynamic Programming', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mdp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Averages weighted by probability, conditional probability, and matrix times vector. No reinforcement learning is assumed.">Some choices only pay. Others also decide what you can choose next. This lesson gives you a way to put one number on such a choice, first for a courier with two hours left, then for a courier who has to cross a small map. The number is called a value, and a large part of reinforcement learning is built on the equation behind it.</LessonIntro>
<Prose opening="exploration">All four labs compute their numbers in your browser from the exact model, so every setting is safe to try. In the map lab you choose a cell by clicking it, or with the Tab key and Enter.</Prose>
<Prose opening="route">First pass: sections 1 to 10 without the parts marked “deeper”, with practice 1 to 4. The deeper parts and practice 5 and 6 complete the full route.</Prose>
<Prose>A courier on an electric cargo bike has two hours left and a charged battery. Rushing earns 5 this hour. Riding easy earns 3. Rushing is clearly better this hour, and yet the better plan starts easy. Which number should the courier have compared?</Prose>

<H2>{"1. A choice that changes the next choice"}</H2>
<Prose>Here is what the hour does to the battery. After an easy hour it is still charged with chance 0.8. After a rushed hour the chance is only 0.3. With a low battery, riding easy earns nothing, and rushing loses 1 on average, because the bike often stalls.</Prose>
<Prose>In the last hour the choice is simple: rush with a charged battery (5 against 3), ride easy with a low one (0 against −1). So a charged battery is worth 5 at the start of the last hour, and a low one is worth 0. Now go back one hour and compare the two first choices.</Prose>
<PlansFigure />
<Prose>Riding easy first wins, 7.0 against 6.5. It gives up 2 now and raises the chance of a charged last hour from 0.3 to 0.8, which is worth <M>{"0.5\\times 5=2.5"}</M>. The number to compare is not the pay of this hour. It is</Prose>
<Equation label="Value of a choice in words">{"\\begin{gathered}\\text{what the choice earns now}\\\\ +\\ \\text{the value of where it leaves you.}\\end{gathered}"}</Equation>
<Prose>The rest of the lesson makes this sentence precise, and takes away its limits one at a time.</Prose>
<Prose>In <a href={math('decision-theory-risk-cost-sensitive-decisions', '#7-information-has-value-when-it-can-change-a-useful-action')}>Decision Theory, Risk & Cost-Sensitive Decisions</a> one action was chosen from probabilities and losses, and then the story was over. (A reward is a loss with its sign changed, so we now look for the largest average.) A problem such as choosing which items to test is also of that kind, as long as testing an item does not change the items. Here the first action changes the battery, and with it the second decision.</Prose>
<H3>{"Could we simply list every plan?"}</H3>
<Prose>A plan for two hours must say what to do first, what to do next if the battery is charged, and what to do next if it is low. That makes <M>{"2\\times2\\times2=8"}</M> plans. This program scores all of them with exact fractions, then counts the plans for more hours.</Prose>
<Program file="two_hours.py" />
<Output file="two_hours.py">{`hour 1  then if charged  then if low  expected total
easy    rush             easy         7.0
easy    rush             rush         6.8
rush    rush             easy         6.5
rush    easy             easy         5.9
rush    rush             rush         5.8
easy    easy             easy         5.4
easy    easy             rush         5.2
rush    easy             rush         5.2

hours  plans  best by listing  best by working backwards
    1       2              5.0                        5.0
    2       8              7.0                        7.0
    3     128              9.0                        9.0
    4  32,768             11.0                       11.0`}</Output>
<Prose>Listing works, and it proves that 7.0 is the best. But an extra hour squares the number of plans and doubles it: a plan needs a first action and then a complete shorter plan for each of the two batteries. Five hours already give more than two billion. The last column gets the same answers with a handful of sums. Section 4 explains how. First we need names for the pieces.</Prose>

<H2>{"2. The loop: state, action, reward"}</H2>
<Prose>The one who chooses is the <strong>agent</strong>. Everything that answers is the <strong>environment</strong>. They take turns.</Prose>
<LoopFigure />
<Prose>At step <M>{"t"}</M> the agent sees the <strong>state</strong> <M>{"S_t"}</M> and picks an <strong>action</strong> <M>{"A_t"}</M>. The environment answers with a <strong>reward</strong> <M>{"R_{t+1}"}</M>, a single number, and the next state <M>{"S_{t+1}"}</M>. Capital letters are random quantities. Small letters, such as <M>{"s"}</M>, <M>{"a"}</M> and <M>{"r"}</M>, are particular values. Many papers write <M>{"R_t"}</M> for the reward that we call <M>{"R_{t+1}"}</M>, so check this first when you compare formulas.</Prose>
<Prose>The agent is only the part that decides. The courier’s legs, the bike and even the battery belong to the environment, because the courier cannot set them at will. The border runs around what the agent controls completely.</Prose>
<Prose>The environment’s behaviour is one table of probabilities, the <strong>dynamics</strong>:</Prose>
<Equation label="Dynamics">{"\\begin{aligned}&p(s',r\\mid s,a)\\\\ &=\\Pr(S_{t+1}=s',\\,R_{t+1}=r\\mid S_t=s,\\,A_t=a).\\end{aligned}"}</Equation>
<Prose>Read it as: from state <M>{"s"}</M> with action <M>{"a"}</M>, how likely is it to land in <M>{"s'"}</M> <em>and</em> be paid <M>{"r"}</M>? For the battery the whole table fits into one drawing.</Prose>
<BatteryGraphFigure />
<Prose>Look at “low, rush”. The bike either gets through, +5, or stalls, −5, and the battery is low afterwards in both cases. The next state alone does not tell you the reward, which is why <M>{"p"}</M> keeps the two together. Often two summaries are enough, the chance of the next state and the expected reward:</Prose>
<Equation label="Two summaries of the dynamics">{"\\begin{aligned}p(s'\\mid s,a)&=\\sum_r p(s',r\\mid s,a),\\\\ r(s,a)&=\\sum_{s',r} r\\,p(s',r\\mid s,a).\\end{aligned}"}</Equation>
<Table caption="The battery world in these terms. One step is one hour." headings={['State, action', 'Expected reward', 'Next: charged', 'Next: low']} rows={[['charged, easy', '3', '0.8', '0.2'], ['charged, rush', '5', '0.3', '0.7'], ['low, easy', '0', '0.4', '0.6'], ['low, rush', '0.4 × 5 + 0.6 × (−5) = −1', '0', '1']]} />
<Prose>States, actions, dynamics with their rewards, and a discount that we add in section 5: together they are a <strong>Markov decision process</strong>, or <strong>MDP</strong>. (Our battery story is close to the recycling robot of Sutton and Barto’s textbook. The actions and numbers are ours, invented for teaching.)</Prose>
<Prose>The agent’s way of choosing is its <strong>policy</strong>, written <M>{"\\pi"}</M>. In general <M>{"\\pi(a\\mid s)"}</M> is the probability of action <M>{"a"}</M> in state <M>{"s"}</M>. A policy that always takes the same action in the same state is called <strong>deterministic</strong>, and then we write <M>{"\\pi(s)"}</M> for that action. “Rush if charged, otherwise ride easy” is a deterministic policy. “Toss a coin every hour” is a <strong>stochastic</strong> policy: it leaves the action to chance.</Prose>
<FlowCheck prompt="The weather decides how fast the battery drains. Is the weather part of the agent, the environment, or neither?">The environment: the courier cannot choose it. Whether it must also be part of the <em>state</em> is a separate question, and the next section answers it.</FlowCheck>

<H2>{"3. What must the state remember?"}</H2>
<Prose>Our policy looks at the battery and at nothing else: not at yesterday, not at the last ten hours. Is that a mistake? Only if the past would help to predict what comes next. A state is good enough when it does not:</Prose>
<Equation label="Markov property with an action">{"\\begin{aligned}&\\Pr(S_{t+1},R_{t+1}\\mid S_t,A_t)\\\\ &=\\Pr(S_{t+1},R_{t+1}\\mid S_0,A_0,R_1,\\dots,S_t,A_t).\\end{aligned}"}</Equation>
<Prose>This is the <strong>Markov property</strong>, known from <a href={math('stochastic-processes-markov-chains-brownian-motion-poisson', '#2-choose-a-state-that-remembers-enough')}>Markov chains</a>, now with an action that picks which row of probabilities applies. It does not say that the world has no memory. It is a demand on <em>us</em>: put into the state whatever still matters.</Prose>
<H3>{"The same light, two different situations"}</H3>
<Prose>Suppose that the battery light is broken. It is dark, whatever the battery does. The pay of the first hour, 3 or 5, says nothing about the battery either. One hour is left. Should the courier rush?</Prose>
<DarkFigure />
<Prose>After an easy hour the courier should rush, 3.8 against 2.4. After a rush the courier should ride easy, 0.9 against 0.8. The light shows the same in both cases, and the best action differs. So “dark” is not a state. What the courier did before still matters.</Prose>
<Prose>The repair is to carry along what the past says about the battery. Here that is one number, the chance <M>{"b"}</M> that it is charged. With <M>{"b"}</M> known, easy is worth <M>{"3b"}</M> and rushing <M>{"5b-(1-b)=6b-1"}</M>, whatever happened before. They are equal at <M>{"b=\\tfrac13"}</M>. Such a chance, used as a state, is called a <strong>belief</strong>. How to update beliefs from uncertain signals is the subject of <a href={rl('partial-observability-belief-states-recurrent-policies') + '#3-carry-a-belief-move-then-weigh'}>Partial Observability, Belief States & Recurrent Policies</a>.</Prose>
<H3>{"Before or after the decision?"}</H3>
<Prose>The other thing to settle is <em>when</em> the agent learns something. Three couriers start with a charged battery and two hours. The first has the broken light. The second sees the light after hour 1. The third is also told, before hour 1, whether rushing would drain the battery this time.</Prose>
<NewsFigure />
<Prose>With a broken light the best plan is easy, then rush, whatever the battery did: 6.8. Seeing the light lets the courier avoid rushing on a low battery: 7.0. The forecast changes the <em>first</em> choice. With chance 0.3 it says that the battery will survive a rush, so the courier rushes twice and earns 10. Otherwise the courier rides easy and expects 7 as before. On average that is <M>{"0.3\\times10+0.7\\times7=7.9"}</M>.</Prose>
<Program file="blank_light.py" />
<Output file="blank_light.py">{`the light is dark, one hour left
  after easy: charged with chance 0.8, easy 2.4, rush 3.8 -> rush
  after rush: charged with chance 0.3, easy 0.9, rush 0.8 -> easy

best expected total for two hours
  light dark                          6.8  (start easy)
  light seen after hour 1             7.0  (start easy)
  forecast before hour 1, then light  7.9`}</Output>
<Prose>So write down the order of events before you write down any equation: what is seen, then what is chosen, then what is revealed. A model that lets the agent use tomorrow’s news today will report values that nobody can earn. From here on the light works, and the battery is the state.</Prose>

<H2>{"4. Work backwards from the last hour"}</H2>
<Prose>In section 1 we never listed plans in our heads. We gave each battery level a number for the last hour, 5 and 0, and used these numbers for the hour before. If the state is Markov, this works for any number of hours: the best way to continue depends only on the state and on the time left.</Prose>
<Prose>Let <M>{"h"}</M> be the number of steps left. Write <M>{"v_h(s)"}</M> for the largest expected total from state <M>{"s"}</M>, and <M>{"q_h(s,a)"}</M> for the expected total if the next action is <M>{"a"}</M> and everything after it is done as well as possible. With no steps left there is nothing to earn, so <M>{"v_0(s)=0"}</M>. Then</Prose>
<Equation label="Backward recursion">{"\\begin{aligned}q_h(s,a)&=r(s,a)+\\sum_{s'}p(s'\\mid s,a)\\,v_{h-1}(s'),\\\\ v_h(s)&=\\max_a q_h(s,a).\\end{aligned}"}</Equation>
<Prose>The first line is our sentence: what the action earns now, plus the average value of where it leaves you. The second line picks the better action. For a charged battery and two hours, with <M>{"v_1(\\text{charged})=5"}</M> and <M>{"v_1(\\text{low})=0"}</M>:</Prose>
<Equation label="Two hours left">{"\\begin{aligned}q_2(\\text{charged},\\text{easy})&=3+0.8\\cdot5+0.2\\cdot0=7,\\\\ q_2(\\text{charged},\\text{rush})&=5+0.3\\cdot5+0.7\\cdot0=6.5.\\end{aligned}"}</Equation>
<Prose>This is <strong>dynamic programming</strong>: solve the smaller problems once, store their answers, and reuse them. You may know it from <a href={algorithms('dynamic-programming-states-transitions-optimization', '#2-what-must-a-state-remember')}>Dynamic Programming: States, Transitions & Optimization</a>. New here is that chance stands between the choice and the next subproblem. The answer is therefore not one path but a policy, an action for every state and every number of hours left.</Prose>
<Program file="hours_left.py" />
<Output file="hours_left.py">{`hours   charged                    low
 left   easy   rush   best action  easy   rush   best action
    1    3.0    5.0   rush           0.0   -1.0   easy
    2    7.0    6.5   easy           2.0   -1.0   easy
    3    9.0    8.5   easy           4.0    1.0   easy
    4   11.0   10.5   easy           6.0    3.0   easy
    5   13.0   12.5   easy           8.0    5.0   easy
    6   15.0   14.5   easy          10.0    7.0   easy
larger reward now, hours left 1, from charged: 5.000
larger reward now, hours left 2, from charged: 6.500
larger reward now, hours left 6, from charged: 13.802`}</Output>
<Prose>With a charged battery the best action is easy, until the last hour, when it is rush. The same state, a different best action: with an end in sight, the time left is part of the situation. The last lines show the courier who always takes the larger reward of the present hour. Over six hours that costs about 1.2 of 15.</Prose>
<Prose>The work grows gently. Each extra hour needs one sum for every state and action, and each sum runs over the possible next states. For the battery that is four short sums per hour, instead of 32,768 plans for four hours.</Prose>
<Prose>How much of this comes from our numbers? In the lab, an easy hour with a low battery recharges it with a chance that you can set; so far it was 0.4. Which entries of the table change with it, and which one never does?</Prose>
<HoursLab />
<Prose>Time runs from left to right, but the table is computed from right to left. The last hour never changes, because nothing comes after it. With quick charging, 0.7 or more in the lab, a charged battery is rushed with one hour left, not with two, and again with three to six. A drained battery is then soon repaired, if there is time to repair it.</Prose>
<H3>{"Deeper: can a plan that remembers everything do better?"}</H3>
<Prose>The recursion only considers policies that look at the state and the time left. Perhaps a cleverer plan would use the whole history, or toss coins. It cannot do better, and the reason is short.</Prose>
<Prose><em>Claim: after any history that ends in state</em> <M>{"s"}</M> <em>with</em> <M>{"h"}</M> <em>steps left, no way of continuing has an expected total above</em> <M>{"v_h(s)"}</M>. With <M>{"h=0"}</M> this is true, since every total is 0. Suppose that it holds for <M>{"h-1"}</M> steps, and look at any plan with <M>{"h"}</M> steps left. If it picks action <M>{"a"}</M>, it earns <M>{"r(s,a)"}</M> on average and lands in <M>{"s'"}</M> with chance <M>{"p(s'\\mid s,a)"}</M>. Here the Markov property is used: these chances do not depend on the earlier history. From <M>{"s'"}</M> on, the plan gets at most <M>{"v_{h-1}(s')"}</M>. So its total is at most <M>{"q_h(s,a)"}</M>. If it tosses a coin between actions, its total is an average of such numbers, and an average is never above the largest one, <M>{"v_h(s)"}</M>. The policy of the recursion reaches this bound.</Prose>
<Prose>The argument needs finitely many states and actions, a number of steps that is known in advance, rewards that are added up, and a state that is Markov. In the version with the dark light, history did help, because “dark” was not Markov.</Prose>

<H2>{"5. A return that never stops adding"}</H2>
<Prose>What if there is no last hour? The courier works on and on, and the recursion has no place to start. The totals are no help either. Compare two policies that both ride easy on a low battery; one rushes whenever the battery is charged, the other always rides easy. Starting charged, their average rewards per hour are</Prose>
<Table caption="Average reward of each hour, starting charged" headings={['Policy', 'Hour 0', 'Hour 1', 'Hour 2', 'Hour 3', 'Later']} rows={[['rush when charged', '5', '1.5', '1.85', '1.815', 'about 1.82'], ['easy when charged', '3', '2.4', '2.16', '2.064', 'towards 2']]} />
<Prose>(After a rush the battery is charged with chance 0.3, so hour 1 earns <M>{"0.3\\times5=1.5"}</M> on average.) Both totals grow beyond any bound, and infinity against infinity decides nothing.</Prose>
<Prose>The usual way out is to let later rewards count less. Choose a <strong>discount</strong> <M>{"\\gamma"}</M> (gamma) between 0 and 1. A reward one step later is multiplied by <M>{"\\gamma"}</M>, two steps later by <M>{"\\gamma^2"}</M>, and so on. The sum is called the <strong>return</strong>:</Prose>
<Equation label="Return">{"\\begin{aligned}G_t&=R_{t+1}+\\gamma R_{t+2}+\\gamma^2R_{t+3}+\\cdots\\\\ &=R_{t+1}+\\gamma\\,G_{t+1}.\\end{aligned}"}</Equation>
<Prose>The second line takes <M>{"\\gamma"}</M> out of everything after the first reward. What remains is the return one step later. Our sentence appears again: now, plus what follows.</Prose>
<Prose>For <M>{"\\gamma<1"}</M> the sum is always finite. The weights add up to <M>{"1+\\gamma+\\gamma^2+\\cdots=1/(1-\\gamma)"}</M>. (Call this sum <M>{"x"}</M>; then <M>{"x=1+\\gamma x"}</M>.) So if no reward is larger than <M>{"m"}</M> in size, no return is larger than <M>{"m/(1-\\gamma)"}</M>. With <M>{"\\gamma=0.9"}</M> the weights add up to 10, and a reward ten steps away still counts <M>{"0.9^{10}\\approx0.35"}</M> of its size.</Prose>
<Prose>Does the choice of <M>{"\\gamma"}</M> matter for what is best? In the lab the two policies above work for ever. At which discount does the early money of rushing stop winning?</Prose>
<FadeLab />
<Prose>With <M>{"\\gamma=0.5"}</M> rushing is ahead, 6.67 against 5.25. With <M>{"\\gamma=0.9"}</M> it is behind, 21.10 against 21.56. They are equal at <M>{"\\gamma=20/23\\approx0.87"}</M>. (These are exact totals over all hours; section 7 shows how to get such numbers.) So the discount is not a mere convenience for the mathematics. It is part of the task, and it can change which policy is best.</Prose>
<H3>{"Tasks that end"}</H3>
<Prose>Many tasks do end: the parcel is delivered, the game is lost. One run from start to end is an <strong>episode</strong>, and its last step is called <M>{"T"}</M>. We keep the same formula by agreeing that an ending is a state that leads only to itself and pays 0 from then on. Such a task is called <em>episodic</em>, and one without an end is called <em>continuing</em>.</Prose>
<Prose>If every episode ends, even <M>{"\\gamma=1"}</M> gives a finite return, the plain sum of the rewards. With <M>{"\\gamma=1"}</M> you must check that the policy really does reach an end with probability 1. A policy that walks in circles has no finite return if it pays for each step.</Prose>
<Prose>A task’s own ending is not the same as a clock that you add from outside to stop a run. Why programs must keep these two apart is explained in <a href={rl('rl-environment-contracts-termination-evaluation') + '#2-ended-or-cut'}>RL Environment Contracts, Termination & Evaluation</a>.</Prose>
<H3>{"Deeper: two more views of the discount, and what one reward number can say"}</H3>
<Prose>A discount can also be read as a chance of stopping. Suppose that after each step the work goes on with chance <M>{"\\gamma"}</M> and otherwise ends for good, whatever the agent does. A reward <M>{"k"}</M> steps ahead is then collected with chance <M>{"\\gamma^k"}</M>, so the expected plain total equals the discounted return. With <M>{"\\gamma=0.9"}</M> the work lasts 10 steps on average. A different approach for work that never ends compares the average reward per step instead; we do not use it here.</Prose>
<Prose>Is one number per step enough to describe a goal? The idea that it is, that goals can be put as the largest expected sum of a reward, is known as the <em>reward hypothesis</em>. Bowling, Martin, Abel and Dabney worked out what it requires: the preferences must be consistent in the sense of expected utility, with one more condition about time, and the discount may have to depend on the step taken. A goal such as “be fast, but never risk more than 1%” is not obviously of this form. Then the reward is a modelling choice to be defended, not a fact to be read off.</Prose>

<H2>{"6. The courier grid"}</H2>
<Prose>The battery had two states. We now give the same courier a map, small enough to print and too large for guessing. We will use it for the rest of the lesson, and other lessons on reinforcement learning use it again.</Prose>
<MapFigure />
<ul>
<li>The state is the cell. There are nine cells in which the courier must choose, and two endings.</li>
<li>The actions are up, down, left and right. The street is icy: the bike goes where it should with chance 0.8, and slips to each side with chance 0.1. Against the wall or the edge it stays where it is.</li>
<li>Every move costs 1, the last one too. Entering the drop-off adds 10, entering the pit takes away 10, and both end the episode.</li>
<li>The discount is <M>{"\\gamma=0.9"}</M>.</li></ul>
<Prose>Take “right” in cell (0, 2). With chance 0.8 the courier delivers, for <M>{"10-1=9"}</M>. With chance 0.1 it bumps against the upper edge and stays, for −1. With chance 0.1 it slides down to (1, 2), for −1. The expected reward is <M>{"0.8\\times9+0.2\\times(-1)=7"}</M>.</Prose>
<Prose>In a program the dynamics become two arrays. <Id>P[s, a, s']</Id> holds the chances and <Id>R[s, a, s']</Id> the reward of each move. The same file also lets the courier <em>live</em> in the world one step at a time: <Id>reset</Id> starts an episode, and <Id>step</Id> takes an action and returns the next state, the reward, and two flags. <Id>terminated</Id> says that the task itself has ended; <Id>truncated</Id> would say that a clock from outside stopped the run, which never happens here.</Prose>
<Program file="courier_grid.py" />
<Output file="courier_grid.py">{`tables: (11, 4, 11) states x actions x next states
every row of chances sums to 1: True

from (0, 2), action right:
  to (0, 2)  chance 0.1  reward -1
  to (1, 2)  chance 0.1  reward -1
  to (0, 3)  chance 0.8  reward +9
  expected reward +7.0

the same move, 40,000 times through step():
  to (0, 2)  share 0.102
  to (1, 2)  share 0.098
  to (0, 3)  share 0.800

one episode, first up, up, then right each time:
  t=0  (2, 0)  up     reward -1  ->  (1, 0)
  t=1  (1, 0)  up     reward -1  ->  (0, 0)
  t=2  (0, 0)  right  reward -1  ->  (0, 1)
  t=3  (0, 1)  right  reward -1  ->  (0, 2)
  t=4  (0, 2)  right  reward -1  ->  (0, 2)
  t=5  (0, 2)  right  reward +9  ->  (0, 3)`}</Output>
<Prose>The printed episode slipped once, at <M>{"t=4"}</M>. Now take one without a slip, five moves long, and compute its returns. Because <M>{"G_t=R_{t+1}+\\gamma G_{t+1}"}</M>, it is easiest to start at the end.</Prose>
<ReturnsFigure />
<Prose>From the start this episode returns 2.47. (Without slips the map would be a <a href={algorithms('shortest-paths-spanning-trees-topological-ordering')}>shortest-path problem</a>, and we would be done.) But the next episode may slip, and the one after may end in the pit. One return describes one episode. We want to know what the <em>route</em> is worth.</Prose>

<H2>{"7. The value of a policy"}</H2>
<Prose>Let us compare two routes. The <strong>top route</strong> goes up, up, then right along the top. The <strong>bottom route</strong> goes right along the bottom, then up beside the pit. A route needs an answer for every cell, since the courier may slip anywhere. In eight cells our two routes do the same: right in the top row and in (2, 1), up in (1, 0), (1, 2) and (2, 2), left in (2, 3). They differ only at the start: up or right.</Prose>
<Prose>The <strong>value</strong> of state <M>{"s"}</M> under policy <M>{"\\pi"}</M> is the average return if you start in <M>{"s"}</M> and follow <M>{"\\pi"}</M>. The <strong>action value</strong> fixes the first action as well:</Prose>
<Equation label="State value and action value">{"\\begin{aligned}v_\\pi(s)&=\\mathbb{E}_\\pi[G_t\\mid S_t=s],\\\\ q_\\pi(s,a)&=\\mathbb{E}_\\pi[G_t\\mid S_t=s,\\,A_t=a].\\end{aligned}"}</Equation>
<Prose>Mind the second one. In <M>{"q_\\pi(s,a)"}</M> the first action is <M>{"a"}</M>, whether <M>{"\\pi"}</M> would choose it or not. Only afterwards <M>{"\\pi"}</M> takes over. That makes it the right number for asking “what if I did something else, just once?” An ending has value 0, because nothing is earned after it.</Prose>
<H3>{"One step, then the same question again"}</H3>
<Prose>Averaging over all possible episodes sounds hopeless; there are infinitely many. The sentence from section 1 rescues us once more.</Prose>
<BackupFigure />
<Prose>From <M>{"s"}</M> the policy picks an action, chance picks a reward and a next state, and from there we face the same kind of question. Line by line:</Prose>
<Equation label="Derivation of the Bellman expectation equation">{"\\begin{aligned}v_\\pi(s)&=\\mathbb{E}_\\pi[R_{t+1}+\\gamma G_{t+1}\\mid S_t=s]\\\\ &=\\sum_a\\pi(a\\mid s)\\,q_\\pi(s,a),\\\\ q_\\pi(s,a)&=\\sum_{s',r}p(s',r\\mid s,a)\\bigl[r+\\gamma v_\\pi(s')\\bigr].\\end{aligned}"}</Equation>
<Prose>The first line splits the return into now and later. The second averages over the actions, the upper layer of the drawing. The third averages over what the world does, the lower layer. There the average of <M>{"G_{t+1}"}</M> after landing in <M>{"s'"}</M> has become <M>{"v_\\pi(s')"}</M>. The Markov property allows this: once we are in <M>{"s'"}</M>, how we got there no longer matters. Putting the lines together gives the <strong>Bellman expectation equation</strong>, named after Richard Bellman, who developed dynamic programming with others in the 1950s:</Prose>
<Equation label="Bellman expectation equation">{"\\begin{aligned}v_\\pi(s)=\\sum_a&\\pi(a\\mid s)\\sum_{s',r}p(s',r\\mid s,a)\\\\ &\\times\\bigl[r+\\gamma v_\\pi(s')\\bigr].\\end{aligned}"}</Equation>
<Prose>Computing a value from the values of the next states, as on the right, is called a <strong>backup</strong>: the information flows back up the drawing. Check it at the start for the bottom route, with the numbers of the drawing:</Prose>
<Equation label="One backup at the start">{"\\begin{aligned}&-1+0.9\\,(0.8\\cdot0.57+0.1\\cdot2.10-0.1\\cdot0.44)\\\\ &\\approx-0.44.\\end{aligned}"}</Equation>
<H3>{"Nine equations, nine unknowns"}</H3>
<Prose>But where did 0.57, 2.10 and −0.44 come from? The value of the start even appears on both sides, because a slip can leave the courier in place. This is not a vicious circle. It is a system of linear equations, one for each cell.</Prose>
<Prose>Once <M>{"\\pi"}</M> is fixed, nothing is left to choose. What remains is a Markov chain that pays rewards, called a <strong>Markov reward process</strong>. Collect its chances between the nine cells in a matrix <M>{"P_\\pi"}</M> and its expected rewards in a vector <M>{"r_\\pi"}</M>:</Prose>
<Equation label="The Bellman equation as a linear system">{"\\begin{gathered}P_\\pi(s,s')=\\sum_a\\pi(a\\mid s)\\,p(s'\\mid s,a),\\\\ r_\\pi(s)=\\sum_a\\pi(a\\mid s)\\,r(s,a),\\\\ v_\\pi=r_\\pi+\\gamma P_\\pi v_\\pi,\\\\ (I-\\gamma P_\\pi)\\,v_\\pi=r_\\pi.\\end{gathered}"}</Equation>
<Prose>The endings need no row: their value is 0. The rewards for entering them are already in <M>{"r_\\pi"}</M>. (With <M>{"\\gamma=1"}</M> and a reward of 1 per step, this is the equation for the <a href={math('stochastic-processes-markov-chains-brownian-motion-poisson', '#4-ask-when-a-boundary-is-first-reached')}>average time until a boundary is reached</a>.)</Prose>
<SystemFigure />
<Prose>The outlined row says <M>{"0.91\\,v(2,0)-0.72\\,v(2,1)-0.09\\,v(1,0)=-1"}</M>. It is the backup from above with all values moved to one side. A linear solver handles all nine rows at once. The program does so for both routes and for a courier who picks every move at random. Then it checks the two routes by brute experience: 100,000 episodes each.</Prose>
<Program file="value_of_a_policy.py" />
<Output file="value_of_a_policy.py">{`top route: v_pi
     3.78   5.90   8.11    end
     2.10   wall   4.22    end
     0.62   0.57   2.04  -0.59
  q_pi at the start: up 0.62, down -0.45, left -0.31, right -0.35
bottom route: v_pi
     3.78   5.90   8.11    end
     2.10   wall   4.22    end
    -0.44   0.57   2.04  -0.59
  q_pi at the start: up 0.52, down -1.31, left -1.17, right -0.44
random moves: v_pi
    -7.80  -5.83  -2.02    end
    -8.79   wall  -7.77    end
    -9.25  -9.37  -9.21 -10.13
  q_pi at the start: up -9.01, down -9.33, left -9.28, right -9.37

100,000 simulated episodes from the start
  top route: average return 0.604 (standard error 0.008), solved value 0.617
    pit in 2.8% of episodes, 6.37 moves on average
  bottom route: average return -0.448 (standard error 0.013), solved value -0.442
    pit in 12.3% of episodes, 6.20 moves on average`}</Output>
<Prose>The averages lie within two standard errors of the solved values. The bottom route needs slightly fewer moves on average, mainly because episodes that end in the pit are short, and that happens in about 12% of them, against about 3%. The two values differ by more than one point.</Prose>
<Prose>A value is an average, not a forecast of the next episode:</Prose>
<SpreadFigure />
<Prose>On both routes the most common return is 2.47, five moves and a delivery, in 37% of episodes. The routes differ in how often they end at the far left, near −11. No single episode of the top route returns 0.62.</Prose>
<Prose>Now change the policy yourself. The question for this lab: if one cell gets a different move, which values change? Under the map stands the backup of the chosen cell. Its first number is the expected reward, with the +10 of the drop-off or the −10 of the pit already averaged in. An ending adds nothing more, because its value is 0.</Prose>
<ArrowsLab />
<Prose>Starting from the bottom route, turn the start to “up”: one value changes, because no other cell ever leads back to the start. Then change (0, 2), which every delivery along the top passes through, and many cells feel it. Values travel against the arrows, from a cell to all cells that can reach it. Now turn (0, 0) to “left”. The courier pushes against the edge and at most slips to (1, 0), whose arrow leads straight back. Both values sink to −10, the sum of −1 over a discounted eternity.</Prose>
<FlowCheck prompt="For the bottom route the program prints q(start, up) = 0.52, although this policy never moves up at the start. What does the number mean, and why is it below the top route’s 0.62?">It is the average return if the courier moves up once and follows the bottom route from then on. It is lower because a slip on that first move can leave the courier at the start. The next move would then be right again, not up.</FlowCheck>
<H3>{"Deeper: why the system always has exactly one solution"}</H3>
<Prose>A square system has exactly one solution if <M>{"(I-\\gamma P_\\pi)x=0"}</M> forces <M>{"x=0"}</M>. Suppose <M>{"x=\\gamma P_\\pi x"}</M>, and let <M>{"m"}</M> be the largest size of any entry of <M>{"x"}</M>. The rows of <M>{"P_\\pi"}</M> hold chances that add up to at most 1, so each entry of <M>{"P_\\pi x"}</M> has size at most <M>{"m"}</M>. Hence <M>{"m\\le\\gamma m"}</M>, and with <M>{"\\gamma<1"}</M> that is only possible for <M>{"m=0"}</M>.</Prose>
<Prose>With <M>{"\\gamma=1"}</M> the argument breaks, but the system still has exactly one solution when the policy ends every episode with probability 1, from every state. Enough repeated steps then leak all the chance into the endings, and <M>{"x=P_\\pi^n x"}</M> shrinks to 0.</Prose>

<H2>{"8. The value of the best policy"}</H2>
<Prose>The top route beats the bottom route. Is it the best there is? Define the best value of each state, and of each action, over all policies:</Prose>
<Equation label="Best values">{"\\begin{aligned}v_*(s)&=\\max_\\pi v_\\pi(s),\\\\ q_*(s,a)&=\\max_\\pi q_\\pi(s,a).\\end{aligned}"}</Equation>
<Prose>These definitions allow a different winner for every state. The next equation comes from asking what the best courier does first. It does not average over actions. It takes the best one:</Prose>
<MaxFigure />
<Equation label="Bellman optimality equation">{"\\begin{aligned}v_*(s)&=\\max_a q_*(s,a),\\\\ q_*(s,a)&=\\sum_{s',r}p(s',r\\mid s,a)\\bigl[r+\\gamma v_*(s')\\bigr]\\\\ &=\\sum_{s',r}p(s',r\\mid s,a)\\\\ &\\qquad\\times\\bigl[r+\\gamma\\max_{a'}q_*(s',a')\\bigr].\\end{aligned}"}</Equation>
<Prose>This is the <strong>Bellman optimality equation</strong>. It is the recursion of section 4 with a discount and without a countdown: when there is no last hour, <M>{"v_h"}</M> and <M>{"v_{h-1}"}</M> become the same function <M>{"v_*"}</M>.</Prose>
<Prose>For a finite MDP with <M>{"\\gamma<1"}</M> three facts hold. We use them here and give the source.</Prose>
<ol>
<li>The equation for <M>{"v_*"}</M> has exactly one solution.</li>
<li>One single deterministic policy is best from every state at once, and it needs to look only at the state. No policy with a memory or with coin tosses does better.</li>
<li>You can read such a policy off: in each state, take an action with the largest <M>{"q_*(s,a)"}</M>.</li></ol>
<Prose>(Agarwal, Jiang, Kakade and Sun, draft of 31 January 2022, theorems 1.7 and 1.8. The proof of the first fact belongs to <a href={rl('value-iteration-policy-iteration') + '#5-value-iteration-improve-after-every-sweep'}>Value Iteration & Policy Iteration</a>.) The best values are unique. The best policy need not be: when two actions tie, either will do.</Prose>
<BestFigure />
<Prose>Check cell (0, 2), action right: <M>{"0.8\\cdot9+0.1(-1+0.9\\cdot8.11)+0.1(-1+0.9\\cdot4.22)\\approx8.11"}</M>. The arrows are exactly those of the top route. So its values in section 7 were the best values all along.</Prose>
<H3>{"How were these numbers found?"}</H3>
<Prose>Not with the linear solver alone. Because of the <M>{"\\max"}</M>, the optimality equation is not linear: which row of the matrix applies depends on which action wins, and that depends on the values we are looking for. On this small map we can afford brute force. Nine cells with four moves each give <M>{"4^9=262{,}144"}</M> deterministic policies, and each is one linear solve.</Prose>
<Program file="best_policy.py" />
<Output file="best_policy.py">{`262,144 policies solved
policies that are best in every cell at once: 1
largest gap in the optimality equation: 9e-16
largest gap to the linear program: 1e-15

cell      up    down    left   right    best move
(0, 0)  2.59    1.38    2.25    3.78    right
(0, 1)  4.32    4.32    2.78    5.90    right
(0, 2)  6.37    3.57    4.36    8.11    right
(1, 0)  2.10   -0.18    0.91    0.91    up
(1, 2)  4.22   -0.15    2.95   -8.09    up
(2, 0)  0.62   -0.45   -0.31   -0.35    up
(2, 1) -0.35   -0.35   -0.45    0.57    right
(2, 2)  2.04    0.46   -0.03   -0.86    up
(2, 3) -8.87   -1.29   -0.59   -2.48    left`}</Output>
<Prose>For each cell the program keeps the best value that any policy reached there. Then it finds one policy that attains all nine at once, as fact 2 promised, and it is the only one. The winners satisfy the optimality equation up to rounding.</Prose>
<Prose>With 100 cells there would be <M>{"4^{100}\\approx10^{60}"}</M> policies, so this method ends here. A better one is already in sight. Run the backward recursion of section 4 on the grid, with the discount in front of the sum. With 10 moves left every value is within 0.06 of <M>{"v_*"}</M>, and with 20 within 0.00001. Why it closes in, how fast, and when you may stop is the subject of <a href={rl('value-iteration-policy-iteration') + '#5-value-iteration-improve-after-every-sweep'}>Value Iteration & Policy Iteration</a>.</Prose>
<H3>{"Deeper: best values as a linear program"}</H3>
<Prose>There is a way to keep everything linear. A maximum is the smallest number that is not below any of its candidates. So look for the <em>smallest</em> values that satisfy, for every state and every action,</Prose>
<Equation label="Constraints of the linear program">{"v(s)\\ \\ge\\ r(s,a)+\\gamma\\sum_{s'}p(s'\\mid s,a)\\,v(s')."}</Equation>
<Prose>The best values satisfy all of these, since <M>{"v_*(s)"}</M> is the maximum over <M>{"a"}</M>. And any <M>{"v"}</M> that satisfies them is nowhere below <M>{"v_*"}</M>. To see it, use the inequalities for the actions of a best policy <M>{"\\pi"}</M>: <M>{"v\\ge r_\\pi+\\gamma P_\\pi v"}</M>. Put the right-hand side into itself again and again. The rewards add up to <M>{"v_\\pi=v_*"}</M>, and the leftover <M>{"\\gamma^nP_\\pi^nv"}</M> vanishes. So minimising the sum of all nine values under these 36 constraints gives <M>{"v_*"}</M>. The program does this with SciPy’s general solver for linear programs. There is no special library to learn for a table of this size: a linear solver and a linear-program solver are the ordinary tools.</Prose>

<H2>{"9. Change the reward, change the behaviour"}</H2>
<Prose>So far a move cost 1. That number was our decision, and it looks like a minor one. It seems natural that adding the same amount to every reward changes nothing, since every move is treated alike. Test this. The drop-off and the pit still add 10 and −10; what does the best courier do if each move is dearer, free, or even paid?</Prose>
<PayLab />
<Prose>With <M>{"\\gamma=0.9"}</M> the policy is stable over a wide range: any pay from −0.5 down to −5 gives the same arrows. Outside it the behaviour changes in kind.</Prose>
<Table caption="Best policy from the start, discount 0.9" headings={['Pay per move', 'Pit', 'Moves', 'What the courier does']} rows={[['+1.5', '—', '—', 'moves about for ever and never delivers'], ['+1', '0%', '7.68', 'takes no risk; beside the pit it pushes against the wall and waits for a slip'], ['0', '1.4%', '6.68', 'takes a small risk'], ['−1', '2.7%', '6.36', 'the policy of section 8'], ['−6', '3.6%', '6.33', 'in the corner (2, 3) it jumps into the pit to end the cost'], ['−8', '18.9%', '5.91', 'runs at the pit from (1, 2) as well']]} />
<Prose>Adding a constant is not neutral here. A long episode collects the constant more often than a short one, so the constant is a hidden payment for staying, or a hidden charge. The courier who is paid 1.5 per move is not broken. It does exactly what the reward asks for. If that is not what we meant, the reward is wrong, not the optimiser.</Prose>
<Prose>The discount has a say too. Keep the pay at +1 and move <M>{"\\gamma"}</M> from 0.9 to 0.99: a patient courier values endless small payments more, and stops delivering. When you design rewards on purpose, there is a way to add hints without changing the best policy; that is the subject of <a href={rl('reward-shaping-intrinsic-motivation-curiosity-rnd') + '#3-pay-for-the-change-in-a-score'}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a>.</Prose>

<H2>{"10. Before you call it an MDP"}</H2>
<Prose>The equations are only as good as the model in front of them. Six questions to ask of a new problem:</Prose>
<ol>
<li><strong>Who decides, and how often?</strong> Fix the agent, its actions and the length of one step.</li>
<li><strong>What is seen before each choice?</strong> Write the order of events, as in section 3.</li>
<li><strong>Is the state enough?</strong> Look for two histories with the same state and different futures. If you find a pair, add what tells them apart, or carry a belief.</li>
<li><strong>What is paid, and when?</strong> Reward what you want done, and look for ways to collect it without doing that.</li>
<li><strong>How does it end?</strong> By itself, never, or by a clock? With <M>{"\\gamma=1"}</M>, check that the policies you consider do end.</li>
<li><strong>Do you know</strong> <M>{"p"}</M><strong>?</strong> Everything in this lesson used the full table of chances.</li></ol>
<Prose>A documented use shows the questions at work. Alagoz, Maillart, Schaefer and Roberts modelled when a patient with a living donor should receive a liver transplant. The state is the patient’s health, the decision is whether to transplant now or to wait, and the reward counts for instance quality-adjusted life expectancy. In their computations with clinical data the best policy was typically of the <em>control-limit</em> type. In general such a policy switches from one action to the other at a threshold of the state, here a level of health. (We read the abstract, not the full paper. A model like this informs a discussion. It does not replace a doctor.)</Prose>
<Prose>Two of the questions often have uncomfortable answers. States multiply: let our courier collect 20 parcels on the way, and the state needs a note for each, <M>{"9\\times2^{20}\\approx9.4"}</M> million states instead of 9. Then the table has to give way to an approximation. And the chances are often unknown. The courier can still ride and see what happens, and learn values from the returns. Learning to act from such experience, with rewards as the only guide and without being given the table of chances, is called <strong>reinforcement learning</strong>. This lesson worked with a known table first, so that every answer could be checked. Learning values from experience is where <a href={rl('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a> begins, with the same equations.</Prose>
<FlowCheck prompt="In a game you see one still picture of a ball in flight. Is the picture a Markov state?">No. Two histories can lead to the same picture with the ball flying in opposite directions, and their futures differ. The picture plus the ball’s velocity, or simply the last two pictures, repairs it if nothing else is hidden.</FlowCheck>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. The shop shelf — core"}</H3>
<Prose>Each evening a shop decides how many boxes of tea to order. An order arrives two mornings later. Demand is random, and independent from day to day. A colleague proposes “boxes on the shelf” as the state. Show with two histories that this is not Markov, and repair it. Would the weekday have to be part of the state?</Prose>
<details><summary>Hint</summary><Prose>Take two shops with 5 boxes on the shelf tonight. What could differ about the coming mornings?</Prose></details>
<details><summary>Solution</summary><Prose>Shop A ordered 20 boxes last night, shop B ordered none. Both have 5 on the shelf tonight, but tomorrow morning A receives 20 more. The same state and the same order tonight lead to different chances for tomorrow’s shelf. The state must include what is under way: (shelf, arriving tomorrow). Tonight’s order takes the second place next evening. The weekday is needed only if the demand depends on it, for instance if Saturdays are busier.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Returns by hand — core"}</H3>
<Prose>An episode pays the rewards 2, −3, 0, 10. Compute the return at every step, once with <M>{"\\gamma=\\tfrac12"}</M> and once with <M>{"\\gamma=0.8"}</M>. At which step does the discount matter most?</Prose>
<details><summary>Hint</summary><Prose>Start with the last reward.</Prose></details>
<details><summary>Solution</summary><Prose>With <M>{"\\tfrac12"}</M>, from the end: 10; then <M>{"0+5=5"}</M>; then <M>{"-3+2.5=-0.5"}</M>; then <M>{"2-0.25=1.75"}</M>. With 0.8: 10; 8; <M>{"-3+6.4=3.4"}</M>; <M>{"2+2.72=4.72"}</M>. The difference is largest at the second step, 3.4 against −0.5, where even the sign changes. The last step does not depend on the discount at all.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The rented field — core"}</H3>
<Prose>You rent a field for three more seasons and want the largest expected total, without a discount. A <em>rich</em> field that is planted earns 8; it stays rich with chance 0.75 and becomes poor otherwise. Left to rest, a rich field earns 2 and stays rich. A <em>poor</em> field that is planted earns 4 and stays poor with chance 0.5; otherwise you lose 2 and the soil is lost for good. Resting a poor field costs 3 and makes it rich. A lost field earns nothing. Fill in the table of best actions and values for 1, 2 and 3 seasons left. Why is the last season different?</Prose>
<details><summary>Hint</summary><Prose>First work out the expected reward of planting a poor field. Then fill the row for one season left, and use it for two.</Prose></details>
<details><summary>Solution</summary><Prose>Planting a poor field earns <M>{"0.5\\cdot4+0.5\\cdot(-2)=1"}</M> on average.</Prose>
<Table caption="Plant / rest, with the better value first in each decision" headings={['Seasons left', 'Rich', 'Poor']} rows={[['1', 'plant 8, rest 2', 'plant 1, rest −3'], ['2', 'plant 14.25, rest 10', 'rest 5, plant 1.5'], ['3', 'plant 19.9375, rest 16.25', 'rest 11.25, plant 3.5']]} />
<Prose>For example, a poor field with two seasons left: resting gives <M>{"-3+8=5"}</M>, planting <M>{"1+0.5\\cdot1=1.5"}</M>. Resting is an investment: it costs 3 now and pays through a rich field later. In the last season there is no later, so you plant even a poor field.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. All values too high — core"}</H3>
<Prose>A corridor has four cells and an exit at its end. Nothing slips. Every move costs 1, and the move into the exit also earns 12. With <M>{"\\gamma=0.8"}</M> a program reports 20.6, 15.48, 11.384 and 8.107, from the cell beside the exit outwards. Every number is too high. Compute the correct values and find the mistake.</Prose>
<details><summary>Hint</summary><Prose>The cell beside the exit has only one relevant move. Write its backup, and ask what must be added to the reward of that move to get 20.6.</Prose></details>
<details><summary>Solution</summary><Prose>Beside the exit the value is the reward of one move, <M>{"12-1=11"}</M>. Then <M>{"-1+0.8\\cdot11=7.8"}</M>, then 5.24, then 3.192. The program got <M>{"20.6=11+0.8\\cdot12"}</M>: it paid the 12 for entering and also stored 12 as the value of the exit. The prize is counted twice. An ending has value 0; its prize belongs to the move that enters it. The excess, 9.6, shrinks by the factor 0.8 per cell but never disappears.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Shift and stretch — full route"}</H3>
<Prose>A task never ends, and <M>{"\\gamma<1"}</M>. (a) Add 4 to every reward. What happens to <M>{"v_\\pi"}</M> for each policy, and to the best policy? (b) Instead, multiply every reward by 3. (c) Instead, multiply every reward by −1. Prove your answers from the Bellman equation.</Prose>
<details><summary>Hint</summary><Prose>Guess the changed value function, put it into <M>{"v=r_\\pi+\\gamma P_\\pi v"}</M> with the changed rewards, and use that the solution is unique. In a task without an end, every row of <M>{"P_\\pi"}</M> adds up to 1.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Try <M>{"v_\\pi+c"}</M> with the same constant <M>{"c"}</M> in every state. The right-hand side becomes <M>{"r_\\pi+4+\\gamma P_\\pi v_\\pi+\\gamma c=v_\\pi+4+\\gamma c"}</M>. It equals <M>{"v_\\pi+c"}</M> when <M>{"c=4/(1-\\gamma)"}</M>. Every policy gains the same amount in every state, so the ranking of policies stays and so does the best one. This rests on the rows adding up to 1, that is, on the task never ending.</Prose>
<Prose>(b) Try <M>{"3v_\\pi"}</M>: <M>{"3r_\\pi+\\gamma P_\\pi(3v_\\pi)=3v_\\pi"}</M>. All values triple, and the ranking stays. Any positive factor works, and here the task may even end. (c) In the same way <M>{"-v_\\pi"}</M> solves the changed equation, so the ranking is turned round: the best policy is now the one that was worst.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Selling a bicycle — full route"}</H3>
<Prose>You must sell a bicycle within four days. Each day brings one offer: 40 with chance 0.5, 60 with chance 0.3, 90 with chance 0.2, independent of the other days. You accept it or refuse it; a refused offer is gone, and each night of waiting costs 3. On the last day any offer beats keeping the bicycle, which is then worth nothing. State the MDP, solve it with a short program, and report the lowest offer to accept on each day.</Prose>
<details><summary>Hint</summary><Prose>The offer is seen <em>before</em> the choice, so it belongs to the state, together with the days left. One number per day is enough for the recursion: the expected money before today’s offer is known.</Prose></details>
<details><summary>Solution</summary><Prose>State: (days left, today’s offer), or “sold”. Actions: accept, which pays the offer and ends the task, or refuse, which costs 3 and draws a new offer. No discount. Refusing is worth the expected money of the next day minus 3. Accept every offer that is at least as large.</Prose><Program file="bicycle.py" /><Output file="bicycle.py">{`days left 1: refusing is worth  0.00, accept from 40, expected money 56.00
days left 2: refusing is worth 53.00, accept from 60, expected money 62.50
days left 3: refusing is worth 59.50, accept from 60, expected money 65.75
days left 4: refusing is worth 62.75, accept from 90, expected money 68.20`}</Output><Prose>With four days left only 90 is good enough. After that 60 will do, and on the last day anything. The limit falls as the time runs out.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, <em>Reinforcement Learning: An Introduction</em></a>, second edition (2018, printing of 2020), chapter 3. The standard text, with more examples and with exercises. Our symbols follow it.</li>
<li><a href="https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/markov-decision-processes.html">Berkeley CS 188 textbook, Markov Decision Processes</a>. A shorter introduction with a racing car that can overheat.</li>
<li><a href="https://davidstarsilver.wordpress.com/teaching/">David Silver’s course</a>, lecture 2. Slides and videos. It goes from chains to reward processes to decision processes, a good second route through section 7.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto (2018, printing of 2020)</a>: section 3.1 for the loop, its time index, <M>{"p(s',r\\mid s,a)"}</M>, the border of the agent and the recycling robot (example 3.3); 3.2 for the reward hypothesis; 3.3 and 3.4 for returns and endings; 3.5 for the Bellman equation of a policy; 3.6 for the best values, their equation and its single solution in a finite MDP; 1.7 for Bellman’s work in the 1950s.</li>
<li><a href="https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf">Agarwal, Jiang, Kakade and Sun, Reinforcement Learning: Theory and Algorithms</a>, draft of 31 January 2022: theorem 1.7 (one policy that is best everywhere), theorem 1.8 (optimality equations), theorem 1.9 (known number of steps), section 1.3.4 (linear program).</li>
<li><a href="https://arxiv.org/abs/2212.10420">Bowling, Martin, Abel and Dabney, Settling the Reward Hypothesis</a>, version 3: theorem 4.1.</li>
<li><a href="https://pubsonline.informs.org/doi/10.1287/mnsc.1040.0287">Alagoz, Maillart, Schaefer and Roberts (2004), The Optimal Timing of Living-Donor Liver Transplantation</a>, Management Science 50(10). Only <a href="https://ideas.repec.org/a/inm/ormnsc/v50y2004i10p1420-1430.html">the abstract</a> was used.</li>
<li>Russell and Norvig, <em>Artificial Intelligence: A Modern Approach</em>: the 4 × 3 world on which our map is based. We checked the map and the slips in <a href="https://zoo.cs.yale.edu/classes/cs470/materials/hws/aima.2/mdp4e.py">a copy of the book’s companion code</a>, not in the book. The rewards here are different.</li>
<li><a href="/learn-code/mdp/README.md">How to run the programs</a> and <a href="/learn-code/mdp/data-provenance.md">where the numbers come from</a>. The pages above were read on 24 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>So the courier of the opening should have compared 7.0 for riding easy with 6.5 for rushing, not 3 with 5. In brief: a choice is worth what it earns now plus the value of where it leaves you. For this to work, the state must hold everything that still matters. With a known number of steps, start at the end and work backwards. Without one, discount, and the same sentence becomes an equation: linear for a fixed policy, <M>{"v_\\pi=r_\\pi+\\gamma P_\\pi v_\\pi"}</M>, and with a maximum for the best one. From <M>{"q_*"}</M> the best action can be read directly. And the whole result answers only the reward and the discount that you wrote down.</Prose>
<Prose>You have the essentials if you can, without the page: turn a story into states, actions, rewards and an order of events; find two histories that expose a bad state; fill a two-step backward table; draw a backup and turn it into an equation; explain why the equation for a fixed policy is linear and the one for the best policy is not; and predict whether a changed reward could change the behaviour.</Prose>
<Prose>Several lessons continue from here. <a href={rl('value-iteration-policy-iteration')}>Value Iteration & Policy Iteration</a> finds best values without listing policies. <a href={rl('monte-carlo-temporal-difference-td-methods')}>Monte Carlo & Temporal Difference (TD) Methods</a> estimates values when the chances are unknown. <a href={rl('exploration-vs-exploitation-greedy-ucb-thompson-sampling')}>Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)</a> asks how to choose when trying is the only way to find out.</Prose></section>
</div> };
