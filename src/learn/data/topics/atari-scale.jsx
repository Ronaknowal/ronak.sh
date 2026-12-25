import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/atari-scale-reading-flow/AtsShared.jsx';
import { ActorsFigure, ArchiveFigure, BuildingFigure, CompressFigure, FamilyFigure, GamesFigure, NearFigure, NetworksFigure, PayFigure, PiecesFigure, SplitFigure, StartsFigure, TraceFigure, WholeFigure } from '../../components/lesson-labs/atari-scale-reading-flow/AtsFigures.jsx';
import { MemoryLab, NightsLab, RankingLab } from '../../components/lesson-labs/atari-scale-reading-flow/AtsLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/atari-scale/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const rl = id => `/learn/path/full-curriculum/${id}?module=reinforcement-learning`;
const dqn = rl('dqn-rainbow-extensions'), pomdp = rl('partial-observability-belief-states-recurrent-policies'), novelty = rl('reward-shaping-intrinsic-motivation-curiosity-rnd');
const impala = rl('a3c-impala-scalable-distributed-rl'), bandits = rl('exploration-vs-exploitation-greedy-ucb-thompson-sampling'), contracts = rl('rl-environment-contracts-termination-evaluation');
const laws = rl('distributional-rl-c51-qr-dqn-iqn'), pixels = rl('representation-learning-for-rl-curl-drq-data-augmentation'), models = rl('model-based-rl-dreamer-muzero-world-models'), landmarks = rl('landmark-rl-systems-alphago-alphazero-muzero');

const STARTS = `h = zeros                                 # zero start
if use_stored:
    h = stored_memory[item, start - lead]     # what the player had before that step
with no gradient:
    for t in range(start - lead, start):      # the lead-in
        h = next_memory(w, obs[t], h)
q = read_out(w, unroll(w, obs[start : start + length], h))   # only these steps are trained`;

const BROKEN = `h = stored_memory[item, start - lead]              # line 1
for t in range(start - lead, start + 80):          # line 2
    h = next_memory(w, obs[t], h)
    q[t] = read_out(w, h)
    q_slow[t] = read_out(w_slow, h)                # line 3, w_slow: the slow copy
error = targets(q_slow) - q                        # line 4, one entry per step read
loss = mean(error ** 2)                            # line 5
priority[item] = 0.9 * max(abs(error)) + 0.1 * mean(abs(error))   # line 6`;

