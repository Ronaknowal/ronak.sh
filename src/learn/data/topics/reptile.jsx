import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CurvesFigure, EqualCallsFigure, EveningFigure, LegsFigure, OneChangeFigure, RestFigure, WalkFigure } from '../../components/lesson-labs/reptile-reading-flow/ReptFigures.jsx';
import { RidesLab, SeatLab } from '../../components/lesson-labs/reptile-reading-flow/ReptLabs.jsx';
import { Table } from '../../components/lesson-labs/reptile-reading-flow/ReptShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/reptile/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="rept-branch" aria-label={`Deeper branch: ${title}`}><p className="rept-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="rept-branch-end">End of the deeper branch.</p></section>;
const Note = ({ children }) => <p className="rept-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const maml = topic('maml-model-agnostic-meta-learning'), formulation = topic('meta-learning-problem-formulation'), optimisers = topic('gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars'), jacobians = topic('matrix-calculus-jacobians'), merging = topic('model-merging-ties-dare-model-soups-slerp');
const anil = topic('anil-almost-no-inner-loop-meta-sgd'), implicit = topic('implicit-maml-imaml'), libraries = topic('meta-learning-libraries'), against = topic('transfer-learning-vs-meta-learning'), split = topic('meta-train-meta-test-split'), shots = topic('few-shot-learning-n-way-k-shot-setup');

