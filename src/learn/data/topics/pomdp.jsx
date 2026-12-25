import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/pomdp-reading-flow/PomShared.jsx';
import { BatchFigure, FilterLoopFigure, LadderFigure, LanesFigure, LinesFigure, PlaceFigure, RunsFigure, SameFlashFigure, StartsFigure, UnrolledFigure, UpdateFigure, WindowFigure } from '../../components/lesson-labs/pomdp-reading-flow/PomFigures.jsx';
import { BeliefLab, LookLab, PieceLab, WindowLab } from '../../components/lesson-labs/pomdp-reading-flow/PomLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/pomdp/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const rl = id => lesson(id, 'reinforcement-learning');
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const mdp = rl('mdps-bellman-equations-dynamic-programming');
const hmm = lesson('hidden-markov-models-hmm', 'classical-ml', '#3-forward-add-the-paths-without-listing-them');
const rnn = (hash = '') => lesson('rnns-lstms-grus', 'deep-learning-fundamentals', hash);
const dqn = rl('dqn-rainbow-extensions'), pg = rl('policy-gradient-methods-reinforce-a2c'), r2d2 = rl('r2d2-agent57-atari-scale-rl');

const UPDATE = `def update(b, o):
    b = b @ P                 # move:  one unseen step of the world
    b = b * Z[:, o]           # weigh: how well does each state explain o?
    return b / b.sum()        # stretch back to a total of 1`;

const EXPECTED = `still_waiting, total = 1, 0
for t in range(8):                        # all 3 ** (t + 1) strings of readings at once
    h = memory(reading[t], h)             # one GRU step
    wait, north = sigmoid(act(h))         # its two chances (wait = 0 at the last look)
    total += still_waiting * chance_of_string[t] * (
        (1 - wait) * expected_reward_of_crossing(north) - wait * 1)
    still_waiting = still_waiting * wait
loss = -total                             # then: backpropagate, one Adam step`;

const PIECES = `piece = buffer.sample(batch)        # obs, prev_act, act, reward, terminated,
                                    # last_obs, cut, begins, real, and the stored h
h = piece.h
for t in range(T):
    h = where(piece.begins[t], 0, h)          # a new episode starts empty
    with gradient only if t >= lead_in:
        h = memory(piece.obs[t], piece.prev_act[t], h)
    out[t] = head(h)                          # action values, or a policy and a value
    with no gradient:                         # one look further with the OLD memory
        after[t] = head(memory(piece.last_obs[t], piece.act[t], h))
next = where(piece.cut, after, out one step later)     # held fixed: no gradient
next = next * (1 - piece.terminated)          # nothing follows a true ending
loss = LOSS(out, piece, next) # <- from DQN & Rainbow Extensions
                              #    or from Policy Gradient Methods
scored = piece.real, with 0 in the first lead_in steps
loss = sum(loss * scored) / sum(scored)
backpropagate(loss)           # through this piece, not beyond its start
update(memory, head)`;

const LIBRARY = `# Gymnasium: a window of 4 observations
env = gymnasium.wrappers.FrameStackObservation(env, stack_size=4)

# sb3-contrib: a recurrent policy
model = RecurrentPPO("MlpLstmPolicy", env)
model.learn(100_000)
state, start = None, np.ones((1,), dtype=bool)
action, state = model.predict(obs, state=state, episode_start=start)`;

