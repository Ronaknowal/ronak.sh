import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { EnterFigure, GuessFigure, RingsFigure, RunsFigure, ShirtFigure, TraceFigure } from '../../components/lesson-labs/small-codes-reading-flow/ScodeFigures.jsx';
import { DialLab, OutsideLab, ShirtLab } from '../../components/lesson-labs/small-codes-reading-flow/ScodeLabs.jsx';
import { Table } from '../../components/lesson-labs/small-codes-reading-flow/ScodeShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/small-codes/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper part: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="scode-branch" aria-label={`Deeper branch: ${title}`}><p className="scode-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="scode-branch-end">End of the deeper branch.</p></section>;
const Note = ({ children }) => <p className="scode-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const maml = topic('maml-model-agnostic-meta-learning'), formulation = topic('meta-learning-problem-formulation'), pca = topic('pca-dimensionality-reduction'), tuning = topic('transfer-learning-fine-tuning-strategies'), smooth = topic('gaussian-processes-gp'), shots = topic('few-shot-learning-n-way-k-shot-setup');
const anil = topic('anil-almost-no-inner-loop-meta-sgd'), hyper = topic('meta-networks-metanet-hypernetworks-for-meta-learning'), processes = topic('conditional-neural-processes-cnp-neural-processes'), bayesian = topic('bayesian-meta-learning-bmaml-versa');

