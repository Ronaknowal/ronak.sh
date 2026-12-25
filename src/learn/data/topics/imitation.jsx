import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AnswersFigure, CoverFigure, CueFigure, DaggerFigure, EndsFigure, FewWalksFigure, FutureFigure, GrowthFigure, NotesFigure, PathFigure, PaysFigure, RoutesFigure, RunsFigure, VisitsFigure } from '../../components/lesson-labs/imitation-reading-flow/ImiFigures.jsx';
import { AskLab, GrowthLab, PayLab, RewardLab } from '../../components/lesson-labs/imitation-reading-flow/ImiLabs.jsx';
import { Table } from '../../components/lesson-labs/imitation-reading-flow/ImiShared.jsx';
import { answerRows, calmRows, methodRows } from '../imitation-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/imitation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="imi-branch" aria-label={`Deeper branch: ${title}`}><p className="imi-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="imi-branch-end">End of the deeper branch.</p></section>;
const topic = id => `/learn/topic/${id}`;
const mdp = topic('mdps-bellman-equations-dynamic-programming'), policyGradient = topic('policy-gradient-methods-reinforce-a2c'), sac = topic('sac-soft-actor-critic-maximum-entropy-rl'), shaping = topic('reward-shaping-intrinsic-motivation-curiosity-rnd'), contracts = topic('rl-environment-contracts-termination-evaluation');
const logistic = topic('linear-logistic-regression'), gan = topic('generative-adversarial-networks-gan-fundamentals'), seq2seq = topic('sequence-to-sequence-encoder-decoder'), causal = topic('causal-inference-do-calculus'), rlhf = topic('rlhf-reinforcement-learning-from-human-feedback');
const offline = topic('offline-rl-conservative-q-learning-cql'), iql = topic('iql-implicit-q-learning'), dt = topic('decision-transformer-sequence-modeling-for-rl'), simToReal = topic('sim-to-real-transfer-domain-randomization'), robots = topic('imitation-learning-learning-from-demonstrations');

