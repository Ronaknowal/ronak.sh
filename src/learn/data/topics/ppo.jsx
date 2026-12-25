import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/ppo-reading-flow/PpoShared.jsx';
import { BrakeFigure, CasesFigure, CoastFigure, EveningFigure, EveningsFigure, LoopFigure, MixFigure, RoomFigure, ValueClipFigure } from '../../components/lesson-labs/ppo-reading-flow/PpoFigures.jsx';
import { PanelLab, PullLab, RestLab } from '../../components/lesson-labs/ppo-reading-flow/PpoLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ppo/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module = 'reinforcement-learning', hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const gradients = lesson('policy-gradient-methods-reinforce-a2c');
const advantages = lesson('baselines-advantage-estimation-gae');
const trpo = lesson('trpo-trust-region-policy-optimization');
const contracts = lesson('rl-environment-contracts-termination-evaluation');
const entropy = math('entropy-cross-entropy-kl-divergence');
const optimisers = math('gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars');
const rlhf = lesson('rlhf-reinforcement-learning-from-human-feedback', 'large-language-models');

const SB3 = `from stable_baselines3 import PPO

model = PPO("MlpPolicy", "CartPole-v1",
            n_steps=2048,            # steps per update (one copy of the world)
            batch_size=256,
            n_epochs=10,             # our passes
            learning_rate=lambda left: 1e-3 * left,   # falls to 0
            gamma=0.99, gae_lambda=0.95,
            clip_range=0.2,          # our clip
            clip_range_vf=None,      # value clipping off, the default
            normalize_advantage=True,
            ent_coef=0.0, vf_coef=0.5, max_grad_norm=0.5,
            target_kl=None,          # no early stop, the default
            seed=0)
model.learn(total_timesteps=61_440)`;

