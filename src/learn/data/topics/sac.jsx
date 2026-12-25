import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BackupFigure, CostFigure, DrawFigure, HumpsFigure, MapFigure, NetworksFigure, OneStateFigure, PotFigure, SlopeFigure, SquashFigure, StackFigure } from '../../components/lesson-labs/sac-reading-flow/SacFigures.jsx';
import { SquashLab, SupperLab, TemperatureLab } from '../../components/lesson-labs/sac-reading-flow/SacLabs.jsx';
import { PendulumRuns, RoomsRuns } from '../../components/lesson-labs/sac-reading-flow/SacRuns.jsx';
import { Table } from '../../components/lesson-labs/sac-reading-flow/SacShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/sac/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const ddpg = topic('ddpg-td3-continuous-action-spaces'), policyGradient = topic('policy-gradient-methods-reinforce-a2c'), iteration = topic('value-iteration-policy-iteration'), contracts = topic('rl-environment-contracts-termination-evaluation'), entropyLesson = topic('entropy-cross-entropy-kl-divergence'), vae = topic('vae-elbo'), flows = topic('normalizing-flows-realnvp-glow-neural-ode'), duality = topic('convex-duality-lagrangian-methods-kkt-conditions'), dqn = topic('dqn-rainbow-extensions'), ppo = topic('ppo-proximal-policy-optimization');

