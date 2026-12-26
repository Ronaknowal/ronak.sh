import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { LoopsFigure, MapsFigure, NAMES, PinsFigure, RulesFigure, USES, UnrollFigure, UsesFigure, ValleyFigure, WindowsFigure } from '../../components/lesson-labs/learned-opt-reading-flow/LoptFigures.jsx';
import { EarlyLab, PairsLab, TurnsLab } from '../../components/lesson-labs/learned-opt-reading-flow/LoptLabs.jsx';
import { Table, fixed } from '../../components/lesson-labs/learned-opt-reading-flow/LoptShared.jsx';
import data from '../learned-opt-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/learned-opt/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const descent = topic('gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars'), schedules = topic('learning-rate-schedules-cosine-warmup-onecyclelr'), problem = topic('meta-learning-problem-formulation'), maml = topic('maml-model-agnostic-meta-learning'), steps = topic('anil-almost-no-inner-loop-meta-sgd'), implicit = topic('implicit-maml-imaml'), strategies = topic('evolution-strategies-es-cma-es-openai-es'), recurrent = topic('rnns-lstms-grus'), scaling = topic('weight-initialization-xavier-kaiming-p'), logbook = topic('automl-as-meta-learning'), intervals = topic('hypothesis-testing-confidence-intervals'), overfitting = topic('meta-overfitting-when-meta-learning-helps'), warped = topic('warped-gradient-descent-task-specific-parameterization');

/* Tables read the measured numbers directly. Differences are stored in log10 of the error and shown as ratios. */
const E = data.errors, small = v => fixed(v, v < 0.02 ? 4 : v < 0.2 ? 3 : 2);
const ratio = ([m, w]) => `${fixed(10 ** m, 2)} [${fixed(10 ** (m - w), 2)}, ${fixed(10 ** (m + w), 2)}]`;
const compare = (use, a, b) => { const d = data.differences[use][`${a} - ${b}`]; return [`${NAMES[a].replace(/,.*/, '')} against ${NAMES[b]}`, ratio(d.pianos), ratio(d.seeds)]; };
const range = v => `${fixed(Math.min(...v), 4)} to ${fixed(Math.max(...v), 4)}`;
const home = [['4 dials', '–', '10,230'], ['blocks', '15', '19,200, after 960 for the start'], ['3 dials, small list', '–', '720'], ['network', '137', '19,200, after 960 for the start'], ['schedule', '11', '19,200, after 960 for the start'], ['2 dials, small list', '–', '240']]
  .map(([k, n, bill]) => [NAMES[k].replace(/, \d+ numbers$/, ''), n, bill, fixed(E.home[k], 4), data.seeds.home[k] ? range(data.seeds.home[k]) : '–']);
const away = USES.map(([use, name]) => [name, ...['network', 'blocks', '3 dials, small list, tuned at home', '4 dials, tuned at home', '2 dials, small list', '3 dials, small list', '4 dials'].map(k => small(E[use][k] ?? E[use][k.replace(', tuned at home', '')]))]);
const parts = [['whole rule', 'network'], ['only its average speeds, for every block and turn', 'reduced'], ['all blocks made equally fast', 'equal speeds'], ['first layer made twice as fast again against the last', 'network, extra ratio'], ['without its own push', 'no push'], ['one common scale for all weights of a block', 'one scale per block']].map(([name, k]) => [name, fixed(E.home[k], 4), range(data.seeds.home[k])]);
const early = Object.entries(data.pins.fixed).map(([J, [a, , late]]) => [J, fixed(a, 2), fixed(late, 3)]);
const ends = ['5', '20', '50', '200'].map(J => [J, fixed(data.pins.schedule[J], 4), fixed(data.pins.greedy[J], 3), fixed(data.pins.fixed[J][1], 3)]);
const rest = Object.entries(data.pins.rest).map(([W, [a, s]]) => [W, fixed(a, 2), fixed(s, 3)]);
const guesses = ['1', '10', '50', '200'].map(W => { const [t, ts, p, ps] = data.pins.estimates[W][0]; return [W, `${fixed(t, 3)} (${fixed(ts, 3)})`, `${fixed(p, 3)} (${fixed(ps, 2)})`]; });

export default { title: 'Learned Optimizers & Learning to Optimize', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="lopt-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="What a step, momentum and Adam do, as in Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS); what a schedule is, as in Learning Rate Schedules (Cosine, Warmup, OneCycleLR); the two loops of Meta-Learning Problem Formulation; the slope through one step from MAML (Model-Agnostic Meta-Learning).">Learn how an update rule can be trained on past trainings, why it learns the habits of the trainings it saw, and how to tell whether it was worth more than a few well-tuned dials.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10 without the parts marked “Deeper”.</Prose>

<Prose>A workshop looks after several hundred pianos. Each of them goes out of tune in its own way when the room gets warm or damp. So for every piano the workshop trains a small neural network that predicts the drift. It is the same little network each time, with the same number of training steps, on another piano. After a few hundred trainings somebody asks: we still use the update rule from the textbook, with the same step for every piano. Could the rule itself be learned from all these trainings? And if so, will it still work when we train longer, or change the network?</Prose>
<Prose>In brief: yes, a rule can be learned. Ours, a tiny network with 137 numbers, ends with 20% less error than Adam with a learned schedule. But on the job it was trained for, <strong>simpler rules did better</strong>. A rule with only 15 learned numbers beat it, and so did plain Adam with four dials, tuned by trying. Even a short list of 24 settings was level with it. The free rule showed its strength elsewhere: carried unchanged to longer trainings or to another kind of network, it often suffered least. Whoever tunes the four dials of plain Adam again for the new job, though, gets as far or further on every job we tried. And the learning costs thousands of trainings before it saves one.</Prose>