export default { title: 'PPO (Proximal Policy Optimization)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ppo-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="The policy gradient and the advantage; advantage estimates by GAE; the surrogate and the limit on the KL from TRPO; KL divergence; Adam.">PPO takes many small steps on one batch of experience and stops each sample from pulling once its choice has moved far enough. You will work out which samples still pull, see four ways in which the policy moves further than the rule seems to allow, build the whole training loop, and learn to read its instruments. Then you will test which details of the code matter, and compare PPO with TRPO by what each one controls.</LessonIntro>
<Prose opening="exploration">The first two labs compute exact answers in your browser. The third shows saved runs of the programs, which need NumPy and PyTorch.</Prose>
<Prose opening="route">First pass: sections 1 to 4, 6 to 8, 11 and 12, and practice 1 to 4. Sections 5, 9 and 10 go deeper; practice 5 and 6 can wait.</Prose>

<Prose>A radio host runs a request hour. Each evening they play ten songs and note how many people call in. Tonight the notes say that folk did well. How should tomorrow’s mix change? The host can look at the ten notes once, or go over them again and again and change the mix a little each time. The first look teaches something. By the fortieth look the host plays almost nothing but folk, because two songs did well on one lucky evening. How often may you use the same notes, and what should stop you?</Prose>
<EveningFigure />
<Prose>We made this station up so that everything can be computed. There is one state and there are three actions. The old mix, <M>{"\\pi_{\\text{old}}"}</M>, is jazz 0.5, pop 0.3 and folk 0.2. The host does not know the true averages: 6 calls for a jazz song, 5 for pop and 4 for folk. So the old mix brings 5.3 calls a song on average, and the best mix would be all jazz.</Prose>

<H2>{"1. One evening, many looks"}</H2>
<Prose>Give each song an advantage: its calls minus the evening’s average of 5.9. Averaged by style, that is −0.3 for jazz, −0.9 for pop and +2.1 for folk. The evidence points to the <em>worst</em> style. That happens with ten songs, and it is why we chose this evening.</Prose>
<Prose>Now climb. Each look takes one small <a href={gradients}>policy-gradient</a> step, of size 0.1, on the same ten notes. The first drawing shows the mix after each look. In the second the same climb has the brake that this lesson is about.</Prose>
<MixFigure />
<Prose>Ten looks give 0.42, 0.24, 0.34. Forty looks give 0.09, 0.06, 0.86, and the true average falls from 5.30 to 4.23 calls. The notes have not become wrong. They came from a host who played jazz half of the time, and they are now used to judge a host who hardly plays it at all.</Prose>
<Prose>Is reuse always bad, then? No. We drew 20,000 random evenings and climbed on each of them.</Prose>
<Table caption="Change of the true average calls per song, over 20,000 random evenings" headings={['Brake', 'After 10 looks', 'After 300 looks', 'Evenings that made things worse, 300 looks', 'Average of the worst 5%']} rows={[
  ['none', '+0.14', '+0.31', '29%', '−1.25'],
  ['clip 0.2 (section 3)', '+0.09', '+0.11', '14%', '−0.17'],
  ['penalty, weight 2 (section 5)', '+0.11', '+0.16', '17%', '−0.26'],
  ['penalty, weight 5', '+0.08', '+0.09', '14%', '−0.09'],
]} />
<EveningsFigure />
<Prose>Without a brake most evenings end with nearly all jazz, the best mix, some with all pop, and about one in twenty with all folk, the worst. More looks learn more on average, and without a brake they learn the most. But the bad evenings are very bad. A brake gives up average gain and makes the bad tail thin. In this tiny world you might accept the risk. In a real task the damaged policy also collects the next batch, as in <a href={trpo}>TRPO</a>, and one very bad update can cost everything learned so far.</Prose>
<Prose>Why reuse a batch at all? Because experience is usually the expensive part: a step of a robot or a game costs more than a gradient step. So we want many looks <em>and</em> a brake. When should a note stop talking?</Prose>

<H2>{"2. How far has each choice moved?"}</H2>
<Prose>For every sample we can say how much likelier its action has become since it was collected:</Prose>
<Equation label="Probability ratio">{"\\text{ratio}_t=\\frac{\\pi_{\\text{new}}(A_t\\mid S_t)}{\\pi_{\\text{old}}(A_t\\mid S_t)}"}</Equation>
<Prose>At the start every ratio is 1. After 40 looks without a brake a folk song has the ratio 0.855/0.2 = 4.28, and a jazz song 0.18. The climb has been going up the surrogate of TRPO, written with samples:</Prose>
<Equation label="Surrogate from samples">{"\\frac1n\\sum_t\\text{ratio}_t\\,\\hat A_t"}</Equation>
<Prose>Each term is a pull. A sample with a positive advantage pays more the larger its ratio gets, without any end. A sample with a negative advantage pays more the smaller its ratio gets. That is where the trouble comes from: a lucky song asks for more folk at the hundredth look as firmly as at the first. (The PPO paper writes <M>{"r_t"}</M> for the ratio and the RLHF lesson <M>{"\\rho"}</M>. TRPO wrote the ratio minus 1. The difference is the average advantage of the batch, a fixed number, so every slope is the same.)</Prose>

<H2>{"3. Who still pulls?"}</H2>
<Prose>PPO’s answer: once a choice has moved by more than a set width, <strong>clip</strong>, in the direction the sample asks for, that sample gets nothing for moving it further. It falls silent. The usual width is 0.2. (Papers write <M>{"\\epsilon"}</M>; in these lessons that letter is the chance to explore.) There are six cases.</Prose>
<CasesFigure />
<Prose>Four cases pull and two are silent. Look at the two that lie outside the band and still pull. A good song whose style has become too <em>rare</em> pulls it back. A bad song whose style has become too <em>likely</em> pushes it down. The rule is not “ignore everything outside the band”. It is “stop paying a sample for going on in its own direction”.</Prose>
<Prose>One formula does all of it:</Prose>
<Equation label="Clipped objective">{"\\begin{aligned}\\frac1n\\sum_t\\min\\big(&\\text{ratio}_t\\,\\hat A_t,\\\\&\\operatorname{clip}(\\text{ratio}_t)\\,\\hat A_t\\big)\\end{aligned}"}</Equation>
<Prose>where <M>{"\\operatorname{clip}(\\cdot)"}</M> pushes a number into the range from <M>{"1-\\text{clip}"}</M> to <M>{"1+\\text{clip}"}</M>. Take the good song with ratio 1.3 and advantage 1: the two parts are 1.3 and 1.2, the smaller is 1.2, and a small change of the ratio does not change it. The slope is 0. With ratio 0.7 the parts are 0.7 and 0.8, the smaller is the unclipped one, and the sample pulls. Without the minimum, all four outside cases would be silent, and a choice that other samples had pushed the wrong way could not come back.</Prose>
<PullLab />
<Prose>After 40 looks with clip 0.2 the mix is 0.443, 0.240, 0.316 instead of 0.089, 0.056, 0.855. Follow the songs as you move the slider. The clipping works on each song, not on each style: when a style passes an edge, its songs above the average and its songs below it fall silent on different sides. Set the brake to none and clip width 1 in turn: up to ten looks they agree, since nothing has doubled yet.</Prose>
<Prose>Two facts belong beside the formula. At ratio 1 no sample is clipped, so the <em>first</em> step on fresh data is exactly the ordinary policy-gradient step. And the clipped objective is never larger than the surrogate, so it is a cautious version <em>of the surrogate</em>. It is not a floor under the true return, as the bound in <a href={trpo}>TRPO</a> was.</Prose>
<FlowCheck prompt="A sample has advantage −2 and ratio 1.4. Does it pull, and which way?"><Prose>It pulls, towards a smaller ratio. The song was bad, and its style has become likelier because of other samples. This is one of the two outside cases that repair.</Prose></FlowCheck>
<Prose>In the lab, folk ends far outside the band, at about 1.8 times its old chance. The clipping did what it was told to do. How can that be?</Prose>

<H2>{"4. What clipping does not promise"}</H2>
<Prose>Clipping removes a reason to go further. It does not build a fence. Here are four ways to end up far away, each exact and each in the smallest world that shows it.</Prose>
<H3>{"The others make room"}</H3>
<Prose>Let one action be good and all others bad, with the good one at an old chance of 0.2. It falls silent at 1.2 times its chance, 0.24. The bad ones have not reached <em>their</em> edge yet and go on shrinking until they have lost a fifth. Chances must add up to 1, so everything they give up goes to the good one.</Prose>
<RoomFigure />
<Prose>It comes to rest at a ratio of 1.8. For an old chance <M>{"p"}</M> up to one half, the resting ratio is</Prose>
<Equation label="Resting ratio of a rare good action">{"1+\\text{clip}\\cdot\\frac{1-p}{p}"}</Equation>
<RestLab />
<Prose>With an old chance of 0.01 the ratio ends at 20.8. Yet the KL is 0.19, not huge, because the action is still rare: a chance of 0.21. The ratio of single samples and the average change of the policy are different things. Engstrom and others saw the same in real training: PPO agents left the ratio range by a wide margin while their average KL stayed small.</Prose>
<H3>{"An edge that cannot be reached"}</H3>
<Prose>Now start with a good action that is already common, 0.9. Its own ratio stays <em>inside</em> the band the whole time, since 1.2 times 0.9 is more than 1. So it never falls silent. It drifts on, and the other action pays. After 1,000 looks with steps of size 1 the good action has a chance of 0.991, a ratio of only 1.10, while the other has 0.093 of its old chance, and the KL is 0.15. It keeps growing without a limit. This happens whenever the old chance is above <M>{"1/(1+\\text{clip})"}</M>, 0.833 for the usual width.</Prose>
<H3>{"The first step"}</H3>
<Prose>The first step meets no clipping at all. On our evening one step of size 1 takes folk to a ratio of 1.58, one of size 3 to 3.05, and one of size 10 to 4.95 with a KL of 3.3. The step size is a brake of its own, and clipping cannot replace it.</Prose>
<H3>{"The optimiser keeps rolling"}</H3>
<Prose><a href={optimisers}>Adam</a> moves along a running average of past slopes. When all samples fall silent the slope is exactly 0, but the average is not. Take two even actions, one of them good.</Prose>
<CoastFigure />
<Prose>Adam crosses the edge after 9 steps and then rolls on to a ratio of 1.43 with nothing pulling. The plain steps stop at 1.24, the point their last step reached. (The two use different step sizes, so do not compare the heights. The point is the rise along the hollow marks.)</Prose>
<Prose>In a network there is a fifth way: samples share weights, so one sample can move another that is already silent. The <a href={rlhf}>RLHF lesson</a> works through such a case. It calls clipping an incentive limit and not a hard trust region, and now you have seen how far that goes.</Prose>
<Prose>So with modest steps and few looks clipping usually keeps the policy near, and “usually” is something to measure. Before we do, there is another way to brake.</Prose>
<Program file="request_hour.py" />
<Output file="request_hour.py" />

<H2>{"5. Deeper: charge for distance"}</H2>
<Prose>Instead of silencing samples, subtract a price for the distance from the old policy, measured by the <a href={entropy}>KL divergence</a>:</Prose>
<Equation label="Penalty objective">{"\\begin{aligned}\\frac1n\\sum_t\\Big[&\\text{ratio}_t\\,\\hat A_t\\\\&-c_{\\text{pen}}\\,\\text{KL}(\\pi_{\\text{old}}\\,\\|\\,\\pi_{\\text{new}})(S_t)\\Big]\\end{aligned}"}</Equation>
<Prose>TRPO’s bound had a constant with the same name in the same place. There it came out of a proof and was far too large to use. Here it is chosen, or adapted while training. In one state the best new policy can be written down. Set the slope to zero, with one multiplier <M>{"\\nu"}</M> for the condition that the chances add up to 1:</Prose>
<Equation label="Best policy under the penalty">{"\\pi_{\\text{new}}(a)=\\frac{c_{\\text{pen}}\\;\\pi_{\\text{old}}(a)}{\\nu-A(a)}"}</Equation>
<Table caption="The exact answers for our evening" headings={['c_pen', 'Jazz, pop, folk', 'KL', 'True calls']} rows={[['1', '0.187, 0.092, 0.722', '0.592', '4.47'], ['2', '0.316, 0.159, 0.524', '0.226', '4.79'], ['5', '0.446, 0.242, 0.312', '0.033', '5.13'], ['10', '0.479, 0.272, 0.249', '0.007', '5.23']]} />
<Prose>Every weight gives a resting place, but which weight is right? If all advantages were ten times larger, the weight would have to be ten times larger for the same answer. So the PPO paper sets a target KL, <M>{"\\delta_{\\text{KL}}"}</M>, and adapts the weight after every update: if the KL came out below <M>{"\\delta_{\\text{KL}}/1.5"}</M>, halve <M>{"c_{\\text{pen}}"}</M>; if it came out above <M>{"1.5\\,\\delta_{\\text{KL}}"}</M>, double it. Note the difference from TRPO. This rule <em>aims</em> at a KL. The update that overshot is kept, and only the next one pays.</Prose>
<Prose>In the paper’s test on seven simulated robots, with three runs each, clipping scored 0.76, 0.82 and 0.70 for the widths 0.1, 0.2 and 0.3, and the penalty with an adapted weight 0.68 to 0.74, depending on its target. The scale has 0 for a random policy and 1 for the best result. So the best width beat every penalty, but the ranges overlap. Hsu and others later built cases where the penalty is the better choice. Neither settles the matter for your task. In the lab above, set the brake to “penalty” and compare.</Prose>

<H2>{"6. The whole loop"}</H2>
<Prose>With a brake in place, a complete algorithm is short. One update has three parts: collect, freeze, and go over the batch several times.</Prose>
<LoopFigure />
<Prose>The frozen part deserves a second look. The old log-chances, the advantages and the value targets are computed once, before any weight moves, and stay as they are for all passes. Three losses are added up for each minibatch: the clipped policy loss; the squared error of the critic, with weight <M>{"c_{\\text{v}}"}</M>; and minus the entropy of the policy, with weight <M>{"c_{\\text{ent}}"}</M>, which is 0 in our runs. (The last one is the entropy bonus of <a href={gradients + '#10-deeper-an-entropy-bonus'}>Policy Gradient Methods</a>.) The gradient of the sum is shortened if it is longer than 0.5, and Adam takes one step. A <strong>pass</strong>, called an epoch in code, goes once through all 2,048 steps. Here that is eight gradient steps, so clipping can already act within the first pass.</Prose>
<Prose>The advantages come from <a href={advantages}>GAE</a>, with <M>{"\\gamma=0.99"}</M> (a reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M>) and <M>{"\\lambda=0.95"}</M>, which leans towards longer looks ahead. An episode that <em>ended</em> has no next value. One that was <em>cut</em> by a time limit, or a batch that simply <em>ran out</em>, keeps it, by the rules of <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>.</Prose>
<Program file="ppo.py" />
<Prose>Common code, ours included, leaves out the <M>{"\\gamma^t"}</M> in front of each step. That update need not be the gradient of any function; in some tasks it still is one (<a href="https://arxiv.org/abs/1906.07073">Nota and Thomas</a>).</Prose>
<Prose>One line needs care: the advantages are normalised inside each minibatch. Taking away the mean can turn the sign of a sample, and with it the side on which it falls silent. In a minibatch whose average advantage is +4, a sample with +1 counts as −3. It asks for its action to become rarer although the action was better than expected. <a href={advantages + '#10-normalising-advantages'}>The GAE lesson</a> shows that in a single state taking away the mean only shrinks the average update and keeps its direction, but that dividing by the spread as well can reverse what is learned when rewards are rare and large.</Prose>
<Prose>There is a cheap first test of any PPO program: in the first minibatch of the first pass every ratio must be exactly 1, because nothing has moved. <Id>update</Id> records it, and <a href={files + 'test_ppo.py'}><Id>test_ppo.py</Id></a> checks it, together with the six cases, both kinds of mask, and the penalty against its exact answer.</Prose>
<Prose>With one pass, the whole batch as one minibatch, <M>{"\\lambda=1"}</M>, no normalising and the same optimiser, the clipping never acts and the loop is the A2C of <a href={gradients}>Policy Gradient Methods</a>. Huang and others ran both and got the same weights.</Prose>
<Prose>There is no single “PPO setting”. The paper uses 1 copy with 2,048 steps, 10 passes and minibatches of 64 for simulated robots; for Atari games 8 copies with 128 steps, 3 passes (4 in the released code), minibatches of 256 and a clip width that falls from 0.1.</Prose>
<CodeBlock filename="sb3_ppo.py" language="python" title="The same algorithm from Stable-Baselines3 (not run here: the library is not installed on our machine)">{SB3}</CodeBlock>

<H2>{"7. Does it learn, and does it need the brake?"}</H2>
<Prose>The first test is our own CartPole, written from Gymnasium’s documented equations: keep a pole upright on a cart, one point for each step, at most 500. This is the printed output for seed 0.</Prose>
<Output file="ppo.py" />
<Prose>Seed 0 is not a lucky pick: on ten other seeds all ten runs ended at 500. Look at the last column first and then at the others: the policy keeps the pole up from update 15 on, while the explained variance falls back to about 0. Section 8 says why that need not worry you.</Prose>
<Prose>CartPole is too easy to compare versions, so the comparisons use a harder task, our own Pendulum: swing a hanging rod up with a weak motor and hold it there. An episode lasts 200 steps and is always cut, never ended. Here <M>{"\\gamma=0.9"}</M> and rewards are multiplied by 0.1 for training; every score below is in the original rewards. The return is negative, a cost. Random torque scores about −1,240, and a simple hand rule about −150. PPO here can hardly beat −150, so there is little room at the top.</Prose>
<Prose>Four versions: with clipping or without, with one pass or with ten. All see the same 61,440 steps of the world. Each uses the step size that did best in tuning, with six other runs for each size, since a brake and a step size do related work. We tried five sizes for each version, six for ten passes without clipping, and nine for one pass with clipping, whose best range was narrow. Then we trained 16 fresh runs of each.</Prose>
<BrakeFigure />
<Table caption="Final return on our Pendulum, 16 fresh runs each: mean of the middle half, with a 95% interval" headings={['Version', 'Step size', 'After 20,480 steps', 'At the end', 'Lowest and highest run']} rows={[
  ['clip 0.2, 10 passes', '0.003', '−196 [−204, −187]', '−185 [−201, −177]', '−255, −169'],
  ['clip 0.2, 1 pass', '0.03', '−1,073 [−1,137, −991]', '−304 [−330, −270]', '−558, −182'],
  ['no clipping, 10 passes', '0.0003', '−1,351 [−1,462, −1,239]', '−1,010 [−1,054, −977]', '−1,161, −937'],
  ['no clipping, 1 pass', '0.001', '−1,224 [−1,252, −1,208]', '−1,191 [−1,205, −1,168]', '−1,287, −1,109'],
  ['penalty, 10 passes', '0.01', '−199 [−222, −186]', '−176 [−196, −168]', '−232, −164'],
]} />
<Prose>With ten passes, the version with clipping ended 825 points higher [790, 870] than the one without. But be careful with the lower line. In tuning only 1 of 36 such runs ended above −700, so which step size came out best was mostly chance. We later trained 16 more runs without clipping, at step 0.003, for section 8. Six of them ended above −700, the best at −227; the other ten did not learn, the worst at −1,461. Their middle-half mean is −808. Against these runs the lead of clipping is 623 points [315, 874].</Prose>
<Prose>So ten passes can work here without clipping, but not dependably. What clipping added is that they worked every time: all 16 runs with it ended above −260. It made ten passes <em>reliable</em>, not possible. With one pass and no clipping, no run learned, in tuning or afterwards. That is a result about this Pendulum and this budget, not about policy gradients in general: on the easier CartPole, the A2C of <a href={gradients + '#9-our-cartpole-measured'}>Policy Gradient Methods</a>, also one pass without clipping, did learn in 8 of 12 runs. Longer training might change the picture: with ten passes and no clipping the return was still rising slowly at the end. And the published table in section 11 has a tuned PPO without clipping that does well.</Prose>
<Prose>Now the two versions with clipping. Ten passes ended higher, by 120 points [83, 146], each at the step size chosen in tuning. One pass learned too, so repeated passes were a help here, not a condition. After a third of the training the gap was far larger, 877 points. Do not read the gap as the effect of the passes alone, since the step size and the number of gradient steps differ as well.</Prose>
<Prose>The penalty of section 5 ended close to clipping. We make no claim between the two, because we took its target KL of 0.01 from the paper and did not tune it.</Prose>

<H2>{"8. The instruments"}</H2>
<Prose>A falling loss says little here, because the objective is new for every batch. PPO programs print other numbers. Each answers one question and is silent on others.</Prose>
<H3>{"KL: how far did the policy move?"}</H3>
<Prose>For a small set of actions or a Gaussian the KL can be computed exactly in every visited state, and our programs do that. Libraries often estimate it from the drawn actions. Take the old mix 0.5, 0.3, 0.2 and a new one of 0.40, 0.24, 0.36, whose KL is 0.0610.</Prose>
<Table caption="Three estimates of the same KL from drawn actions" headings={['What is averaged', 'Jazz', 'Pop', 'Folk', 'Average', 'Spread of one draw']} rows={[
  ['− log ratio', '0.223', '0.223', '−0.588', '0.0610', '0.324'],
  ['(ratio − 1) − log ratio', '0.023', '0.023', '0.212', '0.0610', '0.076'],
  ['half of (log ratio)²', '0.025', '0.025', '0.173', '0.0545', '0.059'],
]} />
<Prose>The first two are right on average. The second is much steadier and never negative, and a small batch of the first can report a negative “KL”. The third is slightly off. All of them have one weakness in common when they are computed on the batch that trained the policy: that batch is no longer a fresh sample for it. Also check <em>where</em> a program measures. Baselines averages over all minibatches of all passes, CleanRL prints the last minibatch, and Stable-Baselines3 averages over the last pass. Ours uses the whole batch after the last step. Numbers from different programs are not comparable without this.</Prose>
<H3>{"Clip fraction: how many samples lie outside?"}</H3>
<Prose>This is the share of samples with a ratio outside the band. It is <em>not</em> the share of silent samples: of the four kinds of sample outside the band, two still pull. Our programs print both.</Prose>
<H3>{"Explained variance: does the critic follow the returns?"}</H3>
<Equation label="Explained variance">{"1-\\frac{\\operatorname{Var}(\\text{target}-V)}{\\operatorname{Var}(\\text{target})}"}</Equation>
<Prose>It is 1 for a critic that is right up to a constant, 0 for one that is no better than any constant, and below 0 for a worse one. It has two traps. An episode with rewards 3, −1, 2, 0 shows both; the critic says 8, 6, 4, 2.</Prose>
<Table caption="Explained variance of the same critic, for targets made in four ways" headings={['λ of the targets', '0', '0.5', '0.95', '1 (the true returns)']} rows={[['explained variance', '0.76', '0.83', '0.45', '0.23'], ['with 100 added to every value, targets kept', '0.76', '0.83', '0.45', '0.23']]} />
<Prose>The targets of GAE contain the critic’s own values unless <M>{"\\lambda=1"}</M>, so the critic is partly compared with itself. And a constant error does not show at all.</Prose>
<Prose>The first trap can be avoided. Play fresh episodes with the finished policy and compare the critic with the complete returns that followed. We do both below.</Prose>
<H3>{"Three versions on the same instruments"}</H3>
<Prose>We watched three versions of the Pendulum program, 16 runs each. <em>Unchanged</em> is clip 0.2 with 10 passes and step 0.003. <em>Step 0.09</em> is the same with a step 30 times larger. <em>Clipping removed, step 0.003</em> changes nothing else. The drawing in section 7 also has a version with no clipping, at step 0.0003, its best in tuning. That one asks whether PPO without clipping can be made to work. This one asks what you would see if clipping were missing by mistake.</Prose>
<PanelLab />
<Table caption="16 runs each. Final return: mean of the middle half. Other columns: median over the runs; for KL, clip fraction and ratio, of each run’s largest update" headings={['Version', 'Final return', 'Lowest and highest run', 'KL', 'Clip fraction', 'Largest ratio', 'Explained variance at the end', 'The same, with complete returns']} rows={[
  ['unchanged', '−185', '−255, −169', '0.041', '0.38', '3.5', '0.999', '0.999'],
  ['step 0.09', '−807', '−1,614, −256', '28', '0.98', '118', '0.998', '0.997'],
  ['clipping removed, step 0.003', '−808', '−1,461, −227', '20', '0.96', '1,614', '0.998', '0.997'],
]} />
<Prose>Three things to read here. First, the healthy version leaves the band as well: its largest ratio is 3.5 and at some update more than a third of the samples lie outside, while the KL stays near 0.04. That is section 4 in a real run. Second, clipping did not hold a step that was 30 times too large: the KL jumped to 28. KL, clip fraction and ratio all show it at once. Third, the explained variance shows nothing. It ended above 0.9 on both measures in all 48 runs, good and bad.</Prose>
<Prose>Of the 16 runs with clipping removed, 7 scored below −900 with an explained variance of at least 0.9 on both measures. So explained variance is about the critic, not about the policy. We had already seen this in 5 of 6 tuning runs; these 16 fresh runs check it. The other way round, the CartPole output in section 7 has a policy that nearly always reaches 500 with an explained variance near 0. A likely reason: once nearly every episode lasts the full 500 steps, the returns differ little between states, and little variance is left to explain.</Prose>
<Prose>There is no fixed border for a healthy KL. As a habit: look at the KL over the updates, look for jumps rather than for a level, and always print the return beside it.</Prose>

<H2>{"9. Deeper: when to end the passes early"}</H2>
<Prose>If the KL jumps in the middle of an update, why carry on? Several programs can stop. They share a name, <Id>target_kl</Id>, and do different things.</Prose>
<Table caption="Early stopping in released code (read 24 December 2026)" headings={['Program', 'Measures', 'When', 'Stops above', 'What stops']} rows={[
  ['Spinning Up', '− log ratio, whole batch', 'before each policy step', '1.5 × 0.01', 'policy steps; the critic goes on'],
  ['Stable-Baselines3', '(ratio − 1) − log ratio, one minibatch', 'before each step', '1.5 × target_kl; off by default', 'policy and critic'],
  ['CleanRL', 'the same, last minibatch of the pass', 'after each pass', 'target_kl; off by default', 'policy and critic'],
]} />
<Prose>OpenAI Baselines, the authors’ own code, has no such stop. None of them takes back the step that crossed the line. TRPO would. So this is a third brake beside clipping and the step size, and the only one that looks at the quantity we care about. Print the KL first. If it jumps, lower the step size or the number of passes; a stop is a safety net for the rest. <Id>ppo.py</Id> has one, <Id>stop_kl</Id>, measured on the whole batch after each pass. Our comparisons leave it off, so we cannot say what it would change there.</Prose>

<H2>{"10. Deeper: one detail at a time"}</H2>
<Prose>The released PPO code contains several steps that the paper does not mention, and one, the falling step size, that it lists only for Atari games. Do they matter? We took clip 0.2 with 10 passes and step 0.003, changed one thing at a time, and trained 16 fresh runs of each. We did it twice: with rewards multiplied by 0.1, and with raw rewards. The five changes:</Prose>
<ul><li><strong>No normalising:</strong> the advantages keep their own mean and spread.</li>
<li><strong>Value clipping:</strong> the critic’s new value may not move further than 0.2 from its old one without losing its slope.</li>
<li><strong>Default start:</strong> PyTorch’s usual starting weights, instead of orthogonal ones with a very small last layer in the policy.</li>
<li><strong>Constant step size</strong>, instead of one that falls to 0.</li>
<li><strong>No gradient limit</strong>, instead of shortening the joint gradient to 0.5.</li></ul>
<Table caption="Difference to the unchanged version with rewards × 0.1, with 95% intervals; above 0 is better" headings={['Change', 'After 20,480 steps', 'At the end']} rows={[
  ['(unchanged version)', '−204 [−213, −195]', '−185 [−193, −179]'],
  ['no normalising', '−17 [−58, 0], on the edge of 0', '+1 [−7, 13], not settled'],
  ['value clipping', '−634 [−692, −563]', '−10 [−26, 3], not settled'],
  ['default start', '+21 [5, 32]', '+7 [−1, 18], not settled'],
  ['constant step size', '−3 [−27, 14], not settled', '−5 [−23, 10], not settled'],
  ['no gradient limit', '−6 [−22, 9], not settled', '−1 [−10, 8], not settled'],
]} />
<Table caption="Difference to the unchanged version with raw rewards" headings={['Change', 'After 20,480 steps', 'At the end']} rows={[
  ['(unchanged version)', '−418 [−552, −324]', '−198 [−216, −189]'],
  ['no normalising', '+56 [−215, 209], not settled', '−1 [−27, 23], not settled'],
  ['value clipping', '−727 [−839, −588]', '−703 [−775, −597]'],
  ['default start', '+137 [−16, 281], not settled', '+12 [−3, 30], not settled'],
  ['constant step size', '+7 [−143, 165], not settled', '−93 [−151, −47]'],
  ['no gradient limit', '−293 [−457, −75]', '−18 [−51, 6], not settled'],
]} />
<Prose>On one small task, with this budget and rewards × 0.1, these changes made no visible difference to the final score. With raw rewards two of them did: value clipping and the constant step size. Published tests found several of them important on larger tasks. Test a detail on your task, at your reward scale.</Prose>
<Prose>The early column says more. Most versions end near our hand rule, with little room above, and that hides differences. Value clipping made learning much slower even where the final score looks the same, and with raw rewards the gradient limit helped at first. All of this holds at the step size tuned for the unchanged version with scaled rewards; a changed version might prefer another. Do not compare the two tables with each other: the raw version has no step size of its own. With twenty differences, one interval may also miss 0 by chance. Two early ones with scaled rewards are small: the loss without normalising lies on the edge of 0, and the default start gained 21 points [5, 32]. Neither is settled at the end.</Prose>
<Prose>Only one result was predicted beforehand: with raw rewards value clipping hurt here, and in six tuning runs it did so at each of three step sizes. The reason can be computed. Say the old value is −40, the target −60 and the width 0.2. The loss takes the larger of the plain error and the error of the clipped value. Once the new value is below −40.2 the clipped error is the larger, and it is flat.</Prose>
<ValueClipFigure />
<Prose>So one value on its own stops soon after it has moved by 0.2, however far away its target is. In a network values do move further, for reasons you know from section 4: they share weights, and the optimiser keeps rolling. But the direction is the same. The critic learns more slowly, and with raw rewards it has further to go. Stable-Baselines3 leaves value clipping off by default. Andrychowicz and others found that it hurt in their tests.</Prose>
<Prose>What did others find? Engstrom and others: scaling the rewards, a falling step size and the start mattered on simulated robots. Andrychowicz and others: rescaled observations, a very small last layer in the policy, and several passes mattered; normalising the advantages hardly did. The lists differ, and so do the tasks and the starting versions.</Prose>
<Program file="compare.py" />
<Output file="compare.py" />

<H2>{"11. PPO beside TRPO"}</H2>
<Table caption="What each method does" headings={['Point', 'TRPO', 'PPO with clipping']} rows={[
  ['limits', 'the average KL of the whole update', 'the reward of each sample for going further'],
  ['an update that goes too far', 'is undone', 'is kept; you see it in the KL'],
  ['steps on one batch', 'one long, checked step', 'many short ones'],
  ['needs', 'second derivatives by products, a line search', 'an ordinary optimiser'],
  ['one network for policy and critic', 'awkward', 'simple'],
  ['settings to choose', 'KL limit, damping', 'step size, passes, minibatch, clip width'],
]} />
<Prose>Which one learns better? The PPO paper reported it ahead of TRPO on almost all of seven simulated robots, with three runs each. Engstrom and others then took the two apart. The released PPO code contained many small changes that the paper hardly mentions or leaves out. They gave the same changes to TRPO and took them away from PPO, with at least 80 trained agents for each number.</Prose>
<Table caption="Average return with 95% intervals, from Engstrom and others (2020), tables 2 and 3" headings={['Method', 'Walker2d', 'Hopper', 'Humanoid']} rows={[
  ['PPO, plain', '2735 [2602, 2866]', '2142 [2008, 2279]', '674 [656, 695]'],
  ['TRPO, plain', '2791 [2709, 2873]', '2043 [1948, 2136]', '586 [576, 596]'],
  ['PPO with the extras', '3292 [3157, 3426]', '2513 [2391, 2632]', '806 [785, 827]'],
  ['TRPO with the extras', '3050 [2976, 3126]', '2466 [2381, 2549]', '1030 [979, 1083]'],
  ['PPO with tuned extras, no clipping', '2867 [2701, 3024]', '2371 [2316, 2424]', '831 [798, 869]'],
]} />
<Prose>Read it with the intervals. Plain PPO and plain TRPO are close on Walker2d and Hopper, and PPO is ahead on Humanoid. With the extras PPO is clearly ahead on Walker2d, the two overlap on Hopper, and TRPO is clearly ahead on Humanoid. In all six pairs of plain against extras, the extras help. The last row has no clipping at all and still beats plain PPO on average on all three tasks, though its extras and settings were tuned for it.</Prose>
<Prose>So “PPO beats TRPO because of clipping” is not what the evidence says. A larger study by Andrychowicz and others, with more than 250,000 trained agents, still recommends the PPO loss, best on four of five tasks among the losses it tried. The two fit together: clipping is a good simple default, and part of its fame belongs to the code around it. If you want an update whose average KL on the collected batch cannot exceed a set limit, use TRPO. If you want an ordinary optimiser, shared networks and little code, use PPO and watch the KL.</Prose>

<H2>{"12. Choosing settings, and repairing a run"}</H2>
<Prose>Start with common values: clip 0.2, GAE with <M>{"\\lambda=0.95"}</M>, Adam at 3·10⁻⁴ to 10⁻³ falling to 0, advantages normalised, value clipping off. If rewards are large, multiply them by a fixed factor below 1. Then tune the step size first, then the number of passes, then the size of the batch. For the clip width start at 0.2, and try 0.1 and 0.3 if you can afford it. In the paper’s test 0.2 did best on average, but Andrychowicz and others found tasks where a lower or a higher width did better, and advise trying both.</Prose>
<Table caption="Symptoms and first checks" headings={['What you see', 'First check', 'Then']} rows={[
  ['Ratios differ from 1 in the first minibatch', 'a fault in the program: follow one sample by hand', 'tune nothing until it is fixed'],
  ['KL and largest ratio jump, the return falls', 'step size', 'fewer passes; a stop at a KL'],
  ['KL near 0, nothing is learned', 'are the advantages all near 0? is the step size too small?', 'more passes, larger step size'],
  ['Explained variance stays near 0', 'the size of the returns', 'scale the rewards; turn value clipping off; train the critic longer'],
  ['The entropy drops early and the return stops rising', 'is the policy nearly certain in most states?', 'an entropy bonus; smaller steps'],
]} />
<Prose>Know its weak side as well. PPO throws every batch away after a few passes, and methods that keep old experience need far fewer steps on many tasks. Hsu and others describe three situations where the usual design fails: rewards that vanish when an action goes far out of range, many listed actions of which few pay, and a start close to a poor local best.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Five samples — core"}</H3>
<Prose>The clip width is 0.1. Five samples have the ratios 1.15, 1.15, 0.85, 0.85, 1.05 and the advantages 2, −1, 1, −3, −0.5. (a) Which of them are silent? (b) What is the clip fraction, and what is the share of silent samples? (c) Compute the surrogate and the clipped objective.</Prose>
<details><summary>Hint</summary><Prose>For each sample ask two questions: is it outside the band, and is that the side it asked for?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The first (good, already likelier) and the fourth (bad, already rarer). The second and third are outside too, but on the wrong side for them, so they pull. (b) Four of five lie outside: 0.8. Two of five are silent: 0.4. (c) The surrogate terms are 2.3, −1.15, 0.85, −2.55, −0.525, average −0.215. Clipping changes the first to 2.2 and the fourth to −2.7. The average is −0.265, below the surrogate, as it must be.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A weight that adapts — core"}</H3>
<Prose>Two actions have old chances 0.25 and 0.75 and advantages 3 and −1. (a) Use the formula of section 5 with <M>{"c_{\\text{pen}}=4"}</M>, and check that <M>{"\\nu=5"}</M> makes the chances add up to 1. What is the KL? (b) The target is <M>{"\\delta_{\\text{KL}}=0.015"}</M>. Suppose the same batch came back at every update, always starting from the old policy. The KL is 0.031 for a weight of 8 and 0.0068 for 16. Follow the weight for five updates. What do you notice?</Prose>
<details><summary>Hint</summary><Prose>The weight changes only if the KL is outside the range from 0.01 to 0.0225.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"4\\cdot0.25/(5-3)=0.5"}</M> and <M>{"4\\cdot0.75/(5+1)=0.5"}</M>. The KL is <M>{"0.25\\ln0.5+0.75\\ln1.5=0.131"}</M>. (b) 0.131 is too much, so 8. Then 0.031 is still too much, so 16. Then 0.0068 is too little, so back to 8. From there it goes 16, 8, 16 for ever. A factor of 2 is coarse: no weight that it can reach lands inside the range. The average KL is still held to the right size, and that is all the rule tries to do.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Choose the width backwards — core"}</H3>
<Prose>(a) One good action has the old chance 0.02, all others are bad. Which is the largest clip width for which its ratio comes to rest at 2 or less? (b) Another good action has the old chance 0.95. For which widths does it ever fall silent?</Prose>
<details><summary>Hint</summary><Prose>For (b): how large can its ratio get at all?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"1+\\text{clip}\\cdot0.98/0.02\\le2"}</M> gives a width of at most 1/49, about 0.020. (b) Its ratio cannot be larger than 1/0.95 = 1.053. It falls silent only for widths below 1/19, about 0.053. A single width cannot be right for rare and common actions at the same time, which is one reason to watch the KL as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. From rupees to paise — core"}</H3>
<Prose>A shop’s pricing agent is trained with PPO. A colleague changes the reward from rupees to paise, so every reward is 100 times larger. The advantages are normalised in each minibatch. Which of these now act differently: the policy loss, the clip width of the policy, a clip width of 0.2 on the critic’s value, the limit of 0.5 on the joint gradient, the weight of the entropy bonus, the explained variance? What changes if the advantages are not normalised?</Prose>
<details><summary>Hint</summary><Prose>Write the unit beside each quantity. A ratio has none.</Prose></details>
<details><summary>Solution</summary><Prose>Two act differently at once. The value width was 0.2 rupees and is now 0.2 paise, 100 times tighter. And the critic’s error, now in paise, makes the joint gradient much longer, so the limit shortens it more often, and the policy’s part is shortened with it. The policy loss, its clip width and the entropy weight stay as they were, because normalised advantages have no unit. The <em>formula</em> of the explained variance has no unit either, but its value in training will change: targets 100 times larger take the critic far longer to reach. Without normalising, the policy loss grows by 100 as well, and the entropy bonus becomes 100 times weaker beside it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two broken programs — deeper"}</H3>
<Prose>Program A prints a ratio of 1.000 in every minibatch of every pass, while the entropy falls from update to update. Program B prints ratios between 0.6 and 1.7 in the very first minibatch. Give a likely cause for each, and a test that would show it.</Prose>
<details><summary>Hint</summary><Prose>The ratio compares two log-chances. For each program, ask when and for which action each of the two was computed.</Prose></details>
<details><summary>Solution</summary><Prose>A: the policy does move, since the entropy falls, but the ratio does not see it. The old log-chances are computed again with the current weights, so nothing is ever clipped. <em>Test:</em> take one very large step and print the ratio again for the same samples; it must differ from 1. B: the old and the new log-chance do not belong to the same thing. Perhaps the action was limited to the legal range before it was stored, while the log-chance is that of the action before the limit; or the network uses random dropout; or the observations were rescaled in between. <em>Test:</em> before any step, compute the log-chances again for the stored observations and actions, and compare them one by one with the stored ones.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Stop the policy, not the critic — deeper, code"}</H3>
<Prose>Change <Id>ppo.py</Id> so that the policy stops at a KL limit within an update while the critic finishes its passes. A colleague suggests multiplying the policy loss by 0 from that moment on. Write a test that shows whether this works, and a version that passes it.</Prose>
<details><summary>Hint</summary><Prose>Copy the policy’s weights at the moment of the stop and compare them at the end of the update. Section 4 names what may still move them.</Prose></details>
<details><summary>Solution</summary><Prose>The test compares all policy weights after the stop with a copy; they must be identical, while the critic’s must have changed. The colleague’s version fails it. With a loss of 0 the slope is 0, but Adam’s running average is not, and the policy rolls on. Use two optimisers, one for each network, and stop calling the policy’s <Id>step</Id>. The limit on the gradient then has to be applied to each network separately. That also changes training before the stop, since a long critic gradient no longer shortens the policy’s, so compare runs with and without the stop in the <em>same</em> version of the program.</Prose><Program file="stop_policy.py" /><Output file="stop_policy.py" /></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/">Huang and others (2022), The 37 Implementation Details of Proximal Policy Optimization</a>. A patient walk through the released code, with recurrent policies, several choices per step and Atari frames, which we leave out.</li>
<li><a href="https://github.com/vwxyzjn/cleanrl/blob/master/cleanrl/ppo.py">CleanRL, ppo.py</a>. Another complete PPO in one file; a good one to compare with ours line by line.</li>
<li><a href="http://joschu.net/blog/kl-approx.html">Schulman (2020), Approximating KL Divergence</a>. Where the three estimates of section 8 come from.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1707.06347">Schulman, Wolski, Dhariwal, Radford and Klimov (2017), Proximal Policy Optimization Algorithms</a>, version 2: both objectives, the rule for the weight, the algorithm, the settings and the scores quoted in sections 5, 6 and 11.</li>
<li><a href="https://arxiv.org/abs/2005.12729">Engstrom and others (2020), Implementation Matters in Deep Policy Gradients</a>: tables 2 and 3, and ratios and KL during training.</li>
<li><a href="https://arxiv.org/abs/2006.05990">Andrychowicz and others (2020), What Matters in On-Policy Reinforcement Learning?</a>: the large study of details. It reads a high percentile over many random settings, not an average over seeds of one setting.</li>
<li><a href="https://arxiv.org/abs/1903.07940">Wang, He and Tan (2019), Truly Proximal Policy Optimization</a>: why the ratio can leave the range, why a bounded ratio does not bound the KL, and the role of the minimum.</li>
<li><a href="https://arxiv.org/abs/1906.07073">Nota and Thomas (2019), Is the Policy Gradient a Gradient?</a>: the missing <M>{"\\gamma^t"}</M>.</li>
<li><a href="https://arxiv.org/abs/2205.09123">Huang and others (2022), A2C is a special case of PPO</a>.</li>
<li><a href="https://arxiv.org/abs/2009.10897">Hsu, Mendler-Dünner and Hardt (2020), Revisiting Design Choices in Proximal Policy Optimization</a>: the three situations named in section 12. We read the abstract, the introduction and section 3.1.</li>
<li>Code, read on 24 December 2026: <a href="https://github.com/openai/baselines/tree/ea25b9e8b234e6ee1bca43083f8f3cf974143998/baselines/ppo2">OpenAI Baselines, ppo2</a> (commit ea25b9e8), <a href="https://github.com/DLR-RM/stable-baselines3/blob/master/stable_baselines3/ppo/ppo.py">Stable-Baselines3</a>, <a href="https://github.com/openai/spinningup/blob/master/spinup/algos/pytorch/ppo/ppo.py">Spinning Up</a>.</li>
<li>Gymnasium, <a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/">Cart Pole</a> and <a href="https://gymnasium.farama.org/environments/classic_control/pendulum/">Pendulum</a>: the equations and limits of our two tasks.</li>
<li><a href="/learn-code/ppo/data-provenance.md">About the data</a> and <a href="/learn-code/ppo/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: experience is expensive, so PPO goes over each batch several times. The clipped objective takes away a sample’s reward for moving its choice further than a set width in its own direction; four of six cases still pull. The policy can move further all the same, because other actions make room, because an edge cannot be reached, in the first step, or by the optimiser’s momentum. So measure the KL. The penalty version charges for distance and adapts its price. Around either brake stands a loop of collecting, freezing and passes, and a set of details whose effect depends on the task and on the size of the rewards.</Prose>
<Prose>And the radio host? They may go over tonight’s notes as often as they like, as long as each song stops talking once its style has moved by a set amount, and they check how far the whole mix has moved before they go on air. Then they need new notes.</Prose>
<Prose>You have the essentials if you can, without the page: fill in the six cases; give an example with a ratio of 1.8 and a small KL; write the order of one update and say what is frozen; read a line with KL, clip fraction, largest ratio and explained variance and say what each cannot tell; and explain what Engstrom’s table says about clipping. Given a new task, scale the rewards, run the first-minibatch check, tune the step size, and compare two versions on fresh seeds.</Prose>
<Prose>Several lessons continue from here. <a href={rlhf}>RLHF</a> uses the same loss on text. <a href={lesson('ddpg-td3-continuous-action-spaces')}>DDPG, TD3 & Continuous Action Spaces</a> and <a href={lesson('sac-soft-actor-critic-maximum-entropy-rl')}>SAC</a> keep old experience much longer. <a href={lesson('a3c-impala-scalable-distributed-rl')}>A3C, IMPALA & Scalable Distributed RL</a> collects with many workers whose policies are slightly old. <a href={lesson('multi-agent-rl-marl')}>Multi-Agent RL</a> uses PPO for several agents at once. <a href={lesson('safe-rl-constrained-mdps')}>Safe RL & Constrained MDPs</a> adds a limit on harm to policy learning of this kind.</Prose></section>
</div> };
