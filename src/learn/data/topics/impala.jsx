import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/impala-reading-flow/ImpalaShared.jsx';
import { BackwardFigure, BeachFigure, DeskFigure, LagFigure, LayoutFigure, MapFigure, PolesFigure, RatesFigure, TwoOldFigure, WaysFigure } from '../../components/lesson-labs/impala-reading-flow/ImpalaFigures.jsx';
import { LimitLab, LimitsLab, OldSlopeLab } from '../../components/lesson-labs/impala-reading-flow/ImpalaLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/impala/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module = 'reinforcement-learning', hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gradients = lesson('policy-gradient-methods-reinforce-a2c');
const offPolicy = lesson('on-policy-off-policy-importance-sampling');
const speed = lesson('simulation-environments', 'reinforcement-learning', '#9-steps-per-second');
const contracts = lesson('rl-environment-contracts-termination-evaluation');
const advantages = lesson('baselines-advantage-estimation-gae');
const ppo = lesson('ppo-proximal-policy-optimization');

const BUG = `# actors: play one piece with the weights they copied
piece = play(world, actor_weights)            # obs, action, reward, next_obs, terminated, truncated

# learner, some updates later
log_beta = log_chance(learner_weights, piece.obs, piece.action)
log_pi   = log_chance(learner_weights, piece.obs, piece.action)
rho      = exp(log_pi - log_beta)

extra = 0
for t in reversed(range(n)):
    next_value = V(piece.obs[t + 1])          # the piece stores n + 1 observations in a row
    delta = min(1, rho[t]) * (reward[t] + gamma * (1 - terminated[t]) * next_value - V(piece.obs[t]))
    extra = delta + gamma * (1 - terminated[t]) * min(1, rho[t]) * extra
    target[t] = V(piece.obs[t]) + extra
    weight[t] = min(1, rho[t]) * (target[t] - V(piece.obs[t]))   # for the policy step`;