export const sections = [['1-a-short-walk-and-part-of-the-way', '1. A short walk, and part of the way'], ['2-where-does-the-seat-come-to-rest', '2. Where does the seat come to rest?'], ['3-the-same-walk-for-a-network', '3. The same walk for a network'], ['4-what-each-step-of-the-walk-is', '4. What each step of the walk is'], ['5-what-the-later-steps-reward', '5. What the later steps reward'], ['6-a-fair-test-of-the-second-step', '6. A fair test of the second step'], ['7-how-far-does-the-short-formula-reach', '7. How far does the short formula reach?'], ['8-when-to-walk', '8. When to walk'], ['9-practice', '9. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Reptile', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="rept-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A start for gradient steps, the slope after a step and the first-order version, as in MAML (Model-Agnostic Meta-Learning); past and new tasks, as in Meta-Learning Problem Formulation; a gradient step and the Adam rule, as in Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS).">Find a start for new tasks by the simplest rule there is: train a little on a past task, then move the start part of the way to where that training ended. You will work out by hand what this rule is really doing, and test it against its closest relatives at equal cost. The test uses a family of simple curves, and there two rivals without any gradient steps matter too: a mixture of two learned curves beats every network in the lesson, and with 10 points per curve so does a plain smooth curve. The test shows what the rule changes, not that you need it for such curves.</LessonIntro>

<Prose opening="route">For a first pass, leave out sections 5 and 7, which are marked “Deeper branch”. Practice 3 needs section 5; the others fit this route.</Prose>

<Prose>Ana and Bo share one bicycle and ride on alternate days. Before leaving, the rider has time for two quick tries: ride a few metres, feel that the seat is wrong, move it. That is never quite enough. In the evening a caretaker locks the bicycle away, sees where the seat was left, and may move it for the next day. Nobody tells the caretaker which height a rider wants, or whether the last ride was comfortable. Can the caretaker still find a good height for the night?</Prose>

<H2>{"1. A short walk, and part of the way"}</H2>
<Prose>Here is a rule that needs no questions: <em>move the seat part of the way to where it was left.</em> Let us watch it for two days, with half of the way each evening.</Prose>
<EveningFigure />
<Prose>The numbers behind it are made up. A rider’s discomfort is <M>{"\\tfrac12\\,a\\,(\\text{height}-c)^2"}</M>, where <M>{"c"}</M> is the best height and <M>{"a"}</M> the sensitivity. Ana is best at 64 cm and very sensitive, <M>{"a=1"}</M>. Bo is best at 76 cm and hardly notices small errors, <M>{"a=0.2"}</M>. A try moves the seat by <M>{"\\alpha=0.5"}</M> times the slope of the discomfort: one step of gradient descent.</Prose>
<Prose>So each try of Ana covers half of the remaining distance: from 70 to 67, then to 65.5. In the evening the seat goes half of the way back up, to 67.75. Bo covers only a tenth with each try: 68.58, then 69.32. The evening seat is 68.53.</Prose>
<Prose>In symbols: the seat for the night is the start <M>{"\\theta"}</M>. A rider is a task <M>{"i"}</M>. The rider’s tries are a <strong>walk</strong> of <M>{"J"}</M> gradient steps with step size <M>{"\\alpha"}</M>, and it ends at <M>{"\\phi_i"}</M>. The caretaker goes the share <M>{"\\varepsilon"}</M> of the way, a number between 0 and 1:</Prose>
<Equation>{"\\begin{aligned}\\text{walk:}\\quad&\\theta\\to\\cdots\\to\\phi_i\\quad(J\\text{ steps})\\\\\\text{outer step:}\\quad&\\theta\\leftarrow\\theta+\\varepsilon\\,(\\phi_i-\\theta)\\end{aligned}"}</Equation>
<Prose>This is <strong>Reptile</strong> (Nichol, Achiam and Schulman, 2018). With several tasks in one outer step, take the mean of their end points. Notice what the rule never uses: no score after the walk, no slope passed back through the walk, not even the question whether the walk went well.</Prose>
<Prose>If both riders walked each evening from the same start, the seat would go from 70 to 69.16, 68.52, 68.03 and so on. Where does it stop?</Prose>

<H2>{"2. Where does the seat come to rest?"}</H2>
<Prose>It stops where the two walks cancel: Ana’s walk down is as long as Bo’s walk up. A walk of <M>{"J"}</M> tries leaves the share <M>{"(1-\\alpha a_i)^J"}</M> of the distance, so it covers the share</Prose>
<Equation>{"s_i=1-(1-\\alpha a_i)^J"}</Equation>
<Prose>and the resting place is the average of the best heights with weights <M>{"s_i"}</M>. With two tries Ana covers 0.75 and Bo 0.19 of the way: (0.75 · 64 + 0.19 · 76)/0.94 = 66.43.</Prose>
<RestFigure />
<Prose>With <strong>one</strong> try the weights are 0.5 and 0.1, in proportion to the sensitivities. That is the balance of joint training, which simply lowers the mean discomfort before any try: 66. With <strong>very many</strong> tries both walks arrive, both riders count the same, and the seat rests in the plain middle, 70. Every number of tries lies in between.</Prose>
<Prose>Is that a good place? Judge it by the discomfort that is left after the tries.</Prose>
<Table caption="Mean discomfort left after the tries, with the seat at each rule’s resting place" headings={['Tries', 'joint training', 'Reptile', 'plain middle', 'first-order MAML', 'MAML']} rows={[['1', '4.30', '4.30', '3.71', '3.78', '3.54'], ['2', '3.34', '3.10', '1.74', '2.09', '1.52'], ['5', '1.74', '1.24', '0.64', '0.13', '0.03'], ['20', '0.07', '0.03', '0.03', '0.00', '0.00']]} />
<Prose>Better than joint training from two tries on, but not good. The plain middle does better. So does MAML, which looks at the discomfort <em>after</em> the tries and moves the seat towards Bo, the slow one (<a href={maml}>MAML (Model-Agnostic Meta-Learning)</a> works this out, with its first-order version, for a similar case).</Prose>
<Prose>This little world is hard on Reptile, and it shows why. Ana’s correction is nearly finished after a few tries, Bo’s has hardly begun, and what counts is the discomfort that is left. A rule that never sees that discomfort can give the slow rider an equal voice at most. When would the rule do as well as the others? Raise Bo’s sensitivity to 1 and see.</Prose>
<SeatLab />
<Prose>When both riders are equally sensitive, all rules agree on 70, whatever the number of tries. The rules differ only as far as the tasks bend differently. (With a step so large that <M>{"\\alpha a_i"}</M> passes 1, a walk jumps over its goal; the lab stays below that.)</Prose>
<Prose>One more detail. With one rider an evening, as in our story, the seat never quite rests. With half of the way each time it ends up swinging between 65.64 and 66.62. A smaller share <M>{"\\varepsilon"}</M> narrows the swing: with a tenth of the way it stays between 66.28 and 66.46.</Prose>
<Program file="seat.py" />
<Output file="seat.py: output">{`one rider an evening, two tries, start 70, half of the way
  Ana  finds 70.00, leaves 65.50; the evening seat is 67.75
  Bo   finds 67.75, leaves 69.32; the evening seat is 68.53
  share 0.5: after many evenings it swings between 65.64 and 66.62
  share 0.1: after many evenings it swings between 66.28 and 66.46
both riders each evening: 69.16 68.52 68.03 ... 66.43

rests at      Reptile        joint  first-order         MAML       middle
 1 tries        66.00        66.00        67.18        68.72        70.00
 2 tries        66.43        66.00        68.72        72.13        70.00
 5 tries        67.57        66.00        73.49        75.83        70.00
20 tries        69.61        66.00        76.00        76.00        70.00
discomfort after the tries
 1 tries        4.300        4.300        3.784        3.539        3.708
 2 tries        3.099        3.343        2.087        1.524        1.743
 5 tries        1.243        1.744        0.132        0.035        0.636
20 tries        0.030        0.074        0.000        0.000        0.027`}</Output>
<Prose>A seat has one number. A network has thousands, and a long list of numbers can have good places that no average of heights would suggest. Does the walk work there too?</Prose>

<H2>{"3. The same walk for a network"}</H2>
<Prose>Nothing in the rule has to change. Copy the weights, train on one past task for a few steps, look at the difference, move part of the way. (What past tasks and new tasks are, and why they must be kept apart: <a href={formulation}>Meta-Learning Problem Formulation</a>.)</Prose>
<WalkFigure />
<Note>Two weights and three tasks. Each task is content anywhere on its own dotted line. The start goes half of the way to the mean end point.</Note>
<Program file="reptile.py" />
<Output file="reptile.py: output">{`largest difference to joint training after 100 updates
walks of one step below 1e-12: True
walks of two steps: 0.0639`}</Output>
<Prose>The function works for any PyTorch model, and it is ordinary training code: a copy, <code>torch.optim.SGD</code>, and one interpolation. Its two checks come back in section 4.</Prose>
<Prose>Compare what each method has to do for one task. Let one <strong>gradient call</strong> be one pass forward and back through one batch.</Prose>
<Table caption="The work for one task" headings={['Method', 'Gradient calls', 'Computations kept in memory', 'Needs a query set?']} rows={[['joint training, two batches', '2', 'one step', 'no'], ['Reptile, J steps', 'J', 'one step, and a copy of θ', 'no'], ['first-order MAML, J inner steps', 'J + 1', 'one step, and a copy of θ', 'yes'], ['MAML, J inner steps', '2J + 1', 'all J + 1', 'yes']]} />
<Prose>For MAML we count the way back through each inner step as one more call. That is generous: counted in multiplications, MAML with one inner step costs 3.98 calls and not 3, and with five steps 15.9 and not 11. We keep the smaller count, so in the comparison below MAML gets more computing for the same price.</Prose>
<Prose>In practice the end of the walk is often handed to an optimiser such as Adam (<a href={optimisers}>Gradient Descent Variants</a>). It expects a slope, so give it <M>{"(\\theta-\\phi_i)/(\\alpha J)"}</M>, averaged over the tasks. Mind the sign: an optimiser walks <em>against</em> what it is given. The paper divides by <M>{"\\alpha"}</M>; we also divide by <M>{"J"}</M>, so that the same outer step sizes suit short and long walks.</Prose>
<Prose>This looks suspiciously like ordinary training on all tasks together. Is it?</Prose>

<H2>{"4. What each step of the walk is"}</H2>
<Prose>With one step, yes. Then <M>{"\\phi_i=\\theta-\\alpha g_i"}</M>, where <M>{"g_i"}</M> is the slope of task <M>{"i"}</M> at the start, and the outer step becomes <M>{"\\theta-\\varepsilon\\alpha"}</M> times the mean of these slopes. That is a gradient step on the mean loss of all tasks: joint training, exactly, for every network. The check printed above confirms it: after 100 updates the two sets of weights are the same up to rounding.</Prose>
<Prose>So whatever is special about Reptile must come from the second step on. What is that second step?</Prose>
<LegsFigure />
<Prose>A walk is the sum of its steps, and each step follows a slope. Write <M>{"g^{(j)}"}</M> for the slope on the batch used next, taken after <M>{"j"}</M> steps. Then</Prose>
<Equation>{"\\frac{\\theta-\\phi}{\\alpha}=\\underbrace{g^{(0)}}_{\\text{joint training}}+\\underbrace{g^{(1)}+\\cdots+g^{(J-1)}}_{\\text{first-order MAML}}"}</Equation>
<Prose>The first slope is taken at the start. That is joint training. The second is taken after one step, on examples that this step has not used. But that is precisely what first-order MAML computes: adapt on one set of examples, take the slope on another, apply it to the start. The third is first-order MAML with two inner steps, and so on.</Prose>
<Prose>So <strong>Reptile is joint training and first-order MAML added together</strong>. This holds for any network and any step size, and it answers a question that may have bothered you: how can it work without a query set? Each batch after the first plays that part. It judges the steps before it.</Prose>
<Prose>There is one condition. The later batch must be fresh. If a task has only 20 examples and the batches hold 10, then from the third step on the walk returns to examples it has already used. The sum above stays true, but those slopes no longer judge the walk on unseen examples.</Prose>
<Prose>On the bicycle both riders’ tries always repeat the same loss, and yet the sum is visible in section 2: Reptile’s mark always lies between joint training and first-order MAML.</Prose>
<FlowCheck prompt="Somebody walks four steps on four batches, but takes all four slopes at the start θ and adds them up. Which method is that?"><Prose>Joint training, with a batch four times as large. Only a slope taken at moved weights can bring anything new.</Prose></FlowCheck>
<Prose>But <em>what</em> do the later slopes tell the start that the first one does not?</Prose>

<H2>{"5. What the later steps reward"}</H2>
<Branch title="two rides, and the paper’s series" next="6. A fair test of the second step">
<Prose>Take one rider and give the seat two dials, height and reach: <M>{"w_1"}</M> and <M>{"w_2"}</M>, measured from tonight’s setting (0, 0). The rider makes two test rides. Ride 1 goes uphill and feels only <M>{"w_1"}</M>; it asks for <M>{"w_1 = 4"}</M>. Ride 2 goes downhill and feels the sum; it asks for <M>{"w_1+w_2=2"}</M>. The setting (4, −2) pleases both. Each ride has the loss <M>{"\\tfrac12(\\text{felt}-\\text{wanted})^2"}</M>.</Prose>
<Prose>At the start the slopes are <M>{"g_1=(-4,\\,0)"}</M> and <M>{"g_2=(-2,\\,-2)"}</M>. Take one step of size 0.1 on ride 1 only. What does it do to ride 2? Its felt sum rises from 0 to 0.4, so its loss falls from 2 to 1.28. There is a shortcut to this number. A step of <M>{"-\\alpha g_1"}</M> changes the loss of ride 2 by about</Prose>
<Equation>{"-\\alpha\\;g_1\\cdot g_2=-0.1\\cdot 8=-0.8"}</Equation>
<Prose>The true change is −0.72. So the product <M>{"g_1\\cdot g_2"}</M> says how much learning from one batch helps the other. If it is positive, the two batches agree about the direction. If it is negative, learning from one harms the other. Turn the angle between the two rides to 75 degrees to see that.</Prose>
<RidesLab />
<Prose>Now look at the walks. The straight sum of the two slopes is (6, 2) steps long, in units of <M>{"\\alpha"}</M>. The walk with ride 1 first ends at (5.6, 1.6), the other order at (5.8, 2.0). Their mean is (5.7, 1.8). The walk falls short of the sum by (0.3, 0.2). Where does that come from?</Prose>
<Prose>The second slope is taken at moved weights. For small steps it changes by the Hessian of its loss times the move (<a href={jacobians}>Matrix Calculus & Jacobians</a>): <M>{"g_2-\\alpha H_2g_1"}</M>. In the other order it is <M>{"g_1-\\alpha H_1g_2"}</M>. Average the two walks:</Prose>
<Equation>{"\\begin{aligned}\\text{mean walk}/(-\\alpha)&\\approx g_1+g_2-\\tfrac{\\alpha}{2}(H_2g_1+H_1g_2)\\\\&=\\nabla\\big[L_1+L_2-\\tfrac{\\alpha}{2}\\,g_1\\cdot g_2\\big]\\end{aligned}"}</Equation>
<Prose>The last line uses that the slope of a product <M>{"g_1\\cdot g_2"}</M> is <M>{"H_1g_2+H_2g_1"}</M>. (In this section 1 and 2 number the batches of <em>one</em> task, with their losses <M>{"L"}</M>, slopes <M>{"g"}</M> and Hessians <M>{"H"}</M> at the start.) For the rides that correction is 0.05 · (6, 4) = (0.3, 0.2), just what was missing.</Prose>
<Prose>Read the bracket. The start walks downhill in both losses, <em>and</em> towards places where the product of the slopes is large: places where learning from one batch of a task also helps on another batch of the same task. That is the paper’s explanation of Reptile.</Prose>
<Prose>MAML and its first-order version contain the same two ingredients. Take each with two batches and ask how strongly the second ingredient counts beside a single slope:</Prose>
<Table caption="Share of the agreement term (the average of H₂g₁ over both orders) for each slope, with two batches and small steps" headings={['Method', 'What it computes', 'Share']} rows={[['joint training', 'both slopes at the start', '0'], ['Reptile, 2 steps', 'first slope and second slope', 'α/2'], ['first-order MAML', 'second slope only', 'α'], ['MAML', 'second slope, passed back through the step', '2α']]} />
<Prose>First-order MAML drops the first slope and keeps only the one that has something to say about learning. Reptile dilutes it with a slope of joint training.</Prose>
<Prose>Two warnings belong to this formula. A product of two slopes is large when they point the same way, but also when they are simply <em>long</em>. In our example the agreement term moves the walk by (−0.3, −0.2). That is <em>away</em> from the good setting (4, −2), because the slopes are longer on that side. And the formula is only the beginning of a series in <M>{"\\alpha J"}</M>. On the bicycle, with five tries, it would give Ana the weight 0 instead of 0.97, and with ten tries −6.25. How well does it fit a real network? First see whether the walk works there at all.</Prose>
<Output file="series.py: output">{`two rides, step size 0.1
  slopes (-4.00, 0.00) (-2.00, -2.00)  product 8.0
  ride 2 after a step on ride 1: 2.00 -> 1.28, change -0.72, predicted -0.80
  walks (5.60, 1.60) (5.80, 2.00)  mean (5.70, 1.80)  formula (5.70, 1.80)
three lines: rests at 1 steps (3.33, -0.67), 2 steps (3.36, -0.64), 5 steps (3.42, -0.58), 200 steps (3.50, -0.50)`}</Output>
<Note>The last line belongs to the drawing of section 3. It says where the start for those three tasks comes to rest with walks of 1, 2, 5 and 200 steps: with one step at the place of joint training, (3.33, −0.67), and with more steps nearer to (3.50, −0.50), where all three count the same.</Note>
</Branch>

<H2>{"6. A fair test of the second step"}</H2>
<Prose>We use the family of curves from <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>. A task is a curve <M>{"y=A\\sin(x-b)"}</M> with its own height and shift. From 5 or 10 points of a new curve the learner must draw all of it. The network is small, 1,761 weights, and nobody tells it about sines. The score is the squared error, averaged over 101 places.</Prose>
<Prose>Section 4 makes a clear prediction. Take two batches of 10 points from each past task. Joint training takes both slopes at the start. Reptile with two steps takes the second one after a step on the first batch. Both meet the same tasks and the same batches, begin with the same weights and use Adam for the outer step. What section 4 calls decisive is the <em>place</em> where the second slope is taken.</Prose>
<Prose>But perhaps any small shift of that place would help? So there is a third way of training: take the second slope after a step on a batch of <em>another</em> task.</Prose>
<Prose>One thing is not equal: the size of the outer step. Each way of training got the size that suited it best, found by the same search on validation tasks: 0.003 for joint training and for the step on another task, 0.01 for Reptile. We come back to this below the table.</Prose>
<OneChangeFigure />
<Note>Ten training runs each, 600 new tasks, ten gradient steps on each new task. The scale is logarithmic: each labelled mark is ten times the one before. The learned curves were found from 1,000 past tasks with 20 points each.</Note>
<Table caption="Mean squared error on 600 new curves, mean of ten training runs" headings={['Second slope taken', '5 points, 1 step', '5 points, 10 steps', '5 points, 100 steps', '10 points, 1 step', '10 points, 10 steps', '10 points, 100 steps']} rows={[['at the start (joint training)', '2.515', '2.136', '1.813', '2.273', '1.295', '0.628'], ['after a step on another task', '2.401', '1.939', '1.619', '2.091', '1.106', '0.533'], ['after a step on the same task (Reptile)', '0.870', '0.362', '0.285', '0.526', '0.129', '0.097']]} />
<Note>For each method, number of points and number of steps, the step size on the new curves was chosen on validation tasks. An error above 25 counts as 25 for that task; for the trained starts this happened in at most 2 of the 6,000 cases behind a number (ten runs, 600 tasks).</Note>
<Prose>The step on the same task makes the difference. With 5 points and ten steps the error is 0.362 instead of 2.136. The difference between them, −1.775, has a 95% interval of −1.807 to −1.742 over training runs and −1.946 to −1.604 over tasks. A step on another task helps only a little, 1.939, and Reptile is ahead of that by 1.577 (1.541 to 1.613 over runs, 1.419 to 1.735 over tasks). With 10 points the order is the same. So moving the place is not enough. The second slope has to judge a step on <em>its own</em> task. (We had fixed beforehand what would count as a yes: both intervals on the good side of 0, for both comparisons, and less than half of joint training’s error.)</Prose>
<Prose>Two kinds of interval appear here. The one <strong>over runs</strong> says how far the difference could move with other luck in training, on the same 600 tasks. The one <strong>over tasks</strong> says how far it could move with other new tasks, for the same ten trained starts. Neither covers other settings, another network or another family of curves.</Prose>
<Prose>And the outer step? In the search on validation tasks (three runs for each setting, errors for 5 and 10 points added up) the picture is the same when all three ways use the same one. With 0.003: joint training 3.393, a step on another task 2.971, Reptile 0.486. With 0.01: 3.934, 3.900 and 0.456. So the size of the outer step does not explain the gap.</Prose>
<Prose>What does the difference look like on one new curve?</Prose>
<CurvesFigure />
<Note>The new curve whose height is in the middle of the 600, with five points, and the training run in the middle of the ten. Each start takes the step size that suited it best for ten steps on validation tasks.</Note>
<Prose>Before the first step the two drawings are almost the same: both starts draw roughly the average of all curves. What differs is how they <em>move</em>. After one step on the five points Reptile’s drawing has shifted as a whole, in the middle even too far. After ten steps it lies close to the true curve, also between 2 and 5, where it has seen no point. Joint training’s drawing is still off there. (We chose this curve afterwards. The first of the 600 is almost flat, with a height of 0.16, and shows little.)</Prose>
<Prose>This can be measured without drawing. Take a fresh task and make one step of 0.01 on ten of its points. What happens to the error on ten <em>other</em> points of the same curve? From joint training’s start it falls from 3.20 to 2.69. From Reptile’s start it falls from 3.23 to 0.51 (means of ten runs, 300 fresh tasks). That is what the later slope trained for: learning from one batch has to help on the other.</Prose>
<H3>{"Against its relatives, at equal cost"}</H3>
<Prose>Now the price. Each method may spend 600,000 gradient calls in training. A method with cheap outer steps therefore gets more of them. Every method had the same search on validation tasks: three outer step sizes, one more where the best was the largest of them, and two inner step sizes. The smaller inner step, 0.01, won everywhere, so the best one may be smaller still; we return to this. Reptile with ten steps got no search of its own and uses the setting found for five.</Prose>
<EqualCallsFigure />
<Table caption="Mean squared error on 600 new curves, at 600,000 gradient calls for each training run" headings={['Method', 'Past tasks seen', '5 points, 1 step', '5 points, 10 steps', '5 points, 100 steps', '10 points, 1 step', '10 points, 10 steps', '10 points, 100 steps']} rows={[['Reptile, 2 steps', '300,000', '0.870', '0.362', '0.285', '0.526', '0.129', '0.097'], ['Reptile, 5 steps', '120,000', '0.880', '0.309', '0.253', '0.510', '0.087', '0.062'], ['Reptile, 10 steps', '60,000', '0.980', '0.344', '0.274', '0.573', '0.087', '0.057'], ['first-order MAML', '300,000', '0.939', '0.406', '0.360', '0.553', '0.137', '0.111'], ['MAML', '200,000', '0.765', '0.352', '0.303', '0.438', '0.124', '0.093'], ['joint training', '300,000', '2.515', '2.136', '1.813', '2.273', '1.295', '0.628'], ['untrained weights', 'none', '4.111', '4.118', '4.832', '4.062', '3.984', '2.708'], ['learned curves, no steps', '1,000', '0.025', '0.025', '0.025', '0.020', '0.020', '0.020'], ['centred smooth curve, no steps', 'none; told the average', '0.692', '0.692', '0.692', '0.033', '0.033', '0.033'], ['average curve, no steps', 'none; told the average', '2.980', '2.980', '2.980', '2.980', '2.980', '2.980']]} />
<Note>The rows without steps show the same number at every step. The 600 new curves are those of the MAML lesson; its numbers differ a little, because its training had another budget.</Note>
<Prose>After ten steps on the new curve, Reptile with five steps comes out ahead of its two relatives. With 5 points its error is 0.043 lower than MAML’s (95% interval over runs 0.020 to 0.066) and 0.097 lower than that of the first-order version (0.037 to 0.157). These were the two comparisons we had fixed beforehand. After a <em>single</em> step the order turns round: MAML leads Reptile by 0.115 (0.084 to 0.146). A likely reason is that MAML was trained here for exactly one step, and Reptile walked five. Reptile with two steps and the first-order version pay the same, had the same settings, and differ only in whether the first slope is kept. Between them nothing is settled: −0.044, with an interval of −0.108 to 0.020. The same holds for Reptile with two steps against MAML: 0.010, −0.012 to 0.031. (We looked at these two afterwards.)</Prose>
<Prose>These errors are not the best the methods can reach. Afterwards we trained three runs of each with an inner step of 0.005 and scored them on the validation tasks. After ten steps with 5 points the error fell from 0.315 to 0.249 for Reptile with five steps and from 0.325 to 0.288 for MAML; with 10 points from 0.092 to 0.076 and from 0.120 to 0.117. The order stayed as it was, also after a single step: 0.646 for MAML against 0.770 for Reptile (5 points). The learned curves are still far ahead.</Prose>
<Prose>This is no general ranking. MAML with five inner steps would cost 11 calls for each task, and we did not try it. It is one small network and one family of curves. And walking further does not help for ever: ten steps are no better than five with 5 points, and about the same with 10 points, although they saw only half as many tasks.</Prose>
<Prose>Now look at the rows without steps. The <strong>learned curves</strong> take only 1,000 past tasks with 20 points each, find the two curves whose mixtures fit all tasks best, and give a new task just two weights. They reach 0.025 with 5 points and 0.020 with 10: far better than every network here. Reptile with five steps is behind them by 0.283 and 0.067. The <strong>centred smooth curve</strong> goes through the points and falls back to the average curve in the gaps; we told it that average. With 5 points Reptile beats it, 0.309 against 0.692. With 10 points it beats Reptile, 0.033 against 0.087. So the sine family shows what the walk changes. It is no reason to use Reptile for such curves. The learned curves profit from a special fact: here every task really is a mixture of the same two curves. The networks had to manage without such a form, and needed 60,000 to 300,000 tasks.</Prose>

<H2>{"7. How far does the short formula reach?"}</H2>
<Branch title="the series at the step size we used" next="8. When to walk">
<Prose>Section 5 says what later slopes reward when steps are <em>small</em>. Does it describe our training? The formula predicts the mean walk from quantities at the start. We compared its prediction with the real walk, in a network with smooth <M>{"\\tanh"}</M> units, because the formula needs slopes that change smoothly. These networks were trained for this section alone, with 100,000 gradient calls, an outer step of 0.003 and an inner step of 0.01.</Prose>
<Table caption="How far the prediction misses the real mean walk: median of ten networks" headings={['Start trained with', 'Steps of the walk', 'Step size', 'Joint slope only', 'With the agreement term', 'Term helps in']} rows={[
  ['joint training', '2', '0.01', '0.442', '0.255', '10 of 10'],
  ['joint training', '3', '0.01', '0.727', '0.648', '5 of 10'],
  ['Reptile', '2', '0.01', '0.603', '0.755', '4 of 10'],
  ['joint training', '2', '0.00125', '0.046', '0.004', '10 of 10'],
  ['joint training', '3', '0.00125', '0.083', '0.010', '10 of 10'],
  ['Reptile', '2', '0.00125', '0.078', '0.012', '10 of 10']]} />
<Note>The error is given as a share of the length of the walk: 0.442 means that the prediction misses by 44%.</Note>
<Prose>With the small step size the formula is excellent. With 0.01, the size we trained with, it still helps for two steps from a start of joint training, but misses by a quarter. For three steps, and from Reptile’s own start, we cannot tell whether the term helps at all: 5 of 10 and 4 of 10 are what a coin would give. (The 95% intervals are 24% to 76% and 17% to 69%.)</Prose>
<Prose>That is no fault of the paper. It says that the series holds only for small <M>{"\\alpha J"}</M>, and there it is right: halve the smallest step sizes, and the error of the full formula falls to about a quarter. Our training is outside that range. The numbers of section 6 say the same: from Reptile’s start, one step of 0.01 cuts the error on another batch from 3.23 to 0.51. That is no small step. Both factors of the product grew in training. The slopes are 21.9 long instead of 9.2 at joint training’s start, and the cosine of the angle between two batches of a task is 0.83 instead of 0.62. The sum of section 4 needs no such condition, and it is the one to rely on.</Prose>
<Prose>Could one then train on the formula itself and save the walk? We tried, in the network of section 6, with the tasks and batches of the two-step walk and, for both, Adam with an outer step of 0.003 (section 6 used 0.01 for Reptile). We looked at what a start draws <em>before</em> any step on a new task. After 1,500 outer steps with the formula, all of 10 runs drew worse curves than the zero line, with an inner step of 0.01 and again with 0.002 (95% interval 72% to 100%). With the real walk it was 0 of 10. A likely reason: on a single bowl whose curvature times <M>{"\\alpha"}</M> is above 2, the formula falls without end, and training can reach such places by making the network more sensitive. The real walk punishes that at once, because its later slopes see the damage.</Prose>
</Branch>

<H2>{"8. When to walk"}</H2>
<Prose>On pictures, the paper compares the same three. miniImageNet is a set of small photographs, Omniglot one of handwritten letters. A new task shows one or five examples of each class, and new pictures have to be sorted into these classes (<a href={shots}>Few-Shot Learning & N-Way K-Shot Setup</a>). Read the table with care.</Prose>
<Table caption="Published accuracy in percent, five classes (miniImageNet) and twenty classes (Omniglot)" headings={['Method', 'miniImageNet, 1 example per class', 'miniImageNet, 5 examples per class', 'Omniglot, 1 example per class']} rows={[['MAML *', '48.70', '63.11', '95.8'], ['first-order MAML *', '48.07', '63.15', '89.4'], ['Reptile *', '49.97', '65.99', '89.43'], ['Reptile', '47.07', '62.74', '88.14']]} />
<Note>* With batch normalisation computed over all test examples together, which lets them help one another (the paper calls it transduction). Nichol, Achiam and Schulman, tables 1 and 2. The rows of MAML and first-order MAML there come from the paper of Finn, Abbeel and Levine, with one exception: the first-order score on Omniglot was made by Nichol and others with Finn’s code. We did not rerun any of this.</Note>
<Prose>Compare rows with a star only with rows with a star. On miniImageNet Reptile is then 1.27 ahead of MAML with one example, which is less than the ±1.84 stated for MAML’s own score, so that settles nothing. With five examples it is 2.88 ahead. On Omniglot it is clearly behind MAML. Its walks were also long: 5 to 10 steps in training and 50 on a new task. In reinforcement learning the authors report negative results, with joint training a strong rival.</Prose>
<Prose>Beside this, keep our own test in mind.</Prose>
<Table caption="Error after ten steps on 600 new curves; the last two rows take no steps" headings={['Method', 'Past tasks seen', '5 points', '10 points']} rows={[['Reptile, 5 steps', '120,000', '0.309', '0.087'], ['MAML', '200,000', '0.352', '0.124'], ['learned curves', '1,000', '0.025', '0.020'], ['centred smooth curve', 'none; told the average', '0.692', '0.033']]} />
<Prose>The learned curves win with 5 and with 10 points, and with 10 points the smooth curve is ahead of Reptile and MAML as well. Where a simple description of the tasks is at hand, start there.</Prose>
<Prose>So what speaks for the walk?</Prose>
<ul><li><strong>You can only see end points.</strong> The training on a task happens somewhere else, in a program you cannot open or on a device that keeps its data. The end point is enough. Averaging weights that were trained separately for a few steps is also the core of federated averaging, and Charles and Konečný treat Reptile and federated averaging as one family.</li>
<li><strong>Memory is short, or the walk is long.</strong> MAML has to keep every step until the slope has passed back. Reptile keeps one step and a copy of the start.</li>
<li><strong>The examples of a task are hard to divide.</strong> No query set has to be cut off. But give the walk fresh batches where you can.</li></ul>
<Prose>And what speaks against it?</Prose>
<ul><li>New tasks allow only one or two steps, and the slow tasks matter. The caretaker’s rule never sees what is left over after the walk. MAML does.</li>
<li>A few shapes describe all tasks. Then fit the shapes: on our curves that gave 0.025 and 0.020 from 1,000 past tasks, against 0.309 and 0.087 for Reptile from 120,000.</li>
<li>There are few past tasks, or many steps are allowed on the new one. Then try ordinary pretraining and fine-tuning first. <a href={against}>Transfer Learning vs. Meta-Learning</a> takes up that choice.</li></ul>
<Prose>The line of code travels far. Walk with one single task, and move the start part of the way every few steps: that is Lookahead, an addition to ordinary optimisers (Zhang and others, 2019). Average the end points of long trainings only once, and you are in <a href={merging}>Model Merging</a>. What makes it a method for learning <em>across</em> tasks is who does the walking.</Prose>
<Prose>Back to the caretaker. Yes: seeing only where the seat was left is enough to find a height that suits a few tries better than the best height without tries. It is a fair compromise between the riders, not the best one, because the caretaker never learns who was still uncomfortable. And on our curves the same rule made a start that learns fast, but no winner: the learned curves were better at both sizes (0.025 against 0.309, 0.020 against 0.087), and with 10 points so was the smooth curve (0.033).</Prose>

<section className="lesson-ending" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The shower tap"}</H3>
<Prose>Two people share a shower. One likes 36 degrees and has sensitivity 0.8, the other likes 40 degrees and has sensitivity 0.2. A turn of the tap is one gradient step with <M>{"\\alpha=1"}</M> on <M>{"\\tfrac12a(\\text{temperature}-c)^2"}</M>. Both shower every day, and each evening the tap is moved part of the way to the mean of the two places where it was left. Where does it come to rest if each person makes one turn, two turns, very many turns?</Prose>
<details><summary>Hint</summary><Prose>Which share of the distance does each person cover?</Prose></details>
<details><summary>Solution</summary><Prose>One turn: shares 0.8 and 0.2, so 0.8 · 36 + 0.2 · 40 = 36.8, the place of joint training.</Prose><Prose>Two turns: 1 − 0.2² = 0.96 and 1 − 0.8² = 0.36. (0.96 · 36 + 0.36 · 40)/1.32 = 37.09.</Prose><Prose>Very many turns: both cover the whole way, so 38, the plain middle.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Too eager"}</H3>
<Prose>A task has the loss <M>{"\\tfrac12a(\\theta-c)^2"}</M> with <M>{"\\alpha a=1.5"}</M>. Which share of the distance does a walk of one, two and three steps cover? How strongly does this task pull on the start in each case? What changes if <M>{"\\alpha a"}</M> is larger than 2?</Prose>
<details><summary>Hint</summary><Prose>After one step the share 1 − 1.5 is left. What does its sign mean?</Prose></details>
<details><summary>Solution</summary><Prose>What is left is (−0.5) to the power J: −0.5, 0.25, −0.125. So the walk covers 1.5, 0.75 and 1.125 of the distance. After an odd number of steps it ends on the other side of the goal, and the task pulls <em>more</em> than one that arrives exactly. After two steps it pulls less than after one. More steps do not always mean more pull.</Prose><Prose>Above 2 every step leads further away. The walk runs off, and its end point is useless for the start.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Half a walk — needs section 5"}</H3>
<Prose>Somebody walks four small steps on four batches of a task and moves the start only by the last two steps, the third and the fourth. How large is the share of the agreement term for each slope? Compare it with the whole walk of four steps and with the last step alone.</Prose>
<details><summary>Hint</summary><Prose>The slope of step 3 has two steps before it. Each earlier step adds one term of the form <M>{"\\alpha H g"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Averaged over the order of the batches, every pair (later slope, earlier step) adds <M>{"\\alpha"}</M> times the same average. The four slopes have 0, 1, 2 and 3 steps before them.</Prose><Prose>Steps 3 and 4: (2 + 3)/2 = 2.5<M>{"\\alpha"}</M>. The whole walk: (0 + 1 + 2 + 3)/4 = 1.5<M>{"\\alpha"}</M>. The last step alone, which is first-order MAML with three inner steps: 3<M>{"\\alpha"}</M>. Leaving out the early slopes makes the mixture stronger, but it also throws away half of the slopes that were paid for.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Find the faults"}</H3>
<Prose>This outer step runs without an error, but the start is no good: new tasks learn no faster from it than after ordinary training, and with every call the start jumps further. The function has two faults. Find them, repair them, and write a test for each that the faulty function fails.</Prose>
<CodeBlock language="python" filename="outer_step.py">{`import torch

def outer_step(theta, tasks, slope, alpha, optimiser):
    """theta: a tensor given to the optimiser. tasks: a list of lists of batches."""
    start, moves = theta.detach().clone(), []
    for batches in tasks:
        phi = start.clone()
        for batch in batches:
            phi = phi - alpha * slope(start, batch)
        moves.append((start - phi) / (alpha * len(batches)))
    move = sum(moves) / len(moves)
    theta.grad = move if theta.grad is None else theta.grad + move
    optimiser.step()`}</CodeBlock>
<details><summary>Hint</summary><Prose>Take one task with a single best place and follow two steps by hand. Then call the function twice.</Prose></details>
<details><summary>Solution</summary><Prose>(1) Every slope is taken at <code>start</code>, not at <code>phi</code>. The weights move, but nothing is learned on the way: this is joint training with a larger batch. (2) <code>theta.grad</code> is never emptied. Each call adds its move to those of all calls before it.</Prose><CodeBlock language="python" filename="outer_step_repaired.py">{`import torch

def outer_step(theta, tasks, slope, alpha, optimiser):
    start, moves = theta.detach().clone(), []
    for batches in tasks:
        phi = start.clone()
        for batch in batches:
            phi = phi - alpha * slope(phi, batch)
        moves.append((start - phi) / (alpha * len(batches)))
    theta.grad = sum(moves) / len(moves)
    optimiser.step()`}</CodeBlock><CodeBlock language="python" filename="test_outer_step.py">{`def pull(w, c):                    # slope of half the squared distance to c
    return w - c

def after(start, calls):
    theta = torch.tensor(start, requires_grad=True)
    optimiser = torch.optim.SGD([theta], lr=0.1)
    for _ in range(calls):
        outer_step(theta, [[4.0, 4.0]], pull, 0.5, optimiser)
    return theta.item()

def test_second_slope_is_taken_on_the_way():
    # the walk 0, 2, 3 hands over -3; two slopes at the start would give -4
    assert abs(after(0.0, 1) - 0.3) < 1e-6

def test_second_call_forgets_the_first():
    assert abs(after(0.0, 2) - after(after(0.0, 1), 1)) < 1e-6`}</CodeBlock><Prose>The first test makes a single call, so it sees only the place of the slopes. The second compares two calls in a row with a fresh optimiser at the same place, so it sees only what is left over.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Judge a report"}</H3>
<Prose>“We trained Reptile and MAML for 10,000 outer steps each, with the same tasks. Reptile took ten inner steps, MAML one. On new tasks, with ten steps each, Reptile’s error was 0.31 and MAML’s 0.38. Reptile is the better method, and it is cheaper, because it needs no second derivatives.” What is unequal here, in whose favour, and what would you ask for?</Prose>
<details><summary>Hint</summary><Prose>Count gradient calls. Then ask what each method was trained for.</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. <strong>Cost.</strong> For one task Reptile used ten gradient calls and MAML three, or about four counted in multiplications. So Reptile had at least two and a half times the computing. “Cheaper” is true for one step, not for this comparison. Ask for equal calls: 10,000 outer steps of Reptile against about 25,000 to 33,000 of MAML. <strong>Steps on the new task.</strong> MAML was trained to be good after one step and is judged after ten, which favours Reptile. Ask for results after one step too, and for the best step size of each method, chosen on validation tasks. <strong>Spread.</strong> One number each. Ask for several training runs and an interval for the difference.</Prose><Prose>Equal here: the number of past tasks. That is a fair choice too if tasks are what is scarce; then the report should say so.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Choose"}</H3>
<Prose>Decide in each case, and say which comparison you would run to check yourself. (a) The memory of your card holds the computations of eight steps. New tasks get five steps, and after them a few slow tasks are still far off. MAML or Reptile? And how many outer steps does each get for the same number of gradient calls? (b) Hospitals train a shared start for three steps each and send back only weights. To save time somebody proposes one step instead of three. What is lost? (c) There are 300 past tasks with six examples each, and a new task brings six examples and allows five steps. How long should a walk be, and what else would you try? (d) Three past projects and a new one with thousands of examples.</Prose>
<details><summary>Hint</summary><Prose>For (a) use the table of work in section 3. For (b) and (c) ask what the second step of a walk is, and which examples it needs.</Prose></details>
<details><summary>Solution</summary><Prose>(a) MAML with five inner steps keeps 5 + 1 = 6 computations, so it fits. It sees what is left on the slow tasks, which speaks for it. But it costs 2 · 5 + 1 = 11 calls for each task, and Reptile 5, so Reptile gets 2.2 times as many outer steps. Train both at equal calls and compare the error after five steps, on the slow tasks too.</Prose><Prose>(b) Everything that sets the rule apart. After one step the weights say no more than one slope at the start, and the outer step is joint training. Two steps on two different batches are the least. Compare one step and two steps, each with its own outer step size.</Prose><Prose>(c) With batches of three examples only two are fresh, so a walk of two steps, or first-order MAML with one inner step at the same price. A third step would judge the walk by examples it has seen. Neither choice is clearly better in advance. With so little data a simple shared description of the tasks, fitted to the six examples, belongs in the comparison, and so does joint training with fine-tuning.</Prose><Prose>(d) Joint training or the nearest old project, then fine-tuning. Three tasks say little about what tasks have in common, and there are enough examples to do without.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1803.02999">Nichol, Achiam and Schulman (2018), On First-Order Meta-Learning Algorithms</a>. Short and readable. Section 5.1 is our section 5 with any number of steps; section 6.2 tries sums of different slopes of one walk, as in practice 3.</li>
<li><a href="https://arxiv.org/abs/2103.05032">Charles and Konečný (2021), Convergence and Accuracy Trade-Offs in Federated Learning and Meta-Learning</a>. The bicycle with many dials: where rules of this family come to rest, and what they gain and lose.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1803.02999">Nichol, Achiam and Schulman (2018)</a>: the rule and its version for Adam (section 3), the series (5.1), the picture of solution sets (5.2), tables 1 and 2, settings (6.1), negative results (8).</li>
<li><a href="https://github.com/openai/supervised-reptile">The authors’ code</a>: the mean end point and the interpolation.</li>
<li><a href="https://arxiv.org/abs/1703.03400">Finn, Abbeel and Levine (2017)</a>: the sine tasks.</li>
<li><a href="https://arxiv.org/abs/2103.05032">Charles and Konečný (2021)</a>: resting places for quadratic losses; federated averaging, Reptile and Lookahead as one family (table 1, section 3). Read in part.</li>
<li><a href="https://arxiv.org/abs/1907.08610">Zhang, Lucas, Hinton and Ba (2019), Lookahead Optimizer</a>. Summary read only.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now carry out Reptile’s outer step by hand and in code; say where it comes to rest between joint training and an equal voice for all tasks; show that one step is joint training and that each later step is a first-order MAML slope; say when a later batch can stand in for a query set; and compare methods at equal gradient calls.</Prose>
<Prose>Where this leads: <a href={anil}>ANIL (Almost No Inner Loop) & Meta-SGD</a> asks which layers have to move at all. <a href={implicit}>Implicit MAML & iMAML</a> also lets the walk run long without storing it, but still asks how good its end is. <a href={split}>Meta-Train / Meta-Test Split</a> is about keeping new tasks really new. <a href={libraries}>Meta-Learning Libraries</a> shows tools that do the bookkeeping.</Prose>
</section>
</div> };
