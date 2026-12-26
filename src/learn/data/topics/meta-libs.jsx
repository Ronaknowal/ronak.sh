import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CostFigure, GridFigure, ShiftFigure, WallFigure } from '../../components/lesson-labs/meta-libs-reading-flow/MlibFigures.jsx';
import { LinksLab, MemoryLab } from '../../components/lesson-labs/meta-libs-reading-flow/MlibLabs.jsx';
import { Table } from '../../components/lesson-labs/meta-libs-reading-flow/MlibShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-libs/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="mlib-branch" aria-label={`Deeper branch: ${title}`}><p className="mlib-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="mlib-branch-end">End of the deeper branch.</p></section>;
const Note = ({ children }) => <p className="mlib-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const maml = topic('maml-model-agnostic-meta-learning'), pytorch = topic('pytorch'), backprop = topic('backpropagation-automatic-differentiation'), jax = topic('jax'), norms = topic('batch-layer-group-rms-normalization'), dropout = topic('dropout-droppath-stochastic-depth');
const implicit = topic('implicit-maml-imaml'), shots = topic('few-shot-learning-n-way-k-shot-setup'), episodic = topic('episodic-training'), benchmarks = topic('meta-learning-benchmarks'), learned = topic('learned-optimizers-learning-to-optimize'), anil = topic('anil-almost-no-inner-loop-meta-sgd');

