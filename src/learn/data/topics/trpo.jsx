import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/trpo-reading-flow/TrpoShared.jsx';
import { ChainFigure, EllipseFigure, FloorFigure, IdentityFigure, KlFigure, LoopFigure, MissingFigure, RunFigure, RunsFigure, StartsFigure } from '../../components/lesson-labs/trpo-reading-flow/TrpoFigures.jsx';
import { BudgetLab, CheckLab, SeeLab } from '../../components/lesson-labs/trpo-reading-flow/TrpoLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/trpo/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module = 'reinforcement-learning', hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const gradients = lesson('policy-gradient-methods-reinforce-a2c');
const advantages = lesson('baselines-advantage-estimation-gae');
const offPolicy = lesson('on-policy-off-policy-importance-sampling');
const planning = lesson('value-iteration-policy-iteration');
const contracts = lesson('rl-environment-contracts-termination-evaluation');
const ppo = lesson('ppo-proximal-policy-optimization');
const second = math('second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient');
const entropy = math('entropy-cross-entropy-kl-divergence');
const duality = math('convex-duality-lagrangian-methods-kkt-conditions');

const SB3 = `from sb3_contrib import TRPO

model = TRPO("MlpPolicy", "CartPole-v1",
             n_steps=2048,                    # steps per update (one copy of the world)
             gamma=0.99, gae_lambda=0.97,
             target_kl=0.01,                  # our max_kl
             cg_damping=0.1,                  # our damping
             cg_max_steps=10,                 # our rounds (its default is 15)
             line_search_shrinking_factor=0.8,
             line_search_max_iter=10,
             n_critic_updates=20,
             seed=0)
model.learn(total_timesteps=40_960)`;

const FAULTY = `predicted = 0.5 * step @ times(step)
for k in range(10):
    set_weights(policy, old_weights + 0.8**k * step)
    old = policy(obs).detach()
    ratio = (policy.log_prob(policy(obs), action)
             - policy.log_prob(old, action)).exp()
    gain = (ratio * advantage).mean() - before
    kl = 0.8**(2 * k) * predicted
    if kl <= max_kl and gain >= 0:
        break
return policy`;

