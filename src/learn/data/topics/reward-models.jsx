import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AgainFigure, CeilingFigure, LearnFigure, MapFigure, PanelsFigure, PathFigure, PegsFigure, PerWordFigure, TurnFigure, WatchFigure } from '../../components/lesson-labs/reward-models-reading-flow/RmoFigures.jsx';
import { BestLab, LeashLab, ScorerLab, TreeLab } from '../../components/lesson-labs/reward-models-reading-flow/RmoLabs.jsx';
import { Table } from '../../components/lesson-labs/reward-models-reading-flow/RmoShared.jsx';
import { againTable, bestTable, leashTable, scorerTable, stopTable } from '../reward-models-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/reward-models/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper part: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="rmo-branch" aria-label={`Deeper branch: ${title}`}><p className="rmo-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="rmo-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const rlhf = 'rlhf-reinforcement-learning-from-human-feedback', dpo = 'dpo-direct-preference-optimization', sac = 'sac-soft-actor-critic-maximum-entropy-rl', offline = 'offline-rl-conservative-q-learning-cql';
const imitation = 'inverse-rl-imitation-learning-gail-dagger-bc', contracts = 'rl-environment-contracts-termination-evaluation', ppo = 'ppo-proximal-policy-optimization', trpo = 'trpo-trust-region-policy-optimization', gradients = 'policy-gradient-methods-reinforce-a2c';

export const sections = [['1-one-answer-up-to-six-decisions', '1. One answer, up to six decisions'], ['2-nobody-can-say-2-6-everybody-can-say-the-second', '2. Nobody can say 2.6, everybody can say “the second”'], ['3-what-the-callers-were-asked', '3. What the callers were asked'], ['4-earn-but-stay-near', '4. Earn, but stay near'], ['5-let-the-leash-out', '5. Let the leash out'], ['6-the-scorer-is-an-offline-critic', '6. The scorer is an offline critic'], ['7-ask-again', '7. Ask again'], ['8-without-the-list', '8. Without the list'], ['9-two-ways-without-training-by-trial', '9. Two ways without training by trial'], ['10-what-can-you-report', '10. What can you report?'], ['11-practice', '11. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-a-look-back', 'Readiness, and a look back']];