export const sections = [['1-one-number-you-can-trust', '1. One number you can trust'], ['2-three-links', '2. Three links'], ['3-programs-that-run-and-are-wrong', '3. Programs that run and are wrong'], ['4-five-checks-for-a-network', '4. Five checks for a network'], ['5-slopes-as-functions-and-what-they-cost', '5. Slopes as functions, and what they cost'], ['6-who-looks-after-the-links-in-a-library', '6. Who looks after the links in a library?'], ['7-is-the-library-still-looked-after', '7. Is the library still looked after?'], ['8-a-few-lines-or-a-library', '8. A few lines or a library?'], ['9-practice', '9. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Meta-Learning Libraries', readTime: '~35 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mlib-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites={<>The inner and outer step of <a href={maml}>MAML (Model-Agnostic Meta-Learning)</a>; how PyTorch records a calculation and walks it back, as in <a href={pytorch}>PyTorch</a> and <a href={backprop}>Backpropagation & Automatic Differentiation</a>.</>}>Learn which lines decide whether a program really computes MAML, how to test them, and what a library would take off your hands.</LessonIntro>

<Prose>A village jam kitchen has one number on the wall: the sugar for a kilo of fruit, in hundreds of grams. Every week another farm brings its fruit. The cook boils a small trial pot by the number, tastes, corrects the number once, and then boils the big pot. The cook’s nephew has written a short program that looks for the best number for the wall. It runs without an error and says: “Raise it.” Should the cook raise it?</Prose>
<Prose>No, lower it. One argument is missing in the program. Worse, the nephew cannot tell from his own screen. In our runs one wrong version more than halved the loss it prints while the loss you care about barely moved, and in one run got worse. Another ended within 0.09 of the right one on held-out fruit, so its printed loss gave no warning either. For this you do not need a library; you need a test. Let us find the missing argument, and then see what the libraries are for.</Prose>

<H2>{"1. One number you can trust"}</H2>
<Prose>Take two farms. The sour one needs 8 for every kilo, the sweet one 5. The wall says 6. (All numbers are made up.) If a pot of <M>{"x"}</M> kilos gets <M>{"wx"}</M> sugar but needs <M>{"cx"}</M>, its miss is <M>{"\\tfrac12 (wx-cx)^2"}</M>. The slope of that is <M>{"x^2(w-c)"}</M>. The correction is one step of gradient descent with step size <M>{"\\alpha=0.1"}</M>.</Prose>
<WallFigure />
<Prose>Read the sour farm from top to bottom. Its trial pot holds 2 kilos, so <M>{"x^2=4"}</M> and the slope is 4 · (6 − 8) = −8; the corrected number is 6.8. The big pot holds 2 kilos too: there the slope is 4 · (6.8 − 8) = −4.8. That is the slope at the <em>corrected</em> number. But the cook can only change the number on the wall. If it goes up by 1, the corrected number goes up by only 0.6, because the correction answers. So 0.6 · (−4.8) = −2.88 arrives at the wall.</Prose>
<Prose>For any farm <M>{"i"}</M> with the trial pot <M>{"x_i"}</M> this share is <M>{"1-\\alpha x_i^2"}</M>. Let <M>{"\\theta"}</M> be the number on the wall, <M>{"\\phi_i"}</M> the corrected one and <M>{"v_i"}</M> the slope in the big pot at <M>{"\\phi_i"}</M>. MAML’s outer slope is the mean of</Prose>
<Equation>{"(1-\\alpha x_i^2)\\,v_i"}</Equation>
<Prose>Here that is (−2.88 + 3.24)/2 = <strong>+0.18</strong>. Uphill lies above 6, so the number should go down. And without the shares? (−4.8 + 3.6)/2 = −0.6: up. That is what the nephew’s program says. (For networks the share becomes a matrix with the curvature of the loss; <a href={maml}>MAML</a> derives it. Leaving it out on purpose is called the first-order version. Here it happened by accident.)</Prose>
<Prose>Now we have a number that no program gave us. Which lines have to produce it?</Prose>

<H2>{"2. Three links"}</H2>
<Program file="maml_lines.py" />
<Output file="maml_lines.stdout.txt">{`miss after the correction 2.2500, slope at the wall +0.1800`}</Output>
<Prose>The function <code>outer_loss</code> is all of MAML that a program needs before its optimiser. The slope must find its way back from the big pot to the wall. It does so only if three links hold:</Prose>
<ol><li><strong>Recorded.</strong> <code>create_graph=True</code> tells PyTorch to record how the inner slope was computed. Without it the slope is a plain number to PyTorch, and the share 0.6 becomes 1. This is the argument that the nephew forgot.</li>
<li><strong>New.</strong> The step makes new tensors. It does not write into the start, which all farms share.</li>
<li><strong>Fresh.</strong> Each task begins at the start, with nothing left over from the task before.</li></ol>
<Prose>The trial pots are the support set, the big pots the query set. One more thing has to be right, outside the links: the loss after adapting must be read from the <em>judged</em> examples, the big pots. What does a program print if one of these things goes wrong?</Prose>

<H2>{"3. Programs that run and are wrong"}</H2>
<Prose>The lab starts with the nephew’s program. Change the program and watch two things: is the printed miss suspicious, and which way does the program send the cook? Then move the number on the wall.</Prose>
<LinksLab />
<Prose>At 6 every mistake leaves its own number:</Prose>
<Table caption="The jam kitchen at 6: what each program prints. None of them stops with an error." headings={['Program', 'Miss', 'Slope', 'What went wrong']} rows={[
 ['right', '2.25', '+0.18', '—'],
 ['slope not recorded', '2.25', '−0.60', 'the shares are gone'],
 ['detached copy of the corrected number', '2.25', 'none', 'the way back is cut: the number on the wall never moves'],
 ['start overwritten', '4.06', '+0.84', 'the sweet farm starts from 6.8, and the shares are gone; 6.62 stays on the wall'],
 ['inner .backward()', '4.33', '−6.74', 'slopes add up in .grad: the sweet farm steps with both, and both join the outer slope'],
 ['judged on the trial pot', '1.64', '−1.035', 'the wrong pot'],
 ['adapts on both pots', '2.00', '−0.315', 'the correction has already seen the big pot']]} />
<Prose>The lab rounds to two decimals.</Prose>
<Prose>Two rows have two causes each. If the sweet farm went on from 6.8 but the shares were kept, the slope would be 0.31; losing them as well makes it 0.84. And with <code>.backward()</code> the second farm’s step uses −8 + 1 = −7 in place of 1, which gives 0.26; then the same −7 is added on top: −6.74.</Prose>
<Prose>Look at the misses. The first two mistakes print exactly the right one. The last two print a <em>smaller</em> one. If the cook follows the program without the shares, the number comes to rest at 6.2 in place of 5.92, and the miss is 2.33 in place of 2.24. Jam is still made, so nobody looks for a mistake.</Prose>
<FlowCheck prompt="At which number on the wall would the right program hand out the slope 0, and what would the nephew’s program say there?">At 5.92. The nephew’s program still says “raise it”, because its own resting place is 6.2. In the lab, 6 lies between the two: the programs point in opposite directions only there.</FlowCheck>
<Prose>So the first test is this: run <em>the very function that you use for your network</em> on a task with one weight, and compare with your own arithmetic. But a network has more parts than the jam kitchen has, and nobody knows its slope by hand.</Prose>

<H2>{"4. Five checks for a network"}</H2>
<Prose>Treat the program as a closed box: it takes a start and some tasks, and it returns a loss, a slope and its judged predictions. Five questions can be asked without knowing any right answer:</Prose>
<ol><li><strong>Push the start.</strong> Move the start a hair in a random direction. Does the loss change as the slope says? (This is the finite difference of <a href={backprop}>Backpropagation & Automatic Differentiation</a>.)</li>
<li><strong>Ask twice.</strong> The same question again: the same answer? And are the weights and stored numbers of the network untouched?</li>
<li><strong>Turn the order round.</strong> The same tasks in reverse: the same mean?</li>
<li><strong>Exchange the company.</strong> Keep one judged example and replace those beside it. Does its prediction stay?</li>
<li><strong>Shift the judged answers.</strong> Raise them all by 1, then lower them by 1. What does the loss do?</li></ol>
<Prose>The fifth needs a line of arithmetic. Suppose the loss is a mean squared error, and one judged example is missed by <M>{"e"}</M>. Raise its answer by 1 and the miss is <M>{"e-1"}</M>; lower it and the miss is <M>{"e+1"}</M>. If the prediction itself stays the same,</Prose>
<Equation>{"(e-1)^2+(e+1)^2-2e^2=2"}</Equation>
<Prose>whatever <M>{"e"}</M> is. The mean over all examples is 2 as well. A program that never read these answers gives 0. One that adapted to them moves its predictions along and gives something else. The condition matters: with another loss the number is no longer 2, but a loss that does not move at all still means that the answers were never read.</Prose>
<ShiftFigure />
<Prose>We built one small network with a switch for each mistake: 3 inputs, 16 tanh units, 1 output, two inner steps, 8 made-up farms with 8 trial and 8 judged examples. Three things are new. An inner optimiser with <strong>momentum</strong> remembers its last step. <a href={norms}>Batch normalisation</a> uses the averages of its batch while training, and also keeps running averages for later, in evaluation mode. <a href={dropout}>Dropout</a> switches units off at random.</Prose>
<GridFigure />
<Note>Double precision; a check notices if it is off by more than one millionth. A right program with momentum, fresh for each task, passes all five. “Memory” is the momentum: carried from task to task, or also from call to call. “Averages shared”: one box of running averages for all tasks.</Note>
<Prose>Each check finds one kind of mistake:</Prose>
<ul><li>The <strong>push</strong> finds a slope that does not belong to the program’s own loss. It cannot say whether that is the loss you wanted. The program judged on the trial pot passes: its slope is right, for another question.</li>
<li>Only the <strong>shift</strong> says that it is the loss you meant. It printed 2 for the right programs without chance, 0 for the one judged on the trial pot, 16 for the one that adds up 8 tasks, and between 0.48 and 0.87 for the one that adapted on both. That last mistake makes results look good.</li>
<li>The <strong>order</strong> finds what one task leaves behind for the next. <strong>Asking twice</strong> finds what is left between calls.</li>
<li>The <strong>company</strong> finds predictions that lean on their neighbours. For batch normalisation in training mode this is no bug, but it is a question of fairness, which <a href={episodic}>Episodic Training</a> takes up.</li></ul>
<Prose>Together they noticed every mistake in the drawing. They do not notice a wrong step size or one step too few: that is a sound program for another setting. Only the number by hand finds those. They also accuse a right program with dropout, because each call draws other masks. Fix the random seed inside the call, or switch dropout off for the test. (The order check still complains then, because the masks go with the place in the list.)</Prose>
<Prose>Now each farm gets two steps with momentum. Does it matter which farm comes first?</Prose>
<MemoryLab />
<Prose>Carried over, the slope depends on which farm came first. The push would not notice: the program’s loss really has that slope. Set the momentum to 0, or start fresh, and the order stops mattering.</Prose>
<H3>{"Why not just watch the loss?"}</H3>
<Prose>We trained with five of the programs, from three starts, for 100 outer steps each. The <em>own loss</em> is what the program prints. The <em>right loss</em> is what the right program says about the start that was found. Both are measured on 50 fixed farms.</Prose>
<Table caption="Three training runs with each program. Before training the right loss was 6.78, 5.74 and 7.06." headings={['Program', 'Own loss before', 'Own loss after', 'Right loss after']} rows={[
 ['right', '6.78, 5.74, 7.06', '2.79, 2.63, 3.50', '2.79, 2.63, 3.50'],
 ['slope not recorded', '6.78, 5.74, 7.06', '2.75, 3.57, 3.92', '2.75, 3.57, 3.92'],
 ['judged on the trial examples', '3.77, 5.09, 3.96', '1.38, 1.74, 1.29', '2.88, 2.54, 3.41'],
 ['inner .backward()', '639, 1181, 511', '25.4, 11.7, 16.3', '2.94, 2.94, 3.98'],
 ['memory carried over', '18.8, 36.4, 22.4', '8.08, 14.4, 10.1', '6.22, 6.40, 6.02']]} />
<Prose>Every own loss falls in every run. So a falling loss does not clear a program. In the last row the own loss drops by more than half each time, while the right loss improves little; in the second run it even got worse, from 5.74 to 6.40. (With <code>.backward()</code> the own loss is huge because the slopes of all 50 farms pile up.)</Prose>
<Prose>But do not conclude that a wrong program finds bad starts. The one judged on the trial examples ended within 0.09 of the right program in all three runs, ahead in two; with three runs the difference is not settled either way. It answers another question, and its printed loss is not the loss you asked for. You could not report that number.</Prose>
<Branch title="when no slope flows through the averages" next="5. Slopes as functions, and what they cost">
<Prose>One row of the drawing is odd. Batch normalisation, each task with its own averages, judged in evaluation mode: nothing is shared, and still the push complains. The running averages are computed from the start, but PyTorch keeps no record of that. So the loss depends on the start along a path that the slope does not see. In one run the loss changed by 0.315 for each unit of the push, and the slope said 0.405. With the averages frozen during the inner steps, both said 0.386. So the slope is not the exact slope of that loss.</Prose>
<Prose>The checks themselves are one short file. Give it your own program:</Prose>
<Program file="five_checks.py" />
</Branch>

<H2>{"5. Slopes as functions, and what they cost"}</H2>
<Prose>Who looks after the three links? So far you do. PyTorch can take over a part. In <code>torch.func</code> a slope is a function: <code>grad(f)</code> takes the weights as an argument and returns the slope of <code>f</code>. The weights travel in a dictionary, and <code>functional_call</code> runs the network with them.</Prose>
<CodeBlock language="python" filename="from slopes_as_functions.py">{`def miss(w, x, y):
    return ((functional_call(net, w, (x,)) - y) ** 2).mean() / 2


def one_farm(w, x, y, bx, by):
    slope = grad(miss)(w, x, y)
    return miss({name: w[name] - 0.1 * slope[name] for name in w}, bx, by)


def outer_loss(w, farm=one_farm):
    return vmap(farm, in_dims=(None, 0, 0, 0, 0))(w, trial_x, trial_y, big_x, big_y).mean()`}</CodeBlock>
<Prose><code>grad(outer_loss)(wall)</code> gives 0.18. There is no <code>create_graph</code> to forget: a <code>grad</code> inside another <code>grad</code> is always differentiated through. <code>vmap</code> replaces the loop over tasks by one batched calculation. In <a href={jax}>JAX</a> the lines look almost the same, and our run gave 0.18 there too.</Prose>
<Prose>Two traps become hard to fall into: the forgotten record, as long as the framework’s own <code>grad</code> is used inside as well, and the overwritten start. The others stay, and a few new ones come:</Prose>
<Table caption="The jam kitchen with functions. PyTorch 2.6.0 and JAX 0.7.2, run here" headings={['What you write', 'What happens']} rows={[
 ['torch.autograd.grad for the inner slope, inside the outer grad', 'silent, −0.60'],
 ['.detach() or no_grad around the inner slope; stop_gradient in JAX', 'silent, −0.60'],
 ['net(x) in place of functional_call(net, w, (x,)) in the inner loss', 'silent, −2.00: the inner slope is 0, because net(x) never looks at w'],
 ['w -= step, into the start', 'refused. Through .data it is refused too, but only after the start had become 6.8'],
 ['one dictionary of running averages for all tasks', 'silent in a plain loop; refused under vmap'],
 ['dropout under vmap', 'refused, until you say whether tasks share their masks'],
 ['the push in JAX with a hair of 0.00001', '0.203 in place of 0.180: JAX counts in 32 bits unless told otherwise. A hair of 0.001 gives 0.179']]} />
<Prose>Judging the wrong pot, adding up in place of averaging, and passing on a memory are still possible in both. The checks stay.</Prose>
<Prose>What does it cost? We timed one outer step of a small network (two hidden layers of 128 units) for 32 tasks of the same shape. All ways return the same slope up to rounding.</Prose>
<CostFigure />
<Prose>With 32 tasks the batched way took less than half the time of the loops on the processor, and on the card the gap was about tenfold or more. With 4 tasks the processor times overlapped, so no gain is claimed there. The price is memory: 100 MiB on the card against 41 for the loop.</Prose>
<Prose>The loop has a trick of its own. Call <code>.backward()</code> on each task’s loss, divided by the number of tasks, right after it is computed, and its record can be thrown away. The slopes add up to the same mean, and memory no longer grows with the number of tasks: 2.6 MiB. (This is the outer <code>.backward()</code>, where adding up is wanted.) Memory still grows with the number of inner steps; <a href={implicit}>Implicit MAML & iMAML</a> deals with that.</Prose>
<Note>One small network, PyTorch 2.6.0, one RTX 2060 that was shared with other work. Take the order of size, not the digits.</Note>

<H2>{"6. Who looks after the links in a library?"}</H2>
<Prose>Libraries for meta-learning wrap these lines. For each one, ask the same question: who now looks after <em>recorded</em>, <em>new</em> and <em>fresh</em>? None of the three is installed here. What follows was <strong>read in their source code on 26 December 2026 and not run</strong>. The short examples are written after the authors’ own.</Prose>
<Prose><strong>learn2learn 0.2.0</strong> gives you a copy for each task.</Prose>
<CodeBlock language="python" filename="learn2learn 0.2.0 (not run here)">{`maml = l2l.algorithms.MAML(net, lr=0.1)
for trial_x, trial_y, big_x, big_y in tasks:
    learner = maml.clone()                                  # new and fresh
    learner.adapt(miss(learner(trial_x), trial_y))          # recorded, unless first_order=True
    (miss(learner(big_x), big_y) / len(tasks)).backward()`}</CodeBlock>
<Prose>All three links sit in <code>clone</code> and <code>adapt</code>. One thing is easy to miss. The documentation says that parameters and buffers (stored numbers that are not trained, such as running averages; see <a href={pytorch}>PyTorch</a>) are cloned. In version 0.2.0 (<code>utils/__init__.py</code>, <code>clone_module</code>) a buffer is cloned only if it needs a slope. Running averages need none, so all tasks share them. While you judge in training mode this changes no prediction. It matters when you switch to evaluation mode.</Prose>
<Prose><strong>higher 0.2.1</strong> turns an ordinary PyTorch optimiser into one that can be differentiated.</Prose>
<CodeBlock language="python" filename="higher 0.2.1 (not run here)">{`inner = torch.optim.SGD(net.parameters(), lr=0.1)
for trial_x, trial_y, big_x, big_y in tasks:
    with higher.innerloop_ctx(net, inner, copy_initial_weights=False) as (learner, steps):
        steps.step(miss(learner(trial_x), trial_y))
        (miss(learner(big_x), big_y) / len(tasks)).backward()`}</CodeBlock>
<Prose><em>New</em> and <em>fresh</em> come with the <code>with</code> block: weights, optimiser memory and running averages are copied at its beginning. <em>Recorded</em> hangs on one argument. By default <code>copy_initial_weights</code> is <code>True</code>, and then the start is not part of the record and gets no slope. For MAML it has to be <code>False</code>, the setting the documentation points to for MAML.</Prose>
<Prose><strong>TorchOpt 0.7.3</strong> writes the adapted weights into your network, and you put the start back.</Prose>
<CodeBlock language="python" filename="TorchOpt 0.7.3 (not run here)">{`inner = torchopt.MetaSGD(net, lr=0.1)
start = torchopt.extract_state_dict(net, by='reference', detach_buffers=True)
memory = torchopt.extract_state_dict(inner, by='reference')
losses = []
for trial_x, trial_y, big_x, big_y in tasks:
    inner.step(miss(net(trial_x), trial_y))                 # recorded and new
    losses.append(miss(net(big_x), big_y))
    torchopt.recover_state_dict(net, start)                 # fresh: this is your job
    torchopt.recover_state_dict(inner, memory)
torch.stack(losses).mean().backward()`}</CodeBlock>
<Prose>Leave out the two lines at the end of the loop, and each task goes on from the last one. <code>detach_buffers=True</code>, which the authors’ example passes, stores a separate copy of the running averages.</Prose>
<Prose>So a library does not remove the links. It moves them: into a call, an argument, a pair of lines. Run the five checks on a library too.</Prose>
<Prose>So what else do the libraries bring?</Prose>
<Table caption="What is left for a library to do" headings={['You need', 'A few lines of your own', 'A library']} rows={[
 ['MAML with plain inner steps', 'the dozen lines of section 2, or torch.func', 'saves little'],
 ['an inner optimiser with memory, such as Adam, with slopes through its memory', 'possible: write the update without overwriting, and carry the memory along', 'higher, TorchOpt; in JAX, Optax, whose memory is an ordinary argument'],
 ['the slope from the end point alone, for long inner training', <>your own solver, see <a href={implicit}>Implicit MAML & iMAML</a></>, 'TorchOpt offers implicit slopes'],
 ['a dealer of N-way K-shot tasks', <>a few lines, see <a href={shots}>Few-Shot Learning & N-Way K-Shot Setup</a></>, 'learn2learn (NWays, KShots), also with published collections; EasyFSL, last release September 2023']]} />
<Prose>PyTorch’s own optimisers have a flag <code>differentiable=True</code>. It records the step, but the step still overwrites weights that the way back needs. For a single number our run gave the right slope; for a network with two layers and Adam it stopped with an error.</Prose>

<H2>{"7. Is the library still looked after?"}</H2>
<Prose>A library stands on another library that keeps changing. Before you build on one, look at five things: the last release, the last change to the code, the versions it declares, a banner that says “archived”, and the newest open issue about installing it.</Prose>
<Table caption="Looked up on 26 December 2026 on PyPI and GitHub" headings={['Package', 'Last release', 'Last change on the main branch', 'What it declares']} rows={[
 ['PyTorch (torch.func)', '2.16.0, 17 Dec 2026', '25 Dec 2026', 'Python 3.11 or later; torch.func is marked beta'],
 ['JAX, with Optax', '0.12.2, 21 Dec 2026; Optax 0.2.9, 11 Nov 2026', '25 Dec 2026; Optax 23 Dec 2026', 'Python 3.12 or later; Optax 3.10 or later'],
 ['TorchOpt', '0.7.3, 10 Nov 2023', '2 Jul 2024', 'Python 3.8 or later, torch 1.13 or later; compiled for Python 3.8 to 3.11'],
 ['learn2learn', '0.2.0, 3 Jun 2023', '3 Jul 2023', 'no Python version; an open issue of March 2025 reports that it does not install with Python 3.11 on Colab'],
 ['higher', '0.2.1, 14 Jul 2020', '26 Oct 2021', 'archived by its owners on 31 Oct 2023'],
 ['Torchmeta', '1.8.0, 20 Sep 2021', '20 Sep 2021', 'torch below 1.10']]} />
<Prose>What follows from an old date? Not that the library is broken. We did not try. It follows that nobody has promised that it works with the PyTorch you have. (The older name <code>functorch</code> lives on as <code>torch.func</code>.)</Prose>

<H2>{"8. A few lines or a library?"}</H2>
<Prose>Back to the jam kitchen. The nephew does not need a library. He adds <code>create_graph=True</code>, and the slope changes from −0.60 to +0.18: the number on the wall goes down. He also keeps the two farms as a test, so that the next change to the program has to print 0.18 again.</Prose>
<Table caption="Where to start" headings={['Your case', 'Start with', 'And check']} rows={[
 ['plain inner steps, few tasks', 'the dozen lines with torch.autograd.grad', 'the number by hand, then the five checks'],
 ['plain inner steps, many tasks of one shape', 'torch.func or JAX with vmap', 'functional_call everywhere; memory'],
 ['memory is short', 'the loop, with .backward() after each task', 'divide by the number of tasks'],
 ['inner Adam or momentum', 'Optax in JAX; TorchOpt if its versions fit yours', 'the order of the tasks'],
 ['an old paper to repeat', 'the library that it used, with its old versions, in an environment of its own', 'all five, once']]} />
<Prose>In short: a falling loss clears nothing. One of our wrong programs, the one that carried its memory over, more than halved its own loss in all three runs, while the right loss improved far less than the right program’s and in one run grew. Another, judged on the trial fruit, ended within 0.09 of the right program in every run, ahead in two of three; three runs do not settle which is better. For plain MAML a few lines are enough, and they are easier to test than a library. A library earns its place with optimisers that remember, slopes from the end point, and ready tasks. Test both.</Prose>

<section className="lesson-ending" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Four colleagues"}</H3>
<Prose>Two other farms, wall 6, <M>{"\\alpha=0.1"}</M>. Farm A: trial pot 1 kg, big pot 1 kg, needs 9. Farm B: trial pot 2 kg, big pot 3 kg, needs 5. Four programs print the slopes 0.405, 1.35, −0.495 and 2.16. Which one is right? What did each of the others do?</Prose>
<details><summary>Hint</summary><Prose>Work out <M>{"\\phi"}</M>, <M>{"v"}</M> and the share for both farms first. For the last number, let farm B start where farm A stopped.</Prose></details>
<details><summary>Solution</summary><Prose>Farm A: slope −3, corrected 6.3, <M>{"v=-2.7"}</M>, share 0.9, so −2.43. Farm B: slope 4, corrected 5.6, <M>{"v=9\\cdot0.6=5.4"}</M>, share 0.6, so 3.24. The mean is <strong>0.405</strong>: right.</Prose><Prose>1.35 = (−2.7 + 5.4)/2: the shares are missing, so the inner slope was not recorded. −0.495: farm B judged on its trial pot, <M>{"v=4\\cdot0.6=2.4"}</M>, felt 1.44, and (−2.43 + 1.44)/2.</Prose><Prose>2.16: the start was overwritten, which does two things. Farm B starts from 6.3: slope 5.2, corrected 5.78, <M>{"v=7.02"}</M>. And the shares are gone: (−2.7 + 7.02)/2 = 2.16.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A slope for the step size"}</H3>
<Prose>The program is to learn <M>{"\\alpha"}</M> as well, as in <a href={anil}>Meta-SGD</a>. For the two farms of the lesson, at 6 and <M>{"\\alpha=0.1"}</M>, find the slope of the mean miss with respect to <M>{"\\alpha"}</M> by hand. Which of these two mistakes would this second number notice: the inner slope not recorded, or the wrong pot judged?</Prose>
<details><summary>Hint</summary><Prose>The corrected number is <M>{"\\theta-\\alpha s_i"}</M>, with <M>{"s_i"}</M> the slope at the trial pot. How does it move with <M>{"\\alpha"}</M>?</Prose></details>
<details><summary>Solution</summary><Prose>It moves by <M>{"-s_i"}</M>, so each farm contributes <M>{"-s_i v_i"}</M>: 8 · (−4.8) = −38.4 and −1 · 3.6 = −3.6. The mean is −21: a larger step would help.</Prose><Prose>The missing record is <em>not</em> noticed. <M>{"\\alpha"}</M> multiplies the slope from outside, and the slope as a plain number is all that is needed: still −21. The wrong pot is noticed: the sweet farm’s trial pot has slope 0.9, and the mean becomes −19.65. One number tests one path.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Read the log, find the faults"}</H3>
<Prose>A colleague ran the five checks on this function, with 4 tasks, each with 8 trial and 8 judged examples. The log says: push, asking twice and order are fine; exchanging the company changes a prediction by as much as 0.08; shifting the judged answers gives 1.000. Find the two faults. With how many tasks would the fifth check have been silent?</Prose>
<CodeBlock language="python" filename="colleague.py">{`import torch

def outer_loss(theta, tasks, predict, alpha):
    total = 0
    for trial_x, trial_y, big_x, big_y in tasks:
        fruit = torch.cat([trial_x, big_x])
        centre, spread = fruit.mean(0), fruit.std(0)
        trial_x, big_x = (trial_x - centre) / spread, (big_x - centre) / spread
        loss = ((predict(theta, trial_x) - trial_y) ** 2).mean()
        slope = torch.autograd.grad(loss, theta, create_graph=True)
        w = [p - alpha * g for p, g in zip(theta, slope)]
        total = total + ((predict(w, big_x) - big_y) ** 2).mean() / len(big_x)
    return total`}</CodeBlock>
<details><summary>Hint</summary><Prose>The log says that the judged answers are read, but with half of their proper weight. And a prediction leans on its neighbours although there is no batch normalisation. What else looks at several examples at once?</Prose></details>
<details><summary>Solution</summary><Prose>(1) The last line of the loop divides by the number of judged examples, 8, and not by the number of tasks, 4. The mean over examples was already taken. Each task adds 2/8 to the fifth check, and four tasks give 1. With 8 tasks the two numbers agree by chance, and the check prints 2. So test with sizes that differ.</Prose><Prose>(2) Centre and spread are computed from trial <em>and</em> judged fruit. The judged answers stay hidden, so the shift does not notice, but each prediction depends on the other judged examples. In use, the big pots come later. Compute both from the trial examples alone:</Prose><CodeBlock language="python" filename="the two repaired lines">{`centre, spread = trial_x.mean(0), trial_x.std(0)
total = total + ((predict(w, big_x) - big_y) ** 2).mean() / len(tasks)`}</CodeBlock><Prose>We ran both versions: the repaired one passes all five checks.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Read a manual"}</H3>
<Prose>The manual of an invented library says: “<code>copy()</code> gives every task its own weights. Buffers are passed by reference. A copy starts without a history unless <code>keep_history</code> is set. The optimiser’s state belongs to the trainer object until <code>reset()</code> is called.” For each sentence: which link does it concern, what could go wrong, and which check would show it?</Prose>
<details><summary>Hint</summary><Prose>“Reference”, “history” and “until” are the words to stop at.</Prose></details>
<details><summary>Solution</summary><Prose>Own weights: <em>new</em>. If it is true, asking twice finds the start untouched. Buffers by reference: <em>fresh</em>. Running averages are shared; asking twice shows that stored numbers have moved, and in evaluation mode the order matters too. No history: <em>recorded</em>. The start gets no slope at all, or a wrong one; the push shows it, and so does the number by hand. State until <code>reset()</code>: <em>fresh</em>. Momentum runs on from task to task and from call to call; the order and asking twice show it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Choose"}</H3>
<Prose>A few lines or a library, and why? (a) One plain inner step, 40 tasks with ten examples each, a card with plenty of memory. (b) Twenty inner steps of Adam, and the slope has to pass through all of them; your project runs on last month’s PyTorch. (c) <a href={topic('prototypical-networks')}>Prototypical Networks</a>: class means, no inner step.</Prose>
<details><summary>Hint</summary><Prose>Which of the three links does each project need at all?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A few lines with <code>torch.func</code> and <code>vmap</code>: equal shapes, many small tasks. Put the number by hand beside it.</Prose><Prose>(b) The hard part is Adam’s memory. Either write Adam’s update without overwriting, with its two memories as arguments, and test the order of tasks; or use Optax if the project may move to JAX. TorchOpt was made for this, but its last release is of 2023: try installing it in a separate environment and run the five checks before you rely on it. </Prose><Prose>(c) Neither. Nothing is adapted by slopes, so there is no link to look after: ordinary training. The shift and the company are still worth asking.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Is it alive?"}</H3>
<Prose>Of an invented package you find: last release 30 months ago; last change to the code 3 weeks ago, on a branch that is not the main one; “torch &gt;= 2.0” without an upper limit; no banner; the newest issue, “fails with the current PyTorch”, has 14 thumbs up and no answer. What do you conclude, and what do you do next?</Prose>
<details><summary>Hint</summary><Prose>Which of these facts is a promise, and which only the absence of a warning?</Prose></details>
<details><summary>Solution</summary><Prose>“torch &gt;= 2.0” says what was true 30 months ago, not that today’s version was tested. A side branch reaches nobody who installs the release. The unanswered issue is the strongest sign, but no proof for your case: read it, and try the package in a separate environment with your number by hand. If you need only plain inner steps, do without it.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://docs.pytorch.org/docs/2.16/func.html">PyTorch: torch.func</a>. The functions of section 5, with the inner loop of MAML among the uses it names.</li>
<li><a href="https://github.com/facebookresearch/higher/blob/main/examples/maml-omniglot.py">MAML on Omniglot in higher</a> and <a href="https://github.com/metaopt/torchopt/blob/v0.7.3/examples/few-shot/maml_omniglot.py">the same in TorchOpt</a>. Look for the three links in both.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Opened on 26 December 2026. Of the three papers only the summaries were read.</Prose>
<ul><li>learn2learn 0.2.0: <a href="https://github.com/learnables/learn2learn/blob/v0.2.0/learn2learn/algorithms/maml.py">maml.py</a>, <a href="https://github.com/learnables/learn2learn/blob/v0.2.0/learn2learn/utils/__init__.py">utils/__init__.py</a>; <a href="https://github.com/learnables/learn2learn/issues/433">issue 433</a>; Arnold and colleagues (2020), <a href="https://arxiv.org/abs/2008.12284">arXiv 2008.12284</a>.</li>
<li>higher: <a href="https://higher.readthedocs.io/en/latest/toplevel.html">documentation of innerloop_ctx</a>, <a href="https://github.com/facebookresearch/higher/blob/main/higher/patch.py">patch.py</a>; Grefenstette and colleagues (2019), <a href="https://arxiv.org/abs/1910.01727">arXiv 1910.01727</a>.</li>
<li>TorchOpt 0.7.3: <a href="https://github.com/metaopt/torchopt/blob/v0.7.3/torchopt/utils.py">utils.py</a>, <a href="https://torchopt.readthedocs.io/en/latest/explicit_diff/explicit_diff.html">explicit differentiation</a>; Ren and colleagues (2022), <a href="https://arxiv.org/abs/2211.06934">arXiv 2211.06934</a>.</li>
<li>PyTorch 2.16: <a href="https://docs.pytorch.org/docs/2.16/generated/torch.func.functional_call.html">functional_call</a>, <a href="https://docs.pytorch.org/docs/2.16/func.batch_norm.html">batch normalisation under vmap</a>, <a href="https://docs.pytorch.org/docs/2.16/func.ux_limitations.html">limits of the transforms</a>, <a href="https://docs.pytorch.org/docs/2.16/generated/torch.optim.SGD.html">the flag differentiable</a>.</li>
<li>Release dates and declared versions: PyPI pages and repositories of the packages.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name the three links of a MAML program; build a task whose outer slope you know by hand; run five checks on a network and say what each can and cannot notice; explain why a falling loss does not clear a program; say that plain MAML needs no library, and when a library pays; and read a library’s source and release page with the same questions.</Prose>
<Prose>Where this leads: <a href={implicit}>Implicit MAML & iMAML</a> needs no record of the inner steps at all. <a href={learned}>Learned Optimizers & Learning to Optimize</a> sends slopes through long inner training. <a href={benchmarks}>Meta-Learning Benchmarks</a> asks which published tasks are worth loading.</Prose>
</section>
</div> };