<H2>{"1. Hundreds of similar trainings"}</H2>
<Prose>Here are three pianos. Warmth runs to the right, dampness upward, and the colour says how far the piano is too high or too low.</Prose>
<MapsFigure />
<Prose>Each network has two inputs, 16 hidden units and one output, 65 weights in all. In each step it sees eight noisy readings, and it is trained for 100 steps. We call one step a <strong>turn</strong>, because soon we will turn tuning pins. At the end we measure its mean squared error on 96 points without noise.</Prose>
<Prose>In the words of <a href={problem}>Meta-Learning Problem Formulation</a>, every piano is a task. The <strong>inner loop</strong> is one training. An <strong>outer loop</strong> looks at many trainings and improves something that they share. In other lessons that shared thing is the starting weights. Here the start is random every time, and what is shared is the <em>rule</em> that changes the weights.</Prose>
<Prose><strong>The pianos are invented.</strong> Each drift map is a sum of three waves with random direction, speed and height. This can show how rules compare when old and new trainings are truly alike, and what happens when we break the likeness on purpose. It cannot show how large the gain is for a big model. For that, section 9 reads the published tests.</Prose>

<H2>{"2. A rule is a function with numbers of its own"}</H2>
<Prose>Take away the names, and every optimiser does the same job: it reads the slope and some memory, and says how to change a weight.</Prose>
<Equation>{"\\text{change} = U(\\text{slope},\\ \\text{memory},\\ \\text{clock};\\ \\theta)"}</Equation>
<Prose>The <strong>clock</strong> is the share of the training that is over. <M>{"\\theta"}</M> holds the rule’s own numbers. They come in very different amounts:</Prose>
<ul><li><strong>Plain descent</strong> has one number, the step.</li>
<li><strong>Adam</strong> has a step and two memories: one averages past slopes, the other past squared slopes (<a href={descent}>Gradient Descent Variants</a>). With a learned schedule, a step size that follows the clock, we count eleven numbers.</li>
<li><strong>A small network</strong> can be the rule. Ours gets eight numbers about one weight: the current slope, three averages of past slopes, the usual size of its slopes, the size of the weight, and the clock in two forms. It answers with two: a scale for Adam’s move, and a push of its own to add. That makes 137 numbers.</li></ul>
<Prose>The same small network serves <em>every</em> weight. So the rule does not grow with the model, and you can carry it to a network of another size.</Prose>
<LoopsFigure />
<Prose>Do not mix up the two kinds of numbers. The inner loop changes the weights of one piano’s network and forgets them afterwards. The outer loop changes <M>{"\\theta"}</M>, a little after each batch of trainings. (Papers do not agree on letters. Andrychowicz and colleagues call the weights <M>{"\\theta"}</M> and the rule’s numbers <M>{"\\phi"}</M>, the other way round.)</Prose>
<Prose>But how do we know in which direction to change <M>{"\\theta"}</M>? For a case with two turns we can work it out by hand.</Prose>

<H2>{"3. Two turns by hand"}</H2>
<Prose>Leave the networks for a while and take one tuning pin. Its string is out of tune by an <strong>error</strong> <M>{"e"}</M>. What the tuner hears is a slope: the <strong>sharpness</strong> <M>{"h"}</M> of the string times its error. A sharp string makes a small error very audible. The score to bring down is <M>{"h e^2 / 2"}</M>.</Prose>
<Prose>Our rule has two numbers: turn the pin by <M>{"-p"}</M> times the slope now, and by <M>{"-q"}</M> times the slope before. Let <M>{"h = 1"}</M>, a start error of 1, <M>{"p = 0.5"}</M> and <M>{"q = 0.1"}</M>.</Prose>
<ul><li>Turn 1: the slope is 1, so the error becomes 1 − 0.5 = 0.5.</li>
<li>Turn 2: the slope is 0.5, the one before was 1. The error becomes 0.5 − 0.25 − 0.1 = 0.15.</li>
<li>The score is 0.15² / 2 = 0.01125.</li></ul>
<UnrollFigure />
<Prose>Writing out a training like this, turn after turn, is called <strong>unrolling</strong> it. Now ask how the last error depends on <M>{"p"}</M>. The first error falls by 1 for each unit of <M>{"p"}</M>. The second error feels <M>{"p"}</M> in two ways: through the first error, which counts with <M>{"1 - p"}</M>, and directly, through the second slope.</Prose>
<Equation>{"\\frac{\\partial e_2}{\\partial p} = (1 - p)\\cdot(-1) - e_1 = -0.5 - 0.5 = -1"}</Equation>
<Prose>Multiply by the last error, 0.15: the score has slope −0.15 in <M>{"p"}</M>. For <M>{"q"}</M> it is −0.15 as well. Both should grow a little. That is one step of the outer loop. You have met the factor <M>{"1 - p"}</M> before: it is the slope through a step from <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>, only that here the rule is learned, and not the start.</Prose>
<Prose>The dashed arrow costs extra work in a real network, because it asks how the <em>slope</em> changes when the weights change. The first well-known learned optimiser left it out (Andrychowicz and colleagues, 2016). In our example we would then get −0.225 in place of −0.15: the right direction, but half as much again.</Prose>
<TurnsLab />
<Prose>At <M>{"p = 1"}</M> and <M>{"q = 0"}</M> a string of sharpness 1 is in tune after one turn. Set the sharpness to 2 and the same rule swings to the other side and stays just as far away. A rule is good for certain strings, not in itself.</Prose>
<Program file="two_turns.py" />
<Output file="two_turns.stdout.txt">{`errors 1, 0.5, 0.15; score 0.01125
slope in p -0.150, in q -0.150
slope in p without the dashed arrow -0.225
check by small changes: p -0.150, q -0.150
both turns scored: whole unroll -0.650, cut in two windows -0.575`}</Output>
<Prose>The last line looks ahead. If we score both turns, but treat the state after the first one as given, the slope comes out too small. The cut hides that an early choice still matters later. With two turns that is a small loss. How large can it get?</Prose>