export default { title: 'A3C, IMPALA & Scalable Distributed RL', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="imp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The policy gradient, the critic and A2C; importance ratios between two policies; how the speed of a simulator is counted.">Many workers can collect experience faster than one. You will find out which part of a training run holds it up, see what happens when nobody waits for anybody, and follow what that does to the data: they come from a policy that is already old. You will compute the V-trace target that IMPALA uses to repair this, learn what its two limits do, test it, and learn to read claims about speed.</LessonIntro>
<Prose opening="exploration">The labs compute their answers in your browser. All times in this lesson that are called simulated are made up. The programs need NumPy, and one of them PyTorch.</Prose>
<Prose opening="route">First pass: sections 1 to 6, 8, 9 and 12, and practice 1 to 4. In section 7 read up to the table. Sections 10 and 11 can be read on their own.</Prose>

<Prose>A small company has a few ice-cream vans and one planner. Each van copies the plan, drives by it for a while, and sends in a sheet with what it did and what it earned. Whenever enough sheets have come in, the planner improves the plan. With two vans the planner mostly waits. So the company buys fifty vans. Now the planner never waits, but the sheet on top of the pile was written under a plan that is several versions old. It says: “Driving on to the market does not pay.” That was true for the old plan, whose vans often left the market without selling. Is it still true for the new plan? And can the planner use this sheet at all?</Prose>
<DeskFigure />

<H2>{"1. More hands, older news"}</H2>
<Prose>This is the shape of large-scale reinforcement learning. The vans are <strong>actors</strong>: programs that play in copies of the world. The planner is the <strong>learner</strong>: the program that changes the weights. A sheet is a <strong>piece</strong> of experience, a short run of steps. Pieces wait for the learner in a <strong>queue</strong>. (In <a href={gradients}>Policy Gradient Methods</a> “the actor” was the policy itself. Here an actor is a worker that holds a copy of the policy.)</Prose>
<Prose>Two questions run through the lesson. How do we get more experience per second? And what is that experience worth when it arrives? The first question comes first, because more vans help only if vans are what is missing.</Prose>

<H2>{"2. Which part is slow?"}</H2>
<Prose>Three jobs share the work: the world takes its steps, the policy chooses the actions, and the learner computes updates. <a href={speed}>Simulation Environments</a> measured <em>throughput</em>, the number of steps per second over all copies of the world, for jobs that take turns. When jobs take turns their times add up. When they overlap, as in a kitchen where one person cuts and another cooks, only the slowest one sets the pace.</Prose>
<Prose><strong>No machine was timed for this lesson.</strong> We chose these milliseconds so that the sums are easy; a program then plays out who waits for whom. One step of the world takes 1 ms on average and varies a lot. One policy call takes 0.2 ms. A piece has 20 steps. The learner takes 8 pieces, 160 steps, and needs 8 ms for an update. So one actor supplies 1/1.2 steps per ms, and the learner can use 160/8 = 20. They meet at 24 actors.</Prose>
<Table caption="Simulated: steps per ms when the jobs overlap (the queue holds 16 pieces)" headings={['Change', '12 actors', '48 actors']} rows={[
  ['as it is', '10.0; learner busy 50%', '20.0; learner busy 100%'],
  ['the world twice as fast', '17.1', '20.0'],
  ['the learner twice as fast', '10.0', '39.8'],
]} />
<Prose>With 12 actors a faster learner changes nothing. With 48 a faster world changes nothing. This is the test to use on a real run: speed up one part, or replace it by a dummy that costs no time, and see whether the total moves. Two readings tell you the same without changing anything. If the learner is idle and the queue is short, collecting is slow. If the learner is always busy and the queue is full, the learner is slow. Within collecting, compare the world’s 1 ms with the policy’s 0.2 ms in the same way.</Prose>
<LimitLab />
<Prose>In many tasks collecting is the slow part. The method of <a href={gradients}>A2C</a> uses each step once and then throws it away, so it needs a great many steps, and physics or a game often runs on ordinary processors. But this is not a law. With a large network, or with a world that runs on the graphics card, choosing actions or learning can be the slow part. Measure first.</Prose>
<FlowCheck prompt="In the lab, set 32 actors, 1 ms and 8 ms. Then go to 128 actors. What changes, and what does not?"><Prose>The speed stays at 20 steps per simulated ms, because the learner was full already. The age of the pieces rises from about 6 updates to about 18. Section 5 says why.</Prose></FlowCheck>
<Prose>Suppose now that collecting is slow and we add actors. Should they wait for each other?</Prose>

<H2>{"3. Wait for everyone, or for nobody"}</H2>
<WaysFigure />
<Prose><strong>A2C</strong> works in rounds. All workers play a piece with the same weights, the learner makes one update from all pieces together, and then everybody starts again. The data always come from the current policy. The price is waiting, in two forms. The workers and the learner take turns. And in every round all wait for the slowest worker.</Prose>
<Prose>If four vans need 4, 5, 6 and 9 minutes, the round takes 9, and 12 of the 36 van-minutes are spent waiting. More workers make it worse, since a larger group more often contains a very slow one. If the times follow an exponential distribution with mean 1, the slowest of <M>{"N"}</M> takes <M>{"1+\\tfrac12+\\dots+\\tfrac1N"}</M> on average: 2.72 for 8 workers and 5.43 for 128.</Prose>
<Table caption="Simulated: 32 actors, steps per ms" headings={['Who waits', 'Speed']} rows={[
  ['nobody waits, the jobs overlap', '20.0 (the learner’s limit)'],
  ['rounds, every step takes equally long', '11.4'],
  ['rounds, steps vary, all wait after every piece of 20', '9.6'],
  ['rounds, steps vary, all wait after every step', '5.5'],
]} />
<Prose>In the rounds the learner takes all 32 pieces at once, so its update takes 32 ms instead of 8. From the first row to the second we lose by taking turns, and from there on by waiting for the slowest. Long pieces help, because a slow step and a quick step average out within a piece. Stooke and Abbeel used a cure of the same kind: every process runs several copies of the world, one after the other, so that a slow copy is hidden among quick ones. They also form two groups of workers. While one group plays, the graphics card chooses actions for the other.</Prose>
<Prose><strong>A3C</strong>, the asynchronous version, came first and waits for nobody. Each worker copies the shared weights, plays a few steps (5 in the paper’s Atari runs), computes its own gradient, and adds it to the shared weights without asking whether others have changed them meanwhile. It needed no graphics card: 16 processor cores on one machine. It also needed no replay memory, a store of past steps from which other methods learn again and again. The workers are in different places of the world at the same time, so their data are less alike than the steps of one worker.</Prose>
<Prose>Does the disorder itself help learning? OpenAI reported in 2017 that their synchronous A2C did better than their asynchronous versions, and that they had seen no evidence of a benefit from the noise that asynchrony brings. That is one group’s report about its own programs. It is a reason to see asynchrony as a way to save time, not as a way to learn better.</Prose>
<Prose>And it has a cost. Look at worker C in the middle drawing: while it plays its long piece, A and B have both changed the weights. What happens when C then writes its gradient?</Prose>
<Program file="workers.py" />
<Output file="workers.py" />

<H2>{"4. A step with an old slope"}</H2>
<Prose>The gradient of worker C belongs to weights that the others have left behind. It is a <strong>stale gradient</strong>: the right slope for the wrong place. To see what that can do, take the simplest hill there is, <M>{"\\tfrac12x^2"}</M>. Its slope at <M>{"x"}</M> is <M>{"x"}</M>, and we want to reach 0. With step size <M>{"\\alpha"}</M> and a slope that is one update old:</Prose>
<Equation label="Step with a slope that is one update old">{"x_{\\text{new}}=x-\\alpha\\,x_{\\text{before}}"}</Equation>
<Prose>Start at 1 with <M>{"\\alpha=1"}</M>. With a fresh slope one step lands exactly on 0. With the old slope the first step also lands on 0, but the next one still uses the slope at 1 and goes on to −1. The values are 1, 0, −1, −1, 0, 1, 1, 0 and so on for ever.</Prose>
<OldSlopeLab />
<Prose>The older the slope, the smaller the steps have to be. For a slope that is always <M>{"d"}</M> updates old, steps on this hill settle when</Prose>
<Equation label="Largest step size for an old slope">{"\\alpha<2\\cos\\!\\Big(\\frac{d\\,\\pi}{2d+1}\\Big)"}</Equation>
<Prose>That is 2 for a fresh slope, 1 for one update, 0.347 for four and 0.048 for 32. So an old slope can turn a good step size into a bad one. Read this as the mechanism, not as a limit for A3C. The formula is exact for this one hill and a fixed age. A3C has many weights, ages that change from step to step, and an optimiser (RMSProp) that rescales every step.</Prose>
<Prose>Can we keep the speed and still use fresh slopes?</Prose>

<H2>{"5. Actors that only play"}</H2>
<Prose><strong>IMPALA</strong> splits the work differently. Its actors compute no gradients at all. An actor copies the learner’s weights, plays a piece of <M>{"n"}</M> steps, sends it to the queue, copies the weights again, and goes on. The learner takes several pieces, computes one gradient <em>with its current weights</em>, and never waits for a particular actor. The learner can sit on a graphics card, where large batches are cheap, and the actors on many ordinary machines.</Prose>
<TwoOldFigure />
<Table caption="Two kinds of old" headings={['Question', 'A3C worker', 'IMPALA learner']} rows={[
  ['What is sent', 'a gradient', 'a piece of experience'],
  ['Where the gradient is computed', 'at the worker’s old copy', 'at the current weights'],
  ['What is old', 'the gradient', 'the policy that made the data'],
  ['Can a ratio of the two policies repair it?', 'not by itself; practice 3 asks why', 'partly; that is section 6'],
]} />
<Prose>So the IMPALA learner has a fresh gradient from old data, and the step-size limit of section 4 does not carry over to it. How old are the data? The <strong>policy lag</strong> of a piece is the learner’s version when the piece is used, minus the version that played it. It is counted in updates. When the learner is always busy there is a simple count. Between the moment an actor copies the weights and the moment its piece is used, the learner works through about as many pieces as are on their way. With 8 pieces per update in our example:</Prose>
<Equation label="Average policy lag with a busy learner">{"\\text{lag}\\approx\\frac{\\text{actors}+\\text{pieces waiting}}{\\text{pieces per update}}"}</Equation>
<Table caption="Simulated: more actors for the same learner (the queue holds 16 pieces)" headings={['Actors', 'Steps per ms', 'Learner busy', 'Average policy lag', 'By the formula']} rows={[
  ['8', '6.7', '33%', '1.3', '(learner not full)'], ['16', '13.3', '67%', '2.6', '(learner not full)'], ['32', '20.0', '100%', '6.0', '6.0'], ['64', '20.0', '100%', '10.0', '10.0'], ['128', '20.0', '100%', '18.0', '18.0'], ['256', '20.0', '100%', '34.0', '34.0'],
]} />
<Prose>Once the learner is full, and as long as the batch and the network stay the same, <strong>more actors add no speed. They only make the data older.</strong> A longer queue does the same.</Prose>
<FlowCheck prompt="A run has a full learner and a lag of 20 updates. Name two changes that lower the lag without making the run slower."><Prose>Fewer actors, as long as the learner stays busy, and a shorter queue. A learner that takes more pieces per update also lowers the count, but then each update is a bigger one, so the policy may change as much as before.</Prose></FlowCheck>
<Prose>Some lag always remains. Does it matter that a sheet was written under an older plan?</Prose>

<H2>{"6. What an old sheet says about the new plan"}</H2>
<Prose>Back to the vans, now with exact numbers. There are three stops. At each the van either sells or drives on. There is no end, and we use <M>{"\\gamma=0.9"}</M>: a reward <M>{"k"}</M> steps later counts <M>{"0.9^k"}</M>. A van that sells at the depot earns nothing and stays there.</Prose>
<MapFigure />
<Prose>The old plan, which wrote the sheets, is <M>{"\\beta"}</M>. The new plan, which the planner has now, is <M>{"\\pi"}</M>. They differ in one row only: at the market the old plan sells with chance 0.4 and the new one with chance 0.8. Both sell with chance 0.5 at the beach and 0.25 at the depot.</Prose>
<Table caption="Exact value of each stop" headings={['Plan', 'Beach', 'Market', 'Depot']} rows={[['old, β', '6.93', '8.05', '5.56'], ['new, π', '22.21', '26.93', '20.43']]} />
<Prose>Now ask at the beach: sell here, or drive to the market?</Prose>
<BeachFigure />
<Prose>The answer turns round, although the beach row of the plan never changed. Under the old plan a van that reached the market usually left without selling, so the drive was not worth its price. Under the new plan it is. A learner that takes the old sheets at face value learns the old answer.</Prose>
<Prose>The tool for this is the importance ratio from <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a>, the chance of the action under the new plan divided by its chance under the old one:</Prose>
<Equation label="Importance ratio">{"\\rho_t=\\frac{\\pi(A_t\\mid S_t)}{\\beta(A_t\\mid S_t)}"}</Equation>
<Prose>At the market it is 0.8/0.4 = 2 for selling and 0.2/0.6 = 1/3 for driving. Everywhere else it is 1. The actor must <strong>store the chance <M>{"\\beta(A_t\\mid S_t)"}</M> when it acts</strong> and send it along. The learner cannot work it out later, because its weights have moved on. If it uses its current policy for both, every ratio is 1, no correction happens, and nothing looks wrong.</Prose>
<Prose>Weighting only the first action does not help at the beach: the ratio there is 1. The mistake sits in what comes <em>after</em>. So the target itself has to be corrected, step by step. That is <strong>V-trace</strong>.</Prose>
<H3>{"The target"}</H3>
<Prose>Take the critic’s present value <M>{"V"}</M> and the TD error of each step, <M>{"\\delta_t=R_{t+1}+\\gamma V(S_{t+1})-V(S_t)"}</M>. Without any correction, the <M>{"n"}</M>-step return is <M>{"V(S_t)"}</M> plus the discounted sum of the TD errors that follow. V-trace puts a weight on each error, and a weight on how much of the later errors is passed back. Both weights are ratios, but neither may exceed a limit. The limits are called <M>{"\\rho_{\\max}"}</M> and <M>{"c_{\\max}"}</M>, and both are usually 1. Read from the last step to the first:</Prose>
<Equation label="V-trace target, read backwards">{"\\begin{aligned}G_t^{\\text{V-trace}}=V(S_t)&+\\min(\\rho_{\\max},\\rho_t)\\,\\delta_t\\\\&+\\gamma\\min(c_{\\max},\\rho_t)\\\\&\\;\\times\\big(G_{t+1}^{\\text{V-trace}}-V(S_{t+1})\\big)\\end{aligned}"}</Equation>
<Prose>At the end of the piece the last bracket is 0. (The paper writes <M>{"v_s"}</M> for this target and puts bars over <M>{"\\rho"}</M> and <M>{"c"}</M>. We keep <M>{"v"}</M> for true values.) If the piece contains the end of an episode, the usual rules of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a> hold: nothing is passed back across any end, a <em>terminated</em> step has no next value, and a <em>cut</em> one keeps the value of the last observation of its own episode.</Prose>
<Prose>Here is a van at the market. It sells, sells again, finds itself at the depot, and drives to the beach. Its rewards are 8, 8 and −1, and its ratios 2, 2 and 1. The critic knows nothing yet and says 10 everywhere.</Prose>
<BackwardFigure />
<Prose>With both limits at 1 the ratios of 2 count as 1. The targets are 21.68, 15.20 and 8.00. Without any limits the first would be 42.72: the two ratios of 2 multiply. Follow one path in both directions and the target is clear: large ratios are held down, small ones keep their effect. An action the new plan hardly takes, with a ratio near 0, stops the flow, and what came after it does not count.</Prose>
<H3>{"The two updates"}</H3>
<Prose>The critic moves <M>{"V(S_t)"}</M> towards <M>{"G_t^{\\text{V-trace}}"}</M>. The policy takes the usual step, the gradient of the log-chance times an advantage, with the capped ratio in front and the <em>next</em> target inside:</Prose>
<Equation label="Advantage for the policy step">{"\\begin{aligned}\\hat A_t=\\min(\\rho_{\\max},\\rho_t)\\big(&R_{t+1}+\\gamma\\,G_{t+1}^{\\text{V-trace}}\\\\&-V(S_t)\\big)\\end{aligned}"}</Equation>
<Prose>When the data come from the current policy, all ratios are 1, the target is the ordinary <M>{"n"}</M>-step return, and this is A2C. <a href={ppo}>PPO</a> has a ratio and a limit too, with a different job. Its <Id>clip</Id> takes away the reward for moving the <em>new</em> policy too far. The limits here act on data that are <em>already</em> old.</Prose>
<Program file="vtrace.py" />

<H2>{"7. Two limits, two jobs"}</H2>
<Prose>Why cut the ratios, and why with two limits? Without limits the target would be right on average, but products of ratios swing wildly, as the off-policy lesson shows. The two limits hold them down in two places, and they do different things. We can see it exactly: give V-trace perfect averages at all three stops, repeat the update until the values stop moving, and look at where they stop and how long it takes.</Prose>
<Table caption="V-trace on the vans, exact sweeps from V = 0; the last column is the spread of one sampled 20-step target" headings={['ρ_max', 'c_max', 'Values settle at (beach, market, depot)', 'Sweeps to within 0.01', 'Spread']} rows={[
  ['0.5', '0', '10.30, 12.21, 8.84', '149', '2.2'], ['0.5', '0.5', '10.30, 12.21, 8.84', '87', '2.3'],
  ['1', '0', '16.55, 19.93, 14.92', '92', '3.4'], ['1', '0.5', '16.55, 19.93, 14.92', '54', '3.5'], ['1', '1', '16.55, 19.93, 14.92', '26', '4.2'],
  ['2', '0', '22.21, 26.93, 20.43', '74', '5.4'], ['2', '1', '22.21, 26.93, 20.43', '16', '6.6'], ['2', '2', '22.21, 26.93, 20.43', '1', '21'],
]} />
<Prose><strong><M>{"\\rho_{\\max}"}</M> decides where the values settle.</strong> A limit at least as large as every ratio, here 2, always gives the values of the new plan. A smaller one usually does not. It does if the cut happens to shrink all actions of a stop by the same factor: in the lab below, try a new plan that always sells at the market. <strong><M>{"c_{\\max}"}</M> decides how fast they get there</strong>, and it does not appear in the answer. A larger <M>{"c_{\\max}"}</M> carries news further back in one sweep, and makes each sampled target noisier. This clean split holds for exact averages in a table. With a network and sampled data both limits can change what is learned.</Prose>
<Prose>What is it that <M>{"\\rho_{\\max}=1"}</M> measures? Not the old plan and not the new one, but a plan in between:</Prose>
<Equation label="The plan that the clipped target measures">{"\\pi_{\\text{clip}}(a\\mid s)\\propto\\min\\!\\big(\\rho_{\\max}\\beta(a\\mid s),\\,\\pi(a\\mid s)\\big)"}</Equation>
<Prose>At the market with <M>{"\\rho_{\\max}=1"}</M> this gives 0.4 for selling and 0.2 for driving, rescaled to 2/3 and 1/3. So the target goes part of the way from 0.4 to 0.8. Is that enough for the question at the beach?</Prose>
<LimitsLab />
<Prose>With the usual limits, sell minus drive comes out at −0.78. It has the right sign and is smaller than the true −2.04. Move <M>{"c_{\\max}"}</M> and watch that only the number of sweeps changes. Choose a new plan equal to the old one, 0.4, and <M>{"\\rho_{\\max}"}</M> no longer matters from 1 upwards.</Prose>
<Prose>Part of the way is not always enough. If the market row moves further, from 0.25 to 0.75 (with 0.2 at the depot), the true difference at the beach is −1.53, but V-trace with a limit of 1 finds +0.63: still the old answer. The cut lowers the error of old data. It does not remove it, and it does less the further the policies are apart. That is one more reason to keep the lag short.</Prose>
<Prose>Some conditions. The paper proves the convergence of the sampled version for a table of values, with every state visited again and again and step sizes that shrink in the usual way. The old plan must sometimes take the actions of the new one. And <M>{"c_{\\max}"}</M> must not be larger than <M>{"\\rho_{\\max}"}</M>. With limits of 1 and 2 the other way round, a single sweep on our vans can make the worst error almost 1.9 times larger, so the proof breaks down, although this example still settles. The lab holds <M>{"c_{\\max}"}</M> at <M>{"\\rho_{\\max}"}</M> for this reason. IMPALA’s released code has a third, separate limit for the ratio in the policy step. There <M>{"c_{\\max}"}</M> is fixed at 1, and the other two are 1 unless you change them. The idea of cutting ratios at 1 comes from an earlier method, Retrace.</Prose>
<Program file="van.py" />
<Output file="van.py" />

<H2>{"8. Does the correction pay?"}</H2>
<Prose>Correct targets are one thing and better learning is another. We ran two tests of our own. Both keep the lag fixed by holding on to old copies of the weights, in one process. Nothing in them is distributed. Three versions compete: <em>no correction</em>; <em>policy step only</em>, with <M>{"\\min(1,\\rho_t)"}</M> in front of the policy step and an uncorrected target; and <em>V-trace</em> with both limits at 1.</Prose>
<H3>{"The vans"}</H3>
<Prose>Four vans play pieces of 5 steps, and a table of values and preferences is updated 400 times, starting from even chances. The score of a run is the exact value of its current plan at the depot, averaged over all updates. The best plan is worth 36.57 there and the even starting plan 7.15. For each version and each lag the program chose the best of six step sizes on 100 other runs.</Prose>
<Table caption="Vans: mean score of 200 runs; differences with 95% intervals over runs" headings={['Policy lag', 'No correction', 'Policy step only', 'V-trace', 'V-trace minus none', 'Policy step only minus none']} rows={[
  ['0', '36.32', '—', '—', '—', '—'],
  ['4', '36.23', '36.20', '36.26', '+0.03 [−0.07, +0.10], not settled', '−0.03 [−0.09, +0.02], not settled'],
  ['16', '36.08', '36.01', '36.34', '+0.26 [+0.23, +0.29]', '−0.07 [−0.13, −0.02]'],
  ['64', '35.40', '35.19', '36.36', '+0.96 [+0.87, +1.06]', '−0.20 [−0.27, −0.13]'],
]} />
<Prose>With a lag of 16 or 64 V-trace is ahead of no correction, and at lag 64 by more. At lag 64 its score is even 0.04 above learning without any lag (95% interval 0.02 to 0.05). At lag 4 nothing is settled, and one V-trace run there scored only 29.05, while the lowest run without a correction had 35.74. Correcting only the policy step was a little <em>worse</em> than no correction at lags 16 and 64. Yet every single run, of every version, ends within 5% of the best plan. So nothing breaks here without a correction; at the longer lags it only takes longer. That fits the task: once the plan stops changing, the old plan and the new plan are the same, and all ratios are 1.</Prose>
<Prose>Three cautions. At every lag V-trace had a larger best step size than no correction, 3.2 against 1.6. That is not the whole gain: with 1.6 for all three at lag 64, the tuning runs gave 36.23 for V-trace, 35.46 for no correction and 35.22 for the policy step only. Second, with a lag of 64 the vans drive by the even starting plan for the first 64 updates, so a long lag also brings more even exploration at the start. Third, we first ran the policy step only with 1.6 at every lag, a choice from an earlier version of the program. The program shown here prefers 3.2 for it at lags 4 and 16, so we ran it again with that, on the same 200 fresh seeds. The table shows the new runs. With 1.6 the difference at lag 4 had looked settled.</Prose>
<Program file="van_learning.py" />
<Output file="van_learning.py" />
<H3>{"CartPole"}</H3>
<Prose>The second test is the CartPole program of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>: keep a pole upright for at most 500 steps, one point per step. Now a small network learns, with 8 poles, pieces of 10 steps, and 60,000 steps in 750 updates. The score of a run is the evaluation return averaged over 10 checks during training. The untrained networks reach about 10, and 500 is the most possible. For each version and each lag we chose the best of five step sizes on 20 runs, and then made 40 fresh runs.</Prose>
<LagFigure />
<Table caption="CartPole: 40 fresh runs each; middle = mean of the middle half of the runs; all intervals 95%" headings={['Policy lag, correction', 'Step size', 'Middle score', 'Runs at 400 or more in the last check, of 40']} rows={[
  ['0, none', '0.003', '306 [285, 325]', '31 [62%, 88%]'],
  ['32, none', '0.001', '314 [301, 330]', '18 [31%, 60%]'], ['32, policy step only', '0.001', '265 [252, 278]', '5 [5%, 26%]'], ['32, V-trace', '0.003', '231 [210, 257]', '9 [12%, 38%]'],
  ['128, none', '0.003', '312 [295, 327]', '19 [33%, 63%]'], ['128, policy step only', '0.003', '297 [281, 312]', '23 [42%, 71%]'], ['128, V-trace', '0.003', '248 [206, 280]', '12 [18%, 45%]'],
]} />
<Prose>Before these runs we had fixed one main question: V-trace against no correction at lag 32. The difference is −83, with a 95% interval from −109 to −55. <strong>In our small task, with this lag, V-trace learned less. We did not find out why.</strong> The two versions use different step sizes, each its own best: 0.003 for V-trace and 0.001 for no correction. At equal steps the tuning runs, shown below, give −65 at 0.001, and at 0.003 nothing settled. A smaller pilot of 16 runs had already pointed the same way (−90, from −127 to −29). It also tried a lag of 8, which we dropped to have more runs for the rest.</Prose>
<Table caption="CartPole: all other differences in the middle score, with 99% intervals" headings={['Difference', 'Lag 32', 'Lag 128']} rows={[
  ['policy step only minus none', '−49 [−75, −25]', '−14 [−44, +15], not settled'],
  ['V-trace minus none', 'the main question', '−63 [−123, −18]'],
  ['V-trace minus policy step only', '−34 [−67, +5], not settled', '−49 [−108, −4]'],
  ['none minus learning without lag', '+9 [−21, +42], not settled', '+6 [−27, +40], not settled'],
  ['policy step only minus learning without lag', '−41 [−71, −8]', '−8 [−42, +25], not settled'],
  ['V-trace minus learning without lag', '−74 [−111, −32]', '−58 [−117, −9]'],
]} />
<Prose>These intervals are wider because there are eleven of them: with 95% each, a chance finding among them would be more likely. They cover the luck of the runs, not our choice of settings or of the task.</Prose>
<Prose>Did the lag itself do harm? Averaged over training, no difference is settled (the row “none minus learning without lag”). At the end of training it did. Without a lag 31 of 40 runs had a last check of 400 or more. With no correction it was 18 at lag 32, which is 32 points of 100 fewer (12 to 52), and 19 at lag 128, which is 30 fewer (10 to 50). V-trace did not repair this here. At lag 32 it was another 22 points lower (2 to 42), and at lag 128 the difference of −18 is not settled (−38 to +2). These four are 95% intervals; the two tables show 99%.</Prose>
<Prose>A correction could also earn its place by making the choice of the step size less delicate. This is what the tuning runs show:</Prose>
<RatesFigure />
<Table caption="CartPole tuning runs: V-trace minus no correction at the same step size; means of 20 runs, 99% intervals" headings={['Step size', 'Lag 32', 'Lag 128']} rows={[
  ['0.0003', '−64 [−99, −27]', '−64 [−100, −30]'], ['0.001', '−65 [−102, −32]', '−40 [−71, −9]'],
  ['0.003', '−25 [−87, +40], not settled', '−49 [−105, +7], not settled'], ['0.01', '+2 [−77, +76], not settled', '−24 [−98, +50], not settled'], ['0.03', '−1 [−50, +47], not settled', '+47 [−23, +123], not settled'],
]} />
<Prose>At the two smallest step sizes V-trace is lower, at both lags. From 0.003 upwards nothing is settled with 20 runs. So these runs do not show that V-trace makes the choice of the step size easier, and they cannot rule it out for large steps.</Prose>
<Program file="lagged_learning.py" />
<Output file="lagged_learning.py" />
<Program file="report.py" />
<Output file="report.py" />
<H3>{"What IMPALA’s authors found"}</H3>
<Prose>IMPALA’s test used five DMLab tasks, a billion frames, lags of 0, 1, 10, 100 and 500, and larger networks. There V-trace held up better. Our test is different and does not contradict it. (DMLab is DeepMind Lab, a collection of three-dimensional worlds that the agent sees through its own eyes.)</Prose>
<Prose>The paper also compares final scores on the same five tasks. In its first setting the data come straight from the actors, and the authors call the lag negligible. In the second, half of each batch is older experience from a replay memory, so the policies are further apart. The numbers average the best 3 of the settings they tried, so they are not a typical run.</Prose>
<Table caption="Final return on five DMLab tasks, from IMPALA, table 2" headings={['Correction', 'Without replay', 'With replay']} rows={[
  ['none', '40.3, 29.1, 5.0, 94.9, 16.1', '35.0, 21.1, 2.8, 85.0, 11.2'],
  ['policy step only', '51.8, 35.9, 25.4, 215.8, 43.7', '54.7, 34.4, 26.4, 204.8, 41.6'],
  ['V-trace', '46.8, 32.9, 31.3, 229.2, 43.8', '47.1, 35.8, 34.5, 250.8, 46.9'],
]} />
<Prose>Without replay, V-trace is ahead of the policy step only on three tasks and behind on two. With replay it is ahead on four of five. No correction at all is last of these three on every task. So the case for V-trace is strongest where the data are oldest, on these tasks and with these networks.</Prose>
<FlowCheck prompt="The lag in your run is one or two updates and the step size is small. How much do you expect V-trace to change?"><Prose>Little. The ratios stay close to 1, and with ratios of exactly 1 the target is the plain <M>{"n"}</M>-step return. It costs almost nothing to leave it in, and the average distance of the ratios from 1 is a good number to print: it says how old the data really are for the policy.</Prose></FlowCheck>

<H2>{"9. Faster is not the same as learning more"}</H2>
<Prose>The time to reach a goal has two factors:</Prose>
<Equation label="Time to a goal">{"\\text{time}=\\frac{\\text{steps of the world needed}}{\\text{steps per second}}"}</Equation>
<Prose>Adding workers improves the lower number. It can make the upper one worse, through older data, or through larger batches and therefore fewer updates for the same steps. We tried the second case on our CartPole, without any lag: 8, 64 or 512 poles at once, pieces of 10, and 204,800 steps in all. The goal is the first check with an average evaluation return of at least 400. Checks come every 10,240 steps, so times are known only to that step.</Prose>
<PolesFigure />
<Table caption="More poles at once: 20 fresh runs each, middle of the runs with 95% intervals; speed and time are simulated" headings={['Poles', 'Step size', 'Updates', 'Steps per simulated ms', 'Steps to the goal', 'Simulated seconds', 'Never got there']} rows={[
  ['8', '0.003', '2,560', '5.1', '37,888 [27,648, 47,104]', '7.4 [5.4, 9.2]', '0 of 20 [0%, 16%]'],
  ['64', '0.01', '320', '23.9', '50,176 [39,936, 72,704]', '2.1 [1.7, 3.0]', '2 of 20 [3%, 30%]'],
  ['512', '0.01', '40', '44.0', '101,376 [81,920, 139,264]', '2.3 [1.9, 3.2]', '4 of 20 [8%, 42%]'],
]} />
<Prose>The clock is made up again: 12 ms to collect a piece with any number of poles, and 2 ms plus 0.02 ms per step to learn. Runs that never got there count with the full budget. That does not move the middle values, because the middle leaves out the five slowest runs of each size and at most four missed. For each size we chose the best of five step sizes on 10 other runs.</Prose>
<Prose>With 512 poles instead of 8 the world runs 8.6 times as fast on this clock. The goal comes only about 3.2 times sooner, between 2.1 and 4.3. The rest is spent on about 63,000 additional steps (42,000 to 102,000). Going on from 64 to 512 poles raises the speed by another factor of 1.8, but whether the goal comes sooner at all is not settled (+0.2 seconds, from −0.8 to +1.1). And in the same number of steps the larger sizes learn less: the mean score of the 20 runs, averaged over the whole budget, is 435 [424, 444] with 8 poles, 303 [259, 345] with 64 and 206 [184, 228] with 512. (A pilot with 12 runs had given a factor of 1.7 instead of 3.2, so do not lean on the exact number.)</Prose>
<Prose>Other studies drew the line elsewhere. Stooke and Abbeel used much larger batches than usual on Atari games without needing more steps. The authors of SEED RL and of the Podracer systems warn that their fastest settings need more steps for the same score. How far you can go depends on the task and on how carefully the settings are chosen again for the larger batch. So report both: steps to a fixed score, and time to that score.</Prose>

<H2>{"10. Where should the policy run?"}</H2>
<Prose>In section 2 the policy call was a small part. With a large network it is not, and then it matters which machine makes it.</Prose>
<LayoutFigure />
<Prose><strong>With the actors.</strong> This is IMPALA. Actors need no answer from outside while they play, so slow connections do little harm. But every actor runs the network on a processor, which suits large networks badly, and the weights travel to all of them again and again.</Prose>
<Prose><strong>With the learner.</strong> SEED RL leaves only the world on the actors’ machines. They send each observation to the learner’s device, which chooses actions for many of them in one batch and sends these back. Weights no longer travel. Now every single step waits for an answer over the network, so the connection has to be quick, and each machine runs many copies of the world to hide the wait. The policy may also change in the middle of a piece, which is one more reason to store the chance of each action when it is taken. OpenAI Five also chose its actions in central batches on graphics cards.</Prose>
<Prose><strong>Everything on one device.</strong> If the world itself is written for the graphics card or TPU (Google’s chip for large matrix calculations), world, policy and learner can be compiled into one program. The Podracer paper calls this design Anakin. Nothing crosses a border, nobody waits for a message, and the data come from the current policy, so there is no lag to correct. The condition is hard: the whole world must run on the device. <a href={speed}>Simulation Environments</a> shows what that asks of a simulator.</Prose>
<Table caption="What each layout removes, and what it asks for" headings={['Policy runs', 'Removes', 'Asks for', 'Policy lag']} rows={[
  ['with the actors', 'waiting for answers', 'processors that can run the network; sending weights', 'yes'],
  ['with the learner', 'sending weights; the network on processors', 'a quick connection; many worlds per machine', 'yes, and it can change within a piece'],
  ['all on one device', 'all sending', 'a world that runs on the device', 'none, if collecting and learning take turns'],
]} />

<H2>{"11. Reading the famous results"}</H2>
<Prose>Large numbers made these systems famous. For each one ask four questions. On what hardware? How many steps, and how much time? What was it compared with, and did that get the same care? And what else changed besides the idea in the title? A <em>frame</em> below is one picture of the game. In the Atari and DMLab results the agent chooses once every 4 frames, so 200 million frames are 50 million of our steps.</Prose>
<Table caption="Five published results" headings={['System', 'Hardware and budget', 'What it shows', 'What it does not show']} rows={[
  ['A3C (2016)', 'one machine, 16 processor cores, no graphics card; 1 to 4 days per Atari game', 'good Atari play without replay or a graphics card; 16 workers reached a set score 12.5 times sooner than 1, averaged over seven games', 'that asynchrony itself improves learning'],
  ['IMPALA (2018)', '150 actors, 1 learner for DMLab-30; at most 250,000 frames per second, with 500 processors and one graphics card', 'one agent for 30 tasks: average capped score 46.5% against 23.8% for A3C, and A3C’s level after about 10 hours, which A3C came near after 7.5 days', 'the effect of V-trace alone: the design, the batching and the hardware differ as well'],
  ['SEED RL (2019)', 'up to 64 TPU cores with 4,160 processors: 2.4 million frames per second', 'central choice of actions can be cheaper: about $25 against $90 for a billion frames, at the prices of September 2019', 'equal learning per frame: the authors say their largest setting pays heavily in steps'],
  ['OpenAI Five (2019)', '10 months; its later rerun used 1,024 graphics cards and 51,200 processors for 2 months', 'PPO, much enlarged, beat the world champions at Dota 2; a batch 8 times larger gave about 2.5 times the speed of learning', 'the full game: 17 of 117 heroes, some parts scripted, numbers from the game instead of pictures'],
  ['Podracer (2021)', '200 million Atari frames in about 1 hour on 8 TPU cores; 43 million frames per second on 2,048', 'the designs of section 10 at both ends of the scale', 'that a bigger batch keeps the learning per frame; the paper warns against it'],
]} />
<Prose>OpenAI Five is also the clearest report on lag. In their early design a whole game was played with one set of weights, so the data were hours old, and the authors found such data useless or even harmful. They changed the system to send short pieces, and aimed for data at most one version old. In a test with extra delay, about 8 versions already slowed training clearly. They used PPO without V-trace.</Prose>
<Prose>So these results show that very large runs can work, and what they cost. They do not show that a small run gets better by copying the design. DD-PPO, a system for robots that find their way in scanned houses, is a useful counterexample to “large means asynchronous”: its authors report 2.5 billion steps with workers that stay in step, and a speed-up of 107 on 128 graphics cards.</Prose>

<H2>{"12. What is still used, and the answer for the planner"}</H2>
<Table caption="Ideas and where we found them in use (pages read on 24 December 2026)" headings={['Idea', 'Today']} rows={[
  ['Rounds with a very large batch, worlds on the graphics card, PPO', 'Isaac Lab’s page names PPO for most of the learning libraries it lists; MuJoCo Playground’s example runs 4,096 worlds at once'],
  ['Actors and a learner with V-trace', 'RLlib documents IMPALA, and APPO, an asynchronous PPO; both use V-trace'],
  ['Counting the lag and refusing old data', 'NVIDIA’s NeMo RL guide for asynchronous training of language models stores the version that made each text, drops texts above a maximum age, and asks for an importance correction'],
  ['A3C as a program', 'not in RLlib’s list; its idea of many workers in different places lives on in all of the above'],
  ['SEED RL’s and TorchBeast’s code', 'both repositories were archived in 2023'],
]} />
<Prose>A plan for a new project follows from the sections above:</Prose>
<ol><li>Measure the three parts. Speed up the slowest one first.</li>
<li>Start with rounds. They have no lag and are the easiest to repair. Use several worlds per process and pieces that are not too short.</li>
<li>If the world can run on the device, put everything there.</li>
<li>Let the jobs overlap only when waiting is a large share of the time. Then store the chance of each action, print the lag and the ratios, use just enough actors to keep the learner busy, and try correcting the targets. Test that on your own task against no correction: it helped our vans at long lags and made learning worse on our CartPole.</li>
<li>Judge every change by the time to a fixed score, over several seeds. Look at steps per second only to understand that time.</li></ol>
<Prose>And the planner with the old sheet? No, “the market does not pay” is no longer true: under the new plan the drive is worth it. The planner can still use the sheet, if each van also wrote down how likely its choices were. Then sales that the new plan would make more often count more, up to a limit, choices it would rarely make count less, and the sheet gives the right advice, if weakly. If the sheet is too old, even that fails. So the planner should also ask why there are so many sheets on the desk. Fifty vans were more than the planner could use.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Where to spend the money — core"}</H3>
<Prose>In a simulated warehouse 16 actors each need 5 ms for a piece of 10 steps. The learner takes 4 pieces at a time and needs 2 ms. The jobs overlap. (a) Which part limits, and what is the speed? (b) You can buy a learner that is twice as fast, or 16 more actors. Which one helps, and by what factor? (c) On average 8 pieces wait in the queue. How old are the data, before you buy anything?</Prose>
<details><summary>Hint</summary><Prose>Compute what the actors can supply and what the learner can use, both in steps per ms.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The actors can supply 16 · 10/5 = 32 steps per ms, the learner can use 40/2 = 20. The learner limits, and the speed is 20. (b) The faster learner could use 40, but only 32 arrive: a factor of 1.6, not 2. More actors change nothing except the lag. (c) (16 + 8)/4 = 6 updates.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. The slow one — core"}</H3>
<Prose>Four workers need 3, 3, 4 and 10 seconds for their pieces, in every round. (a) Which share of the workers’ time is spent waiting? (b) Someone proposes to end each round when three pieces are in, and to throw the fourth away. How many pieces per second do you get before and after? (c) What could go wrong if the fourth worker is slow because its games are long and difficult?</Prose>
<details><summary>Hint</summary><Prose>A round lasts as long as the last piece that you wait for.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A round takes 10 seconds, 40 worker-seconds. The waiting is 7 + 7 + 6 = 20, one half. (b) Before, 4 pieces in 10 seconds: 0.4 per second. After, 3 in 4 seconds: 0.75. (c) The learner never sees the long, difficult games. The data are quicker and no longer represent the task. It would be better to let the slow piece arrive in a later round, or to give every worker several shorter games.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Two updates old — core"}</H3>
<Prose>Go downhill on <M>{"\\tfrac12x^2"}</M> with a slope that is two updates old, so <M>{"x_{\\text{new}}=x-\\alpha\\,x_{\\text{two before}}"}</M>. Start with three values of 1 and <M>{"\\alpha=1"}</M>. (a) Compute the next eight values. (b) What does the formula of section 4 say about <M>{"\\alpha=1"}</M> and <M>{"\\alpha=0.5"}</M>? (c) A colleague wants to repair the stale gradients of A3C by multiplying them with <M>{"\\rho_t"}</M>, computed with the current weights and the worker’s copy. What does that repair, and what does it leave?</Prose>
<details><summary>Hint</summary><Prose>For (c), use the table “Two kinds of old”.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 0, −1, −2, −2, −1, 1, 3, 4. It grows. (b) The limit is <M>{"2\\cos(2\\pi/5)=0.618"}</M>. So 1 does not settle and 0.5 does. (c) The ratio changes how much each sampled action counts, as if the current policy had chosen it. But the slope of the log-chance and the critic’s values were still computed at the old weights. To repair that too, the gradient has to be computed again at the current weights. Then you send the data and not the gradient, and you have built IMPALA.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A target by hand — core"}</H3>
<Prose>A piece has two steps with rewards 2 and 4 and ratios 0.5 and 3. The critic says 4 for every state, <M>{"\\gamma=0.5"}</M>, and both limits are 1. (a) Compute both targets. (b) And without limits? (c) Now let the second step be terminated. What changes?</Prose>
<details><summary>Hint</summary><Prose>Write down the two TD errors first, then start at the last step.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The TD errors are 2 + 2 − 4 = 0 and 4 + 2 − 4 = 2. Last step: 4 + 1 · 2 = 6. First step: 4 + 0.5 · 0 + 0.5 · 0.5 · (6 − 4) = 4.5. (b) Last: 4 + 3 · 2 = 10. First: 4 + 0.5 · 0.5 · 6 = 5.5. (c) The second TD error has no next value: 4 − 4 = 0. Both targets are 4. The first step still has its next value, since the episode went on after it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Which plan is measured? — deeper"}</H3>
<Prose>One decision, then the task ends. The old policy chooses A with chance 0.2 and B with 0.8, the new one A with 0.6 and B with 0.4. A pays 6 and B pays 0. (a) For <M>{"\\rho_{\\max}"}</M> = 1, 2 and 3, which policy does V-trace measure and what value does it settle at? (b) Compare with the values of the old and the new policy. (c) What does <M>{"c_{\\max}"}</M> change?</Prose>
<details><summary>Hint</summary><Prose>Take the smaller of <M>{"\\rho_{\\max}\\beta"}</M> and <M>{"\\pi"}</M> for each action, then rescale so that the two add up to 1.</Prose></details>
<details><summary>Solution</summary><Prose>(a) For 1: 0.2 and 0.4, so 1/3 and 2/3, value 2. For 2: 0.4 and 0.4, so 1/2 and 1/2, value 3. For 3: 0.6 and 0.4, the new policy itself, value 3.6. (b) The old policy is worth 1.2 and the new one 3.6. The largest ratio is 3, and only a limit of at least 3 gives the right value. (c) Nothing. There is no later step from which anything could be passed back.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Three more faults — deeper, code"}</H3>
<Prose>This learner runs without an error. Its episodes can be terminated, or cut by a time limit, and the world restarts at once. One fault you know from section 6: the learner computes <Id>log_beta</Id> itself, so every ratio is 1. Suppose that this one is repaired and the stored chances are used. Find three more faults, and say for each on which steps it does damage and how to repair it.</Prose>
<CodeBlock filename="broken_learner.py" language="python">{BUG}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of each quantity to which episode it belongs. Then work out the last line for one step with a ratio of 1/3.</Prose></details>
<details><summary>Solution</summary><Prose>First, after an end <Id>piece.obs[t + 1]</Id> is the first observation of the <em>next</em> episode. For a cut step the target then uses the value of a wrong state. (For a terminated one it is multiplied by 0.) The actor has to store the observation that the step itself returned, before the restart. Second, the sum <Id>extra</Id> is stopped only at terminated steps, so after a cut it carries errors of the next episode back into the old one. Multiply by 0 at truncated steps as well. Third, the last line cuts twice. <Id>target[t] - V(piece.obs[t])</Id> already contains the capped ratio, so at a ratio of 1/3 the whole advantage counts 1/9 instead of 1/3. The bracket has to be the reward plus the discounted <em>next</em> target minus V, as in section 6. This fault does damage only where a ratio is below 1. With fresh data both lines give the same number, so a test without lag does not find it. <a href={files + 'test_impala.py'}><Id>test_impala.py</Id></a> has checks for the ends and for the next target.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Forty times faster — deeper"}</H3>
<Prose>A company writes: “Our system runs 40 times more steps per second than yours, so it trains 40 times faster.” Their table says that it uses 16 graphics cards where you use 1, and that it needs 6 times as many steps to reach your score. (a) How much sooner does it get there? (b) How many card-hours does it use compared with yours? (c) What else would you ask?</Prose>
<details><summary>Hint</summary><Prose>Time is steps divided by speed. Card-hours are cards times time.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 40/6 = 6.7 times sooner. (b) 16/6.7 = 2.4 times as many card-hours. If you are in a hurry it may be worth it; if you pay per hour it is not. (c) Which clock was used, and does it include starting up and evaluating? Was your system tuned with the same care? How many seeds, and how large is the spread? Is a “step” the same thing in both, or are frames counted on one side? Is the final score the same, or only the one at your goal?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Choose a layout — deeper"}</H3>
<Prose>Choose a layout for each and name the first number you would measure. (a) A warehouse simulator that runs only on processors, 20 ms per step, and a very large network that reads pictures. (b) A small grid world that you can write in JAX, a Python library whose array programs can be compiled for a graphics card. (c) A commercial game that runs as a separate program, with a tiny network, on one computer.</Prose>
<details><summary>Hint</summary><Prose>For each case ask what has to travel, and how long the policy takes beside the world.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The policy with the learner, many simulators per machine. A few ms for sending an observation and an action are small beside 20 ms, and the network needs the graphics card. Measure the time from sending an observation to receiving its action. (b) Everything on one device. Measure steps per second against the number of copies, with the learner included. (c) Rounds on one machine, several copies of the game per process. The network is so small that a processor can run it beside the game. Measure how long the workers wait for the slowest; only if that is a large share, let actors and learner overlap. Other choices can be right if your measurements support them.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://github.com/google-deepmind/scalable_agent/blob/master/vtrace.py">IMPALA’s released V-trace function</a>. Short and well commented. Compare it with ours: it has the third limit, and it takes the discounts as an input.</li>
<li><a href="https://arxiv.org/abs/1912.06680">Berner and others (2019), Dota 2 with Large Scale Deep Reinforcement Learning</a>. The parts on batch size, staleness and reuse of samples are rare measurements from a very large run.</li>
<li><a href="https://arxiv.org/abs/2104.06272">Hessel and others (2021), Podracer architectures for scalable Reinforcement Learning</a>. The two TPU designs, with little assumed.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1802.01561">Espeholt and others (2018), IMPALA</a>: V-trace with its conditions (section 4 and appendix), tables 1 to 3, and the test with controlled lags (appendix E.1).</li>
<li><a href="https://arxiv.org/abs/1602.01783">Mnih and others (2016), Asynchronous Methods for Deep Reinforcement Learning</a>: A3C, its hardware and its speed-up with more workers.</li>
<li><a href="https://openai.com/index/openai-baselines-acktr-a2c/">OpenAI (2017), OpenAI Baselines: ACKTR & A2C</a>: their report on synchronous and asynchronous versions.</li>
<li><a href="https://arxiv.org/abs/1803.02811">Stooke and Abbeel (2018), Accelerated Methods for Deep Reinforcement Learning</a>: waiting for the slowest process, several worlds per process, alternating groups, larger batches.</li>
<li><a href="https://arxiv.org/abs/1910.06591">Espeholt and others (2019), SEED RL</a>: central choice of actions, speeds and costs.</li>
<li><a href="https://arxiv.org/abs/1912.06680">Berner and others (2019)</a> and <a href="https://arxiv.org/abs/2104.06272">Hessel and others (2021)</a>, as above: the figures of section 11.</li>
<li><a href="https://arxiv.org/abs/1606.02647">Munos and others (2016), Safe and Efficient Off-Policy Reinforcement Learning</a>, and <a href="https://arxiv.org/abs/1911.00357">Wijmans and others (2019), DD-PPO</a>: abstracts only.</li>
<li>Current software, read on 24 December 2026: <a href="https://docs.ray.io/en/latest/rllib/algorithms.html">RLlib, algorithms</a>; <a href="https://docs.nvidia.com/nemo/rl/guides/async-grpo">NeMo RL, asynchronous GRPO</a>; <a href="https://isaac-sim.github.io/IsaacLab/main/source/concepts/reinforcement_learning">Isaac Lab, reinforcement learning</a>; <a href="https://playground.mujoco.org/">MuJoCo Playground</a>; <a href="https://github.com/google-research/seed_rl">SEED RL</a> (archived 16 January 2023); <a href="https://github.com/facebookresearch/torchbeast">TorchBeast</a> (archived 31 October 2023).</li>
<li>Gymnasium, <a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/">Cart Pole</a>: the equations and limits of our CartPole.</li>
<li><a href="/learn-code/impala/data-provenance.md">About the numbers</a> and <a href="/learn-code/impala/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: when jobs overlap, the slowest one sets the pace, so measure before you add workers. Rounds keep the data fresh and pay with waiting. A3C sends gradients that may be old. IMPALA sends experience, so the gradient is fresh and the data are old. V-trace corrects the target with ratios under two limits: the first decides which policy is measured, the second how fast the news travels, exactly so for tables. In our small tests V-trace helped the vans at lags of 16 and 64, and on CartPole its scores were lower than without a correction at lags of 32 and 128. More steps per second can cost steps, so judge by the time to a fixed score.</Prose>
<Prose>You have the essentials if you can, without the page: say from a busy share and a queue which part limits; explain why more actors can make data older and nothing else; tell a stale gradient from old data; compute a two-step V-trace target with both limits; say which plan it measures; and take a claim about speed apart into steps, seconds and hardware.</Prose>
<Prose>Related lessons: <a href={ppo}>PPO</a> uses each batch several times and limits how far the policy moves. <a href={advantages}>Baselines, Advantage Estimation & GAE</a> has the backward sum without ratios. <a href={speed}>Simulation Environments</a> shows how a world gets fast. <a href={lesson('r2d2-agent57-atari-scale-rl')}>R2D2, Agent57 & Atari-Scale RL</a> keeps the actors and the learner and puts a replay memory between them, beginning with Ape-X. <a href={lesson('grpo-rloo-kto-advanced-preference-methods', 'large-language-models')}>GRPO, RLOO & KTO</a> has the loss that the asynchronous language-model training of section 12 uses.</Prose></section>
</div> };