export default { title: 'SAC (Soft Actor-Critic) & Maximum Entropy RL', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sac-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Bellman backups and why repeating them settles, as in Value Iteration & Policy Iteration; random policies and the entropy bonus in a loss, as in Policy Gradient Methods (REINFORCE, A2C); an actor that climbs a critic, tanh limits and the smaller of two critics, as in DDPG, TD3 & Continuous Action Spaces; entropy and KL divergence, as in Entropy, Cross-Entropy & KL Divergence.">Learn what changes when a policy is paid for keeping its choices open. Compute soft values by hand, build the random actor of SAC with its log-probabilities, and let the temperature set itself.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the sentence below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 9, 11 and 12, and skip every part marked “Deeper”. Section 10 compares papers and programs and can wait.</Prose>

<Prose>A cook can make a soufflé or a stew. The soufflé tastes a little better, but at each step only one of four moves saves it. With the stew, any of the four moves will do. Told to make the best supper, the cook takes the soufflé every time. Now we say: make a good supper, <em>and</em> keep your choices open while you cook. What should the cook choose now? And with a pot that is ready to serve, will such a cook ever stop stirring?</Prose>

<H2>{"1. Paid for open choices"}</H2>
<Prose>We made this kitchen up, so that every number can be computed. Each dish takes two steps after the menu, and every step costs 1. The soufflé brings 10 when it is served, the stew 9. A wrong move with the soufflé ends the evening with nothing more. The discount <M>{"\\gamma"}</M> is 0.9: a reward that comes <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much.</Prose>
<MapFigure />
<Prose>In the usual sense the soufflé is worth 5.39 at the menu and the stew 4.58. That is the <strong>ordinary</strong> return.</Prose>
<Prose>How do we pay for open choices? By <strong>entropy</strong>, the average of minus the logarithm of the chances. It is 0 when one action is certain and <M>{"\\log 4 = 1.386"}</M> when four actions are equally likely; <a href={entropyLesson}>Entropy, Cross-Entropy & KL Divergence</a> has the details. Add it to the reward of every step, and you have the goal of <strong>maximum entropy reinforcement learning</strong>:</Prose>
<Equation>{"\\begin{aligned}J_{\\text{soft}}(\\pi) = \\mathbb{E}\\Big[\\sum_{t} \\gamma^t \\big( & R_{t+1} \\\\ + \\; & \\tau_{\\text{ent}}\\, H(\\pi(\\cdot \\mid S_t))\\big)\\Big]\\end{aligned}"}</Equation>
<Prose>The number <M>{"\\tau_{\\text{ent}}"}</M> is the <strong>temperature</strong>. It says how much reward one unit of entropy is worth. (Papers write <M>{"\\alpha"}</M>.) The whole sum is the <strong>soft return</strong>. We call the policy with the highest soft return the <em>best soft policy</em>, never just “best”.</Prose>
<Prose>This is not the entropy bonus that you know from <a href={policyGradient + '#10-deeper-an-entropy-bonus'}>Policy Gradient Methods</a>. There the bonus stands in the loss, and each state is pushed towards more randomness on its own. Here the bonus is part of the return, so a choice now is also judged by the choices it leaves for later. Three cooks at temperature 0.5 show the difference:</Prose>
<Table caption="Three cooks at temperature 0.5" headings={['Cook', 'Chance of the soufflé', 'Ordinary return', 'Soft return']} rows={[['best ordinary', '1', '5.390', '5.390'], ['now only: random at each choice, by ordinary values', '0.835', '5.256', '5.676'], ['best soft', '0.321', '4.840', '5.959']]} />
<Prose>The second cook spreads its bets at the menu, but still favours the soufflé. It does not see that the stew leaves two more free choices on the way. The third cook does, and takes the stew two times out of three.</Prose>
<StackFigure />
<Prose>When does the cook change sides? The soufflé’s steps have one sensible move each, so at low temperature almost nothing is added to its 7.1 after the menu. The stew’s steps add <M>{"\\log 4"}</M> now and 0.9 times <M>{"\\log 4"}</M> one step later. Both are equal when <M>{"7.1 = 6.2 + 1.9\\,\\tau_{\\text{ent}} \\log 4"}</M>, at the temperature 0.342.</Prose>
<Prose>So far the numbers fell from the sky. How is a soft value computed?</Prose>

<H2>{"2. The soft backup"}</H2>
<Prose>Take one state with the action values <M>{"q(a)"}</M>. We want the chances <M>{"\\pi(a)"}</M> that make value plus entropy as large as possible:</Prose>
<Equation>{"\\sum_a \\pi(a)\\,\\big(q(a) - \\tau_{\\text{ent}} \\log \\pi(a)\\big)"}</Equation>
<Prose>No calculus is needed. Define a number and a policy:</Prose>
<Equation>{"\\begin{aligned}V &= \\tau_{\\text{ent}} \\log \\sum_a e^{q(a)/\\tau_{\\text{ent}}} \\\\ p(a) &= e^{(q(a) - V)/\\tau_{\\text{ent}}}\\end{aligned}"}</Equation>
<Prose>The <M>{"p(a)"}</M> are positive and sum to 1, because <M>{"V"}</M> was chosen for that. Now solve the second line for <M>{"q(a) = V + \\tau_{\\text{ent}} \\log p(a)"}</M> and put it into the sum:</Prose>
<Equation>{"\\begin{aligned}&\\sum_a \\pi(a)\\big(V + \\tau_{\\text{ent}} \\log p(a) - \\tau_{\\text{ent}} \\log \\pi(a)\\big) \\\\ &\\quad = V - \\tau_{\\text{ent}}\\, \\text{KL}(\\pi \\,\\|\\, p)\\end{aligned}"}</Equation>
<Prose>A KL divergence is never negative, and it is 0 only if the two policies are equal. So the best soft policy in this state is <M>{"p"}</M>, and what it earns is <M>{"V"}</M>. We call <M>{"V"}</M> the <strong>soft maximum</strong>. (Put a trusted policy in the place of the even one, and the same steps give the policy that a language model is trained toward: <a href={topic('learning-from-comparisons-reward-models-kl-control-over-optimization', '#4-earn-but-stay-near')}>Learning from Comparisons: Reward Models, KL Control & Over-Optimization</a>.) It lies above the largest value, by at most <M>{"\\tau_{\\text{ent}} \\log K"}</M> for <M>{"K"}</M> actions.</Prose>
<Prose>The numbers of this section and the next two come from <a href={files + 'supper.py'}>supper.py</a>. Try it with the values 3, 2, 0 and temperature 1. The sum of the exponentials is 20.09 + 7.39 + 1 = 28.47, and its logarithm is 3.349.</Prose>
<OneStateFigure />
<Prose>The chance of an action falls with the distance of its value from the top, measured in temperatures. Hot: nearly even. Cold: nearly certain.</Prose>
<Prose>Now several steps. A convention first, since definitions vary. Our <M>{"q^{\\text{soft}}(s,a)"}</M> leaves out the entropy of the state where <M>{"a"}</M> is chosen and counts that of all later ones. The state value counts it:</Prose>
<Equation>{"\\begin{aligned}v^{\\text{soft}}_\\pi(s) = \\sum_a \\pi(a \\mid s)\\big(&q^{\\text{soft}}_\\pi(s,a) \\\\ &- \\tau_{\\text{ent}} \\log \\pi(a \\mid s)\\big)\\end{aligned}"}</Equation>
<Prose>In a text that pays the entropy together with the reward, <M>{"q"}</M> is larger by <M>{"\\tau_{\\text{ent}} H"}</M>. That is the same for all actions of a state, so their order does not change.</Prose>
<Prose>The Bellman backup keeps its shape. Only what comes from the next state is new. For a given policy it is the value above; for the best soft policy it is the soft maximum:</Prose>
<Equation>{"\\begin{aligned}(\\mathcal{B}^{\\text{soft}}_\\pi Q)(s,a) &= \\mathbb{E}\\big[R + \\gamma (1 - \\text{terminated})\\, V_\\pi(S')\\big] \\\\ V_\\pi(s') &= \\textstyle\\sum_{a'} \\pi(a' \\mid s')\\big(Q(s',a') \\\\ &\\qquad\\quad - \\tau_{\\text{ent}} \\log \\pi(a' \\mid s')\\big) \\\\[6pt] (\\mathcal{B}^{\\text{soft}}_* Q)(s,a) &= \\mathbb{E}\\big[R + \\gamma (1 - \\text{terminated})\\, V_*(S')\\big] \\\\ V_*(s') &= \\tau_{\\text{ent}} \\log \\textstyle\\sum_{a'} e^{Q(s',a')/\\tau_{\\text{ent}}}\\end{aligned}"}</Equation>
<BackupFigure />
<Prose>In the kitchen we can work backwards at temperature 0.5. The last stew step has four moves worth 8, so its soft value is 8.693. One step earlier each move is worth −1 + 0.9 · 8.693 = 6.824, and the soft value is 7.517. At the menu the stew is worth −1 + 0.9 · 7.517 = 5.765 against 5.390. The soft maximum of the two is 5.959, and the chances are 0.321 and 0.679, as in the table.</Prose>
<Prose>Does repeating the backup settle, when there is no last step? Yes, for the reason given in <a href={iteration}>Value Iteration & Policy Iteration</a>. There the maximum moves by no more than its inputs do. The soft maximum has the same property: its slopes are the chances <M>{"p(a)"}</M>, which sum to 1. So each backup shrinks the largest error by the factor <M>{"\\gamma"}</M>. This needs <M>{"\\gamma < 1"}</M>, bounded rewards and a finite number of actions. For amounts the sum becomes an integral, and a bounded range of actions keeps the entropy from growing without limit.</Prose>
<Prose><strong>Soft policy iteration</strong> alternates two steps: compute the soft values of the present policy, then replace the policy by <M>{"e^{q/\\tau_{\\text{ent}}}"}</M>, scaled to sum to 1. The identity above says that the second step cannot lower the soft value. In the kitchen, from an even policy:</Prose>
<Table caption="Soft policy iteration at temperature 0.5" headings={['Round', 'Chance of the soufflé', 'Soft value of the menu', 'Ordinary value']} rows={[['0, even policy', '0.500', '2.813', '1.492'], ['1', '0.000', '5.765', '4.580'], ['2', '0.214', '5.944', '4.753'], ['3', '0.321', '5.959', '4.840']]} />
<Prose>After one round the soufflé has almost vanished, because it was judged with a clumsy hand that ruins it three times out of four. It comes back when the hand is better. This is why the policy and the values must take turns. In a table, with exact values, the process reaches the best soft policy; for networks we know of no proof.</Prose>
<FlowCheck prompt="The stew’s four moves are really the same move under four names. What happens to the best soft cook if the names are merged into one?"><Prose>At temperature 0.5 the chance of the soufflé goes from 0.321 to 0.835. With two names it is 0.607, with eight 0.126. The bonus counts names, not real differences. An ordinary learner does not care how many buttons do the same thing. This one does, so look at the list of actions before you use entropy.</Prose></FlowCheck>
<Prose>The new cook earns more soft return. What does it give up?</Prose>

<H2>{"3. What it costs to stay open"}</H2>
<Prose>The guests taste only the ordinary return. Below, the solid line is what they get from the best soft cook.</Prose>
<CostFigure />
<Prose>At temperature 0.1 the loss is 0.003, at 0.2 it is 0.127, at 0.5 it is 0.550, and at 2 it is 0.771. The soft return looks better and better all the while. <strong>Never compare soft returns of different temperatures, and never report a soft return as the score.</strong></Prose>
<SupperLab />
<Prose>Set the stew moves to 1. Now nothing stays open later, and the two cooks nearly agree. Go back to 4 and the best soft cook leaves the soufflé long before the other one does.</Prose>
<p className="sac-deeper"><strong>Deeper: a bound.</strong> Let the best soft policy have the ordinary value <M>{"v"}</M>, and let <M>{"v_*"}</M> be the best ordinary value. The bonus adds between 0 and <M>{"\\tau_{\\text{ent}} \\log K / (1-\\gamma)"}</M> to any policy, and on the soft score the soft policy is ahead of every other. So <M>{"0 \\le v_* - v \\le \\tau_{\\text{ent}} \\log K / (1-\\gamma)"}</M>. In the kitchen at temperature 0.5 this allows a loss of 6.93, and the real one is 0.55, since the evening is short. The bound also shows that the loss goes to 0 with the temperature. Geist and colleagues prove it for a whole family of such bonuses.</p>
<Prose>Why pay this at all? The reasons do not have equal support.</Prose>
<ul>
<li><strong>Learning.</strong> A policy that stays random goes on trying things, and its size of randomness can differ from state to state. That it helps on hard control tasks is reported from experiments, those of SAC’s authors first of all.</li>
<li><strong>Several good ways.</strong> In a table the policy <M>{"e^{q/\\tau_{\\text{ent}}}"}</M> keeps every good way open. Section 6 shows what is left of this when the actor is a bell curve.</li>
<li><strong>Robustness.</strong> Eysenbach and Levine prove that the maximum entropy goal is a lower bound for a goal with certain disturbances, for a reward that is changed in a pessimistic way. The set of disturbances follows from the theory; you do not choose it.</li>
</ul>
<Prose>“The best policy must be random” is not on the list. If the state is fully seen, some policy without dice is always best for the ordinary return.</Prose>
<Prose>The supper ended by itself after three steps. What if the cook decides when it ends?</Prose>

<H2>{"4. The bonus stops when the episode stops"}</H2>
<Prose>A pot is ready. The cook has four actions: serve, which brings 1 and ends the evening, or one of three ways to stir on, which costs 0.2 and changes nothing. An ordinary cook serves at once.</Prose>
<PotFigure />
<Table caption="The best soft cook at the pot, γ = 0.9" headings={['Temperature', 'Chance to serve now', 'Moves on average', 'Ordinary return']} rows={[['0', '1', '1', '1.000'], ['0.1', '0.853', '1.2', '0.949'], ['0.2', '0.391', '2.6', '0.595'], ['0.3', '0.113', '8.9', '−0.321'], ['0.5', '0.006', '156', '−1.818']]} />
<Prose>Each round of stirring pays the bonus once more, and the end pays nothing. So the bonus is a wage for not ending. This cook always serves in the end, since every action keeps some chance. But it soon serves only if stirring on costs more than its open choices are worth. A longer view makes it worse: with <M>{"\\gamma = 0.99"}</M> and temperature 0.2 it takes 209 moves on average, and with 0.3 more than <M>{"10^{17}"}</M>. In practice that is never.</Prose>
<Prose><strong>In the formula.</strong> An ended episode has no later choices, so it has neither a later value nor a later entropy. The factor <M>{"(1 - \\text{terminated})"}</M> stands in front of both. Take the reward −1, the discount 0.9, a next value of 5.5, <M>{"\\log \\pi = 0.8"}</M> at the next action, and temperature 0.5:</Prose>
<ul>
<li>The task goes on, or only a time limit cut it: −1 + 0.9 · (5.5 − 0.5 · 0.8) = 3.59.</li>
<li>The task has ended: −1.</li>
<li>Wrong, with the entropy left outside the factor: −1 − 0.9 · 0.5 · 0.8 = −1.36.</li>
</ul>
<Prose><a href={contracts}>RL Environment Contracts, Termination & Evaluation</a> explains why an end and a cut must be stored apart.</Prose>
<Prose><strong>The zero point.</strong> If the entropy were the same in every state, the bonus would be a constant added to every reward. In a task without end such a constant changes no ranking. In a task that can end, it can. The bonus is seldom constant, though. Entropy that differs between states changes the ranking even in a task without end; the two dishes have shown how.</Prose>
<Prose>Yu and colleagues found this in larger tasks: in some of them the entropy inside the value makes the agent avoid the end. They propose two repairs. One keeps the entropy in the actor’s loss and drops it from the critic’s target. The other subtracts its running mean. Both change the goal that is learned, so say which one you use.</Prose>
<Prose>So far a choice was a button. The real use of SAC is with amounts: a force, an angle. What is the entropy of an amount?</Prose>

<H2>{"5. Random amounts within limits"}</H2>
<Prose>For an amount, chances become a density, and entropy is still the average of <M>{"-\\log \\pi(a)"}</M>. An even draw over a stretch of width <M>{"w"}</M> has the density <M>{"1/w"}</M>, so its entropy is <M>{"\\log w"}</M>. Width 2, the whole range from −1 to 1, gives 0.693. Width 1 gives 0. Width 0.37 gives −1. <strong>The entropy of an amount can be negative</strong>, and nothing is wrong with that: it says “narrower than one unit”.</Prose>
<Prose>It also depends on the unit. Write the same actions on a scale from −2 to 2, and every entropy grows by <M>{"\\log 2"}</M> for each action number, although nothing has changed in the behaviour.</Prose>
<Prose>For the bonus of section 4 this has a consequence. With negative entropy the bonus is no wage for going on but a fine. Then the agent may end <em>too early</em>.</Prose>
<Prose><strong>The squash.</strong> SAC’s actor is a network with two outputs for each action number, a centre <M>{"m_\\theta(s)"}</M> and a spread <M>{"\\sigma_\\theta(s)"}</M>. It draws from a bell curve and squeezes the draw into the limits, as in <a href={ddpg}>DDPG, TD3 & Continuous Action Spaces</a>:</Prose>
<Equation>{"\\begin{aligned}u &= m_\\theta(s) + \\sigma_\\theta(s)\\,\\xi, \\qquad \\xi \\sim \\mathcal{N}(0, 1) \\\\ a &= a_{\\max} \\tanh(u)\\end{aligned}"}</Equation>
<Prose>To compute the entropy we need the density of <M>{"a"}</M>, not that of <M>{"u"}</M>. Watch equal steps of <M>{"u"}</M> on their way through tanh.</Prose>
<SquashFigure />
<Prose>Near the limits, equal steps of <M>{"u"}</M> become thin slices of <M>{"a"}</M>. The same chance on less room means more density. The slope of tanh says how much thinner a slice gets, and the density is divided by it. (<a href={flows}>Normalizing Flows</a> has the general rule.) In logarithms, summed over the action numbers:</Prose>
<Equation>{"\\begin{aligned}\\log \\pi(a \\mid s) = \\sum_i \\big[&\\log \\mathcal{N}(u_i;\\, m_i, \\sigma_i) \\\\ &- \\log a_{\\max} - \\log(1 - \\tanh^2 u_i)\\big]\\end{aligned}"}</Equation>
<Prose>By hand, with <M>{"m = 0.5"}</M>, <M>{"\\sigma = 0.6"}</M>, <M>{"a_{\\max} = 1"}</M> and the draw <M>{"u = 1.2"}</M>: the action is 0.834. The bell curve gives the log-density −1.089. The slope is <M>{"1 - 0.834^2 = 0.305"}</M>, with logarithm −1.187. So <M>{"\\log \\pi = -1.089 + 1.187 = 0.099"}</M> before rounding, a density of 1.104. Without the correction it would be 0.337, three times too small.</Prose>
<Prose>Is the formula right? A density must have the area 1. For nine pairs of <M>{"m"}</M> and <M>{"\\sigma"}</M> we integrated it and found 1 to eight digits. And two million draws, sorted into 20 bars, agree with it to 0.004.</Prose>
<SquashLab />
<Prose>Leave <M>{"m"}</M> at 0 and raise <M>{"\\sigma"}</M>. The entropy grows up to 0.684 at <M>{"\\sigma = 0.87"}</M>, just under the 0.693 of an even draw, and then it falls. Beyond that point more spread in <M>{"u"}</M> only piles the actions up at the two limits. So a large <M>{"\\sigma"}</M> does not mean a random action.</Prose>
<p className="sac-deeper"><strong>Deeper: three “middles”.</strong> For <M>{"m = 1"}</M> and <M>{"\\sigma = 0.5"}</M> the centre <M>{"\\tanh(m)"}</M> is 0.762, the average action is 0.689, and the highest density is at 0.895. SAC is usually evaluated without dice, with <M>{"\\mu(s) = a_{\\max}\\tanh(m_\\theta(s))"}</M>. That is a convention. It is neither the average nor the likeliest action, and the first paper calls it an approximation.</p>
<Prose><strong>A trap in the arithmetic.</strong> Far out, <M>{"\\tanh^2 u"}</M> is so close to 1 that a 32-bit number cannot tell the difference. Some programs, Stable-Baselines3 among them, add a small constant inside the logarithm, 0.000001. That avoids the crash, and hides something else.</Prose>
<SlopeFigure />
<Prose>The correction’s slope is what brings a stuck action back. At <M>{"u = 8"}</M> it should be −2.00. With the constant it is −0.65, and at 10 it is 0. A safe form follows from <M>{"1 - \\tanh^2 u = 4/(e^u + e^{-u})^2"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\log(1 - \\tanh^2 u) = 2\\big(&\\log 2 - u \\\\ &- \\text{softplus}(-2u)\\big)\\end{aligned}"}</Equation>
<Prose>with <M>{"\\text{softplus}(x) = \\log(1 + e^x)"}</M>. It needs <M>{"u"}</M>, so keep <M>{"u"}</M> beside the action. Getting it back from a stored <M>{"a"}</M> loses the digits that you wanted to save.</Prose>
<Program file="squashed_gaussian.py" />
<Output file="squashed_gaussian.py: output">{`by hand: u 1.2, m 0.5, sigma 0.6: a 0.8337, bell curve -1.0887, correction -1.1874, log pi 0.0987, density 1.104 (without the correction 0.337)

area under nine densities: at most 2e-09 away from 1
2,000,000 draws in 20 bars: density off by at most 0.0036

  u     exact      direct, 32 bit   + 0.000001   safe, 32 bit
  3     -4.619        -4.619        -4.619        -4.619
  7    -12.614       -12.610       -12.348       -12.614
  8    -14.614       -14.556       -13.426       -14.614
 10    -18.614          -inf       -13.816       -18.614
 20    -38.614          -inf       -13.816       -38.614

entropy of the squashed action, m = 0
  sigma 0.05: -1.579,  sigma 0.1: -0.894,  sigma 0.3: 0.129,  sigma 0.5: 0.500,  sigma 0.874: 0.684,  sigma 1: 0.670,  sigma 2: -0.001,  sigma 3: -1.096
  largest: 0.6836 at sigma 0.874; an even draw has log 2 = 0.6931
an even draw over a stretch of width w has entropy log w: 0 -> 1.000, -1 -> 0.368, -2 -> 0.135, -3 -> 0.050

m 1, sigma 0.5: centre tanh(m) 0.762, average action 0.689, highest density at 0.895`}</Output>
<Prose>Now the actor can act and can say how likely its action was. How should it learn?</Prose>

<H2>{"6. The actor’s step"}</H2>
<Prose>For a given critic, the best soft policy in a state is <M>{"e^{Q/\\tau_{\\text{ent}}}"}</M>, scaled to the area 1. For amounts the scale is an integral over all actions, and drawing from such a curve is hard. So SAC takes a <strong>stand-in</strong>: among all squashed bell curves, the one with the smallest KL divergence to it. By the identity of section 2 this is the same as raising</Prose>
<Equation>{"\\mathbb{E}\\big[Q(s, a) - \\tau_{\\text{ent}} \\log \\pi_\\theta(a \\mid s)\\big]"}</Equation>
<Prose>with <M>{"a"}</M> drawn from <M>{"\\pi_\\theta"}</M>. The unknown scale is part of <M>{"V"}</M>, which does not depend on <M>{"\\theta"}</M>, so it drops out.</Prose>
<Prose>The action is random. How does a slope get through a draw? Put the randomness outside. With <M>{"\\xi"}</M> held fixed, <M>{"a"}</M> is a smooth function of <M>{"m"}</M> and <M>{"\\sigma"}</M>, and the chain rule works. <a href={vae}>VAE & ELBO</a> uses the same trick. The programs for this section and the next are in <a href={files + 'one_decision.py'}>one_decision.py</a>. Take one decision, an amount of salt, with the value <M>{"Q(a) = 1 - 2(a - 0.3)^2"}</M>, and follow one draw at temperature 0.2.</Prose>
<DrawFigure />
<Prose>For <M>{"m"}</M>: the slope of <M>{"Q"}</M> at 0.604 is −1.217, times the slope of tanh, 0.635, is −0.773. The correction adds −0.242: it pulls away from the limit. For <M>{"\\log\\sigma"}</M> the sum −1.015 counts <M>{"\\sigma\\xi = 0.5"}</M> times, and the entropy adds its steady +0.2: more spread, please. One draw is only one opinion. The mean of two million draws is 0.513 and −0.397, and the exact slopes are 0.514 and −0.398.</Prose>
<p className="sac-deeper"><strong>Deeper: against the score.</strong> A policy gradient could do the same job without a slope of <M>{"Q"}</M>. For one action number the two are equally noisy here: one estimate for <M>{"m"}</M> has the spread 1.32 by the score and 1.29 through the draw. If the value is a sum over 4 or 16 action numbers, the score’s spread grows to 1.91 and 3.37. Through the draw it stays at 1.29, because each number hears only its own slope. What it needs is a critic that can be differentiated.</p>
<Prose><strong>One hump only.</strong> Suppose there are two good amounts, at 0.6 and at −0.6, and the right one is a little better. The free policy <M>{"e^{Q/\\tau_{\\text{ent}}}"}</M> keeps both. A bell curve cannot. The score here is value plus temperature times entropy.</Prose>
<HumpsFigure />
<Prose>At temperature 0.1 the stand-in ends on the right hump, on the left one (score 0.690), or spread over both and the bad middle. The start decides. At 0.4 all three starts end in the wide one. “SAC keeps several solutions open” is true of the best soft policy, and not of its usual actor.</Prose>
<Prose>The actor climbs a critic, and critics are wrong in places. Who protects this actor from false tops?</Prose>

<H2>{"7. Two critics and a random actor"}</H2>
<Prose><a href={ddpg}>DDPG, TD3 & Continuous Action Spaces</a> shows that an actor finds the places where its critic is too high, and that the smaller of two critics removes disagreement, not error. SAC uses the smaller of two as well. But its actor is random, so there is a new question: what does the temperature do to the climb?</Prose>
<Prose>Back to the salt, but the critic now has to learn from 30 noisy tastings. We fit a second critic too, and let the policy be <M>{"e^{Q/\\tau_{\\text{ent}}}"}</M> exactly, so that nothing depends on how well an actor was trained. Over 2,000 fresh sets of tastings we ask: by how much is the value in the target too high?</Prose>
<Table caption="Value used minus truth, tastings with noise 1; standard error at most 0.014" headings={['Temperature', 'One critic', 'Smaller of two, same tastings', 'Smaller of two, own tastings', 'True taste reached, one critic']} rows={[['0: always the top', '0.75', '0.61', '−0.05', '0.79'], ['0.1', '0.66', '0.54', '−0.06', '0.80'], ['0.3', '0.50', '0.40', '−0.10', '0.78'], ['1', '0.23', '0.15', '−0.19', '0.62']]} />
<Prose>Read the first column downwards. <strong>The temperature alone softens the climb onto false tops</strong>, because the policy also spends time in places where the critic is too low. At 1 it costs true taste. The second critic, trained on the same tastings, takes away a smaller part; along the amounts, the errors of the two have the correlation 0.92. Without noise in the tastings every entry is within 0.01 of 0.</Prose>
<Prose>In the table the actor uses the first critic, and the smaller of two stands in the target only. SAC takes the smaller of two <strong>in the actor’s loss as well</strong>. With the same tastings that changes little: at temperature 0.1 the error is 0.56 in place of 0.54, and the true taste is 0.81 in place of 0.80. With own tastings it matters. At temperature 0 the error is then 0.27 instead of −0.05, while the true taste rises from 0.81 to 0.87: the actor now looks for places that both critics praise. In training, both critics learn from one buffer, so the first case is the closer one.</Prose>
<Prose>Two parts of TD3 are missing. There is <strong>no slow copy of the actor</strong>: the target uses a fresh draw from the present policy. And no smoothing noise is added, since drawing already averages over the neighbourhood of an action.</Prose>
<Prose>In all of this the temperature was given. Who chooses it?</Prose>

<H2>{"8. A temperature that sets itself"}</H2>
<Prose>How much reward is one unit of entropy worth? Hard to say. How random should the policy be? That is easier. So turn the question round: earn as much as possible, but keep the entropy on average at or above a <strong>target entropy</strong>. The temperature becomes the multiplier of this limit, as in <a href={duality}>Convex Duality & Lagrangian Methods</a>. While the policy is held still, it is moved so that this gets smaller:</Prose>
<Equation>{"\\begin{aligned}L(\\tau_{\\text{ent}}) &= \\mathbb{E}\\big[-\\tau_{\\text{ent}} \\big(\\log \\pi_\\theta(a \\mid s) + H_{\\text{target}}\\big)\\big] \\\\ &= \\tau_{\\text{ent}}\\,(H - H_{\\text{target}})\\end{aligned}"}</Equation>
<Prose>Check the sign in words. The policy is more random than asked: the slope is positive, the temperature falls, and randomness is paid less. The policy is too sure: the temperature rises. It works like a thermostat.</Prose>
<Prose>Two states show what this does and does not promise (<a href={files + 'temperature.py'}>temperature.py</a>). In the <em>sharp</em> state a mistake <M>{"a"}</M> costs <M>{"25\\,a^2"}</M>, in the <em>flat</em> one <M>{"0.25\\,a^2"}</M>. Both are met equally often, and to keep the numbers exact the policy is a plain bell curve without limits. The best soft policy then has the variance <M>{"\\tau_{\\text{ent}}/50"}</M> in one state and <M>{"\\tau_{\\text{ent}}/0.5"}</M> in the other.</Prose>
<TemperatureLab />
<Prose>With the target −1 the temperature settles at 0.0396. The entropies are −2.15 and 0.15. Their average is −1, and neither state has it. One temperature serves all states, and each state gets the randomness that its values allow.</Prose>
<Prose>Now multiply all rewards by 10. The learned temperature becomes ten times larger, and the behaviour does not change at all. Hold the temperature at 0.1 instead, and the spreads shrink by <M>{"\\sqrt{10}"}</M>. Rewards times <M>{"c"}</M> at a fixed temperature are the same task as the old rewards at temperature divided by <M>{"c"}</M>. That is why the size of the reward was the one setting that the first SAC paper had to choose for each task.</Prose>
<Prose><strong>The usual target</strong> is minus the number of action numbers, with actions on a scale from −1 to 1. Neither SAC paper gives a reason. What does it mean? With one action number: as random as an even draw over 0.37 of a range that is 2 wide, about a fifth of it. Two warnings follow from section 5:</Prose>
<ul>
<li>The number is tied to the unit. If your program computes the log-probability for actions from −2 to 2, the same target asks for half the width.</li>
<li>No action number between −1 and 1 can have more entropy than 0.693. With a higher target the temperature rises without end. The bell curves of the lab have no limits, so there every target can be reached.</li>
</ul>
<Prose>In a task that can end, the learned temperature also sets the size of the wage or the fine. A robot with 17 action numbers, at its target of −17 and temperature 0.05, is fined 0.85 for each further step. Compare that with your reward for one step.</Prose>
<p className="sac-deeper"><strong>Deeper: the step itself.</strong> Programs learn <M>{"\\log \\tau_{\\text{ent}}"}</M>, so that the temperature stays positive. Two versions are in use. One takes the loss above, whose step is also multiplied by the temperature; softlearning, the authors’ program, does this. The other multiplies <M>{"\\log \\tau_{\\text{ent}}"}</M> itself by the gap; so do Stable-Baselines3 and our program. Both rest at the same place. With plain steps of 0.01 from a start at 1, they are at 0.168 and 0.052 after 500 updates; from a start at 0.01, at 0.0104 and 0.0354. With Adam, which rescales the steps, the difference is smaller. The paper derives the rule for a task with a last step, going backwards, with each inner problem solved exactly. The program uses one temperature for all steps and takes one small step at a time.</p>
<Prose>All parts are ready. Put them together.</Prose>

<H2>{"9. SAC: one update, then the loop"}</H2>
<NetworksFigure />
<CodeBlock language="text" filename="one update of SAC">{`take a batch of steps (s, a, r, s', terminated) from the buffer

draw a' ~ pi(. | s') with fresh xi, and its log pi                          # not the stored action
y = r + gamma * (1 - terminated) * (min(slow Q1, slow Q2)(s', a') - tau_ent * log pi(a' | s'))
move Q1 and Q2 towards y

draw a_new ~ pi(. | s) with fresh xi, and its log pi
move the actor to raise  min(Q1, Q2)(s, a_new) - tau_ent * log pi(a_new | s)
move log tau_ent: down if -log pi is on average above target_entropy, up if below
move the two slow critics a small part kappa of the way`}</CodeBlock>
<Prose>The data come from the buffer, as in <a href={dqn}>DQN</a>, and may stem from old policies. The critic asks what this action is worth if the <em>present</em> policy goes on, and the present policy supplies the next action itself. Compare <a href={ppo}>PPO</a>, which has to throw its data away after a few passes.</Prose>
<Table caption="SAC beside TD3" headings={['Part', 'TD3', 'SAC']} rows={[['policy', 'names one action', 'draws an action'], ['exploration', 'noise added from outside', 'the policy’s own draw, its size learned for each state'], ['next action in the target', 'slow actor plus clipped noise', 'fresh draw from the present actor'], ['smaller of two critics', 'in the target', 'in the target and in the actor’s loss'], ['actor moves', 'every 2nd update', 'every update'], ['extra setting', 'three noise sizes', 'target entropy']]} />
<Program file="sac.py" />
<Output file="python sac.py 1000: output">{`SAC, run 1000, rooms without blur. Best -k*s rule -1.76, doing nothing -7.02
step  1000  evaluation return   -2.94  drawn actions  -19.13  entropy   2.52  temperature 0.607
step  2000  evaluation return   -2.02  drawn actions   -8.25  entropy   0.80  temperature 0.243
step  3000  evaluation return   -1.87  drawn actions   -5.36  entropy  -0.49  temperature 0.100
step  4000  evaluation return   -1.82  drawn actions   -3.72  entropy  -1.65  temperature 0.045
step  5000  evaluation return   -1.88  drawn actions   -2.77  entropy  -3.09  temperature 0.023
step  6000  evaluation return   -1.80  drawn actions   -2.34  entropy  -4.19  temperature 0.013`}</Output>
<Prose>One run in the easy version of the four rooms, only to show the program at work. It is scored on its own 200 starts, so its two floors, −1.76 and −7.02, differ a little from the −1.61 and −6.43 of section 11. The policy starts wide and calms down as the temperature falls. Section 11 has the comparisons.</Prose>
<Prose>Before you train, test. These faults cause no error message, and each has a test in <a href={files + 'test_sac.py'}>test_sac.py</a>:</Prose>
<ul>
<li>the log-probability is that of <M>{"u"}</M>, not of the action: compare it with the chance of a small stretch, divided by its width;</li>
<li>the actor’s loss also moves the critics or the temperature: compare all weights before and after one step;</li>
<li>several runs share one stream of random numbers, so a run depends on its neighbours: train one alone and beside others. (Our first program had this fault.)</li>
</ul>

<H2>{"10. Two papers, several programs, one name"}</H2>
<Prose>This section is for readers who want to compare numbers or read the original programs. On a first pass, go on at “11. Two worlds, measured”.</Prose>
<Prose>There are two SAC papers from 2018, and they describe different methods.</Prose>
<Table caption="What is called SAC" headings={['Part', 'First paper, January 2018', 'Second paper, December 2018', 'softlearning, the authors’ second program', 'Stable-Baselines3']} rows={[
['networks', 'actor, two Q, one V', 'actor, two Q', 'actor, two Q', 'actor, two Q'],
['slow copy of', 'V', 'both Q', 'both Q', 'both Q'],
['temperature', 'fixed; set through the size of the reward', 'learned', 'learned, start 1', 'learned, start 1'],
['the actor climbs', 'smaller of two; in the released program, Q₁', 'smaller of two', 'mean of the two', 'smaller of two'],
['step size, batch', '0.0003, 256', '0.0003, 256', '0.0003; batch set outside this file', '0.0003, 256'],
['order in one update', 'V, both Q, actor', 'both Q, actor, temperature', 'both Q, actor, temperature', 'temperature, both Q, actor'],
['at an end', 'not in the text; masked in the program', 'not in the text', 'value and entropy masked', 'value and entropy masked'],
]} />
<Prose>We read the programs at fixed versions, listed under the references. In the first paper a separate network learned the state value <M>{"V"}</M>. The second dropped it: one fresh draw of the next action gives the same quantity on average.</Prose>
<Prose>What do the papers’ experiments show? In the second, over five runs for each method, SAC is about equal to its rivals on the easier tasks and ahead on the harder ones. The learned temperature did about as well as one that had been tuned for each task. The plots show means with the lowest and highest run. That is evidence for those tasks, networks and budgets. Yu and colleagues later found that entropy in the critic’s target is often not needed, and sometimes harmful.</Prose>
<Prose><strong>Where the idea comes from.</strong> For the maximum entropy goal, Haarnoja and colleagues cite Ziebart (2010), which we have not read. Soft Q-learning (2017), by some of the same authors, already used the soft maximum for amounts. It learned a sampler that can hold several humps, which is harder to train than a bell curve. Another road leads to the same equations: treat “good” as an observation and ask which actions explain it. Levine’s tutorial takes that road. It also shows a danger. If one infers actions and chances together, the agent believes that the world’s luck will bend in its favour. The soft backup of section 2 avoids this, since it leaves the world’s chances as they are.</Prose>

<H2>{"11. Two worlds, measured"}</H2>
<Prose>Two questions are left for real training. What does a change in the reward’s size cost, with a held and with a learned temperature? And how does SAC do beside TD3?</Prose>
<Prose><strong>How we ran it.</strong> Small networks, one update for each step, on an ordinary processor. Six tuning runs for each setting chose the settings. Then we made 10 new runs for each row and show all of them. The score of a run is the mean of its last two checks, always in the original reward without entropy, and with the centre action. We describe a group of runs by the mean of its middle half. A bracket is a 95% interval over runs; if it holds 0, the difference is not settled.</Prose>
<H3>{"The size of the reward"}</H3>
<Prose>In Pendulum a motor that is too weak must swing a rod up and keep it there, for 200 steps. At first the critic reads the rewards times 0.1. For that size we chose one step size for all networks from three values (0.001), with the learned temperature. With the same step size we chose the held temperature from 0.03, 0.1 and 0.3. The lowest was best, so we tried 0.01 as well, and that was better still. A check made later, on the same six tuning runs, showed that 0.003 and 0.001 are no better: −142.9 and −143.2, beside −142.3 for 0.01. From 0.001 to 0.01 the score is almost flat. Then we changed one thing: the rewards became ten times smaller.</Prose>
<PendulumRuns />
<Table caption="Pendulum after 8,000 steps, 10 runs for each row, means of the middle half" headings={['Runs', 'Return', 'Return with drawn actions', 'Temperature at the end', 'Entropy']} rows={[['rewards × 0.1, held', '−143.0', '−144.1', '0.01', '−1.14'], ['rewards × 0.01, held', '−155.2', '−163.7', '0.01', '−0.06'], ['rewards × 0.01, held, divided by ten', '−143.2', '−144.9', '0.001', '−1.25'], ['rewards × 0.1, learned', '−141.9', '−143.5', '0.0148', '−0.94'], ['rewards × 0.01, learned', '−145.6', '−151.5', '0.0039', '−0.64'], ['our hand rule', '−146', '—', '—', '—'], ['random torque', '−1,204', '—', '—', '—']]} />
<Prose>With a held temperature, making the rewards ten times smaller cost 12.2 by 8,000 steps [9.4, 14.6]. With the learned temperature it cost 3.7 [2.1, 5.2]. The first cost is larger by 8.5 [5.4, 11.4]. These are costs at 8,000 steps, not final ones: with small rewards both kinds of run were still improving at their last checks (held: −161, −158, −153; learned: −164, −147, −144). A held temperature must be moved by hand when the reward changes: divided by ten as well, it gave the old score back, to within 0.2 [−2.3, 2.0]. The learned one moves itself.</Prose>
<Prose>But it needs time to move. It starts at 1. With the small rewards it was at 0.0039 when the runs stopped, and the entropy, −0.64, was still above the target of −1. After 5,000 steps these runs scored only −966, while the runs with the held temperature were at −168. So “it sets itself” does not mean “from the first step”. At the first reward size, learned and held differ by 1.1 [−0.2, 3.1].</Prose>
<H3>{"SAC beside TD3"}</H3>
<Prose>The four heated rooms come from <a href={ddpg}>DDPG, TD3 & Continuous Action Spaces</a>, where they were built so that an actor can find false tops: four amounts, noisy readings of the reward, 6,000 steps. The runs of TD3 and DDPG are the ones saved there. SAC got the same networks, steps and starts, and its step size was chosen in the same way, on six tuning runs for each value. For all three methods we tried values from 0.00003 to at least 0.003. The best were 0.0001 for SAC and for TD3, and 0.001 for DDPG; each has a smaller and a larger value beside it that did worse. For SAC the larger one, 0.0003, was as good to within 0.01. The order matters: at first TD3 had not been tried below 0.0003, and 0.003 was chosen for it. We had already seen the 10 new runs when we added the smaller values. That first choice stays in the table, so that you can see what the smaller step size changed.</Prose>
<RoomsRuns />
<Table caption="Rooms with blur 1, 10 runs for each row, means of the middle half" headings={['Method', 'Return, centre action', 'Return, drawn actions', '−5.43 or better', 'Added error', 'Level']} rows={[['SAC', '−1.95', '−12.2', '10 of 10', '0.10', '−0.52'], ['TD3', '−3.80', '—', '10 of 10', '1.19', '−0.01'], ['TD3, first choice, step 0.003', '−4.47', '—', '7 of 10', '0.45', '−2.71'], ['DDPG', '−3.90', '—', '9 of 10', '0.22', '0.05'], ['best simple rule', '−1.61', '—', '—', '—', '—'], ['doing nothing', '−6.43', '—', '—', '—', '—']]} />
<Prose>We say that a run controls the rooms if it ends at −5.43 or better, at least 1 above doing nothing (−6.43). TD3 and DDPG name one action, so they have no drawn one. With the centre action SAC did so in 10 of 10 runs, and so did TD3. With <em>drawn</em> actions the same SAC runs score −12.2, far worse than doing nothing. So in this small world, at this blur and budget, SAC’s centre action ended higher than TD3, by 1.8 [1.2, 2.6], and higher than DDPG, by 2.0 [1.3, 2.8]. Over TD3 with its first step size the lead was 2.5 [1.3, 3.7]. Between TD3 and DDPG nothing is settled here: 0.1 [−0.9, 1.1]. These runs do not tell which part of SAC is responsible, and one small world says nothing about others.</Prose>
<Prose>The level is the critic’s value at the actor’s action minus the truth. The added error is the part of it that an even random action in the same states does not have. For SAC the action is a drawn one and the truth contains entropy, so its two numbers are not measured in quite the same way as the others.</Prose>
<Prose>Two more numbers belong to this result. When the runs stopped, the temperature was still at 0.61 and the entropy at 1.99, with a target of −4. At this small step size the thermostat had only begun to turn. The centre of the policy was good long before the policy itself was calm. If your machine will act with drawn actions, measure those.</Prose>
<Prose>These comparisons were suggested by earlier trial runs, whose program let the runs share one stream of random numbers. We repaired it and made every run again, the tuning runs included. A planned test of a held temperature in the rooms was dropped, because the computing time was used up. When we dropped it, we had already seen the tuning runs in the rooms. The <a href={files + 'report.stdout.txt'}>full report</a> has every run.</Prose>

<H2>{"12. Choose, check, repair"}</H2>
<Prose>First, the cook. Paid for open choices, the cook takes the stew as soon as the temperature is above 0.342, because the stew leaves more free choices on the way. And at the pot this cook does always serve in the end, but it soon serves only if stirring costs more than the open choices are worth; otherwise it can take 156 moves on average, or far more.</Prose>
<Prose><strong>Is SAC the right tool?</strong> It fits amounts as actions, steps that are expensive enough to be used many times, and a wish to set little by hand. With very cheap simulation, a method that throws its data away can be simpler. With a few buttons, <a href={dqn}>DQN</a> is the usual first choice; there is a version of SAC for buttons, which needs another target entropy. If the machine must act without dice, SAC is still possible: train with dice, then act with the centre, and measure <em>that</em> policy.</Prose>
<Table caption="Measure first" headings={['Sign', 'Look at', 'Then']} rows={[
['the agent avoids the end, or ends too early', 'temperature times entropy for one step, beside the reward for one step; the mask', 'a mask that covers value and entropy; a lower temperature; a goal without entropy in the critic, and say so'],
['the temperature rises without end', 'can the target be reached with your units and limits?', 'a lower target; log-probabilities on the scale from −1 to 1'],
['the temperature falls towards 0', 'the entropy: is it above the target all the time?', 'often fine: the critic wants a sure policy. If learning has stopped, raise the target'],
['“not a number” in the loss', 'u far out; the form of the correction', 'the safe form; keep u beside the action'],
['many centres at the limits', 'the critic’s slope there', 'as for DDPG: outwards is a choice, inwards is a fault'],
['drawn actions score far below the centre', 'the entropy in the states that matter', 'a lower target entropy, if the final policy should be precise'],
['the critic is too high', 'level and added error, against the soft value', 'more data first; the second critic only removes disagreement'],
]} />
<Prose><strong>With libraries.</strong> PyTorch has the squashed bell curve ready. We ran these lines: they give 0.0987 for the example of section 5.</Prose>
<CodeBlock language="python" filename="torch_squash.py">{`import torch
from torch.distributions import Normal, TanhTransform, TransformedDistribution

pi = TransformedDistribution(Normal(torch.tensor(0.5), torch.tensor(0.6)),
                             [TanhTransform(cache_size=1)])   # cache_size=1 keeps u
action = pi.rsample()                                         # rsample: slopes pass through the draw
print(action, pi.log_prob(action))
print(pi.log_prob(torch.tanh(torch.tensor(1.2))))             # 0.0987`}</CodeBlock>
<Prose>Without <code>cache_size=1</code> the library has to compute <M>{"u"}</M> back from the action, and for a draw at <M>{"u = 10"}</M> that gave “not a number”. For several action numbers, sum the result over them. The whole agent, in Stable-Baselines3 (not run here):</Prose>
<CodeBlock language="python" filename="library.py (not run here)">{`from stable_baselines3 import SAC

model = SAC("MlpPolicy", env,
            learning_rate=3e-4,
            learning_starts=1000,       # random steps
            tau=0.005,                  # our kappa
            ent_coef="auto",            # learn the temperature; a number holds it fixed
            target_entropy="auto")      # minus the number of action numbers
model.learn(50_000)
action, _ = model.predict(obs, deterministic=True)      # the centre, for evaluation`}</CodeBlock>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two equal dishes and a poor one — warm-up"}</H3>
<Prose>One choice, three dishes with the values 4, 4 and 1, temperature 1. Compute the soft maximum, the chances, and the loss in ordinary value against the best dish. Then someone lists the poor dish twice under two names. Which of your numbers go up, and which go down?</Prose>
<details><summary>Hint</summary><Prose>Take the 4 out of the sum: <M>{"e^4 + e^4 + e^1 = e^4 (2 + e^{-3})"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The soft maximum is <M>{"4 + \\log(2 + e^{-3}) = 4.718"}</M>. The chances are 0.488, 0.488 and 0.024. The expected value is 4 − 3 · 0.024 = 3.927, so the loss is 0.073. With the poor dish listed twice, the sum gets another <M>{"e^1"}</M>. The soft maximum rises to 4.742, the good dishes fall to 0.476 each, the poor one has 0.024 under each name, 0.047 together, and the loss rises to 0.142. Nothing in the kitchen has changed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A patrol robot — core"}</H3>
<Prose>A patrol robot has three motors. Each further step earns 0.5; stopping now is worth 4 and ends the task. Its policy keeps an entropy of −3 for each step, the temperature is 0.2 and <M>{"\\gamma = 0.95"}</M>. Does the soft goal prefer to patrol for ever or to stop now? A colleague rewrites the motors in half units, so that each action number has twice the range. The behaviour is the same. And now? How would you make the decision independent of the unit?</Prose>
<details><summary>Hint</summary><Prose>What does one further step bring, reward and bonus together? What is a constant income worth for ever?</Prose></details>
<details><summary>Solution</summary><Prose>One step brings 0.5 + 0.2 · (−3) = −0.1, and for ever −0.1/0.05 = −2. Stopping is worth 4, so it stops, although the ordinary value of patrolling is 10. In half units the entropy grows by <M>{"3 \\log 2 = 2.08"}</M>, to −0.92. One step brings 0.316, for ever 6.3, so it patrols. Ways out: compute log-probabilities on a fixed scale, from −1 to 1, whatever the motors use; measure the entropy against an even draw over the range; or keep the entropy out of the critic. The first makes the answer the same for everybody. It does not make it right: at −0.1 for each step the robot still stops too early, and only a lower temperature or a goal without entropy in the critic repairs that.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A valve from 0 to 3 — core"}</H3>
<Prose>A valve can be opened from 0 to 3. Write the action as a function of <M>{"u"}</M> with tanh, and derive its log-probability. Compute both for <M>{"m = 0.2"}</M>, <M>{"\\sigma = 0.5"}</M>, <M>{"u = 0.8"}</M>. How would you check your formula without trusting the derivation?</Prose>
<details><summary>Hint</summary><Prose>Shift and stretch tanh. Only one of these two changes a density.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"a = 1.5\\,(1 + \\tanh u)"}</M>, so <M>{"da/du = 1.5\\,(1 - \\tanh^2 u)"}</M>. The shift moves the density and does not change its height; the stretch divides it by 1.5. <M>{"\\log\\pi = \\log\\mathcal N(u; m, \\sigma) - \\log 1.5 - \\log(1 - \\tanh^2 u)"}</M>. The action is 2.496 and the log-probability is −0.770. Without the 1.5 it would be −0.364. Check: integrate the density over 0 to 3; with the 1.5 the area is 1, without it 1.5.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Repair the update — core"}</H3>
<Prose>This program runs without an error message, but four things are wrong. Find them, and give for each a test that fails now and passes after the repair.</Prose>
<CodeBlock language="python" filename="faulty_update.py">{`import math
import torch
from torch.nn.functional import softplus

def draw(actor, obs, xi):
    m, log_sigma = actor(obs).chunk(2, dim=-1)
    u = m + log_sigma.exp() * xi
    log_normal = -0.5 * xi**2 - log_sigma - 0.5 * math.log(2 * math.pi)
    log_slope = 2 * (math.log(2) - u - softplus(-2 * u))
    return torch.tanh(u), log_normal.sum(-1) - log_slope.sum()

def losses(actor, critics, slow_critics, log_tau, batch, xi_next, xi_new, gamma=0.99):
    obs, action, reward, next_obs, terminated = batch
    tau, target_entropy = log_tau.exp().detach(), -action.shape[-1]
    smaller = lambda qs, o, a: torch.stack([q(o, a) for q in qs]).min(dim=0).values

    with torch.no_grad():
        next_action, log_pi = draw(actor, next_obs, xi_next)
        y = reward + gamma * (1 - terminated) * smaller(slow_critics, next_obs, action) - gamma * tau * log_pi
    critic_loss = sum(((q(obs, action) - y) ** 2).mean() for q in critics)

    new_action, log_pi = draw(actor, obs, xi_new)
    actor_loss = (tau * log_pi - smaller(critics, obs, new_action)).mean()
    temperature_loss = (log_tau * (log_pi.detach() + target_entropy)).mean()
    return y, critic_loss, actor_loss, temperature_loss`}</CodeBlock>
<details><summary>Hint</summary><Prose>Ask of each line: which action does it value, over what does it sum, what is left at an end, and which way does it push?</Prose></details>
<details><summary>Solution</summary><Prose>First, the correction is summed over the whole batch. Test: the log-probability of one row must not depend on the other rows. Second, the target values the <em>stored</em> action at the next state, not the drawn one. Test: change the stored actions, and the targets must stay the same. Third, the entropy stands outside the mask. Test: with every step ended, the targets must equal the rewards. Fourth, the temperature’s sign is wrong. Test: with an entropy above the target, the loss must have a positive slope in the log of the temperature. We ran the four tests: all fail with the program above and pass with these lines.</Prose>
<CodeBlock language="python" filename="the four repaired places">{`    return torch.tanh(u), (log_normal - log_slope).sum(-1)

        value = smaller(slow_critics, next_obs, next_action) - tau * log_pi
        y = reward + gamma * (1 - terminated) * value

    temperature_loss = -(log_tau * (log_pi.detach() + target_entropy)).mean()`}</CodeBlock></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Five buttons — core"}</H3>
<Prose>Someone takes a SAC program for amounts and gives it five buttons. The actor is a softmax now, and the entropy is a sum over the buttons. The target entropy is still −1. What will the temperature do, and why? Propose a target, and say what speaks against it.</Prose>
<details><summary>Hint</summary><Prose>What is the smallest entropy that five chances can have?</Prose></details>
<details><summary>Solution</summary><Prose>Chances are never above 1, so the entropy of buttons is never below 0. It is always above −1, the policy always counts as too random, and the temperature falls towards 0. The bonus fades away, and with it the policy’s exploration. In a small test with the values 1, 0.8, 0.8, 0.5 and 0 and plain steps of 0.001, the temperature was at 0.0015 after 5,000 updates, and one button had all the chance. A target must lie between 0 and <M>{"\\log 5 = 1.609"}</M>, for example half of that. Against it: no share fits every task. Christodoulou used 0.98 of <M>{"\\log K"}</M>, close to an even policy. Where the critic is clear that is too random, and then the temperature climbs. Xu and colleagues start high and lower the target whenever the policy has settled near it; they report that this beat constant targets in 8 of 24 tasks.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three claims — core"}</H3>
<Prose>Judge each claim, and say what you would measure. (a) “Both robots run at temperature 0.1, so they are equally random.” (b) “Our agent scores higher with drawn actions than with the centre, so there is a bug.” (c) “Our robot has 6 motors, and the entropy stands exactly at the target of −6. So each motor is as random as an even draw over 0.37.”</Prose>
<details><summary>Hint</summary><Prose>(a) What besides the temperature shapes <M>{"e^{Q/\\tau_{\\text{ent}}}"}</M>? (b) Is the centre the best action? (c) Over what is this entropy summed?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Not so. The chances depend on the differences of value divided by the temperature. A robot whose values differ by 10 between actions is nearly certain at 0.1; one whose values differ by 0.01 is nearly even. Measure the entropies, in the same units. (b) Not shown. The centre is neither the average nor the likeliest action, and with a policy that straddles two good amounts the centre can be bad while most draws are good. Print both scores over many starts, and look at the actions in a few states. A bug is possible too: check that both use the same scale. (c) Not shown. The program sees only the sum over the motors. Five motors with entropy 0.5 each, nearly even draws, and one with −8.5, nearly fixed, also give −6. Print the entropy of each motor.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. SAC with exact sums — build"}</H3>
<Prose>Write SAC for the kitchen of section 1, without sampling: a table for <M>{"Q"}</M>, a softmax actor with its own numbers for each state, and a learned temperature with the target entropy 0.6, averaged evenly over the five states. Use <a href={files + 'supper.py'}>supper.py</a> for the world. At the temperature where it ends, compare its soft value and its chances at the menu with the exact ones.</Prose>
<details><summary>Hint</summary><Prose>The actor’s slope for a softmax: the chance of an action times how far its “<M>{"Q"}</M> minus temperature times <M>{"\\log\\pi"}</M>” lies above the average of the state.</Prose></details>
<details><summary>Solution</summary><Prose>In our run it ended at the temperature 0.157 with the average entropy 0.600. The soft value of the menu was 5.398, exact 5.400; the soufflé had the chance 0.941, exact 0.942. The remaining gap is the actor, which still lags a little behind its critic.</Prose>
<CodeBlock language="python" filename="supper_sac.py">{`import math

import numpy as np

import supper as w

world, names = w.supper(), list(w.supper())
q1 = {s: np.zeros(len(a)) for s, a in world.items()}
logits = {s: np.zeros(len(a)) for s, a in world.items()}
log_tau, target_entropy = 0.0, 0.6

for step in range(20_000):
    tau = math.exp(log_tau)
    pi = {s: w.softmax_policy(z, 1.0) for s, z in logits.items()}
    log_pi = {s: z - w.soft_max(z, 1.0) for s, z in logits.items()}
    v = {s: pi[s] @ (q1[s] - tau * log_pi[s]) for s in names}
    y = w.backup(world, v, w.GAMMA)                  # ended steps (next state None) get the reward only
    for s in names:
        q1[s] += 0.1 * (y[s] - q1[s])
        pull = q1[s] - tau * log_pi[s]
        logits[s] += 0.05 * pi[s] * (pull - pi[s] @ pull)
    entropy = np.mean([-(pi[s] @ log_pi[s]) for s in names])
    log_tau -= 0.002 * (entropy - target_entropy)

exact = w.best(world, tau)
print(f"temperature {tau:.4f}, average entropy {entropy:.3f}")
print("soft value of the menu", round(v["menu"], 4), "exact", round(exact[0]["menu"], 4))
print("chances at the menu", pi["menu"].round(4), "exact", exact[2]["menu"].round(4))`}</CodeBlock></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>OpenAI Spinning Up, <a href="https://spinningup.openai.com/en/latest/algorithms/sac.html">Soft Actor-Critic</a>. A second short explanation, with pseudocode. Its temperature is fixed.</li>
<li>Haarnoja and colleagues (2018), <a href="https://arxiv.org/abs/1812.05905">Soft Actor-Critic Algorithms and Applications</a>. The second paper; read its section 5 after section 8 of this lesson.</li>
<li>Levine (2018), <a href="https://arxiv.org/abs/1805.00909">Reinforcement Learning and Control as Probabilistic Inference</a>. The other road to the same equations.</li>
<li>Yu and colleagues (2022), <a href="https://arxiv.org/abs/2201.12434">Do You Need the Entropy Reward (in Practice)?</a> The case against entropy in the critic.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>All pages were read on 24 December 2026, the papers in their web versions.</Prose>
<ul><li>Haarnoja, Zhou, Abbeel and Levine (2018), <a href="https://arxiv.org/abs/1801.01290">Soft Actor-Critic: Off-Policy Maximum Entropy Deep Reinforcement Learning with a Stochastic Actor</a>: soft policy iteration with its conditions, the reward’s size, the correction for tanh.</li>
<li>Haarnoja and colleagues (2018), <a href="https://arxiv.org/abs/1812.05905">arXiv 1812.05905</a>: the learned temperature, the usual target, its citation of Ziebart (2010).</li>
<li>The authors’ programs: <a href="https://github.com/haarnoja/sac/blob/38d0299ce5e43568b3309e632b44f00a04c76145/sac/algos/sac.py">haarnoja/sac</a> and <a href="https://github.com/rail-berkeley/softlearning/blob/90247f2978300c85a7d95991e2a6caab8feac8be/softlearning/algorithms/sac.py">softlearning</a>, at the versions that we read.</li>
<li>Stable-Baselines3, <a href="https://github.com/DLR-RM/stable-baselines3/blob/45a5500175ff8f9b79767cc0b453fdf7282cadbe/stable_baselines3/sac/sac.py">sac.py</a>, version of 16 August 2026.</li>
<li>TensorFlow Probability, <a href="https://github.com/tensorflow/probability/blob/main/tensorflow_probability/python/bijectors/tanh.py">tanh.py</a>: the safe form of the correction, with its derivation.</li>
<li>Haarnoja, Tang, Abbeel and Levine (2017), <a href="https://arxiv.org/abs/1702.08165">Reinforcement Learning with Deep Energy-Based Policies</a>: soft Q-learning.</li>
<li>Geist, Scherrer and Pietquin (2019), <a href="https://arxiv.org/abs/1901.11275">A Theory of Regularized Markov Decision Processes</a>: the soft backup settles; bounds between soft and ordinary values.</li>
<li>Yu and colleagues (2022), <a href="https://arxiv.org/abs/2201.12434">arXiv 2201.12434</a>: ends, and entropy in the target.</li>
<li>Eysenbach and Levine (2021), <a href="https://arxiv.org/abs/2103.06257">Maximum Entropy RL (Provably) Solves Some Robust RL Problems</a>: robustness and its conditions.</li>
<li>Christodoulou (2019), <a href="https://arxiv.org/abs/1910.07207">Soft Actor-Critic for Discrete Action Settings</a>, and Xu and colleagues (2021), <a href="https://arxiv.org/abs/2112.02852">Target Entropy Annealing for Discrete Soft Actor-Critic</a>: SAC with buttons.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_sac.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say how entropy in the return differs from entropy in a loss; compute a soft maximum and the policy that belongs to it, and prove that it is the best soft policy; say what this policy loses in ordinary return; keep value and entropy behind the same mask at an end; compute the log-probability of a squashed action and check it; send a slope through a draw; say what a temperature, a second critic and a target entropy each do; and test a SAC program before you train it.</Prose>
<Prose>In one line: SAC learns to earn while keeping its choices open, and the temperature says how much an open choice is worth.</Prose>
<Prose>Lessons that continue from here: <a href={topic('representation-learning-for-rl-curl-drq-data-augmentation')}>Representation Learning for RL (CURL, DrQ, Data Augmentation)</a>, where SAC learns from pictures; <a href={topic('offline-rl-conservative-q-learning-cql')}>Offline RL & Conservative Q-Learning (CQL)</a>, where the critic is asked about actions that no data show; <a href={topic('reward-shaping-intrinsic-motivation-curiosity-rnd')}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a>, for tasks where being random is not enough to find the reward; and <a href={topic('safe-rl-constrained-mdps', '#5-let-the-cost-set-the-price')}>Safe RL & Constrained MDPs</a>, where a multiplier like our temperature guards a limit on cost.</Prose>
</section>
</div> };