<H2>{"4. Judged too early"}</H2>
<Prose>Real trainings have hundreds of turns, and to unroll them all is expensive. It is tempting to judge a rule after a few turns, or to cut the training into short windows. Let us see what that teaches.</Prose>
<Prose>Take two strings that are turned with the same step. One is sharp, <M>{"h = 1"}</M>. The other is sluggish, <M>{"h = 0.05"}</M>, and far out of tune. And the tuner hears with some noise. How the average squared error <M>{"A"}</M> of a string changes in one turn with step <M>{"a"}</M> is known from <a href={schedules}>Learning Rate Schedules (Cosine, Warmup, OneCycleLR)</a>:</Prose>
<Equation>{"A \\;\\leftarrow\\; (1 - a h)^2 A + a^2 n"}</Equation>
<Prose>Here <M>{"n"}</M> is the variance of the noise in the slope. The score is the sum of <M>{"h A / 2"}</M> over both strings; it starts at 1. No sampling is needed, all numbers in this section are exact.</Prose>
<Prose><strong>First, one step for the whole training.</strong> We pick the best one by the score after <M>{"J"}</M> turns, and then go on with it for 200.</Prose>
<Table caption="The best single step, picked after J turns" headings={['Judged after J turns', 'Step picked', 'Its score after 200 turns']} rows={early} />
<Prose>Judged after 20 turns or fewer, a large step looks best. It brings the sluggish string along quickly. But it also keeps the sharp string shaking, and in the long run that is what remains: 0.084 in place of 0.018.</Prose>
<Prose><strong>Second, a new step for every turn.</strong> A <em>greedy</em> tuner always takes the step that is best for the very next score. Setting the slope of that score to zero gives</Prose>
<Equation>{"a = \\frac{\\sum h^2 A}{\\sum (h^3 A + h n)}"}</Equation>
<Table caption="A new step in every turn: score at the end" headings={['Turns J', 'Best sequence for turn J', 'Greedy', 'Best single step for turn J']} rows={ends} />
<PinsFigure />
<Prose>Greedy is ahead in the first turns, and then loses, even to a single step that never changes. (The best sequence was found by a search that allowed steps up to 1.9.) The error of the sharp string is what you hear, so greedy quiets it at once with ever smaller steps. The sluggish string is hardly audible yet and is left behind. The best sequence does the opposite: it bears a noisy sharp string for a long time, works on the sluggish one, and only then calms everything down.</Prose>
<Prose>This is <strong>short-horizon bias</strong> (Wu and colleagues, 2018): what is best soon is not what is best late. Notice that it can push either way. Judging one fixed step early picked one that is too <em>large</em>. Judging turn by turn makes the steps too <em>small</em>.</Prose>
<Prose><strong>When is judging early harmless?</strong> When all strings are equally sharp. Then only the sum of their errors counts, and there is nothing to hide: a smaller sum now is never worse later. We checked it. With two strings of sharpness 1, greedy and the best sequence agree to six decimals after 5, 20 and 50 turns, also if one string starts further out and is noisier. Move the slider for the second string to 1 and see the bias go. (The lab draws scores below 10⁻⁵ on its lowest line.)</Prose>
<EarlyLab />
<Prose>Noise is not needed for greedy to lose. Without noise, a step of 1 and then one of 20 puts our two strings in tune exactly. Greedy still has a score of 0.20 after these two turns, and 0.018 after five. (If the tuner may choose the momentum as well, greedy becomes optimal without noise; that is a theorem in the paper of Wu and colleagues.)</Prose>
<Prose>Learning a rule in short windows has the same trouble. We let the outer loop learn one step for 200 turns, scored by the mean over all turns, but cut the training into windows. Each window starts from the state where the last one ended, and treats it as given.</Prose>
<Table caption="Learning one step in windows: where the learning comes to rest" headings={['Turns in a window', 'Step learned', 'Mean score over 200 turns']} rows={rest} />
<Prose>Short windows teach a step less than half as large as the right one. Published cases are more extreme: with a horizon of 100 steps, Wu and colleagues learned a schedule for a small image network whose training loss after 20,000 steps was over a thousand times that of a schedule learned with the full horizon.</Prose>
<Prose>So judge late and unroll everything? That has its own price.</Prose>