export const sections = [['1-one-complaint-about-a-sleeve', '1. One complaint about a sleeve'], ['2-who-decides-what-a-size-does', '2. Who decides what a size does?'], ['3-sizes-for-a-network-cavia', '3. Sizes for a network: CAVIA'], ['4-how-many-numbers-and-where', '4. How many numbers, and where?'], ['5-reading-the-dials', '5. Reading the dials'], ['6-a-first-guess-then-steps-leo', '6. A first guess, then steps: LEO'], ['7-a-customer-with-one-long-arm', '7. A customer with one long arm'], ['8-choosing-what-to-adapt', '8. Choosing what to adapt'], ['9-practice', '9. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'LEO, CAVIA & Latent Space Meta-Learning', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="scode-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A shared start, inner steps on a new task and the outer step that learns from them, as in MAML (Model-Agnostic Meta-Learning); past and new tasks, as in Meta-Learning Problem Formulation.">Adapt a network to a new task by changing two numbers instead of 1,761 weights. You will work out by hand why this can be better, test how many numbers are needed and what they mean, and see where the idea breaks down. The test uses a family of simple curves. Two rivals without any network win there. A mixture of two learned curves beats every network of the lesson when a new task brings 5 or 10 examples. And with 100 points, or when the new curve is of a strange kind, a smooth curve through the points does best. So the test shows what can be adapted, not how best to draw such curves.</LessonIntro>

<Prose opening="route">For a first pass, leave out the part marked “Deeper branch” in section 4. No practice needs it.</Prose>

<Prose>You make shirts from one standard pattern. A customer tries on the standard shirt and says only one thing: “The sleeve is four centimetres too short.” You could lengthen the sleeve and leave the rest. Or you could think of a tall person, go up two sizes, and lengthen the back as well, although nobody has complained about the back. Which shirt will fit?</Prose>

<H2>{"1. One complaint about a sleeve"}</H2>
<Prose>Take four measurements, all counted in centimetres away from the standard pattern, and two sizes, “tall” and “wide”. (The numbers are made up.)</Prose>
<ShirtFigure />
<Prose>One step of “tall” adds 2 cm to the sleeve and 3 cm to the back. One step of “wide” adds 4 cm to the chest and 5 cm to the waist. Our customer is two steps tall and needs 4 cm at the sleeve and 6 cm at the back. We know only the first number.</Prose>
<Prose><strong>Each part alone.</strong> The loss is half the squared error of the reported part. At the start the sleeve is 4 cm too short, so the error is −4. A gradient step of size 0.5 lengthens the sleeve by 2 cm. The next adds 1 cm, and so on, up to 4. The slope for the back is zero at every step. The back never moves.</Prose>
<Prose><strong>With sizes.</strong> Now only “tall” and “wide” may move. One step of “tall” moves the sleeve by 2 cm, so the slope for “tall” is 2 · (−4) = −8. A gradient step of size 0.1 gives tall = 0.8. The shirt changes by 0.8 · 2 = 1.6 cm at the sleeve <em>and</em> by 0.8 · 3 = 2.4 cm at the back. “Wide” hears nothing from the sleeve and stays at 0.</Prose>
<TraceFigure />
<Prose>After many steps both ways repair the sleeve. Only the sizes also reach the 6 cm at the back. The complaint about one part was turned into a statement about the whole customer.</Prose>
<Program file="shirt.py" />
<Output file="shirt.py: output">{`a tall customer reports only the sleeve: 4 cm too short
steps   each part alone    two sizes
    1   sleeve 2.00 back 0   sleeve 1.60 back 2.40
    2   sleeve 3.00 back 0   sleeve 2.56 back 3.84
    5   sleeve 3.88 back 0   sleeve 3.69 back 5.53
   60   sleeve 4.00 back 0   sleeve 4.00 back 6.00
one long arm, all four parts reported: tall 0.62, sleeve 1.23, back 1.85`}</Output>
<Prose>Two things made this work, and both were given to us. We <em>wrote down</em> what a size does. And the customer differs from the standard in just that way. The last line of the output shows the other case: somebody with one long arm needs 4 cm at the sleeve and nothing at the back. No size does that. The best one leaves the sleeve too short and the back too long, however many steps you take. Compare the customers yourself.</Prose>
<ShirtLab />
<Note>The lab uses smaller steps than the text (0.3 for each part alone, 0.02 for the sizes), because “wide” moves many centimetres at once. The drawing exaggerates the differences.</Note>
<Prose>But who writes down what a size does, if nobody knows the customers’ bodies?</Prose>

<H2>{"2. Who decides what a size does?"}</H2>
<Prose>Past customers. That is the step from this pattern to learning across tasks. Call the few numbers that are set for one task its <strong>code</strong> <M>{"z"}</M>. Call the table that says what each of them moves the <strong>wiring</strong> <M>{"C"}</M>. Then the weights for a task are</Prose>
<Equation>{"\\text{weights of the task}=\\underbrace{\\theta}_{\\text{shared}}+\\underbrace{z}_{\\text{own code}}\\underbrace{C}_{\\text{shared}}"}</Equation>
<Prose>The two loops are those of <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>, with the work divided differently. In the <strong>inner loop</strong> a task takes a few gradient steps from its support examples, but only on <M>{"z"}</M>, starting from <M>{"z=0"}</M>. In the <strong>outer loop</strong> we ask how good the result is on the query examples of the same task, and move everything shared, <M>{"\\theta"}</M> and <M>{"C"}</M>, so that such steps work better next time. The outer slope passes back through the inner steps, as in MAML.</Prose>
<Prose>If every weight had a dial of its own, <M>{"C"}</M> would be the unit table, and learning the start would be MAML. A small code is the other end: all tasks share almost everything, and a new task may only move along a few directions. (<a href={pca}>PCA & Dimensionality Reduction</a> also looks for a few directions that carry most differences. There they are found in given data, here in the weights, by asking after which steps the task is solved.)</Prose>
<Prose>For the shirt we will not do this. With one short report per customer and a single inner step the wiring would come out as a compromise. Instead we go to a network, where past tasks bring 20 examples each.</Prose>

<H2>{"3. Sizes for a network: CAVIA"}</H2>
<Prose>Where should the code enter a network? The simplest place is the front door. CAVIA (Zintgraf and others, 2019) gives the first layer some extra inputs besides <M>{"x"}</M>. The paper calls them <em>context parameters</em> and writes <M>{"\\phi"}</M>; here they are the code <M>{"z"}</M>.</Prose>
<EnterFigure />
<Prose>An extra input is the same number for every example of the task. So what it adds to a unit of the first layer is a constant: it shifts the unit’s bias. All 40 biases together become <M>{"b_1+zC"}</M>. With two numbers in <M>{"z"}</M> the biases of the whole layer move, but only in two directions.</Prose>
<Prose><strong>Why start at zero?</strong> Zero is the standard pattern: before the first step all tasks use the same network. A learned start would bring nothing new, because a start <M>{"z_0"}</M> only adds the fixed shift <M>{"z_0C"}</M>, and the shared biases <M>{"b_1"}</M> can take that over.</Prose>
<Prose><strong>What does the rest learn meanwhile?</strong> All that the tasks have in common, and how to listen to the code. In the paper’s words, the network is trained so that the context parameters can <em>modulate</em> it. In code, one task takes this step:</Prose>
<CodeBlock language="python" filename="one_task.py">{`z = torch.zeros(1, 2, requires_grad=True)          # the standard pattern
for _ in range(inner_steps):
    loss = ((network(x_support, b1 + z @ C) - y_support) ** 2).mean()
    slope, = torch.autograd.grad(loss, z, create_graph=True)   # only the code gets a slope
    z = z - alpha * slope
outer_loss = ((network(x_query, b1 + z @ C) - y_query) ** 2).mean()   # its slope moves the shared weights and C`}</CodeBlock>
<Note>This is an excerpt that shows the idea. The program that ran, with many tasks and many training runs in one batch, is <a href={files + 'small_codes.py'}>small_codes.py</a>.</Note>
<FlowCheck prompt="A colleague adds a code of three numbers to every hidden unit’s output instead: the same three numbers, each multiplied by a learned weight for each unit. Is that a new idea?"><Prose>No, only another place for the wiring. It still moves the network in three learned directions. Which place works best is a question for a test.</Prose></FlowCheck>

<H2>{"4. How many numbers, and where?"}</H2>
<Prose>We test this on the curves of the <a href={maml}>MAML lesson</a>. A task is a sine curve <M>{"y=A\\sin(x-b)"}</M> with its own height <M>{"A"}</M> (0.1 to 5) and its own shift <M>{"b"}</M> (0 to π). The learner sees 5 or 10 points of it, with <M>{"x"}</M> between −5 and 5. The error is the mean squared error along the whole curve. The network has two layers of 40 units, 1,761 weights in all.</Prose>
<Prose>These tasks differ in exactly two ways, height and shift. So two numbers should be enough, if the network can learn what to do with them. We train codes of 1, 2, 10 and 40 numbers. Next to them stands a rival that adapts 40 numbers without any wiring: it simply changes the 40 biases of the first layer, each on its own, from a learned start.</Prose>
<RunsFigure />
<Note>600 new tasks, 5 points, ten steps on each task. Each mark is one training run. “Fixed” means that the wiring keeps its random start and only the other weights learn. “Last” means that the code moves the last layer instead of the first. MAML was trained for 15,000 outer steps, the other networks for 5,000.</Note>
<Prose><strong>One number is too few.</strong> The error stays at 0.879. Always drawing the average curve gives 2.980, so something was learned, but one dial cannot say height and shift at once. <strong>Two are enough:</strong> 0.070. MAML, which moves all 1,761 weights and was trained three times as long, reaches 0.344. <strong>More does little harm:</strong> codes of 10 and 40 reach 0.083 and 0.084, a little worse; with 10 points instead of 5 they are as good as the code of 2. If you do not know how many ways there are, a code that is somewhat too long is the safer mistake here.</Prose>
<Prose>Why is the small code so much better than all weights? Two reasons come to mind: that there are <em>few numbers</em>, or that their <em>directions were learned</em>. Each can be tested by an arm that has only that property.</Prose>
<Table caption="What makes the difference? Error on 600 new tasks with 5 points after ten steps, mean of ten training runs; in brackets the 95% interval over the runs. All were trained for 5,000 outer steps. The range tells where the mean of many such runs would plausibly lie; with only ten runs it is computed with Student’s t." headings={['what 5 points adapt', 'few numbers?', 'learned wiring?', 'error']} rows={[
  ['code of 2', 'yes', 'yes', '0.070 (0.063 to 0.077)'],
  ['code of 2, fixed random wiring', 'yes', 'no', '0.081 (0.074 to 0.088)'],
  ['code of 40', 'no', 'yes', '0.084 (0.075 to 0.093)'],
  ['code of 40, fixed random wiring', 'no', 'no', '0.160 (0.146 to 0.174)'],
  ['40 free biases', 'no', 'no', '0.166 (0.148 to 0.183)'],
]} />
<Prose>Either property is enough. Two numbers do well even with a random wiring, because the <em>other</em> weights learn what these two random dials do. Forty numbers do well if their wiring is learned. After these 5,000 outer steps forty dials without a learned wiring have about twice the error. With 10 points the gaps are smaller: 0.043, 0.052, 0.039, 0.057 and 0.068 in the order of the table. So we can say this much: <strong>past tasks teach the network what each dial does, in the wiring or in the weights around it.</strong> It takes few directions or learned ones.</Prose>
<Note>The code of 2 and the free biases each had a search for the inner and the outer step. The other codes use the inner step found for the code of 2, and for the code of 40 with fixed wiring we also tried three outer steps (all trials: <a href={files + 'settings.json'}>settings.json</a>). The last two rows were best with an outer step of 0.01; the first three use 0.003. At the common outer step of 0.003 the last two are further behind: 0.166 and 0.225 on the validation tasks, against 0.071 for the code of 2 (three runs each). We did not search the step sizes of the codes of 1, 10 and 40, so their small distance from the code of 2 may be due to that. A separate check trained three times as long, three runs on the validation tasks: the two last rows stayed behind, with 1.7 and 1.5 times the error of the code of 40.</Note>
<H3>{"Somewhere else, and something simpler"}</H3>
<Prose>The code need not enter at the front. Let it move the weights of the <strong>last</strong> layer. The network before it turns <M>{"x"}</M> into 40 values, and each row of the wiring makes one curve out of them. The output is then a shared curve plus <M>{"z_1"}</M> times one learned curve plus <M>{"z_2"}</M> times another. For such a sum no steps are needed: the best <M>{"z"}</M> follows directly by least squares.</Prose>
<Prose>Now the network itself looks like a detour. Why not learn the two curves directly from past tasks? The MAML lesson did that. It is the simplest member of this group: a code of two in the last layer, with curves stored as plain tables of values.</Prose>
<Table caption="Error on the same 600 new tasks, mean of ten training runs. The step size on new tasks was chosen on validation tasks, with three of the ten runs. Joint training means one start with the lowest mean error over all past tasks before any step on a task. An error above 25 counts as 25 for one task." headings={['what is adapted', 'numbers per task', 'outer steps in training', '5 points, 1 step', '5 points, 10 steps', '10 points, 10 steps']} rows={[
  ['nothing: the average curve', '0', 'none', '2.980', '2.980', '2.980'],
  ['all weights, joint training', '1,761', '15,000', '2.497', '2.122', '1.269'],
  ['all weights, MAML', '1,761', '15,000', '0.699', '0.344', '0.111'],
  ['40 free biases', '40', '5,000', '0.551', '0.166', '0.068'],
  ['code of 40, first layer', '40', '5,000', '0.480', '0.084', '0.039'],
  ['code of 2, first layer', '2', '5,000', '0.478', '0.070', '0.043'],
  ['the same, trained as long as MAML', '2', '15,000', '0.470', '0.062', '0.036'],
  ['code of 2, last layer', '2', '5,000', '0.559', '0.028', '0.016'],
  ['the same, by least squares', '2', '5,000', 'no steps: 0.021', 'no steps: 0.021', 'no steps: 0.016'],
  ['smooth curve, no past network', 'none', 'none', 'no steps: 0.692', 'no steps: 0.692', 'no steps: 0.033'],
  ['two learned curves, by least squares', '2', '10,000 past tasks', 'no steps: 0.003', 'no steps: 0.003', 'no steps: 0.002'],
]} />
<Prose>Read the last row. Two curves learned from 10,000 past tasks leave an error of 0.003 with 5 points. That is about a tenth of the error of the best network in this table after ten steps. The networks saw 125,000 tasks and more. On this family nobody needs a network. The result also says why: a sine curve with any height and shift <em>is</em> a sum of two fixed curves. Whoever knows that such a sum is enough, and how many curves it takes, should use it. The smooth curve needs no past network at all. With 5 points it is poor (0.692). With 10 it has 0.033 and is ahead of MAML, the free biases and every code in the first layer; in this table only the codes in the last layer and the learned curves are better. Codes in a network are for the case where the tasks differ in few ways, but not by adding fixed curves. We have not tested such a case here.</Prose>
<Note>At equal training length, 15,000 outer steps, the code of 2 is ahead of MAML by 0.282 with 5 points (95% interval 0.253 to 0.311 over the runs, 0.250 to 0.314 over the tasks). The smooth curve is a <a href={smooth}>Gaussian process</a>. The last layer was best at the smallest outer step we tried, 0.001, so a smaller one might improve it. How far the last layer alone carries is the subject of <a href={anil}>ANIL (Almost No Inner Loop) & Meta-SGD</a>.</Note>
<Prose><strong>In the paper</strong> the length of the code shows the same on its own sine tasks: with 10 points and codes of 1, 2, 3 and 50 extra inputs CAVIA’s errors are 0.84, 0.21, 0.20 and 0.19. The distance to MAML is far smaller there than here. The paper’s MAML has 0.33, and with 2, 3 and 50 extra inputs of its own 0.24, 0.24 and 0.23. In our test with 10 points it is 0.111 against 0.036. The training settings differ, and we did not look for the cause. On pictures the matter is less clear. With the same small network and 5 examples for each class MAML is ahead, 63.15% against 59.05%; with 1 example the two are too close to call. CAVIA gains when the network grows, to 65.85% with 512 filters, while a larger network did not help MAML in the paper’s runs. All CAVIA networks there adapt 100 numbers.</Prose>
<Prose>And real data has no true number of ways. In “From data to functa” (Dupont and others, 2022) every small photo of a face is a task, and its code must be enough to draw it. From 64 to 1,024 numbers the quality keeps rising. There the length is a price you choose, not a fact you find.</Prose>
<Branch title="The step size and the wiring" next="5. Reading the dials">
<Prose>The code of 2 was trained with inner steps of 0.01, 0.1, 1 and 10. The errors on validation tasks with 5 points were 0.083, 0.072, 0.071 and 0.088. A thousandfold range hardly matters. The free biases went from 0.467 (step 0.01) to 0.225 (0.1) and 0.278 (1). (Three runs each, outer step 0.003.) The paper reports the same calm for CAVIA over an even wider range.</Prose>
<Prose>One part of this can be proved. The wiring is used twice in a step: a slope for <M>{"z"}</M> is a slope for the weights passed back through <M>{"C"}</M>, and the changed code goes out through <M>{"C"}</M> again. Take a wiring that is <M>{"s"}</M> times larger and a step size that is <M>{"s^2"}</M> times smaller:</Prose>
<Equation>{"\\begin{aligned}\\text{slope for }z:&\\quad s\\cdot g\\,C^{\\!\\top}\\\\\\text{code after the step:}&\\quad -\\tfrac{\\alpha}{s^2}\\,s\\,g\\,C^{\\!\\top}=\\tfrac1s z\\\\\\text{change of the weights:}&\\quad \\tfrac1s z\\cdot sC=zC\\end{aligned}"}</Equation>
<Prose>The code is <M>{"s"}</M> times smaller, and the network is exactly the same. This repeats at every step. It holds for every network and any number of steps, if the inner steps are plain gradient steps and the code starts at zero. In our check with <M>{"s=10"}</M> and seven steps the outputs agreed to 16 digits. So a badly chosen inner step can be repaired by the size of the wiring, and the wiring is learned.</Prose>
<Prose>That is a possibility, not an explanation. Training from the same start does not find the repaired wiring by itself: with Adam in the outer loop the two trainings match only if the wiring also <em>starts</em> <M>{"s"}</M> times larger and has an outer step <M>{"s"}</M> times larger. And the free biases have a similar freedom through the next layer, yet their error did depend on the step size. The calm of the small code is a measurement.</Prose>
</Branch>

<H2>{"5. Reading the dials"}</H2>
<Prose>Nobody told the network that curves have a height and a shift. It has two dials and found some use for them. Turn them.</Prose>
<DialLab />
<Note>This is run 0 of the code of 2 after 15,000 outer steps. It was chosen before we looked at it.</Note>
<Prose>Neither dial is “the height”. Both change both. But there is order in it. The drawing below lets the network find the code for 75 curves: three heights, each with 25 shifts.</Prose>
<RingsFigure />
<Prose>On the left each curve stands at the point <M>{"(A\\cos b,\\;A\\sin b)"}</M>: the height is the distance from the middle, the shift is the direction. On the right stand the codes. It is the same picture, turned, mirrored and stretched. This is why: <M>{"A\\sin(x-b)=A\\cos b\\,\\sin x-A\\sin b\\,\\cos x"}</M>. The two numbers <M>{"A\\cos b"}</M> and <M>{"A\\sin b"}</M> are the weights of two fixed curves, and the codes are close to a mixture of them.</Prose>
<Prose>How close? We fit a straight-line rule from the code to a quantity on 600 validation tasks and score it on the 600 test tasks. The score is the share of the variation that the rule explains; 1 is perfect, and always guessing the mean gives 0.</Prose>
<Table caption="Share of the variation explained by a straight-line rule from the two numbers of the code. 600 new tasks with 10 points, ten steps, codes of 2 after 5,000 outer steps. Median of ten training runs, in brackets the lowest and the highest." headings={['quantity read from the code', 'trained network', 'untrained network']} rows={[
  ['A cos b', '0.99 (0.99 to 0.99)', '0.16 (−0.03 to 0.48)'],
  ['A sin b', '0.96 (0.95 to 0.97)', '0.15 (0.07 to 0.41)'],
  ['height A', '0.45 (0.41 to 0.48)', '0.04 (0.02 to 0.30)'],
  ['shift b', '0.73 (0.72 to 0.73)', '0.10 (−0.01 to 0.41)'],
]} />
<Prose>So the code does follow height and shift, up to a mixture. A straight line cannot read off <M>{"A"}</M> itself, because the height is a distance: first undo the mixture, then take the length and the direction of the arrow. The other way round, the code can be computed from the two weights just as well (medians 0.99 and 0.98), so it holds little else.</Prose>
<Prose><strong>The control matters.</strong> A code is computed from the examples, so even an untrained network leaves traces of the curve in it: a little can be read there too. Only the gap between the columns is learned. <strong>The names do not carry over.</strong> Each training run finds its own mixture, so the first dial of one run means nothing in another run. For the same 600 tasks the correlation between the first dials of two runs lies anywhere from −0.99 to 1.00.</Prose>

<H2>{"6. A first guess, then steps: LEO"}</H2>
<Prose>Back to the shop. An experienced tailor does not start every customer at the standard shirt. One look, and the first guess is already near. After that come the corrections.</Prose>
<Prose>In the same way a small second network can look at the examples and write the first code, instead of zero. LEO, latent embedding optimization (Rusu and others, 2019), works like this:</Prose>
<GuessFigure />
<Prose>The <strong>encoder</strong> reads the examples. Its <strong>relation part</strong> looks at them in pairs, because what tells one class from another shows only in comparison. The average over the pairs is the first code. The <strong>decoder</strong> is the shared table that turns a code into weights. Then a few gradient steps follow, and they move the code, not the weights. Encoder and decoder are learned in the outer loop.</Prose>
<Prose>We built this idea into our last-layer code: a small network reads all pairs of points and writes the first <M>{"z"}</M>. It is <em>not</em> LEO. The method in the paper also draws its codes at random around the guess, learns the step sizes, adds further penalties and finishes with steps on the weights themselves.</Prose>
<Table caption="Does a first guess help? Code of 2 in the last layer, 5,000 outer steps. Error on 600 new tasks, mean of ten training runs." headings={['start of the code', '5 points, 0 steps', '5 points, 1 step', '5 points, 10 steps', '5 points, 100 steps', '10 points, 10 steps', '10 points, 100 steps']} rows={[
  ['zero', '2.983', '0.559', '0.028', '0.021', '0.016', '0.016'],
  ['a first guess', '0.431', '0.139', '0.023', '0.007', '0.006', '0.005'],
  ['for comparison: two learned curves, by least squares', 'no steps: 0.003', 'no steps: 0.003', 'no steps: 0.003', 'no steps: 0.003', 'no steps: 0.002', 'no steps: 0.002'],
]} />
<Prose>The guess alone removes most of the error. After one step it is still far ahead. After ten steps with 5 points our ten runs do not settle which is better (difference −0.005, 95% interval −0.014 to 0.004 over the runs). After 100 steps the guess is ahead again (−0.014, interval −0.023 to −0.005), and with 10 points it is ahead after both. The gain in error is largest where steps are few, but it does not vanish with more of them. The two learned curves stay ahead of both.</Prose>
<Note>The two networks also have their own step sizes: outer 0.001 and inner 1 for the start at zero, 0.003 and 0.1 for the guess. At the same settings, 0.003 and 0.1, the validation errors after ten steps point the same way: 0.039 (5 points) and 0.024 (10 points) from zero, 0.022 and 0.004 with the guess, three runs each. For the guess we tried no other outer step.</Note>
<Prose><strong>What did it bring in the paper?</strong> There the tasks are pictures of five new classes with 1 or 5 examples each (<a href={shots}>Few-Shot Learning & N-Way K-Shot Setup</a>). The conditions matter. A large network had already been trained on the training classes, and every picture came as its 640 fixed features. Only the last layer was made, from a code of 64 numbers for each class.</Prose>
<Table caption="LEO taken apart: accuracy in percent on new classes, from tables 1 and 2 of Rusu and others (2019). All rows use the same fixed features. Meta-SGD moves all weights of the last layer with learned step sizes. We did not repeat these runs." headings={['method', 'miniImageNet, 1 example', 'miniImageNet, 5 examples', 'tieredImageNet, 1 example', 'tieredImageNet, 5 examples']} rows={[
  ['Meta-SGD', '54.24', '70.86', '62.95', '79.34'],
  ['first guess only', '60.33', '74.53', '65.17', '78.77'],
  ['guess and steps on the code', '61.62', '77.46', '66.14', '80.89'],
  ['random start, then steps on the code and on the weights', '61.01', '77.27', '65.39', '80.83'],
  ['LEO: guess, then steps on the code and on the weights', '61.76', '77.59', '66.33', '81.44'],
]} />
<Prose>Compare the last two rows. They differ only in the start of the code: drawn at random without a look at the examples, or read from them. Once steps follow, reading the examples adds less than one point in every column. The guess without steps also brings much of the gain where there is one example; with five it brings less, and in the last column it is behind Meta-SGD. So with one example either part alone does much of the work; with five it is mainly the steps. Much of the level comes from the features, which all rows share.</Prose>
<Prose>Follow this road further and you leave the lesson. If a network writes <em>all</em> weights from the examples, see <a href={hyper}>Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning</a>. If the summary of the examples is all there is, with no steps after it, see <a href={processes}>Conditional Neural Processes (CNP) & Neural Processes</a>.</Prose>

<H2>{"7. A customer with one long arm"}</H2>
<Prose>Everything so far was a customer who differs in size. Now the other one comes in. For the network that is a curve from outside the family of its past tasks: a sine curve <em>lifted</em> by 2, one that swings twice as <em>fast</em>, or a straight <em>line</em>.</Prose>
<Prose>We compare the code of 2 with the most direct alternative: the <em>same</em> network from the same start, but all 1,761 weights may move. Every setting was chosen on tasks from inside the family, because nobody announces beforehand that a strange task is coming.</Prose>
<Table caption="Error with 100 points and 100 steps; the last two columns take no steps, and the learned curves come from 1,000 past tasks. 200 new tasks of each kind, mean of five training runs of 15,000 outer steps (smooth curve: nothing to train). Lifted: 2 added to a sine curve. Fast: sin(2x − b) instead of sin(x − b). Line: slope between −1 and 1." headings={['new task', 'code of 2', 'same network, all weights', 'MAML', 'two learned curves', 'smooth curve']} rows={[
  ['from the family', '0.028', '0.024', '0.007', '0.013', '0.000'],
  ['lifted', '3.697', '0.026', '0.012', '3.760', '0.000'],
  ['fast', '4.062', '1.518', '0.583', '4.004', '0.000'],
  ['line', '2.576', '0.023', '0.015', '2.562', '0.000'],
]} />
<Prose>A hundred points show the whole curve, and still the code of 2 does not draw it. The two learned curves fail in the same way: a lift is no mixture of them. With all weights free the same network gets there, except on the fast curve, not within 100 steps. MAML does better still, also on curves from the family: 0.007 against 0.028 for the code. With so many examples the code has lost its advantage. Best of all in every row is the smooth curve, which knows only the average of the past curves and otherwise takes the hundred points as they are.</Prose>
<Prose>Is there no good setting of the two dials, or do the steps miss it? After the test we searched, for one network and one lifted curve (those of the lab below), all settings between −20 and 20 on a fine grid. The best has an error of 0.41. That is far better than the 3.84 where 100 steps from zero end, and still far from the 0.02 with all weights. So here it is both: the steps stop at a poor place, and even the best code we found is not good. For the lab’s straight line it is mainly the steps. A code with error 0.069 exists, but far away, at about (−24, −29), and 100 steps from zero end at 3.96.</Prose>
<Prose>The strength is the other side of this. With only 10 points from the family, the code of 2 has an error of 0.033 after 100 steps, the same network with all weights 0.677. So the limit helps when examples are few and the task is an ordinary one. The two learned curves have 0.017 here (learned from 1,000 past tasks; the 0.002 of section 4 came from 10,000), the smooth curve 0.074 (here it had to find its width from these 10 points alone; in section 4 the width was chosen on past curves). On a lifted curve with 10 points the code has 4.363, all weights 0.694, and the smooth curve 0.038. Try where it tips over.</Prose>
<OutsideLab />
<Note>The lab shows one curve of each kind and one training run, with points spread evenly; the table averages over many. So its numbers differ from the table.</Note>
<Prose>How do you notice such a customer? Look at the error on the <em>examples themselves</em>. For the network of the lab and 20 points it falls to 0.01 on the sine curve, but only to 3.7 on the lifted one. An error that stays high however long you go on is the warning. An obvious repair is to start with the code and then let all weights move, as LEO does at the end. We did not test it here.</Prose>

<H2>{"8. Choosing what to adapt"}</H2>
<Prose>First ask what you know about how tasks differ. Then count.</Prose>
<Table caption="Ways of adapting, for our network with 1,761 weights. “Stored” counts what must be kept for each task beside the shared part." headings={['adapt', 'stored per task', 'work for one step', 'good when', 'fails when']} rows={[
  ['weights of a few known curves', '2', 'none: solved directly', 'tasks are sums of a few fixed curves, and past tasks can show them', 'a task needs another curve'],
  ['a small code in the network', '2', 'the whole network, forward and back', 'tasks differ in few ways, examples are few, there are many past tasks', 'a task differs in a way that no past task showed'],
  ['a code in the last layer', '2', 'the network once, then only the last layer', 'the layers before it already produce what all tasks need', 'may fail when the difference sits further in front (not tested here)'],
  ['all weights (MAML)', '1,761', 'the whole network, forward and back', 'new tasks may be strange and bring many examples', 'examples are few and the family is narrow'],
  ['nothing: a smooth curve through the points', 'the points themselves', 'none: solved directly', 'points lie close together, also for strange tasks', 'points are few and far apart: 0.692 with 5'],
]} />
<Prose>The saving is in storage, not in the work of a step. A code of two is 880 times smaller than a full set of weights, but every step still runs through the network. There is one gain in computing: all tasks share the same weights, so their examples can go through the network in one batch. With adapted weights every task needs its own copy.</Prose>
<Prose>The same thought serves large models. There one keeps a big trained network and adapts a small addition for each task; <a href={tuning}>Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify</a> shows such ways. The difference is who chose the directions. There the addition is fitted to one task at a time. Here past tasks have shaped it so that a few steps are enough.</Prose>
<Prose><strong>So why adapt thousands of weights, if tasks differ in only a few ways?</strong> You need not. In our test two numbers did better than 1,761, because past tasks had taught the network what each dial does, in the wiring or in the weights around it. Few directions worked, and so did many learned ones; forty equal, free ones did worse at the settings we tried. But check two things. Is there an even simpler description? On our curves there was: two learned curves, solved directly, beat every network we tried when a new curve came with 5 or 10 points. For strange curves, and for any curve with 100 points, a smooth curve through the points was best. And is the new customer really one who differs in size? If it is one long arm, no size will ever fit, and you must alter the shirt itself.</Prose>
<FlowCheck prompt="A clinic has a network that was trained on 3,000 patients with a code of five. A new patient brings 12 measurements, and after 20 steps the error on these 12 is as small as for past patients. What does this tell you, and what not?"><Prose>The code can express these 12 measurements, so nothing speaks against the family so far. It does not show that the prediction elsewhere is right: a strange patient may agree with the family at 12 places. Keep a few measurements back and test on them.</Prose></FlowCheck>

<H2>{"9. Practice"}</H2>
<Prose>Tasks 1 to 4 share one world. A bus line has four stops, and each number says how many minutes late the bus is. There are two dials. “Late start” adds one minute at every stop: (1, 1, 1, 1). “Slow road” adds more the further the bus gets: (1, 2, 3, 4). The loss is half the squared error of the stops that report.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. One report"}</H3>
<Prose>Stop 2 reports 6 minutes. Take one gradient step of size 0.1 from the code (0, 0). What is the code, and what does it predict for all four stops?</Prose>
<details><summary>Hint</summary><Prose>The error at stop 2 is −6. Each dial hears it as strongly as it moves stop 2.</Prose></details>
<details><summary>Solution</summary><Prose>“Late start” moves stop 2 by 1, so its slope is −6 and it goes to 0.6. “Slow road” moves stop 2 by 2, so its slope is −12 and it goes to 1.2. The stops are 0.6 + 1.2 · (1, 2, 3, 4) = 1.8, 3.0, 4.2, 5.4 minutes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. To the end"}</H3>
<Prose>Take many such steps. Where does the code stop? Name two other codes that fit the report equally well. Why did the steps choose this one?</Prose>
<details><summary>Hint</summary><Prose>Every step moves the code in the same direction.</Prose></details>
<details><summary>Solution</summary><Prose>All steps go along (1, 2), so the code stays of the form (c, 2c). Stop 2 needs c + 4c = 6, so the code is (1.2, 2.4), and the stops are 3.6, 6.0, 8.4, 10.8.</Prose><Prose>(6, 0) and (0, 3) also give 6 minutes at stop 2, with quite different values elsewhere. One report cannot fix two dials. Steps from zero end at the shortest of all codes that fit. The start and the wiring have decided what the data left open.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A second report"}</H3>
<Prose>Stop 4 now reports 7 minutes; stop 2 still says 6. Find the code and the prediction for stops 1 and 3. Which of the two dials was right all along?</Prose>
<details><summary>Hint</summary><Prose>Two reports, two dials: solve two equations.</Prose></details>
<details><summary>Solution</summary><Prose>From z₁ + 2z₂ = 6 and z₁ + 4z₂ = 7 follow z₂ = 0.5 and z₁ = 5. Stops 1 and 3 get 5.5 and 6.5 minutes. The bus mainly started late. After one report the steps had blamed the road more, because that dial moves stop 2 more strongly.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Stronger dials"}</H3>
<Prose>Somebody makes both rows of the wiring four times larger. With which step size does one step give the same stops as in task 1? What happens at stop 2 if the step size stays at 0.1?</Prose>
<details><summary>Hint</summary><Prose>The wiring is used twice: when the slope is formed and when the code is turned into stops.</Prose></details>
<details><summary>Solution</summary><Prose>0.1/16. The slopes are four times larger, and so is the effect of each code. With the old step size stop 2 jumps to 16 · 3 = 48 minutes after one step and swings further away with the next, to −288.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The bill"}</H3>
<Prose>A model has 2 million weights. There are 10,000 tasks, and all adapted versions must be kept. How many numbers do you store if every task keeps all its weights, and how many with a code of 64 numbers? How long may the code be before all codes together need more room than the model itself?</Prose>
<details><summary>Hint</summary><Prose>The shared weights are stored once.</Prose></details>
<details><summary>Solution</summary><Prose>10,000 · 2 million = 20 billion against 2 million + 10,000 · 64 = 2.64 million.</Prose><Prose>The codes need as much room as the model when 10,000 times their length is 2 million: at 200 numbers. Up to there the whole store at most doubles. So with many tasks a code of a few dozen numbers is almost free, and a code of 1,000 already costs five models.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three patients"}</H3>
<Prose>A network with a code of five works well on held-out tasks of its family. Three new patients bring 200 measurements each. After ten steps from zero the error on these measurements is high for all three. You run three more trials for each: 200 steps, twelve random starts, and all weights free, the last also judged on 50 measurements held back. <strong>A:</strong> after 200 steps the error is low. <strong>B:</strong> all twelve starts end at the same high error; with all weights free it is low, also on the 50 held back. <strong>C:</strong> the starts end at quite different errors, and two of them are low. What is wrong in each case, and what do you do?</Prose>
<details><summary>Hint</summary><Prose>Which trial changes only the way to the code, and which changes what the network can express?</Prose></details>
<details><summary>Solution</summary><Prose><strong>A</strong> was only slow. Take more steps, or a larger step size chosen on past tasks.</Prose><Prose><strong>B</strong> lies, as far as steps can tell, outside what five numbers reach in this network. The held-back measurements show that the freed weights have learned the patient and not just the examples. So adapt more weights here, and put such patients among the past tasks if more will come.</Prose><Prose><strong>C</strong> can be expressed, but steps from zero end at a poor place. Try several starts and keep the one with the lowest error on held-back measurements. In the long run a learned first guess may do this work; that would need its own test.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two runs, codes of three"}</H3>
<Prose>You train the same network twice from different random starts, both times with a code of three. For the same 500 tasks the first numbers of the two codes hardly agree. What would you compute to find out whether both runs learned the same about the tasks? Which result would worry you?</Prose>
<details><summary>Hint</summary><Prose>If one run’s dials were a mixture of the other’s, how could you tell from the 500 pairs of codes?</Prose></details>
<details><summary>Solution</summary><Prose>Fit a rule from the three numbers of run A to the three of run B on 300 tasks, a straight-line rule first, and score it on the other 200. Do the same from B to A. High scores in both directions: the same content under other names. Also compare the errors on new tasks: the dials are a means, the predictions are the purpose.</Prose><Prose>Worrying: a rule that works in one direction only. Then one code holds something that the other has lost. If both directions fail with straight lines, try a curved rule before you conclude anything. And put an untrained network beside it: some agreement comes for free, because both codes are computed from the same examples.</Prose></details></div>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1810.03642">Zintgraf and others (2019), Fast Context Adaptation via Meta-Learning</a>. The CAVIA paper, easy to read. Section 3 has the method and the argument for starting at zero, section 5.1 the sine tasks with codes of 1 to 50 numbers.</li>
<li><a href="https://arxiv.org/abs/1807.05960">Rusu and others (2019), Meta-Learning with Latent Embedding Optimization</a>. Look at table 2 first: it takes LEO apart, piece by piece.</li>
<li><a href="https://arxiv.org/abs/2201.12204">Dupont and others (2022), From data to functa</a>. The same idea in another field: every picture is a “task”, and its code stands for the picture.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1810.03642">Zintgraf and others (2019)</a>: context parameters, start at zero, tables 1 and 3, step sizes.</li>
<li><a href="https://arxiv.org/abs/1807.05960">Rusu and others (2019)</a>: encoder, relation network, decoder, tables 1 and 2, settings.</li>
<li><a href="https://arxiv.org/abs/2201.12204">Dupont and others (2022)</a>: sections 3.1 and 3.2, table 1. Read in part.</li>
<li><a href="https://arxiv.org/abs/1703.03400">Finn, Abbeel and Levine (2017)</a>: MAML and the sine tasks.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now adapt a small code by hand and in a program; say what is shared and what belongs to a task; choose the length of a code by a test against the same number of values placed elsewhere; read a code up to a mixture of its dials; try the simpler description first, a few learned curves or a smooth curve through the points, without a network; and recognise a task that the steps on the code do not reach, and what to try then.</Prose>
<Prose>Where this leads: <a href={anil}>ANIL (Almost No Inner Loop) & Meta-SGD</a> asks how far one gets with the last layer alone and learns step sizes. <a href={hyper}>Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning</a> writes whole weights from the examples. <a href={processes}>Conditional Neural Processes (CNP) & Neural Processes</a> computes a summary of the examples without any inner step. <a href={bayesian}>Bayesian Meta-Learning (BMAML, VERSA)</a> keeps a distribution where we kept one code.</Prose>
</section>
</div> };