export default { title: 'R2D2, Agent57 & Atari-Scale RL', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ats-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Q-learning with a network, replay and priorities; what a recurrent policy remembers; the random-network bonus; actors and a learner; bandits with an upper confidence bound.">Between 2018 and 2020 a line of agents grew out of DQN, part by part, until one of them passed a human tester in all 57 games of the Atari benchmark. You will learn what each part repairs, check it on something small enough to compute, and then learn to read the table in which such agents are compared.</LessonIntro>
<Prose opening="exploration">The labs compute in your browser. Only the walks in the second lab and the scores in the third are read from saved files. No Atari game is run in this lesson: the large results are quoted from papers, the small ones are ours.</Prose>
<Prose opening="route">First pass: sections 1 to 10 without the parts marked “deeper”, then practice 1 to 4, 6 and 7. The deeper parts, section 11 and practice 5, 8 and 9 complete the full route.</Prose>

<Prose>Two programs have learned the same 57 Atari games. The first scores on average 5,662% of what a human tester scores. But in six games it does not reach the human, and in two of those it does worse than pressing buttons at random. The second averages 4,766%, about nine hundred points less, and passes the human in every one of the 57 games. Which one is better? And what had to be added to a game-playing program before no game was left behind?</Prose>
<Prose>The first program is MuZero, the second is Agent57. One warning at once: MuZero’s scores were copied from its own paper, where it was tested in another way. We come back to that in section 10.</Prose>

<H2>{"1. A score measured against a person"}</H2>
<GamesFigure />
<Prose>Pong ends at 21 points, other games run into the millions. To compare games, each score is placed between two marks: 0% is random play, 100% is the average of a professional human tester.</Prose>
<Equation label="Human-normalised score">{"\\text{score in \\%}=100\\cdot\\frac{\\text{agent}-\\text{random}}{\\text{human}-\\text{random}}"}</Equation>
<Prose>In Skiing, random play earns −17,098, the human −4,337 and Agent57 −4,203. So Agent57 stands at <M>{"100\\cdot12{,}895/12{,}761=101.1\\%"}</M>, only just past the line. In James Bond the human earns 303 and Agent57 135,785: 49,582%. In the drawing every mark is one game. The scale multiplies by 10 from line to line, because otherwise one game would push all others into a corner.</Prose>
<Prose>The drawing shows the puzzle. MuZero has more marks far to the right, and also the only hollow marks, left of the human line. In Montezuma’s Revenge and Venture it earns nothing, in Skiing and Solaris less than random play. In the first two a prize lies behind a long chain of right moves. Agents of the DQN family failed in such games for years. We now follow the parts that were added, in the order in which they were needed.</Prose>

<H2>{"2. Many players, one store"}</H2>
<Prose>The agent in <a href={dqn}>DQN & Rainbow Extensions</a> plays one game, stores each step, and draws old steps for training, the surprising ones more often. One player delivers little experience, and all of it with one habit. <strong>Ape-X</strong> (2018) keeps the learner and multiplies the players. They are the <em>actors</em> of <a href={impala}>A3C, IMPALA & Scalable Distributed RL</a>: each plays with a copy of the weights that is some updates old. Ape-X used 360 of them.</Prose>
<ActorsFigure />
<Prose>Two details are new. The first is the number in the actor boxes, the <strong>exploration rate</strong> ε, the chance of a random action. Every actor gets its own rate and keeps it. Why?</Prose>
<Prose>Imagine a corridor. A door at its end opens only after a number of right steps in a row, and then one particular unusual action. An actor with a high rate stumbles in the corridor. One with a low rate reaches the end and never tries the unusual action. For each length some rate is best, but nobody knows the length beforehand. The program computes the exact chances for four actions, and for eight actors on a ladder from 0.4 down to 0.0007.</Prose>
<Output file="ladder.py" />
<Prose>Read the first table by columns. In the short corridor the ladder nearly always finds the door, and the single rate 0.01 finds it in 91% of cases. From length 20 on, 0.01 is as good as the ladder or better. So <strong>the ladder does not beat one well-chosen rate</strong>, but we chose 0.01 with the lengths in front of us. The rates 0.4 and 0.05 look fine in short corridors and fail in long ones. The ladder never fails completely. It is a safe choice, not the best one. The authors of Ape-X also found their full range only slightly better than six fixed rates, and not essential.</Prose>
<Prose>The second detail is the <strong>first priority</strong>. A single DQN agent gives a new step the largest priority so far, so that it is drawn at least once. With hundreds of actors this goes wrong. Ape-X stored about 12,500 steps per second and its learner drew about 9,700, so new steps alone could fill every batch. The lower table imitates this with a small store and made-up priorities: 5% of the steps are surprising. With the old rule 85% of all draws only look at a step for the first time, and 6.8% hit a surprising one. Ape-X lets the actor work out the first priority from its own, slightly old, values. Then 17.3% of the draws hit a surprising step.</Prose>
<Prose>In its own table Ape-X reports a median of 434% of the human score over 57 games, against 223% for Rainbow. It also used 22,800 million frames against 200 million. More data and new parts came together in this comparison, so it cannot tell which of the two did how much.</Prose>
<FlowCheck prompt="An actor’s copy of the weights is 400 frames old. Does that make its first priorities wrong?">A little. They measure the surprise of an older network. But they still tell a surprising step from a dull one, which one equal number for all cannot do, and the learner writes a corrected priority as soon as the step has been drawn.</FlowCheck>

<H2>{"3. Pieces of play"}</H2>
<Prose>DQN sees the last four pictures. If something important happened earlier, the agent needs a memory: a recurrent network, whose state <M>{"h_t"}</M> is computed from the picture at step <M>{"t"}</M> and from <M>{"h_{t-1}"}</M>. <a href={pomdp}>Partial Observability, Belief States & Recurrent Policies</a> explains why. But a memory cannot be trained on single steps drawn at random. <strong>R2D2</strong> (2019) therefore stores and draws <em>pieces</em> of play.</Prose>
<PiecesFigure />
<Prose>A piece has 80 steps. The next one begins 40 steps later, so neighbours share half of their steps. No piece runs across the end of an episode, because nothing should be remembered from one game into the next. Each piece also keeps the one observation after its last step. Without it the last target could not be computed. In front of a piece stand 40 further steps, the <strong>lead-in</strong> (usually called <em>burn-in</em>), and at its front the memory that the player had at that moment. The next section shows why.</Prose>
<Prose>Which priority does a whole piece get? The plain mean of its errors hides a single surprise among 80 steps. The largest error alone hangs on one step. R2D2 mixes the two, and Agent57, whose paper gives the weight 0.9, does the same:</Prose>
<Equation label="Priority of a piece">{"\\begin{aligned}\\text{priority}={}&\\eta_{\\text{mix}}\\,\\max_t|\\delta_t|\\\\&+(1-\\eta_{\\text{mix}})\\,\\operatorname{mean}_t|\\delta_t|,\\\\\\eta_{\\text{mix}}={}&0.9\\end{aligned}"}</Equation>
<Prose>Here <M>{"\\delta_t"}</M> is the error between target and value at step <M>{"t"}</M>. Take a piece with one error of 10 and 79 errors of 0.1. Its mean is 0.224, less than that of a dull piece in which every error is 0.5. The mixture gives <M>{"0.9\\cdot10+0.1\\cdot0.224=9.02"}</M> against 0.5.</Prose>

<H2>{"4. An old memory"}</H2>
<Prose>A piece begins in the middle of a game. What should the memory hold at that moment? A zero start forgets everything before the piece. A <strong>stored start</strong> uses the memory that the player saved. But the player had older weights, and older weights may write their notes in another way. The saved memory is <em>stale</em>.</Prose>
<Prose>How bad is that, and what does a lead-in repair? Take the simplest memory, one number that fades and takes in each new observation:</Prose>
<Equation label="A linear memory">{"h_t=\\text{carry}\\cdot h_{t-1}+w\\,o_t"}</Equation>
<Prose>During the lead-in the network with today’s weights reads the same observations from two starts: the true memory, which today’s weights would have had, and the wrong one. The part <M>{"w\\,o_t"}</M> is equal in both. So their difference is only multiplied by <em>carry</em> at each step, and after <M>{"l"}</M> steps the error is <M>{"\\text{carry}^{\\,l}"}</M> times the error at the start. In the lab the white line is the true memory. How long must the lead-in be before the other two meet it?</Prose>
<MemoryLab />
<Prose>After a small change of the weights the stored start is wrong by 0.15 on average, the zero start by 0.80. With carry 0.95, ten lead-in steps bring them to 0.09 and 0.48. Now set carry to 0.99. The memory reaches far back, and for the same reason an error lives long: 40 steps repair less than half of it. <strong>Where a memory is most useful, a lead-in helps least.</strong> There a good start matters most.</Prose>
<Prose>Is a stored start always the better one? No. Choose “the code changed sign”. Today’s weights write a plus where the old ones wrote a minus, and the old note is twice as wrong as no note. If nothing has changed, the stored start is exact at once.</Prose>
<Prose>The program computes the same formula for slightly different pairs: today’s carry is 0.96 in its first block and 0.992 in the third.</Prose>
<Program file="memory.py" />
<Output file="memory.py" />

<H3>{"Does it matter for learning?"}</H3>
<Prose>The formula says how far a memory is off. It does not say whether learning suffers. For that we train a small recurrent Q-network in a small world, the <strong>night archive</strong>. A robot clerk reads the label on a parcel at the desk: small or large. It walks through a dark corridor. At step 7 it stands before two doors and must choose. The right door pays 1 for a small parcel and 2 for a large one.</Prose>
<ArchiveFigure />
<Prose>The best average return is 1.5. A clerk that forgets the label can always take the large door and earns 1.0. A coin earns 0.75. Episodes are cut into two pieces of four steps, so the piece with the doors does not contain the label. Six ways to begin a piece are compared:</Prose>
<CodeBlock language="python" filename="start_of_a_piece.py">{STARTS}</CodeBlock>
<Prose>A lead-in of 2 does not reach the label. A lead-in of 4 does. The last arm trains on whole episodes and needs no start at all. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M>, here with <M>{"\\gamma=0.97"}</M>. After every 100 of the 1,000 updates we let the network choose without exploration. The <em>speed</em> of a run is the mean of these ten checks. A run is <em>solved</em> if the last check is 1.5.</Prose>
<StartsFigure />
<Prose>With a zero start, 0 of 10 runs solved the task, and with a zero start and a lead-in of 2 again 0 of 10 (95% interval for each: 0 to 31%). This is a check of the program and not a finding: the label never reaches the piece with the doors, so these two arms could hardly come out otherwise. Whole episodes solved the task in 10 of 10 runs (69 to 100%), and every check of every run was perfect.</Prose>
<Prose>In between stand the stored memories. Their labels arrive by way of old weights. We summarise the speeds by the interquartile mean, the mean of the middle half of the runs. It is 1.14 for the stored start alone and 1.34 with a lead-in of 2 steps, 40 runs each. The difference is 0.21, with a 95% interval over runs from 0.10 to 0.30. (With plain means it is smaller: 0.14, from 0.06 to 0.22.) <strong>In this small task a lead-in made a stored memory more useful: with each arm at its own best step size, the arm with a lead-in learned faster.</strong></Prose>
<Prose>Faster does not mean more often solved in the end. At the last check 26 of 40 runs had solved the task without the lead-in (48 to 79%) and 34 of 40 with it (70 to 94%). A second person then repeated both arms on 40 fresh runs. The gap in speed came back (0.22, from 0.10 to 0.30), the gap in solved runs did not: 31 against 32 of 40.</Prose>
<Prose>Three limits. The step size of the two stored arms is the best of three, tried on 12 other runs, and it came out different: 0.01 without and 0.003 with the lead-in. So the arms differ in more than the lead-in. In the fresh runs with both at 0.003 the lead-in arm was faster (0.28, from 0.16 to 0.38); with both at 0.01 the gain is not settled (0.06, from −0.06 to 0.17). The other four arms had four step sizes, tried on 6 runs. Second, on the 12 runs used for the choice the stored start alone had been slightly ahead (mean speed 1.20 against 1.17). Third, we had to shorten the task: in a first version with 12 steps almost no run on pieces learned it.</Prose>
<Prose>Whole episodes were the best and also the simplest choice here, because eight steps fit. The lead-in of 4 begins at step 0, so it has the whole past too. An Atari game of thousands of steps does not fit, and then the start matters. For Atari, the review version of the R2D2 paper reports that a stored start did better than a zero start with a lead-in alone.</Prose>

<H2>{"5. Scores of 1 and of 100,000"}</H2>
<Prose>DQN cuts every reward to the range from −1 to 1, so that one network and one step size fit all games. The price: ten rewards of 1 look better than one reward of 100. The later agents keep the true rewards and compress the <em>values</em> instead. The idea and the form are from Pohlen and others (2018), who have 0.01 in the last term. Agent57 uses 0.001, and so do we:</Prose>
<Equation label="The compressing function">{"\\operatorname{compress}(x)=\\operatorname{sign}(x)\\left(\\sqrt{|x|+1}-1\\right)+0.001\\,x"}</Equation>
<Prose>It turns 1 into 0.415, 100 into 9.15 and 10,000 into 109. <em>Expand</em> is its inverse. The network learns compressed values. To build a target, take the slow copy’s value of the best next action, expand it, add the reward in true units, and compress the sum:</Prose>
<Equation label="Target with compressed values">{"\\begin{aligned}y&=\\max_a Q_{w^-}(S_{t+1},a)\\\\\\text{target}&=\\operatorname{compress}\\big(R_{t+1}+\\gamma\\,\\operatorname{expand}(y)\\big)\\end{aligned}"}</Equation>
<Prose>If the episode ends at this step, only the reward stays inside. The order of returns is kept, since the function always rises. So in a world without chance nothing is lost. With chance something is. A network learns the <em>mean</em> of its targets, and the mean of compressed numbers is not the compressed mean:</Prose>
<CompressFigure />
<Prose>Offer the agent a coin for 100 or nothing. The mean return is 50. The network sees targets of 9.15 and 0 and learns 4.575. Expanded, that is 29.75. If the other choice is a sure 40, the agent takes the 40 and gives up 10 on average. It has become careful without being asked. The effect depends on the odds, and it shrinks when each single reward is small beside the whole value:</Prose>
<Output file="compress.py" />
<Prose><strong>Deeper: what is proved.</strong> Repeating this update leads to the best values, compressed, if the function is a straight line or if the world has no chance in it. In a world with chance, a settled point is guaranteed only for a very small <M>{"\\gamma"}</M>, and it may prefer other actions, as the coin shows. In practice the compression is a trade: some bias in games of chance for one network that works at every scale. The methods in <a href={laws}>Distributional RL (C51, QR-DQN, IQN)</a> learn how likely each return is, and can take the mean in true units.</Prose>
<FlowCheck prompt="A game pays 1 point per step for sure, for up to 10,000 steps. Does compression change which policy is best?">No. There is no chance in the return, so compressing and expanding cancel. The order of all returns is the same as before.</FlowCheck>

<H2>{"6. New tonight, new in my life"}</H2>
<Prose>R2D2 passed the human in 52 of 57 games, says the review version of its paper that we could read. The other five were Montezuma’s Revenge, Pitfall, Private Eye, Skiing and Solaris. In the first three the agent must travel far before it sees any reward, and random actions do not travel far. <a href={novelty}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a> pays the agent a <strong>bonus</strong> for new things and names a weakness, detachment: the bonus on the way to a far place gets used up. Yet that way has to be crossed every time. <strong>Never Give Up</strong> (2020) answers with two scores.</Prose>
<Prose>The first score starts from zero in every episode. We call it <em>new tonight</em>. The agent turns each picture into a short list of numbers, its features, and keeps a list of those seen tonight. For a new picture it finds the <M>{"k=10"}</M> nearest ones.</Prose>
<NearFigure />
<Prose>Let <M>{"d"}</M> be a squared distance divided by the running mean of such squared distances. A small amount, <M>{"d_{\\min}=0.008"}</M>, is taken off, and nothing goes below 0, so that almost equal pictures count as equal. The closeness of one neighbour is then</Prose>
<Equation label="Closeness of a neighbour">{"\\operatorname{near}(d)=\\frac{d_0}{\\max(d-d_{\\min},0)+d_0},\\qquad d_0=0.0001"}</Equation>
<Prose>which is 1 for “the same room” and close to 0 for any other. The score of the present picture is</Prose>
<Equation label="New tonight">{"\\text{new tonight}=\\frac{1}{\\sqrt{\\sum_{i=1}^{10}\\operatorname{near}(d_i)}+0.001}"}</Equation>
<Prose>If this room was stored four times tonight, the sum is a little over 4 and the score 0.500. That is the familiar <M>{"1/\\sqrt{\\text{count}}"}</M>, but without counting pictures that are never exactly equal. It works up to ten visits, because only ten neighbours are asked. A room far from all others can score 30 or more.</Prose>
<Program file="novelty.py" />
<Output file="novelty.py" />
<Prose><strong>Deeper: a line that cannot act.</strong> The paper sets the score to 0 when the root in the denominator exceeds 8. But ten neighbours, each at most 1, give a root of at most 3.163. With the settings as printed this line never does anything. The text and the table of the paper also print different values for <M>{"d_0"}</M>, 0.001 and 0.0001. We use the table’s.</Prose>
<Prose>The second score fades over the whole of training. It is the error of the random-network test (RND), measured in spreads above its own mean. Written as <M>{"\\text{life}_t"}</M>, it is 1 at an average error. It enters as a factor, held between 1 and 5:</Prose>
<Equation label="The bonus of Never Give Up">{"\\text{bonus}_t=\\text{new tonight}\\times\\min(\\max(\\text{life}_t,1),5)"}</Equation>
<Prose>The factor never falls below 1. So a well-known place still pays a little, every night anew. Why does it take both? Look at a building with a desk and three wings:</Prose>
<BuildingFigure />
<Prose>A night has 8 steps, too few for all rooms. We let a perfect planner choose the walk with the highest bonus every night, among all 13,729 walks. So nothing here is about learning, only about what each bonus asks for. The lifetime score needs a stand-in: with <M>{"n"}</M> steps spent in a room on earlier nights we use <M>{"1/\\sqrt{n+1}"}</M> when it is paid alone. In the product the factor is <M>{"1+4/\\sqrt{n+1}"}</M>, held between 1 and 5. The 4 is our own choice. Which bonus makes the clerk see the whole building?</Prose>
<NightsLab />
<Prose>Move the night slider for each bonus. The lab shows one run. Over 20 runs, in which equally good walks are drawn at random, the program finds:</Prose>
<Output file="nights.py" />
<Prose><em>New tonight</em> alone walks as far as possible every night, and always into the same long wing, because yesterday does not count. In 60 nights it never saw five of the 14 rooms. <em>New in my life</em> alone soon sees every room. But it does not mind pacing to and fro between two little-known rooms: 4.3 to 4.6 different rooms a night. Its pay also melts away, from 8.00 to 1.39. The product travels far each night and also changes wings.</Prose>
<Prose>The published tests also show two sides, but look at which agent was tested. For an agent with a single policy (Table 1 of the paper) the lifetime factor helped in Montezuma’s Revenge: 8,700 points with it, 3,000 without. In Pitfall this agent did better without it, 15,200 against 9,400, with a wide spread between the runs (±9,400 without, ±2,200 with). The full agent with 32 policies (Table 3) has 10,400 against 3,000 in Montezuma’s Revenge, and in Pitfall 8,400 with the factor against 7,700 without, which is less than the spread of the runs.</Prose>

<H2>{"7. A family of policies"}</H2>
<Prose>How large should the bonus be? Put a coin worth 1 into the building, and let the night end when it is taken. Every other step pays a bonus <M>{"b"}</M>, weighted by <M>{"c"}</M>. A clerk that never takes the coin collects <M>{"c\\,b\\,(1+\\gamma+\\gamma^2+\\dots)=c\\,b/(1-\\gamma)"}</M>. As soon as this exceeds 1, that is <M>{"c\\,b>1-\\gamma"}</M>, the coin is refused for ever. With <M>{"\\gamma=0.97"}</M> a weighted bonus of 0.03 per step is the border. Too much curiosity makes the agent avoid the very prize it was meant to find.</Prose>
<Prose>One weight cannot be right for all games, or for the whole of training. Never Give Up trains 32 policies at once, in one network that is told the number <M>{"j"}</M> of the policy. Each has its own bonus weight <M>{"c_j"}</M> and its own discount <M>{"\\gamma_j"}</M>:</Prose>
<FamilyFigure />
<Prose>Policy 0 ignores the bonus and is the one that plays for the score. The others explore, and all learn from the same store. Policies without bonus see far, with a discount of 0.997. The most curious ones have 0.99, because the bonus comes at every step and needs no long view.</Prose>
<Prose>How far does a discount see? Compare 10 points after 300 steps with 1 point after 3 steps. At 0.99 the far prize is worth 0.49 and the near one 0.97, so the agent grabs the point. At 0.997 it is 4.06 against 0.99. Atari agents act 15 times per second, so <M>{"1/(1-\\gamma)"}</M>, a rough measure of sight, is 7 seconds at 0.99 and 22 seconds at 0.997. Agent57 later went up to 0.9999: 11 minutes. In Skiing the penalty for missed gates comes only at the end of the run. There the long view was what helped.</Prose>

<H2>{"8. Two networks for two kinds of pay"}</H2>
<Prose>In the family, real reward and bonus end up in one number per action, and the two can have very different sizes. Agent57 separates them:</Prose>
<SplitFigure />
<Equation label="Two values, one sum">{"Q_j(s,a)=Q^{\\text{ext}}_j(s,a)+c_j\\,Q^{\\text{int}}_j(s,a)"}</Equation>
<Prose>One network learns only the real reward (<em>ext</em>, external), the other only the bonus (<em>int</em>, internal). Both are trained on the same pieces, and both targets use the same next action, the best one of the sum. <a href={novelty}>Two value heads</a> share the body of one network. Here nothing is shared. The sum above is taken as it stands; the compression of section 5 is used only inside the targets.</Prose>
<Prose>Can one network really not hold both? We test this alone, without any learning from play. In a room of 7 by 7 squares with the coin in the middle, the exact values of four policies can be computed (weights 0, 0.1, 0.3 and 1). Networks then only have to copy them. One network copies the sums. Two half-wide networks copy the two parts, with fewer weights in total. A third arm is the simplest repair we know: one network, but the targets of each policy are first divided by their own spread, and multiplied back before use. One policy at each bonus size has no spread. It stands exactly on the border of section 7 (<M>{"0.1\\cdot0.3=1-0.97"}</M>, and <M>{"1\\cdot0.03"}</M> likewise): taking the coin and refusing it are worth the same, and all its values are 1. Dividing by such a spread would only blow up rounding errors, so a policy with a spread below 0.000001 is left undivided. We ask in how many of the 48 squares policy 0, the one without bonus, then picks a best move. A bonus of 0.03 per step is of the same size as the coin’s value. With 0.3 the most curious policy’s values are about ten times larger.</Prose>
<NetworksFigure />
<Prose>With the small bonus all three arms copy every best move in all 20 runs. With the large one a single network is right in 87% of the squares (interquartile mean of 20 runs), and only 1 of 20 runs reaches 95% (95% interval 0 to 25%). With two networks 19 of 20 runs reach it (75 to 100%), with divided targets 20 of 20 (83 to 100%). At the large bonus all three use the same step size, 0.01, the best of four for each. <strong>The trouble was the size of the numbers. Dividing them was enough here; two networks were not needed.</strong></Prose>
<Prose>“Enough” rests on those 20 runs. And the two good arms cannot be ranked: both stand at the ceiling, where nothing better can be measured. The interval of their difference, 0.00 to 0.01, says no more than that.</Prose>
<Prose>These networks copy exact values. They do not learn from play, where the spread of the targets would first have to be estimated. So this is not a test of Agent57. It says which cause to look for first when one network must hold several kinds of pay. All training runs of this lesson in one summary (first block section 4, second block section 8):</Prose>
<Output file="run_summary.py" />
<Prose>In the paper’s own test, on ten hard games, taking the separate networks away cost Agent57 more than 20% of its capped human score.</Prose>

<H2>{"9. A bandit picks the player"}</H2>
<Prose>Never Give Up shares its 32 policies out equally among the actors, whether they help or not. Agent57 lets each actor choose at the start of every episode. This is a bandit problem: the arms are the policies, the pay is the real return of the episode. But the best arm changes, because the policies are still learning:</Prose>
<PayFigure />
<Prose>In this made-up example the curious policy earns more at first, and the plain one later. An ordinary <a href={bandits}>upper confidence bound</a> averages over everything it has seen, and old episodes hold it back. Agent57 looks only at the last episodes, the <strong>window</strong>:</Prose>
<Equation label="Choice with a window">{"\\begin{aligned}\\text{score of arm }j&=\\text{mean return of }j+\\sqrt{\\frac{1}{n_j}}\\\\n_j&=\\text{number of plays of }j\\end{aligned}"}</Equation>
<Prose>Both the mean and the number count only the window. The arm with the largest score is played. An arm with no play left in the window goes first, so nothing is forgotten for good. Besides this, a random arm is played with a fixed chance. The program plays eight arms, two of which are drawn above, with 0.01 as that chance.</Prose>
<Program file="window_bandit.py" />
<Output file="window_bandit.py" />
<Prose>Without a window the rule is good early and slow to change: 5.04 in episodes 501 to 700, where the best arm earns 8.89. A window of 20 forgets so fast that it keeps trying everything. Here 160 does best of those we tried, 7.73 of a possible 8.09. The second block is the control. If nothing changes, a window brings nothing, and a short one costs. The third block is a warning. The count term has a fixed size, so the rule depends on the unit of the returns. Divided by 100, all returns look alike and the choice is close to random.</Prose>
<Prose><strong>Agent57 itself is far more restless.</strong> Its actors play a random arm half of the time, with a window of 160. (The paper’s text says 160, one of its tables 90.) In our example that earns 6.67, no better than always playing the plain arm (6.66). Our sum leaves out why one might still want it: an actor is there to bring varied data to the learner, not only to win. The separate test player, which measures the score, takes a random arm with chance 0.01 and uses a window of 3,600.</Prose>
<Prose>Now all parts are in place:</Prose>
<WholeFigure />
<ol>
<li><strong>Bandit.</strong> Nobody knows beforehand how curious and how patient a game wants the player to be.</li>
<li><strong>Actors with different rates and policies.</strong> One habit finds one kind of prize.</li>
<li><strong>Bonus, tonight × lifetime.</strong> Without it a far prize may never be found.</li>
<li><strong>Store of pieces with memories and priorities.</strong> One picture is not enough, and a piece has to begin with something.</li>
<li><strong>Two networks with compressed targets.</strong> A large bonus must not drown a small reward, and one network must serve every scale of score.</li>
</ol>

<H3>{"Deeper: how far may a stored return be trusted?"}</H3>
<Prose>A target can use several stored steps before it falls back on the network’s value. That carries news faster. But the stored actions came from an exploring actor, often from another policy of the family. After a random action, what follows says little about the policy we want to value. Agent57 uses the <strong>Retrace</strong> rule. For a target policy that always takes the best action it is simple: go on while the stored action was the best one, and stop in front of the first that was not.</Prose>
<TraceFigure />
<Prose>Each further step is also weakened by <M>{"\\gamma\\lambda"}</M>, here <M>{"0.5\\cdot0.9=0.45"}</M>. Three steps have the errors 0, −0.5 and 4.5, and the first value is 2. If all actions were the best ones, the target is <M>{"2+0-0.45\\cdot0.5+0.2025\\cdot4.5=2.686"}</M>. If the third action was a random one, its large error is left out: 1.775. An uncut three-step return would take in everything and give 2.125.</Prose>
<Program file="cut_trace.py" />
<Output file="cut_trace.py" />
<Prose>The last lines show the price. With 18 actions, an actor at rate 0.4 takes on average only 1.6 best actions in a row. The most adventurous actors give the shortest returns. (This counts as if each choice were made on its own, and as if the learner still agreed with the actor about the best action.)</Prose>

<H2>{"10. One number for 57 games"}</H2>
<Prose>Back to the two programs of the opening. There are 57 scores for each, and a headline has room for one. Before you read on, try which summary puts whom first:</Prose>
<RankingLab />
<Prose>Each summary answers another question.</Prose>
<ul>
<li>The <strong>mean</strong> asks for the total. One game can carry it: James Bond alone gives 18.3% of Agent57’s mean. Without it the mean falls from 4,766 to 3,966.</li>
<li>The <strong>median</strong> asks how the middle game went. It is blind at both ends: all six games in which MuZero fails could be ten times worse, and it would not move.</li>
<li>The <strong>middle-half mean over games</strong> drops the 14 lowest and 14 highest games and averages 29. It listens to more games than the median, but not to the worst.</li>
<li>The <strong>capped mean</strong> counts everything above the cap as the cap. With the cap at 100% it asks how close the program is to leaving no game below the human.</li>
</ul>
<Prose>With the cap at 100% Agent57 leads with 100.0 against 89.9. Raise the cap, and beyond 2,966% MuZero takes over. The same scores, another question, another winner. (MuZero’s own paper gives a median of 2,041%, not the 2,381.51% of this table, although the table names that paper as its source. It is one more reason to compare numbers only inside one table.) Agent57 is ahead of MuZero in only 23 of the 57 games. It was built to have no failures, and that is what it has.</Prose>
<Table caption="Six agents on the same 57 games, % of human, from Table 1 of the Agent57 paper (arXiv 2003.13350v1). Every agent except MuZero: scores are averaged over 50 episodes and over 3 runs (Agent57: 6), and the maximum of this curve during training is printed, so not a last score. MuZero: copied from its own paper, with another way of testing. No sticky actions." headings={['Agent', 'Mean', 'Median', 'Capped at 100', 'Games above human']} rows={[
  ['MuZero', '5,661.84', '2,381.51', '89.92', '51'],
  ['R2D2 with the bandit', '5,461.66', '2,357.92', '96.93', '54'],
  ['Agent57', '4,766.25', '1,933.49', '100.00', '57'],
  ['R2D2, rerun by the authors', '4,622.09', '1,935.86', '94.33', '52'],
  ['R2D2 with Retrace', '3,518.36', '1,457.63', '94.20', '52'],
  ['Never Give Up', '3,421.80', '1,359.78', '95.07', '51'],
]} />
<Prose>The program below recomputes the two rows of the opening from the scores of the single games. The middle half is our addition, and it averages games: 14 of 57 are dropped at each end. (Another common rule cuts a quarter exactly and gives 2,135 instead of 2,139 for Agent57.) It is not the interquartile mean of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>, which is taken over training runs. The paper does not print single runs, so that one cannot be computed here.</Prose>
<Output file="scores.py" />
<Prose>“Above human in 51 games” also hides how far below the others are. Two of Never Give Up’s six are close misses, Freeway and Robotank at 97%. MuZero stands at 0 in Montezuma’s Revenge and in Venture.</Prose>
<Prose>Five more questions belong to every such table.</Prose>
<ol>
<li><strong>Which human?</strong> A tester’s average is a low bar. Toromanoff and others put human world records on the same scale: their median is about 4,400%.</li>
<li><strong>Which score of the run?</strong> The maximum of a curve during training flatters, because luck helps to pick it. The last point of the same curve is lower or equal.</li>
<li><strong>How many frames?</strong> Atari shows 60 frames per second. 200 million frames are 39 days of play, the 78,000 million of Agent57 are 41 years. By 5,000 million it had passed the human in 51 games. The last one, Skiing, took the rest.</li>
<li><strong>Can the game be learned by heart?</strong> Atari games themselves contain almost no chance. With <strong>sticky actions</strong> the machine repeats the last action with chance 0.25. Machado and others tested a program that only looks for one good fixed list of actions. In Asterix it fell from 6,909 to 308 points, while DQN fell from 3,501 to 3,123.</li>
<li><strong>Which paper?</strong> The same method gets different medians in different papers (C51 164% or 178%, Rainbow 223% or 230%), because runs, code and testing differ; compare numbers only inside one table.</li>
</ol>
<FlowCheck prompt="A paper reports a median of 900% and does not mention the capped mean. What do you still not know?">Whether some games are not learned at all. Up to 28 of the 57 games could be at zero and the median could still be 900%. Ask for the scores of the single games, or for the games above the human and the capped mean.</FlowCheck>

<H2>{"11. Fewer frames"}</H2>
<Prose>After Agent57 the open question was no longer whether all 57 games can be passed, but how much play it takes. Two lines of work followed, with two different tests.</Prose>
<Table caption="Later results as their papers report them, read in December 2026. The first two rows and the last two are different tests and must not be compared." headings={['Work', 'Test and budget', 'Reported']} rows={[
  ['Agent57 (2020)', '57 games, 78,000 million frames', 'above the human in all 57'],
  ['MEME (2022)', '57 games, 390 million frames', 'above the human in all 57; at 200 million in 54. With sticky actions all 57 after 505 million'],
  ['EfficientZero (2021)', '26 games, 0.4 million frames', 'mean 194.3%, median 109.0%, above the human in 14 of 26; 3 runs'],
  ['BBF (2023)', '26 games, 0.4 million frames', 'interquartile mean 104.5%, above the human in 12 of 26; 50 runs'],
]} />
<Prose>MEME keeps the two bonuses, the family and the bandit of Agent57, and changes how the values are learned: steadier targets, errors brought to one size, a deeper shared network, and more updates per stored step. It needed 200 times fewer frames. We found no later work on all 57 games when we searched on 24 December 2026.</Prose>
<Prose>The second line is called <strong>Atari 100k</strong>: 100,000 agent steps of 4 frames, about two hours of play. It uses 26 games, chosen because known methods could solve them and because SimPLe or Rainbow did better than random within the budget. So it is a test of quick learning on the easier games, not of hard exploration. BBF trains a large network many times on each step and partly resets it at intervals. Its authors note that no agent reaches the human in all 26 games within two hours.</Prose>
<Prose>Which of the parts do you need in a problem of your own?</Prose>
<Table caption="From a symptom to a part" headings={['If you see …', 'try …', 'and check first']} rows={[
  ['new experience arrives faster than it can be used', 'priorities worked out by the actors', 'whether fewer actors would do'],
  ['what matters lies outside the observation', 'a memory, trained on pieces', 'whether whole episodes fit; then nobody has to choose a start'],
  ['rewards differ a thousandfold between tasks', 'compressed values', 'whether returns depend on luck'],
  ['no reward is ever found', 'a bonus within the episode and over the lifetime', 'whether a simple change of the task shows the way'],
  ['the best amount of curiosity is unknown', 'a family and a bandit with a window', 'the size of the returns against the count term'],
]} />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. One rate for a drill — core"}</H3>
<Prose>A drilling robot has 3 actions. It must do 30 right steps in a row and then one particular other action. With chance <M>{"\\varepsilon"}</M> it takes one of the 3 actions at random. Write down the chance of success in one try, and find the single rate that makes it largest. Then: when would you still give your ten robots ten different rates?</Prose>
<details><summary>Hint</summary><Prose>A random action can also be the right one. Take the logarithm before you differentiate.</Prose></details>
<details><summary>Solution</summary><Prose>A right step has chance <M>{"1-\\tfrac23\\varepsilon"}</M>, the last one <M>{"\\tfrac13\\varepsilon"}</M>. So maximise <M>{"30\\ln(1-\\tfrac23\\varepsilon)+\\ln\\varepsilon"}</M>. The derivative is zero at <M>{"\\varepsilon=3/(2\\cdot31)=0.048"}</M>.</Prose><Prose>Different rates make sense when the number of right steps is unknown, or differs between places. Then some robot is near the right rate. If you know the drill, ten robots at 0.048 are better.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Sure or lucky? — core"}</H3>
<Prose>One action pays 60 for sure. Another pays 400 with chance 1/4 and otherwise nothing. Which one does an agent with compressed values prefer once it has learned well? Which one if rewards are cut to the range from −1 to 1? What changes if the 400 comes every time?</Prose>
<details><summary>Hint</summary><Prose>Work out what the network learns for the lucky action, then expand it. compress(400) is 19.42.</Prose></details>
<details><summary>Solution</summary><Prose>The lucky action has the higher mean, 100. The network learns <M>{"19.42/4=4.856"}</M>, which expands to 32.9. That is less than 60, so it takes the sure 60. With cut rewards it compares 1 with 0.25 and also takes the 60.</Prose><Prose>If the 400 is certain, the compressed values are 19.42 against 6.87, and the agent chooses rightly. Cut rewards would then show two equal actions, 1 and 1.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The diving robot — core"}</H3>
<Prose>A diving robot inspects a hull and scores how new each picture is tonight, with the formula of section 6 but only the <M>{"k=3"}</M> nearest neighbours. The numbers given are squared distances, already divided by their mean. Compute the score for (a) 0, 0 and 0.05; (b) 0.05, 0.3 and 2; (c) five stored pictures exactly like the present one. What is odd about (c)?</Prose>
<details><summary>Hint</summary><Prose>First take off 0.008, but do not go below 0. In (b) the three closeness values are all far below 0.01.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Closeness 1, 1 and <M>{"0.0001/0.0421=0.0024"}</M>. Score <M>{"1/(\\sqrt{2.0024}+0.001)=0.706"}</M>.</Prose><Prose>(b) 0.00238, 0.00034 and 0.00005 add up to 0.00277. The root is 0.0526, the score 18.7.</Prose><Prose>(c) Only three neighbours are asked, so the sum is 3 and the score 0.577, the same as for three copies. With small <M>{"k"}</M> the robot cannot tell a picture seen three times from one seen three hundred times.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Repair the replay — core"}</H3>
<Prose>A colleague trains on pieces of 80 steps with a stored start and a lead-in. <Id>stored_memory[item, t]</Id> is the memory the player had before step t. Pieces start at the steps 0, 40, 80 and so on of an episode, and the lead-in is 40 steps long. The program runs without any message. Find four faults and repair them.</Prose>
<CodeBlock language="python" filename="four_faults.py">{BROKEN}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of each line which steps it speaks about and whose memory it uses. Then follow the program for the first piece.</Prose></details>
<details><summary>Solution</summary><Prose>Lines 1 and 2, for the first piece: <Id>start - lead</Id> is −40. Python counts negative indices from the end, so the program silently begins with a memory and pictures from the end of the stored episode. Begin at <Id>max(0, start - lead)</Id>. The first piece then has no lead-in and starts with the true empty memory.</Prose><Prose>Line 3 lets the slow copy read a memory written by today’s weights. To the slow copy this is a foreign code. Each of the two networks needs its own memory: start both from the stored one, and run both through the lead-in with their own weights.</Prose><Prose>Lines 4 and 5 put the lead-in into the loss. Its first values come from a stale memory, and it is there only to warm the memory up. Run it without gradient and compute errors only for the 80 steps from <Id>start</Id> on.</Prose><Prose>Line 6 lets lead-in errors set the priority. A stale memory can make large errors there, and then a piece is drawn often because it is old, not because it teaches something. Use the errors of the 80 trained steps.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Cut the return — full route"}</H3>
<Prose>Four stored steps with <M>{"\\gamma=0.9"}</M> and <M>{"\\lambda=0.95"}</M>. Values of the actions taken: 0.5, 0.4, 0.6, 0.8. Rewards: 0, 0, 0, 1, then the episode ends. Largest next values after the first three steps: 0.6, 0.7, 0.9. The third action was not the best one, the others were. Compute the target of the first step, and compare it with a one-step target and with the uncut four-step return.</Prose>
<details><summary>Hint</summary><Prose>First the four errors: reward plus 0.9 times the largest next value, minus the value of the action taken. Which of them may still be added?</Prose></details>
<details><summary>Solution</summary><Prose>Errors: 0.04, 0.23, 0.21 and 0.20. Weights: 1, then <M>{"0.9\\cdot0.95=0.855"}</M>, then 0 and 0, because the trace is cut in front of the third action and stays cut. Target: <M>{"0.5+0.04+0.855\\cdot0.23=0.737"}</M>.</Prose><Prose>One step gives <M>{"0.9\\cdot0.6=0.54"}</M>. The uncut four-step return is <M>{"0.9^3\\cdot1=0.729"}</M>. If all four actions had been the best ones, the target would be 1.015.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A window of five — core"}</H3>
<Prose>A bandit remembers its last five episodes. In order: arm C returned 3.9, A 4, B 6, A 5, B 2. Which arm is played next? It returns 4.6. Which arm is played after that?</Prose>
<details><summary>Hint</summary><Prose>After the new episode the window has moved. Which result dropped out?</Prose></details>
<details><summary>Solution</summary><Prose>A: <M>{"4.5+\\sqrt{1/2}=5.21"}</M>. B: <M>{"4+\\sqrt{1/2}=4.71"}</M>. C: <M>{"3.9+1=4.90"}</M>. So A is played.</Prose><Prose>Now the window holds A 4, B 6, A 5, B 2, A 4.6. The only result of C has dropped out, its count is 0, and it goes first, whatever it earned before.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Two reports — core"}</H3>
<Prose>Two robots were tested on eight household tasks, in % of a person. X: 4000, 150, 140, 130, 120, 90, 20, 10. Y: 300, 280, 130, 128, 118, 114, 104, 102. Compute mean, median, middle half (drop two tasks at each end), mean capped at 100, and tasks above the person. Write one honest headline for each robot. Which one would you put into a home?</Prose>
<details><summary>Hint</summary><Prose>For the median of eight numbers, average the fourth and the fifth.</Prose></details>
<details><summary>Solution</summary><Prose>X: mean 582.5, median 125, middle half 120, capped 77.5, above the person in 5 of 8. Y: mean 159.5, median 123, middle half 122.5, capped 100, above in 8 of 8.</Prose><Prose>X: “Forty times better than a person at one task, far below at two.” Y: “At least as good as a person at every task, seldom much better.” For a home, where every task comes up, Y looks safer. If the one task is all you need, take X. In both cases ask how many runs stand behind the numbers.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. How long is that? — full route"}</H3>
<Prose>An agent is trained for 3,000 million agent steps. Each step covers 4 frames, the game shows 60 per second. How many years of play is that? It is collected by 256 actors with 260 steps per second each. How long does the run take? Which of the two numbers belongs in the sentence “it learns as fast as a person”?</Prose>
<details><summary>Hint</summary><Prose>The first question does not depend on the number of actors.</Prose></details>
<details><summary>Solution</summary><Prose>12,000 million frames are 200 million seconds, or 6.3 years. The actors deliver <M>{"256\\cdot260=66{,}560"}</M> steps per second, so the run takes about 45,100 seconds or 12.5 hours, if the learner keeps up.</Prose><Prose>A person has one pair of hands. For a comparison of learning, the 6.3 years of experience count. The 12.5 hours describe the size of the computer.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Choose the parts — full route"}</H3>
<Prose>Which parts would you use, and which would you leave out? (a) A warehouse game: points for every parcel, the whole floor in view. (b) A maze with one prize; the walls change every episode. (c) A quiz machine that pays small sums often and, by luck, very large ones rarely. More than one answer can be good. Give your reason.</Prose>
<details><summary>Hint</summary><Prose>For each case ask which failure would appear first.</Prose></details>
<details><summary>Solution</summary><Prose>One good answer for each; others can be defended.</Prose><Prose>(a) Rewards are frequent and nothing is hidden. Start with plain DQN with priorities and a few steps per return. Bonus, memory and family would add cost without a failure to repair.</Prose><Prose>(b) The prize is rare and each maze is new. A score that starts afresh in every episode is what helps, with a memory for where one has been. A lifetime score helps less, unless the pictures of all mazes look alike to it.</Prose><Prose>(c) Large returns come by luck, so compressed values would undervalue the rare jackpot. Scale returns by one fixed number, or learn the whole distribution and take its mean.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2003.13350">Badia and others (2020), Agent57: Outperforming the Atari Human Benchmark</a>. Start with section 2, which retells Never Give Up in two pages, then section 3 for the two networks and the bandit. Appendix H.4 holds all single scores.</li>
<li><a href="https://arxiv.org/abs/2108.13264">Agarwal and others (2021), Deep Reinforcement Learning at the Edge of the Statistical Precipice</a>. How rankings of published agents change with the summary and with the number of runs.</li>
<li><a href="https://arxiv.org/abs/1709.06009">Machado and others (2018), Revisiting the Arcade Learning Environment</a>. The reasons for sticky actions, and rules for testing on Atari.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/1803.00933">Horgan and others (2018), Distributed Prioritized Experience Replay</a> (Ape-X): actors, rates, first priorities, Table 1. We read the main text and part of the appendix.</li>
<li><a href="https://openreview.net/forum?id=r1lyTjAqYX">Kapturowski and others (2019), Recurrent Experience Replay in Distributed Reinforcement Learning</a> (R2D2). We read only the anonymous review version, not the final paper. From it come the lengths 80, 40 and 40, the comparison of starts and the count of 52 games. The weight 0.9 in the priority is taken from the Agent57 paper.</li>
<li><a href="https://arxiv.org/abs/1805.11593">Pohlen and others (2018), Observe and Look Further</a>: the compressing function and its conditions.</li>
<li><a href="https://arxiv.org/abs/2002.06038">Badia and others (2020), Never Give Up: Learning Directed Exploration Strategies</a>: both scores, the family of 32, the tests without the lifetime factor.</li>
<li><a href="https://arxiv.org/abs/2003.13350">Agent57</a>, version 1: two networks, bandit (appendix D), settings (appendix G), scores (Table 1 and appendix H.4).</li>
<li><a href="https://arxiv.org/abs/1606.02647">Munos and others (2016), Safe and Efficient Off-Policy Reinforcement Learning</a>: Retrace and its conditions.</li>
<li><a href="https://arxiv.org/abs/0805.3415">Garivier and Moulines (2008), On Upper-Confidence Bound Policies for Non-Stationary Bandit Problems</a>: a window for changing worlds, with guarantees. We read the abstract only.</li>
<li><a href="https://arxiv.org/abs/1908.04683">Toromanoff and others (2019), Is Deep Reinforcement Learning Really Superhuman on Atari?</a>: world records as the measure.</li>
<li><a href="https://arxiv.org/abs/2209.07550">Kapturowski and others (2022), Human-level Atari 200x faster</a> (MEME).</li>
<li><a href="https://arxiv.org/abs/1903.00374">Kaiser and others (2019), Model-Based Reinforcement Learning for Atari</a> (SimPLe; the 100,000-step test), <a href="https://arxiv.org/abs/2111.00210">Ye and others (2021), Mastering Atari Games with Limited Data</a> (EfficientZero), and <a href="https://arxiv.org/abs/2305.19452">Schwarzer and others (2023), Bigger, Better, Faster</a> (BBF). From the first two we read only the passages quoted.</li>
<li><a href="/learn-code/atari-scale/README.md">How to run the programs</a> and <a href="/learn-code/atari-scale/data-provenance.md">where the numbers come from</a>. The pages above were read on 24 and 25 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>Back to the two programs. Which one is better depends on the question: MuZero has the higher scores in most games, Agent57 has no game in which it fails. And what had to be added was one part for each failure: many different players, memory, values that fit every scale, a bonus that starts afresh each night, and a way to find out how much of it a game needs.</Prose>
<Prose>In brief: a store fed by many actors needs good first priorities. Pieces of play need a start for their memory; a stored one can be stale, a lead-in repairs it step by step, and slowly where memory is long. Compressed values fit all scales and make an agent careful where luck decides. New tonight sends it far, new in life sends it elsewhere. A family of policies covers what one balance cannot, and a bandit with a window chooses among them while they change. A table of 57 games is only as clear as the question behind its summary.</Prose>
<Prose>You have the essentials if you can, without the page: explain why a ladder of rates is safe but not best; say what a lead-in repairs and what it cannot; work out what a compressed coin is worth; give one night’s walk under each of the three bonuses; explain what a window does for a bandit whose best arm changes; and name the question behind mean, median and capped mean.</Prose>
<Prose>From here, <a href={pixels}>Representation Learning for RL (CURL, DrQ, Data Augmentation)</a> asks how to learn more from each picture. <a href={models}>Model-Based RL (Dreamer, MuZero, World Models)</a> and <a href={landmarks}>Landmark RL Systems (AlphaGo, AlphaZero & MuZero)</a> explain the other program of the opening. <a href={laws}>Distributional RL (C51, QR-DQN, IQN)</a> shows how to keep the whole spread of returns. <a href={rl('hierarchical-rl-options-goal-conditioned-ham')}>Hierarchical RL (Options, Goal-Conditioned, HAM)</a> attacks long chains of right moves with larger decisions.</Prose></section>
</div> };