export const sections = [['1-copy-the-porter', '1. Copy the porter'], ['2-a-mistake-leads-to-a-new-place', '2. A mistake leads to a new place'], ['3-ask-again-where-the-copy-stands', '3. Ask again where the copy stands'], ['4-the-same-number-of-answers', '4. The same number of answers'], ['5-which-reward-was-it', '5. Which reward was it?'], ['6-the-most-even-explanation', '6. The most even explanation'], ['7-match-the-visits', '7. Match the visits'], ['8-the-end-must-be-paid-too', '8. The end must be paid too'], ['9-when-the-notes-mislead', '9. When the notes mislead'], ['10-judge-and-choose', '10. Judge and choose'], ['practice', 'Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Inverse RL & Imitation Learning (GAIL, DAgger, BC)', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="imi-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="States, policies, values and visits, as in MDPs, Bellman Equations & Dynamic Programming; the update of a policy from sampled returns, as in Policy Gradient Methods (REINFORCE, A2C); and the soft policy, which is needed for the deeper part of section 6 only, as in SAC (Soft Actor-Critic) & Maximum Entropy RL. A classifier such as logistic regression.">Learn from an expert instead of a reward: copy the moves, find out why a good copy can still fail, ask the expert again where the copy stands, look for the reward behind the moves, and match the expert’s visits with GAIL. You will count what each method costs, and see what can mislead it.</LessonIntro>

<Prose opening="exploration">In the first lab, set the chance to find back to 0, put all mistakes in step 1 and compare with the bound. In the second, ask three questions at places of your own choice, then start again and let the copy walk. In the third, find the smallest price of mud that still explains the porter. The fourth stands in the deeper branch of section 8. There, change only the rule for the end.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7, 9 and 10, without the deeper branch in section 6. Section 8 is a deeper branch too.</Prose>

<Prose>A porter carries loads along a mountain path to a hut. The path is wet, and now and then a foot slides towards the ravine. A new porter walks behind for a few days and writes down each place and each step taken there. Then the new porter goes alone, slides once, and stands on grass where the old porter was never seen. The notes say nothing about this place. What now? Would more notes have helped, or a different way of learning?</Prose>

<H2>{"1. Copy the porter"}</H2>
<Prose>Here is the path. We invented it, like every world in this lesson.</Prose>
<PathFigure />
<Prose>There are 46 places. In each one the porter can go up, down, back or ahead. With chance 0.1 the foot slides one place towards the ravine instead. A move against a rock or the edge of the map changes nothing. Each step pays the number of the ground it is taken from, the hut pays 20 and the ravine costs 40. Both <strong>end</strong> the walk. A walk that is still going after 60 steps is <strong>cut</strong>. The two are different things, as in <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>. A reward <M>{"k"}</M> steps later counts <M>{"\\gamma^k"}</M> as much, with <M>{"\\gamma = 0.95"}</M>.</Prose>
<Prose>Our porter is the best possible one for these numbers. This porter reaches the hut with chance 0.993, in 13 steps on average. Somebody who steps at random gets there with chance 0.016.</Prose>
<Prose>The learner is never told the rewards. We know them, and use them only to judge. What the learner gets are <strong>notes</strong>: pairs of a place and the porter’s move there. One such pair is a <strong>label</strong>, one answer of the expert. The notes hold places and moves. They hold no rewards, unlike the notebook in <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>.</Prose>
<Prose>The first idea is to treat this as <a href={logistic}>classification</a>: the place is the input, the move is the class. Fit a policy to the notes and let it walk. This is <strong>behaviour cloning</strong>, BC for short. With a network one minimises the log loss of the noted moves,</Prose>
<Equation>{"-\\frac1N\\sum_{i=1}^{N}\\log\\pi_\\theta(a_i\\mid s_i)."}</Equation>
<Prose>Our copy is a simple table: at a noted place it takes the noted move. But what should it do where there is no note? We have to choose, and we shall use two rules side by side. The first takes the commonest move in all the notes. The second takes the move of the nearest noted place.</Prose>
<NotesFigure />
<Prose>These are the notes of five walks, 62 labels at 14 places. How good is the copy? The usual test for a classifier is new data of the same kind, here more of the porter’s walks. The program works this out exactly:</Prose>
<Program file="clone.py" />
<Output file="clone.py: output">{`notes of five walks (set 3): 62 labels at 14 of 46 places
  commonest  agrees on the porter's visits 0.957, on its own visits 0.925; reaches the hut 0.954
             gap in value 2.476 = losses over its own visits 2.476; over the porter's visits 1.507
  nearest    agrees on the porter's visits 0.980, on its own visits 0.979; reaches the hut 0.989
             gap in value 0.254 = losses over its own visits 0.254; over the porter's visits 0.240
  random     agrees on the porter's visits 0.968, on its own visits 0.923; reaches the hut 0.839
             gap in value 6.075 = losses over its own visits 6.075; over the porter's visits 2.058
200 other sets of five walks, commonest move: mean gap 6.94, over the porter's visits 1.12
largest loss of one move where the porter can be seen: 48.2
notes from calm days: 11 places, however many days
  commonest  reaches the hut on the wet path: 0.526
  nearest    reaches the hut on the wet path: 0.722
  random     reaches the hut on the wet path: 0.716`}</Output>
<Prose>On the porter’s visits the copy with the commonest move agrees in 96 of 100 steps. Is it a good porter? It misses the hut in 4.6% of its walks. The old porter misses it in 0.7%. And on its <em>own</em> visits it agrees less often, in 92 or 93 of 100 steps. The test looked in the wrong places.</Prose>

<H2>{"2. A mistake leads to a new place"}</H2>
<Prose>A classifier that errs on one picture sees the next picture all the same. A walker that errs stands somewhere else, and its next question is a different one. The copy was fitted on the porter’s places, and its own mistakes take it out of them. There it errs more, and gets further out. This is called <strong>compounding error</strong>, a case of <em>covariate shift</em>. A text model that is trained on true words and then reads its own has the same trouble, see teacher forcing in <a href={seq2seq}>Sequence-to-Sequence & Encoder-Decoder</a>.</Prose>
<Prose>How bad can it get? Take a task of <M>{"T"}</M> steps where a step costs between 0 and 1. The expert always makes the same move in the same place. Let <M>{"\\epsilon_c"}</M> be the chance that the copy disagrees, averaged over the <M>{"T"}</M> steps, <strong>measured on the expert’s visits</strong>. Until its first mistake the copy walks as the expert does. The chance that the first mistake has come by step <M>{"t"}</M> is at most the sum of the single chances, so at most <M>{"T\\epsilon_c"}</M>. After it, each step costs at most 1 more. There are <M>{"T"}</M> steps, so</Prose>
<Equation>{"\\text{cost}(\\text{copy}) \\le \\text{cost}(\\text{expert}) + T^2\\,\\epsilon_c."}</Equation>
<Prose>This is a result of Ross and Bagnell (2010). The extra can also never be more than <M>{"T"}</M>. A bound says how bad it can be, not how bad it is. Let a step off the path cost 1 and a step on it 0:</Prose>
<GrowthFigure />
<Prose>The bound is reached if all mistakes fall into the first step and nothing leads back. If they are spread evenly and nothing leads back, the extra is smaller but still grows faster than the task for a while. If half of the lost steps lead back, the extra is about 2 after 100 steps, and it grows in step with <M>{"T"}</M>. So “errors grow quadratically” is true as a limit, under these conditions. It is not a law for every task. What counts is whether the world lets you come back, and whether the copy knows how.</Prose>
<GrowthLab />
<Prose>On our path the damage can be written exactly. Let the loss of a move be what it costs in value if the porter does everything after it, <M>{"v_{\\text{porter}}(s)-q_{\\text{porter}}(s,a)"}</M>. Then the gap in value between porter and copy is the sum of these losses over the <strong>copy’s own</strong> discounted visits. In the output above, both are 2.476 for the commonest move. Add up the same losses over the porter’s visits and you get 1.507. That set of notes is a mild case. Over 200 other sets of five walks the mean gap is 6.94, and the porter’s visits show 1.12 of it.</Prose>
<Prose>This gives a second statement. Suppose a wrong move never costs more than <M>{"u"}</M> in later cost, and let <M>{"\\epsilon_c"}</M> now be <strong>measured on the copy’s own visits</strong>. Then</Prose>
<Equation>{"\\text{cost}(\\text{copy}) \\le \\text{cost}(\\text{expert}) + u\\,T\\,\\epsilon_c."}</Equation>
<Prose>The square is gone. The whole difference between the two lines is whose visits <M>{"\\epsilon_c"}</M> is measured on, and <M>{"u"}</M>. Do not take <M>{"u"}</M> for a small number. On our path one step into the ravine, from a place where the porter can be seen, costs 48.2.</Prose>
<FlowCheck prompt="Two copies agree with the expert in 99% of new steps of the expert. Must they do equally well alone?"><Prose>No. The number says how often they err on the expert’s places. It does not say where the errors lead, whether there is a way back, or what the copy does at places the expert never visits.</Prose></FlowCheck>

<H2>{"3. Ask again where the copy stands"}</H2>
<Prose>If the trouble lies where the copy goes, let us ask there. <strong>DAgger</strong>, short for <em>dataset aggregation</em>, is a loop from Ross, Gordon and Bagnell (2011):</Prose>
<DaggerFigure />
<Prose>In the first round nobody has a copy yet, so the porter walks. From then on the copy walks, and the porter names the right move at every place it reaches. The copy’s own move is what happens, the porter’s move is what is written down. No note is thrown away.</Prose>
<Program file="dagger.py" />
<Output file="dagger.py: output">{`walk  who     steps  end      labels  places  commonest  hut
   1  porter     13  hut          13      12  ahead      0.688
   2  copy       28  ravine       41      15  up         0.993
   3  copy       11  hut          52      15  ahead      0.960
   4  copy       12  hut          64      15  ahead      0.960
   5  copy       13  hut          77      15  ahead      0.960
   6  copy       11  hut          88      15  ahead      0.960
   7  copy       11  hut          99      15  ahead      0.960
   8  copy       13  hut         112      15  ahead      0.960`}</Output>
<Prose>The first walk of the porter gives 13 notes at 12 places, and a copy that reaches the hut with chance 0.688. Then the copy walks. It goes astray for 28 steps and ends in the ravine. That walk is bad to make and good to learn from: it adds 3 new places, and the next copy arrives with chance 0.993. Then something odd happens. Walk 3 adds no new place, and the copy gets worse. On the bad walk the porter had answered “up” so often that up was the commonest move, and the copy used it at every empty place. After walk 3 the commonest move is ahead again. So the rule for empty places is a part of the copy, and not every round brings progress.</Prose>
<Prose>DAgger does not make the steps harmless. It moves the place where mistakes are measured, from the expert’s visits to the copy’s. The paper’s guarantee has conditions: many rounds, a kind of copy that can do well on all gathered places at once, and the best round picked on fresh walks.</Prose>
<Prose>And it has a price. The porter must be there for as long as the copy practises. The copy falls while it is still bad. And the porter has to judge places where they would never stand, without walking on from there. If the expert is a slow program, the first point costs only time. In <a href={simToReal}>Sim-to-Real Transfer & Domain Randomization</a> a student is often taught in this way by a teacher that sees more. If the expert is a person and the copy drives a car, the second point rules out the simple form.</Prose>
<H3>{"What more notes can and cannot repair"}</H3>
<Prose>Would longer walking behind the porter do the same? That depends on what the porter’s days contain:</Prose>
<CoverFigure />
<Prose>On calm days nobody slides. The notes hold the same 11 places after one day and after a thousand, and none of them lies below the path. On the wet path a copy of such notes reaches the hut with chance 0.526 with the commonest move and 0.722 with the nearest place. No number of calm days changes that. On wet days the porter slides too, and shows how to climb back. Then more notes do repair the copy, only slowly, because slides are rare.</Prose>
<Prose>Try it. The lab begins with the notes of one calm day. “Ask here” asks the porter about the framed place. When the copy or the porter walks, the porter names the move at every step. Each answer costs one label. On a dry path no foot slides:</Prose>
<AskLab />
<FlowCheck prompt="You may ask three questions. Is it better to ask at places near the ravine or directly below the path?"><Prose>Try both in the lab, with each of the two rules. The places directly below the path are reached by one slide, so they are visited often. A place at the edge of the ravine matters more once you stand there, but few walks get there if the first step back is right.</Prose></FlowCheck>

<H2>{"4. The same number of answers"}</H2>
<Prose>To compare fairly, give both methods the same number of answers. A walk is not a fair unit, because a lost copy walks longer and asks more. The control is simple: the plain copy spends the same labels on more walks of the porter. Every policy is judged exactly, by its chance to reach the hut within 60 steps.</Prose>
<Prose>We ran 200 sets of notes for each method and rule. Neither method has a dial to tune. We asked for a lead of at least 5 points for DAgger at 100 answers. This number was chosen after small trials, so it is not a blind test, but the 200 sets are fresh.</Prose>
<AnswersFigure />
<Table caption="Same number of answers. Chance to reach the hut, means over 200 sets of notes; the difference in points with its 95% interval" headings={['Rule for empty places, answers', 'Copy', 'DAgger', 'Difference', 'Failed walks removed', 'Runs below 0.9', 'Falls of the DAgger copy']} rows={answerRows} />
<Prose>With 100 answers each, asking on the copy’s own walks brought 7.2 points more here (95% interval 5.9 to 8.6) with the commonest move. That is about half of the failed walks. It cost 1.08 falls on average while it gathered the notes. In the plain copy’s case only the porter walked, and fell in 0.08 of the sets.</Prose>
<Prose>With the nearest place there was almost no room left. The copy already arrives in 0.951 and even the porter in no more than 0.993. The difference was 1.5 points (0.9 to 2.1), 30% of the failed walks. From 400 answers on nothing is left to gain.</Prose>
<Prose>We compared two more pairs of arms only after we had seen the results, so take them as a hint. At 100 answers the better rule for empty places alone brought the plain copy 8.7 points (8.0 to 9.3). That copy even stands 1.4 points (0.2 to 2.7) above DAgger with the commonest move.</Prose>
<Prose>A mean also hides the runs. Here is every one of them at 100 answers:</Prose>
<RunsFigure />
<Prose>Most copies are good, and some are lost. Which kind you get depends on which slides happened to be in the notes.</Prose>
<Prose>Our copy is a table, and we choose what it does at places without notes. A network also does something there, but nobody chose it. So the size of our numbers says nothing about networks.</Prose>
<H3>{"When the notes come from calm days"}</H3>
<Prose>Now the case of section 3. Both begin with the notes of one calm walk, 11 labels. One keeps to calm days. Further calm walks add no new place, so its copy stays what it is. The other goes to the wet path and asks:</Prose>
<Table caption="Calm notes, then questions on the wet path. Chance to reach the hut, 200 runs, 95% intervals" headings={['Rule, answers in all', 'Calm notes only', 'With questions', 'Difference in points', 'Falls of the copy']} rows={calmRows} />
<Prose>Further calm days could not help. Answers on the wet path could: 41.8 points more at 100 answers with one rule and 24.4 with the other. This is the plainest answer to the question of the opening. If the notes hold no way back, more of the same notes are worth nothing.</Prose>

<H2>{"5. Which reward was it?"}</H2>
<Prose>So far we asked for moves. A move is only right for one place. If we knew what the porter <em>wants</em>, we could work out the move for any place, even on another path. Finding a reward from behaviour is called <strong>inverse reinforcement learning</strong>.</Prose>
<Prose>Say that a reward <strong>fits</strong> if the porter’s move is a best move under it, wherever the porter can be seen. In symbols, with values worked out for the porter under this reward:</Prose>
<Equation>{"q_{\\text{porter}}(s,\\text{porter’s move}) \\ge q_{\\text{porter}}(s,a)\\quad\\text{for every }a."}</Equation>
<Prose>Ng and Russell (2000) wrote down this condition, and noticed at once that it is too weak. A reward of 0 everywhere passes, since then every move is a best move. Here are more candidates, tested on our path and then used on a changed one:</Prose>
<Program file="rewards.py" />
<Output file="rewards.py: output">{`the true reward                    fits: yes  only best move: yes  on the changed path: true value   -5.01, hut 0.991
0 everywhere                       fits: yes  only best move: no 
mud costs 2 instead of 6           fits: yes  only best move: yes  on the changed path: true value  -11.78, hut 0.989
mud costs 3 instead of 6           fits: yes  only best move: yes  on the changed path: true value  -10.98, hut 0.984
mud costs 4 instead of 6           fits: yes  only best move: yes  on the changed path: true value   -5.12, hut 0.991
1 fined for every other move       fits: yes  only best move: yes  on the changed path: true value  -27.74, hut 0.000
true + shaping, score 0 at ends    fits: yes  only best move: yes
a constant c for every step:
  -1 and nothing else:           fits no  hut 0.000, ravine 1.000, still walking 0.000
  +1 and nothing else:           fits no  hut 0.000, ravine 0.001, still walking 0.999
  true reward -1:               fits yes hut 0.993
  the same, paid after the end too: fits yes
  true reward +5:               fits no  hut 0.000
  the same, paid after the end too: fits yes
for comparison, on the changed path:
  copy with endless old notes, commonest: true value  -14.60, hut 0.970
  copy with endless old notes, nearest  : true value  -19.63, hut 0.885
  even random steps: -39.32`}</Output>
<Prose>Mud at 6 and mud at 2 explain the porter equally well. The porter never walks through mud, and both rewards say so. Then rocks fall on the path, and the old way is blocked:</Prose>
<FutureFigure />
<Prose>One goes round over the grass, the other wades. No quantity of notes from the old path can tell them apart, because the old path never made the porter choose. <strong>Behaviour does not fix the reward</strong>, and it matters as soon as the world changes.</Prose>
<Prose>Two more kinds of twin are worth knowing. First, any payment for the change in a score of the places can be added, if the score is 0 at the ends. That is potential-based shaping, proved in <a href={shaping}>Reward Shaping & Intrinsic Motivation (Curiosity, RND)</a>. Second, a constant. In a world that never ends, adding the same number to every step changes nothing. A walk that ends is another matter. Add 5 to each step of ours, and the best walker never arrives: it collects 5 for as long as it can. The constant is harmless again if it is also paid after the end, for ever, which is worth <M>{"\\gamma c/(1-\\gamma)"}</M> at the last step. Remember this, it returns in section 7.</Prose>
<RewardLab />
<FlowCheck prompt="A reward that pays 0 for the porter’s move and −1 for any other fits, and the porter’s move is the only best one. Why is it still no use after the rockfall?"><Prose>It only repeats the notes. It says nothing about places that were rock before, and nothing about why the old moves were good. Its best walk on the changed path has a true value of −27.74.</Prose></FlowCheck>

<Prose>There is another way to ask for a reward: show people two results and let them choose. <a href={topic('learning-from-comparisons-reward-models-kl-control-over-optimization')}>Learning from Comparisons: Reward Models, KL Control & Over-Optimization</a> shows what such choices settle and what they leave open.</Prose>

<H2>{"6. The most even explanation"}</H2>
<Prose>Every method for inverse RL adds a rule for choosing among the rewards that fit. One could ask for the widest gap between the porter’s move and the others, or for small rewards. The most used rule today is <strong>maximum entropy</strong>, from Ziebart and others (2008): match what was seen, and beyond that claim as little as possible.</Prose>
<Prose>By hand first. Three routes lead to a village. They cross 0, 1 and 2 muddy places. We do not know which routes the porter took, only that the average was 0.5 muddy places a trip. Many shares of the three routes have this average. For example 0.7, 0.1 and 0.2. But why should the second route be rarer than the third? Nobody told us that. Among all shares with average 0.5, take the most even ones, those with the greatest entropy. They have a simple form, with one weight <M>{"\\psi"}</M> for mud:</Prose>
<Equation>{"\\text{share of a route} = \\frac{e^{\\psi\\,\\cdot\\,\\text{mud}}}{\\text{sum over all routes}}."}</Equation>
<Prose>How do we find <M>{"\\psi"}</M>? Start at 0, compare averages and correct:</Prose>
<Equation>{"\\psi \\leftarrow \\psi + (\\text{porter’s average} - \\text{mine})."}</Equation>
<Prose>At the start each route has a third, and my average is 1. So <M>{"\\psi"}</M> becomes 0 + (0.5 − 1) = −0.5. Now the average is 0.680, still too much mud, and <M>{"\\psi"}</M> goes further down. It settles at −0.834:</Prose>
<RoutesFigure />
<Prose>The entropy is 0.901, against 0.802 for the shares 0.7, 0.1, 0.2. The weight <M>{"\\psi"}</M> is the reward we were looking for: a muddy place costs 0.834. This “porter’s average minus mine” is the gradient in every maximum-entropy method. When it is zero, the learner does on average what the porter did. Abbeel and Ng (2004) showed why matching averages is enough: if the true reward is a weighted sum of the things you count, equal counts mean equal return, whatever the true weights are.</Prose>

<Branch title="maximum entropy on the whole path" next="7. Match the visits">
<H3>{"On a path where feet slide"}</H3>
<Prose>Shares of whole routes are fine as long as the walker chooses the route. On the wet path chance chooses too. If we gave each whole walk a share of <M>{"e^{\\text{reward}}"}</M>, the walker would behave as if it could choose not to slide. Ziebart, Bagnell and Dey (2010) repaired this: the entropy is counted only for the moves, each given what is known at that moment. The result is the soft policy of <a href={sac}>SAC (Soft Actor-Critic) & Maximum Entropy RL</a>, with temperature 1:</Prose>
<Equation>{"\\begin{aligned} q(s,a) &= \\psi^\\top x(s,a) + \\gamma\\,\\mathbb E[v(S')] \\\\ v(s) &= \\log\\sum_a e^{q(s,a)},\\quad \\pi(a\\mid s)=e^{q(s,a)-v(s)} \\end{aligned}"}</Equation>
<Prose>Here <M>{"x(s,a)"}</M> lists what we count for a step: path, grass or mud under the foot, arriving, falling. <M>{"\\psi"}</M> holds one weight for each. The gradient is what it was, the porter’s expected counts minus mine, with a count <M>{"k"}</M> steps later weighted by <M>{"\\gamma^k"}</M>.</Prose>
<Program file="maxent.py" />
<Output file="maxent.py: output">{`three routes with 0, 1 and 2 muddy places; the porter's average is 0.5
  weight   0.000  shares [0.333 0.333 0.333]  average 1.000  porter minus mine -0.500
  weight  -0.500  shares [0.506 0.307 0.186]  average 0.680  porter minus mine -0.180
  weight  -0.680  shares [0.567 0.287 0.146]  average 0.579  porter minus mine -0.079
  weight  -0.758  shares [0.592 0.278 0.13 ]  average 0.538  porter minus mine -0.038
  at the end: weight -0.834, shares [0.616 0.268 0.116], entropy 0.901
  shares 0.7, 0.1, 0.2 have the same average and entropy 0.802
weights found on the old path           path    grass      mud      hut   ravine   hut old, true value on the changed path
true                                   -1.00    -2.00    -6.00    20.00   -40.00   0.9926     -5.01
porter who sometimes strays            -0.46    -1.46    -5.46    30.19   -29.81   0.9926     -5.01
faultless porter, pull 0.001           -2.93    -8.39    -3.93    21.89   -21.08   0.9627    -12.25
faultless porter, pull 0.0001          -4.29   -12.29    -5.82    38.46   -37.28   0.9926    -11.78
the straying porter reaches the hut with chance 0.990`}</Output>
<Prose>These fits use the porter’s exact visits, as if we had endless notes. What a few noted walks would give, we did not test.</Prose>
<Prose>The first porter sometimes strays: this one follows the soft policy for the true weights. The weights found are not the true ones, but they give the same behaviour. The difference is the constant of section 5: 0.536 more for each step, and 0.536 · 0.95/0.05 = 10.2 more at both ends. On the changed path they lead to the best walk.</Prose>
<Prose>The second porter is faultless. Such a porter gives no shares to match, only yes and no, and the weights grow without limit as we loosen the small pull towards 0. The reward found with the weaker pull does well on the old path. On the changed one its true value is −11.78, because it holds mud for cheaper than grass. The notes never said otherwise. A faultless expert tells us less about what they avoid than one who sometimes strays.</Prose>
<Prose>Does a learned reward then carry over better than a copy? Sometimes. On the changed path the copies of endless old notes reach −14.60 and −19.63, the reward learned from the faultless porter −11.78, and the true reward −5.01. All of this is one change of one map.</Prose>
</Branch>

<H2>{"7. Match the visits"}</H2>
<Prose>Perhaps we do not need the reward. We want the learner to behave like the porter, and behaviour can be written as visits. Let <M>{"d(s,a)"}</M> be the share of discounted time spent at place <M>{"s"}</M> making move <M>{"a"}</M>. From these shares the policy can be read off:</Prose>
<Equation>{"\\pi(a\\mid s) = \\frac{d(s,a)}{\\sum_b d(s,b)}\\quad\\text{at every visited } s."}</Equation>
<Prose>So if the learner’s visits equal the porter’s, the learner moves like the porter. And then its return is the same for <em>every</em> reward, also for the one we do not know. Nobody has to name it.</Prose>
<Prose><strong>GAIL</strong>, <em>generative adversarial imitation learning</em> by Ho and Ermon (2016), does this with a game. A <strong>judge</strong> sees a place and a move, and says how likely it comes from the porter and not from the learner. It is the discriminator of a <a href={gan}>GAN</a>, and its best answer is the one derived there:</Prose>
<Equation>{"\\text{Judge}(s,a) = \\frac{d_E(s,a)}{d_E(s,a)+d_\\pi(s,a)}"}</Equation>
<Prose>with <M>{"d_E"}</M> for the expert’s visits and <M>{"d_\\pi"}</M> for the learner’s. If the porter spends a share of 0.3 here and the learner 0.1, the judge says 0.75. The learner is then paid for what the judge takes for the porter’s, and improves by <a href={policyGradient}>policy gradient</a> steps. New walks, new judge, and so on.</Prose>
<VisitsFigure />
<Prose>If the two sets of visits are equal, the best judge says 0.5 everywhere. Careful with papers and code: some train the judge to say 1 for the learner, as Ho and Ermon do.</Prose>
<Prose>How should an answer be turned into pay? Three forms are in use:</Prose>
<PaysFigure />
<Prose>What does the learner make smaller by following the pay? That depends on the pay. With −log(1 − Judge), the game of Ho and Ermon, and the best judge, it is the Jensen-Shannon divergence between the two sets of visits, as in the GAN lesson. Our main runs use the difference of logs. For the best judge this pay is <M>{"\\log(d_E/d_\\pi)"}</M>, and what shrinks is the Kullback-Leibler divergence <M>{"\\text{KL}(d_\\pi\\,\\|\\,d_E)"}</M>, from the learner’s visits to the expert’s. Both are 0 only if the visits are equal.</Prose>
<Prose>There are two traps here. If every pay is below 0, each step hurts, and a learner whose walk may end does best to end it quickly, in the ravine if need be. If every pay is above 0, each step is a gift, and it does best to wander and never arrive. The remedy is to count the end as a place where the walk stays for ever, let the judge see it, and pay for it. Section 8 shows both traps and the remedy.</Prose>
<H3>{"What it bought and what it cost"}</H3>
<Prose>We ran GAIL on the path in table form. The learner takes 10 walks a round for 200 rounds, the judge is the best one for the visits counted in these walks, the pay is the difference of logs, and the end counts as a place. For each move tried in a round the program takes the mean return after it, minus a running mean for the place, and cuts this improvement to the range from −10 to 10. It adds the improvement, times the step size, to the score of the move, however often the move was tried; a policy gradient step would weigh it by the visits. No score may fall more than 12 below the best one at its place. A walk that is cut counts with the steps it has and nothing after them. This holds for the learner’s walks, and for the porter’s last one, which stops when the answers are used up. Published GAIL uses networks for the learner and the judge. The size of the learner’s steps and a small floor in the judge were chosen on 10 other seeds, by the chance after 200 rounds. The best step was the smallest that we tried. Then came 50 fresh sets of notes, each with GAIL and both plain copies:</Prose>
<Table caption="What each method had, spent and reached. Chance to reach the hut with its 95% interval; steps, walks and falls are those of the learner in practice, means over runs. GAIL and the copies share 50 sets of notes" headings={['Answers and method', 'Chance of the hut', 'Own steps', 'Own walks', 'Own falls']} rows={methodRows} />
<Prose>With 25 answers GAIL reached 0.988 after 200 rounds, 18.2 points above the better copy (95% interval 15.0 to 21.3). It needed no further answer. It needed 32,640 steps of practice on the path, and 100 falls. DAgger’s copies fell about once for 100 answers. If GAIL has to stop at 5,000 own steps, its difference to the better copy is 1.3 points (−3.4 to 5.6), which 50 sets do not settle.</Prose>
<Prose>With 100 answers little room was left. After 200 rounds GAIL was 2.9 points above the better copy (0.5 to 5.5), which is 61% of the failed walks, for 120 falls. Within 5,000 own steps it was 12.3 points <em>below</em> it (9.1 to 15.3). The setting was chosen for 200 rounds. One chosen for few steps might do better there.</Prose>
<Prose>Two more pairs of rows invite a comparison that we had not planned. DAgger with the nearest place, on other sets of notes, came within 1.5 points (0.3 to 2.7) of GAIL’s 0.981, with 0.66 falls in place of 120. And with 100 answers GAIL ended 0.7 points (0.2 to 1.4) <em>below</em> GAIL with 25. More answers, and a worse result?</Prose>
<H3>{"GAIL copies the accidents too"}</H3>
<Prose>We looked at the runs one by one, after the results were known. In 7 of the 50 sets with 100 answers the porter falls once, in none of those with 25. These seven are the seven lowest runs, 0.896 to 0.967. The other 43 have a mean of 0.988, and so have the 50 runs with 25 answers.</Prose>
<Prose>One fall weighs much among about eight walks. In these seven sets the ravine holds 6% to 10% of the porter’s time; the true share is 0.5%. GAIL matches what the notes show, the accident included. To test this, we took the whole walk with the fall out of each of the seven sets, which leaves 85 to 97 answers, and ran GAIL again with the same seeds. It reached 0.986 to 0.990, and the learner fell 86 to 119 times in place of 181 to 301.</Prose>
<Prose>A plain copy does not have this trouble. The porter’s moves on a walk that ends in a fall are right all the same, and the copy takes only the moves: with the nearest place, the copies of these seven sets reach 0.990 on average. But do not make it a habit to delete accidents. We knew that these falls were chance, and how rare they are. More walks would show that by themselves.</Prose>
<Prose>So GAIL is sparing with the expert, not with the world. Ho and Ermon say the same of theirs, and suggest starting the learner from a clone. Later versions reuse old steps and need fewer.</Prose>
<Prose>Does GAIL also give us the reward, for use on another path? No. The judge compares with the present learner. When it has done its work it says 0.5 everywhere, and that is no wish. A variant called AIRL (Fu, Luo and Levine, 2018) builds the judge so that a reward can be read from it. For this it needs conditions on the world and a reward that depends on the place only.</Prose>
<FlowCheck prompt="The judge’s answers have settled near 0.5. Has the learner become the porter?"><Prose>Perhaps. The best judge says 0.5 where both visit equally often. But a judge that has learned little also says 0.5. Watch the walks, and give the judge a test on steps it has not seen.</Prose></FlowCheck>

<H2>{"8. The end must be paid too"}</H2>
<Branch title="the end must be paid too" next="9. When the notes mislead">
<H3>{"What the pay does when the end is forgotten"}</H3>
<Prose>Suppose the judge knows nothing yet and says 0.5 everywhere. With the pay −log(1 − Judge) each step brings 0.693. A walk of 11 steps to the hut collects 5.98. Wandering for ever collects 13.86. Before the judge has learned anything, the pay already teaches the learner not to arrive.</Prose>
<Prose>With log Judge each step brings −0.693, and the shortest way out is best, whichever way it leads. Difference of logs has both signs, so neither pull is built in. But it can still go wrong: if steps on the way happen to be paid well and the end is worth 0, arriving is a loss.</Prose>
<Prose>The remedy, from Kostrikov and others (2018): hut and ravine become places in which time goes on. The porter’s walk then spends about its first 13 steps on the path and all later ones in the hut. With <M>{"\\gamma = 0.95"}</M> the hut holds a share of 0.512 of the porter’s discounted time. The judge compares these shares too, and the learner gets on arrival what staying there for ever is worth:</Prose>
<Equation>{"\\frac{\\text{pay}(\\text{end})}{1-\\gamma}."}</Equation>
<Prose>A <strong>cut</strong> is no end. When the limit of 60 steps stops a walk, the learner’s own value of the last place is used, as in <a href={contracts}>RL Environment Contracts, Termination & Evaluation</a>.</Prose>
<Program file="gail.py" />
<Output file="gail.py: output">{`porter's share of time in the hut 0.512, in the ravine 0.005, on the path 0.483
dividing d(s, a) by the sum over a gives the porter's moves back: True
shares 0.3 and 0.1: judge 0.75, pays difference 1.099, log -0.288, minus log 1.386
judge always 0.5, pay -log(1 - judge): 11 steps 5.98, wandering for ever 13.86
matching with the map, 400 rounds            hut   ravine  still walking   after 3 rounds: hut, ravine
  difference  end as a place     0.993     0.007     0.000         0.993, 0.007
  log         end as a place     0.993     0.007     0.000         0.982, 0.018
  minus log   end as a place     0.993     0.007     0.000         0.991, 0.009
  difference  end worth 0        0.993     0.007     0.000         0.715, 0.285
  log         end worth 0        0.970     0.030     0.000         0.003, 0.997
  minus log   end worth 0        0.065     0.073     0.862         0.781, 0.053
visits of a calm day, matched on the wet path: hut 0.993`}</Output>
<Prose>This program works with the map: the learner’s visits and the best judge are exact. With the end as a place all three kinds of pay arrive. With the end worth 0, log Judge throws nearly every walker into the ravine at first (0.997 after 3 rounds) and mostly recovers later. With −log(1 − Judge) the learner ends up wandering: 86% are still walking after 60 steps.</Prose>
<PayLab />
<Prose>The last line of the output shows what a map is worth. We matched the visits of a <em>calm</em> day on the wet path. The notes say nothing about places below the path, and still the learner arrives with chance 0.993. To come closer to the porter’s visits it had to climb back after a slide, and practice showed it how.</Prose>
<H3>{"The same from walks"}</H3>
<Prose>Now without the map, as in section 7: 100 answers, 10 walks a round, 200 rounds, the same 50 sets of notes for every row. Only the pay and the rule for the end change.</Prose>
<EndsFigure />
<Prose>With the end as a place all three forms arrive, in 0.972 to 0.982 of the walks. We do not rank them, since the setting was chosen for the difference of logs. The seven lowest dots in each of these three rows belong to the seven sets of notes with a fall, see section 7. With the end worth 0, log Judge leads every single run into the ravine, and here it did not recover within 200 rounds. With −log(1 − Judge) 87% of the walks are still going after 60 steps, and only 2.5% arrive. The difference of logs drops from 0.981 to 0.786. That is a loss, but smaller than the 50 points that we had asked for before calling it a trap.</Prose>
<Prose>With exact visits the difference of logs did arrive even when the end was worth 0. So how much does the number of walks matter? Ten runs each, 40 rounds:</Prose>
<FewWalksFigure />
<Prose>With 10 walks a round the runs ended between 0.00 and 0.54, with 100 walks between 0.68 and 0.83, with 600 between 0.69 and 0.84. Ten walks show the judge many differences that are only chance, which is a likely reason. But more walks also cost more: 4,800 own steps in all against 61,000 and 374,000. With the end counted, the same ten sets of notes have a median of 0.86 after at most 5,000 own steps, with ten walks a round. Count the end, then you need not hope for enough walks.</Prose>
</Branch>

<H2>{"9. When the notes mislead"}</H2>
<H3>{"A cue that only goes along"}</H3>
<Prose>Stones fall on the path from time to time. In each step they begin with chance 0.05, and once they fall they stop with chance 0.25. The porter stands still exactly while they fall. The new porter sees the stones rightly 85% of the time. The notes also hold what the porter did one step before. Should the copy use that too? More input should not hurt.</Prose>
<Program file="cues.py" />
<Output file="cues.py: output">{`chance that the porter stands still
  no warning    walked before 0.009   stood before 0.346
  warning seen  walked before 0.230   stood before 0.944
copy looks at      agrees, porter's walks   agrees, own walk   walks into stones   needless stops   (200 steps)
  the stones                    0.850                 0.850                4.9             25.1
  its last move                 0.917                 0.836               32.8              0.0
  both                          0.933                 0.836               32.8              0.0
half the notes steer +1, half -1: least squares steers 0
a porter who is right with chance 0.7 reaches the hut with chance 0.873
copies of this porter, mean of 100 sets   commonest move   move drawn as noted
    200 labels                        0.906                0.823
   1000 labels                        0.989                0.871
   5000 labels                        0.993                0.871
right move 0.4, three others 0.2: is the commonest label right?
   3 labels: 0.45
  30 labels: 0.84`}</Output>
<Prose>By the usual test, agreement on new notes, the copy that uses both cues is the best, with 0.933. Walking alone it steps into falling stones 33 times in 200 steps. It has learned to go on doing what it just did. Whoever walked keeps walking, for even with a warning the chance that the porter stopped after walking was only 0.23. The copy that sees only the stones scores worst on the notes and walks into stones 5 times. It pays for that with 25 needless stops.</Prose>
<CueFigure />
<Prose>Standing still is an effect of the stones, not a reason to stand. The notes alone do not show this direction, see <a href={causal}>Causal Inference & Do-Calculus</a>. De Haan, Jayaraman and Levine (2019) gave network copies the expert’s last move as an extra input, in MountainCar, in Hopper, a hopping robot, and in three Atari games. These copies needed many more notes to do as well, or never did. In Pong their error on held-out notes was even the lower one. For driving, the paper quotes a result of Wang and others from a simulation: the copy that also saw the car’s past way was better on held-out notes and worse at the wheel. Asking the expert on the copy’s own walk breaks the link, and so does leaving the cue out, if somebody knows that it is one.</Prose>
<H3>{"Two good ways, one bad average"}</H3>
<Prose>A rock lies straight ahead. Half of the porters pass it on one side, steering +1, half on the other, steering −1. A model with one output, fitted by squared error, steers 0, into the rock. The porters are not at fault, and nor is their number. The averaging is. A model that gives a chance to each move keeps both ways. On our path a move is one of four classes, so this cannot happen there. With steering angles and joint positions it can.</Prose>
<H3>{"A porter who errs"}</H3>
<Prose>Let the porter make the right move with chance 0.7 and each other move with 0.1. Such a porter reaches the hut with chance 0.873. In the output above, a copy that draws its moves in the noted shares gets about as good as this porter, 0.871. A copy that takes the <em>commonest</em> noted move gets to 0.993 with 5,000 labels. It is better than its teacher, because the errors differ and the right move repeats. This needs enough notes at each place. If the right move has chance 0.4 and the three others 0.2, the commonest of 3 labels is right in 45% of cases, of 30 labels in 84%. And if the porter has a habit, the same error every time, no count will remove it.</Prose>

<H2>{"10. Judge and choose"}</H2>
<H3>{"How do we know that it worked?"}</H3>
<Prose>There is no reward to add up, so say what you can see:</Prose>
<ol><li>a result anybody can count: arrived, fell, still walking, with the number of walks and an interval;</li>
<li>agreement on the expert’s visits <em>and</em> on the learner’s own, always with the name of the visits;</li>
<li>the same walks under changed conditions: another path, more rain;</li>
<li>beside it the expert, the plain copy, and the best simple rule.</li></ol>
<Prose>Then you may write: “it reached the hut as often as the porter, under these conditions, in so many walks”. You may not write: “it learned what the porter wants”. Section 5 showed why. And a judge who says 0.5 everywhere may be a judge who learned nothing.</Prose>
<H3>{"Which method for which case"}</H3>
<Table caption="What each method takes from the expert, and what else it needs" headings={['Method', 'Takes from the expert', 'Also needs', 'Look elsewhere if']} rows={[
  ['Cloning', 'moves at the places the expert visits', 'nothing', 'slides lead to places without notes and there is no way back'],
  ['DAgger', 'moves at the places the copy visits', 'the expert again, and practice while still bad', 'nobody can be asked, or practice is dangerous'],
  ['Inverse RL', 'a reward that explains the moves', 'a map or practice, and a rule for choosing', 'you only need the same behaviour in the same world'],
  ['GAIL', 'the expert’s visits', 'much practice, no further answers', 'steps in the world are costly, or a rare accident weighs much in few notes'],
]} />
<Prose>Begin with cloning. It is cheap, it needs no practice, and the others can start from it. Then watch it walk. If you hold rewards as well as moves, you can do better than copying: <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a> looks for a policy that beats the one in the data, <a href={iql}>IQL (Implicit Q-Learning)</a> ends in a cloning step with weights, and <a href={dt}>Decision Transformer & Sequence Modeling for RL</a> clones with the wanted return as an input. If people can compare two results but not show one, see <a href={rlhf}>RLHF (Reinforcement Learning from Human Feedback)</a>. Robots that learn from demonstrations, with diffusion policies and action chunks, are the subject of <a href={robots}>Imitation Learning & Learning from Demonstrations</a> (planned).</Prose>
<H3>{"What others have measured"}</H3>
<ul><li>Pomerleau’s ALVINN (1989) steered a van with a network trained on simulated pictures of roads. The paper already warns that a network shown only good driving does not learn to recover.</li>
<li>Ross, Gordon and Bagnell (2011) cloned a player of a racing game with a linear controller on picture features. More laps of the player did not make it better. With DAgger it stopped falling off the track after 15 rounds. In our table more notes do help, because wet notes contain slides.</li>
<li>Foster, Block and Misra (2024) prove two things about cloning with log loss, if the class of copies contains the expert. With the total reward in a fixed range and the size of the class under control, the need for notes does not have to grow with the length of the task. And without further assumptions on the class, asking again cannot do better in general. This does not contradict section 4. We compared small sets of notes in one world, with rules for empty places that we chose ourselves.</li>
<li>Kostrikov and others (2018) report that the pay used in GAIL favours surviving or ending by its sign alone, and that a judge who sees the end repairs it. Their version, which reuses old steps, needed about ten times fewer own steps.</li>
<li>Orsini and others (2021) trained more than 500,000 agents. In tasks of varying length, where longer was better, leaving the end out made the always positive pay look much better than it was. They also found that settings chosen with demonstrations from trained agents do not carry over well to demonstrations from people.</li></ul>
<H3>{"With a library"}</H3>
<Prose>The Python package <code>imitation</code> holds these methods for PyTorch. We read version 1.0.1 and did not run it. This is how our names map to it:</Prose>
<Table caption="Our programs and the imitation package, version 1.0.1" headings={['Here', 'There']} rows={[
  ['clone', 'bc.BC with observation_space, action_space, demonstrations and rng, then train(n_epochs=…)'],
  ['gail', 'GAIL with demonstrations, demo_batch_size, venv, gen_algo and reward_net'],
  ['the judge', 'trained to say 1 for the expert; the pay is −log(1 − Judge), the form that is never below 0'],
  ['walks of different length', <>an error, unless allow_<wbr />variable_<wbr />horizon=True, because the length tells the judge about the task</>],
]} />
<Prose>The error in the last row is the package’s guard against the traps of section 7. If you meet it, do not just switch it off. Give all walks the same length, or show the judge the end.</Prose>
<H3>{"The new porter on the grass"}</H3>
<Prose>Copying is enough while your own steps keep you in places the notes cover, or bring you back to them; when they do not, you need the expert again, or practice on the path, or a good guess at what the expert wanted.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks marked core use the main route, tasks marked deeper a branch. The worlds are invented. Cover the solution until you have written your own.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Forty-five windows — core"}</H3>
<Prose>A robot copies a window cleaner on a round of 45 windows. On the cleaner’s own rounds it errs with chance 0.004 per window. After an error it works in the wrong row, and each window there costs 1. (a) What is the largest extra cost that the bound allows? (b) What is the expected extra if errors come evenly and nothing leads back? (c) And if each window in the wrong row leads back with chance 0.25? (d) Repeat all three for 90 windows, and compare.</Prose>
<details><summary>Hint</summary><Prose>For (b), after <M>{"t"}</M> windows the robot is still in the right row with chance <M>{"0.996^t"}</M>. For (c), write the chance of being in the wrong row as a rule from one window to the next.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"45^2\\cdot 0.004 = 8.1"}</M>. (b) The sum of <M>{"1-0.996^t"}</M> for <M>{"t = 1"}</M> to 45 is 3.91. (c) With <M>{"p \\leftarrow 0.75\\,p + 0.004\\,(1-p)"}</M> the sum is 0.66. (d) 32.4, 14.60 and 1.37. Twice the length multiplies the bound by 4, case (b) by 3.7 and case (c) by 2.1.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Five questions in a warehouse — core"}</H3>
<Prose>A forklift copy has notes from 200 good trips. They cover the main aisle and two side aisles. The loading ramp was never noted, since the driver takes care not to come near it. The wheels slip on wet days. You may ask the driver five questions about places you name. How do you choose the places, and what does your choice assume?</Prose>
<details><summary>Hint</summary><Prose>Which places does the <em>copy</em> reach, and how often? Where is there no way back?</Prose></details>
<details><summary>Solution</summary><Prose>Let the copy drive with a person at the brake, or simulate slips from the noted places, and count the places without notes that it reaches. Weigh each by how often it is reached and by what a wrong move costs there. Places one slip away from the main aisle will mostly come first. The ramp comes in if a slip can lead there, even rarely, since an error there cannot be taken back. All this assumes that the slips of the trial are those of real wet days, and that the driver can judge a place they do not stand in. Five more ordinary trips would mostly repeat the main aisle.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The snowplough — core"}</H3>
<Prose>A snowplough always clears the road to the school first and the road to the mill second. Give two different rewards that both explain this. Then name one change of the town under which they lead to different orders. Which further notes would have told them apart?</Prose>
<details><summary>Hint</summary><Prose>What else is true of the school road, besides the school?</Prose></details>
<details><summary>Solution</summary><Prose>For example: “children before goods”, and “the nearest road first”, if the school road is the nearer one. Move the depot next to the mill. The first reward still sends the plough to the school, the second to the mill. Notes from a day on which the plough started somewhere else would have separated them. More days with the same start would not.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The toll — core"}</H3>
<Prose>Two routes lead to the market, one with a toll and one without. A driver takes the toll route on 2 of 10 trips. Use the rule of the most even explanation with one weight for the toll. (a) Which weight fits? (b) Do two updates by hand from 0. (c) A second driver never takes the toll route. What happens to the weight?</Prose>
<details><summary>Hint</summary><Prose>The share of the toll route is <M>{"e^\\psi/(1+e^\\psi)"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"\\psi = \\log(0.2/0.8) = -1.386"}</M>. (b) At 0 the share is 0.5, so the first update gives 0.2 − 0.5 = −0.3. There the share is 0.426, and the second gives −0.3 + 0.2 − 0.426 = −0.526. (c) The share must be 0, which no finite weight gives. The weight falls without end, more and more slowly. We learn that the toll is disliked, not how much.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A judge’s sheet — core"}</H3>
<Prose>In a kitchen the expert spends a share of 0.24 of the time chopping at the board, the learner 0.06. For standing at the window the shares are 0.1 and 0.3. For both cases find the best judge’s answer and the three kinds of pay. Then the learner cuts its time at the window to 0.15. What do the three pay there now? And at which share would the difference of logs pay 0?</Prose>
<details><summary>Hint</summary><Prose>The difference of logs is the log of the expert’s share over the learner’s.</Prose></details>
<details><summary>Solution</summary><Prose>Board: 0.8. The difference of logs is 1.386, −log(1 − Judge) is 1.609, log Judge is −0.223. Window: 0.25, and −1.099, 0.288, −1.386. At 0.15 the judge says 0.4, and the pays are −0.405, 0.511 and −0.916. All three have risen, though the learner still stands there too often. The difference of logs pays 0 at a share of 0.1, the expert’s own. The other two then pay 0.693 and −0.693, so their size alone does not tell the learner that it has arrived.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three parcel carriers — core"}</H3>
<Prose>Three GAIL agents carry parcels to a door, where the episode ends. For each one name the most likely fault, one change, and what you expect to see if you are right. (a) Pay −log(1 − Judge), the end worth 0. The episodes grow until the limit cuts them. On fresh steps the judge tells expert and agent apart in 9 of 10 cases. (b) Difference of logs, the end counted as a place. The agent drops one parcel in six. On fresh steps the judge cannot tell the two apart. The notes are 12 trips of a carrier who drops one parcel in 300, and two of the 12 end with a drop. (c) As in (b), but no trip in the notes has a drop. The agent runs down the stairs with a full load as fast as with an empty one, which the carrier never does. The judge, who sees place and move only, cannot tell the two apart.</Prose>
<details><summary>Hint</summary><Prose>Ask first whether the judge can tell the two apart. If it can and the agent still does the wrong thing, look at the pay. If it cannot, ask what the judge is shown.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The judge works, so the pay is the suspect: each further step is worth something, arriving nothing. Count the end as a place and keep all else; the episodes should become shorter and arrivals return. (b) The agent has done its work: it drops as often as the notes do, 2 in 12. More practice will not help. Add trips, or leave out the two trips if you know that the drops were chance; the drops should become rare. If they do not, the notes were not the cause. (c) The judge does not see the load, so for it both behave alike. Show the load to the judge and to the agent; at first it should tell the two apart, and then the agent should slow down.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The typist’s assistant — core"}</H3>
<Prose>A program learns from a typist when to press “undo”. As input it gets the last ten letters and a mark that says whether “undo” was pressed just before. Typists often press it several times in a row. What will the score on held-out logs show if the mark is added, and what will happen when the program works alone? What would you do?</Prose>
<details><summary>Hint</summary><Prose>Who produces the mark in the logs, and who when the program works alone?</Prose></details>
<details><summary>Solution</summary><Prose>The score will rise, since the mark predicts the next “undo” well. Alone, the program writes the mark itself. It may begin too rarely, since after no “undo” there is mostly none, and once begun it may not stop. The typist pressed because of the wrong letters. Leave the mark out and compare the two programs by what they do alone, not by the held-out score. Or let the program work and ask the typist at the places it reaches.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Four faults — core"}</H3>
<Prose>This function should run DAgger with a budget of labels. It also returns the walks with a mark that says whether each one ended, for a later GAIL run. It has four faults. Find them, and write one test for each.</Prose>
<CodeBlock language="python" filename="faulty_dagger.py">{`def dagger(env, expert, fit, budget):
    """expert(s) and policy(s) return a move; fit(notes) returns a policy."""
    policy, notes, walks, used = expert, [], [], 0
    while used < budget:
        s, _ = env.reset()
        walk, stop = [], False
        while not stop:
            a = policy(s)
            walk.append((s, a))
            s, _, terminated, truncated, _ = env.step(a)
            stop = terminated or truncated
        used += 1
        notes = walk
        walks.append((walk, stop))
        policy = fit(notes)
    return policy, notes, walks`}</CodeBlock>
<details><summary>Hint</summary><Prose>What is thrown away? Whose move is stored? What does the budget count? What does the mark mean after a limit of steps?</Prose></details>
<details><summary>Solution</summary><Prose>First, <code>notes</code> is replaced in each round and the old notes are lost. Second, the copy’s own move is stored in place of the expert’s. Third, the budget counts walks. Fourth, a cut is marked as an end. A repaired version:</Prose><CodeBlock language="python" filename="repaired_dagger.py">{`def dagger(env, expert, fit, budget):
    """expert(s) and policy(s) return a move; fit(notes) returns a policy."""
    policy, notes, walks = expert, [], []
    while len(notes) < budget:
        s, _ = env.reset()
        walk, stop, terminated = [], False, False
        while not stop and len(notes) < budget:
            a = policy(s)
            walk.append((s, a))
            notes.append((s, expert(s)))
            s, _, terminated, truncated, _ = env.step(a)
            stop = terminated or truncated
        walks.append((walk, terminated))
        policy = fit(notes)
    return policy, notes, walks`}</CodeBlock><Prose>Tests with a tiny world: the notes of the first walk are still there after the second; every stored move is the expert’s, with a copy that always errs; the number of notes equals the budget, also when it runs out in the middle of a walk; and a walk stopped by the limit carries the mark False.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. A porter with a habit — deeper, with code"}</H3>
<Prose>Change <code>mountain_path.py</code>’s porter: give them a habit of your own, for example always walking on the grass above the path, or a wrong move at one place. First write down which copy will suffer more, the one with the commonest move or the one with the nearest place, and whether DAgger with this porter repairs it. Then test it on 20 sets of 100 labels, and report a mean with an interval.</Prose>
<details><summary>Hint</summary><Prose><code>gather</code> in <code>dagger.py</code> takes the porter as a table of chances. Change one row of it. Then compare with <code>outcome</code> of your porter, not only with that of the best one.</Prose></details>
<details><summary>Solution</summary><Prose>There is no single result. Check these points. DAgger asks the same porter, so it cannot remove the habit; at best the copy does as well as this porter. A habit at a place that is visited in every walk reaches the copy with the first notes. A habit at a rare place shows only in some of the 20 sets. With a rule for empty places, a habit can spread: the nearest rule carries it to the neighbours of its place, the commonest rule only if it changes the most frequent move. If your interval holds 0, write “not settled with 20 sets”.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1011.0686">Ross, Gordon and Bagnell (2011), A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning</a>. Read sections 1 to 3 after section 3 of this lesson, and the racing game in section 5.</li>
<li><a href="https://arxiv.org/abs/1606.03476">Ho and Ermon (2016), Generative Adversarial Imitation Learning</a>. Read it after section 7. Their judge says 1 for the learner.</li>
<li><a href="https://arxiv.org/abs/1811.06711">Osa and others (2018), An Algorithmic Perspective on Imitation Learning</a>. A long survey. It treats much that is left out here: movement primitives, places that are seen only in part, policies in several layers, and rewards from learned features.</li>
<li><a href="https://arxiv.org/abs/2106.00672">Orsini and others (2021), What Matters for Adversarial Imitation Learning?</a> Read it before you tune a GAIL agent.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Pomerleau (1989), ALVINN: An Autonomous Land Vehicle in a Neural Network, NIPS 1. Read in part.</li>
<li>Ng and Russell (2000), Algorithms for Inverse Reinforcement Learning, ICML: the condition for a reward that fits. Read in part.</li>
<li>Abbeel and Ng (2004), Apprenticeship Learning via Inverse Reinforcement Learning, ICML: equal counts, equal return. The experiments were not read.</li>
<li>Ziebart, Maas, Bagnell and Dey (2008), Maximum Entropy Inverse Reinforcement Learning, AAAI.</li>
<li>Ross and Bagnell (2010), Efficient Reductions for Imitation Learning, AISTATS: the bound with the square of the length, and an example that reaches it. Sections 1 to 4.</li>
<li>Ziebart, Bagnell and Dey (2010), Modeling Interaction via the Principle of Maximum Causal Entropy, ICML: the form for worlds with chance. Sections 1, 2 and 3.1.</li>
<li><a href="https://arxiv.org/abs/1710.11248">Fu, Luo and Levine (2018), Learning Robust Rewards with Adversarial Inverse Reinforcement Learning</a>: AIRL. Sections 5 and 6.</li>
<li><a href="https://arxiv.org/abs/1809.02925">Kostrikov and others (2018), Discriminator-Actor-Critic</a>: the end as a place, fewer own steps. Sections 1 to 5.2.</li>
<li><a href="https://arxiv.org/abs/1905.11979">De Haan, Jayaraman and Levine (2019), Causal Confusion in Imitation Learning</a>. Read in part.</li>
<li><a href="https://arxiv.org/abs/2407.15007">Foster, Block and Misra (2024), Is Behavior Cloning All You Need?</a> Sections 1 to 2.4; the proofs were not read.</li>
<li><a href="https://imitation.readthedocs.io/">The imitation package</a>, version 1.0.1: files read, not run.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now clone an expert and test the copy on its own visits; say when errors grow with the square of the length and when they heal; run DAgger and count its labels and falls; show two rewards that explain the same behaviour and part after a change; find a weight by “expert’s average minus mine”; compute the best judge and spot a pay that makes a learner wander or give up; and say what may be claimed when there is no reward.</Prose>
<Prose>Where this leads: if your notes also hold rewards, go to <a href={offline}>Offline RL & Conservative Q-Learning (CQL)</a>. If the learner practises in a simulator and works in the real world, go to <a href={simToReal}>Sim-to-Real Transfer & Domain Randomization</a>.</Prose>
</section>
</div> };
