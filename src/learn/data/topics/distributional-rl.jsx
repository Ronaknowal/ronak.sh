import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/distributional-rl-reading-flow/DrlShared.jsx';
import { BackupsFigure, HeadsFigure, KilnFigure, LawFigure, MeansFigure, MixFigure, NearTieFigure, OutlinesFigure, PlansFigure, ProjectionFigure, PullFigure, SeedsFigure, ShiftFigure } from '../../components/lesson-labs/distributional-rl-reading-flow/DrlFigures.jsx';
import { FitLab, LevelLab, PlanLab } from '../../components/lesson-labs/distributional-rl-reading-flow/DrlLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/distributional-rl/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module = 'reinforcement-learning', hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const maths = (id, hash = '') => lesson(id, 'math-foundations', hash);
const planning = lesson('value-iteration-policy-iteration');
const control = lesson('q-learning-sarsa');
const dqn = lesson('dqn-rainbow-extensions');
const decisions = maths('decision-theory-risk-cost-sensitive-decisions');
const transport = maths('optimal-transport-wasserstein-distance-sinkhorn');
const entropy = maths('entropy-cross-entropy-kl-divergence');

const LOSS = `def quantile_huber(x, tau, targets):
    """All pairs of predicted atoms x_i and target atoms y_j: sum over i, average over j."""
    u = targets[..., None, :] - x[..., :, None]
    huber = torch.where(u.abs() <= WIDTH, 0.5 * u ** 2 / WIDTH, u.abs() - 0.5 * WIDTH)
    return ((tau[..., None] - (u.detach() < 0).float()).abs() * huber).mean(-1).sum(-1)`;

const LIBRARY = `import gymnasium as gym
from sb3_contrib import QRDQN

env = gym.make("CartPole-v1")
model = QRDQN("MlpPolicy", env, policy_kwargs=dict(n_quantiles=50), verbose=1)
model.learn(total_timesteps=10_000)
action, _ = model.predict(env.reset()[0], deterministic=True)   # greedy in the mean`;

const PARCEL = `import numpy as np

LEVELS, CHANCE = np.array([0.1, 0.5, 0.9]), np.array([0.3, 0.4, 0.3])   # slices 0-0.3-0.7-1
rng = np.random.default_rng(0)
start, road, rail = (np.full(3, 5.0) for _ in range(3))

def step(x, targets, chances, alpha):
    below = (targets[None, :] < x[:, None]) @ chances       # weighted share of targets below
    return x + alpha * (LEVELS - below)

for t in range(1, 100_001):
    alpha = 2 / t ** 0.7
    if rng.random() < 0.7:
        after, pay = road, rng.choice([2.0, 4.0, 9.0], p=[0.3, 0.4, 0.3])
        start = step(start, after, CHANCE, alpha)
        road = step(road, np.array([pay]), np.ones(1), alpha)
    else:
        start = step(start, rail, CHANCE, alpha)
        rail = step(rail, np.array([5.0]), np.ones(1), alpha)

for name, x in (("start", start), ("road", road), ("rail", rail)):
    print(f"{name:5s} atoms {np.round(x, 2)}   mean read from them {x @ CHANCE:.2f}")
print("exact quantiles at the start [2 5 9], exact mean 4.93")`;
const PARCEL_OUT = `start atoms [2. 5. 9.]   mean read from them 5.30
road  atoms [2. 4. 9.]   mean read from them 4.90
rail  atoms [5. 5. 5.]   mean read from them 5.00
exact quantiles at the start [2 5 9], exact mean 4.93`;