export default { title: 'Partial Observability, Belief States & Recurrent Policies', readTime: '~85 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="pom-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Policies, returns and backward recursion with a known number of steps; Bayes’ rule; for sections 7 to 9, what a GRU does and training by backpropagation.">Often an agent does not see everything that matters. You will learn what it should carry with it instead, first exactly, as a chance for each hidden possibility, and then as the memory of a network that has learned what to keep. One small world with a known best answer lets us check every step.</LessonIntro>
<Prose opening="exploration">The labs compute their numbers in your browser from the exact model. Only the returns in the window lab are read from a saved program output.</Prose>
<Prose opening="route">First pass: sections 1 to 7 and 9 without the parts marked “deeper”, then the table in section 10, with practice 1 to 4 and 6. Section 8, the deeper parts and practice 5 and 7 complete the full route.</Prose>

<Prose>Two swing bridges cross a river. Exactly one is open. A courier waits at a signal lamp in the fog, behind a barrier that lifts after the third look. The third look shows <em>north</em>, the barrier lifts, and now the courier must ride. One courier rides north. Another, on another day, sees the same flash from the same spot and rides south. Both are right. What did the second courier know?</Prose>
<PlaceFigure />

<H2>{"1. The same flash, two right answers"}</H2>
<Prose>The lamp is meant to show the open bridge, but the fog interferes. At each look it shows the right bridge with chance 0.45, the wrong one with chance 0.15, and with chance 0.40 only fog. So a flash that can be seen is right three times out of four. Between two looks the bridges swap roles with chance 0.05: the open one closes and the other opens.</Prose>
<Prose>Here is what the two couriers saw.</Prose>
<SameFlashFigure />
<Prose>The first saw fog, fog, north. All the evidence there is says north. The second saw south, south, north. Two flashes speak for south and one for north, and one of the three is probably wrong. The last look alone cannot tell the couriers apart. Their histories can.</Prose>
<Prose>For the rest of the lesson we remove the barrier, so that the courier also decides <em>when</em> to stop looking. These are the rules. (The idea of paying for uncertain looks before one risky choice comes from the “tiger problem” of Kaelbling, Littman and Cassandra. In ours the hidden thing can move, a look can fail, and looks are limited. All numbers are invented.)</Prose>
<ul>
<li>At the start each bridge is open with chance one half. The first look is free.</li>
<li>Each further look costs 1. After the eighth look the courier must go.</li>
<li>Riding to the open bridge pays 30, riding to the closed one costs 30. Then the task is over.</li>
<li>A reward that comes <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> times its size. Here <M>{"\\gamma=1"}</M>: later rewards count in full, which is safe because the number of steps is limited.</li>
</ul>
<Prose>What exactly was missing from the last look? We need three words that are easily mixed up.</Prose>

<H2>{"2. State, observation, history"}</H2>
<LanesFigure />
<ul>
<li>The <strong>hidden state</strong> <M>{"S_t"}</M> is what the world really is: which bridge is open. It decides what happens next.</li>
<li>The <strong>observation</strong> <M>{"O_t"}</M> is what reaches the agent: a flash or fog.</li>
<li>The <strong>history</strong> is everything the agent has seen and done up to now: <M>{"\\text{hist}_t=O_0,A_0,O_1,\\dots,A_{t-1},O_t"}</M>.</li>
</ul>
<Prose>In <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a> the agent saw the state. A state was allowed to call itself Markov if, once you know it and the act, nothing older helps to predict what comes next. The hidden state passes this test. The observation does not: after “north” the older flashes still change what we should expect.</Prose>
<Prose>A decision problem in which the agent gets observations instead of states is a <strong>partially observable MDP</strong>, or POMDP. It needs everything an MDP needs, and one thing more: the chance <M>{"Z(o\\mid s')"}</M> of each observation <M>{"o"}</M> once the world is in state <M>{"s'"}</M>. (Papers often write <M>{"O(s',a,o)"}</M>, because the act can matter too, as when you choose which sensor to use.)</Prose>
<Table caption="The state is often larger than what is seen" headings={['Situation', 'Seen now', 'Hidden, and it matters']} rows={[
  ['A ball in one still picture', 'its place', 'its speed and direction'],
  ['A person using a booking service', 'the last sentence', 'what the person wants'],
  ['A drill that may be worn', 'torque and noise', 'the wear'],
  ['A task that stops after 8 steps', 'the scene', 'how many steps are left'],
]} />
<Prose>The last row is true of our own courier. The number of looks used so far is not shown, and it does matter. The agent can count, if it has a memory. We leave the count hidden on purpose: section 6 shows that a visible count gives a policy without memory a way to cheat.</Prose>
<Prose>The history is always enough, because it contains everything the agent could ever use. But it grows with every step, and after eight looks there are <M>{"3^8=6561"}</M> of them. Is there something small that is just as good?</Prose>

<H2>{"3. Carry a belief: move, then weigh"}</H2>
<Prose>Instead of the list of flashes, keep one number for each hidden state: the chance that it is the true one, given all you have seen and done. This is the <strong>belief</strong> <M>{"b(s)"}</M>. With two bridges it is enough to write down the chance that north is open; we call that number <M>{"b"}</M>. The second bridge gets the rest, <M>{"1-b"}</M>.</Prose>
<Prose>At the start <M>{"b=0.5"}</M>. The first look shows north. By Bayes’ rule <M>{"b=0.5\\cdot0.45/(0.5\\cdot0.45+0.5\\cdot0.15)=0.75"}</M>. Now the courier waits and sees north again. Two things have happened, and the belief must follow both, in this order.</Prose>
<UpdateFigure />
<ol>
<li><strong>Move.</strong> The bridges may have swapped while we waited. <M>{"0.75\\cdot0.95+0.25\\cdot0.05=0.725"}</M>. Nothing was seen yet, and we have become a little less sure.</li>
<li><strong>Weigh.</strong> A flash north fits an open north bridge (0.45) better than an open south bridge (0.15). The two parts become <M>{"0.725\\cdot0.45=0.326"}</M> and <M>{"0.275\\cdot0.15=0.041"}</M>. Their sum, 0.368, is the chance of seeing this flash at all. Divide by it to make the total 1 again: <M>{"b=0.888"}</M>.</li>
</ol>
<Prose>In general, for any number of hidden states:</Prose>
<Equation label="Belief update">{"\\begin{aligned}\\text{move:}\\quad&\\bar b(s')=\\sum_s P(s'\\mid s,a)\\,b(s)\\\\[4pt]\\text{weigh:}\\quad&b'(s')=\\frac{Z(o\\mid s')\\,\\bar b(s')}{\\sum_{s''}Z(o\\mid s'')\\,\\bar b(s'')}\\end{aligned}"}</Equation>
<Prose>The bar marks the belief after the move and before the new observation. In a program this is three lines.</Prose>
<CodeBlock language="python">{UPDATE}</CodeBlock>
<Prose>What does fog do? It fits both states equally well, 0.40 and 0.40, so weighing changes nothing. The move still does: after a flash north and five foggy looks the belief has sunk from 0.75 to 0.648. Old evidence about a changing world loses its worth by itself.</Prose>
<Prose>This is the filter of <a href={hmm}>Hidden Markov Models</a>, the same calculation with other names. One thing is new. There, the hidden state changed by itself. Here the agent acts, and its act picks the table <M>{"P(s'\\mid s,a)"}</M> used in the move. (In our world waiting and riding let the bridges swap at the same rate.)</Prose>
<BeliefLab />
<Prose>With the starting settings, look at reading 3. After south and south the belief is 0.112, and the flash north lifts it only to 0.348. That answers the opening. For the first courier north is open with chance 0.75, for the second with chance 0.35. Let the bridges swap with chance 0.5, and the past stops counting: a world that is shuffled at every step has nothing to remember.</Prose>
<Prose>The program runs the same trace and checks it the long way, by adding up every path that the open bridge could have taken.</Prose>
<Program file="belief.py" />
<Output file="belief.py" />
<Prose>The update is exact under conditions. The numbers in <M>{"P"}</M> and <M>{"Z"}</M> must be right. A reading may depend only on the state it was taken in (and on the act), so that two readings of the same state are independent; a lamp that gets stuck on one colour would break this (see <a href={math('probability-distributions-bayes-theorem', '#3-check-whether-evidence-is-new')}>Check whether evidence is new</a>). And if rewards arrive on the way and carry news about the state, they must be weighed as well. Ours come only at the end.</Prose>
<Prose>A belief is a number in the agent’s head about something it cannot see. May we plan with it as if it were a state?</Prose>

<H2>{"4. The belief is a state"}</H2>
<Prose>A state is Markov if the next reward and the next state depend on the past only through it and the act. Let us check this for the belief, one item at a time.</Prose>
<ol>
<li><strong>The reward.</strong> The expected reward of an act is <M>{"\\sum_s b(s)\\,r(s,a)"}</M>. The history enters only through <M>{"b"}</M>.</li>
<li><strong>The next observation.</strong> Its chance is <M>{"\\sum_{s'}Z(o\\mid s')\\,\\bar b(s')"}</M>, the sum we divided by. It needs only <M>{"b"}</M> and the act, because the world itself never looks further back than its present state.</li>
<li><strong>The next belief.</strong> Given <M>{"b"}</M>, the act and the observation, the update leaves no choice: there is exactly one next belief. So the chances of the next beliefs are the chances of the observations.</li>
</ol>
<Prose>All three depend on the past only through <M>{"b"}</M>. So the POMDP has turned into an ordinary MDP whose states are beliefs. This <strong>belief MDP</strong> has infinitely many possible states, but everything we know about MDPs holds for it: values, backward recursion, and a best policy that needs no chance. And because expected rewards from here on are the same for two histories with the same belief, a policy that sees the belief (and the number of looks left) loses nothing against one that sees the whole history.</Prose>
<FilterLoopFigure />
<Prose>An agent for a partly hidden world therefore has two parts. The <strong>filter</strong> turns acts and observations into a belief and knows nothing about rewards. The <strong>policy</strong> turns the belief into an act and needs nothing else.</Prose>
<Prose>Could we make it simpler and hand the policy only the likeliest state? No. After one flash north the likeliest state is “north”, and after three flashes north it is also “north”. The beliefs are 0.75 and 0.94. With five looks left, it is best to look again at 0.75 and to leave at 0.94. How sure we are is part of the state.</Prose>
<FlowCheck prompt="Two couriers have different histories, but the same belief and the same number of looks left. One of them has seen three flashes, the other only one. Should they act differently?">No. By the three steps above, everything that can still happen has the same chances for both. How they got there no longer matters. (FN and FFN are different histories with exactly the same belief, 0.75.)</FlowCheck>
<Prose>If the belief is a state, it has a value. What does that value look like?</Prose>

<H2>{"5. What a belief is worth"}</H2>
<Prose>Write <M>{"v_k(b)"}</M> for the best expected return from belief <M>{"b"}</M> with <M>{"k"}</M> looks left. (The MDP lesson writes <M>{"v_h"}</M> for steps left. We keep the letter h for something else, in section 7.) As always with a known end, start there.</Prose>
<Prose><strong>No look left.</strong> Riding north pays 30 with chance <M>{"b"}</M> and costs 30 otherwise: <M>{"60b-30"}</M>. Riding south is worth <M>{"30-60b"}</M>. Two straight lines; the best value is the higher one.</Prose>
<Prose><strong>One look left.</strong> A new plan becomes possible: pay 1, look, and then ride by what you see. Take <M>{"b=0.5"}</M>. A flash comes with chance 0.6, leads to a belief of 0.75 or 0.25, and either is worth 15. Fog comes with chance 0.4 and leaves 0. So</Prose>
<Equation label="Value of one look at one half">{"0.6\\cdot 15+0.4\\cdot 0-1=8"}</Equation>
<Prose>instead of 0. The look itself earned nothing. It is worth something because it can change the act; if you would ride north whatever you see, looking is wasted money (<a href={math('decision-theory-risk-cost-sensitive-decisions', '#7-information-has-value-when-it-can-change-a-useful-action')}>Decision Theory</a> makes this precise).</Prose>
<LinesFigure />
<Prose>Why are the new plans straight lines too? Fix a plan completely: look once, then north after “north”, south after “south”, north after fog. If north is open this plan has some expected return, and if south is open it has another. With belief <M>{"b"}</M> it earns the first with chance <M>{"b"}</M> and the second with chance <M>{"1-b"}</M>, a straight line between two numbers. There are <M>{"2^3=8"}</M> such plans, one act for each of three readings. The best value is the upper edge of all the lines.</Prose>
<Prose>With more looks the recursion is the same as ever:</Prose>
<Equation label="Recursion over beliefs">{"\\begin{aligned}v_k(b)=\\max\\Big\\{&|60b-30|,\\\\&-1+\\sum_o P(o\\mid b)\\,v_{k-1}(b_o)\\Big\\}\\end{aligned}"}</Equation>
<Prose>where <M>{"b_o"}</M> is the belief after moving and then seeing <M>{"o"}</M>. Now a question that looks easy. You have seen one flash north, so <M>{"b=0.75"}</M>, and leaving is worth 15. Is one more look worth its price?</Prose>
<LookLab />
<Prose>With one look left it is not: leaving is worth 15, looking 13.40. With two looks left it still is not. With three, looking is worth 15.94 and leaving still 15. A single look rarely overturns one flash, but a series can. So “look again only if one look pays” is a bad habit: it would have sent the courier off too early. The other extreme is easy to find as well. At a price of 9 no belief is worth a look.</Prose>
<Program file="belief_value.py" />
<Output file="belief_value.py" />
<Prose>The best policy earns 17.06 on average and uses 4.5 looks. A courier who is told the open bridge earns 30, one without a lamp earns 0. (The lines for “road = 3” belong to section 6.)</Prose>
<H3>{"Deeper: the shape, and the price of exactness"}</H3>
<Prose>The upper edge of straight lines can bend up but never down; such a function is called <strong>convex</strong>. In words: the ends, where you are certain, are worth at least as much on average as the middle. Information cannot hurt someone who may ignore it. For any POMDP with finitely many states, acts and observations and a known number of steps, the best value is a convex function made of finitely many flat pieces. This was shown by Smallwood and Sondik in 1973. Without a last step the best discounted value is still convex, but may need infinitely many pieces.</Prose>
<Prose>The program counts the lines that touch the edge: 2, 4, 8, 14, 30, 58 for 0 to 5 looks. All plans are far more numerous. With two states we can throw away useless lines quickly. In general exact solutions grow out of reach in two ways: with the number of hidden states, because a belief is a list as long as that number, and with the number of steps, because histories multiply. Pineau, Gordon and Thrun call these the curse of dimensionality and the curse of history, and keep only the lines that are best at a chosen set of beliefs. For the problem in general there is a proven barrier: planning over a limited number of steps is PSPACE-complete (Papadimitriou and Tsitsiklis, 1987), which means that no fast method for all cases is expected.</Prose>
<Prose>All of this used the exact chances <M>{"P"}</M> and <M>{"Z"}</M>. What can be done with less?</Prose>

<H2>{"6. Remember the last few"}</H2>
<Prose>The cheapest memory is a window: give the policy the last few observations. Programs that play video games from pictures often do this, because two or more pictures in a row show which way things move. A policy that sees only the present observation is called <strong>memoryless</strong>. It is a window of 1.</Prose>
<Prose>Our world is small enough to compare memories exactly. There are 9,840 possible strings of one to eight readings. For any policy we can list them all with their chances and add up the returns, so the numbers below contain no luck. For each window we want the <em>best</em> fixed policy that sees nothing else. A solver for yes-or-no choices (an <strong>integer program</strong>) finds it and proves that no other is better.</Prose>
<Prose>We test two places for the lamp. With <strong>road = 0</strong> it stands at the river, as before. With <strong>road = 3</strong> it stands three steps before the river. Each step on the road costs 1 and shows nothing, and the bridges can still swap. How large a window will the second case need?</Prose>
<WindowFigure />
<LadderFigure />
<Prose>With the lamp at the river every extra observation helps a little less. The last observation alone earns 14.32, four earn 16.80, seven earn 17.06. With the road in between, windows of 1, 2 and 3 are nearly worthless: when the courier must choose, they hold nothing but road and river. The fourth observation reaches back to the last flash, and the return jumps from −2.50 to 8.22.</Prose>
<Prose>So more frames do not always repair the Markov property. What counts is whether the window reaches back to the evidence. Compare the pairs of histories.</Prose>
<WindowLab />
<Prose>Whatever the window, there is a pair that it cannot tell apart. The question is how often such pairs occur and how much they cost.</Prose>
<Program file="memory_ladder.py" />
<Output file="memory_ladder.py" />
<Prose>Read three more things from this output.</Prose>
<ul>
<li><strong>The count.</strong> The best policy knows the belief <em>and</em> how many looks are left. A policy that sees only the belief, and leaves once one bridge is surer than a fixed cut-off, earns 17.01 instead of 17.06 (8.47 instead of 8.50 on the long road). So most of the gap between short windows and the best policy comes from the readings, not from the count. The windows of 6 and 7 even pass this belief policy at road 0, and 7 does at road 3: a window that is not yet full gives away how many looks have passed.</li>
<li><strong>Why we hide the count.</strong> Show the number of steps to a policy that has no other memory, and at road 3 its return rises from −2.82 to 6.67. It now stores the flash in the moment at which it leaves. Leaving after look 1, 3, 6 or 8 means one bridge, leaving after look 2, 4, 5 or 7 the other, and on the road the step number still tells which it was. The world has become its notebook. That is a real trick, but it would have hidden the point.</li>
<li><strong>Too careful.</strong> A cut-off of 0.90 earns 14.27, less than the best policy that remembers one flash. Being surer is not the goal.</li>
</ul>
<H3>{"Deeper: when a coin helps"}</H3>
<Prose>In an MDP some best policy never needs a coin. That fact needs the state. Take two hidden states that look the same. Act A pays 1 in the first state and moves to the second, and costs 1 in the second and stays there. Act B does the reverse. With <M>{"\\gamma=0.9"}</M> an agent that knows the state earns 1 every time, 10 in total. A fixed policy without memory always plays A, or always B: it earns 1 once at best and then loses for ever, <M>{"1-0.9/(1-0.9)=-8"}</M>. A coin wins as often as it loses and averages 0. (The example is from Singh, Jaakkola and Jordan, 1994; the numbers are ours.) Our table shows the best <em>fixed</em> policies.</Prose>
<Prose>A window needs its length in advance. What if the policy could decide for itself what to keep, and for how long?</Prose>

<H2>{"7. Learn what to keep"}</H2>
<Prose>A recurrent network does that. After every step it mixes the new observation into a fixed number of values and passes them on (<a href={rnn('#4-gru-blend-old-state-with-a-new-proposal')}>the GRU</a> is the form we use). We call these values the network’s <strong>memory</strong> and write <M>{"h_t"}</M>, always with its time index. The usual name is “hidden state”, but in this lesson that phrase means the open bridge.</Prose>
<Equation label="Recurrent policy">{"\\begin{aligned}h_t&=f_\\theta(h_{t-1},\\,A_{t-1},\\,O_t)\\\\A_t&\\sim\\pi_\\theta(\\cdot\\mid h_t)\\end{aligned}"}</Equation>
<Prose>Compare this with the update of section 3. The belief is also computed from the last belief, the last act and the new observation. The filter gets its formula from the model. The network has to learn one. (In our world the last act is always known: if you are still at the lamp, you waited. So our network receives the observation only.)</Prose>
<UnrolledFigure />
<Prose>How do we train it? Here is an honest shortcut that needs no reinforcement learning algorithm. The world is so small that for given weights we can compute the expected return <em>itself</em>: follow all strings of readings, multiply the chance of each string by the network’s own chances of waiting, and add up reward times chance. This number changes smoothly with the weights, so ordinary backpropagation can raise it. In outline (the full version is in the program below):</Prose>
<CodeBlock language="text">{EXPECTED}</CodeBlock>
<Prose>Be clear about what this does and does not show. Training uses the chances of the world, as a planner does. The policy never receives them, nor the open bridge, nor the belief: it sees observations only. In a real task nobody can list all histories, and the sum has to be estimated from sampled episodes, which is what <a href={pg}>Policy Gradient Methods</a> and <a href={dqn}>DQN & Rainbow Extensions</a> are for. So we test what a recurrent policy can hold and learn from reward alone, not how many episodes it would need.</Prose>
<Prose>The network has 16 memory values. With the lamp at the river, eight of ten runs end between 16.91 and 17.05, where 17.06 is the best possible. Two end at 15.64, for a reason we will meet again.</Prose>
<Prose>The long road is harder, and here our first plan failed. In trial runs with other seeds, training directly on road 3 got stuck in five of six runs at 7.26. That is exactly the return of a simple policy: leave at the first visible flash and remember it. We first tried to help by starting the network with a leaning towards waiting. That got stuck too, in six of six trial runs. Then we tried a different order, first 150 steps with road 0 and then 250 with road 3, instead of 400 steps with road 3. Only then did we fix the two recipes to compare, called the <strong>arms</strong> of the comparison, and what counts as a failure (a return below 8), and trained ten new networks in each arm.</Prose>
<Prose>Training raises the return of the acts as they are drawn by chance. The score we report is the exact return when the finished network always takes its likelier act.</Prose>
<RunsFigure />
<Program file="recurrent_policy.py" />
<Output file="recurrent_policy.py" />
<Prose>Look at single runs first. Trained directly, all ten networks fail by our mark: nine end at 7.26 and one at 7.87. With the short road first, eight of ten end between 8.47 and 8.50, about as good as a window of 7, and two end at 7.87.</Prose>
<Prose>We looked at what the 7.87 networks do. They ride south as soon as the first visible flash says south, but after a flash north they ask for a second opinion. The world treats the two bridges alike; these networks do not. They learned the patient half of the policy for one side only. The two weak runs at road 0 have the same habit.</Prose>
<Prose>What do these runs support? For each arm the program gives the <strong>interquartile mean</strong>, the mean of the middle half of the runs, with a 95% bootstrap interval, found by drawing ten runs from the ten again and again. The difference between the arms is 1.22, with an interval from 0.91 to 1.23, so with these settings the short road helped. The interval for “short road first” itself runs from 8.17 to 8.49. It includes the 8.22 of the best window of 4, so whether this recipe beats that window is not settled by ten runs. We did not tune the step size of the direct arm, so we cannot say that direct training must fail. Why it stops at the simple habit is also open.</Prose>
<Prose>The short road is a teaching aid. We could use it because we built the world.</Prose>
<Prose>So there are two separate questions about a memory: <em>can</em> the network hold what is needed, and does training <em>find</em> it? The window table of section 6 is about the first only.</Prose>

<H2>{"8. Belief or habit?"}</H2>
<Prose>A good recurrent policy acts almost like the filter. Is its memory a belief?</Prose>
<Prose>Not by itself. The memory is 16 numbers without names. They need not add up to 1, and nothing in training asked them to be chances. Training rewarded acts only. Two beliefs that call for the same act now and later need not be kept apart, and 0.94 need not look different from 0.97.</Prose>
<Prose>What we can ask is whether the belief can be <em>read off</em> the memory. We fitted, for each network, one weighted sum of its 16 values to the exact belief, over all 9,840 histories weighted by their chances. (There is no separate test set, because the list is complete.) The output above gives two numbers per network. For the eight good networks of the arm “short road first”, the sum explains 96 to 98% of the variation of the belief. Still, somewhere it misses by 0.21 to 0.37.</Prose>
<Prose>Is that what training taught them? Look at the last block of the output. The same networks <em>before any training</em>, with random weights, already explain 97%, all ten of them. So the high share is no sign of learning. In this small world a random recurrent memory already mixes the readings in a way from which the belief can be read. Successful training left the share about where it was, and training directly on the long road lowered it, to between 65 and 92%.</Prose>
<Prose>Nor does the share tell how well a network acts. The untrained ones hold as much of the belief as the good ones, and have not learned to use it. So “it can be read off”, “training put it there” and “it acts well” are three different claims, and each needs its own test. The test for the second is the untrained network.</Prose>
<Prose>Larger tasks can behave differently. Lambrechts, Bolland and Ernst trained recurrent networks from samples and measured, during training, how much information the memory carries about the belief. While performance improved, that information grew. For hidden variables that did not matter for the task it shrank. Our numbers do not show this effect.</Prose>
<H3>{"A filter with a wrong model"}</H3>
<Prose>Then why not always use the exact filter? Because it needs <M>{"P"}</M> and <M>{"Z"}</M>, and in practice someone has to estimate them. Suppose the courier plans perfectly, but for a lamp that is right with another chance than the true 0.75.</Prose>
<Program file="wrong_model.py" />
<Output file="wrong_model.py" />
<Prose>In this world moderate errors cost little. Between 0.65 and 0.85 the loss at road 0 is at most 0.02. Large errors in either direction make the extra looks disappear: at 0.60 and at 0.99 the courier leaves at the first visible flash, one because a second flash seems to add too little, the other because one flash seems to settle it. The swap chance matters more on the long road. Believing 0.10 instead of 0.05 costs 0.10 at road 0 and 1.24 at road 3. Do not carry these margins over to other tasks; this one has two states and one coarse choice.</Prose>
<Prose>A recurrent policy has no such model that could be wrong, but it has no model to correct either. If the lamp is replaced by a better one, the filter needs one new number and the network needs new training. Sutton and Barto give two reasons against belief states as a general approach: they assume complete knowledge of how the world works, and their computing cost grows badly with the size of the problem.</Prose>

<H2>{"9. Starting in the middle"}</H2>
<Prose>In section 7 every pass began with the first look of an episode. Real training programs cannot always do that. Episodes can be thousands of steps long. A program that learns from stored experience cuts them into short pieces and trains on a mixed batch of pieces. A piece starts in the middle of an episode. <strong>What should the memory be there?</strong></Prose>
<StartsFigure />
<ul>
<li><strong>Zero start.</strong> Begin with an empty memory, as at the start of an episode. Simple, and wrong whenever something important came before.</li>
<li><strong>Stored state.</strong> When the episode was played, save the memory along with it, and start from the copy. It is a copy written by <em>older weights</em>. The network has changed since.</li>
<li><strong>Lead-in</strong>, usually called <strong>burn-in</strong>. Read a few steps in front of the piece first, only to warm up the memory, and leave them out of the loss.</li>
</ul>
<Prose>The filter lets us see what a lead-in can repair, without any training. Three flashes north came before the cut, so the true belief is 0.944. A zero start says 0.5. Replay some steps with both: does the wrong one catch up?</Prose>
<PieceLab />
<Prose>At the lamp it does. New flashes reach both filters, and after 8 steps the mean gap has shrunk from 0.444 to 0.061. On the road there is nothing to see. The gap shrinks only by the factor 0.9 per step, because the bridges may have swapped and old knowledge fades for both. If they never swap, the gap stays 0.444 for ever: the clue was before the piece, and no lead-in on the road can bring it back.</Prose>
<Prose>So a lead-in helps when it contains the evidence. A stored state helps when the evidence came earlier. Does this hold for the trained networks as well? We take the ten networks of the arm “short road first”, let each act as usual at the lamp, and replace its memory at the moment the road begins.</Prose>
<Program file="replayed_pieces.py" />
<Output file="replayed_pieces.py" />
<Prose>The clues lie at the lamp and the piece begins on the road, so a zero start is a disaster: −6.37. A courier with no lamp at all rides at once and earns −3. This one earns about 3.4 less because it has also paid for its looks, and then forgotten them. Even one replayed look brings back most of the return, because the last look is usually the flash that made the courier leave. Seven looks reach 8.47 of 8.48. This lead-in must reach back to the lamp; steps on the road would not have helped.</Prose>
<Prose>The stored copies were written by older weights, back to the untrained network at step 0. Those of the untrained network are nearly worthless: an interquartile mean of −2.77. Copies from step 50 already bring back 8.14, though one run falls to 2.84. From step 250 on, that is 150 training steps old or less, nothing is lost. So in this small task old copies hardly mattered once training was under way. In larger systems, where the memory is long and the weights change for days, the authors of R2D2 report that stale states do matter. They combine a stored state with a lead-in; <a href={r2d2 + '#4-an-old-memory'}>R2D2, Agent57 & Atari-Scale RL</a> tells that story.</Prose>
<H3>{"One training step on a batch of pieces"}</H3>
<Prose>Now put it together. A buffer holds pieces of equal length. For each step it stores the observation, the act, the reward and the flags <Id>terminated</Id> (the task itself ended) and <Id>truncated</Id> (the episode was cut off from outside); <a href={rl('rl-environment-contracts-termination-evaluation') + '#2-ended-or-cut'}>RL Environment Contracts, Termination & Evaluation</a> tells them apart in detail. From these it works out <Id>begins</Id>, the steps at which a new episode starts, and <Id>real</Id>, which is 0 for padding. For each piece it also stores the memory at its start. Four details are easy to get wrong, and none of them raises an error.</Prose>
<BatchFigure />
<ul>
<li>If a new episode begins inside a piece, the memory must be emptied exactly there. Otherwise one episode leaks into the next.</li>
<li>When an episode ends inside a piece, the next stored observation belongs to the <em>new</em> episode. The last observation of the old one would be lost, so it is stored extra, as <Id>last_obs</Id>. The same is done for the step where the piece stops. The old memory reads this observation <em>before</em> it is emptied, and that gives the value of what follows. The mark <Id>cut</Id> says where this is needed.</li>
<li>Pieces shorter than the rest are filled up with padding, which must not count in the loss.</li>
<li>Steps of the lead-in run without loss and without gradient, and they are not counted when the loss is averaged.</li>
</ul>
<CodeBlock language="text">{PIECES}</CodeBlock>
<Prose>This is an outline, not a program. The line <Id>LOSS</Id> is the open place: it needs a target for action values, or a policy gradient, and those are the subjects of the two lessons named there. The two flags have different jobs. <Id>terminated</Id> alone decides whether anything of value follows: after a truncated step the value of <Id>last_obs</Id> is kept, because the task would have gone on; after a terminated step it is zero. Either flag means that a new episode begins at the next step and the memory is emptied. How far credit can travel is limited by the piece: an act cannot teach the memory about a clue that lies before the piece’s first scored step, even if the stored state still carries that clue (<a href={rnn('#6-state-belongs-to-a-stream')}>State belongs to a stream</a> explains why).</Prose>
<Prose>We can test all four without a learner, on a batch made by hand. Piece 0 holds an episode that is truncated, and the start of the next. Piece 1 holds a task that terminates, and one step of padding.</Prose>
<Program file="sequence_batch.py" />
<Output file="sequence_batch.py" />
<Prose>Look at block 2. With the new episode’s first observation, the target of the truncated step would be 0.400 instead of 0.069, and no error would appear. (The value here is a stand-in, so only the difference matters.) At the true ending the target is the reward alone.</Prose>
<Prose>Then look at the gradients in block 4. The lead-in, the first two columns, gets none, and neither does the padding in piece 1. In piece 0 a new episode begins at the fourth column. The step before it still learns from its own output, but nothing after the reset reaches back to it.</Prose>
<FlowCheck prompt="In the batch above, someone empties the memory of all pieces whenever any one of them begins a new episode. No error appears. What goes wrong?">The other pieces lose what they remembered in the middle of an episode. The network is trained as if clues vanish at random, so it learns to rely less on its memory. The reset has to be decided separately for each piece.</FlowCheck>

<H2>{"10. Choose a memory"}</H2>
<Table caption="What to carry" headings={['If …', 'then carry …', 'and watch']} rows={[
  ['the observation already holds all that matters', 'nothing', 'two histories with one observation and different futures would prove you wrong'],
  ['what matters lies a few known steps back', 'a window', 'a window one step too short can be worth almost nothing'],
  ['you know the world’s chances, and the hidden states are few', 'the belief, from a filter', 'wrong chances; readings that repeat each other'],
  ['you have experience but no model, or the clue can lie far back', 'a learned memory', 'training may stop at a simpler habit; compare with a window'],
]} />
<Prose>The rows can be combined: the belief of a filter can be one of the inputs of a network. Ni, Eysenbach and Salakhutdinov found that a plain recurrent learner with carefully chosen settings did at least as well as more specialised methods in 18 of 21 test environments. Transformers can take the place of the recurrent network. In tests by Ni and others they remembered facts over up to 1,500 steps, but did not make it easier to credit a reward to an act long before it. <a href={rl('decision-transformer-sequence-modeling-for-rl')}>Decision Transformer & Sequence Modeling for RL</a> uses one as the policy itself.</Prose>
<Prose>Four checks before you trust a policy with memory:</Prose>
<ol>
<li><strong>Is the truth leaking in?</strong> List the inputs of the policy one by one. In <Id>bridges.py</Id> the open bridge is returned in <Id>info</Id>, for tests only, and no policy is given <Id>info</Id>.</li>
<li><strong>Is the memory emptied</strong> at the start of every episode, in training and in use?</li>
<li><strong>Is it better than a window?</strong> Train the window as carefully. If a window of 4 does as well, take the window.</li>
<li><strong>Does it use the memory at all?</strong> Replace the memory by zeros in the middle of an episode, as in section 9. If nothing changes, it is a memoryless policy.</li>
</ol>
<Prose>The world as an environment, with the hidden state kept apart:</Prose>
<Program file="bridges.py" />
<Output file="bridges.py" />
<Prose>Libraries offer the pieces ready-made. This is how they look; we have not run it here, because neither library is installed on our machine.</Prose>
<CodeBlock language="python">{LIBRARY}</CodeBlock>
<Prose><Id>FrameStackObservation</Id> stacks observations only, not acts, and fills the window at the start of an episode with copies of the first observation. <Id>RecurrentPPO</Id> hands you the memory, <Id>state</Id>, and you must hand it back at the next step together with <Id>episode_start</Id>, which tells it where to empty the memory. For beliefs and exact solvers there are pomdp_py (Python) and POMDPs.jl (Julia); both include the tiger problem. This describes the documentation of Gymnasium, sb3-contrib 2.9.2 and pomdp_py 1.3.5.1 as read on 24 December 2026.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. The mushroom cellar valve — core"}</H3>
<Prose>The water valve of a mushroom cellar is either fine or stuck. A fine valve gets stuck overnight with chance 0.1. A stuck valve stays stuck. Each morning a sensor in the growing beds says <em>dry</em> or <em>damp</em>: dry with chance 0.7 if the valve is stuck, and with chance 0.2 if it is fine. Yesterday evening you gave “stuck” a chance of 0.1. The next three mornings read dry, dry, damp. Compute the belief after each.</Prose>
<details><summary>Hint</summary><Prose>Each morning has two halves. The night can only move chance from fine to stuck.</Prose></details>
<details><summary>Solution</summary><Prose>First night: stuck <M>{"0.1+0.9\\cdot0.1=0.19"}</M>. Dry: <M>{"0.19\\cdot0.7=0.133"}</M> against <M>{"0.81\\cdot0.2=0.162"}</M>, so stuck has <M>{"0.133/0.295=0.451"}</M>.</Prose><Prose>Second night: <M>{"0.451+0.549\\cdot0.1=0.506"}</M>. Dry: 0.354 against 0.099, so 0.782.</Prose><Prose>Third night: 0.804. Damp: <M>{"0.804\\cdot0.3=0.241"}</M> against <M>{"0.196\\cdot0.8=0.157"}</M>, so 0.605. One damp morning does not clear the valve, although damp speaks for “fine”: every night pushes the other way.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. What must be carried? — core"}</H3>
<Prose>For each agent name the hidden state, the observation, and the smallest summary of the past you can find that is enough to act well. (a) A card player in a game where cards are dealt from one deck without being put back; played cards are turned over. (b) A heater controller that reads the room temperature every minute; the heating element stays hot for up to three minutes after it is switched off. (c) A photo assistant asked to “make it brighter”, by a person who may mean the face or the whole picture, and who can be asked.</Prose>
<details><summary>Hint</summary><Prose>Ask which two pasts would look the same now and call for different acts. For (b), the agent’s own acts are part of the past.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Hidden: the cards still in the deck and in other hands. Seen: your hand and the card on the table. Enough: which cards have been seen, as a set. Their order does not matter if the deck was shuffled well. (How others bet may carry news too; then it belongs in the summary.)</Prose><Prose>(b) Hidden: the heat still in the element. Seen: the room temperature. Enough: the present temperature and the switch positions of the last three minutes. This is a case where a window works, but it must contain the <em>acts</em>. Temperatures alone would show the leftover heat only late.</Prose><Prose>(c) Hidden: what the person means. Seen: the sentence, and answers to questions. Enough: a belief over the two meanings, updated by each answer. Other summaries can be right too; the test is whether two pasts that share your summary can ever need different acts.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The filter that skips a line — core"}</H3>
<Prose>A colleague’s update multiplies by the chances of the reading and divides by the sum, but never moves the belief. Run it on the three mornings of practice 1. Compare with the correct beliefs, and say in which worlds nobody would ever notice the fault.</Prose>
<details><summary>Hint</summary><Prose>Without the night, readings can be weighed in any order. Then ask what the missing line would have to do to change nothing.</Prose></details>
<details><summary>Solution</summary><Prose>It reports 0.280, 0.576 and 0.338 instead of 0.451, 0.782 and 0.605. It is too calm about the valve every morning, because it forgets that new faults can appear, and the gap does not go away with more data. After the damp morning it even calls the valve probably fine.</Prose><Prose>The fault is invisible if the hidden state never changes: then the move leaves every belief as it is. It is also invisible at a belief that the move leaves alone, such as one half in the two-bridge world. A test with a still world, or one that starts at one half and reads fog, would pass.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Three plans for a crate — core"}</H3>
<Prose>A crate of glass may be sound or broken. You can sell it unopened for 12. You can open it and repack it for a better customer: 40 if it is sound, −10 if it is broken. Or you can pay for a test and then do what the test suggests: on average 30 if it is sound, 8 if it is broken. Draw the value of each plan against the chance <M>{"b"}</M> that the crate is sound. For which <M>{"b"}</M> is each plan best? For which plan would a better guess of <M>{"b"}</M> change nothing about what you earn?</Prose>
<details><summary>Hint</summary><Prose>Each plan is a straight line between its values at <M>{"b=0"}</M> and <M>{"b=1"}</M>. Look for the points where the highest line changes.</Prose></details>
<details><summary>Solution</summary><Prose>Sell: 12. Test: <M>{"8+22b"}</M>. Open: <M>{"-10+50b"}</M>. Selling and testing are equal at <M>{"b=4/22=0.18"}</M>, testing and opening at <M>{"28b=18"}</M>, so <M>{"b=0.64"}</M>. Sell below 0.18, test between, open above 0.64. The upper edge bends upwards at both points.</Prose><Prose>Selling is the flat line: once you have decided to sell, the state of the crate does not touch your income. A better guess could still change the decision itself.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Perfect in the simulator — full route"}</H3>
<Prose>A cleaning robot is trained in a simulator, where it empties every room. On a real floor it drives into chairs. Its policy is recurrent and gets these inputs at each step: the camera picture; the speed of both wheels; the battery level; “distance to the nearest obstacle”, a number the simulator computes from its map; the last act; and the number of dirty tiles left. Which inputs are suspect, how would you test your suspicion without the real robot, and how would you repair the training?</Prose>
<details><summary>Hint</summary><Prose>For each input ask which device on the real robot would measure it.</Prose></details>
<details><summary>Solution</summary><Prose>Two inputs are read from the simulator’s hidden state: the exact distance to the nearest obstacle, also behind the robot, and the number of dirty tiles left in the whole flat. No sensor on the robot delivers them. Wheel speed, battery, camera and last act can be measured, though with noise that the simulator may lack.</Prose><Prose>Test: run the trained policy in the simulator, but replace one suspect input at a time by what the real robot would have, a constant or a noisy sensor model. If the score collapses, the policy leaned on that input. Repair: remove both inputs and train again, or replace the distance by a simulated range sensor with a limited view and realistic errors. The hidden values may still be used to <em>score</em> the robot, or to compute rewards during training. They must not enter the policy.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. The lift with a dead display — core"}</H3>
<Prose>A lift serves five floors, 0 to 4, and its display is dead. Through the glass, floor 0 and floor 4 can be recognised. Floors 1, 2 and 3 look alike. A parcel belongs on floor 1. The lift starts on floor 1, 2 or 3, each with chance one third. “Up” and “down” move one floor with chance 0.8; otherwise the lift stays. Handing over the parcel ends the task and pays 10 on floor 1 and −10 elsewhere. Every act costs 1, the hand-over included. After 8 acts the shift is over.</Prose>
<Prose>Write the filter, and compute the exact best return. Then find the best fixed policy with a window of 1 and with a window of 2 looks through the glass. The policy may use what it has seen, never the true floor. How can the window of 2 come so close, when in section 6 a window of 2 was worth so little?</Prose>
<details><summary>Hint</summary><Prose>The belief is a list of five chances. For the exact value, run the recursion over beliefs with 8, 7, … acts left. For the windows you can try every policy, because only few different views occur.</Prose></details>
<details><summary>Solution</summary><Program file="lift.py" /><Output file="lift.py" /><Prose>The exact best is 5.23. With one look all middle floors are the same view, and the best fixed policy hands over at once and accepts being wrong two times out of three: −4.33. Letting a coin decide in the middle helps, but only to −1.61.</Prose><Prose>With two looks the best policy earns 5.14. It goes down until it sees the bottom floor, then up, and hands over at the first middle floor it sees. “Bottom, then middle” can only mean floor 1. The policy <em>makes</em> its evidence appear just before it needs it. In section 6 the evidence was tied to the lamp, and the road lay between it and the choice. How far back a memory must reach depends on the world and on what the agent does in it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Three logs, cut into pieces — full route"}</H3>
<Prose>You train recurrent policies on pieces of 40 steps from stored episodes of 2,000 steps. For each log choose a zero start, a stored state, a lead-in of 20 steps, or a combination, and say what could still go wrong. (a) A room controller; a thermometer and a window sensor are read at every step. (b) A guard robot; at the door it reads the visitor’s badge number once, and it needs that number in the last steps. (c) A delivery van; at the depot it is told today’s two closed streets, and the traffic, which it sees at every step, decides the rest. The network’s weights change quickly at the start of training.</Prose>
<details><summary>Hint</summary><Prose>Where does the evidence lie: inside a lead-in of 20 steps, or far before it? And who wrote the stored copy?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The evidence comes again at every step. A lead-in is enough, and it uses the present weights, so nothing is out of date. Very slow quantities, such as the warmth stored in the walls, could still be missing.</Prose><Prose>(b) The badge was read long before almost every piece. No lead-in of 20 steps contains it. Only a stored state can carry it. Two things can go wrong: the copy was written by older weights, which may have encoded the number differently, and the pieces from the end of an episode cannot teach the network to <em>store</em> the number at the door, because no gradient reaches that far. Pieces that contain the door must include the need for the number, or the number should simply be kept outside the network as an input.</Prose><Prose>(c) Partly before, partly inside: use the stored state for the closed streets, followed by a lead-in, which lets the present weights read recent traffic. Early in training the copies age fastest, so write them anew from time to time by replaying whole episodes, or prefer recent episodes. A zero start would lose the closed streets in every piece but the first.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul>
<li><a href="https://people.smp.uq.edu.au/YoniNazarathy/Control4406/resources/KaelblingLittmanCassandra1998PlanningAndActingInPartiallyObservable.pdf">Kaelbling, Littman and Cassandra, Planning and Acting in Partially Observable Stochastic Domains</a> (1998). The classic introduction, and very readable. Read sections 3 and 4 for beliefs and policy trees, and section 5 for the tiger problem: two doors, a tiger behind one, and a listening act that is right 85% of the time.</li>
<li><a href="https://pomdp.org/tutorial/">Anthony Cassandra’s POMDP tutorial</a>. The same ideas told with drawings and almost no formulas. We saw its contents page only.</li>
<li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, section 17.3. Pages 464 to 468: observations and state from the learning side, with a critical view of beliefs.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li>Kaelbling, Littman and Cassandra (1998), Artificial Intelligence 101: state estimator and policy, belief update, belief MDP (section 3), policy trees and the convex value (section 4), tiger problem (section 5.1).</li>
<li>Smallwood and Sondik (1973), Operations Research 21(5): the value over beliefs is piecewise linear and convex. Papadimitriou and Tsitsiklis (1987), Mathematics of Operations Research 12(3): PSPACE-complete. For both we read only the abstract, as given in a search listing.</li>
<li><a href="https://www.ijcai.org/Proceedings/03/Papers/147.pdf">Pineau, Gordon and Thrun (2003), Point-Based Value Iteration</a>: the two curses.</li>
<li><a href="https://web.eecs.umich.edu/~baveja/Papers/ML94.pdf">Singh, Jaakkola and Jordan (1994), Learning Without State-Estimation in Partially Observable Markovian Decision Processes</a>: policies without memory.</li>
<li><a href="https://arxiv.org/abs/1507.06527">Hausknecht and Stone (2015), Deep Recurrent Q-Learning for Partially Observable MDPs</a>: an early recurrent network with one picture per step, trained from a zeroed memory at random points of episodes.</li>
<li><a href="https://openreview.net/forum?id=r1lyTjAqYX">Kapturowski and others (2019), Recurrent Experience Replay in Distributed Reinforcement Learning</a>: zero start, stored state and burn-in. We read the anonymous review version, not the final one.</li>
<li><a href="https://arxiv.org/abs/2208.03520">Lambrechts, Bolland and Ernst (2022), Recurrent Networks, Hidden States and Beliefs in Partially Observable Environments</a>.</li>
<li><a href="https://arxiv.org/abs/2110.05038">Ni, Eysenbach and Salakhutdinov (2022), Recurrent Model-Free RL Can Be a Strong Baseline for Many POMDPs</a>, and <a href="https://arxiv.org/abs/2307.03864">Ni, Ma, Eysenbach and Bacon (2023), When Do Transformers Shine in RL?</a> From the second we use the abstract.</li>
<li><a href="https://gymnasium.farama.org/api/wrappers/observation_wrappers/">Gymnasium observation wrappers</a>, <a href="https://sb3-contrib.readthedocs.io/en/master/modules/ppo_recurrent.html">RecurrentPPO</a>, <a href="https://h2r.github.io/pomdp-py/html/">pomdp_py</a>, <a href="https://github.com/JuliaPOMDP/POMDPs.jl">POMDPs.jl</a>.</li>
<li><a href="/learn-code/pomdp/README.md">How to run the programs</a> and <a href="/learn-code/pomdp/data-provenance.md">where the numbers come from</a>. The pages above were read on 24 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>Back to the two couriers. The second one knew two earlier flashes, south and south. Together with the last flash they left the north bridge only a 0.35 chance of being open, so riding south was right. The first had seen only fog before the same flash, which made it 0.75.</Prose>
<Prose>In brief: what you see is not always what matters. The whole history is enough but grows. A belief is a summary of fixed size that loses nothing: move it with the world, weigh it with each reading. It is a Markov state, so values and backward recursion apply, and the value over beliefs is an upper edge of straight lines. The belief needs a correct model. A window needs the evidence to be recent. A learned memory needs neither, but training must find it, and when it is trained on pieces, someone must decide how each piece begins.</Prose>
<Prose>You have the essentials if you can, without the page: give two histories with the same observation and different best acts; do one belief update by hand; say in three steps why the belief is Markov; explain why a look can be worth its price although one look is not; predict when a window fails; and choose between a stored state and a lead-in for a given log.</Prose>
<Prose>From here, <a href={dqn}>DQN & Rainbow Extensions</a> uses windows of frames and stored experience. <a href={pg}>Policy Gradient Methods (REINFORCE, A2C)</a> replaces our listed sum by samples. <a href={r2d2}>R2D2, Agent57 & Atari-Scale RL</a> builds section 9 into a complete system. <a href={rl('model-based-rl-dreamer-muzero-world-models')}>Model-Based RL (Dreamer, MuZero, World Models)</a> learns the model that our filter was given. For beliefs over places and over continuous quantities, see <a href={lesson('bayesian-robot-localization-sensor-fusion-observability', 'robotics-embodied-ai')}>Bayesian Robot Localization, Sensor Fusion & Observability</a> (planned). And <a href={lesson('dialogue-systems-conversational-ai', 'nlp-cv-multimodal', '#5-go-ahead-check-or-ask-again')}>Dialogue Systems & Conversational AI</a> uses a belief to decide when to ask again.</Prose></section>
</div> };
