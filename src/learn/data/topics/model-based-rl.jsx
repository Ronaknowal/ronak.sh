import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { DoubtFigure, FanFigure, GateFigure, LatentFigure, LoopFigure, MazeFigure, PlansFigure, PracticeFigure, RaceFigure, WaitFigure } from '../../components/lesson-labs/model-based-rl-reading-flow/MbrFigures.jsx';
import { DriftLab, FalseLineLab, NightLab, PlacesLab } from '../../components/lesson-labs/model-based-rl-reading-flow/MbrLabs.jsx';
import { Table } from '../../components/lesson-labs/model-based-rl-reading-flow/MbrShared.jsx';
import { doubtRows, gateRows, raceRows, timeRows, waitRows } from '../model-based-rl-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/model-based-rl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="mbr-branch" aria-label={`Deeper branch: ${title}`}><p className="mbr-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="mbr-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), planning = topic('value-iteration-policy-iteration'), qlearning = topic('q-learning-sarsa'), contracts = topic('rl-environment-contracts-termination-evaluation');
const pomdp = topic('partial-observability-belief-states-recurrent-policies'), sac = topic('sac-soft-actor-critic-maximum-entropy-rl'), simulators = topic('simulation-environments'), dqn = topic('dqn-rainbow-extensions'), exploration = topic('exploration-vs-exploitation-greedy-ucb-thompson-sampling');
const vae = topic('vae-elbo'), chaos = topic('dynamical-systems-theory-chaos'), ensembles = topic('ensemble-methods-stacking'), landmark = topic('landmark-rl-systems-alphago-alphazero-muzero'), video = topic('video-generation-architectures-training'), shaping = topic('reward-shaping-intrinsic-motivation-curiosity-rnd');
const worldModels = topic('world-models-predictive-learning'), control = topic('model-predictive-control-cem-latent-planning');
const hierarchy = topic('hierarchical-rl-options-goal-conditioned-ham'), sequence = topic('decision-transformer-sequence-modeling-for-rl');