export default { title: 'Distributional RL (C51, QR-DQN, IQN)', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="drl-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Action values, the Bellman equations and why a backup brings two guesses closer together; Q-learning; DQN with its replay and target network; expectation, variance and the CDF of a random variable; cross-entropy.">An action value is an average over everything that may happen. Here you learn the whole distribution instead of its average: how it obeys its own Bellman equation, how a program can store it in 51 weights or 51 places, what a cautious agent can do with it, and what is known about why it helps agents that still choose by the average.</LessonIntro>
<Prose opening="exploration">The three labs compute exact answers in your browser. The programs need only NumPy, except the one with neural networks in section 7, which needs PyTorch and runs on an ordinary processor.</Prose>
<Prose opening="route">First pass: sections 1, 2, 4 to 10 and practice 1 to 6, without the parts marked “deeper”. Section 3 after its first example, and practice 7, can wait.</Prose>

<Prose>A potter has a fired pot and two glazes. The plain glaze sells for 3, always. The bold glaze sells for 10 half the time and for nothing the other half. “Worth 5 on average” is true of the bold glaze, and it describes no sale that will ever happen. A learner that stores only the 5 has forgotten something. What exactly? And does it matter, if the learner always picks the larger average anyway?</Prose>

<H2>{"1. The average that never happens"}</H2>
<Prose>Let us follow the potter from the start. A pot begins <em>raw</em>. Firing it costs 1 in fuel, a reward of −1. With chance 0.6 it comes out <em>fired</em>. With chance 0.4 it cracks, and the potter starts again with a raw one. A fired pot is glazed and sold, and the sale ends the episode. The discount is <M>{"\\gamma=0.9"}</M>: a reward counts 0.9 times as much for every step it lies further in the future. We invented this world because everything in it can be computed exactly.</Prose>
<KilnFigure />
<Prose>Suppose the potter always glazes bold. The return <M>{"G"}</M> from raw is the discounted sum of what follows. If the first firing works and the pot sells, it is <M>{"-1+0.9\\cdot10=8"}</M>. If it works and nobody buys, it is −1. After one crack the two results are <M>{"-1-0.9+0.81\\cdot10=6.2"}</M> and −1.9. Every episode is a number of cracks and a sale, so we can list all returns with their chances.</Prose>
<LawFigure />
<Prose>The upper part shows each possible return as a stick, as tall as its chance. Such a value with its chance is called an <strong>atom</strong>. The lower part shows the same thing as a <strong>CDF</strong>: its height at <M>{"x"}</M> is the chance that the return is at most <M>{"x"}</M>. For separate atoms it is a staircase that jumps at each atom by the atom’s chance. It is flat between −1 and about 2, because almost no return falls there.</Prose>
<Prose>The mean is 2.656. It stands in the gap. Half of all episodes lose money, most of the others earn between 4 and 8, and hardly any come near 2.66. The standard deviation, 4.42, says that the results are spread out, but not that they come in two groups.</Prose>
<Prose>Write <M>{"Z_\\pi(s,a)"}</M> for the return as a <strong>random variable</strong>, when action <M>{"a"}</M> is taken in state <M>{"s"}</M> and policy <M>{"\\pi"}</M> is followed afterwards. (In Partial Observability the letter Z was the chance of an observation. Here it is a return.) Its distribution is the <strong>return distribution</strong>; we also say its <em>law</em>. The action value is only its mean:</Prose>
<Equation label="The action value is the mean of the return">{"q_\\pi(s,a)=\\mathbb E\\big[Z_\\pi(s,a)\\big]"}</Equation>
<Prose>This spread is a fact about the world. It stays the same after a million episodes. Do not confuse it with two other kinds of not knowing: doubt about an estimate, which shrinks with more data and is what clever exploration uses, and doubt about which state you are in, which more sensors can remove. A wide return distribution does not say “I have not tried this often enough”.</Prose>
<Program file="kiln.py" />
<Output file="kiln.txt" />
<Prose>The last line of the output checks the exact list against 20,000 played episodes. In a larger world nobody can list all episodes. Action values escape that problem with a recursion, the Bellman equation. Does the whole distribution have one too?</Prose>

<H2>{"2. Back up the whole distribution"}</H2>
<Prose>Look one step ahead from raw. The potter pays 1 and the pot is fired or cracked. If we already know the return distributions of the two next situations, three simple operations give the one we want.</Prose>
<ShiftFigure />
<ol>
<li><strong>Shrink.</strong> Everything that comes later counts 0.9 times. The sale of 0 or 10 becomes 0 or 9.</li>
<li><strong>Shift.</strong> The reward −1 moves every atom down by 1, to −1 and 8. Chances do not change.</li>
<li><strong>Mix.</strong> With chance 0.6 the pot went to fired, with chance 0.4 back to raw. So take the atoms that came by way of fired at 0.6 of their height, and those that came by way of raw at 0.4.</li>
</ol>
<Prose>Together this is the <strong>distributional Bellman equation</strong>. Here <M>{"R"}</M> is the random reward, <M>{"S'"}</M> the next state and <M>{"A'"}</M> the action the policy takes there:</Prose>
<Equation label="Distributional Bellman equation">{"Z_\\pi(s,a)\\overset{\\text{law}}{=}R+\\gamma\\,Z_\\pi(S',A')"}</Equation>
<Prose>The sign over the equals sign matters. It says that both sides have the same <em>distribution</em>, not that they are the same number in each episode. Two coins thrown side by side have the same law and still show different faces. Taking the mean of both sides gives back the ordinary Bellman equation.</Prose>
<Prose>Turn the equation into an instruction, as with action values: put any guess for the laws on the right, and call the result a <strong>backup</strong>, written <M>{"\\mathcal B^Z_\\pi Z"}</M>. We start with the guess “every return is 0” and back up all states and actions at once, again and again, always glazing bold.</Prose>
<BackupsFigure />
<Prose>The guess grows more atoms and creeps towards the exact staircase. To say how close it is we need a distance between distributions. The shaded area between the two CDFs is one: it is called <M>{"W_1"}</M>, the Wasserstein distance of order 1. It is the smallest average distance over which chance must be moved to turn one law into the other, and <a href={transport}>Optimal Transport</a> explains why the area measures that. Here it falls from 4.22 to 0.03 in six backups.</Prose>
<Prose>In general, for a fixed policy, one backup brings <em>any</em> two guesses closer. Take the largest <M>{"W_1"}</M> over all pairs of state and action. A backup makes it at least <M>{"\\gamma"}</M> times smaller. So there is exactly one solution, and repeated backups find it from any start. This is the contraction argument of <a href={planning + '#5-value-iteration-improve-after-every-sweep'}>Value Iteration & Policy Iteration</a>, now for whole distributions (with finite mean).</Prose>
<H3>{"Deeper: the proof, and why the distance matters"}</H3>
<Prose>Compare two guesses, <M>{"Z"}</M> and <M>{"Y"}</M>. Let the same world drive both: the same reward, the same next state, the same next action. At that next pair, match the two returns in the way that keeps them closest on average, at a distance <M>{"d"}</M> of at most the largest <M>{"W_1"}</M>. After the backup the two returns are <M>{"R+\\gamma Z"}</M> and <M>{"R+\\gamma Y"}</M>. The reward cancels in the difference, and <M>{"\\gamma"}</M> times the distance is left. Averaging over next states cannot give more than the worst of them. So the new distance is at most <M>{"\\gamma d"}</M>.</Prose>
<Prose>The same argument works for the whole family <M>{"W_p"}</M> with <M>{"1\\le p\\le\\infty"}</M>. Its last member, <M>{"W_\\infty"}</M>, is the largest sideways gap between the CDFs, however little chance it concerns. In our example <M>{"W_1"}</M> at raw is multiplied by just 0.36 from the second backup on, better than promised. The sale is exact by then, and only the crack, with chance 0.4, carries the error on. <M>{"W_\\infty"}</M> is multiplied by 0.9 every time: it follows the pot that cracks again and again.</Prose>
<Prose>Not every measure of difference works. Take two certain returns, 0 and 1. After shrinking they are 0 and 0.9. They still share no value at all, so the total variation distance is 1 before and after, and the KL divergence is infinite before and after. Measures that only ask <em>whether</em> values coincide do not see that they have come closer. We will need one more that does: the <strong>Cramér distance</strong>, the root of the area under the <em>squared</em> gap between CDFs. It shrinks by <M>{"\\sqrt\\gamma"}</M> per backup.</Prose>
<Prose>So far the policy was fixed. An agent wants to improve its policy at the same time, by taking the best action in every backup. Is the result still safe?</Prose>

<H2>{"3. What a greedy choice breaks"}</H2>
<Prose>Let <M>{"\\mathcal B^Z_*"}</M> be the backup in which <M>{"A'"}</M> is the action with the largest <em>mean</em>. The means then follow ordinary value iteration: the mean of the new law depends only on the means of the old ones. So the means converge to <M>{"q_*"}</M>, as always. The distributions have no such luck.</Prose>
<Prose>Suppose plain sold for exactly 5. Both glazes would have the mean 5, and from raw both policies would have the mean 2.656. But with plain the standard deviation is 1.26, and with bold it is 4.42. Which law belongs to raw? That depends only on how ties are broken. A program that breaks them now one way, now the other, sees the law at raw jump to and fro for ever, while every mean stands still.</Prose>
<H3>{"Deeper: one small error, one large jump"}</H3>
<Prose>A tie is a special case, but a near-tie does damage too. Let plain sell for 4.9. Start with the exact laws and make one small mistake: move the law of bold down by 0.2, so that its mean is 4.8. The largest error anywhere is now <M>{"W_1=0.2"}</M>. The greedy choice changes from bold to plain.</Prose>
<NearTieFigure />
<Prose>One backup later, the law at raw is built from “4.9 for certain” instead of “0 or 10”. If the pot did not crack, the two results lie 4.5 apart on average, and with the 0.6 for that case the error at raw is 2.7. The largest error has grown from 0.2 to 2.7. So <M>{"\\mathcal B^Z_*"}</M> is not a contraction, in this distance or any like it. The means moved by only 0.054.</Prose>
<Prose>What does hold, for exact backups with finitely many states and actions and <M>{"\\gamma<1"}</M>?</Prose>
<ul>
<li>If only one policy is optimal, the laws converge to the laws of that policy. From some point on the greedy choice no longer changes, and from then on section 2 applies.</li>
<li>If several policies are optimal, the laws come close to the laws of optimal behaviour, but that behaviour may change from one step to the next without end.</li>
</ul>
<Prose>One practical problem is left before we can program any of this. Each backup adds atoms, 11 after six backups in our tiny world and soon millions in a larger one. A program must squeeze the result into a fixed number of values. How?</Prose>

<H2>{"4. C51: fixed places, learned weights"}</H2>
<Prose>The first idea: choose <M>{"m"}</M> evenly spaced places <M>{"x_1,\\dots,x_m"}</M> once and for all, and learn only the weight <M>{"p_i"}</M> of each. The algorithm C51 is named after its 51 places. After a backup the atoms almost never stand on these places, so they must be moved there. This step is called the <strong>projection</strong>.</Prose>
<Prose>Do one by hand. The places are −5, 0, 5 and 10. The pot did not crack, so the backed-up law is −1 or 8, half and half.</Prose>
<ProjectionFigure />
<Prose>The atom at −1 stands between −5 and 0. It is 4 away from −5 and 1 away from 0. It gives each neighbour a share, more to the nearer one: <M>{"4/5"}</M> to 0 and <M>{"1/5"}</M> to −5. Its chance is 0.5, so that is 0.4 and 0.1. The atom at 8 stands 3 above 5 and 2 below 10, so 10 gets <M>{"3/5"}</M> of its chance and 5 gets <M>{"2/5"}</M>: 0.3 and 0.2. An atom outside the range is moved to the nearest end first.</Prose>
<Equation label="The C51 projection">{"p_i=\\sum_j q_j\\Big[1-\\frac{|\\hat y_j-x_i|}{\\Delta x}\\Big]_0^1"}</Equation>
<Prose>Here <M>{"y_j"}</M> are the backed-up atoms with chances <M>{"q_j"}</M>, <M>{"\\hat y_j"}</M> is <M>{"y_j"}</M> limited to the range, <M>{"\\Delta x"}</M> is the spacing, and the brackets cut the value to between 0 and 1. We write <M>{"\\Pi_C"}</M> for this projection.</Prose>
<Prose>What did it change? The mean of the four weights is <M>{"-0.5+0+1+3=3.5"}</M>, exactly the mean before. That is no accident: the two shares balance around the atom like weights on a seesaw. But the variance grew from 20.25 to 25.25. Chance has been smeared over neighbouring places, and in repeated backups it is smeared again and again. In <Id>backup_and_project.py</Id> we repeat backup and projection until nothing changes. How much is lost, and when does it matter for the choice of glaze?</Prose>
<FitLab />
<Prose>With the highest place at 10 the learned mean is right for <em>every</em> number of places, from 5 to 101. Only the shape suffers: with 5 places <M>{"W_1"}</M> is 1.76, with 101 it is 0.03. The path between is not smooth, because some grids happen to have places right on common returns.</Prose>
<Prose>Now lower the highest place. The sale of 10 is moved to the end of the range, and no neighbour above balances it. The mean falls. At 8 the bold glaze looks worth 4. Below 6 it looks worse than plain, and a greedy learner now takes the wrong glaze. The range must cover the returns, and somebody has to choose it before anything is known. The projection keeps the mean inside its range and nowhere else.</Prose>
<H3>{"The loss of the network"}</H3>
<Prose>In C51 a network gives 51 numbers for each action, and a softmax turns them into weights. The target is the projected law <M>{"p"}</M>, computed with the target network and held fixed. The loss is the cross-entropy between the target and the prediction <M>{"\\hat p"}</M>:</Prose>
<Equation label="The C51 loss">{"\\ell=-\\sum_{i=1}^m p_i\\,\\log \\hat p_i"}</Equation>
<Prose>Its gradient is the gradient of the KL divergence from target to prediction (see <a href={entropy}>Entropy, Cross-Entropy & KL Divergence</a>). That is a gap between theory and program, and it is worth seeing. The theory uses distances that know how far apart two values are; cross-entropy treats the 51 places as 51 unrelated classes. Why not train with <M>{"W_1"}</M> directly? Because the program sees one sampled next state at a time, not the mixture. The gradient of <M>{"W_1"}</M> to single samples does not average to the gradient of <M>{"W_1"}</M> to the mixture, so the learner would be led to the wrong law. Cross-entropy has no such bias.</Prose>
<Prose>Without a network the update is simpler: move the stored weights a fraction <M>{"\\alpha"}</M> towards the projected target, <M>{"p\\leftarrow(1-\\alpha)p+\\alpha\\,p^{\\text{target}}"}</M>. For this table version there is a convergence proof. For a fixed policy it settles where our repeated backups settled, if every pair is updated without end and the steps shrink suitably. The argument needs the Cramér distance: in that distance the projection never pushes two laws apart, so backup and projection together still shrink by <M>{"\\sqrt\\gamma"}</M>. It also holds for learning to act, if in addition only one policy is optimal and all targets stay inside the range.</Prose>
<FlowCheck prompt={<>The pot has been sold for 3, and the places are −5, 0, 5 and 10. What is the projected target?</>}><Prose>0.4 on 0 and 0.6 on 5. The sale ended the episode, so nothing follows: the backed-up law is the single atom 3.</Prose></FlowCheck>
<Prose>C51 must know the range beforehand. Turn the idea round: fix the weights and let the places move. Then an atom can go wherever the returns are. But how do you teach a <em>place</em> from samples?</Prose>

<H2>{"5. Find a quantile, one sample at a time"}</H2>
<Prose>The <strong>quantile</strong> of level <M>{"\\tau"}</M> is the place with a share <M>{"\\tau"}</M> of the returns below it. The median is the quantile of level 0.5. On the CDF you find it by going across at height <M>{"\\tau"}</M> until you meet the staircase.</Prose>
<Prose>Which loss makes a single number <M>{"x"}</M> settle there? <a href={decisions + '#4-which-summary-does-your-loss-actually-ask-for'}>Decision Theory</a> shows that errors which cost more on one side than on the other lead to a quantile. (The usual name of this loss is ρ with the level as index. It has nothing to do with the ratio ρ of off-policy learning.) For a sample <M>{"y"}</M>:</Prose>
<Equation label="The quantile loss">{"\\rho_\\tau(y-x)=\\begin{cases}\\tau\\,(y-x)&y\\ge x\\\\(1-\\tau)(x-y)&y<x\\end{cases}"}</Equation>
<Prose>The loss is made of two straight lines, so its slope in <M>{"x"}</M> takes only two values: <M>{"-\\tau"}</M> when the sample lies above, <M>{"1-\\tau"}</M> when it lies below. A gradient step is therefore very plain. A sample above pulls <M>{"x"}</M> up by <M>{"\\alpha\\tau"}</M>, a sample below pushes it down by <M>{"\\alpha(1-\\tau)"}</M>. <em>How far</em> away the sample lies does not matter. If the distances are squared before they are weighted, it does matter, and the place found is an expectile, the tool of <a href={lesson('iql-implicit-q-learning') + '#2-a-mean-that-leans'}>IQL (Implicit Q-Learning)</a>.</Prose>
<PullFigure />
<Equation label="The quantile update">{"x\\leftarrow x+\\alpha\\big(\\tau-\\mathbf 1\\{y<x\\}\\big)"}</Equation>
<Prose>The bracket <M>{"\\mathbf 1\\{y<x\\}"}</M> is 1 if the sample lies below and 0 otherwise. On average the step is <M>{"\\alpha\\,(\\tau-P(y<x))"}</M>. It is zero exactly when a share <M>{"\\tau"}</M> of the samples lies below <M>{"x"}</M>. Watch the pulls balance for the return at raw.</Prose>
<LevelLab />
<Prose>Start with <M>{"\\tau=0.25"}</M> and draw 100 returns a few times: the atom falls to about −1 and rattles there, because the step size stays at 0.5. Raise <M>{"\\tau"}</M> to 0.75 and it climbs to 8. Now put the atom at 3 and choose <M>{"\\tau=0.5"}</M>. The pulls almost cancel, since 0.513 of the returns lie below. In the long empty gap of a staircase nothing holds the atom firmly; if exactly half lay below, every place in the gap would be a median.</Prose>
<Prose>Take several atoms, each with its own level, and they outline the whole distribution. For <M>{"m"}</M> atoms of equal weight <M>{"1/m"}</M> the best levels are the middles of <M>{"m"}</M> equal slices, <M>{"\\tau_i=(2i-1)/(2m)"}</M>. With four atoms these are 0.125, 0.375, 0.625 and 0.875. No other choice of four equal atoms is closer to the law in <M>{"W_1"}</M>. We write <M>{"\\Pi_Q"}</M> for this projection. So far <M>{"y"}</M> was a finished return. A learner that bootstraps has only a guess of what follows. What should its samples be?</Prose>

<H2>{"6. Quantiles through a Bellman backup"}</H2>
<Prose>The next state is also described by <M>{"m"}</M> atoms, <M>{"x'_1,\\dots,x'_m"}</M>. After one step with reward <M>{"r"}</M>, each of them gives one target <M>{"y_j=r+\\gamma x'_j"}</M>, all equally likely (after an ending there is only the target <M>{"r"}</M>). Treat them as <M>{"m"}</M> samples. <strong>Every</strong> atom compares itself with <strong>every</strong> target:</Prose>
<Equation label="Quantile TD update, all pairs">{"x_i\\leftarrow x_i+\\alpha\\,\\frac1m\\sum_{j=1}^m\\big(\\tau_i-\\mathbf 1\\{r+\\gamma x'_j<x_i\\}\\big)"}</Equation>
<Prose>There is a tempting shortcut. Atom 1 is the lowest here and the lowest there, so why not let atom <M>{"i"}</M> learn from target <M>{"i"}</M> alone, like <M>{"m"}</M> little action values? Try it on the sale of the bold glaze. The target is now 0, now 10, the same for every atom. Each atom moves towards its own targets and settles at their average, 5 (4.9 in the run below, because the steps are not zero yet). The coin toss has become a certain sale at 5. The mean is right and everything else is gone.</Prose>
<Program file="sampled_updates.py" />
<Output file="quantiles.txt" />
<Prose>From raw the shortcut makes a second, subtler version of the same mistake. Suppose the laws at the next states are known exactly. Shift and shrink both, and take four quantiles of each. Averaging the first atoms of the two, then the second atoms and so on, is an average <em>sideways</em>, from place to place. The true mixture averages <em>upwards</em>: at each value, the heights of the two CDFs.</Prose>
<MixFigure />
<Prose>These are different operations. If a pot is fired with chance 0.6, then in 60% of the episodes you get a return from the one law and in 40% from the other. You never get the blend of the two. The quantile of a mixture is not the mean of the quantiles. By way of fired the four atoms are −1, −1, 8 and 8. By way of raw they are −2.71, −1.9, 4.58 and 6.2. Averaging them level by level, 0.6 to 0.4, gives −1.68, −1.36, 6.63 and 7.28, a distance of 0.81 from the truth. Mixing first and then reading the quantiles gives −1.9, −1, 6.2 and 8, a distance of 0.44. The all-pairs update does the second: it only ever asks how many targets lie below, and that is a question about heights. (<a href={transport + '#10-average-distributions-by-matching-probability-ranks'}>Optimal Transport</a> has a use for the sideways average: it is the fair middle between two shapes.)</Prose>
<Prose>One loss remains even when everything is done correctly. A backup needs the whole next law, and we have kept only <M>{"m"}</M> of its quantiles. So the next quantiles are slightly wrong, and with them the mean:</Prose>
<Table caption="Settled quantile atoms at raw, always bold. The exact mean is 2.656" headings={['Atoms m', 'Mean', 'W₁ to the exact law']} rows={[['2', '3.500', '0.844'], ['4', '2.825', '0.438'], ['8', '2.521', '0.352'], ['50', '2.639', '0.046'], ['200', '2.671', '0.015']]} />
<Prose>C51 keeps means exactly, as long as its range is wide enough, and needs to know the range. Quantiles need no range and pay with a small error in the mean. Neither is simply better. In a table, backup and <M>{"\\Pi_Q"}</M> together shrink the largest <M>{"W_\\infty"}</M> by <M>{"\\gamma"}</M>, so they have exactly one fixed point, and the sampled update converges under the usual conditions on the steps. (On a flat stretch of a staircase it may stop anywhere on the stretch.)</Prose>
<Program file="backup_and_project.py" />
<Output file="backup_and_project.txt" />
<Prose>That settles tables. Atari screens do not fit in a table. What do these outlines look like as the last layer of a network?</Prose>

<H2>{"7. Three heads on one network"}</H2>
<Prose>Take the network of <a href={dqn}>DQN</a>, which reads a state and gives one number for each action. Replay, target network and exploration stay as they are. Only the last layer and the loss change.</Prose>
<OutlinesFigure />
<ul>
<li><strong>C51</strong> cuts the staircase into columns. The places are fixed, and the network gives the weight at each.</li>
<li><strong>QR-DQN</strong> (quantile regression DQN) cuts it into rows of equal height. The levels are fixed, and the network gives the place for each.</li>
<li><strong>IQN</strong> (implicit quantile network) stores no list at all. The level <M>{"\\tau"}</M> is an <em>input</em>. Ask for any height, and the network answers with a place.</li>
</ul>
<HeadsFigure />
<Prose>QR-DQN and IQN represent the same object, the function from level to place. One stores it at <M>{"m"}</M> fixed points, like a table of logarithms. The other stores it as a function. For each update IQN draws fresh random levels, some for the prediction and some for the target. (The QR-DQN paper uses 200 places; the 51 in the drawing is the number in our program, the same as for C51.) How fine IQN’s answer can be depends on the network and on how many levels are drawn, not on a fixed <M>{"m"}</M>.</Prose>
<Table caption="The three heads" headings={['Property', 'C51', 'QR-DQN', 'IQN']} rows={[
  ['Output per action', '51 weights, by softmax', '200 places', 'one place per level asked'],
  ['Fixed beforehand', 'the range, −10 to 10 in Atari with clipped rewards', 'the number of levels', 'how many levels to draw: for the loss, and 32 to act'],
  ['Loss', 'cross-entropy after projection', 'quantile loss, all pairs', 'quantile loss, all drawn pairs'],
  ['Mean, for acting', 'sum of place × weight', 'average of the places', 'average over drawn levels'],
]} />
<H3>{"The loss that QR-DQN and IQN share"}</H3>
<Prose>The quantile loss has a sharp corner at 0. Both papers round it off with the Huber loss: within a distance <M>{"k"}</M> of 0 the error is squared, beyond that it is a straight line. (The papers call this width <M>{"\\kappa"}</M> and use 1.) In code:</Prose>
<CodeBlock language="python" filename="quantile_loss.py (from four_heads.py)">{LOSS}</CodeBlock>
<Prose>Read the shapes. <Id>targets</Id> gets an extra axis in one position and <Id>x</Id> in the other, so <Id>u</Id> holds all pairs. The average runs over the target atoms and the sum over the predicted ones. Leave out the two <Id>None</Id> and many tensor libraries still run, and train atom <M>{"i"}</M> on target <M>{"i"}</M>: the shortcut of section 6.</Prose>
<Prose>Rounding the corner is not free. Inside the width the squared loss asks for something like a mean, not a quantile. Take the sale at level 0.25: the exact quantile is 0. With width <M>{"k"}</M> the pull from 10 is <M>{"0.25\\cdot\\tfrac12"}</M> and the push from 0 is <M>{"0.75\\cdot\\tfrac12\\cdot x/k"}</M>, and they balance at <M>{"x=k/3"}</M>. All low levels drift up and all high ones down, and the learned law becomes too narrow. No network is needed to measure it; these are exact fixed points with 51 levels, from <Id>backup_and_project.py</Id>:</Prose>
<Table caption="What the Huber width costs on the kiln, always bold" headings={['Width', 'W₁ to the exact law at raw', 'Bold at levels 0.25 and 0.75']} rows={[['no rounding', '0.109', '0 and 10'], ['0.05', '0.144', '0.02 and 9.98'], ['0.2', '0.248', '0.07 and 9.93'], ['1', '0.837', '0.33 and 9.67']]} />
<Prose>With prices up to 10, a width of 1 does most of the damage in this table. It is a real setting, not a detail.</Prose>
<H3>{"Do the heads find the law?"}</H3>
<Prose>The kiln has a known answer, so we can test a head properly. <Id>four_heads.py</Id> trains one small body with four different heads: a single mean, as in DQN, and the three from above. Each head is trained with ten random seeds. Each seed has its own log of 20,000 steps by a potter who picks the glaze by a coin, and the four heads share these ten logs. All get 4,000 updates of 32 steps and the same step size, which falls steadily to 0 and was not tuned for any of them. The Huber width is 0.2.</Prose>
<Prose>How much is lost before any learning? Repeat exact backups, squeezed into the head’s own output shape, until they settle. That is the white line; each circle is one trained network.</Prose>
<SeedsFigure />
<Prose>The head with one number ends 4.26 from the exact law, and so do its exact backups. No training can help it: one atom at the mean is 4.26 away from this law, and even the best place for a single atom is 4.22 away. The three distributional heads end between 0.17 and 0.45. They have found the two groups of returns. C51’s median is 0.23, against 0.14 for its exact backups. IQN’s is 0.38 against 0.17, more than twice as far, and all ten seeds lie well beyond the line. By the check in section 10 that calls for an explanation. Too few updates, too few drawn levels and an unsuitable step size are candidates; we did not test them. QR-DQN lands on both sides of its line, which is possible because the line marks where backups settle, not the closest law of that shape.</Prose>
<Output file="four_heads.txt" />
<Prose>The last column is the sober part. All four heads choose bold in all ten runs, and their means are equally usable. Knowing the shape changed no decision here. And please do not read the figure as a ranking of the heads. Each has its own best step size, IQN learns from only 16 drawn levels per update, and this world has two states.</Prose>
<Prose>The complete program is <a href={files + 'four_heads.py'}>four_heads.py</a>.</Prose>
<H3>{"Deeper: details that differ between papers and programs"}</H3>
<ul>
<li><strong>How IQN reads a level.</strong> The level becomes 64 numbers, <M>{"\\cos(\\pi i\\tau)"}</M>, which pass through one layer and are multiplied with the features of the state. The paper counts <M>{"i"}</M> from 0 to 63. Google’s Dopamine code, read in December 2026, counts from 1 to 64. With 0 the first number is always 1.</li>
<li><strong>Scale of the loss.</strong> Dopamine divides the Huber loss by its width, as we do. Then the loss tends to the plain quantile loss as the width goes to 0. Without the division it tends to 0.</li>
<li><strong>How many levels.</strong> The IQN paper tried 1 to 64 drawn levels on six games. More helped early in training; beyond 8 there was little further gain at the end.</li>
<li><strong>Crossing.</strong> Nothing forces the place for level 0.6 to lie above the one for 0.5. If the places cross, sort them before you read off a shape; the mean does not change.</li>
</ul>
<Prose>We now hold a full distribution for every action, and we have used it to compute a mean. That seems a waste. What else could an agent do with it?</Prose>

<H2>{"8. Choose by the bad tail"}</H2>
<Prose>A potter who cannot afford a run of bad days may not care about the mean. A common cautious measure is the average over the worst outcomes. Let <M>{"\\mathrm{CVaR}_c"}</M> (conditional value at risk) be the average of the worst share <M>{"c"}</M> of returns. With <M>{"c=1"}</M> it is the mean. With <M>{"c=0.5"}</M> it is the average of the worse half. (<a href={decisions + '#11-state-what-you-mean-by-caring-about-consequences'}>Decision Theory</a> defines it for losses, where the bad tail is the high one and a level near 1 means cautious. We have returns, so the bad tail is the low one.)</Prose>
<Prose>For quantiles this is easy to compute: average only the places with levels below <M>{"c"}</M>. IQN just draws its levels between 0 and <M>{"c"}</M> instead of between 0 and 1. In front of a fired pot with <M>{"c=0.5"}</M>, plain scores 3 and bold scores 0. The cautious potter glazes plain.</Prose>
<Prose>Is “always plain” then the most cautious way to do the whole job? Judge complete jobs from raw, by the average of their worst half.</Prose>
<PlansFigure />
<Prose>No. The best rule is a mixed one: plain after no crack or one, bold after two or more. Its worst half averages 0.342, against 0.238 for always plain. (It is the best of all 256 rules that look at the number of cracks up to seven.) Why should a potter with more bad luck gamble <em>more</em>?</Prose>
<Prose>Because of what is needed to stay out of the worst half. For the best rule, the line between the worse and the better half lies at a return of 1.7, and only the amount by which a job falls short of that line counts. Measure the shortfall in the money of the sale. After no crack, the sale must bring <M>{"(1.7+1)/0.9=3"}</M>, and plain brings just that. After one crack the job needs <M>{"(3+1)/0.9=4.44"}</M>: plain falls short by 1.44, bold by 4.44 half the time, 2.22 on average. After two cracks it needs 6.05: plain falls short by 3.05, bold by 3.02 on average. Now the gamble is better, though only just. The step from one budget to the next is always the same: subtract the reward, divide by <M>{"\\gamma"}</M>.</Prose>
<Prose>Two things follow.</Prose>
<ul>
<li><strong>The best choice depends on the past.</strong> A fired pot is a fired pot; what can happen next does not depend on earlier cracks. For the mean, the state is enough to choose. For the worst half of the whole return it is not. The agent must also remember how much it still needs.</li>
<li><strong>The potter changes their mind.</strong> After two cracks the plan says bold. A potter who stands there and asks the question afresh, “which glaze has the better worst half from here?”, says plain. Neither made a mistake. The worst half of the whole job and the worst half of the rest are different questions. A goal for which this can happen is called <strong>time-inconsistent</strong>. The mean never has this trouble.</li>
</ul>
<Prose>When do the plan and the fresh question disagree?</Prose>
<PlanLab />
<Prose>With <M>{"c=1"}</M> they agree at every price, because that is the mean. With <M>{"c=0.5"}</M> and plain at 3 they part after two cracks. Pay more for plain, and the gamble is put off until more cracks have happened. Above 5 plain is best throughout, and the disagreement is gone.</Prose>
<Prose>This matters for programs. The simplest cautious agent takes the action with the best worst share in every state, and uses the same choice inside its backups. IQN’s experiments did that. Such an agent asks the fresh question again and again. In general that optimises neither the worst share of the whole return nor any other goal that one can state simply (Lim and Malik, 2022). In the IQN paper, cautious settings raised the score clearly in two of six Atari games, while the most cautious one lost some score in two others. That score is an ordinary average, and the authors leave the reason open.</Prose>
<H3>{"Deeper: two repairs"}</H3>
<Prose><strong>Carry a budget.</strong> The worst share can be written as a maximum over a cut-off, which we call the budget and write as <M>{"\\mathrm{bud}"}</M>:</Prose>
<Equation label="Worst share as a budget problem">{"\\begin{aligned}&\\mathrm{CVaR}_c(G)=\\\\&\\max_{\\mathrm{bud}}\\Big\\{\\mathrm{bud}-\\tfrac1c\\,\\mathbb E\\big[(\\mathrm{bud}-G)^+\\big]\\Big\\}\\end{aligned}"}</Equation>
<Prose>where <M>{"(\\cdot)^+"}</M> sets negative values to 0. For a fixed budget the goal is an ordinary average shortfall. Add what is still needed to the state, let it change as <M>{"\\mathrm{bud}\\leftarrow(\\mathrm{bud}-R)/\\gamma"}</M>, and ordinary dynamic programming works again. Then choose the best starting budget. The program does this and finds 1.7 and the same plan as trying all rules.</Prose>
<Prose><strong>Or change the goal.</strong> Apply the worst share step by step: what is the worst share of “reward plus the worst share of what follows”? This nested measure is consistent by construction and needs no memory. But its number has no simple meaning for the whole job. It can be harsher: for always plain it gives −1.64, where the worst half of the whole return averages 0.24. It can also be milder. Let a fair coin lead to a certain 1, or to a lottery that pays 0 with chance 0.1 and 100 with chance 0.9. The worst half of all outcomes is 0 with chance 0.05 and 1 with chance 0.45, so it averages 0.9. Step by step, the lottery’s worst half averages 80, so the coin is between 1 and 80, and its worst half is 1. The rare 0 hardly counts any more.</Prose>
<Program file="tail_choice.py" />
<Output file="tail_choice.txt" />
<Prose>Most agents with these heads are not cautious at all. They compute the mean and choose by it, and they still play better than DQN. That is the real puzzle.</Prose>

<H2>{"9. Why learn more than you use?"}</H2>
<Prose>First the size of the effect. These are the numbers of the IQN paper for 57 Atari games: median score, where 0% is random play and 100% a human tester.</Prose>
<Table caption="Median human-normalised score, 200 million frames, best evaluation during training, episodes started with up to 30 idle moves (Dabney and colleagues, 2018)" headings={['Agent', 'Median', 'Training runs']} rows={[['DQN', '79%', '1'], ['C51', '178%', '1'], ['QR-DQN', '193%', '3'], ['IQN', '218%', '5'], ['Rainbow (C51 and five other changes)', '230%', '2']]} />
<Prose>The same method gets different medians in different papers (C51 164% or 178%, Rainbow 223% or 230%), because runs, code and testing differ; compare numbers only inside one table. Here too there are few runs, and the best score during training instead of the last one: the exact order of the last four rows should not be trusted too much. The step from the first row to the second is large, although all agents choose by the mean. Four statements about the reason, from the most certain to the least.</Prose>
<H3>{"1. In a table, C51 changes nothing"}</H3>
<Prose>Feed the same steps to two tables. One stores C51 weights and moves them by <M>{"\\alpha"}</M> towards the projected target. The other is ordinary Q-learning. The projection keeps means, mixing keeps means, and shrinking and shifting act on a mean as on any number. So if the two means are equal before a step, they are equal after it, and both agents take the same actions for ever.</Prose>
<Output file="matched.txt" />
<Prose>Over 100 runs the two means never differ by more than rounding, and none of 187,746 greedy choices differs. With the highest place at 8, some targets fall outside the range. The means part, and 40% of the choices differ. So in a table with a wide enough range, the distribution brings no better choices at all. Whatever helps C51 in Atari, it is not this.</Prose>
<H3>{"2. Quantile learning differs, even in a table"}</H3>
<Prose>A quantile update moves an atom by at most <M>{"\\alpha"}</M>, however wild the sample. An ordinary TD step is as large as the error. So quantiles might estimate even the <em>mean</em> better when rewards have rare, extreme values, and worse when there is little noise. We tested it on the kiln with one glaze and five kinds of sale, all with the mean 5. One is certain. Three have the standard deviation 5 and differ only in shape: a coin, heavy tails on both sides, and one long tail upwards. The last has tails so heavy that its standard deviation is infinite. The score is the median absolute error over 500 runs, with the best of nine step sizes for each method. (Our first trial used the root of the mean squared error, and its only heavy-tailed sale had an infinite standard deviation. There quantiles were far ahead. A few extreme runs can decide such a score, so we changed it.)</Prose>
<MeansFigure />
<Output file="means.txt" />
<Prose>With a certain sale quantiles are worse, as they are with the one long tail. How far is the learned mean still below the true one there, and how large is the error? The 32 levels themselves cost little: 32 exact quantiles would settle at a mean of 2.664, and the true one is 2.656. The learned mean starts at 0 and has to climb. In 300 further runs its median error, with sign, is −0.51 after 200 updates, −0.18 after 1,000 and −0.02 after 5,000. But that is only part of the story. The median size of the error is 0.51, 0.22 and 0.19: after 5,000 updates the climb is over, and single runs still miss by about 0.2.</Prose>
<Output file="climb.txt" />
<Prose>With the coin quantiles are no better after 200 updates, and worse after 1,000. With heavy tails on both sides the result changes sign: slightly better after 200 updates, slightly worse after 1,000. Only the sale with infinite standard deviation gives quantiles a clear lead, both times. (Under the new score we ran that sale last, after we had seen the other four.) Rowland and colleagues (2023) also found quantiles far ahead with infinite variance, and TD far ahead when nothing is random. In their larger worlds quantiles won as well where only the next state was random; our small world does not show that. So learning quantiles is an advantage in some problems, and you cannot take it for granted in yours.</Prose>
<H3>{"3. With a network, the equality ends"}</H3>
<Prose>In a table each weight belongs to one state. In a network the gradient of a cross-entropy over 51 numbers changes the shared layers in another way than the gradient of one squared error does. Lyle, Castro and Bellemare (2019) proved that C51-style and ordinary learning stay equal in tables and, with a suitable loss, for linear functions, and that equality can fail for networks. In their two small control tasks neither distributional agent beat the ordinary one with fixed features, 624 at most. With networks C51 was generally better, but their other distributional agent, which has no softmax, was not. This points to the hidden layers and to the softmax. Two explanations are discussed. Predicting a whole distribution is a richer exercise, which may shape better features. And a softmax with cross-entropy may simply be easier to train than a squared error with a moving target.</Prose>
<Prose>The second explanation can be tested on its own. Farebrother and colleagues (2024) kept the ordinary Bellman target, one number, smeared it into a small bell curve over fixed places and trained a softmax on it. This agent learns <em>no</em> return distribution. On 60 Atari games it beat both the squared error and C51. So a good part of the gain may come from the kind of loss. That does not show that the distribution itself is useless.</Prose>
<H3>{"4. Theory with conditions"}</H3>
<Prose>Wang and colleagues (2023) prove that some distributional learners need fewer samples when the best policy has a very small expected cost. That is a real advantage, for one class of problems and for their algorithms.</Prose>
<Prose>What is not known: how much each explanation contributes in large agents, and which head is best for a new problem. “Distributional RL is better because it uses more information” is not an answer. Statement 1 is a case where it uses more information and changes nothing.</Prose>

<H2>{"10. Choose and check"}</H2>
<Table caption="Which output for which need" headings={['If you …', 'Consider', 'Watch']} rows={[
  ['know the range of returns well', 'C51', 'weights piling up at an end of the range'],
  ['do not know the range', 'QR-DQN', 'the Huber width; too few levels'],
  ['want any level, or a tail, at any time', 'IQN', 'number of drawn levels; time per step'],
  ['want only good means from a network', 'a softmax over places, trained on a smeared ordinary target', 'the range, as in C51'],
  ['have a table and choose by the mean', 'ordinary Q-learning', 'nothing is gained from C51'],
]} />
<Prose>Five checks find most mistakes, and <Id>test_all.py</Id> contains them for our programs.</Prose>
<ul>
<li>After every projection the weights sum to 1, and inside the range the mean is unchanged.</li>
<li>A target after an ending is the single atom <M>{"r"}</M>, whatever the target network says. If the episode was only cut off by a time limit, the next law stays in the target.</li>
<li>The all-pairs loss agrees with a slow double loop.</li>
<li>On a small world with a known law, the learned law is about as close as exact backups in the same output shape. Much further means a mistake, too little training or unsuitable settings.</li>
<li>Shape and mean are checked separately. A mean can be perfect while the shape is nonsense.</li>
</ul>
<Prose>For ordinary use, take a tested implementation. The package <Id>sb3-contrib</Id> has QR-DQN. We read its documentation in December 2026, but it is not installed here, so this example was not run. By default it uses 200 levels and the step size 0.00005.</Prose>
<CodeBlock language="python" filename="library_route.py (not run here)">{LIBRARY}</CodeBlock>
<Prose>Back to the potter. A learner that stores the 5 has forgotten that every second sale brings nothing. If it only ever compares means in a table, it loses nothing by that. If it is cautious, it needs the shape, and perhaps a memory as well. And if it is a network, learning the shape often helps it to learn the mean, for reasons that are only partly understood.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two projections by hand — warm-up"}</H3>
<Prose>The places are 0, 4, 8 and 12, and the weights at the next state are 0.1, 0.2, 0.3 and 0.4. The discount is 0.5. Compute the projected target for the reward 2, and again for the reward 8. Compare the mean before and after, both times, and explain what you find.</Prose>
<details><summary>Hint</summary><Prose>First list where the four atoms land. For the reward 8 look at the largest one.</Prose></details>
<details><summary>Solution</summary><Prose>Reward 2: the atoms land on 2, 4, 6 and 8. The one at 2 is split evenly between 0 and 4, the one at 6 evenly between 4 and 8. Weights 0.05, 0.4, 0.55, 0. The mean before is 2 + 0.5 · 8 = 6, and after it is 1.6 + 4.4 = 6. Reward 8: the atoms land on 8, 10, 12 and 14. The one at 10 is split evenly, and 14 is moved to 12. Weights 0, 0, 0.2, 0.8. The mean before is 12, after it is 11.2. The missing 0.8 is the 2 by which the last atom was moved, times its weight 0.4.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A target that is too light — core"}</H3>
<Prose>This projection follows the pseudocode in the C51 paper line by line. On random atoms it agrees with ours. On the first task above its weights sum to 0.4. Find the fault, say which atoms are hit, and repair it. Then write a test that would have caught it.</Prose>
<CodeBlock language="python" filename="light_target.py">{`import numpy as np

def project(atoms, weights, places):
    p, gap = np.zeros(len(places)), places[1] - places[0]
    for y, q in zip(atoms, weights):
        b = (np.clip(y, places[0], places[-1]) - places[0]) / gap
        lower, upper = int(np.floor(b)), int(np.ceil(b))
        p[lower] += q * (upper - b)
        p[upper] += q * (b - lower)
    return p`}</CodeBlock>
<details><summary>Hint</summary><Prose>Do the loop by hand for the atom that lands on 4.</Prose></details>
<details><summary>Solution</summary><Prose>When an atom lands exactly on a place, <Id>b</Id> is a whole number, so <Id>lower</Id> and <Id>upper</Id> are the same and both shares are 0. The atom vanishes. Here that happens to the atoms at 4 (0.2) and 8 (0.4), so 0.4 of the chance is left. Random atoms almost never land on a place, but clipped ones always do, and so do rewards at the end of an episode that equal a place. One repair: <Id>lower = min(int(np.floor(b)), len(places) - 2)</Id> and <Id>upper = lower + 1</Id>. The formula in section 4 needs no special case. The test: project atoms that lie on places, at both ends and outside the range, and check that the weights sum to 1.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Which way on average? — warm-up"}</H3>
<Prose>A reward is 1, 4 or 9 with chances 0.2, 0.5 and 0.3. An atom of level 0.8 stands at 5, and the step size is 0.1. How far does it move on average in one step, and where does it settle in the end? For which levels is the resting place not a single point?</Prose>
<details><summary>Hint</summary><Prose>What share of the rewards lies below 5? What share lies below a point just under 9?</Prose></details>
<details><summary>Solution</summary><Prose>0.7 of the rewards lie below, so the average move is 0.1 · (0.8 − 0.7) = +0.01. The share below stays 0.7 until the atom passes 9, where it becomes 1 and the push reverses. So it settles at 9. The levels 0.2 and 0.7 are the flat heights of the staircase: for 0.2 every point between 1 and 4 will do, for 0.7 every point between 4 and 9.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The falling curve — core"}</H3>
<Prose>A colleague trains a network like IQN. The mean is fine and the loss goes down. But when they draw the place against the level, the curve falls: level 0.1 gives 9.6 and level 0.9 gives 0.2 for an action that pays 0 or 10. What is wrong, and how can you show it with two numbers and no network? Would the mistake show in the score of an agent that acts by the mean? And in one that averages levels below 0.25?</Prose>
<details><summary>Hint</summary><Prose>Compute the two pulls on an atom of level 0.1 at 5, once with the right loss and once with the weights that would explain the curve.</Prose></details>
<details><summary>Solution</summary><Prose>The two weights of the loss are exchanged: a sample above the atom is charged <M>{"1-\\tau"}</M> and one below <M>{"\\tau"}</M>. This happens when the error is taken as prediction minus target while the formula expects target minus prediction. Test: atom at 5, level 0.1, targets 0 and 10. The right loss pulls up with 0.1 and pushes down with 0.9, so the atom must fall; the wrong one makes it rise. The atom of level <M>{"\\tau"}</M> learns the quantile of level <M>{"1-\\tau"}</M>. The set of atoms is the same, only in the opposite order, so the mean and an agent that acts by it are not affected. The agent that averages the levels below 0.25 averages the <em>best</em> quarter, and gambles while it is meant to be careful.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A game in two rounds — core"}</H3>
<Prose>In round one a coin gives you 0 or 8 points. In round two you choose: 2 points for certain, or a coin toss for 0 or 5. There is no discount. You want the best average of the worse half of all final scores. Write down the best plan before the game starts. Then suppose round one gave 0, and ask the question again for round two alone. What do you find, and what would a player have to remember to follow the plan?</Prose>
<details><summary>Hint</summary><Prose>There are four plans. After 0 in round one, which half are you in?</Prose></details>
<details><summary>Solution</summary><Prose>The worse half of all final scores is made of the games that began with 0, whatever you do after an 8. So after 0 only the average of round two counts, and the gamble has 2.5 against 2. The best plan is to gamble after 0, with the score 2.5; after 8 both choices are equally good. Asked afresh after a 0, the worse half of the gamble is 0 and the certain 2 wins. So the plan and the fresh question disagree. To follow the plan you must remember the points of round one, or, which is the same, how much you still need. The choice in round two is the same game both times; only the past differs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three reports — core"}</H3>
<Prose>Find the fault in each report.</Prose>
<Prose>(a) “We went from 51 to 101 places over the same range. The training loss of C51 rose from about 2.1 to 2.8, while the scores stayed the same. The finer agent has learned its distributions less well.”</Prose>
<Prose>(b) “Rewards are now paid in cents, not in euros, so every reward is 100 times larger. That is only a change of unit, so we kept all settings of the C51 agent and of the QR-DQN agent.” Which settings must change, and which must not?</Prose>
<Prose>(c) “Our quantile agent values states too highly.” Its target contains this line, where <Id>next_atoms</Id> has the shape (batch, actions, levels):</Prose>
<CodeBlock language="python" filename="next_law.py">{`best_atoms = next_atoms.max(dim=1).values      # (batch, levels)
targets = reward[:, None] + gamma * (1 - terminated[:, None]) * best_atoms`}</CodeBlock>
<details><summary>Hint</summary><Prose>(a) What is the cross-entropy when the prediction is perfect? (b) Which settings are measured in units of reward? (c) Let one action pay 4 for certain and the other 1 or 9 with equal chance, and use two levels.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A perfect prediction does not have the loss 0: the cross-entropy is then the entropy of the target itself. When a smooth, spread-out law is cut into about twice as many pieces, its entropy grows by about <M>{"\\log 2\\approx0.69"}</M>. A rise of 0.7 is what the finer grid alone can cause. Compare the KL divergence, <M>{"W_1"}</M> on a case with a known law, or the scores.</Prose>
<Prose>(b) In reward units, and so to be multiplied by 100: the range of C51 (otherwise nearly every return is moved to an end) and the Huber width of QR-DQN. The number of places or levels, the levels themselves and the discount have no unit and stay. The learned places of QR-DQN are 100 times larger, while each quantile step is not, so its learning rate or the scale of its output needs attention as well. Dividing the rewards by 100 before learning is the simplest way.</Prose>
<Prose>(c) The maximum is taken for each level separately. In the hint’s example the two levels give max(4, 1) = 4 and max(4, 9) = 9, with the mean 6.5, although the better action is worth only 5. The program has built an action that does not exist, with the best parts of both. First average over the levels, choose one action by its mean, then take all atoms of <em>that</em> action.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Three levels of a parcel — stretch"}</H3>
<Prose>A parcel goes by road with chance 0.7, otherwise by rail. This first step gives no reward. Rail pays 5. Road pays 2, 4 or 9 with chances 0.3, 0.4 and 0.3. Then the episode ends. There is no discount. Write a learner that keeps only the quantiles of levels 0.1, 0.5 and 0.9 in each of the three states. When a next state is used as a target, its three atoms are not equally likely: decide first what chance each should stand for. Compare the learned quantiles and the mean at the start with the exact ones.</Prose>
<details><summary>Hint</summary><Prose>Give each atom the slice of levels that is nearer to it than to the others. The slices meet at 0.3 and 0.7.</Prose></details>
<details><summary>Solution</summary><Prose>The atoms stand for 0.3, 0.4 and 0.3 of the chance. Road is then stored without loss, 2, 4 and 9, and rail as 5, 5, 5. At the start the exact law has 2, 4, 5 and 9 with chances 0.21, 0.28, 0.3 and 0.21, so the three quantiles are 2, 5 and 9, and the learner finds them. But the mean read from the three atoms is 0.3 · 2 + 0.4 · 5 + 0.3 · 9 = 5.3, and the true mean is 0.7 · 4.9 + 0.3 · 5 = 4.93. All three quantiles are right and the mean is wrong: three quantiles do not hold enough to compute it.</Prose>
<CodeBlock language="python" filename="parcel.py">{PARCEL}</CodeBlock>
<CodeBlock kind="output" language="text" filename="parcel_output.txt">{PARCEL_OUT}</CodeBlock></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li><a href="https://www.distributional-rl.org/">Bellemare, Dabney and Rowland (2023), Distributional Reinforcement Learning</a>, MIT Press, free online. The standard book. Chapters 2 to 5 cover sections 1 to 6 here with full proofs, chapter 7 covers control and risk.</li>
<li><a href="https://arxiv.org/abs/1707.06887">Bellemare, Dabney and Munos (2017), A Distributional Perspective on Reinforcement Learning</a>. The C51 paper. Read sections 3 and 4 after section 4 here.</li>
<li><a href="https://arxiv.org/abs/1806.06923">Dabney and colleagues (2018), Implicit Quantile Networks</a>. Short, with the experiments on cautious and bold agents.</li>
<li><a href="https://arxiv.org/abs/1901.11084">Lyle, Castro and Bellemare (2019), A Comparative Analysis of Expected and Distributional Reinforcement Learning</a>. The careful version of section 9.</li>
</ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/1707.06887">Bellemare and colleagues (2017)</a>: contraction in the Wasserstein distances and failure in others; behaviour of the greedy backup; bias of the sampled Wasserstein loss; C51.</li>
<li><a href="https://arxiv.org/abs/1802.08163">Rowland and colleagues (2018), An Analysis of Categorical Distributional Reinforcement Learning</a>: Cramér distance, the projection, convergence in a table for a fixed policy and for control.</li>
<li><a href="https://arxiv.org/abs/1710.10044">Dabney and colleagues (2018), Distributional Reinforcement Learning with Quantile Regression</a>: middle levels, contraction in <M>{"W_\\infty"}</M>, QR-DQN.</li>
<li><a href="https://arxiv.org/abs/1902.08102">Rowland and colleagues (2019), Statistics and Samples in Distributional Reinforcement Learning</a>: which summaries can be backed up without loss; means in C51 and with quantiles.</li>
<li><a href="https://arxiv.org/abs/2301.04462">Rowland and colleagues (2024), An Analysis of Quantile Temporal-Difference Learning</a>: convergence of the quantile update, and what happens on flat stretches.</li>
<li><a href="https://arxiv.org/abs/2305.18388">Rowland and colleagues (2023), The Statistical Benefits of Quantile Temporal-Difference Learning for Value Estimation</a>: when quantiles estimate a mean better than TD.</li>
<li><a href="https://arxiv.org/abs/1806.06923">Dabney and colleagues (2018)</a>: IQN, the Atari table in section 9, risk-sensitive settings.</li>
<li><a href="https://arxiv.org/abs/2403.03950">Farebrother and colleagues (2024), Stop Regressing: Training Value Functions via Classification for Scalable Deep RL</a>.</li>
<li><a href="https://arxiv.org/abs/2305.15703">Wang and colleagues (2023), The Benefits of Being Distributional: Small-Loss Bounds for Reinforcement Learning</a>.</li>
<li>Lim and Malik (2022), Distributional Reinforcement Learning for Risk-Sensitive Policies, NeurIPS: what the simple cautious agent does and does not optimise. The budget idea goes back to Bäuerle and Ott (2011).</li>
<li><a href="https://github.com/google/dopamine">Dopamine</a> and <a href="https://sb3-contrib.readthedocs.io/en/master/modules/qrdqn.html">sb3-contrib, QR-DQN</a>: code and documentation, read in December 2026.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_all.py'}>their tests</a> and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li>
</ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw the return distribution of a small problem and tell it apart from its mean and from doubt about an estimate; back it up by hand; say for which distance and which policy the backup is a contraction; project onto fixed places, and predict when the mean survives; derive the quantile update, and explain why atoms must be compared in all pairs; describe C51, QR-DQN and IQN as three outlines of one curve; and say why a cautious agent may need a memory.</Prose>
<Prose>In one line: back up the whole law, keep the outline you can afford, and know what the outline loses.</Prose>
<Prose>Related lessons: <a href={dqn}>DQN & Rainbow Extensions</a> has the agent into which these heads are built, and Rainbow’s other parts. <a href={lesson('policy-gradient-methods-reinforce-a2c')}>Policy Gradient Methods</a> learns a policy directly instead of reading it from values. <a href={lesson('safe-rl-constrained-mdps')}>Safe RL & Constrained MDPs</a> puts limits on what an agent may risk. <a href={control}>Q-Learning & SARSA</a> is the place to return to if the matched comparison in section 9 went too fast.</Prose>
</section>
</div> };