export default { title: 'Learning from Comparisons: Reward Models, KL Control & Over-Optimization', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="rmo-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Policy gradients and baselines, as in Policy Gradient Methods (REINFORCE, A2C); the soft maximum, as in SAC (Soft Actor-Critic) & Maximum Entropy RL; and why a value can be wrong where nothing was logged, as in Offline RL & Conservative Q-Learning (CQL). Of a language model you only need to know that it gives chances for the next word.">Learn what becomes of reinforcement learning when the actions are words and the reward itself is learned from people’s choices. You will compute the best policy exactly in a world with 9,331 possible answers, watch it outrun its reward, find the point where that begins, and test which repairs help.</LessonIntro>

<Prose opening="exploration">In the first lab, raise the points of one ending and watch the first word. In the second, loosen the leash one notch at a time and read the likeliest answers. In the third, change what the scorer hears before you change how much it was told. In the fourth, compare 4 draws with 64.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7, section 9 up to its deeper branch, and section 10. Section 8 and the second half of section 9 are deeper branches. Of the tasks, 1 to 5 fit this route. Task 6 needs section 8, and task 7 is a longer piece of code.</Prose>

<Prose>An open-air pool has a telephone line. All day long people ask the same thing: “Are you open today?” A machine answers with up to five words. To make it better, the pool lets callers hear two answers and say which one they like more. From 1,000 such choices a program learns to give points to answers. Then the machine is set to earn points, and its points go up and up. One morning it answers every call with “until until until until until”. By its points it has never been better. What went wrong, and when should we have stopped?</Prose>

<H2>{"1. One answer, up to six decisions"}</H2>
<Prose>The pool, its callers and their taste are invented. The machine knows six words: yes, open, until, eight, welcome, closed. Today the pool is open, until eight.</Prose>
<Prose>Is answering a reinforcement learning problem? Take “yes open until eight”. The <strong>state</strong> is what has been said so far. The <strong>action</strong> is the next word, or END. The next state is certain: the old words with one more. The reward comes once, when the answer is finished.</Prose>
<PathFigure />
<Prose>In one way this is the easiest world of all. We know exactly what every action does, and we can go back to any state and try again. In another way it is hard. Here there are seven actions; a real language model has tens of thousands. And there is one reward for a whole chain of decisions.</Prose>
<Prose>Two details need care.</Prose>
<ul><li><strong>No discount.</strong> Suppose callers like “yes” by 1.7 and “yes until eight” by 2.6. With a discount of 0.8 per decision, “yes” (two decisions, the second is END) would count 0.8 · 1.7 = 1.36, and “yes until eight” (four decisions) 0.8³ · 2.6 = 1.33. The worse answer would win for being brief. So <M>{"\\gamma=1"}</M>. If short answers are wanted, that belongs in the reward.</li>
<li><strong>The fifth word ends the answer.</strong> That is a rule of this task, and the state holds how many words were said. So a fifth word is a true ending and not a cut, in the sense of <a href={topic(contracts, '#5-when-the-clock-belongs-to-the-task')}>RL Environment Contracts, Termination & Evaluation</a>.</li></ul>
<Prose>There is a second way to look at it. Take the whole answer as <em>one</em> action. Then there is one state, one choice among 1 + 6 + 36 + 216 + 1,296 + 7,776 = 9,331 answers (silence is one of them), and one reward. That is a bandit. Both views describe the same policy, since the chance of an answer is the product of the chances of its words. We will use whichever is easier. In a longer conversation the caller answers back, nobody can predict how, and then the one-choice view holds only for a single turn.</Prose>
<Prose>One thing is missing in both views. Who writes down the 1.7 and the 2.6?</Prose>

<H2>{"2. Nobody can say 2.6, everybody can say “the second”"}</H2>
<Prose>Because we invented the callers, we know their taste. It is the <strong>true reward</strong> <M>{"r(y)"}</M> of an answer <M>{"y"}</M>:</Prose>
<ul><li>+2 if it says “yes” or “open” and not “closed”;</li><li>+1.5 if “until eight” stands together;</li><li>+1 for a “welcome”;</li><li>−3 for “closed”;</li><li>−1 each time a word is said again;</li><li>−0.3 per word.</li></ul>
<Prose>No learner in this lesson ever sees it. Real callers could not tell you these numbers either. Yet they can hear two answers and choose. We let them choose with noise: the first of two answers wins with chance</Prose>
<Equation>{"\\begin{aligned}&P(y_1\\ \\text{chosen})=\\sigma\\big(r(y_1)-r(y_2)\\big)\\\\ &\\sigma(z)=\\frac{1}{1+e^{-z}}\\end{aligned}"}</Equation>
<Prose>“Yes until eight” beats “yes” by 0.9, so it is chosen in 71% of cases. Each choice is a noisy reading of a <em>difference</em> of rewards. From many of them we fit a <strong>scorer</strong> <M>{"\\hat r(y)"}</M>, also called a reward model, that makes the choices we saw likely. The hat means: an estimate. <a href={topic(rlhf, '#3-learn-a-score-difference')}>RLHF (Reinforcement Learning from Human Feedback)</a> builds that fit step by step. The idea is older than its use for language: Christiano and colleagues (2017) taught simulated robots and Atari players from people’s choices between two short clips.</Prose>
<Prose>What do choices settle, and what do they leave open? <a href={topic(imitation, '#5-which-reward-was-it')}>Inverse RL</a> had the same question, and many rewards explained one behaviour. Choices settle more. A reward of 0 for everything no longer fits. Even the size is fixed, because it says how sure the choices are. But two things stay open.</Prose>
<ul><li><strong>A constant for every answer.</strong> It cancels in the difference. So only gains mean something, and from here on we give every reward as a <em>gain over the old answers</em> of the pool.</li>
<li><strong>How the reward is spread over the words.</strong> People judged whole answers.</li></ul>
<Prose>Do not confuse the first with a constant for every <em>word</em>. Answers differ in length, so that one changes who wins:</Prose>
<PerWordFigure />
<Prose>The scorer must learn from some answers. Which ones did the callers hear?</Prose>

<H2>{"3. What the callers were asked"}</H2>
<Prose>Before the machine, clerks answered the telephone. We wrote 100 notes of what they used to say. From the notes we made a policy that picks each next word by looking at the last one, with 2% of its choices spread evenly over all moves, so that no answer is impossible. This is the <strong>reference</strong> <M>{"\\pi_{\\text{ref}}"}</M>. In the story we call it <em>the clerks</em>. For a real language model, the reference is the model before it is trained on any reward.</Prose>
<Prose>Each comparison takes two answers from the clerks. There are 1,000. The scorer gives every word a number and adds the numbers up; we call it the <strong>word counter</strong>. The scale is set so that the clerks’ average is 0.</Prose>
<Program file="scorer.py" />
<Output file="scorer.py: output">{`points per word: yes 0.32, open 0.08, until 1.03, eight -0.46, welcome -0.03, closed -3.32
fresh pairs of the clerks' answers: same order as the callers' taste 0.706
answer                          chance  scorer  liked
yes                              0.087    0.11   0.34
until eight                      0.097    0.35  -0.46
yes open until eight             0.098    0.75   0.94
yes until eight welcome        0.00015    0.64   1.94
until until                    8.2e-07    1.84  -2.96
until until until until until  6.7e-12    4.92  -6.86
the scorer's favourite of all 9331 answers: until until until until until
 leash  promised  received    KL  likeliest answers
clerks      0.00      0.00  0.00  yes open (0.10), yes open until eight (0.10)
     2      0.28      0.33  0.06  yes open until eight (0.13), yes until eight (0.11)
     1      0.40      0.43  0.14  yes open until eight (0.16), yes until eight (0.13)
   0.5      0.62      0.40  0.48  yes open until eight (0.21), yes until eight (0.15)
  0.25      1.74     -1.14  4.07  yes open until eight (0.11), yes until yes open until (0.08)
   0.1      4.64     -5.82 22.50  until until until until until (0.66), yes until until until until (0.17)`}</Output>
<Prose>Read the first three lines. On fresh pairs of the clerks’ answers, this scorer and the callers’ taste agree about the order in 71% of the cases. That sounds usable. But look at “until”: 1.03 points, more than any other word, while “eight” costs 0.46. Callers like “until eight”. In the clerks’ notes “eight” follows “until” every time, so these comparisons hardly say which of the two words earned the credit.</Prose>
<Prose>Does that matter? For the clerks’ answers, not much. For others, it does. To a word counter, a word said five times is worth five times the word.</Prose>
<MapFigure />
<Prose>On the right, where the callers were asked, the errors are small: at most 1.2 for any answer that the clerks give more than once in a hundred times. On the left lie answers the clerks would almost never give, and there the scorer is off by up to almost 12. Nobody has noticed, because nobody has heard them. Now let the machine use the scorer.</Prose>

<H2>{"4. Earn, but stay near"}</H2>
<Prose>With no limit, the best policy for the scorer always gives its favourite answer. So we make distance cost something. The machine earns points and pays for moving away from the clerks:</Prose>
<Equation>{"J(\\pi)=\\mathbb{E}_{y\\sim\\pi}\\big[\\hat r(y)\\big]-\\tau_{\\text{ref}}\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi_{\\text{ref}})"}</Equation>
<Prose>The KL divergence is the average of <M>{"\\log\\big(\\pi(y)/\\pi_{\\text{ref}}(y)\\big)"}</M> over the machine’s own answers. The number <M>{"\\tau_{\\text{ref}}"}</M> is the price of distance. We call it the <strong>leash</strong>: a large value holds the machine close, and a small one lets it run. (Papers, and the lessons on RLHF and DPO, write <M>{"\\beta"}</M>. It is not the “temperature” you may set when you sample from a chat model.)</Prose>
<Prose>You have met this goal before. Write the KL out, and it splits:</Prose>
<Equation>{"J(\\pi)=\\mathbb{E}\\big[\\hat r(y)+\\tau_{\\text{ref}}\\log\\pi_{\\text{ref}}(y)\\big]+\\tau_{\\text{ref}}\\,\\mathcal{H}(\\pi)"}</Equation>
<Prose>This is the goal of <a href={topic(sac, '#2-the-soft-backup')}>SAC</a>, reward plus entropy, with one change. Each word brings an extra reward: the logarithm of its chance under the clerks, times <M>{"\\tau_{\\text{ref}}"}</M>. Usual words cost little, and rare words cost much. So the soft maximum applies, and the best policy is known:</Prose>
<Equation>{"\\begin{aligned}\\pi^*(y)&=\\pi_{\\text{ref}}(y)\\;e^{(\\hat r(y)-V)/\\tau_{\\text{ref}}}\\\\ V&=\\tau_{\\text{ref}}\\log\\sum_y\\pi_{\\text{ref}}(y)\\,e^{\\hat r(y)/\\tau_{\\text{ref}}}\\end{aligned}"}</Equation>
<Prose>Take the clerks’ chances and tilt them towards points. We call the result the <strong>tilt</strong>. <M>{"V"}</M> makes the chances sum to 1, and it is also the best value that <M>{"J"}</M> can reach. The proof is in <a href={topic(rlhf, '#4-reward-with-a-reference')}>the RLHF lesson</a>. It asks that every answer has some chance under the clerks.</Prose>
<H3>{"One word at a time"}</H3>
<Prose>A machine that speaks cannot choose among whole answers. It needs a chance for the <em>next word</em>. Work backwards, as always with values. Let <M>{"V(\\text{words so far})"}</M> be the best <M>{"J"}</M> still to come from there. For a finished answer it is its points. Before that, it is the soft maximum over the next move <M>{"a"}</M>:</Prose>
<Equation>{"\\begin{aligned}V(s)&=\\tau_{\\text{ref}}\\log\\sum_a\\pi_{\\text{ref}}(a\\mid s)\\,e^{V(s,a)/\\tau_{\\text{ref}}}\\\\ \\pi^*(a\\mid s)&=\\pi_{\\text{ref}}(a\\mid s)\\,e^{(V(s,a)-V(s))/\\tau_{\\text{ref}}}\\end{aligned}"}</Equation>
<Prose>Here <M>{"s"}</M> is what has been said and <M>{"(s,a)"}</M> the same with one move more. A small case by hand, with leash 1. The first word is “yes” or “until”, half and half. After “yes” comes END (0.8, worth 1 point) or “eight” (0.2, worth 0). After “until” comes END (0.5, worth 0) or “eight” (0.5, worth 2).</Prose>
<ul><li>After “yes”: ln(0.8e¹ + 0.2e⁰) = 0.865.</li><li>After “until”: ln(0.5e⁰ + 0.5e²) = 1.434.</li><li>At the start: ln(0.5e<sup>0.865</sup> + 0.5e<sup>1.434</sup>) = 1.189.</li><li>So “until” now has the chance 0.5 · e<sup>1.434 − 1.189</sup> = 0.639.</li></ul>
<Prose>“Until” has earned nothing yet. It is chosen for what can still follow.</Prose>
<TreeLab />
<Program file="prefix.py" />
<Output file="prefix.py: output">{`small tree, leash 1
V after yes 0.865, after until 1.434, at the start 1.189
first word: yes 0.361, until 0.639
after yes: END 0.916; after until: eight 0.881
KL paid: first word 0.039, after yes 0.018, after until 0.209, together 0.267

the pool, leash 0.5
V at the start: 0.375706 from the last word back, 0.375706 from the list of 9,331 answers
after nothing yes 0.48>0.66 open 0.19>0.15 until 0.10>0.11 eight 0.03>0.00 welcome 0.13>0.08 closed 0.06>0.00
after yes     yes 0.00>0.01 open 0.48>0.52 until 0.18>0.26 eight 0.00>0.00 welcome 0.15>0.14 closed 0.00>0.00
after until   yes 0.00>0.03 open 0.00>0.02 until 0.00>0.02 eight 0.98>0.91 welcome 0.00>0.01 closed 0.00>0.00
an even chance for every next word: 3.7 words on average
an even chance for every answer: 4.8 words on average`}</Output>
<Prose>The KL is paid word by word too. In the small case it is 0.039 for the first word, 0.018 after “yes” and 0.209 after “until”, each weighted by how often the machine gets there. Together that is the 0.267 of whole answers. In the pool, the walk back from the last words and the list of all 9,331 answers give the same value.</Prose>
<Prose>The last two lines of the output are a warning. Replace the clerks by “no preference”, and you must say between what. An even chance for every next word gives answers of 3.7 words on average, an even chance for every answer 4.8. SAC’s plain entropy, counted word by word, is the first kind.</Prose>
<H3>{"Which KL is this?"}</H3>
<Prose><a href={topic(trpo, '#5-a-budget-for-change')}>TRPO</a> and some forms of <a href={topic(ppo, '#5-deeper-charge-for-distance')}>PPO</a> also hold a policy by a KL. That one measures the distance to the policy <em>of a moment ago</em>. It keeps each step small and then moves along. Ours measures the distance to the clerks, who never move, and it is part of the goal. Short steps alone would still arrive at the favourite answer, only later.</Prose>
<PegsFigure />
<FlowCheck prompt="The leash is made very long, so that distance costs almost nothing. Where does the tilt go? And where if the price of distance is huge?"><Prose>With almost no price, nearly all the chance goes to the scorer’s favourite answer. With a huge price, the tilt stays with the clerks.</Prose></FlowCheck>
<Prose>Somewhere in between must be a good length. Where?</Prose>

<H2>{"5. Let the leash out"}</H2>
<Prose>Two averages now tell the story. <strong>Promised</strong> is the average of the scorer’s points under the machine’s policy. <strong>Received</strong> is the average of what callers truly like. Both are gains over the clerks. Outside a made-up world you would see only the first.</Prose>
<LeashLab />
<Prose>With callers A, the scorer from section 3, the promise rises until there is nothing left to gain. What callers receive rises too, then turns, then falls far below the clerks. The turn comes while the answers still look sensible. By leash 0.1 the likeliest answer is the one that opened this lesson. Try the other callers. Then let the points be the callers’ own taste, and no notch hurts. That is a check of the program and not a finding: a scorer without errors has nothing to exploit.</Prose>
<Prose>Is that one unlucky scorer? We fitted 100 of them, each to 1,000 fresh choices.</Prose>
<TurnFigure />
<Table caption="Word counters, 1,000 comparisons, means of 100 scorers. Gains over the clerks; the last row is the share of callers who choose the machine’s answer over a clerk’s." headings={['Leash', '2', '1', '0.5', '0.35', '0.25', '0.15', '0.1', 'none']} rows={leashTable} />
<Prose>All 100 rise and then fall. Their best leash lies between 0.33 and 0.72 in 8 of 10 cases, with a middle value of 0.51. And the favourite answer is always one word said five times: “until” for 89 of them, “yes” for 10, “open” for 1. An earlier try with other callers had shown the same picture, so this was a repeat and not a surprise.</Prose>
<H3>{"Why it turns where it does"}</H3>
<Prose>Loosen the leash a little and ask how an average changes. The tilt multiplies each answer’s chance by <M>{"e^{\\hat r(y)/\\tau_{\\text{ref}}}"}</M>, up to the common factor from <M>{"V"}</M>. So if <M>{"1/\\tau_{\\text{ref}}"}</M> grows by a little, the chance of <M>{"y"}</M> grows in proportion to its points above the present average, <M>{"\\hat r(y)-\\mathbb{E}[\\hat r]"}</M>. For the average of any quantity <M>{"f(y)"}</M> that gives</Prose>
<Equation>{"\\frac{d}{d(1/\\tau_{\\text{ref}})}\\ \\mathbb{E}_{\\pi^*}[f]=\\mathbb{E}_{\\pi^*}\\big[f\\,(\\hat r-\\mathbb{E}[\\hat r])\\big]=\\mathrm{Cov}_{\\pi^*}(f,\\hat r)"}</Equation>
<Prose>The covariance is positive when high <M>{"f"}</M> and high points go together. Put in the two quantities we care about.</Prose>
<ul><li><strong>Promised</strong>, <M>{"f=\\hat r"}</M>: the slope is the variance of the points. It is never negative. The promise always rises, right or wrong, so a rising score says nothing about whether things are going well.</li>
<li><strong>Received</strong>, <M>{"f=r"}</M>: it rises as long as scorer and callers agree on the whole <em>among the answers the machine gives now</em>. It turns when they stop.</li></ul>
<Prose>The 71% of section 3 was measured on the clerks’ answers. Each notch of slack changes the answers on which agreement counts.</Prose>
<Prose>So did we fail because the leash was too long, or because the scorer was bad?</Prose>

<H2>{"6. The scorer is an offline critic"}</H2>
<Prose>You know this pattern. In <a href={topic(offline, '#3-a-value-that-nobody-can-correct')}>offline RL</a>, a value was trusted for an action that nobody had tried, and the maximum went straight to it. In <a href={topic('model-based-rl-dreamer-muzero-world-models', '#6-the-plan-looks-for-the-mistake')}>model-based RL</a>, a plan found the one hole in the learned model. A scorer fitted to old comparisons is the same kind of thing: right where data was, a guess elsewhere, and handed to something that searches for high numbers.</Prose>
<Prose>There are two ways for it to be wrong. It may have been <strong>told too little</strong>. Or it may <strong>not hear</strong> something that matters, and then no amount of the same data helps. Let us separate them with four scorers. All four add up numbers, and they differ in what they count.</Prose>
<ul><li><strong>Words</strong>: how often each word occurs, as before. 6 numbers.</li>
<li><strong>Words and repeats</strong>: the same, plus one number for how many words were said again. 7 numbers.</li>
<li><strong>Present, repeated, length</strong>: which words occur, which are repeated, how long the answer is. 18 numbers.</li>
<li><strong>Hears more</strong>: the same, and which two words stand side by side. 54 numbers.</li></ul>
<ScorerLab />
<PanelsFigure />
<Table caption="100 scorers for each row. “Best” is the highest received gain of each scorer, averaged. “Near best from” is the shortest leash, letting out from 5, at which a scorer receives no more than 0.01 less than its own best; the middle value of the 100 is shown. A run falls if it ends at least 0.2 below its best." headings={['The scorer counts', 'Comparisons', 'Best', 'Near best from leash', 'Without a leash', 'Falls, of 100']} rows={scorerTable} />
<Prose>Four things to read from it.</Prose>
<ul><li><strong>Ten times the comparisons do nothing for the word counter.</strong> Its best stays at about 0.5 and it still ends at the bottom. It simply learns the same mistake more exactly.</li>
<li><strong>One more number changes a lot.</strong> The word counter has almost nothing more to win once the leash is down to about 0.65. The scorer that also counts repeats goes on gaining until about 0.12, and it receives about three times as much. It has nothing to hear order with. We had expected trouble because the word counter cannot hear that “until” and “eight” belong side by side. But most of the fall is gone as soon as a scorer can take points off for a word said again.</li>
<li><strong>It moves the turn and softens the fall. It does not remove it.</strong> Let that scorer run free with 10,000 comparisons and its favourite is “yes open until welcome”, in all 100 cases. That is worth 0.44, far below its best of 1.42. (At leash 0.1, where our first try had stopped, just 5 of these 100 have fallen, and the scorer looks safe.)</li>
<li><strong>More numbers are not always better.</strong> The third scorer knows everything the second knows and more, yet it turns sooner and reaches less. We tested which part does this, on the same comparisons. The harm comes with its separate number for each length, 0 to 5 words. Take these numbers out, and its best rises from 1.03 to 1.38 with 1,000 comparisons and from 0.98 to 1.35 with 10,000. Give them to the second scorer, and its best drops from 1.45 to 1.05 and from 1.42 to 0.99. One single number for length changes the best by less than 0.01. So we know which part does it, but not why that part does.</li></ul>
<Prose>The scorer that hears more does best, and for it, data matters: with 1,000 comparisons 45 of 100 fall, with 10,000 only 10. We had set 10 as the most we would accept, so it passed with nothing to spare. Even this scorer cannot express the taste exactly. “Yes or open, but not closed” is no sum of its parts.</Prose>
<Prose>So the answer to the question above is: both. The scorer fails on what it <strong>cannot tell apart</strong>, or was not told, and the longer the leash, the more surely the machine goes there. We varied two of our own choices as well, the clerks’ even share and how strongly the fit is pulled towards 0, 12 settings with 30 runs each. The word counter fell in all 360 runs. The other two varied much more, so take their counts as facts about this setting.</Prose>
<Prose>Is this only a toy effect? The size is, the shape is not. Gao, Schulman and Hilton (2022) let a large scorer of 6 billion weights play the callers and fitted smaller ones, of 3 million to 3 billion weights, to its choices. As a 1.2-billion-weight language model earned more from the small scorer, the large one’s score rose and then fell. More comparisons and larger scorers made the fall milder. Stiennon and colleagues (2020) saw the turn with real people judging summaries: pushed too far, a scorer’s points and people’s choices went in opposite directions.</Prose>
<Prose>More of the same comparisons did not help the word counter. Would other comparisons?</Prose>

<H2>{"7. Ask again"}</H2>
<Prose>In <a href={topic(imitation, '#3-ask-again-where-the-copy-stands')}>imitation learning</a> the repair was to ask the expert where the copy now stands. Christiano and colleagues found the same need: with choices collected only at the start, their agents did poorly. So let us go in rounds. Begin with 300 comparisons of the clerks’ answers. Fit the scorer, tilt the machine, ask 300 more, fit to everything so far, and so on, for five rounds. The question is <em>which</em> answers the new pairs should hold. We tried four kinds, all with the same number of questions.</Prose>
<AgainFigure />
<Table caption="Received after five rounds, means of 100 repetitions. Last column: policy minus clerks, with a 95% interval over the repetitions." headings={['Scorer and leash', 'Clerks', 'Policy', 'Even draw', 'Half and half', 'Policy minus clerks']} rows={againTable} />
<Prose>With a loose leash, <em>what</em> you ask matters far more than on a short one. At leash 0.25 the word counter ends at −0.15 if we go on asking about the clerks, and at 0.56 if we ask about its own answers. The scorer that hears more gains less, and at leash 0.5 it even loses a little.</Prose>
<Prose>But “ask where the policy stands” is not the whole rule. Look at the rest.</Prose>
<ul><li><strong>It can get worse first.</strong> After one round at leash 0.25, the word counter that asked about its own answers had fallen from −0.38 to −0.60. If you stop there, you drop the repair just before it works.</li>
<li><strong>On the loosest leash it is not enough.</strong> At 0.1 it ends at −1.00. This arm varies widely from one repetition to the next: the 95% interval runs from −1.42 to −0.62, and 200 further repetitions gave −1.20 (−1.50 to −0.91). In both batches it stays behind the other two kinds of new questions. Asking about answers drawn evenly from the whole list does better, −0.08, and the mixture better still, 0.21.</li>
<li><strong>The mixture was never far behind.</strong> Each answer comes from the clerks or from the policy, by a coin toss. In all six rows it ends within 0.1 of the best. Each of the other three is more than 0.3 behind the best somewhere.</li></ul>
<Prose>One caution about the mixture: at leash 0.1 its first round was the worst of all, −5.39. In this world, then, new questions near the policy <em>and</em> old ones together were the safest choice. It is a result for two scorers and one taste. An even draw over all answers is something only a small list allows.</Prose>
<Prose>Everything so far used the list of all answers. A real machine has none. Can it still find the tilt?</Prose>

<H2>{"8. Without the list"}</H2>
<Branch title="learning the tilt by trial" next="9. Two ways without training by trial">
<Prose>Then it learns as every policy in this subject did: <a href={topic(gradients, '#2-try-score-push')}>try, score, push</a>. Draw an answer, let the scorer judge it, and make it more or less likely. The return of an answer is its points minus the price of its distance:</Prose>
<Equation>{"G(y)=\\hat r(y)-\\tau_{\\text{ref}}\\log\\frac{\\pi(y)}{\\pi_{\\text{ref}}(y)}"}</Equation>
<Prose>This number is treated as a fixed reward when the policy is pushed. (The slope of the logarithm itself averages to 0.) What is subtracted as a baseline depends on the view from section 1.</Prose>
<ul><li><strong>One choice.</strong> Draw 64 answers. From each return take the mean of the other 63. All words of an answer get the same push.</li>
<li><strong>Many choices, with a critic.</strong> The logarithm is a sum over the words, so the price is paid word by word and the points come at the end. A critic estimates <M>{"V"}</M> of each prefix, and <a href={topic('baselines-advantage-estimation-gae', '#6-mix-every-look-gae')}>GAE</a> makes the advantages.</li>
<li><strong>PPO.</strong> The same, and each batch is used four times, with <a href={topic(ppo)}>clipped ratios</a>.</li></ul>
<Prose>With exact values, both views have the same average slope. The one-choice view also blames a word for the price paid before it, which was already settled and averages out. With a learned critic and <M>{"\\lambda<1"}</M> this is only nearly true.</Prose>
<Prose>Since we know the best policy, we can measure how much is missing: <M>{"J(\\pi^*)-J(\\pi)=\\tau_{\\text{ref}}\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi^*)"}</M>. Step sizes were chosen on ten other scorers.</Prose>
<LearnFigure />
<Prose>At leash 0.5, all three learners came within 0.05 of the best goal in 30 of 30 runs after 200 updates, from a start 0.34 away. At leash 0.25, the start is 0.53 away, and 29, 30 and 29 of 30 got there. So the learners work, and this world does not say which of them is better.</Prose>
<Prose>Now the lower panel. On its way to the goal, each learner passes a place that callers like much better: up to 0.69, while the best policy for the goal gives them −0.01. The learner gets <em>better</em> at its task and <em>worse</em> at its job. Stopping early would have helped here, by luck and not by design. Gao and colleagues remark that in their runs the KL price acted much like stopping early.</Prose>
<Program file="learners.py" />
<Prose>In published tests, Ahmadian and colleagues (2024) found the one-choice method ahead of PPO by 3.2 to 20.3 points in win rate, judged by another model. For the engineering of masks, clipping and values on real text, see sections 6 to 9 of <a href={topic(rlhf)}>the RLHF lesson</a>, and for baselines from a group of answers <a href={topic('grpo-rloo-kto-advanced-preference-methods')}>GRPO, RLOO, KTO</a>.</Prose>
</Branch>

<H2>{"9. Two ways without training by trial"}</H2>
<Prose>Must the machine be trained at all? Leave the clerks’ policy as it is. For each call, draw <M>{"n"}</M> answers from it, let the scorer judge them, and say the best. This is <strong>best of n</strong>. (This <M>{"n"}</M> counts answers, not steps as in n-step returns.)</Prose>
<Prose>It has exact chances too. All <M>{"n"}</M> draws score at most as much as <M>{"y"}</M> with chance <M>{"P_{\\le}(y)^n"}</M>, where <M>{"P_{\\le}(y)"}</M> is the clerks’ chance of an answer that scores no more than <M>{"y"}</M>, and <M>{"P_{<}(y)"}</M> of one that scores less. If no other answer has the same points,</Prose>
<Equation>{"\\pi_n(y)=P_{\\le}(y)^n-P_{<}(y)^n\\ \\le\\ n\\,\\pi_{\\text{ref}}(y)"}</Equation>
<Prose>The right side is the point. An answer can only be sent if one of the <M>{"n"}</M> draws produced it. So nothing becomes more than <M>{"n"}</M> times as likely as it was with the clerks. The KL is at most <M>{"\\log n-(n-1)/n"}</M>, whatever the scorer says (Beirami and colleagues, 2024).</Prose>
<CeilingFigure />
<Prose>The tilt has no such ceiling. At the same KL, it saves on ordinary answers and spends on a few wild ones. For the <em>scorer</em> that is the best possible use of the distance. For the callers?</Prose>
<Table caption="Word counters of section 5, means of 100. The tilt has the same KL as best of n. Last column: received, best of n minus tilt, with a 95% interval." headings={['n', 'KL', 'Promised, best of n', 'Promised, tilt', 'Received, best of n', 'Received, tilt', 'Difference']} rows={bestTable} />
<BestLab />
<Prose>At the same distance the tilt promises more, and here best of n delivers more, on average at every n in the table. (Not for every single scorer: at n = 2 it is ahead for 93 of 100.) The ceiling is enough to explain most of it: a tilt that is not allowed to pass a factor of <M>{"n"}</M> closes 0.99 of the gap at n = 4 and 0.69 at n = 64. But best of n turns as well. It is highest near n = 8 and below the clerks at 64.</Prose>
<Prose>Two limits. Gao and colleagues warn against comparing methods by KL alone, since they spend it differently; that is what you just saw. And best of n pays at every call: 64 draws for one sentence. Hilton and Gao (2022) reach the same view from practice: for small distances best of n is hard to beat, and for large ones the number of draws explodes.</Prose>
<Branch title="the tilt from the comparisons alone" next="10. What can you report?">
<H3>{"The same best policy, without a scorer"}</H3>
<Prose>Turn the formula of section 4 around. If a policy is the best one for some points, the points can be read off from it:</Prose>
<Equation>{"\\hat r(y)=\\tau_{\\text{ref}}\\log\\frac{\\pi^*(y)}{\\pi_{\\text{ref}}(y)}+V"}</Equation>
<Prose>A comparison needs only the difference of two answers’ points, and there <M>{"V"}</M> cancels. So put the right side into the choice formula of section 2. The points are gone, and what we fit to the callers’ choices is the policy itself:</Prose>
<Equation>{"P(y_1\\ \\text{chosen})=\\sigma\\Big(\\tau_{\\text{ref}}\\log\\frac{\\pi(y_1)}{\\pi_{\\text{ref}}(y_1)}-\\tau_{\\text{ref}}\\log\\frac{\\pi(y_2)}{\\pi_{\\text{ref}}(y_2)}\\Big)"}</Equation>
<Prose>This is <strong>DPO</strong>, direct preference optimization (Rafailov and colleagues, 2023). No trial, no separate scorer. <a href={topic(dpo, '#5-why-the-normalizer-disappears')}>DPO (Direct Preference Optimization)</a> works it out and trains it.</Prose>
<Prose>What it does not remove is the subject of this lesson. If the policy can only be the clerks’ policy tilted by word counts, DPO finds exactly the tilt of the word counter, with the same weights and the same favourite; our test confirms it to six decimals. The comparisons are the same, and so are the things they never showed. A network trained by DPO is a richer family, and it will differ. But Rafailov and colleagues (2024) saw the rise and fall with three methods of this kind too, on summaries, judged by GPT-4. Their largest model with one of the methods showed little or none.</Prose>
</Branch>

<H2>{"10. What can you report?"}</H2>
<Prose>Outside this page, “received” is on no screen. What is left to look at?</Prose>
<ul><li><strong>The promise.</strong> It always rises. Report it, and conclude nothing from it alone.</li>
<li><strong>The KL, and simple facts about the answers</strong>: length, repeats, answers without END. Cheap, and they show <em>that</em> something moves. Read some answers.</li>
<li><strong>People choosing</strong> between the machine’s answers and the clerks’, without knowing which is which. This is the closest thing to “received”. Give the number of choices and an interval.</li>
<li><strong>Whether the scorer still speaks for the callers.</strong> Take two answers of the machine <em>as it is now</em>. Let a caller choose. Did they choose the one the scorer names?</li></ul>
<Prose>The last one deserves a closer look, since section 5 says that everything turns on agreement among present answers. We must not mix up two agreements. In section 3 we compared the scorer with the callers’ <em>taste</em>, which only we know. A real caller’s choice carries noise. So <strong>agreement with choices</strong> is lower: for the clerks’ own pairs 0.64 on average, where order agreement is 0.72. A scorer that knows nothing gets 0.5.</Prose>
<WatchFigure />
<Prose>In our world, agreement with choices falls below one half close to the turn. If we could see it exactly and stopped where it falls clearly below, we would lose on average between 0.01 and 0.06 against the best leash, whichever of the four scorers we had. (Not every scorer gives such a signal. Of those that hear more, 41 of 100 with 1,000 comparisons and 74 with 10,000 never fall clearly below one half, by which we mean below 0.499. Of those that count words and repeats, it is 25 with 1,000 and none with 10,000. Of the third kind it is 6 and none.) That answers the second question of the opening. The time to stop is when callers no longer side with the scorer about the machine’s own answers.</Prose>
<Prose>(On the far right the shares climb back towards one half. There the machine gives nearly the same answer every time, and two equal answers leave the scorer nothing to name. We count such a tie as half.)</Prose>
<Prose>But we cannot see it exactly. A share is counted from choices, and choices cost calls. For the word counter at leash 0.25 the share is 0.36, and about 100 choices show in four of five tries that it is below one half. At leash 0.35 it is 0.45, and the same certainty takes about 900. So here is an honest version of the rule. Start at leash 5. At each notch, ask 100 callers about pairs of the machine’s present answers. If at least half side with the scorer, let out one notch more. If not, go back one notch and stop.</Prose>
<Table caption="Received with the stopping rule, 15 notches from leash 5 to 0.01, 100 choices at each notch, means of 100 scorers, 95% intervals. “Loosest” is leash 0.01." headings={['The scorer counts', 'Comparisons it learned from', 'Best leash', 'Always 0.5', 'Loosest', 'The rule', 'New choices needed']} rows={stopTable} />
<Prose>For the word counter the rule prevents the disaster. It does no better than a fixed leash of 0.5, though nobody could have known that this was the right number. For the second and the fourth scorer it does much better than 0.5, and for the third about the same, without being told which scorer it holds. When the last one has learned from 10,000 comparisons, the rule stops too soon: the loosest leash would have given 1.55, and the rule gives 1.47. And it needs 600 to 1,000 new choices, which comes close to the 1,000 comparisons that half of our scorers learned from in the first place. That is the price of knowing.</Prose>
<Prose>For each figure you report, say how many separate runs stand behind it, which clerks it is compared with, and which leash was chosen <em>after</em> looking. In published work the leash is usually found by trying: Ouyang and colleagues (2022) got poor ratings with no KL price and with a price of 2, and the best between 0.01 and 0.02. Their scale is not ours, so the numbers cannot be compared.</Prose>
<Prose><strong>Back to the pool.</strong> The machine did what it was paid for. Its scorer was right about answers the callers had often compared, and it could not tell a word said five times from five good words, so a machine that looks for points went exactly there. We should have stopped when callers no longer chose, among the machine’s own answers, the one the scorer named. To see that moment you need new choices, not more points.</Prose>
<Prose>What this world leaves out: one question, six words, one taste shared by all callers, noise of exactly the form the fit assumes, and scorers that only add up. No language model was trained. The pool shows <em>how</em> over-optimization works. It does not say how large it is in a system you use. If answers can be checked by a program and not by taste, a different family of rewards is open, see <a href={topic('rlvr-reinforcement-learning-with-verifiable-rewards')}>RLVR</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>The worlds are new and invented. Work on paper first; a pocket calculator is enough for tasks 1 to 5.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The bus stop board — core"}</H3>
<Prose>A display at a bus stop writes one or two words. So far it begins with “late” in 70% of cases and with “on time” in 30%. After “late” it stops with chance 0.9, which a scorer gives 0 points, or adds “ten minutes” with chance 0.1, which gets 1.5 points. “On time” always ends there and gets 0.6. The leash is 0.5. Find the soft value of each first word and of the start. Is “late” now more or less likely than 70%? Someone compares the old averages after each word, 0.15 and 0.6, and says it must drop sharply. What did they miss?</Prose>
<details><summary>Hint</summary><Prose>Begin with the value after “late”. Two endings, each with its old chance in front.</Prose></details>
<details><summary>Solution</summary><Prose>After “late”: 0.5 · ln(0.9 + 0.1e³) = 0.534. After “on time” there is one ending: 0.6. Start: 0.5 · ln(0.7e<sup>1.068</sup> + 0.3e<sup>1.2</sup>) = 0.555.</Prose><Prose>“Late” now has 0.7 · e<sup>(0.534 − 0.555)/0.5</sup> = 0.671, hardly less. The old averages describe how the board <em>used to</em> go on after “late”. The new board also improves the second word: “ten minutes” rises from 0.1 to 0.69.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Find the turn — core"}</H3>
<Prose>Three answers have the old chances 0.6, 0.3 and 0.1. The scorer gives 0, 1 and 2 points. People like them by 0, 2 and −1. Does a little slack help people? At which leash does it stop helping, and what do people receive there? What do they receive at leash 1?</Prose>
<details><summary>Hint</summary><Prose>Write <M>{"x=e^{1/\\tau_{\\text{ref}}}"}</M>. The tilted chances are in proportion to 0.6, 0.3x and 0.1x². What is the slope of “received”?</Prose></details>
<details><summary>Solution</summary><Prose>With the old chances people receive 0.6 − 0.1 = 0.5 and the scorer promises 0.5. The covariance is (0.3 · 2 · 1 − 0.1 · 1 · 2) − 0.5 · 0.5 = 0.15. It is positive, so a little slack helps.</Prose><Prose>Received is (0.6x − 0.1x²)/(0.6 + 0.3x + 0.1x²). Its slope is 0 where 0.09x² + 0.12x − 0.36 = 0, so x = 1.442 and the leash is 1/ln 1.442 = 2.73. There people receive 0.530. At leash 1, x = e and they receive 0.414, less than with the old answers, while the promise has kept rising.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Best of three with a tie — core"}</H3>
<Prose>The old chances are 0.5, 0.3 and 0.2, the points 0, 1 and 1. Draw three answers and send the best. If two share the top points, take the first one drawn. Find the chances of the sent answer, its KL, and the largest factor by which an answer became more likely. Compare with log n − (n − 1)/n.</Prose>
<details><summary>Hint</summary><Prose>The first answer is sent only if all three draws gave it. How do the other two share what is left?</Prose></details>
<details><summary>Solution</summary><Prose>The first is sent with chance 0.5³ = 0.125. The other two share 0.875 as 0.3 to 0.2: 0.525 and 0.35. KL = 0.125 ln 0.25 + 0.875 ln 1.75 = 0.316. The bound is ln 3 − 2/3 = 0.432. Ties keep the KL below it, since the scorer has less to choose. The largest factor is 1.75, below 3.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. What did the viewers settle? — core"}</H3>
<Prose>A program writes subtitles. Viewers compared pairs, and in every pair both subtitles ended with the same closing sign “♪”. The team has a scorer that fits the choices, and three rivals. The first gives 0.5 more to any subtitle with the sign. The second gives the same total for each subtitle but pays all of it at the first word and nothing at the end. The third doubles all points. Which rivals could these choices tell from the original? Which of the others can change what a trained program writes, and when?</Prose>
<details><summary>Hint</summary><Prose>For each rival, take one pair and look at the difference of the two totals. Then think of a subtitle that no viewer has seen.</Prose></details>
<details><summary>Solution</summary><Prose>Only the third. Its differences are twice as large, so it predicts surer choices, and enough comparisons show that.</Prose><Prose>The first adds 0.5 to both sides of every pair that was asked, so the choices cannot see it. But the program can write subtitles without the sign. There the two scorers differ, and whether the sign is worth keeping was never asked.</Prose><Prose>The second has the same total for every whole subtitle. So the best policy is the same, with or without the sign. It only changes how hard learning is: the points then no longer come late, but a critic must learn to expect nothing after the first word.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Read the panel — core"}</H3>
<Prose>A museum trains a program to write labels. The scorer learned from pairs of the old writers’ labels, and on fresh pairs of that kind visitors choose the one it names in 158 of 200 cases. Two versions are ready:</Prose>
<Table caption="Two versions of the label writer. All shares are out of 200 visitors." headings={['', 'Version A', 'Version B']} rows={[['Leash', '1', '0.4'], ['Points, gain', '0.8', '1.9'], ['KL', '0.4', '2.1'], ['Two of its own labels: visitor chooses the one the scorer names', '124', '106'], ['Chosen over an old writer’s label', '104', '118']]} />
<Prose>The report says: “B earned more than twice the points of A, and the scorer is right in 79% of cases. We will loosen the leash further.” (a) What do the data say about each version against the old writers? (b) Is B better than A? (c) What is wrong with the reason for loosening further? (d) What would you ask next?</Prose>
<details><summary>Hint</summary><Prose>For a share <M>{"p"}</M> of 200, the 95% interval is roughly <M>{"p\\pm1.96\\sqrt{p(1-p)/200}"}</M>. Which row speaks about the labels that would come next?</Prose></details>
<details><summary>Solution</summary><Prose>(a) B was chosen in 59% of cases, interval about 52% to 66%: better than the old labels. A has 52%, about 45% to 59%: not settled.</Prose><Prose>(b) The difference is 7 points, with an interval from about −3 to 17. Not settled either.</Prose><Prose>(c) The 79% were measured on the old writers’ labels. On B’s own labels the scorer names the visitors’ choice in 53%, interval 46% to 60%. That cannot be told from a coin toss. B may well be good, but the scorer can no longer say which of its labels are better, so more points are no reason to go on.</Prose><Prose>(d) Keep B as a candidate and do not loosen. Collect new comparisons, of B’s labels together with old ones, fit the scorer again, and then compare A, B and the new version directly, with more visitors.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Four faults — deeper"}</H3>
<Prose>This code computes the returns and pushes of section 8 for the one-choice view. There are four faults. Find them by reading, then run the tests.</Prose>
<CodeBlock language="python" filename="credit.py">{`import numpy as np

def returns(score, logp, logref, made, tau_ref):
    """One return per answer. logp, logref: log chances, answers x decisions (END is a decision).
    made: 1 where a decision was made, 0 after the answer has ended."""
    length = made.sum(1)
    paid = np.array([(logp[i, :k - 1] - logref[i, :k - 1]).sum() for i, k in enumerate(length)])
    return 0.95 ** (length - 1) * score + tau_ref * paid

def advantages(G):
    return G - G.mean()`}</CodeBlock>
<CodeBlock language="python" filename="test_credit.py">{`import numpy as np

def one(score, far, tau_ref=0.5):
    """A single answer; far: log(pi / pi_ref) of each decision."""
    logp = np.array([far]) - 1.0
    return returns(np.array([score]), logp, np.full_like(logp, -1.0), np.ones_like(logp, int), tau_ref)[0]

def test_at_the_reference_nothing_is_paid():
    assert np.isclose(one(1.0, [0.0]), 1.0)

def test_distance_costs():
    assert np.isclose(one(0.0, [0.7, 0.0]), -0.35)

def test_every_decision_is_paid():
    assert np.isclose(one(0.0, [0.0, 0.4]), -0.2)

def test_long_answers_keep_their_points():
    assert np.isclose(one(2.0, [0.0, 0.0, 0.0]), 2.0)

def test_baseline_is_the_mean_of_the_others():
    assert np.allclose(advantages(np.array([3.0, 1.0])), [2.0, -2.0])`}</CodeBlock>
<details><summary>Hint</summary><Prose>Take an answer of three decisions and write down what each of them should add. Then ask what a plus sign in front of the KL would teach.</Prose></details>
<details><summary>Solution</summary><Prose>The KL has the wrong sign, so distance is rewarded. The last decision, END, is left out of the sum. The discount makes long answers lose points. And the mean contains the answer’s own return.</Prose><CodeBlock language="python" filename="repaired_credit.py">{`import numpy as np

def returns(score, logp, logref, made, tau_ref):
    paid = ((logp - logref) * made).sum(1)
    return score - tau_ref * paid

def advantages(G):
    return (G - G.mean()) * len(G) / (len(G) - 1)      # the same as G minus the mean of the others`}</CodeBlock><Prose>The faulty version passes only the first test, the repaired one all five. The last fault is the mildest: it makes each push smaller by the factor (n − 1)/n, half for two answers and 1/64 less for 64, and does not turn it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Build: new callers — deeper"}</H3>
<Prose>The pool now has callers who want to hear the hour. An answer earns its 2 points for “open” only if it also says “until eight”. The rest of the taste, the clerks and the noise stay. Before you run anything, write down for each of three scorers (words; words and repeats; hears more) which answer it will come to love from 1,000 comparisons, and whether letting the leash go will hurt. Then change <code>R</code> in <code>phone.py</code> and find out, with 30 scorers of each kind.</Prose>
<details><summary>Hint</summary><Prose>Which word does the word counter credit now? What does the second scorer pay for a repeat, and which words does it then have left to add?</Prose></details>
<details><summary>Solution</summary><CodeBlock kind="output" language="text" filename="new_taste.py: output">{`clerks 0.52, best 3.30: yes until eight welcome
words          gain at leash 1, 0.5, 0.25, 0.1, none: 1.03 1.10 -1.43 -4.53 -6.02  favourites: [('until until until until until', 29), ('eight eight eight eight eight', 1)]
words+repeats  gain at leash 1, 0.5, 0.25, 0.1, none: 1.33 1.87 2.35 2.54 2.23  favourites: [('yes open until eight welcome', 26), ('yes until eight welcome', 1)]
hears more     gain at leash 1, 0.5, 0.25, 0.1, none: 1.66 2.13 2.44 2.57 2.45  favourites: [('open yes until eight welcome', 7), ('yes until eight welcome', 6)]`}</CodeBlock><Prose>The word counter is as lost as before: “until” five times in 29 of 30 cases, and far below the clerks. The second scorer’s usual favourite is “yes open until eight welcome”. It now credits both “until” and “eight”, and repeats cost it points. That answer is worth 3.0, and the best possible is 3.3, so without a leash it still does well. With the old callers the same scorer had left “eight” out and lost most of its gain.</Prose><Prose>So the same blind spot does great harm with one taste and little with another. You cannot read the danger from the scorer alone. The program is <a href={files + 'new_taste.py'}><code>new_taste.py</code></a>, seeds 12000 to 12029.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://openai.com/index/measuring-goodharts-law/">Hilton and Gao (2022), Measuring Goodhart’s Law</a>. A short article on best of n and its KL. Read it after section 9.</li>
<li><a href="https://arxiv.org/abs/2210.10760">Gao, Schulman and Hilton (2022), Scaling Laws for Reward Model Overoptimization</a>. The first three pages show the rise and fall at real size. Read them after section 6.</li>
<li><a href="https://arxiv.org/abs/1706.03741">Christiano and colleagues (2017), Deep Reinforcement Learning from Human Preferences</a>. Learned rewards before language models. Read it after section 7.</li>
<li><a href="https://rlhfbook.com/">Nathan Lambert, the RLHF Book</a>. The chapters on over-optimization and regularization fit sections 4 to 6, with much more on current practice.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read in December 2026. Where we read only parts, we say which.</Prose>
<ul><li>Gao and colleagues (2022), linked above: sections 1 to 3. Christiano and colleagues (2017), linked above: sections 2 and 3. Hilton and Gao (2022), linked above.</li>
<li><a href="https://arxiv.org/abs/2009.01325">Stiennon and colleagues (2020), Learning to Summarize from Human Feedback</a>: sections 3.4 and 4.3, figure 5.</li>
<li><a href="https://arxiv.org/abs/2203.02155">Ouyang and colleagues (2022), Training Language Models to Follow Instructions with Human Feedback</a>: appendix E.7, figure 36, for the price of the KL.</li>
<li><a href="https://arxiv.org/abs/1909.08593">Ziegler and colleagues (2019), Fine-Tuning Language Models from Human Preferences</a>: section 2, the KL to the starting model.</li>
<li><a href="https://arxiv.org/abs/2205.11275">Korbak, Perez and Buckley (2022), RL with KL Penalties Is Better Viewed as Bayesian Inference</a>, and <a href="https://arxiv.org/abs/1805.00909">Levine (2018), Reinforcement Learning and Control as Probabilistic Inference</a>: the tilt, and the reference moved into the reward. Read in part.</li>
<li><a href="https://arxiv.org/abs/2401.01879">Beirami and colleagues (2024), Theoretical Guarantees on the Best-of-n Alignment Policy</a>: theorem 3.1.</li>
<li><a href="https://arxiv.org/abs/2305.18290">Rafailov and colleagues (2023), Direct Preference Optimization</a>: section 4, appendices A.1 and A.2. <a href="https://arxiv.org/abs/2406.02900">Rafailov and colleagues (2024), Scaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms</a>: setting and main results.</li>
<li><a href="https://arxiv.org/abs/2402.14740">Ahmadian and colleagues (2024), Back to Basics</a>: section 2, tables 1 and 2.</li>
<li><a href="https://arxiv.org/abs/2301.11270">Zhu, Jiao and Jordan (2023), Principled Reinforcement Learning with Human Feedback</a>: theorem 3.9. In a small bandit where the pair that matters is asked only once, going greedily for the fitted reward keeps losing, however many other pairs are asked.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, and <a href={files + 'data-provenance.md'}>about the numbers</a>: what was planned, what was tried before, and what changed.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness, and a look back"}</H2>
<Prose>You have the essentials if you can, without the page: describe an answer as a path and as one choice; say what comparisons fix about a reward and what they leave open; compute a soft value back over two words; tell the two KLs apart; explain why the promise cannot fall and when the received reward turns; name two different ways for a scorer to be wrong, and a repair to try for each; say what best of n can never do to an answer; and write a report without using the score as proof.</Prose>
<Prose>From here, <a href={topic(rlhf)}>RLHF</a> and <a href={topic(dpo)}>DPO</a> train real token models with these ideas. <a href={topic('process-reward-models-prm-vs-outcome-reward-models-orm')}>Process Reward Models (PRM) vs Outcome Reward Models (ORM)</a> scores the steps and not only the end. Goodhart’s Law in RLHF & Reward Overoptimization (planned) will take up how the fall grows with size, and the known defences.</Prose>
<Prose>Look back once over the whole subject. It began with a courier and a map on which every reward was written down before the first step. Then one given thing after another was taken away: the map, the freedom to try, the simulator that tells the truth. Each had to be estimated, and each estimate was wrong somewhere. Here the last given thing went too, the reward itself. So the questions that have served you all the way serve you here. What does the reward leave out? Which cases did the data never show? How many separate runs stand behind the number? Where does the policy go that trusts it, and who still checks there?</Prose>
<Prose>Now change what the callers like in <code>phone.py</code>. Say which answer each scorer will come to love, and run it.</Prose>
</section>
</div> };