<H2>{"5. Long unrolls can blow up or jump"}</H2>
<Prose><strong>Blow up.</strong> Take one string and a fixed step <M>{"a"}</M>. Every turn multiplies the error by <M>{"1 - a h"}</M>, so after <M>{"J"}</M> turns</Prose>
<Equation>{"e_J = (1 - a h)^J e_0, \\qquad \\frac{\\partial e_J}{\\partial a} = -h J (1 - a h)^{J-1} e_0"}</Equation>
<Prose>With <M>{"h = 2.2"}</M> and a step of 1 the factor is −1.2, just a little beyond 1 in size. The slope in the step is 114 after 10 turns and 834,207 after 50. With a factor smaller than 1 it dies away instead. It is the old trouble of <a href={recurrent}>RNNs, LSTMs & GRUs</a>, with a training in place of a sentence. In a network the factor is a whole matrix in each turn, and one direction in which it stretches is enough.</Prose>
<Prose><strong>Jump.</strong> Now let the loss have two valleys: a curve <M>{"(w-4)(w-3)w^2"}</M>, from a paper by Metz and colleagues (2019). We start at −1.2, take plain steps, and ask at which height we end, for every step size.</Prose>
<ValleyFigure />
<Prose>After 5 turns, the end depends smoothly on the step. After 100 turns there are only two outcomes, the shallow valley or the deep one, and the border between them is a cliff. On both sides the curve is flat. A slope measured there says “it makes no difference”, and does not know that a much better place begins one hair further on.</Prose>
<Prose>These are two built examples, one string and one curve. We did not measure how often it happens in our piano networks. Metz and colleagues did for a small network with a learned optimiser and found both: slopes that grow with the length of the unroll, and a rugged score.</Prose>
<H3>{"Ask by trying"}</H3>
<Prose>There is a way without any slope through the training. Shake the rule’s numbers by a small random <M>{"\\varepsilon"}</M>. Run the whole training twice, once with <M>{"\\theta + \\varepsilon"}</M> and once with <M>{"\\theta - \\varepsilon"}</M>, on the same piano, from the same start, with the same readings. If the first ends better, move that way:</Prose>
<Equation>{"g = \\frac{\\varepsilon}{2 s^2}\\,\\bigl(L(\\theta + \\varepsilon) - L(\\theta - \\varepsilon)\\bigr)"}</Equation>
<Prose><M>{"L"}</M> is the end score and <M>{"s"}</M> the usual size of the shaking. Average this over many such <strong>mirrored pairs</strong>. This is a simple <a href={strategies}>evolution strategy</a>. It estimates the slope of a <em>smoothed</em> score, the average over a small neighbourhood of <M>{"\\theta"}</M>, so a cliff becomes a hillside. And nothing can multiply up along the way, because only end scores are used.</Prose>
<Prose>The price is noise. One pair tells you about one random direction, and the more numbers a rule has, the more directions there are. That is a good reason to keep a learned rule small. We use this method for the drift maps, with 16 pairs in every outer step, and always on whole trainings.</Prose>
<div className="lopt-branch">
<p className="lopt-branch-head"><strong>Deeper: short windows without the bias.</strong> You can go on with section 6 and lose nothing.</p>
<Prose>For very long trainings, even running each pair to the end is slow: the rule waits for thousands of turns until it may improve once. With windows it could improve after each of them. But mirrored pairs in windows are biased in the same way as before, if each window starts from a held state. Vicol and colleagues (2021) found a small change that repairs it.</Prose>
<WindowsFigure />
<Prose>Let the two trainings of a pair <em>run on</em> from window to window, each with its own state. Draw a fresh <M>{"\\varepsilon"}</M> in each window. Then multiply the difference of the window’s scores not by the newest draw, but by the <strong>sum <M>{"\\xi"}</M> of all draws so far</strong>. The reason: what happens in window 3 is also a consequence of the shaking in windows 1 and 2, and they deserve their share of the credit. This is called <strong>persistent evolution strategies</strong>.</Prose>
<Table caption="Slope at step 0.05 on our two strings: mean of 20,000 pairs, in brackets the spread of a single pair. Exact: −0.155" headings={['Turns in a window', 'Truncated', 'Persistent']} rows={guesses} />
<Prose>The truncated estimates are calm and wrong. The persistent ones are right on average and noisy: the spread of one pair is as large as the slope itself.</Prose>
<PairsLab />
<Prose>“Right on average” has conditions. The paper proves it for the true slope when the score is a quadratic function of the rule’s numbers, and with a rule that stands still during the training. In general the estimate belongs to a score that is smoothed by a fresh draw in each window. And if the rule moves between windows, as it is meant to, the old draws belong to an older rule; small outer steps keep that error small.</Prose>
<p className="lopt-branch-end">End of the deeper part.</p>
</div>

<H2>{"6. The learned rule and its rivals"}</H2>
<Prose>Back to the drift maps. Now we learn the rule with 137 numbers. The outer loop runs 300 rounds of 64 whole trainings each. Before we look at the result, we need rivals that had a fair chance.</Prose>
<ul><li><strong>Adam with a learned schedule.</strong> Step, both memories and eight numbers that bend the schedule, learned by the same outer loop for the same time.</li>
<li><strong>The same with one factor per block.</strong> A block is one weight matrix or one offset vector; our network has four. That makes 15 numbers.</li>
<li><strong>Plain Adam with two dials</strong>, step and slope memory, and a cosine that takes the step down to zero. No outer loop: try 8 settings on 30 pianos and keep the best.</li>
<li><strong>Plain Adam with three dials.</strong> The third is a <strong>ratio</strong>: how much faster the first layer learns than the last. A short list of 24 settings on the same 30 pianos.</li>
<li><strong>Plain Adam with four dials.</strong> The second memory, of the squared slopes, is tuned as well. A long list, 341 settings, extended until the best one had neighbours on every side. The same holds for the three-dial list, whose best setting also has scored neighbours in every dial.</li></ul>
<Prose>All learned rules begin at the same place, plain Adam with two tuned dials and a second memory of 0.99. That matters more than one would think. In a first try our learned rules began at a poor setting, and about half of the network’s lead over the learned schedule came from that alone.</Prose>
<Table caption="Error on 300 new pianos after 100 turns. Learned rules: five learning runs, their mean and range" headings={['Rule', 'Learned numbers', 'Trainings to get it', 'Error', 'Five runs']} rows={home} />
<RulesFigure />
<Prose>(We average logarithms of the errors, so that a factor of two counts the same on an easy piano and on a hard one. The numbers in the table are translated back.)</Prose>
<Prose>For a comparison we divide two errors on the same pianos. A ratio below 1 is good for the rule named first. Each ratio has two 95% <a href={intervals}>intervals</a>: one says how it could change with other pianos, the other with other learning runs. One rule is ahead if both intervals leave out 1. We call two rules <strong>level</strong> if both lie between 0.83 and 1.20. Anything else is not settled.</Prose>
<Table caption="Ratios of errors at home" headings={['Comparison', 'Ratio, other pianos', 'Ratio, other learning runs']} rows={[compare('home', 'network', 'schedule'), compare('home', 'network', 'blocks'), compare('home', 'network', '4 dials'), compare('home', 'network', '3 dials, small list'), compare('home', 'blocks', '4 dials')]} />
<ul><li><strong>The learned network rule works.</strong> Its error is 20% lower than that of Adam with a learned schedule. We had asked beforehand for at least 15% in every run. Three of the five runs reached it; the other two had 11% and 13%.</li>
<li><strong>The rule with 15 numbers is better still.</strong> The free rule has 16% more error.</li>
<li><strong>Plain Adam with four dials is level with the 15 numbers</strong> and ahead of the free rule, for about half the trainings. With the short list, 720 trainings, plain Adam is level with the free rule.</li></ul>
<Prose>Is it fair that plain Adam may tune its second memory? The learned rules could change theirs too, but they hardly left 0.99. So we gave the finished rules the same dial afterwards. It helped them little: the 15 numbers come to {fixed(E.home['blocks, second memory tuned'], 4)}, still level with the four dials, and the network rule to {fixed(E.home['network, second memory tuned'], 4)}, still behind them.</Prose>
<H3>{"The bill"}</H3>
<Prose>One learned rule cost 19,200 trainings, whether it has 137 numbers or 11, and before that 960 trainings to find the common start. The lists for plain Adam cost 240, 720 and 10,230. The network rule also takes about 2.4 times as long as the rule with 15 numbers in our program.</Prose>
<Prose>When does that pay? Compare with somebody who tries eight settings anew for <em>every</em> piano. The learned rule saves seven trainings each time and is paid back after 2,880 pianos. But nobody has to do that. Against somebody who tunes once for the whole family, the learned rule saves nothing, ever. Then only a better result could pay the bill, and at home there is none.</Prose>