export const sections = [['1-walks-on-paper', '1. Walks on paper'], ['2-a-notebook-or-a-pile-of-old-walks', '2. A notebook or a pile of old walks'], ['3-a-hedge-that-sometimes-gives-way', '3. A hedge that sometimes gives way'], ['4-look-ahead-from-where-you-stand', '4. Look ahead from where you stand'], ['5-a-small-error-many-steps', '5. A small error, many steps'], ['6-the-plan-looks-for-the-mistake', '6. The plan looks for the mistake'], ['7-five-notebooks', '7. Five notebooks'], ['8-short-pieces-and-how-they-end', '8. Short pieces, and how they end'], ['9-practising-inside-the-model', '9. Practising inside the model'], ['10-wrong-pictures-right-values', '10. Wrong pictures, right values'], ['11-one-pendulum-two-bills', '11. One pendulum, two bills'], ['12-reading-the-published-results', '12. Reading the published results'], ['13-practice', '13. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Model-Based RL (Dreamer, MuZero, World Models)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mbr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Return, discount and the Bellman equations, as in MDPs, Bellman Equations & Dynamic Programming; planning with a known model, as in Value Iteration & Policy Iteration; the update of Q-Learning & SARSA; and the difference between an episode that ends and one that is cut, as in RL Environment Contracts, Termination & Evaluation. For sections 7, 9 and 11, a network trained on squared error.">Learn how a world works, then use that knowledge to choose actions: practise on paper with Dyna, plan with a learned model, see why the plan seeks out the model’s mistakes, handle the end of an imagined piece, tell which errors matter for values, and compare the cost in real steps with the work done in the computer.</LessonIntro>

<Prose opening="exploration">In the first lab, find how many paper updates one evening needs. In the third, compare a hopeful mistake with a fearful one. In the fourth, replace all lines, then move the goal.</Prose>
<Prose opening="route">For a first pass, read sections 1, 4 to 6 and 9 to 11. Sections 2, 3, 7, 8 and 12 are deeper branches.</Prose>

<Prose>Every evening a gardener carries a watering can through a hedge maze to the fountain in the middle. Walking is slow, and there is only one walk a day. So the gardener keeps a notebook: from this corner, going left, I came to that corner. At night, at the table, a walk can be repeated on paper as often as one likes. After a few evenings the paper walks are better than the real ones. Then one page says that there is a gap in the hedge, right beside the fountain. There is none. What will the paper walks teach now?</Prose>

<H2>{"1. Walks on paper"}</H2>
<Prose>In this maze, repeating updates saves real steps. That is the first thing a notebook makes possible, so let us see how much.</Prose>
<MazeFigure />
<Prose>The gardener starts at S. In each of 39 places there are four moves: up, right, down, left. A move into a hedge leaves the gardener where they are. Entering F pays 1 and ends the evening; everything else pays 0. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much, with <M>{"\\gamma = 0.95"}</M>, as in <a href={mdp}>MDPs, Bellman Equations & Dynamic Programming</a>. The shortest way has 16 moves, so S is worth <M>{"0.95^{15} = 0.463"}</M>. The maze is invented, like every world in this lesson except the pendulum.</Prose>
<Prose><a href={qlearning}>Q-learning</a> updates one entry of its table after each real move, from place <M>{"s"}</M> with move <M>{"a"}</M> to place <M>{"s'"}</M> with reward <M>{"r"}</M>:</Prose>
<Equation>{"\\begin{aligned}&Q(s,a) \\leftarrow Q(s,a)\\\\&\\;+\\alpha\\big[r+\\gamma\\max_{a'}Q(s',a')-Q(s,a)\\big]\\end{aligned}"}</Equation>
<Prose>After the first arrival at F only one entry is above 0: the last move. The next evening that passes there can teach the move before it, and so on. The value creeps back towards S by about one place per visit.</Prose>
<Prose>The update does not ask where <M>{"s'"}</M> and <M>{"r"}</M> came from. So the gardener writes a line for each move in a notebook, “from <M>{"s"}</M>, move <M>{"a"}</M>, I came to <M>{"s'"}</M> and got <M>{"r"}</M>”, and repeats the update on lines drawn from it. This is <strong>Dyna-Q</strong> (Sutton, 1990). A thing that answers “what happens if?” is a <strong>model</strong> of the world. In this lesson the word means only that; a network that is no model we call a network. A model learned from experience gets a hat: <M>{"\\hat p"}</M> for the next place, <M>{"\\hat r"}</M> for the reward.</Prose>
<LoopFigure />
<CodeBlock language="python" filename="dyna_core.py">{`while True:
    a = explore_or_best(Q, s)
    nxt, r, ended = world.step(a)          # one real move
    update(Q, s, a, r, nxt, ended)
    book[s, a] = (r, nxt, ended)           # the model: one line per move
    for _ in range(N_plan):                # paper updates
        (s0, a0), (r0, n0, e0) = draw(book)
        update(Q, s0, a0, r0, n0, e0)
    s = start if ended else nxt`}</CodeBlock>
<Prose><M>{"N_{\\text{plan}}"}</M> is the number of paper updates for each real step. How many does one evening need? In this lab the gardener has walked one evening at random, 231 moves long. All of the learning after it happens at the table, with step size 1. The lab can draw its updates from the notebook, or from a <em>pile</em> that keeps every single move of the walk, repeats included.</Prose>
<NightLab />
<Prose>With 0 paper updates one place knows something. With enough of them the whole way is there, although nobody has walked a second time. The number needed depends on the luck of the draws.</Prose>
<Prose>Now many evenings. Learning from the pile of old moves is <strong>replay</strong>, from <a href={dqn}>DQN & Rainbow Extensions</a>. It stores what happened and has no model. We ran five learners 100 times each. A learner is <em>good</em> from the first check on at which its best walk from S is worth at least 95% of the best value, five checks in a row, with a check every 100 steps. Each learner has its own step size and exploration rate, chosen on other runs from the same nine settings: 0.1 and 0.05 for real moves only, 0.1 and 0.2 for the notebook with 5 updates, 0.1 and 0.05 for the pile with 5, and 0.1 and 0.1 for both with 50.</Prose>
<Table caption="A maze with solid hedges: 100 fresh runs of 10,000 real steps for each learner. Medians, with 95% bootstrap intervals over runs. A run that never becomes good counts in the medians as later than all others. Last column: runs never good in 10,000 steps, with an exact 95% interval." headings={['Learner', 'First arrival', 'Good at', 'Wait between', 'Never good']} rows={waitRows} />
<WaitFigure />
<Prose>With real moves only, the value needs about 7,500 steps to travel back after the first arrival, and in 31 of 100 runs the learner is not good within 10,000 steps. With 5 paper updates per step the wait falls to a few hundred steps, with 50 to 82 for the notebook and 146 for the pile. The first arrival itself is not made earlier. Learners that explore with the same rate even take the same walk until then: all values are 0, and the choice among equal moves is made by chance.</Prose>
<Prose>A check every 100 steps is coarse for waits near 100. So we repeated the two learners with 50 updates and checked every 10 steps: the median wait is 44 steps for the notebook and 89 for the pile. (There, good means 95% for 400 steps on end.)</Prose>
<Prose>In 6 of 100 runs the learners with 50 updates never became good, with the notebook and with the pile alike. In all 6 both of them ended on the same detour of 28 moves. Is that the price of repeating? No, not by itself. All five learners in the table had chosen a step size of 0.1, the smallest that we had tried. So we ran the two again on the same 100 seeds with 0.01. Now none of the runs failed, and the median waits were 84 and 146 steps, almost as before. (Real moves only, with 0.01, still waited about 6,400 steps.) If you repeat updates many times, try smaller step sizes as well.</Prose>
<Prose>In this maze the pile of old moves gives most of the gain: with 50 updates both learners were good after about 1,400 steps, against 8,700 with real moves only. After the first arrival, the notebook waited about half as long as the pile. Section 2 shows that this comes from the way of drawing; both hold the same knowledge. The notebook can do something <em>new</em> only when we ask it what the pile cannot answer. There are three such questions:</Prose>
<ul>
<li>What happens from the place where I stand <em>now</em>? Section 4 plans that way.</li>
<li>What happens if I do something I have <em>not</em> done here? A table cannot say. A model that carries over from similar places can guess, as in section 11.</li>
<li>What if the goal moves? The same notebook can be planned with again, without new walks. Section 10 does it, and shows when it fails.</li>
</ul>
<FlowCheck prompt="Which part of the waiting can no number of paper updates shorten?"><Prose>The time until the first arrival. Until then every reward in the notebook is 0, so every paper update turns 0 into 0. Only going out, or a better way to explore, helps there.</Prose></FlowCheck>

<Branch title="notebook, pile and speed" next="4. Look ahead from where you stand">
<H2>{"2. A notebook or a pile of old walks"}</H2>
<Prose>Why does the pile give most of the gain, and why did the notebook wait only about half as long? In a world without chance, a notebook that is read only at lines already written gives back exactly the moves that were made. So does the pile. The only difference is how often each move is drawn: evenly over <em>lines</em>, or evenly over <em>visits</em>. A corner that was visited 200 times fills the pile, but has only four lines in the notebook. Van Hasselt, Hessel and Aslanides (2019) make this argument in general: replay is a kind of model that is never wrong about what it holds.</Prose>
<Prose>In our maze even drawing helped. With 50 updates the notebook’s median wait was 0.56 times that of the pile (95% interval 0.52 to 0.75; the two were compared on the same 100 walks). The notebook knew nothing more. In 57 of the 100 runs the two were equal, but that means little: 6 never became good with either, and 51 were good at the same 100-step check. With a check every 10 steps, over 4,000 steps, the ratio is 0.49 (0.41 to 0.61). Then the notebook was earlier in 73 runs and the pile in 9. A pile can be drawn from more cleverly too: that is prioritised replay.</Prose>
<Prose>So if somebody shows that a model-based learner needs fewer real steps than one that updates once per step, ask for a third learner: the same number of updates, drawn from a pile.</Prose>
<Program file="dyna.py" />

<H2>{"3. A hedge that sometimes gives way"}</H2>
<Prose>Let the hedge beside F give way at some pushes. Each push gets through with chance <M>{"p"}</M>, and otherwise the gardener stays where they are. What should the notebook say about it?</Prose>
<GateFigure />
<Prose>A notebook that keeps only the <strong>last result</strong> claims “always” or “never”, whichever came last. <strong>Counts</strong> keep both results and how often each came, and paper moves are drawn with those chances. An <strong>average place</strong> is no use at all: nobody ever stands 0.7 of the way through a hedge. A network trained by squared error on the next state gives such an average, which is one reason why many world models predict a spread or a choice among codes.</Prose>
<Prose>When does the chance matter? The way by the left hedge has 12 moves, the safe way 16. <a href={planning}>Value iteration</a> with the true chances says: go left if <M>{"p"}</M> is above about 0.18. At 0.7 the left way is worth 0.557 against 0.463. At 0.1 the right way is better. There we compared three learners with 50 paper updates each. Each has the best of 18 settings, chosen on other runs: all explore at a rate of 0.1, and the step size is 0.03 for the last result and the counts and 0.01 for the pile.</Prose>
<Table caption="The hedge gives way with chance 0.1. Share of the best possible value, mean over the last 20 checks and 100 fresh runs, with 95% bootstrap intervals. Step size 0.03 in the first two rows, 0.01 in the last. Last column: runs never good in 10,000 steps, with an exact 95% interval." headings={['Drawn from', 'Share of the best value', 'Never good']} rows={gateRows} />
<Prose>By this measure a notebook that keeps the chances did better: 0.032 more than the last result (95% interval 0.012 to 0.056) and 0.023 more than the pile (0.012 to 0.035). We repeated all three on 100 other seeds and got 0.041 (0.022 to 0.063) and 0.025 (0.009 to 0.040). These are small gains. How often the best way was missed hardly differs between the two notebooks: 27 runs with counts, 28 with last results, and 27 of these are the same seeds.</Prose>
<Prose>Our first search would have told a bigger story. It stopped at a step size of 0.1, and there the counts were ahead of the last result by 0.089. Smaller steps helped everybody, and the last result most. With a small step the <em>table</em> averages over many pushes, even if the notebook remembers only one. If the best setting lies at the edge of a search, search on before you compare.</Prose>
<Prose>Why did learners with right chances miss the best way at all? In all of those 27 runs the gardener pushed the hedge more than 2,000 times. Afterwards we looked into these notebooks. What they say about the hedge is right: it opens with chance 0.088 to 0.108. But in every one of them at least one of the 16 lines of the best way was missing. The gardener never got to know it. <strong>Paper cannot repair a page that was never written.</strong></Prose>
<Prose>A small pilot at <M>{"p = 0.7"}</M> showed the same from the other side; there the left way is best, and with either notebook 8 of 20 runs missed it. Seven of the eight had pushed the hedge at most three times in 6,000 steps. That is a question of exploration, see <a href={exploration}>Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)</a>.</Prose>
<Prose>A changed world makes a second difference. If a gap closes, the gardener finds out at once, because the plan leads there. If a new gap opens somewhere, no plan leads there, and the notebook stays wrong. Hopeful mistakes get tested; fearful ones do not. Sutton and Barto (section 8.3) add a small bonus for moves not tried for a long time, called Dyna-Q+; <a href={shaping}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a> studies such bonuses.</Prose>
</Branch>

<H2>{"4. Look ahead from where you stand"}</H2>
<Prose>So far the notebook only fed the table. It can also be used at the moment of choosing: imagine several plans from the present place, and take the one that promises most.</Prose>
<FanFigure />
<Prose>For a world with continuous actions this gives a simple recipe:</Prose>
<ol>
<li><strong>Random shooting.</strong> Draw <M>{"N_{\\text{try}}"}</M> plans at random, each a list of <M>{"h_{\\text{plan}}"}</M> actions. Play each in the model, add up the predicted rewards, keep the best.</li>
<li><strong>The cross-entropy method (CEM).</strong> Draw plans, keep the best few, and draw again around the mean of those, with their spread. Repeat a few times.</li>
<li><strong>Model predictive control (MPC).</strong> Of the plan found, play only the <em>first</em> action in the real world. Then look where you are and plan again.</li>
</ol>
<Prose>Why throw away the rest of the plan? Take the hedge that gives way 7 times in 10. A fixed list of 12 moves reaches F with chance 0.7. A gardener who looks after each move and pushes again if needed always arrives, after 12.43 moves on average.</Prose>
<Prose>How far ahead? In the maze a plan of 15 moves from S sees no reward at all, so all plans look alike. The cure is a learned value at the end of the plan:</Prose>
<Equation>{"\\sum_{i=0}^{h_{\\text{plan}}-1}\\gamma^i\\,\\hat r_i\\;+\\;\\gamma^{h_{\\text{plan}}}\\,V(\\text{last place})"}</Equation>
<Prose>With that, a plan of 4 moves is enough as soon as the value is right for some place 4 moves away. The plan gives sharp sight nearby, the value a rough idea of the rest. <a href={control}>Model Predictive Control, CEM & Latent Planning</a> (planned) goes on from here.</Prose>
<FlowCheck prompt="A planner has the true model of the world, and every plan is scored exactly. Can looking further ahead still make it worse?"><Prose>Yes, if the number of plans stays the same. A longer plan has more numbers to choose, and the same 150 tries cover them less well. With the true pendulum of section 11 the mean return was −309 with 10 steps ahead, −152 with 15, −147 with 20 and −159 with 30. The planner is a search, and a search can be too thin.</Prose></FlowCheck>

<H2>{"5. A small error, many steps"}</H2>
<Prose>A learned model is never quite right. Its answer for one step goes back in as the question for the next step. What becomes of a small error?</Prose>
<Prose>Take a world with one number, <M>{"s' = \\text{pull}\\cdot s"}</M>. The model adds a small error err at every step. After <M>{"k"}</M> steps it is off by</Prose>
<Equation>{"\\text{err}\\,\\big(1+\\text{pull}+\\text{pull}^2+\\dots+\\text{pull}^{k-1}\\big)"}</Equation>
<Prose>Each step passes on the old error, multiplied by the pull of the world, and adds a new one. Try it:</Prose>
<DriftLab />
<Prose>With err = 0.1, 30 steps lead to an error of 0.499 for a pull of 0.8, to 3 for a pull of 1, and to 16.449 for a pull of 1.1. The model was equally good in all three cases. “Errors multiply” is true only in the last. <strong>The world decides.</strong> If it draws neighbouring states together, a model may run for a long time. If it drives them apart, only short plans can be trusted.</Prose>
<Prose>One world can do both. Let a true pendulum swing freely from two starts that differ by 0.01 rad. If they hang 0.05 rad from the bottom, they never differ by more than 0.039 in 100 steps, in angle and speed together. If they stand 0.05 rad from the top, they differ by 0.046 after 5 steps, 0.347 after 15 and 0.711 after 20. (<a href={chaos}>Dynamical Systems Theory & Chaos</a> says more about such worlds.)</Prose>
<Program file="drift.py" />
<Output file="drift.py: output">{`1. s' = pull * s + err, with err = 0.1: how far off after some steps
   steps            1        5       10       20       30
   pull 0.8      0.100    0.336    0.446    0.494    0.499
   pull 1.0      0.100    0.500    1.000    2.000    3.000
   pull 1.1      0.100    0.611    1.594    5.727   16.449
2. the true pendulum, no torque, two starts 0.01 rad apart: distance in (angle, speed)
   steps                  5     10     15     20     40    100
   0.05 rad from top     0.046  0.135  0.347  0.711  0.188  0.161   largest in 100 steps 2.231, smallest 0.013
   0.05 rad from bottom  0.032  0.037  0.013  0.027  0.039  0.022   largest in 100 steps 0.039, smallest 0.010
3. four plans: true worth 10, 9, 8, 7; the model's errors -1, 0, +1, +4
   shown [ 9  9  9 11], mean error 1; chosen plan 4: promised 11, received 7, error there 4
4. more plans to compare; worth and error drawn from the same bell curve (mean 0, spread 1)
   plans       promised  received  best there was
       1           0.00      0.00      0.00
       4           1.45      0.72      1.03
      10           2.19      1.09      1.54
     100           3.54      1.77      2.51
    1000           4.58      2.31      3.24
5. the bound: eps_model * V_range / (1 - gamma). True world: a move fails (stays) with chance eps_model
   eps_model 0.01: true gap at S 0.004, largest anywhere 0.004, bound 0.20
   eps_model 0.05: true gap at S 0.019, largest anywhere 0.019, bound 1.00
   eps_model  0.1: true gap at S 0.039, largest anywhere 0.040, bound 2.00
6. chance that 20 steps in a row are all right, if each line is wrong with chance at most 0.01: at least 0.818`}</Output>
<H3>{"Deeper: how wrong can the values be?"}</H3>
<Prose>Suppose the model gives each next state with nearly the right chance: at most <M>{"\\varepsilon_{\\text{model}}"}</M> of the probability is in the wrong place. Rewards are known. Let <M>{"V"}</M> be the value of a policy in the model and <M>{"v"}</M> its value in the world. For one move, their difference has two parts. The model weighs the numbers <M>{"r + \\gamma V(s')"}</M> with wrong chances. That costs at most <M>{"\\varepsilon_{\\text{model}}"}</M> times <M>{"V_{\\text{range}}"}</M>, the distance between the highest and the lowest of these numbers. And the difference at the next state comes along, times <M>{"\\gamma"}</M>. So the largest difference <M>{"D"}</M> obeys</Prose>
<Equation>{"\\begin{aligned}D&\\le\\varepsilon_{\\text{model}}V_{\\text{range}}+\\gamma D\\\\\\text{so}\\quad D&\\le\\frac{\\varepsilon_{\\text{model}}\\,V_{\\text{range}}}{1-\\gamma}\\end{aligned}"}</Equation>
<Prose>The same holds for the best values: two maxima differ by at most the largest difference of what they are taken over. Part 5 of the output checks it. In the maze <M>{"r+\\gamma V(s')"}</M> lies between 0 and 1. If moves fail with chance 0.01, 0.05 or 0.1 and the notebook does not know, the value at S is off by 0.004, 0.019 or 0.039. The bound says 0.20, 1.0 and 2.0. It is true and far too careful, because it assumes that every error points in the worst direction.</Prose>
<Prose>Can we expect errors to point in harmless directions? Not when somebody chooses the plan.</Prose>

<H2>{"6. The plan looks for the mistake"}</H2>
<Prose>Four plans are truly worth 10, 9, 8 and 7. The model misjudges them by −1, 0, +1 and +4. On average it is off by only 1.</Prose>
<PlansFigure />
<Prose>The planner takes the highest number, 11, and receives 7: the worst plan of the four. The model’s error at the chosen plan is 4, not 1. We call the value shown by the model <strong>promised</strong> and the value obtained in the world <strong>received</strong>. The largest of several guesses is too large; you met this with <a href={qlearning}>Double Q-learning</a>. Here the one who takes the maximum is the planner.</Prose>
<Prose>Is it better, then, not to search much? Part 4 of the output above draws true worth and error from the same bell curve:</Prose>
<Table caption="More plans to compare. True worth and the model’s error both have mean 0 and spread 1. Means over 20,000 draws (4,000 in the last row)." headings={['Plans', 'Promised', 'Received', 'Best there was']} rows={[['1', '0.00', '0.00', '0.00'], ['4', '1.45', '0.72', '1.03'], ['10', '2.19', '1.09', '1.54'], ['100', '3.54', '1.77', '2.51'], ['1,000', '4.58', '2.31', '3.24']]} />
<Prose>More search still helps here. But half of the promise is error, and the disappointment grows with every plan compared. Exactly half, because worth and error are equally spread in this example; with smaller errors the share is smaller.</Prose>
<Prose>Now the false page of the notebook. One line of 156 says that a push to the right, just left of F, goes through the hedge. Everything else is right.</Prose>
<FalseLineLab />
<Program file="maze.py" />
<Output file="maze.py: output">{`39 places, 156 lines; shortest way 16 moves, value at S 0.4633
one false line of 156: promised 0.5688, received 0 (after 60 moves still at row 5, column 3)
line corrected after one push: 10 + 1 + 18 = 29 moves instead of 16
swapped notebook: 136 of 156 lines wrong, largest change of a move's value 0e+00, real walk 16 moves
the same notebook, goal in row 5, column 2: true value 0.6634, it says 0.9025
ending forgotten, paid at F on every move: 9.27; paid only on entering again: 4.75; true 0.463
an ending wrongly expected with chance 0.01 at each of 15 moves: 0.398
hedge gives way with chance  0.1: go right value 0.4633 (left 0.4181)
hedge gives way with chance 0.18: go right value 0.4633 (left 0.4633)
hedge gives way with chance 0.19: go left  value 0.4689 (left 0.4689)
hedge gives way with chance  0.7: go left  value 0.5569 (left 0.5569)
places within 1, 2, 3, 4, 6 moves of F: 1 2 4 6 10
places from which a piece of 1, 2, 3, 5, 10, 20 moves can use the false line: 1 3 5 9 19 38`}</Output>
<Prose>Less than one line in a hundred is wrong, and the plan goes straight to it. It has to: the false gap makes the way shorter, 12 moves in place of 16, so S is promised 0.569 in place of 0.463. If the notebook never changes, the gardener pushes the hedge for ever and receives 0. If the line is corrected after the first push, the harm is small: 10 moves to the hedge, one push and 18 moves round, 29 in place of 16, on the same evening.</Prose>
<Prose>So one advantage of planning in the world, again and again, is that the plan <em>visits</em> the hopeful mistakes and they get corrected. The false line that shuts the right way out of S is worse in one respect. It costs 28 moves in place of 16 every evening, and no plan ever goes there to find out.</Prose>
<Prose>The same happens when a designer tunes against a faulty simulator, see <a href={simulators}>Simulation Environments</a>.</Prose>
<FlowCheck prompt="A model predicts 99% of all moves correctly on a set of test moves. What would you still ask before using it to plan?"><Prose>How it does on the moves that its own best plans use. A test set drawn from old behaviour does not contain them. Play some of those plans and compare promised with received.</Prose></FlowCheck>

<Branch title="disagreement and short pieces" next="9. Practising inside the model">
<H2>{"7. Five notebooks"}</H2>
<Prose>Could the model warn us? A common idea: learn several models, each from its own resample of the data (drawn with replacement, see <a href={ensembles}>Ensemble Methods & Stacking</a>). Where they disagree, the data have not decided. That is useful. But what does it mean when they agree?</Prose>
<Prose><strong>(a) All have missed the same chance.</strong> The hedge gives way 7 times in 10, and the gardener has pushed it three times. With chance <M>{"0.7^3 = 0.343"}</M> it opened every time. Then every resample says “always opens”. The disagreement is 0 and the error is 0.3. With chance 0.027 it was shut every time, and all of them say “never”.</Prose>
<Prose><strong>(b) All lack the same information.</strong> Five networks learn how the pendulum’s speed changes in one step, from 400 moves with speeds up to 2. In one version the push is hidden from all of them.</Prose>
<DoubtFigure />
<Table caption="Error of the mean of five networks, and their disagreement (root of the mean square). Median of ten seeds; the change of speed itself is up to about 1 in one step." headings={['Networks', 'Tested on', 'Error', 'Disagreement']} rows={doubtRows} />
<Prose>With all inputs, the five are nearly right where the data are. At speeds they never saw, both error and disagreement rise: the warning works. With the push hidden, the error where the data are is 0.176, more than five times the disagreement of 0.033. In all ten seeds the five agree far better than they are right.</Prose>
<Prose>More members or more data of the same kind cannot repair this. No member sees the push, so none can tell two different pushes apart, and all settle on nearly the same average.</Prose>
<Prose><strong>(c) Chance itself.</strong> Even with the right <M>{"p = 0.7"}</M>, one push has a spread of <M>{"\\sqrt{0.7\\cdot 0.3} = 0.458"}</M>, for ever. The doubt about <M>{"p"}</M> is about <M>{"0.458/\\sqrt n"}</M> after <M>{"n"}</M> pushes and dies away. Papers call the first aleatoric and the second epistemic uncertainty; we say <em>chance</em> and <em>doubt</em>. PETS (Chua and others, 2018) keeps them apart: each network predicts a spread, and the networks differ from each other.</Prose>
<Prose>So disagreement is a warning light. When it is on, take care: average over the members, stop the imagined piece there, or lower the promise. When it is off, you know only that the members agree.</Prose>
<Program file="doubt.py" />

<H2>{"8. Short pieces, and how they end"}</H2>
<Prose>Long imagined walks collect errors, and long plans can reach every false line. So start from a <em>real</em> place, taken from the pile, and imagine only a few steps. Call it an <strong>imagined piece</strong> of length <M>{"k_{\\text{im}}"}</M>. MBPO (Janner and others, 2019) trains <a href={sac}>SAC</a> on such pieces. In our maze a piece can use the false line only if it starts close enough. From 1, 3, 5, 9, 19 and 38 of the 39 places that is possible with pieces of 1, 2, 3, 5, 10 and 20 moves.</Prose>
<Prose>A piece that is so short nearly always stops in the middle of an evening. What stands after its last step? The rule is that of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>, now inside the imagination:</Prose>
<ul>
<li><strong>The piece ran out.</strong> That is no ending. Add <M>{"\\gamma^{k}\\,V"}</M> of the last imagined place. Without it, every piece that does not touch F teaches “0”.</li>
<li><strong>The model says that the evening ended.</strong> Count the reward of that step, put 0 after it, and use nothing that the model imagines later.</li>
<li><strong>The model is not sure.</strong> Then it predicts the chance to go on, <M>{"\\text{cont}_t"}</M>, and every later term is multiplied by all chances so far:</li>
</ul>
<Equation>{"\\hat r_1+\\gamma\\,\\text{cont}_1\\Big(\\hat r_2+\\gamma\\,\\text{cont}_2\\big(\\dots+V\\big)\\Big)"}</Equation>
<Prose>How much can a model spoil here? Suppose it has forgotten that F ends the evening. The gardener stays at F, pushes against the hedge and is paid 1 on <em>every</em> move. Then S is promised <M>{"0.95^{15}/(1-0.95) = 9.27"}</M>, about twenty times too much under this rule. If the model pays only when F is entered again, by stepping out and in, it promises 4.75. In the other direction, a model that expects an ending with chance 0.01 at each of the 15 steps before the last promises 0.398, 14% too little.</Prose>
<Prose>A real piece that was <em>cut</em> by a time limit needs care too. Its last observation is a good place to start imagining. But the model must not learn the cut as an ending.</Prose>
<Prose>How long should a piece be? MBPO’s authors are open about it: their general bound is best with no model steps at all. Only when they put in the measured error of the model near the present policy does a positive length win. In their test on the Hopper robot, pieces of one single step already kept much of the gain.</Prose>
</Branch>

<H2>{"9. Practising inside the model"}</H2>
<Prose>Can all of the practice take place on paper? Let a policy start with random moves and improve only by what the notebook says. The policy holds one number for each move of each place, and the higher the number, the likelier the move. One round raises the numbers of all moves that the notebook calls better than average. After each round we also ask, without telling the policy, what it would receive in the real maze. The notebook has the false gap.</Prose>
<PracticeFigure />
<Prose>At first both rise: the paper walks teach something true, namely to move with a purpose. After 5 rounds the policy would receive 0.012, a little more than at the start. Then it finds the gap. The promise climbs on to 0.569, and what is received falls back to 0. A log that shows only the promise would show a success. With the correct notebook both numbers stay equal and reach 0.463.</Prose>
<Program file="paper_practice.py" />
<Output file="paper_practice.py: output">{`notebook with the false line
  rounds         0      3      5     10     20     30     50    100    300   1000   3000
  promised   0.004  0.050  0.132  0.349  0.494  0.537  0.561  0.569  0.569  0.569  0.569
  received   0.000  0.005  0.012  0.010  0.001  0.000  0.000  0.000  0.000  0.000  0.000
correct notebook
  rounds         0      3      5     10     20     30     50    100    300   1000   3000
  promised   0.000  0.006  0.021  0.139  0.346  0.409  0.449  0.462  0.463  0.463  0.463
  received   0.000  0.006  0.021  0.139  0.346  0.409  0.449  0.462  0.463  0.463  0.463`}</Output>
<Prose>Ha and Schmidhuber (2018) saw this on a larger scale. Their agent learned to dodge fireballs inside a learned dream of the game. Trained in a dream with little randomness, it survived 2,086 steps there and 193 in the real game, less than the 210 of a random policy. In a more random dream (their temperature 1.15) it got 918 there and 1,092 in the game. The added noise made the dream harder to cheat. With still more noise the real score fell again.</Prose>
<H3>{"A world model for pictures"}</H3>
<Prose>From one picture you often cannot tell the state: which way is the ball moving? So a world model keeps a memory <M>{"h_t"}</M> of what it has seen, as in <a href={pomdp}>Partial Observability, Belief States & Recurrent Policies</a>. And to imagine whole pictures is a great deal of work for a question about a reward. So it squeezes each picture into a short <M>{"\\text{code}_t"}</M>, as an autoencoder does (<a href={vae}>VAE & ELBO</a>), and learns to guess the <em>next code</em> from memory and action.</Prose>
<LatentFigure />
<Prose>PlaNet (2019) plans in this space with CEM. <strong>Dreamer</strong> (2020) goes a step further. It trains an actor and a critic entirely on imagined codes:</Prose>
<ol>
<li>Play in the world and store the sequences.</li>
<li>Train the world model on them: to rebuild the picture from code and memory, to predict the reward (and, in tasks that can end early, whether the episode goes on), and to guess the next code before it sees the next picture.</li>
<li>Start from many stored moments. Imagine a short piece with the actor choosing the actions (15 steps in the paper). Train the critic on the imagined rewards plus its value at the end, and the actor to raise that sum.</li>
<li>Go back to playing, now with the better actor.</li>
</ol>
<Prose>Step 4 matters. It sends the agent to the places where its dream promises most, and so the dream gets corrected there. After learning, choosing an action takes one pass through the networks and no search.</Prose>
<Prose>DreamerV2 (2021) made the code a set of choices among a few classes, which helped on Atari games. DreamerV3 (first posted in 2023) added ways to keep the sizes of rewards, values and losses under control, and used one setting for more than 150 tasks. Models that predict video itself are the subject of <a href={video}>Video Generation Architectures & Training</a>, and <a href={worldModels}>World Models & Predictive Learning</a> (planned) goes beyond rewards.</Prose>

<H2>{"10. Wrong pictures, right values"}</H2>
<Prose>MuZero’s way of <em>searching</em> with its model, a tree of moves, is taught in <a href={landmark}>Landmark RL Systems (AlphaGo, AlphaZero & MuZero)</a>. Here we need only its idea of what a model should predict.</Prose>
<Prose>One wrong line in 156 was enough to ruin the plan. Can a notebook be wrong almost everywhere and do no harm? Take the true notebook. On each line, replace the place it leads to by some <em>other</em> place with the same true value, wherever there is one.</Prose>
<PlacesLab />
<Prose>With all lines replaced, 136 of 156, or 87%, lead to a wrong place. All best values and all values of moves stay exactly the same, because the update looks at <M>{"s'"}</M> only through its value. A gardener who plans with this notebook walks 16 real moves to F, the shortest way. Set it beside section 6: 155 right lines and a received value of 0. The share of right predictions decides nothing by itself.</Prose>
<Prose>There is a price. Those lines are right for <em>this</em> goal only. Let the goal move to a bench at the left, in row 5, column 2. The true notebook can be planned with again and leads there in 9 moves, worth 0.663. The replaced notebook promises 0.903, and the walk never arrives.</Prose>
<Prose>This is the idea of <strong>value equivalence</strong> (Grimm and others, 2020): judge a model by whether it gives the same updated values as the world, for the policies and value functions that will be used. The more of those you demand, the fewer models pass, until only the true one is left. <strong>MuZero</strong> (Schrittwieser and others, 2020) trains its model in this spirit. It must predict rewards, values and the choice of moves, and nothing asks it to rebuild the board. Its hidden state need not mean anything to us.</Prose>
<Prose>Which is better, pictures or values? That is open. The ablation in DreamerV3’s paper finds that its performance rests mostly on rebuilding the pictures. Dreamer-CDP (Hauri and Zenke, 2026) drops the rebuilding and predicts representations. On the game Crafter it reports a score of 16.2 ± 2.1 (7 runs, mean and standard deviation). DreamerV3 has 14.5 ± 1.6, a number copied from published results. The authors call that a match, not a win. And according to their abstract, He and others (2024) find that MuZero’s model generalises poorly to policies it was not trained on. That fits the bench.</Prose>
<FlowCheck prompt="You want one model for many goals that you do not know yet. Which kind do you train?"><Prose>One that predicts what happens: places, or codes from which the picture can be rebuilt. A model trained only for one reward may throw away what the next goal needs.</Prose></FlowCheck>

<H2>{"11. One pendulum, two bills"}</H2>
<Prose>Does a learned model pay, when everything is counted? We race one against <a href={sac}>SAC</a> on the pendulum of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>. A rod hangs from a motor that is too weak to lift it in one go. The state is three numbers (cosine, sine, speed), the action one push between −2 and 2. The reward is a cost: 0 is perfect. Every episode is cut after 200 steps.</Prose>
<Prose><strong>The learned model.</strong> A network with two layers of 64 units predicts the change of the three numbers, and the reward. The first episode is random. After every episode the network gets 200 gradient steps on all moves so far. Then the next episode is played by MPC: CEM with 3 rounds of 50 plans, 20 steps ahead. That is 3,000 imagined moves for one real push. The planner adds up rewards without discount and without a value at the end.</Prose>
<Prose>Three helps are built in. Each predicted cosine and sine are put back on the circle. The predicted speed is cut at 8, the limit of the true pendulum, so the model is told one constant of the true world. And each search starts from the rest of the last plan.</Prose>
<Prose><strong>SAC.</strong> The program of the SAC lesson with <M>{"\\gamma = 0.99"}</M>, 200 random steps at the start and 32 updates per real step. As in that lesson, it reads the rewards times 0.1.</Prose>
<Prose><strong>The rules, fixed before the runs that count.</strong> A run <em>works</em> from the first check on at which its mean return is at least −200 and again so at the next check, 200 steps later. (We chose −200 after some trials with other seeds.) Settings were chosen from three runs each, scored on 20 starts. The model had four: 200 or 800 gradient steps, 15 or 20 steps ahead. SAC also had four at first: 200 or 1,000 random steps, one or four updates per step. Then came ten fresh runs each, on other starts.</Prose>
<Prose><strong>A second search.</strong> For SAC four updates had won, the largest number tried. So, after the first ten runs, we went on with 8, 16 and 32 updates and the same rule for choosing. Now 32 won, again the largest. We stopped there because of the computing, and for the same reason the ten new runs with 32 end at 2,000 real steps. SAC’s step size was tuned in its own lesson; the model’s was never tuned.</Prose>
<RaceFigure />
<Table caption="Pendulum, ten fresh runs for each learner. This task favours the model: three numbers, smooth, no contact, a fixed length, and a reward that a network can learn. Last score: interquartile mean over runs on 50 starts, with a 95% bootstrap interval. Runs that never work: with an exact 95% interval." headings={['Learner', 'Real steps made', 'Works from step (each run)', 'Never works, in its steps', 'Last score']} rows={raceRows} />
<Prose>Against SAC with 4 updates the learned model looks like a clear winner. Its median is 600 real steps against 1,200, and its slowest run (800) was earlier than SAC’s fastest (1,200). That was our first result. But the rival did not have its best setting. With 32 updates SAC’s median is 900. That is 1.5 times the model’s, with a 95% interval from 0.7 to 2.3, and three of its runs worked from step 400 on, as early as the model’s best. So whether the learned model needs fewer real steps than this SAC is <strong>not settled</strong> by our ten runs.</Prose>
<Prose>The runs look different, though. Nine of the model’s ten worked by step 600, while SAC with 32 updates took anything from 400 to 1,800 steps. Within the first 1,400 steps, two of these ten SAC runs fell below −200 again after they had worked, and none of the model’s did. (A third SAC run fell at step 2,000, when the model’s runs were already over.) SAC with 4 updates never fell again in 5,000 steps. We noticed this only afterwards, so take it as a hint: with 32 updates SAC can be fast, but it is not always steady.</Prose>
<Prose>In the drawing the model’s lines end near −177, and in the table it has −154. Both are right: the checks use 20 starts, the last score 50.</Prose>
<Prose>In the end SAC with 4 updates was better, with more real steps behind it. Its last score is higher by 11.1 to 14.7 points (95% interval). (For the other two we have no last score.) Why did the model stop there? The control answers: with the <em>true</em> equations the same planner scores about −152, only 2 points above the learned model. So for this planner and these starts, <strong>the limit is the planner, not the model</strong>. More real steps could win it little; a value at the end of the plan or a better search might. (For scale: on the same 50 starts random pushes score −1,232, and a simple rule written by hand −140, about SAC’s score.)</Prose>
<Prose>Is a longer look the cure? We asked that of the true equations, with 50 other starts:</Prose>
<Output file="look_ahead.py: output">{`search                      ahead   imagined      mean   worst start
CEM, 3 rounds of 50, best 8    10      1,500    -309.4         -1508
CEM, 3 rounds of 50, best 8    15      2,250    -151.9          -370
CEM, 3 rounds of 50, best 8    20      3,000    -147.4          -391
CEM, 3 rounds of 50, best 8    30      4,500    -159.2          -397
one round of 150, best 1       10      1,500    -314.2         -1500
one round of 150, best 1       15      2,250    -158.6          -628
one round of 150, best 1       20      3,000    -145.6          -381
one round of 150, best 1       30      4,500    -149.9          -360`}</Output>
<Prose>With CEM, 30 steps ahead were no better than 20: the same 150 tries have more numbers to find. And CEM did not clearly beat plain shooting with the same number of imagined moves. Each row is one set of random numbers, so differences of a few points mean nothing. Ten steps are clearly too few here.</Prose>
<H3>{"The second bill"}</H3>
<Table caption="What the two spent, counted. Medians over the ten runs in the first three rows." headings={['Count', 'Learned model', 'SAC, 32 updates', 'SAC, 4 updates']} rows={timeRows} />
<Prose>Until it worked, the learned model made fewer gradient steps than SAC: 600 against 22,400 with 32 updates and 4,000 with 4. But it also imagined 1.2 million moves, and SAC imagined none. SAC can buy real steps with updates, the model with imagined moves. These are different kinds of work, on networks of different sizes. The counts do not say who paid more, and we make no claim about it. Seconds would not settle it either: they depend on the program, on the machine, and on how many runs share the work.</Prose>
<Prose>One row matters after learning. The planner needs its 3,000 imagined moves for <em>every</em> decision, for ever. SAC’s actor needs one pass. For a robot that must decide many times a second, that can settle the choice.</Prose>
<Program file="pendulum_model.py" />
<Program file="race.py" />
<Prose>One race on one easy task settles nothing in general. Section 12 cites a case where a model did save real steps against a rival with as many updates: MBPO, on simulated robots. What carries over is the form of the report: settings searched until the best one no longer lies at the edge, or the edge named (here 32 updates for SAC, and both choices of the model); what was not tuned said openly (the model’s step size); the true dynamics as a control; extra updates for the rival; and both bills.</Prose>
<FlowCheck prompt="Suppose the planner with the true equations had scored −400 as well. What could you say about the learned model?"><Prose>Nothing good or bad. The planner would then be at fault, with 150 tries too few or 20 steps too short, and a truer model would not have helped. That is why this control comes first.</Prose></FlowCheck>

<Branch title="published results" next="13. Practice">
<H2>{"12. Reading the published results"}</H2>
<Prose>With sections 6 and 11 in mind, start with two controls that belong in every such report. What does the same planner do with the <em>true</em> dynamics? And what does the model-free learner do with <em>as many updates</em>? Then the headline numbers:</Prose>
<Table caption="What the papers report. Each row is comparable only within its own paper." headings={['Work', 'What was run', 'Reported', 'Read it with care']} limit={20} rows={[
['Wang and others 2019, a benchmark', '18 tasks from states, 200,000 steps, 4 runs; the reward formula is given', 'no clear best method; some learned models stop improving far below the same planner with true dynamics', 'preprint; early endings in particular made trouble'],
['Van Hasselt and others 2019', '26 Atari games, 100,000 decisions, 5 runs', 'Rainbow with more replay scores roughly 25% higher than the model-based SimPLe, and higher in 17 of the games', 'here the model was used only to make training moves'],
['PETS 2018', '4 control tasks from states, 10 runs', 'from the abstract, on half-cheetah: 8 times fewer samples than SAC and 125 times fewer than PPO', 'the curves show the largest reward so far, which can only rise'],
['PlaNet 2019', '6 tasks from pictures, 5 runs, 1,000 episodes', 'final scores from 662 to 951; D4PG after 100,000 episodes from 524 to 985', 'the model-free scores come from another paper’s curves'],
['MBPO 2019', 'MuJoCo robots from states, 5 runs', 'on Ant, after 300,000 steps about what SAC reaches after 3 million', '20 to 40 updates a step; SAC with as many gained a little and did not catch up'],
['Dreamer 2020', '20 tasks from pictures, 5 runs, 5 million steps', 'mean score 823; PlaNet 332; D4PG 786 after 100 million steps', 'means over tasks'],
['DreamerV2 2021', '55 Atari games, 200 million frames, sticky actions, 5 runs', 'median over games 2.15 times a human player’s score; Rainbow 1.47, IQN 1.29', 'the authors themselves warn about this median'],
['DreamerV3 2023', 'more than 150 tasks, one setting; mostly 5 runs', 'finds diamonds in Minecraft without human data, “reliably” in the authors’ word (10 runs of 100 million steps)', 'blocks break faster than in the normal game; 1 run only on ProcGen'],
['Dreamer 4, 2025', 'Minecraft, from 2,541 hours of recorded play, no play in the game while learning', 'a diamond in 0.7% of 1,000 episodes of 60 minutes', 'another question than DreamerV3: not comparable'],
['TD-MPC2 2024', '104 control tasks, one setting, 3 runs', 'plans with codes and a value at the end, without rebuilding pictures; above its baselines on the whole', 'three runs a task'],
['Barkley and Fridovich-Keil 2025', 'MBPO on 6 Gym and 15 DeepMind Control tasks, 6 runs', 'at least as good as plain SAC on Gym, below it on the others; with a perfect model, tried on six of those, still not consistently above it', 'one family of methods'],
]} />
<Prose>The last row does not mean that the matter is closed. A later paper by the same two authors (2510.01457; we read its abstract) looks at seven tasks on which MBPO had failed. By scaling the model’s targets and predicting the next state itself rather than the change, it beats SAC on five of them. A detail of the model made the difference between help and harm.</Prose>
<Prose>Dreamer 4 is the newest agent of that line that we read, as of December 2026.</Prose>
<H3>{"When would you use which?"}</H3>
<ul>
<li><strong>The rules are known and quick to run</strong> (a board game, a good simulator): plan with them. Nothing needs to be learned about the world.</li>
<li><strong>Real steps are dear, the state is small and smooth:</strong> learn a model, plan with MPC, and compare promised with received at every fit. Race it against a learner without a model that makes many updates per step.</li>
<li><strong>Real steps are dear and you see pictures:</strong> a latent model with an actor, as in Dreamer.</li>
<li><strong>Real steps are cheap:</strong> begin without a model. It is one part less that can be wrong.</li>
<li><strong>In every case:</strong> try more updates from the pile first. It needs no new part.</li>
</ul>
</Branch>

<Prose>What will the paper walks teach the gardener whose notebook has the false gap? To push against a hedge, with great confidence, because that is where the paper looks best. The cure is one walk to that page: <strong>practise on paper where the paper has been checked, and go and look where it promises most.</strong></Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<Prose>Tasks 1 to 4 need paper. Task 3 uses section 8 and task 4 section 7; if you took the short route, read those first. Task 5 asks you to build an example, task 6 is code, and tasks 7 and 8 ask for reasons.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The glider — core"}</H3>
<Prose>A model of a glider adds 0.2 metres of height error at each step, and the air damps old errors by the factor 0.9. How large is the error after 1, 2 and 3 steps, and what is its limit? In a thermal the factor is 1.2. Answer again.</Prose>
<details><summary>Hint</summary><Prose>New error = factor · old error + 0.2, starting from 0.</Prose></details>
<details><summary>Solution</summary><Prose>Calm air: 0.2, then 0.9 · 0.2 + 0.2 = 0.38, then 0.9 · 0.38 + 0.2 = 0.542. The limit is 0.2/(1 − 0.9) = 2 metres. Thermal: 0.2, 0.44, 0.728, and no limit. For three steps the two hardly differ. It is a long plan that needs to know which air it is in.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Five picnic places — core"}</H3>
<Prose>Five picnic places are truly worth 6, 5, 5, 3 and 2. A guidebook misjudges them by 0, +1, −1, +2.5 and +5. Which one do you choose by the book? What is promised, what received? Compare the book’s mean error with its error at your choice. You may visit one place before you choose. Which visit helps most?</Prose>
<details><summary>Hint</summary><Prose>For the last question, ask what you would choose after each visit.</Prose></details>
<details><summary>Solution</summary><Prose>The book shows 6, 6, 4, 5.5 and 7. You choose the fifth: promised 7, received 2, the worst of all. The mean error is 7.5/5 = 1.5, the error at the choice 5.</Prose><Prose>Visit the fifth. The book then says 6, 6, 4, 5.5 and the visit says 2, so you choose the first or the second and receive 6 or 5. After a visit to any other place the fifth still looks best, and you receive 2. The visit that helps is the one to the place that promises most.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Three ends of one piece — core, after section 8"}</H3>
<Prose>An imagined piece has the rewards 1, 0 and 2, <M>{"\\gamma = 0.9"}</M>, and the value of the place after them is 10. What is the target for the first place (a) if the piece ran out after three steps, (b) if the model says that the episode ended with the third step, (c) if it ended with the second step? And (d) if the piece ran out, but the model gave a chance to go on of 0.5 after the second step and 1 after the others?</Prose>
<details><summary>Hint</summary><Prose>Write 1 + 0.9 · 0 + 0.81 · 2 + 0.729 · 10 first, then strike out what does not count.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 1 + 0 + 1.62 + 7.29 = 9.91. (b) 1 + 0 + 1.62 = 2.62. (c) 1 + 0 = 1: the third reward was imagined after the end. (d) Everything after the second step counts half: 1 + 0 + 0.5 · (1.62 + 7.29) = 5.455, halfway between (a) and (c).</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The vending machine — core, after section 7"}</H3>
<Prose>A vending machine gives a drink with chance 0.8. You have tried it four times. You make ten models, each from its own resample of the four tries. With what chance do all ten say “always works” because every try worked? What is their disagreement then, and their error? Name one thing that would reveal the error, and one that would not.</Prose>
<details><summary>Hint</summary><Prose>What can a resample contain if all four tries are alike?</Prose></details>
<details><summary>Solution</summary><Prose>0.8⁴ = 0.4096. Every resample then holds only successes, so the disagreement is 0 and the error 0.2. More tries of the machine would reveal it: ten more all work only with chance 0.107. More models from the same four tries would not.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The tram line — core"}</H3>
<Prose>A tram line has six stops in a row, 1 to 6. At each stop you may ride one stop left or right; at the ends, riding outwards leaves you where you are. A passenger at stop 1 wants to reach stop 4, which pays 1 and ends the trip. <M>{"\\gamma = 0.9"}</M>. Write a wrong timetable, with at least two moves that lead to a wrong stop, that leaves all best values unchanged. Then name another destination for which your timetable does harm. Check both yourself: work out the values of all stops, twice.</Prose>
<details><summary>Hint</summary><Prose>First find two stops with the same true value.</Prose></details>
<details><summary>Solution</summary><Prose>The values are 0.81, 0.9, 1, (goal), 1, 0.9 for stops 1 to 6. Stops 2 and 6 are both worth 0.9, and stops 3 and 5 are both worth 1. One answer: “right from 1” leads to 6 in place of 2, and “right from 2” leads to 5 in place of 3.</Prose><Prose>The check: every changed line still leads to a stop of the same value, so the values fit the same equations as before, and with <M>{"\\gamma < 1"}</M> these have only one solution. In the real tram the passenger still rides right, right, right.</Prose><Prose>Now the destination is stop 6. By this timetable, one ride from 1 is enough, which promises 1. The truth is five rides, worth 0.9⁴ = 0.656. A passenger at stop 1 still goes right, but at stop 2 the timetable says that going back left and then right to 6 takes two rides, the same as right to 5 and right to 6. If the tie is broken to the left, the passenger rides between 1 and 2 for ever. If your answer was another one, do the same check: is there a stop from which the paper’s best move leads the wrong way?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three faults in a Dyna loop — core"}</H3>
<Prose>Find the three faults, say for each what it teaches the agent, repair the code, and give one test for each.</Prose>
<CodeBlock language="python" filename="dyna_faulty.py">{`import numpy as np

def new_book():
    return np.zeros((3, 2, 3))              # 3 states, 2 moves: reward, next state, ended

def night(Q, book, rng, updates, alpha=0.1, gamma=0.95):
    states, actions = Q.shape
    for _ in range(updates):
        s, a = rng.integers(states), rng.integers(actions)
        r, nxt, ended = book[s, a]
        target = r + gamma * Q[int(nxt)].max()
        Q[s, a] += alpha * (target - Q[s, a])

def write_down(book, s, a, r, nxt, terminated, truncated):
    book[s, a] = r, nxt, terminated or truncated`}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of each stored number: is it always there, was it ever written, and does it mean “the world ended” or “we stopped watching”?</Prose></details>
<details><summary>Solution</summary><Prose>1. The paper update ignores <code>ended</code> and adds the value of the next state even after an ending. If that state ever has a value, the ending pays again. 2. It draws from all pairs, also from those never tried. Their lines are all zeros, which say “this move leads to state 0 and pays 0”. That invents ways to state 0. 3. <code>terminated or truncated</code> is written down as an ending. A time limit then teaches that the state before it is worth only its reward.</Prose><CodeBlock language="python" filename="dyna_repaired.py">{`import numpy as np

def new_book():
    return {}                               # only moves that were made

def night(Q, book, rng, updates, alpha=0.1, gamma=0.95):
    lines = list(book)
    for _ in range(updates if lines else 0):
        s, a = lines[rng.integers(len(lines))]
        r, nxt, ended = book[s, a]
        target = r + (0 if ended else gamma * Q[nxt].max())
        Q[s, a] += alpha * (target - Q[s, a])

def write_down(book, s, a, r, nxt, terminated, truncated):
    book[s, a] = r, nxt, terminated         # a cut is not an ending`}</CodeBlock><Prose>The tests, one for each fault. Put them below either version: the faulty one fails all three, the repaired one passes all three.</Prose><CodeBlock language="python" filename="test_dyna.py">{`def after_a_night(terminated, truncated):
    """One move is known: from state 1, move 0 pays 1 and leads to state 2."""
    Q, book = np.zeros((3, 2)), new_book()
    Q[0] = Q[2] = 5                         # states 0 and 2 look valuable
    write_down(book, 1, 0, 1.0, 2, terminated, truncated)
    night(Q, book, np.random.default_rng(0), 500, alpha=1.0)
    return Q, book

def test_nothing_after_an_ending():
    Q, _ = after_a_night(True, False)
    assert Q[1, 0] == 1.0                   # faulty: above 1

def test_a_move_never_tried_teaches_nothing():
    Q, _ = after_a_night(True, False)
    assert Q[1, 1] == 0.0                   # faulty: above 0

def test_a_cut_is_not_an_ending():
    Q, book = after_a_night(False, True)
    assert not book[1, 0][2]                # faulty: written down as an ending
    assert abs(Q[1, 0] - 5.75) < 1e-9

for test in (test_nothing_after_an_ending, test_a_move_never_tried_teaches_nothing, test_a_cut_is_not_an_ending):
    try:
        test()
        print("ok    ", test.__name__)
    except AssertionError:
        print("FAILED", test.__name__)`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A claim — core"}</H3>
<Prose>A report says: “Our world model learns in a tenth of the steps.” The plot shows the best score reached so far, for 3 runs. The world model makes 40 updates per step, the rival 1. No times are given. What is missing, and what would a fair test look like?</Prose>
<details><summary>Hint</summary><Prose>Go through the plot, the rival, the runs and the bill one after the other.</Prose></details>
<details><summary>Solution</summary><Prose><strong>The plot.</strong> “Best so far” can only rise; it hides every collapse, and noise alone lifts it. Plot the score at each check. <strong>The rival.</strong> Give it 40 updates per step too, and tune both with the same number of settings. If the best setting lies at the edge, search on. A third arm that draws its extra updates from the pile shows what the model adds. <strong>The runs.</strong> Fix the success number and the number of fresh runs before starting, show every run, count the ones that never succeed, and give an interval for the difference. <strong>The bill.</strong> Gradient steps, model evaluations, and the time for one decision. <strong>The model.</strong> The same planner or actor with the true dynamics tells which part is the limit. Without these, “a tenth of the steps” may be a statement about 40 updates.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Four jobs — deeper"}</H3>
<Prose>For each, choose more replay, Dyna, MPC with a learned model, or a latent model with an actor, or none of them. Say what you would check first. (a) A scale under a beehive with ten readings a day; the only action is to feed or not. (b) A board game with known rules. (c) A warehouse arm that pushes boxes; states are measured, contacts are frequent. (d) A game seen only as pictures, one million steps allowed.</Prose>
<details><summary>Hint</summary><Prose>What is dear, what is known, and where will the model be wrong?</Prose></details>
<details><summary>Solution</summary><Prose>There is more than one good answer; the reasons count. (a) Data are very dear and the state is small, so a simple model with a spread is worth trying, planning a few days ahead. Check first how well it predicts days it has not seen, in the season it will be used. (b) The rules are the model: plan with them, learn only values. Check how deep the search must go. (c) MPC with a short look ahead, and replay as the rival. Contacts are where a small error becomes a large one, so check the error near contact, not on average. (d) A latent model with an actor, against a model-free learner with many updates per step. Check promised against received for imagined pieces, and whether small things that matter for the score are kept in the code.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="http://incompleteideas.net/book/RLbook2020.pdf">Sutton and Barto, Reinforcement Learning: An Introduction</a>, second edition, sections 8.1 to 8.3: Dyna, and what happens when the model is wrong. Read it after section 3 of this lesson.</li>
<li><a href="https://arxiv.org/abs/1906.08253">Janner, Fu, Zhang and Levine (2019), When to Trust Your Model</a> (MBPO). Its sections 4 and 5 argue carefully how long an imagined piece should be. Read it after section 8.</li>
<li><a href="https://worldmodels.github.io/">Ha and Schmidhuber (2018), World Models</a>, the interactive version. Read it after section 9.</li>
<li><a href="https://arxiv.org/abs/1804.07193">Asadi, Misra and Littman (2018), Lipschitz Continuity in Model-based Reinforcement Learning</a>, for the theory of growing errors. We read only its abstract.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Sutton (1990), Integrated Architectures for Learning, Planning, and Reacting Based on Approximating Dynamic Programming: the origin of Dyna, cited after Sutton and Barto.</li>
<li><a href="https://arxiv.org/abs/1906.05243">Van Hasselt, Hessel and Aslanides (2019), When to Use Parametric Models in Reinforcement Learning?</a></li>
<li><a href="https://arxiv.org/abs/1805.12114">Chua, Calandra, McAllister and Levine (2018), Deep Reinforcement Learning in a Handful of Trials using Probabilistic Dynamics Models</a> (PETS).</li>
<li><a href="https://arxiv.org/abs/1803.10122">Ha and Schmidhuber (2018), World Models</a>: Table 2 for the numbers in section 9.</li>
<li><a href="https://arxiv.org/abs/1811.04551">Hafner and others (2019), Learning Latent Dynamics for Planning from Pixels</a> (PlaNet): Table 1.</li>
<li><a href="https://arxiv.org/abs/1912.01603">Hafner, Lillicrap, Ba and Norouzi (2020), Dream to Control</a> (Dreamer).</li>
<li><a href="https://arxiv.org/abs/2010.02193">Hafner, Lillicrap, Norouzi and Ba (2021), Mastering Atari with Discrete World Models</a> (DreamerV2).</li>
<li><a href="https://arxiv.org/abs/2301.04104">Hafner, Pasukonis, Ba and Lillicrap (2023), Mastering Diverse Domains through World Models</a> (DreamerV3), version 2; also published in Nature, 2025, which we did not read.</li>
<li><a href="https://arxiv.org/abs/2509.24527">Hafner, Yan and Lillicrap (2025), Training Agents Inside of Scalable World Models</a> (Dreamer 4).</li>
<li><a href="https://arxiv.org/abs/2603.07083">Hauri and Zenke (2026), Dreamer-CDP</a>.</li>
<li><a href="https://arxiv.org/abs/2310.16828">Hansen, Su and Wang (2024), TD-MPC2</a>.</li>
<li><a href="https://arxiv.org/abs/2011.03506">Grimm, Barreto, Singh and Silver (2020), The Value Equivalence Principle for Model-Based Reinforcement Learning</a>.</li>
<li><a href="https://arxiv.org/abs/1911.08265">Schrittwieser and others (2020), Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model</a> (MuZero).</li>
<li><a href="https://arxiv.org/abs/2306.00840">He, Moerland, de Vries and Oliehoek (2024), What Model Does MuZero Learn?</a> Abstract read.</li>
<li><a href="https://arxiv.org/abs/1907.02057">Wang and others (2019), Benchmarking Model-Based Reinforcement Learning</a>.</li>
<li><a href="https://arxiv.org/abs/2412.14312">Barkley and Fridovich-Keil (2025), Stealing That Free Lunch</a>, on MBPO, and <a href="https://arxiv.org/abs/2510.01457">A Forensic Analysis of Synthetic Data in RL</a> (2025, version 4 of May 2026; abstract read).</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write Dyna and say which part of the waiting it cannot shorten; test a model-based learner against a pile with as many updates; plan by shooting or CEM and act by MPC; work out how an error grows; explain why the chosen plan is promised too much; say what agreement between models does not show; put the right value at the end of an imagined piece; describe Dreamer’s loop; give a model that is wrong nearly everywhere and harmless, and say what breaks it; and read a claim about saved steps together with its bill.</Prose>
<Prose>From here, <a href={landmark}>Landmark RL Systems (AlphaGo, AlphaZero & MuZero)</a> takes up the search that MuZero runs inside its model. <a href={hierarchy}>Hierarchical RL (Options, Goal-Conditioned, HAM)</a> plans in pieces larger than one step, on a map that is given, and <a href={sequence}>Decision Transformer & Sequence Modeling for RL</a> predicts the next action from the return you ask for. <a href="/learn/topic/offline-rl-conservative-q-learning-cql">Offline RL & Conservative Q-Learning (CQL)</a> takes the real walks away altogether and learns from a fixed record.</Prose>
</section>
</div> };