export default { title: 'TRPO (Trust Region Policy Optimization)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="trp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The policy gradient, the score and the advantage; advantage estimates by GAE; KL divergence; gradient steps on a network. The natural gradient and conjugate gradient help, and are recalled where they are used.">A policy gradient gives a direction. It does not say how far to go, and a step that is too long can ruin a policy that also collects the next data. You will see what old data can and cannot say about a policy that has not been tried yet, turn that into a limit on how much the choices may change, compute the best step inside the limit, and check it before keeping it.</LessonIntro>
<Prose opening="exploration">The three labs compute exact answers in your browser. The CartPole runs come from the programs, which need NumPy and PyTorch.</Prose>
<Prose opening="route">First pass: sections 1 to 3 and 5 to 9 without the parts marked “deeper”, the first half of section 4, section 11, and practice 1 to 4. Section 10 and practice 5 and 6 can wait.</Prose>

<Prose>A skier rides the same slope all day. Riding fast on snow is fun and earns more points, but it sometimes ends on a sheet of ice, and riding fast on ice means a fall. The skier has a single habit, “how often do I ride fast?”, and it applies everywhere. Today they ride fast one time in five. They hardly ever meet ice, so everything they have written down says: go faster. How much faster can they go before their own notes stop being true?</Prose>
<RunFigure />
<Prose>We made this world up so that every quantity can be computed exactly. The run never ends, every skier starts on snow, and the discount is <M>{"\\gamma=0.9"}</M>: a reward that comes <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much. The policy is one number, the chance <M>{"p"}</M> of riding fast, used on snow and on ice alike. It comes from one weight through <M>{"p=1/(1+e^{-\\theta})"}</M>, the way a network’s last layer would produce it.</Prose>

<H2>{"1. One step size does not suit every policy"}</H2>
<Prose>Take the simplest rule: move the weight along the slope of the expected return <M>{"J"}</M>, <M>{"\\theta\\leftarrow\\theta+\\alpha\\,\\nabla J"}</M>. The slope here is exact, so nothing below is due to noise. Three skiers start with different habits, and each tries four step sizes. The curve is the expected return. Under it, each line runs from the old habit to the one after a single step.</Prose>
<StartsFigure />
<Prose>The skier at 0.02 hardly moves with a step of 0.3; the step of 10 is the best of the four for them, a gain of 5.03. The skier at 0.2 gains 1.53 with 0.3, and with 10 lands at a chance of 1.000 and loses 15.39. For the skier at 0.9 the step of 0.3 is again the best, and all others overshoot to the far side. The step that is best for the first skier ruins the second.</Prose>
<Prose>Let us be fair to the plain rule. With step 0.3 all three skiers do settle at the best habit, 0.518, if they repeat it often enough. The complaint is not that a fixed step always fails. It is that the safe size depends on where you are, and you learn it only afterwards.</Prose>
<Prose>Afterwards can be too late. In supervised learning a bad step spoils the network, but the data are still there for the next one. Here the damaged policy collects the next data. The skier at 1.000 now lies on the ice most of the time. And the slope carries the factor <M>{"p(1-p)"}</M>, which is almost 0, so 200 further steps do not bring them back. This is the lock-in described in <a href={gradients}>Policy Gradient Methods (REINFORCE, A2C)</a>.</Prose>
<Prose>The same thing happens when the action is an amount. Let a policy throw a dart at a mean, with a spread. Moving the mean by 0.1 hardly matters if the spread is 1. If the spread has shrunk to 0.01, the same 0.1 is ten spreads: a completely different set of throws. As a policy grows sure of itself, an equal change of the weights becomes a larger change of behaviour.</Prose>
<Prose>So the size of a step should be measured in behaviour, not in weights. How much change of behaviour is safe? To answer that, we need to know what the notes of the old skier can say about a skier who has never ridden.</Prose>

<H2>{"2. What the new policy earns"}</H2>
<Prose>Call the policy that collected the data <M>{"\\pi_{\\text{old}}"}</M> and the candidate <M>{"\\pi_{\\text{new}}"}</M>. The advantage <M>{"A_{\\text{old}}(s,a)"}</M> is the old skier’s opinion of an action: how much better it is to take <M>{"a"}</M> once and then carry on in the old way, compared with riding the old way throughout. For <M>{"p=0.2"}</M> the opinions are</Prose>
<Table caption="Advantages of the skier who rides fast one time in five" headings={['Place', 'With care', 'Fast']} rows={[['snow', '−0.324', '+1.297'], ['ice', '+0.779', '−3.114']]} />
<Prose>We also need to know how often each place is visited. Let <M>{"d_\\pi(s)=\\sum_t\\gamma^t P(S_t=s)"}</M> count the <strong>expected visits</strong> to <M>{"s"}</M>, where a visit at step <M>{"t"}</M> counts <M>{"\\gamma^t"}</M>. In a run that never ends the visits add up to <M>{"1/(1-\\gamma)"}</M>, here 10. The old skier has 9.58 visits to snow and 0.42 to ice. (The TRPO paper writes <M>{"\\rho"}</M> for these visits; other papers divide them by their sum.)</Prose>
<Prose>Now let the new skier ride fast half of the time. Score each of their choices with the <em>old</em> opinions. On snow, the average score is <M>{"0.5\\cdot(-0.324)+0.5\\cdot1.297=+0.486"}</M>; on ice it is <M>{"-1.168"}</M>. Multiply each by the number of visits the <em>new</em> skier makes. In the drawing, width is visits, height is the average score, and area is what a place adds.</Prose>
<IdentityFigure />
<Prose>The areas add up to +2.54. And <M>{"J(0.5)-J(0.2)=15.78-13.24=2.54"}</M>, the exact gain. That is no accident. It is the <strong>performance difference identity</strong>:</Prose>
<Equation label="Performance difference identity">{"\\begin{aligned}&J(\\pi_{\\text{new}})-J(\\pi_{\\text{old}})\\\\&=\\sum_s d_{\\text{new}}(s)\\sum_a\\pi_{\\text{new}}(a\\mid s)\\,A_{\\text{old}}(s,a)\\end{aligned}"}</Equation>
<Prose>In words: score the new skier’s choices with the old skier’s opinions, at the places the <em>new</em> skier reaches.</Prose>
<H3>{"Why it holds"}</H3>
<ol>
<li>For a given place and action, <M>{"A_{\\text{old}}(s,a)"}</M> is the average of <M>{"R+\\gamma v_{\\text{old}}(S')-v_{\\text{old}}(s)"}</M>.</li>
<li>Add these terms up along one ride of the <em>new</em> skier, with weights <M>{"\\gamma^t"}</M>. Each <M>{"v_{\\text{old}}(S_{t+1})"}</M> appears twice, once with <M>{"+\\gamma^{t+1}"}</M> and once with <M>{"-\\gamma^{t+1}"}</M>, and cancels. What stays is the discounted sum of the rewards, minus <M>{"v_{\\text{old}}(S_0)"}</M>.</li>
<li>Take the average over rides. The rewards give <M>{"J(\\pi_{\\text{new}})"}</M> and the last term gives <M>{"J(\\pi_{\\text{old}})"}</M>. The left side of the identity is there, and collecting the visits to each state gives the right side.</li>
</ol>
<Prose>It needs the same world and the same starts for both policies, bounded rewards, and <M>{"\\gamma<1"}</M> (or episodes that end after a finite time on average). It does not need the policies to be close. It also says more than the improvement theorem of <a href={planning}>Value Iteration & Policy Iteration</a>, which asks that no state gets worse: here one state may lose if others gain more.</Prose>
<Prose>There is one catch, and it is the reason for the rest of this lesson. The right side needs the visits of the new policy, and nobody has ridden with it yet.</Prose>

<H2>{"3. The best guess from old data"}</H2>
<Prose>We do have the visits of the old policy. So use those instead, and keep everything else:</Prose>
<Equation label="Surrogate">{"\\begin{aligned}L(\\pi_{\\text{new}})&=J(\\pi_{\\text{old}})\\\\&+\\sum_s d_{\\text{old}}(s)\\sum_a\\pi_{\\text{new}}(a\\mid s)A_{\\text{old}}(s,a)\\end{aligned}"}</Equation>
<Prose>This is the <strong>surrogate</strong>, a stand-in for the return that can be computed from old data. We call <M>{"L(\\pi_{\\text{new}})-J(\\pi_{\\text{old}})"}</M> the surrogate gain. What did the swap leave out? Take the extreme case, a skier who always rides fast.</Prose>
<MissingFigure />
<Prose>The surrogate promises a gain of 11.12. The truth is a loss of 15.39. The opinions are the same in both drawings, and so are the choices. The surrogate still counts 0.42 visits to ice, because that is what the old skier saw. In fact the new skier makes 6.43. The surrogate leaves out that <em>riding differently takes you to different places</em>.</Prose>
<Prose>And yet the surrogate is right close to the old policy. There it has the same value as the true return and the same slope: <a href={gradients}>the policy gradient theorem</a> says that the change of the visits contributes nothing to the slope at that point. In our world the surrogate is the straight line that touches the curve at the old habit. How far can you trust it?</Prose>
<SeeLab />
<Prose>At 0.4 the surrogate promises +2.78 and the truth is +2.13. Slide the new chance to the right and the two part; from 0.76 on they even disagree about the sign. Put the new chance on the old one and the gap closes. Change the old habit to 0.5, near the top of the hill, and the line is almost flat: there is little left to gain, and a long step in either direction costs a lot without any warning from the surrogate.</Prose>
<Prose>For a large problem nobody sums over all states. A sum over the old skier’s visits and choices is an average over the steps they really rode. A step taken by the old policy stands in for the new one if it is weighted by the ratio of the two chances, as in <a href={offPolicy}>On-Policy, Off-Policy & Importance Sampling</a>:</Prose>
<Equation label="Surrogate from samples">{"\\begin{aligned}\\text{gain}&\\approx\\frac1n\\sum_{t}(\\text{ratio}_t-1)\\,\\hat A_t,\\\\ \\text{ratio}_t&=\\frac{\\pi_{\\text{new}}(A_t\\mid S_t)}{\\pi_{\\text{old}}(A_t\\mid S_t)}\\end{aligned}"}</Equation>
<Prose>The estimates <M>{"\\hat A_t"}</M> come from <a href={advantages}>GAE</a>. Averaging over <M>{"n"}</M> steps, instead of adding up visits, divides the gain by a constant and changes no decision below. Common code, ours included, also leaves out the <M>{"\\gamma^t"}</M> in front of each step. That update need not be the gradient of any function; in some tasks it still is one. And whatever error is in <M>{"\\hat A_t"}</M> is in the surrogate too.</Prose>
<FlowCheck prompt="Does a high surrogate mean that the new policy is good?"><Prose>Only if the new policy visits the same places about as often as the old one. The surrogate judges new choices correctly, but at the old skier’s places.</Prose></FlowCheck>
<Prose>“Close to the old policy” is not yet a rule. Can we say how wrong the surrogate can be at a given distance?</Prose>

<H2>{"4. A floor under the truth"}</H2>
<Prose>First we need a measure of distance between two sets of choices. In one state, add up how much the chance of each action changes and take half: this is the <strong>total variation</strong> <M>{"\\text{TV}(s)"}</M>. From 0.2 to 0.26 it is 0.06. Schulman and others proved in the TRPO paper that the surrogate can never be too high by more than a penalty that grows with the square of the largest TV. Since <M>{"\\text{TV}^2\\le\\text{KL}"}</M>, the <a href={entropy}>KL divergence</a> can take its place:</Prose>
<Equation label="Improvement bound">{"\\begin{aligned}J(\\pi_{\\text{new}})&\\ge L(\\pi_{\\text{new}})-c_{\\text{pen}}\\,\\max_s\\text{KL}(s),\\\\ c_{\\text{pen}}&=\\frac{4\\gamma\\,A_{\\max}}{(1-\\gamma)^2}\\end{aligned}"}</Equation>
<Prose>Here <M>{"\\text{KL}(s)"}</M> is <M>{"\\text{KL}(\\pi_{\\text{old}}\\,\\|\\,\\pi_{\\text{new}})"}</M> in state <M>{"s"}</M>, and <M>{"A_{\\max}"}</M> is the largest size of an old advantage. The right side is a floor under the true return. Here it is for our skier, very close to the old habit. In such a narrow strip the surrogate and the true curve lie on top of each other; the dashed line is drawn along the middle of the solid one.</Prose>
<FloorFigure />
<Prose>The floor touches the true curve at the old habit, since there the KL is 0. So its highest point cannot be lower than <M>{"J(\\pi_{\\text{old}})"}</M>, and the true return there is at least as high as the floor. Move to the top of the floor, compute a new floor, and repeat: the return can never fall. (The same pattern, climbing a floor that touches the target, is behind the EM algorithm.)</Prose>
<Prose>The promise has conditions. The advantages must be exact, the top of the floor must be found exactly, the KL must be limited in <em>every</em> state, and both policies must live in the same world with the same start and <M>{"\\gamma<1"}</M>. And “never falls” does not mean “ends at the best”: with shared weights the climb can stop at a point that is not the highest.</Prose>
<Prose>Now look at the axis. The top of the floor is at 0.2020. For this small world <M>{"c_{\\text{pen}}=1{,}121"}</M>, and the guaranteed step moves the habit by 0.002, with a promised gain of 0.014 and a real one of 0.028. Repeating it takes 242 exact updates to reach 0.5. With <M>{"\\gamma=0.99"}</M> the factor <M>{"\\gamma/(1-\\gamma)^2"}</M> grows from 90 to 9,900, 110 times as large. The bound is true and shows what matters, but nobody can train with it.</Prose>
<H3>{"Deeper: where the slack comes from"}</H3>
<Prose>Write <M>{"\\bar A(s)=\\sum_a\\pi_{\\text{new}}(a\\mid s)A_{\\text{old}}(s,a)"}</M> for the average score of the new choices in <M>{"s"}</M>, the heights in our drawings, and <M>{"\\bar A_{\\max}"}</M> for the largest size among them. The error of the surrogate is <M>{"\\sum_s(d_{\\text{new}}-d_{\\text{old}})(s)\\,\\bar A(s)"}</M>. It is capped in three steps.</Prose>
<ol>
<li>It is at most the total change of the visits times <M>{"\\bar A_{\\max}"}</M>.</li>
<li>The visits cannot move much if the choices do not. From <M>{"d=\\text{start}+\\gamma P^{\\top}d"}</M> for both policies follows <M>{"d_{\\text{new}}-d_{\\text{old}}=\\gamma(I-\\gamma P_{\\text{new}}^{\\top})^{-1}(P_{\\text{new}}-P_{\\text{old}})^{\\top}d_{\\text{old}}"}</M>. The inverse can stretch a vector’s total size by at most <M>{"1/(1-\\gamma)"}</M>, and the change of <M>{"P"}</M> in a state is at most <M>{"2\\,\\text{TV}(s)"}</M>. So the total change of the visits is at most <M>{"\\tfrac{2\\gamma}{1-\\gamma}\\sum_sd_{\\text{old}}(s)\\,\\text{TV}(s)"}</M>. Dividing <M>{"d_{\\text{old}}"}</M> by its sum turns this into an <em>average</em> TV and one more factor <M>{"1/(1-\\gamma)"}</M>.</li>
<li>The old policy’s own average score is 0 in every state, so <M>{"\\bar A_{\\max}\\le2\\,\\text{TV}_{\\max}A_{\\max}"}</M>. With the average TV also replaced by the largest, the cap is <M>{"\\tfrac{4\\gamma A_{\\max}}{(1-\\gamma)^2}\\text{TV}_{\\max}^2"}</M>.</li>
</ol>
<Prose>Cap 2, with an average instead of a maximum, is the sharper form given by Achiam and others in the paper on constrained policy optimization (CPO). We will need it soon. How much does each step give away, for a move from 0.2 to 0.5?</Prose>
<ChainFigure />
<Prose>Cap 1 is almost tight. Cap 2 costs a factor of nearly 30. It allows for a world in which one different choice sends you somewhere else for good, while our ice lets the skier back. The last exchange, KL for TV², is loose as well: Pinsker’s inequality gives <M>{"\\text{TV}^2\\le\\text{KL}/2"}</M>, so the penalty could be halved.</Prose>
<Program file="promise_and_result.py" />
<Output file="promise_and_result.py" />
<Prose>The program uses the exact world in <a href={files + 'snow_ice.py'}><Id>snow_ice.py</Id></a>. So the safe step is far too small. What do people do instead?</Prose>

<H2>{"5. A budget for change"}</H2>
<Prose>TRPO keeps the idea of the bound and makes two swaps.</Prose>
<Prose><strong>Swap one: a limit instead of a penalty.</strong> The theoretical penalty gives tiny steps, and a hand-chosen weaker one is hard to set for many problems at once. So choose the largest surrogate among all policies whose KL stays within a limit <M>{"\\delta_{\\text{KL}}"}</M>. A limit has a meaning you can hold on to: so much change of behaviour per update, wherever the policy stands.</Prose>
<Prose><strong>Swap two: the average instead of every state.</strong> The bound limits the KL in each state. A large problem has too many states to list, so TRPO limits the average over the visited ones:</Prose>
<Equation label="TRPO problem">{"\\begin{aligned}&\\text{maximise the surrogate gain}\\\\&\\text{subject to}\\quad\\overline{\\text{KL}}(\\pi_{\\text{old}}\\,\\|\\,\\pi_{\\text{new}})\\le\\delta_{\\text{KL}}\\end{aligned}"}</Equation>
<Prose>The usual limit is 0.01. How much is that? For the skier, going from 0.2 to 0.26 costs <M>{"0.2\\ln\\tfrac{0.2}{0.26}+0.8\\ln\\tfrac{0.8}{0.74}=0.0099"}</M>. For the dart thrower, a shift of the mean by <M>{"m"}</M> at spread <M>{"\\sigma"}</M> costs <M>{"m^2/(2\\sigma^2)"}</M>: 0.005 for a shift of 0.1 at spread 1, but 50 at spread 0.01. That is the ruler section 1 asked for.</Prose>
<Prose>The order matters a little. <M>{"\\text{KL}(\\text{old}\\,\\|\\,\\text{new})"}</M> averages over the choices of the old policy, which we have. For tiny changes both orders agree.</Prose>
<Prose>What does the average give up? For this question let the skier have a separate habit for each place, both at 0.2 to begin with, and one budget for the two. Ice holds only 4% of the visits, so change there costs almost nothing. That is fine if the advantages are right. But 4% of the visits are also 4% of the evidence: among 50 steps drawn by these visits there is no ice at all in 12% of cases. Set the advantages on ice to “wrong”, which flips their sign, and compare the two kinds of limit.</Prose>
<BudgetLab />
<Prose>With the right advantages both limits do equally well at 0.05: +2.45 and +2.44. With the wrong sign on ice, the average limit lets the skier ride fast there with chance 0.547, a KL of 0.254, five times the budget, and most of the gain is lost: +0.46. The limit in every state stops at 0.344 and keeps +1.68. An average limits the total, not each state, and it is most generous where there is least evidence. With a limit of 0.001 every gain is small, and so are the differences.</Prose>
<H3>{"What is still guaranteed"}</H3>
<Prose>With the average form of the bound (cap 2 of section 4) and <M>{"\\text{TV}\\le\\sqrt{\\text{KL}/2}"}</M>, the exact solution of the TRPO problem satisfies</Prose>
<Equation label="Worst loss of one exact TRPO update">{"\\begin{aligned}&J(\\pi_{\\text{new}})-J(\\pi_{\\text{old}})\\\\&\\ge-\\frac{\\gamma\\sqrt{2\\delta_{\\text{KL}}}}{(1-\\gamma)^2}\\,\\bar A_{\\max}\\end{aligned}"}</Equation>
<Prose>It caps the loss. It no longer promises a gain. And the cap is no comfort: with <M>{"\\gamma=0.99"}</M> and a limit of 0.01 it is about 1,400 times <M>{"\\bar A_{\\max}"}</M>. So “TRPO guarantees improvement” is false for the algorithm that people run, although you will still read it: the documentation of one library described TRPO with “guaranteed monotonic improvement” when we looked (24 December 2026). The theorem holds for the penalty with the largest KL and exact advantages.</Prose>
<Prose>One more observation about when the danger is real. Suppose every state had weights of its own, every advantage were exact and the old policy visited every state. Then the best step for the surrogate could never lose. A state whose average score would be negative is better left alone, so all scores would be 0 or more, and by the identity of section 2 the return cannot fall. The skier loses because one habit serves both places. A network shares its weights among all states, and its advantages are estimates.</Prose>
<Program file="budget.py" />
<Output file="budget.py" />
<Prose>We have the problem. How do we find its best step when the policy has thousands of weights?</Prose>

<H2>{"6. The best step on an ellipse"}</H2>
<Prose>Stay close to the old weights and both parts become simple. The surrogate gain is nearly linear: <M>{"g^{\\top}x"}</M> for a step <M>{"x"}</M> with slope <M>{"g"}</M>. The average KL is 0 at the old weights and cannot be negative, so its slope is 0 too, and its first term is quadratic: <M>{"\\tfrac12x^{\\top}Fx"}</M>. The matrix <M>{"F"}</M> is the <strong>Fisher matrix</strong>, averaged over the visited states. It says how much behaviour changes in each direction of the weights. (<a href={second}>Second-Order Methods</a> derives it for one distribution.)</Prose>
<Prose>So we look for the point on an ellipse that lies furthest in the direction <M>{"g"}</M>. With one <a href={duality}>Lagrange multiplier</a> <M>{"\\nu"}</M> the condition is <M>{"g=\\nu Fx"}</M>, so the direction is <M>{"F^{-1}g"}</M>, the <strong>natural gradient</strong>, and the limit fixes the length:</Prose>
<Equation label="The quadratic step">{"x=\\sqrt{\\frac{2\\,\\delta_{\\text{KL}}}{g^{\\top}F^{-1}g}}\\;F^{-1}g"}</Equation>
<Prose>Let us do it by hand. Give the skier two weights: <M>{"w_1"}</M> is added to the logit (the input of the squashing function) everywhere, <M>{"w_2"}</M> only on ice. Both chances are 0.2, so <M>{"p(1-p)=0.16"}</M> in both places. The shares of the visits are 0.958 and 0.042. Weight <M>{"w_1"}</M> acts in all visits and <M>{"w_2"}</M> in 4.2% of them:</Prose>
<Equation label="Fisher matrix and slope of the two-weight skier">{"\\begin{aligned}F&=\\begin{pmatrix}0.1600&0.0067\\\\0.0067&0.0067\\end{pmatrix},\\\\ g&=(2.223,\\,-0.262)\\end{aligned}"}</Equation>
<Prose>Here <M>{"0.0067=0.042\\cdot0.16"}</M>. If you recompute <M>{"g"}</M>, note that it adds up over all visits, 10 in total, while <M>{"F"}</M> averages over them. A constant factor in <M>{"g"}</M> does not matter: the root in the step divides it out. Now <M>{"F^{-1}g=(16.2,\\,-55.1)"}</M>. Compare the two directions, each scaled to a predicted KL of 0.01.</Prose>
<EllipseFigure />
<Table caption="Two directions with the same predicted KL of 0.01" headings={['Direction', 'Fast on snow', 'Fast on ice', 'KL snow', 'KL ice', 'Average KL', 'Change in return']} rows={[['slope g', '0.263', '0.255', '0.0108', '0.0083', '0.0107', '+0.837'], [<>F<sup>−1</sup>g</>, '0.257', '0.103', '0.0089', '0.0408', '0.0102', '+1.056']]} />
<Prose>The plain slope hardly touches <M>{"w_2"}</M>, because ice is rare and its slope is small. As a result the skier rides faster on ice as well. The ellipse is long in the direction of <M>{"w_2"}</M>: changing it is cheap. Dividing by <M>{"F"}</M> asks for the most gain <em>per change of behaviour</em>, and the skier learns two different habits in one step. Notice the KL on ice, four times the budget. That is the average at work, this time for the good.</Prose>
<Prose>Multiply all advantages by 1,000 and the step stays the same: <M>{"g"}</M> grows, and the root divides it out again. The length comes from the limit alone.</Prose>
<Prose>But look at the averages in the table. They should be 0.01, and they are 0.0107 and 0.0102. We computed the step from a parabola. How far off can it be?</Prose>

<H2>{"7. Check before you keep it"}</H2>
<Prose>Return to one habit for both places. The parabola and the real KL agree for tiny steps. The drawing shows them along the computed step, where 1 is the full step. If the real KL is above the limit, the step is shortened to 0.8 of itself, then 0.64, and so on, and the first one within the limit is kept. Since the surrogate is a straight line in the chance, only the KL decides here.</Prose>
<CheckLab />
<Prose>From 0.05, upwards, with a limit of 0.05, the full step has 1.58 times the allowed KL, and the second try passes. Lower the old chance: at 0.02 the overshoot is larger still. The parabola is most wrong when a rare action is made common. Downwards it errs on the safe side, and the step is shorter than it could be. At 0.5 it is within 6% for every limit offered here.</Prose>
<Prose>TRPO therefore runs a <strong>line search</strong> with two tests on the real policy: the average KL is within the limit, <em>and</em> the surrogate gain is above 0. If ten tries fail, the old weights go back in, all of them, and the policy skips this update.</Prose>
<Prose>Why the second test? Because the surrogate is not a straight line in the weights either. Let a dart be aimed at 0 with spread 1, a mean of 0.05, and a reward of minus the squared distance. The slope says “to the left”. The step for a limit of 0.01 is 0.141 long and has exactly the allowed KL. It lands at −0.091, further away than before. At 0.8 of the step it is still worse, at 0.64 it is an improvement, and that one is kept.</Prose>
<Prose>What do both tests miss? Start at 0.47, with a limit of 0.05. The full step leads to 0.626, the KL is 0.0498, the surrogate gain is +0.47. Kept. The true return falls by 0.38. The tests compare the new policy with the old data. They cannot see where the new policy will go.</Prose>
<Program file="step_and_check.py" />
<Output file="step_and_check.py" />
<Prose>The last lines show what a limit costs. From 0.2 it takes 6 updates to pass 0.5, not 242. But from 0.9 it takes 8, while the plain step of 0.3 did most of that way in one. The limit slows down a bad fall and a good recovery alike. And near the top it does not come to rest: the budget stays the same however small the slope is, so the skier swings around the best habit.</Prose>
<H3>{"Deeper: the limit does not depend on the weights you chose, but the step does"}</H3>
<Prose>We described the policy by the logit of the chance. We could have used the chance itself. For very small steps both give the same new policy; that is the point of dividing by <M>{"F"}</M>. For real steps they differ: from 0.05 with a limit of 0.05, a step in the chance ends at 0.119, with 0.56 of the allowed KL, and a step in the logit at 0.183, with 1.58 times it. Checking the actual KL makes both safe. It does not make them equal.</Prose>

<H2>{"8. The whole update for a network"}</H2>
<Prose>Our CartPole policy has 1,282 weights, so <M>{"F"}</M> would have 1.6 million entries. The policy for the hopping robot in the paper has 4,806, and <M>{"F"}</M> 23 million. We never build it. <a href={second}>Conjugate gradient</a> solves <M>{"Fx=g"}</M> using only products <M>{"Fv"}</M>, and ten rounds are usually enough for a good direction. (For our two-weight skier two rounds are exact, as the output above shows.) A product is cheap: <M>{"F"}</M> is the slope of the slope of the KL, so</Prose>
<Equation label="Fisher-vector product">{"Fv=\\nabla_\\theta\\big[(\\nabla_\\theta\\overline{\\text{KL}})^{\\top}v\\big]"}</Equation>
<Prose>Differentiate the KL once, multiply by <M>{"v"}</M> to get one number, and differentiate again. This averages over <em>all</em> actions of the policy in each visited state, not only the drawn ones, and needs no reward.</Prose>
<LoopFigure />
<Prose>One addition is needed. If a policy is nearly certain in most states, or a weight has no effect, some directions change nothing and <M>{"F"}</M> cannot be inverted. So we solve with <M>{"F+c_{\\text{damp}}I"}</M> instead, with <strong>damping</strong> <M>{"c_{\\text{damp}}=0.1"}</M>. This does more than help the solver. The damped matrix also stands under the root, where it counts change that does not happen, so the predicted KL of the step falls below the limit. Watch for this in the output.</Prose>
<Program file="trpo.py" />
<Output file="trpo.py" />
<Prose>Read <Id>trpo_update</Id> from top to bottom: it is the drawing. As you read, note for every quantity whether it is computed before or after the weights move. In <Id>train</Id>, notice that the critic learns after the policy step. If it learned first, it would already have fitted these returns, and the advantages would shrink.</Prose>
<Prose>The advantages follow the mask rules of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>: an episode that <em>ended</em> has no next value; one that was <em>cut</em> at 500 steps, and a piece of data that simply <em>ran out</em>, keep theirs. <a href={files + 'test_trpo.py'}><Id>test_trpo.py</Id></a> compares the product <M>{"Fv"}</M> with an explicit matrix and with measured KLs, checks that a failed search restores every weight, and checks the masks.</Prose>
<Prose>A policy that chooses amounts needs only its own <Id>log_prob</Id> and <Id>kl</Id>: <Id>Aimer</Id> in the same file is a Gaussian policy, and the update does not change.</Prose>
<Prose>In practice many people use the version in SB3-Contrib. The names map one to one, with a few differences: it runs 15 rounds by default, requires the KL to be strictly below the limit, and computes it in the other order, KL(new ‖ old) (version 2.7.0).</Prose>
<CodeBlock filename="sb3_contrib_trpo.py" language="python" title="The same update from a library (not run here: the library is not installed on our machine)">{SB3}</CodeBlock>

<H2>{"9. Our CartPole, measured"}</H2>
<Prose>Section 1 said that a safe step size is hard to find when it is counted in weights. Is a limit on the KL easier to choose? We count how many settings of each kind work.</Prose>
<Prose>The world is our own CartPole, written from Gymnasium’s documented equations. A cart must keep a pole upright and earns one point per step; an episode is cut after 500 steps, so 500 is the most. Pushing at random earns 22 on average, and our 30 networks earn 23 on average before their first update (162 at most). A hand-made rule reaches 500 in every one of 1,000 episodes: add up the lean of the pole and 0.3 times its turning speed, plus small parts of the cart’s position (0.02) and speed (0.05), and push right if the sum is above 0. Without the two cart parts the rule still earns 500 every time; the lean alone or the turning speed alone is not enough (<a href={files + 'floors.py'}><Id>floors.py</Id></a>, <a href={files + 'floors.py.stdout.txt'}>its output</a>). The task is easy. It is here to compare settings, not to impress.</Prose>
<Prose>One arm is TRPO. The other takes a step of fixed size along the plain slope, with no optimiser such as Adam in between. Both use the same networks, critic, GAE and rollout settings: 20 updates of 2,048 steps. After the first update their data differ, because their policies do. We fixed the following before the first of these runs:</Prose>
<ul>
<li>The <strong>evaluation return</strong> is the average over 20 separate episodes in which the policy always takes its likelier action. A run <em>works</em> if this is at least 475 after the last update, the reward threshold that Gymnasium lists for CartPole-v1. A setting works if at least 8 of its 10 runs do.</li>
<li>The KL grows with the square of the step. So a factor of 10 in the limit is a factor of about 3.16 in the length of the step, and the two grids are spaced to match.</li>
<li>If a setting at the edge of a grid works, that side is extended until one fails. This happened once: TRPO’s 0.0001 was added.</li>
</ul>
<Prose>Each dot is one run.</Prose>
<RunsFigure />
<Prose>TRPO works with limits from 0.001 to 0.1 and fails at 0.0001 and at 1. That is a factor of 100 in the limit, or about 10 in the length of the step. The plain step works at one setting only, 1, and fails at both neighbours, a factor of 3.16 to either side. Too small a setting leaves too little time to learn in 20 updates. A large one is no better: with a limit of 1, only 3 of 10 runs work, and with a step of 10 also 3. A limit on the KL does not protect you from choosing it badly.</Prose>
<Prose>Then the best of the settings we tried in each arm ran on 20 fresh seeds. We chose it by the average of the four evaluations taken during a run, after updates 5, 10, 15 and 20, which rewards learning early as well as ending well. TRPO scores 475.1 and the plain step 268.5, both as interquartile means (the mean of the middle half of the runs). The difference is 206.6, with a 95% interval from 147.8 to 250.1. (This score averages four moments of a run. That 475.1 lies so close to the 475 a run needs at its end is a coincidence.) Of the TRPO runs 19 of 20 work, of the plain ones 7 of 20.</Prose>
<Prose>Look at that last number again. The same plain step passed our test with 8 of 10 before. Part of that was probably luck: a setting picked because it did best is likely to have been lucky, too. With ten runs, “8 of 10” is a rough measure, and this is why the final comparison uses fresh seeds.</Prose>
<Prose>What can we conclude? In this task, for 20 updates, TRPO works over a wider range of the settings we tried, so a good one is easier to find. We cannot say which part of it is responsible, because the direction, the rule for the length and the final check all differ between the arms. Nor is the result about plain steps with Adam, with a finer grid or with more updates. And one TRPO update costs more computing than one plain step.</Prose>
<H3>{"What the settings do to the KL"}</H3>
<KlFigure />
<Prose>The scale goes in powers of ten. With the plain step 1, the KL of one update ranges from 0.00016 to 0.23, a factor of over 1,000 for the same setting. In the first five updates its middle value is at most 0.001; from the thirteenth on it is mostly around 0.02. One step size, but the change of behaviour it causes grows as the policy changes. TRPO stays under its limit every time and mostly close to it.</Prose>
<Program file="compare.py" />
<Output file="compare.py" />
<Prose>The second table teaches how to read a log. Go from left to right.</Prose>
<ul>
<li><strong>Predicted against limit.</strong> At a limit of 0.01 the parabola predicts only 0.71 of the budget. The rest is damping, which counts change that does not happen. With damping 0.001 (the row “damp”) the prediction is 0.92.</li>
<li><strong>Actual against limit.</strong> With damping 0.1 the actual KL is 0.79 of the limit and no step had to be shortened. With damping 0.001 the full step is often too long: 105 of 200 updates were cut, and the actual KL ends at 0.74. Less damping did not mean a larger change. In no run did all ten tries fail.</li>
<li><strong>On the next states.</strong> The last KL is measured on the data that the new policy collects. It is usually smaller, but in 7% of the updates at limit 0.01 it is above the limit, once 2.3 times as high. The limit holds on the old data. Nothing holds it elsewhere.</li>
</ul>
<Prose>Two kinds of score appear in a log as well. The <strong>training return</strong> comes from the episodes in which the policy still draws its actions. In the ten runs with plain step 1 it ends between 175 and 395, while most evaluation returns are 500. The likelier action was already the right one; the policy was simply not sure of it yet. Say which of the two you report.</Prose>

<H2>{"10. Deeper: what was proved and what was found"}</H2>
<Prose>It helps to keep three things apart. <strong>Proved:</strong> the identity, and the bound for the penalised problem with exact quantities. <strong>Designed after the theory, not covered by it:</strong> the average limit, the sampled advantages, the quadratic step, the damping. <strong>Found by experiment:</strong> that this works well enough.</Prose>
<Prose>In the paper’s experiments one setting, a limit of 0.01, served all simulated robots. TRPO learned to hop and to walk where the natural gradient with a tuned fixed step did not, with five runs of each. (That comparison changes how the length is chosen and keeps the direction.) On seven Atari games the results were mixed, from one run per game. The authors also tried the limit in every state on a small task, cart-pole: it learned a little more slowly.</Prose>
<Prose>Later work adds perspective. Engstrom and others measured the KL during training and found that TRPO does hold its average limit; they also found that much of the lead reported for its successor PPO came from details of the code, not from the different kind of step. Shani and others showed that a version for tables, with a suitable changing step size, does converge to the best policy. That is a different algorithm from the one in this lesson.</Prose>
<Table caption="Settings in the paper and in released code (read 24 December 2026)" headings={['Source', 'KL limit', 'Damping', 'Rounds', 'Shorten by', 'Accepts a KL']} rows={[
  ['TRPO paper', '0.01', '—', '10', '—', 'up to the limit'],
  ['OpenAI Baselines', '0.001', '0.01', '10', '0.5', 'up to 1.5 times the limit'],
  ['Spinning Up', '0.01', '0.1', '10', '0.8', 'up to the limit'],
  ['SB3-Contrib 2.7.0', '0.01', '0.1', '15', '0.8', 'below the limit'],
]} />
<Prose>A dash means that we found no number in the parts of the paper we read. The code bases differ in the order of the KL, too: Spinning Up uses KL(old ‖ new) for listed actions and KL(new ‖ old) for Gaussian ones. For small limits this hardly matters, but it means that “limit 0.01” is not exactly the same rule everywhere. Two savings are common: <M>{"F"}</M> from a part of the steps only (a tenth in the paper, every fifth in Baselines), and in simulators that can be reset to any state, trying several actions from the same state, which the paper calls <em>vine</em>.</Prose>

<H2>{"11. When to use it, and what goes wrong"}</H2>
<Prose>TRPO suits problems where a collapse is expensive, where data can be collected afresh for every update, and where you want one setting with a meaning. Its costs are real. Each update needs about a dozen extra gradient passes and code that differentiates twice. Networks that share layers between policy and critic, and layers with random dropout, do not fit well: the KL of one part no longer describes the change of the whole, or changes by itself. Each batch is used for one policy step and thrown away.</Prose>
<Table caption="Symptoms and what to check" headings={['What you see', 'Likely cause', 'Check or repair']} rows={[
  ['Many searches fail', 'too few rounds, a noisy slope, or a limit far beyond the range of the parabola', 'measure what is left over, F x − g; lower the limit'],
  ['The same limit gives different results in two code bases', 'damping, the order of the KL, or the tolerance of the test differ', 'measure the KL in the same way for both, on the same states'],
  ['Good progress that slows to a crawl', 'the limit is spent on small corrections', 'raise the limit, or watch whether the policy has become nearly certain'],
]} />
<Prose>The question TRPO leaves behind is a practical one. Can an ordinary optimiser stay near the old policy without second derivatives, and use each batch more than once? <a href={ppo}>PPO (Proximal Policy Optimization)</a> starts there.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Three kinds of call — core"}</H3>
<Prose>A help desk agent either answers a call or passes it on. The old policy does each half of the time. Its advantage for answering is +1 for billing calls, +2 for delivery calls and −1.5 for technical calls; for passing on it is the opposite. The old visits are 6, 3 and 1. The new policy answers with chance 0.9, 0.6 and 0.6, and its visits are 5, 2 and 3. (a) What does the surrogate promise? (b) What is the true change? (c) Which kind of call causes most of the difference?</Prose>
<details><summary>Hint</summary><Prose>First find the average old advantage of the new choices for each kind of call. The visits only multiply it.</Prose></details>
<details><summary>Solution</summary><Prose>The averages are <M>{"0.9\\cdot1-0.1\\cdot1=0.8"}</M>, <M>{"0.6\\cdot2-0.4\\cdot2=0.4"}</M> and <M>{"-0.6\\cdot1.5+0.4\\cdot1.5=-0.3"}</M>. (a) <M>{"6\\cdot0.8+3\\cdot0.4-0.3=5.7"}</M>. (b) <M>{"5\\cdot0.8+2\\cdot0.4-3\\cdot0.3=3.9"}</M>, still a gain, although the technical calls got worse. (c) The change of visits times the averages: billing −0.8, delivery −0.4, technical −0.6. Most of the difference comes from billing. The new policy does well there and gets there less often. A surrogate can be too hopeful without any new danger, simply because good places are reached less.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. One step for a thrower — core"}</H3>
<Prose>A Gaussian policy has two weights, its mean and the logarithm of its spread. The spread is now 0.5, so <M>{"F=\\operatorname{diag}(4,2)"}</M>. The slope is <M>{"g=(2,1)"}</M> and the limit 0.03. (a) Find the step. (b) Compute the actual KL in both orders. (c) Which of the two would pass the test? Use <M>{"\\text{KL}(0\\,\\|\\,1)=\\ln\\tfrac{\\sigma_1}{\\sigma_0}+\\tfrac{\\sigma_0^2+(\\mu_0-\\mu_1)^2}{2\\sigma_1^2}-\\tfrac12"}</M>.</Prose>
<details><summary>Hint</summary><Prose><M>{"F"}</M> is diagonal, so dividing by it is done weight by weight. The new spread is <M>{"0.5\\,e^{x_2}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"F^{-1}g=(0.5,0.5)"}</M> and <M>{"g^{\\top}F^{-1}g=1.5"}</M>. The factor is <M>{"\\sqrt{0.06/1.5}=0.2"}</M>, so the step is (0.1, 0.1). (b) The mean moves by 0.1 and the spread grows to 0.5526. KL(old ‖ new) is <M>{"0.1+0.26/0.6107-0.5=0.0257"}</M>. KL(new ‖ old) is <M>{"-0.1+0.3154/0.5-0.5=0.0307"}</M>. (c) The first passes, the second does not. The same proposal is kept by one library and shortened by another. Neither is wrong; compare limits between code bases with care.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. What would the theory allow? — core"}</H3>
<Prose>With <M>{"\\gamma=0.95"}</M>, a candidate policy has <M>{"\\bar A_{\\max}=0.4"}</M> and a surrogate gain of 0.5. For which average KL does the floor of section 5, surrogate gain minus <M>{"\\gamma\\sqrt{2\\,\\overline{\\text{KL}}}\\,\\bar A_{\\max}/(1-\\gamma)^2"}</M>, reach exactly zero? What do you conclude about choosing <M>{"\\delta_{\\text{KL}}"}</M> with it?</Prose>
<details><summary>Hint</summary><Prose>Solve for the square root first.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\sqrt{2\\,\\overline{\\text{KL}}}=0.5\\cdot0.0025/(0.95\\cdot0.4)=0.00329"}</M>, so the average KL is <M>{"5.4\\cdot10^{-6}"}</M>. The usual limit of 0.01 is about 1,800 times larger. The floor cannot be used to choose the limit. The limit is a setting that you choose by experiment, and an update inside it carries no promise.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Three faults in ten lines — core"}</H3>
<Prose>A colleague wrote this search. It runs, never prints an error, and stops at the first or second try every time. Find the three faults, say what each one does, and give a test for each that would have found it.</Prose>
<CodeBlock filename="search_with_faults.py" language="python">{FAULTY}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of every quantity: with which weights was it computed? Then ask what the function returns if the loop never breaks.</Prose></details>
<details><summary>Solution</summary><Prose>(1) <Id>old</Id> is computed after the weights have moved. The ratio is then always 1 and the gain always 0, whatever the step. The second test always passes. <em>Test:</em> after a large step in the wrong direction, <M>{"-g"}</M>, the gain must be clearly negative. (2) The KL is the parabola’s. At the full step it equals the limit by construction, so the first test passes at once, or at the second try if rounding puts it a hair above. It says nothing about the new policy. <em>Test:</em> start from a policy with a rare action and a large limit; the KL measured from a saved copy of the old policy must equal the KL in the log. (3) If no try passes, the last one stays in the policy. <em>Test:</em> set the limit to a negative number, so that nothing can pass, and compare every weight with a copy made before.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two choices at once — deeper, code"}</H3>
<Prose>A cart now chooses a direction (three options) and a horn (on or off) in every step, independently, from one shared network. Which parts of <Id>trpo.py</Id> have to change, and how do the ratio, the KL and <M>{"F"}</M> change? Write the policy class, and check your <M>{"Fv"}</M> against measured KLs.</Prose>
<details><summary>Hint</summary><Prose>For independent choices the chance of the pair is a product. What does the logarithm do to it?</Prose></details>
<details><summary>Solution</summary><Prose>Only the policy class. The log-chances add, so the ratios multiply. The KLs of independent choices add. <M>{"F"}</M> is the slope of the slope of the KL, so it is the sum of the two Fisher matrices, taken in the same shared weights. <Id>trpo_update</Id> stays as it is. One limit now covers both choices together, so a large change of the horn leaves less room for the direction.</Prose><Program file="two_choices.py" /><Output file="two_choices.py" /></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Read four lines of a log — deeper"}</H3>
<Prose>Four separate updates, all with limit 0.01, damping 0.1 and at most ten tries. Say for each what most likely happened. One line cannot be decided from what it shows. Which one, and what would you measure next?</Prose>
<Table caption="Four updates" headings={['Line', 'Predicted KL', 'Actual KL', 'Tries refused', 'Surrogate gain', 'Return before', 'Return after']} rows={[['A', '0.0074', '0', '10', '0', '212', '205'], ['B', '0.0003', '0.0003', '0', '+0.0004', '488', '490'], ['C', '0.0091', '0.0236', '0', '+0.031', '160', '71'], ['D', '0.0077', '0.0081', '0', '+0.024', '240', '171']]} />
<details><summary>Hint</summary><Prose>Compare predicted with limit, then actual with limit, then the two returns. Ask whether the program did what it should before you ask whether the step was good.</Prose></details>
<details><summary>Solution</summary><Prose>A: every try was refused and the old weights went back. The return changed because it is measured on other episodes, not because the policy changed. That is a useful reminder of how noisy it is. B: the damping dominates. The policy is probably nearly certain, so <M>{"F"}</M> is small against <M>{"c_{\\text{damp}}I"}</M> and the step uses 3% of the budget. C: a KL of 0.0236 was accepted at the first try with a limit of 0.01. The test is missing, uses the predicted value, or has a wide tolerance. D cannot be decided. Both tests were applied and passed, yet the return fell. It may be noise, wrong advantages, or states the old data did not cover. Evaluate old and new policy on many separate episodes, and measure the KL on states visited by the new policy.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://spinningup.openai.com/en/latest/algorithms/trpo.html">Spinning Up, Trust Region Policy Optimization</a>. A short treatment of the practical algorithm with pseudocode and a readable implementation.</li>
<li><a href="https://arxiv.org/abs/2005.12729">Engstrom and others (2020), Implementation Matters in Deep Policy Gradients</a>. What happens to the KL during real training, and how much small code decisions matter.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1502.05477">Schulman, Levine, Moritz, Jordan and Abbeel (2015), Trust Region Policy Optimization</a>, version 5: identity, surrogate, theorem 1, the two swaps, the practical algorithm and the experiments quoted in section 10.</li>
<li>Kakade and Langford (2002), Approximately Optimal Approximate Reinforcement Learning, ICML: lemma 6.1 is the performance difference identity; theorem 4.1 is the first bound of this kind, for mixtures of policies.</li>
<li><a href="https://arxiv.org/abs/1705.10528">Achiam, Held, Tamar and Abbeel (2017), Constrained Policy Optimization</a>: the bound with the average TV and the worst loss of one exact update (section 5 of the paper). They write the KL in the other order; both bounds hold, because TV has no order.</li>
<li>Kakade (2001), A Natural Policy Gradient, NIPS: the Fisher matrix of a policy, averaged over visited states.</li>
<li><a href="https://arxiv.org/abs/1909.02769">Shani, Efroni and Mannor (2020), Adaptive Trust Region Policy Optimization</a>: convergence of a version for tables.</li>
<li>Code: <a href="https://github.com/openai/baselines/blob/master/baselines/trpo_mpi/trpo_mpi.py">OpenAI Baselines</a>, <a href="https://github.com/openai/spinningup/blob/master/spinup/algos/tf1/trpo/trpo.py">Spinning Up</a> and <a href="https://github.com/Stable-Baselines-Team/stable-baselines3-contrib/blob/v2.7.0/sb3_contrib/trpo/trpo.py">SB3-Contrib 2.7.0</a>; <a href="https://sb3-contrib.readthedocs.io/en/master/modules/trpo.html">SB3-Contrib’s TRPO page</a>. Read on 24 December 2026.</li>
<li><a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/">Gymnasium, Cart Pole</a>: equations and limits of the world in section 9; the reward threshold of 475 is in its registration file (version 1.2.0).</li>
<li><a href="/learn-code/trpo/data-provenance.md">About the data</a> and <a href="/learn-code/trpo/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: the return of a new policy equals the old return plus the old advantages of its choices, counted at the places the new policy visits. The surrogate counts them at the old places, so it is right nearby and wrong far away. A bound says how wrong it can be, but only allows tiny steps. TRPO replaces it by a limit on the average KL, a ruler for change of behaviour. It takes the step <M>{"F^{-1}g"}</M> scaled to that limit, then checks the real KL and the surrogate, and shortens or refuses. What it gives up on the way is the promise of improvement.</Prose>
<Prose>And the skier? From 0.2 to 0.26, a KL of 0.0099, the notes promise +0.83 and the truth is +0.78: a good step. At 0.4 they promise a third too much, and past 0.75 they promise a gain where there is a loss. So go a little faster, ride, write new notes, and ask again.</Prose>
<Prose>You have the essentials if you can, without the page: show why one step size on the weights is timid for one policy and ruinous for another; state the identity and check it on two states; say what the surrogate leaves out; name the conditions of the bound and what the average limit gives up; compute a step from <M>{"F"}</M> and <M>{"g"}</M>; and read a log line with limit, predicted KL, actual KL, gain and return. Given a new kind of policy, write its log-chance and KL, test <M>{"Fv"}</M> against measured KLs, and run the update.</Prose>
<Prose>Several lessons continue from here. <a href={ppo}>PPO (Proximal Policy Optimization)</a> tries to stay near the old policy with an ordinary optimiser, and shows when that fails. <a href={lesson('safe-rl-constrained-mdps')}>Safe RL & Constrained MDPs</a> adds a limit on a cost beside the limit on the KL. <a href={lesson('offline-rl-conservative-q-learning-cql')}>Offline RL & Conservative Q-Learning (CQL)</a> must stay near its data for good. In <a href={lesson('rlhf-reinforcement-learning-from-human-feedback', 'large-language-models')}>RLHF</a> a KL to a fixed reference model has a different job: it keeps a language model close to where it started, not to its last update.</Prose></section>
</div> };