<H2>{"7. What did the rules find?"}</H2>
<Prose>The 15 numbers can be read. In all five runs, the first layer got factors of 1.5 to 2.0 and the last layer’s weights about 0.3. In one sentence: <strong>the first layer should learn faster than the last</strong>. That is how we found the ratio dial. In a pilot we read the learned factors and then asked what plain tuning does with that sentence. Speeds by layer are an old idea, by the way: LARS sets them from the size of the weights (<a href={descent}>Gradient Descent Variants</a>), and <a href={scaling}>Weight Initialization: Xavier, Kaiming, Orthogonal Methods & μP</a> derives them from the width of the layers.</Prose>
<Prose>Did the network rule find the same? We measured how far it moves each block, compared with Adam’s own move. Before learning, all blocks have the same speed. After it, the first layer moved 1.5 to 2.0 times as fast as the last; with the 15 numbers it was 2.5 to 5.3 times. So it found the sentence too, but only half-heartedly.</Prose>
<Prose>How much does its result owe to that? We looked at this afterwards. We changed one thing at a time in the five finished rules, without learning anything again, and scored them on the same 300 pianos.</Prose>
<Table caption="The finished network rule with one thing changed" headings={['What we changed', 'Error', 'Five runs']} rows={parts} />
<ul><li><strong>The sentence is needed.</strong> Make all blocks equally fast, and the rule is no better than Adam with a learned schedule ({fixed(E.home.schedule, 4)}). The whole lead is gone.</li>
<li><strong>It is not enough.</strong> Keep only the average speeds, and the lead is gone as well.</li>
<li><strong>The push is needed too.</strong> Without it the error more than doubles. A scale of its own for every single weight matters much less.</li>
<li><strong>The network had learned too little of the sentence.</strong> We gave the finished rule the ratio as one extra dial and tried seven values on the 30 tuning pianos. Two was best. That brings the error to {fixed(E.home['network, extra ratio'], 4)}, level with plain Adam with four dials and at least as good as the 15 numbers.</li></ul>
<Prose>So the free rule had found something of its own, and had missed part of something simple. It is not told which layer a weight belongs to. Whether that is why, or whether it only needed more rounds of learning, we did not test. And take the table with care: the parts were learned together, and no rule was learned afresh from a start whose second memory had been tuned. A rule that had been learned without a push might have found another way. We have no short sentence for what the push does.</Prose>
<FlowCheck prompt="A colleague removes one part from a finished learned rule and keeps only that part in another copy. Both copies are bad. What follows about the part?"><Prose>It is needed, because the rule without it is bad. It is not enough, because alone it is bad as well. Each test answers only one of the two questions. If you had only tried the part alone, you might have called it unimportant.</Prose></FlowCheck>

<H2>{"8. Longer, and elsewhere"}</H2>
<Prose>A rule that is used only at home may be content with dials. The promise of a learned optimiser is larger: learn once, use everywhere. So we carry everything along, unchanged, to seven other jobs. Three change only the length: 25, 400 and 1,000 turns. Two change the network’s size: 48 hidden units instead of 16, or a second hidden layer. One changes the bend of the units from tanh to ReLU. And one takes pianos that drift five times as far.</Prose>
<Prose>The clock is always told the new length. For the second hidden layer, both hidden layers count as “first”.</Prose>
<Prose>The rival at the other end does not travel. It is plain Adam, <em>tuned again on the new job</em> with 30 pianos. We print three lists: two dials with 8 settings (240 trainings), three dials with 24 settings (720), and four dials with 300 to 420 settings (about 9,000 to 13,000).</Prose>
<Table caption="Error on 200 new pianos for each job (300 at home). First four columns: carried along unchanged. Last three: tuned on the spot" headings={['Job', 'Network rule', '15 numbers', '3 dials (24 tries) from home', '4 dials from home', '2 dials, 8 tries there', '3 dials, 24 tries there', '4 dials, long list there']} rows={away} />
<UsesFigure />
<ul><li><strong>Among the rules that were carried along, the network rule was ahead of all others on three of the seven jobs</strong>: 1,000 turns, two hidden layers and ReLU. At 1,000 turns, ten times the length it was learned on, its error is 0.0040, against 0.0109 for the 15 numbers and 0.0059 for the best plain Adam from home. At 400 turns it is ahead of the 15 numbers, but not clearly of the three dials from home. The freedom that brought nothing beyond the 15 numbers at home helped here.</li>
<li><strong>On three jobs others travelled better.</strong> At 25 turns and with 48 hidden units, the 15 numbers and the four dials from home were better. On the louder pianos it was among the worst, and 14% of its trainings ended with an error above 10. There the learned schedule was the best of the learned rules, with an error of 0.55. On the other jobs, no training of any rule ended above 10.</li>
<li><strong>Eight tries on the spot are mostly not enough.</strong> With two dials and eight settings, plain Adam loses to the carried network rule on five of the seven jobs. It wins with two hidden layers and on the louder pianos.</li>
<li><strong>24 tries with the ratio dial mostly are.</strong> They are ahead of the network rule on four jobs: 25 turns, 48 units, two hidden layers and louder pianos. At 400 and 1,000 turns it is not settled. With ReLU the network rule is ahead.</li>
<li><strong>The long list with four dials is never behind.</strong> It is ahead of the network rule on six jobs, at 400 turns only narrowly, and level with it on ReLU.</li></ul>
<Prose>The second memory decided the ReLU job. When it stayed at 0.99, the network rule looked better than plain Adam there. With 0.8, plain Adam caught up. A rival with one dial held fixed can make a learned rule look better than it is.</Prose>
<Prose>The best ratio is not the same everywhere either. At home it was 8. With ReLU, ratios from 0.25 to 4 gave nearly the same error, and on the louder pianos ratios of 1 and 2 were best. So “first layer faster” is a habit of this family of trainings, not a law. 30 pianos do not fix the best value closely. On the louder pianos, an earlier list of 224 settings with the second memory at 0.99 ended worse (0.88) than eight tries (0.62). On the 30 tuning pianos the two choices had been almost equal. The more settings you compare on few pianos, the easier a lucky one wins.</Prose>
<H3>{"Learned short, used long"}</H3>
<Prose>Section 4 predicts that a rule learned on short trainings has the wrong habits for long ones. We learned the network rule and the 15 numbers once more, on trainings of 25 turns, with the same number of turns in all.</Prose>
<Table caption="Learned on 25 or on 100 turns (one learning run for 25, five for 100)" headings={['Rule', 'Learned on', 'Used for 25', 'Used for 100', 'Used for 400']} rows={[['network', 'Network rule'], ['blocks', '15 numbers']].flatMap(([k, name]) => [[name, '25 turns', small(E['25 turns'][`${k} on 25 turns`]), small(E.home[`${k} on 25 turns`]), small(E['400 turns'][`${k} on 25 turns`])], [name, '100 turns', small(E['25 turns'][k]), small(E.home[k]), small(E['400 turns'][k])]])} />
<Prose>Each is best at the length it was learned on. At 400 turns, the network rule learned on 25 turns has 4.3 times the error of its sister, although both were told the new length. The same happens to the rule with 15 numbers, with a factor of 2.5. So this is no disease of networks. Every rule that is learned on short trainings learns to be quick.</Prose>

<H2>{"9. From 2016 to VeLO, and who checked"}</H2>
<Prose>The published story turns around the same questions: how long, against which rivals, and who ran the test?</Prose>
<Table caption="Five reports. We quote them and reran none" headings={['Report', 'Learned on', 'Result', 'Rivals and conditions']} rows={[
  ['Andrychowicz and colleagues, 2016', 'a recurrent network as the rule, on trainings of 100 steps in windows of 20', 'better than SGD, RMSprop, Adam and NAG on small problems like the training ones, also for 200 steps; failed when the units were changed to ReLU', 'only the step of each rival was tuned'],
  ['Lv and colleagues, 2017', 'the same kind of rule, 100 steps', 'the loss stops falling after about 400 steps and then rises', 'a rerun by another group, small image network'],
  ['Metz and colleagues, 2022: VeLO', 'a very wide mix of problems, about four thousand TPU-months; up to 20,000 steps, later fine-tuned with up to 200,000', 'better than Adam with a tuned step on all 83 problems of the authors’ test set, over 4 times faster on about half', 'rivals with 15 step sizes; also ahead of 1,000 settings of NAdamW on more than 85%. Must be told the number of steps. The authors report weak results beyond 200,000 steps, above 500 million weights and in reinforcement learning'],
  ['Rezk and colleagues, 2023', 'tests VeLO', 'no consistent winner; slower than Adam on the training loss, but the best time score on the validation loss; results depend on the number of steps it is told', 'independent; four problems of the MLCommons benchmark; rivals with default settings and a schedule'],
  ['Janson and colleagues, 2025: PyLO', 'tests VeLO', 'image model, 150,000 steps: 78.4% against 77.2% for Adam with a cosine; language model with 355 million weights: loss 2.89 against 2.91', 'none of the authors made VeLO; Adam is called tuned, the number of tries is not stated']]} />
<Prose>The two outside tests do not contradict each other, but they do not say the same either. Problems, lengths and the care spent on the rivals differ. Neither repeats the large lead of the authors’ own test.</Prose>
<Prose>One lesson from our section 8 also stands in the literature. Harrison and colleagues (2022) found that free network rules ran away when they were used for longer than they had been trained. With an ordinary descent step built in, and some other brakes, they stayed stable for almost a hundred times as many steps. Our rule is built around Adam’s move as well, and none of its longer trainings ran away. We did not test whether that is the reason.</Prose>

<H2>{"10. When to learn a rule"}</H2>
<Prose>Back to the workshop. Can the update rule be learned from past trainings? <strong>Yes.</strong> On its own job, the free rule left Adam with a learned schedule 20% behind. But 15 numbers did better than 137, and four dials on plain Adam did as well as the 15, once somebody had put into words what those had found. For its pianos, the workshop should turn dials: 24 settings already match the free rule.</Prose>
<Prose>Will a learned rule still work for longer trainings, or on another network? <strong>Often better than other rules that are carried along, but not reliably.</strong> At ten times the length, with a second hidden layer and with ReLU, the free rule did better than anything else that was carried along. On louder pianos it was among the worst. And plain Adam with four dials, tuned on the spot, was level with ReLU and ahead on the other six jobs.</Prose>
<Table caption="What to do, and what we saw" headings={['Your situation', 'Do', 'What we saw', 'What stays open']} rows={[
  ['many similar trainings, one length', 'tune plain Adam: step, both memories, ratio of first to last layer', 'level with 15 learned numbers, ahead of the network rule; 24 settings are level with the network rule', 'other families, other networks'],
  ['you want to know what your family needs', 'learn a few readable numbers, say what they found, make it a dial', 'the 15 numbers gave the ratio dial; it helped the finished network rule too; with ReLU and on louder pianos a high ratio did not help', 'our network rule’s push stayed unexplained'],
  ['a new length or network, no time to tune', 'a free rule can be worth it, with a plain rule beside it', 'network rule ahead of all carried rules on 3 of 7 jobs, among the worst on one', 'large models: see the outside tests'],
  ['a new length or network, some 700 trainings to spare', 'tune plain Adam there: step, memory and ratio, 24 settings on 30 tasks', 'ahead of the network rule on 4 of 7 jobs, not settled on 2, behind with ReLU; 8 settings without the ratio were behind on 5', 'one network family'],
  ['a new length or network, some 10,000 trainings to spare', 'tune all four dials there', 'ahead of the network rule on 6 of 7 jobs, level with ReLU', 'the same'],
  ['you learn a rule', 'on trainings as long as those you will use it for', 'learned on 25 turns, used for 400: 4.3 and 2.5 times the error', 'one learning run each at 25 turns']]} />
<Prose>And before you believe a learned optimiser, ask four things. Were the rivals given as many tries, all their dials and a good start? Was it tested for longer than it was trained? Is there a simple rule that contains its main idea? And who paid for the learning?</Prose>
<Prose>Four neighbours learn something else from past tasks. <a href={steps}>ANIL (Almost No Inner Loop) & Meta-SGD</a> learns step sizes for a few adapting steps from a learned start. <a href={implicit}>Implicit MAML & iMAML</a> avoids the unroll when only the end point matters. <a href={warped}>Warped Gradient Descent & Task-Specific Parameterization</a> learns the geometry in which a task is learned. And <a href={logbook}>AutoML as Meta-Learning</a> uses a record of past tuning to choose settings, without a new rule.</Prose>

<H2>{"Run it yourself"}</H2>
<Prose>The first program holds the pianos, the networks, all rules and the outer loop; the second tries the dials, and <code>second_memory.py</code> adds the last one. One learned rule takes 20 to 60 seconds on one processor thread. All learned rules and all errors lie beside the programs, so <code>summarise.py</code> prints the tables at once. The <a href={files + 'README.md'}>README</a> lists everything, and <a href={files + 'data-provenance.md'}>this page</a> says where each number comes from.</Prose>
<Program file="rules.py" />
<Program file="tuning.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 5 need paper, task 6 a computer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two turns — warm-up"}</H3>
<Prose>A string of sharpness 0.5 is out of tune by 3. The rule of section 3 has <M>{"p = 0.4"}</M> and <M>{"q = 0.2"}</M>. Give both slopes, both errors and the end score.</Prose>
<details><summary>Hint</summary><Prose>The slope is sharpness times error. In the first turn there is no slope before.</Prose></details>
<details><summary>Solution</summary><Prose>First slope 1.5, error 3 − 0.6 = 2.4. Second slope 1.2, error 2.4 − 0.48 − 0.3 = 1.62. Score 0.5 · 1.62² / 2 ≈ 0.656.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The greedy step"}</H3>
<Prose>Two strings have sharpness 2 and 0.1, average squared errors 1 and 10, and noise variances 0.4 and 0. Which step is best for the very next score? Which string decides it?</Prose>
<details><summary>Hint</summary><Prose>Write the four products <M>{"h^2 A"}</M> and <M>{"h^3 A + h n"}</M>, two for each string.</Prose></details>
<details><summary>Solution</summary><Prose>Above the line 4 + 0.1 = 4.1, below it 8 + 0.8 + 0.01 = 8.81. The step is about 0.465. The sharp string decides almost alone, although the sluggish one is further out of tune. For the sluggish string alone the best step would be 10.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Which rule needs a long look?"}</H3>
<Prose>Two workshops learn a step by its score after five turns. In the first, all strings are equally sharp but some are much noisier. In the second, all are equally noisy but some are much sharper. Both let the step change every turn. Which one is misled?</Prose>
<details><summary>Hint</summary><Prose>For which of them does one single sum tell you everything about the future?</Prose></details>
<details><summary>Solution</summary><Prose>The second. With equal sharpness, every string’s error shrinks by the same factor, and only the sum of errors and the sum of the noise enter. A smaller sum now is never worse later. With unequal sharpness, the sluggish strings’ errors are nearly silent in the early score and decide the late one.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Is it paid back?"}</H3>
<Prose>Learning a rule costs 12,000 trainings. With it, a team needs one training per model. Today it tries 14 settings for each model. After how many models is the rule paid back? A colleague says: “We could also tune once, with 500 trainings, and use that for all.” What does this do to your answer?</Prose>
<details><summary>Hint</summary><Prose>What is saved per model in each case?</Prose></details>
<details><summary>Solution</summary><Prose>It saves 13 trainings per model, and 12,000 / 13 ≈ 923.1: from the 924th model on. Against the colleague’s plan it saves nothing per model, since both need one training. It could pay only by ending with better models, and that would have to be shown against the tuned setting on new models.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A claim to check"}</H3>
<Prose>“Our learned optimiser beats Adam by 30%.” In the small print: Adam ran with the library’s settings, all runs had the length on which the optimiser was trained, and the authors say the gain comes from “adapting to every weight”. Name three tests that you would ask for.</Prose>
<details><summary>Hint</summary><Prose>One for the rival, one for the length, one for the reason.</Prose></details>
<details><summary>Solution</summary><Prose>First, Adam with a tuned step, memory and schedule, and the number of tries stated. Second, much longer and shorter trainings, with a plain rule tuned at each length. Third, a rule that contains a simpler reason, such as one factor per block; only what it leaves over may be credited to single weights. You could also ask for several learning runs, and for the cost of learning.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Learn a rule with two numbers"}</H3>
<Prose>Take two strings of sharpness 1 and 0.3, out of tune by 1 and 2, no noise. Write a function that unrolls ten turns with the rule of section 3 and returns the score and its slopes in <M>{"p"}</M> and <M>{"q"}</M>. Check the slopes by small changes. Then learn <M>{"p"}</M> alone, and both numbers together. Use every learned rule for 40 turns as well.</Prose>
<details><summary>Hint</summary><Prose>Carry the slopes of each error in <M>{"p"}</M> and <M>{"q"}</M> along with the error itself, as in section 3. The score soon becomes tiny; let the outer loop work on its logarithm and limit its steps.</Prose></details>
<details><summary>Solution</summary><Program file="practice_rule.py" /><Output file="practice_rule.stdout.txt">{`slopes [-1.25516 -1.2259 ] small changes [-1.25516 -1.2259 ]
p alone: p 1.52, q 0.00, score 4.1e-06; on 40 turns 5.0e-22
p and q: p 0.80, q 0.49, score 1.7e-07; on 40 turns 1.8e-13
p first, then q too: p 1.69, q 0.17, score 1.3e-09; on 40 turns 1.8e-31`}</Output><Prose>Two things of this lesson appear again. From the first start, two numbers beat one at ten turns, and lose to it at forty. And a better start for the outer loop finds a much better rule with the same two numbers.</Prose></details>
</div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A longer job — open"}</H3>
<Prose>You own a rule that was learned on trainings of 100 turns. Next month you need trainings of 5,000 turns, and you can afford 300 trial trainings of any length. What do you do with them?</Prose>
<details><summary>Hint</summary><Prose>What would make you give the learned rule up, and how early could you see it?</Prose></details>
<details><summary>Solution</summary><Prose>There are several good plans. One: spend about 240 on plain Adam with a cosine, a short list of steps and ratios, at the <em>full</em> length, because short trials favour quick settings. Give the learned rule 30 full trainings, told the true length, on the same tasks as the best plain setting. Compare pair by pair. Keep the last 30 trainings for new tasks and the winner’s check. If full trainings are too dear for a list, try a middle length first, but do not decide there. Give the learned rule up if the plain rule is level: it is easier to repair when something goes wrong.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Andrychowicz and colleagues (2016), <a href="https://arxiv.org/abs/1606.04474">Learning to learn by gradient descent by gradient descent</a>. Short, and the unrolled training is drawn on page 4.</li>
<li>Wu and colleagues (2018), <a href="https://arxiv.org/abs/1803.02021">Understanding Short-Horizon Bias in Stochastic Meta-Optimization</a>. Section 2 has the noisy strings of our section 4, with a thousand of them.</li>
<li>Maheswaranathan and colleagues (2021), <a href="https://arxiv.org/abs/2011.02159">Reverse engineering learned optimizers reveals known and novel mechanisms</a>: what free rules found on small problems, such as momentum, clipping and schedules.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 24 to 26 December 2026.</Prose>
<ul><li>Andrychowicz, Denil, Gómez Colmenarejo, Hoffman, Pfau, Schaul, Shillingford and de Freitas (2016), <a href="https://arxiv.org/abs/1606.04474">Learning to learn by gradient descent by gradient descent</a>, sections 2 and 3.</li>
<li>Lv, Jiang and Li (2017), <a href="https://arxiv.org/abs/1703.03633">Learning Gradient Descent: Better Generalization and Longer Horizons</a>, section 5.1 and figure 2.</li>
<li>Wu, Ren, Liao and Grosse (2018), <a href="https://arxiv.org/abs/1803.02021">Understanding Short-Horizon Bias in Stochastic Meta-Optimization</a>, theorems 1 to 3, sections 2.3 and 3.2.</li>
<li>Metz, Maheswaranathan, Nixon, Freeman and Sohl-Dickstein (2019), <a href="https://arxiv.org/abs/1810.10180">Understanding and correcting pathologies in the training of learned optimizers</a>, sections 2 and 3. The curve with two valleys is theirs; they add momentum, we take plain steps.</li>
<li>Vicol, Metz and Sohl-Dickstein (2021), <a href="https://arxiv.org/abs/2112.13835">Unbiased Gradient Estimation in Unrolled Computation Graphs with Persistent Evolution Strategies</a>, algorithm 2 and statement 4.1.</li>
<li>Harrison, Metz and Sohl-Dickstein (2022), <a href="https://arxiv.org/abs/2209.11208">A Closer Look at Learned Optimization: Stability, Robustness, and Inductive Biases</a>, section 5.3.</li>
<li>Metz and colleagues (2022), <a href="https://arxiv.org/abs/2211.09760">VeLO: Training Versatile Learned Optimizers by Scaling Up</a>, sections 4.1 and 4.4.</li>
<li>Rezk, Antoniou, Gouk and Hospedales (2023), <a href="https://arxiv.org/abs/2310.18191">Is Scaling Learned Optimizers Worth It? Evaluating The Value of VeLO’s 4000 TPU Months</a>, tables 1 to 3.</li>
<li>Janson, Therien, Anthony, Huang, Moudgil and Belilovsky (2025), <a href="https://arxiv.org/abs/2506.10315v2">PyLO: Towards Accessible Learned Optimizers in PyTorch</a>, version 2, section 8 and table 4. For the image model its text says 78.45% and its table 78.39%.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write an update rule as a function with numbers of its own, unroll two turns by hand, and find the slope of the end score in those numbers. You can explain what judging early teaches and when it does no harm, why long unrolls can blow up or jump, and how mirrored pairs avoid both. And you can test a learned rule: at other lengths, on other networks, with its bill, and beside rivals that contain its main idea.</Prose>
<Prose>In one line: a rule can be learned, but on its own job 15 numbers and four tuned dials did better than our free rule, and 24 tries were level with it; its freedom paid when it was carried to some other jobs, and plain Adam with four dials tuned there was level or ahead every time.</Prose>
<Prose>Lessons that continue from here: <a href={strategies}>Evolution Strategies (ES, CMA-ES, OpenAI-ES)</a> for learning by trying in general, <a href={overfitting}>Meta-Overfitting & When Meta-Learning Helps</a> for a past that is too small, and <a href={logbook}>AutoML as Meta-Learning</a> for choosing settings from past tuning.</Prose>
</section>
</div> };
