import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BowlsFigure, EpisodeFigure, FamilyFigure, PushFigure, RestFigure, SlopeFigure, StepsFigure } from '../../components/lesson-labs/maml-reading-flow/MamlFigures.jsx';
import { CurveLab, DialLab } from '../../components/lesson-labs/maml-reading-flow/MamlLabs.jsx';
import { Table } from '../../components/lesson-labs/maml-reading-flow/MamlShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/maml/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="maml-branch" aria-label={`Deeper branch: ${title}`}><p className="maml-branch-head"><strong>Deeper branch.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="maml-branch-end">End of the deeper branch.</p></section>;
const Note = ({ children }) => <p className="maml-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const formulation = topic('meta-learning-problem-formulation'), episodic = topic('episodic-training'), backprop = topic('backpropagation-automatic-differentiation'), jacobians = topic('matrix-calculus-jacobians'), transfer = topic('transfer-learning-fine-tuning-strategies'), gaussian = topic('gaussian-processes-gp');
const reptile = topic('reptile'), anil = topic('anil-almost-no-inner-loop-meta-sgd'), implicit = topic('implicit-maml-imaml'), libraries = topic('meta-learning-libraries'), nway = topic('few-shot-learning-n-way-k-shot-setup'), pca = topic('pca-dimensionality-reduction'), against = topic('transfer-learning-vs-meta-learning'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines'), policies = topic('meta-reinforcement-learning'), bayesian = topic('bayesian-meta-learning-bmaml-versa'), processes = topic('conditional-neural-processes-cnp-neural-processes'), split = topic('meta-train-meta-test-split');

export const sections = [['1-a-good-start-is-judged-after-the-correction', '1. A good start is judged after the correction'], ['2-follow-the-slope-through-the-step', '2. Follow the slope through the step'], ['3-whom-does-the-start-serve', '3. Whom does the start serve?'], ['4-from-a-dial-to-a-network', '4. From a dial to a network'], ['5-leaving-a-factor-out', '5. Leaving a factor out'], ['6-a-family-of-curves', '6. A family of curves'], ['7-what-the-start-has-learned', '7. What the start has learned'], ['8-should-you-use-it', '8. Should you use it?'], ['9-practice', '9. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'MAML (Model-Agnostic Meta-Learning)', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="maml-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Past and new tasks, support and query examples and the two loops, as in Meta-Learning Problem Formulation; sampling tasks as training items, as in Episodic Training; the chain rule and how a slope travels back through a network, as in Backpropagation & Automatic Differentiation.">Find a start from which a few small corrections go a long way. You will follow a slope back through a correction by hand, do the same for a network, and test the result fairly, also against rivals that need no training loop.</LessonIntro>

<Prose opening="route">For a first pass, leave out section 5 and the other parts marked “Deeper branch”. Practices 2, 4, 5 and 6 fit this route; 1 and 3 need section 5.</Prose>

<Prose>You are the spare barista for two cafes. Each morning a message tells you which of them needs you. Every grinder has a dial from 0 to 12, and all grinders are set the evening before, so the setting must be the same whichever cafe calls. In the morning you taste one cup, correct the dial once, and open the doors. Harbour is best at 2 and very fussy. Hill is best at 8 and more patient. Where should the dial stand when you walk in? “In between, but nearer to the fussy one” sounds right. It is the wrong place.</Prose>

<H2>{"1. A good start is judged after the correction"}</H2>
<Prose>Let us put numbers on it. (The cafes are made up.) Displeasure grows with the square of the distance from the best dial: <M>{"\\tfrac12\\,a\\,(\\text{dial}-c)^2"}</M>. Here <M>{"c"}</M> is the best dial and <M>{"a"}</M> the sensitivity, 1.6 at Harbour and 0.4 at Hill. Both cafes call equally often.</Prose>
<Prose>Your correction follows your tongue. The faster the coffee gets worse as the dial turns, the further you turn back: you move by 0.5 times the slope of the displeasure. That is one step of gradient descent with step size <M>{"\\alpha = 0.5"}</M>.</Prose>
<BowlsFigure />
<Prose>The first start, 3.2, has the lowest mean displeasure of all places <em>before</em> the correction. The second, 6.8, looks foolish: Harbour would throw the coffee out. But look where the arrows end. At Harbour one correction repairs nearly everything, from either start. At Hill a correction hardly moves the dial, so there the start decides. After the correction the foolish start is three times better, 0.46 against 1.50.</Prose>
<Prose>Nobody drinks the coffee before the correction. So the start should be judged after it. We found 6.8 by trying. How could a program find it?</Prose>

<H2>{"2. Follow the slope through the step"}</H2>
<Prose>By gradient descent again, on another quantity: the displeasure after the correction, as a function of the start. For that we need its slope. If the start moves a little, how much does the displeasure <em>after</em> the correction change?</Prose>
<Prose>Take the start 4 and follow it down through both cafes, then back.</Prose>
<SlopeFigure />
<Prose>Read the Hill column. At 4 the slope is 0.4 · (4 − 8) = −1.6. The correction moves the dial by 0.5 · 1.6 = 0.8, to 4.8. There the slope is still −1.28: more would be better.</Prose>
<Prose>Now back. Raise the start by a hair. The corrected dial does not rise by a whole hair, because a start nearer to 8 gets a smaller correction. It rises by <M>{"1 - \\alpha a = 1 - 0.5\\cdot 0.4 = 0.8"}</M> of a hair. So seen from the start, the slope is 0.8 · (−1.28) = −1.024.</Prose>
<Prose>At Harbour the correction wipes out most of any change of the start: only 0.2 of it survives. Harbour still has a slope of 0.64, but the start feels just 0.128 of it. The mean over both cafes is −0.448, and the start moves <strong>up</strong>, to 4.448.</Prose>
<Prose>Somebody who ignores the correction would average the slopes at 4 itself, 3.2 and −1.6. That gives +0.8, and the start would move <strong>down</strong>. The two ways of training disagree about the direction.</Prose>
<Prose>In symbols: <M>{"\\theta"}</M> is the start, shared by all tasks. <M>{"\\phi_i"}</M> is the setting adapted to task <M>{"i"}</M>. The <strong>inner step</strong> has step size <M>{"\\alpha"}</M>, the <strong>outer step</strong> has step size <M>{"\\eta"}</M> (here 1). <M>{"\\mathcal{L}_i"}</M> is the loss of task <M>{"i"}</M>.</Prose>
<Equation>{"\\begin{aligned}\\text{inner step:}\\quad&\\phi_i=\\theta-\\alpha\\,\\mathcal{L}_i'(\\theta)\\\\\\text{outer slope:}\\quad&\\underbrace{(1-\\alpha\\,a_i)}_{\\text{what survives}}\\cdot\\underbrace{\\mathcal{L}_i'(\\phi_i)}_{\\text{slope after}}\\\\\\text{outer step:}\\quad&\\theta\\leftarrow\\theta-\\eta\\cdot\\text{mean slope}\\end{aligned}"}</Equation>
<Prose>This is <strong>MAML</strong>, model-agnostic meta-learning (Finn, Abbeel and Levine, 2017). “Model-agnostic” says that it asks only for a model trained by gradient steps. In the paper the adapted setting is <M>{"\\theta_i'"}</M> and the outer step size is <M>{"\\beta"}</M>.</Prose>
<Program file="dial.py" />
<Output file="dial.py: output">{`start 4, step size 0.5   slope   after  slope there  factor  felt at the start
Harbour                   3.20    2.40         0.64    0.20              0.128
Hill                     -1.60    4.80        -1.28    0.80             -1.024
outer slope by hand -0.448, by PyTorch -0.448; joint training 0.800
after 1, 2, 5, 10, 20 outer steps: 4.448 4.824 5.629 6.310 6.714

step size 0.5     rests at   before    after one correction
joint                 3.20     2.88       1.498
first-order           5.00     4.50       0.720
maml                  6.80     9.36       0.461

step size 0.7     rests at   before    after one correction
joint                 3.20     2.88       1.203
first-order          20.00   144.00       9.331
maml                  7.40    11.70       0.187

joint start with its own best step size 1: 1.037
step size 0.625: MAML rests at 8.0, displeasure 0.000`}</Output>
<Prose>The dial climbs from 4 to 6.71 in twenty outer steps. Where will it stop, and why there?</Prose>

<H2>{"3. Whom does the start serve?"}</H2>
<Prose>It stops where the pulls of the two cafes cancel. Joint training adds up the losses of all tasks and knows no correction, so a cafe pulls with its sensitivity <M>{"a_i"}</M>. In MAML the pull is weaker, for two reasons that both come from the correction. The distance to the best dial has shrunk to the share <M>{"1-\\alpha a_i"}</M> that survives. And only that share of the slope comes back to the start. So the factor counts twice:</Prose>
<Table caption="The pull of each cafe with step size 0.5, and the balance point" headings={['Training', 'Pull', 'Harbour : Hill', 'Rests at', 'Displeasure after the correction']} rows={[['joint', <M>{"a_i"}</M>, '1.6 : 0.4', '3.2', '1.498'], ['MAML', <M>{"a_i\\,(1-\\alpha a_i)^2"}</M>, '0.064 : 0.256', '6.8', '0.461']]} />
<Prose>The balance point is the average of the best dials, weighted with the pulls: (0.064 · 2 + 0.256 · 8)/0.32 = 6.8.</Prose>
<Prose>So the start serves the task that a correction repairs <em>slowly</em>. Harbour, the fussy one, looks after itself. Our intuition had it the wrong way round, because it judged before the correction. Collins, Mokhtari and Shakkottai and also Gao and Sener have worked out such weighted averages for whole families of linear problems.</Prose>
<Prose>Does the correction always change the best start? Set the step size to 0 in the lab. Then go back to 0.5 and give Hill the same sensitivity as Harbour, 1.6.</Prose>
<DialLab />
<Prose>Both changes bring the two marks together. Without a correction MAML <em>is</em> joint training. And if a correction repairs every task equally fast, the factor is the same for all and cancels from the average. In the family of walkers in <a href={formulation}>Meta-Learning Problem Formulation</a> all tasks share one factor, so both ways of training would choose the same start there. What makes MAML’s start special is that tasks bend differently.</Prose>
<Prose>Is the comparison fair? The step size 0.5 might suit MAML only. The joint start does best with step size 1, and then keeps a displeasure of 1.037, still more than 0.461. If MAML may choose too, it takes 0.625, moves the start to 8 and gets to 0: that step repairs Harbour exactly, and Hill needs nothing. Such a clean zero is possible because there are only two tasks. (In the lab, step size 0.625 with Hill at 1.6 is a curious case: the correction repairs both cafes exactly, and the start no longer matters.)</Prose>
<FlowCheck prompt="A third cafe is so sensitive that one correction with step size 0.5 lands exactly on its best dial. How strongly does it pull on MAML’s start?"><Prose>Not at all. Nothing of the start survives the correction, so the start is free to serve the others. Joint training would let this cafe pull hardest of all.</Prose></FlowCheck>
<Prose>A dial has one slope, and we knew each cafe’s whole curve. A network has thousands of weights and sees a few examples of its task. What changes?</Prose>

<H2>{"4. From a dial to a network"}</H2>
<Prose>Two things. First, a task now comes as examples. The <strong>support set</strong> <M>{"S_i"}</M> is what the learner adapts on, the <strong>query set</strong> <M>{"Q_i"}</M> what the adapted learner is scored on. The inner step uses support examples, the outer loss uses query examples. Why that split matters is worked out in <a href={formulation}>Meta-Learning Problem Formulation</a>, and how to sample such episodes in <a href={episodic}>Episodic Training</a>.</Prose>
<EpisodeFigure />
<Prose>Second, there are many slopes. The number <M>{"a_i"}</M>, how fast the slope changes with the dial, becomes a matrix <M>{"H_i"}</M>: how fast each slope changes with each weight, the <strong>Hessian</strong> of the support loss at <M>{"\\theta"}</M>. Write <M>{"v_i"}</M> for the slope of the query loss at <M>{"\\phi_i"}</M>, and <M>{"I"}</M> for the matrix that changes nothing (the identity).</Prose>
<Equation>{"\\begin{aligned}\\phi_i&=\\theta-\\alpha\\,\\nabla\\mathcal{L}_i(\\theta;S_i)\\\\\\text{outer slope}&=\\underbrace{(I-\\alpha H_i)}_{\\text{support data}}\\;\\underbrace{v_i}_{\\text{query data}}\\end{aligned}"}</Equation>
<Prose>It is the formula of the cafes: the slope after the step, times what survives of a change of the start. It needs a support loss whose slope itself has a slope at <M>{"\\theta"}</M>. With ReLU that holds except at the kinks.</Prose>
<Prose>For a million weights <M>{"H_i"}</M> would have a million million entries. We never write it down. Multiply out: <M>{"(I-\\alpha H_i)v_i = v_i-\\alpha\\,H_iv_i"}</M>. The product <M>{"H_iv_i"}</M> is one list of numbers, and it comes from sending a slope back through the computation of a slope (<a href={jacobians}>Matrix Calculus & Jacobians</a> and <a href={backprop}>Backpropagation & Automatic Differentiation</a> show how). In PyTorch that takes one option, <code>create_graph=True</code>, which records the inner slope so that it can be differentiated again.</Prose>
<CodeBlock language="python" filename="one_outer_step.py">{`import torch

def one_outer_step(theta, loss, tasks, alpha, eta):
    """theta: list of weights that require gradients. tasks: list of (support, query)."""
    total = 0
    for support, query in tasks:
        slopes = torch.autograd.grad(loss(theta, support), theta, create_graph=True)
        phi = [w - alpha * g for w, g in zip(theta, slopes)]   # new tensors: theta stays
        total = total + loss(phi, query)                       # judged after the correction
    outer = torch.autograd.grad(total / len(tasks), theta)     # back through the step
    with torch.no_grad():
        for w, g in zip(theta, outer):
            w -= eta * g`}</CodeBlock>
<Prose>Training repeats this with fresh tasks. The number of tasks in one outer step is the meta-batch <M>{"M"}</M>. For a new task only the inner step remains: start at <M>{"\\theta"}</M>, take the step (or several) on the few examples, done. Nothing goes back into <M>{"\\theta"}</M>.</Prose>
<Prose>The function agrees with the hand calculation: with the two cafes as tasks, start 4, <M>{"\\alpha=0.5"}</M> and <M>{"\\eta=1"}</M> it moves the start to 4.448. On a network, PyTorch’s function transforms give the same slope as our own program:</Prose>
<Program file="maml_torch_func.py" />
<Output file="maml_torch_func.py: output">{`25 tasks, 10 + 10 points, 1,761 weights
largest difference between the two outer slopes is below 1e-12: True`}</Output>
<Branch title="several inner steps" next="5. Leaving a factor out">
<H3>{"Several inner steps"}</H3>
<Prose>With <M>{"J"}</M> inner steps each step has its own factor, and the slope passes them all on its way back:</Prose>
<Equation>{"(I-\\alpha H_{i,0})\\cdots(I-\\alpha H_{i,J-1})\\;v_i"}</Equation>
<Prose>Here <M>{"H_{i,j}"}</M> is the Hessian after <M>{"j"}</M> steps, and <M>{"v_i"}</M> is taken after the last one. On the dial all factors are equal, and the pull becomes <M>{"a_i(1-\\alpha a_i)^{2J}"}</M>. A cafe that corrects itself quickly soon has no say at all.</Prose>
<Prose>All <M>{"J"}</M> computations must be kept until the slope has passed them. So memory grows in proportion to <M>{"J"}</M>. <a href={implicit}>Implicit MAML & iMAML</a> gets an outer slope without that chain.</Prose>
</Branch>
<Prose>The way back through the step costs an extra backward pass and memory. Is it worth it, or could the factor simply be left out? That version has a name, the <strong>first-order version</strong>, and we will test it beside MAML.</Prose>

<H2>{"5. Leaving a factor out"}</H2>
<Branch title="the first-order version" next="6. A family of curves">
<Prose>The first-order version sets <M>{"I-\\alpha H_i"}</M> to <M>{"I"}</M>. It adapts as before, takes the slope <M>{"v_i"}</M> at the adapted weights, and applies it to the start as if the correction had passed on every change in full. In code, <code>create_graph=True</code> disappears.</Prose>
<Prose>At the cafes the pull was <M>{"a_i(1-\\alpha a_i)^2"}</M>: one factor for the shorter distance, one for the way back. The first-order version drops the second.</Prose>
<RestFigure />
<Prose>With step size 0.5 the pulls are 0.32 and 0.32, and it rests at 5. That is neither joint training nor MAML, and it leaves a displeasure of 0.72. It is not a noisy MAML that gets there in the end. It has another goal. (Fallah, Mokhtari and Ozdaglar show the same with quadratic losses in general.)</Prose>
<Prose>With step size 0.7 it fails altogether. Harbour’s factor is now 1 − 0.7 · 1.6 = −0.12: the correction jumps a little past the best dial. MAML squares the factor, so the sign does not matter. The first-order version does not square it. Harbour’s pull becomes negative, it pushes the start <em>away</em>, and the balance point lies at 20, off the dial. There the displeasure after the correction is 9.33, worse than the joint start’s 1.20.</Prose>
<Prose>So why use it? It is cheaper: the 2017 paper reports about 33% faster network computation without the extra backward pass. And there it cost next to nothing. On miniImageNet, a set of small photographs, each task had five classes to choose from (“5-way”, see <a href={nway}>Few-Shot Learning & N-Way K-Shot Setup</a>). There it scored 48.07% and 63.15% with one and five examples for each class, MAML 48.70% and 63.11%. It is not always so close: on Omniglot, handwritten characters, with twenty classes and one example of each Nichol, Achiam and Schulman list 89.4% against 95.8%.</Prose>
<Prose>On the dial we can calculate what the factor is worth. For a network we must measure it. <a href={reptile}>Reptile</a> goes a step further and does without the split into support and query as well.</Prose>
</Branch>

<H2>{"6. A family of curves"}</H2>
<Prose>Now a task is a curve, <M>{"y = A\\sin(x-b)"}</M>. The height <M>{"A"}</M> lies between 0.1 and 5, the shift <M>{"b"}</M> between 0 and <M>{"\\pi"}</M>, and <M>{"x"}</M> between −5 and 5. These are the sine tasks of the 2017 paper. A learner sees <M>{"K"}</M> points of a new curve, 5 or 10, and must draw all of it. (There are no classes here, so <M>{"K"}</M> counts points for each task.) A learner is not told that the curves are sines.</Prose>
<FamilyFigure />
<Prose>The dashed line is the average of all curves, <M>{"-1.623\\cos x"}</M>. If you must draw something before you see a point, it is the best choice. So joint training, which looks for one network that suits all curves at once, heads for this line.</Prose>
<Prose>The network has one input, two layers of 40 ReLU units and one output, 1,761 weights in all. Who competes?</Prose>
<ul><li><strong>MAML</strong>, trained for one inner step on 10 points and scored on 10 others, with <M>{"\\alpha = 0.01"}</M>.</li>
<li>Its <strong>first-order version</strong>, the same without the factor.</li>
<li><strong>Joint training</strong>: the same network, trained on the same past tasks and all 20 points of each. On a new curve it takes the same number of gradient steps as MAML. This is the usual “train on everything, then fine-tune” (<a href={transfer}>Transfer Learning & Fine-Tuning</a>).</li>
<li><strong>From scratch</strong>: an untrained network with the same steps.</li></ul>
<Prose>And two rivals without any network, because a method should be asked whether something simpler does the job:</Prose>
<ul><li><strong>The smooth curve</strong> goes through the points and falls back to the average curve where there are none. We gave it the exact average. How quickly it falls back is one number, chosen on validation tasks. It is the mean of a <a href={gaussian}>Gaussian process</a>.</li>
<li><strong>The learned curves.</strong> Look at the past tasks and ask for a few curves whose mixtures come close to all of them. (They are the directions in which the tasks vary most, as in <a href={pca}>PCA</a>.) On a new curve only the weights of the mixture are fitted, by least squares. Nobody tells this rival about sines either. (We added it after our first trials, before the new tasks were opened.)</li></ul>
<Prose>One thing in advance: in these worlds a simple rival wins. The sine tasks show what MAML changes in a network, not that it is the best learner.</Prose>
<Prose>The rules were fixed before the result was known. Every learner chose its settings on 600 validation tasks, also its own step size for each number of points and steps. Then all were scored once on 600 new tasks. The score is the squared error, averaged over 101 places on <M>{"x"}</M>. The networks were trained ten times from different random starts, each time on 375,000 past tasks (25 for each of 15,000 outer steps). Why past, validation and new tasks must not share anything is the subject of <a href={split}>Meta-Train / Meta-Test Split</a>.</Prose>

<H2>{"7. What the start has learned"}</H2>
<Prose>First look at one curve. Go through the steps from 0 to 10. What happens at places without a point?</Prose>
<CurveLab />
<Note>One of the ten runs of each kind: the sixth best with 5 points and 10 steps. Both take steps of 0.01, the step size that suited each of them best for 10 steps.</Note>
<Prose>Before the first step both networks draw nearly the same thing, something close to the average curve. After one step MAML’s curve has already moved as a whole, also where it has no point. Joint training’s curve has moved much less. With more steps it comes closer at the points, but in the gaps it can stay far off. Set 2 shows that best.</Prose>
<Prose>Does that hold for all 600 tasks?</Prose>
<StepsFigure />
<Table caption="Mean squared error on 600 new tasks, mean of ten runs" headings={['Learner', '5 points, 1 step', '5 points, 10 steps', '5 points, 1,000 steps', '10 points, 1 step', '10 points, 10 steps', '10 points, 1,000 steps']} rows={[
  ['MAML', '0.699', '0.344', '0.292', '0.387', '0.111', '0.085'],
  ['first-order', '0.817', '0.386', '0.332', '0.460', '0.126', '0.099'],
  ['joint training', '2.497', '2.122', '1.619', '2.254', '1.269', '0.436'],
  ['from scratch', '4.111', '4.118', '5.977', '4.062', '3.984', '1.414']]} />
<Note>Each cell uses the step size that was best for that learner on the validation tasks. For MAML that was its own 0.01 in every cell. An error above 25 counts as 25: with 5 points and 10 steps that happened in 1 of 6,000 cases for MAML and 0 for joint training. From scratch it happens more often after 1,000 steps on 5 points, 316 times, so there the median says more: 3.44 (mean over the runs), still far behind.</Note>
<Prose>With 5 points and 10 steps, the case we had chosen as the main question, MAML’s error is 0.344 and that of joint training 2.122. The difference is −1.778; its 95% interval over runs is −1.834 to −1.722, and over tasks −1.946 to −1.610. More steps help joint training, but even after 1,000 of them it has not caught up. With 10 points it comes closer: 0.436 against 0.085.</Prose>
<Prose>The first-order version stands at 0.386. It is a little behind MAML here (difference −0.042, interval over runs −0.082 to −0.002). With 5 points and more steps the gap is not settled: after 100 steps the interval over runs is −0.082 to 0.005, after 1,000 steps −0.085 to 0.007, and both contain 0. That is one small network. On miniImageNet, a set of small photographs, the paper’s scores for the two were nearly equal.</Prose>
<Prose>So as a <em>start for gradient steps</em> MAML is far better than joint training here, with the same network, the same past tasks and the same number of steps. Is it also the best way to learn a new curve?</Prose>
<H3>{"Two rivals that take no steps"}</H3>
<Table caption="The rivals without a network, on the same tasks" headings={['Learner', 'Past tasks used', '5 points', '10 points']} rows={[
  ['the average curve, no points used', '—', '2.980', '2.980'],
  ['smooth curve', '600, for one number', '0.692', '0.033'],
  ['learned curves', '100', '0.256', '0.196'],
  ['learned curves', '1,000', '0.025', '0.020'],
  ['learned curves', '10,000', '0.003', '0.002']]} />
<Prose>No. The learned curves beat it by far. From 1,000 past tasks they reach 0.025 with 5 points, where MAML after 10 steps has 0.344 from 375,000. And with 10 points even the smooth curve is ahead, 0.033 against 0.111. With 5 points MAML beats the smooth curve. </Prose>
<Table caption="MAML after 10 steps minus a rival: a minus sign means that MAML has the smaller error" headings={['Rival', 'Points', 'Difference', '95% interval over runs', '95% interval over tasks']} rows={[
  ['learned curves, 1,000 tasks', '5', '0.318', '0.294 to 0.343', '0.284 to 0.353'],
  ['learned curves, 1,000 tasks', '10', '0.092', '0.084 to 0.100', '0.079 to 0.104'],
  ['smooth curve', '5', '−0.349', '−0.375 to −0.322', '−0.436 to −0.261'],
  ['smooth curve', '10', '0.078', '0.070 to 0.086', '0.066 to 0.091']]} />
<Prose>Why do the learned curves win? Because this family is as simple as a family can be. Every <M>{"A\\sin(x-b)"}</M> is a mixture of just two curves, <M>{"\\sin x"}</M> and <M>{"\\cos x"}</M>. Two weights are all there is to find, and five points are plenty for that. The number of curves, two, was chosen on the validation tasks and not told. With only 100 past tasks the two curves are still rough: 0.256 with 5 points and 0.196 with 10. With 10 points MAML is then ahead, though it has seen 375,000 tasks.</Prose>
<Prose>So the sine tasks show well <em>what</em> MAML changes, but they are no argument for using it. The learned curves need a family that is a mixture of a few shapes, and an <M>{"x"}</M> that can be cut into small intervals. MAML needs neither: only a network and gradient steps.</Prose>
<H3>{"Same drawing, different movement"}</H3>
<Prose>Before the first step MAML and joint training draw almost the same curve, and yet one learns much faster. What is different? Push both. Take a single point at <M>{"x = 2"}</M>, ask for one unit more there, and take one step. How does the <em>whole</em> curve move?</Prose>
<PushFigure />
<Note>Change of the curve, divided by its change at x = 2. One run each. Step size 0.01.</Note>
<Prose>A curve of the family that must rise at 2 can only move as a sine wave would. The dashed line shows such a movement: up here, down half a wave further on. MAML’s curve follows it, roughly on the far side and closely near the point. One point tells it something about the whole range. The other two move as well, but not like a wave: joint training lifts nearly the whole range, and the untrained network tilts one side.</Prose>
<Prose>In numbers: push at each of the 101 places in turn, and ask which share of the movement is itself a mixture of sine and cosine. For MAML it is 0.76 to 0.83 over the ten runs, for joint training 0.10 to 0.23, for an untrained network 0.15 to 0.19. The first-order version has 0.75 to 0.81.</Prose>
<Prose>This is the cafes again, with one more twist. With one dial, a better start was another <em>place</em>. A network has very many settings that draw the same curve, and they answer a correction differently. The outer loop picks one among them whose <em>corrections</em> are useful. Joint training never asks about corrections, so it takes whichever it meets.</Prose>
<Branch title="points on one side, and steps that are too large" next="8. Should you use it?">
<H3>{"Points on one side only"}</H3>
<Prose>Put all five points on the left half and score only the right half. MAML after 10 steps has an error of 0.912, joint training 3.810, the smooth curve 2.828. The smooth curve knows nothing about the other half, MAML has an idea of it. The learned curves know it almost exactly: 0.023.</Prose>
<H3>{"A step can be too large to repeat"}</H3>
<Prose>MAML was trained for one step of 0.01. What if somebody takes ten steps of 0.02? Then in 393 of 6,000 cases (600 tasks, ten runs, 5 points) the error reaches our limit of 25: the steps overshoot further each time, and the curve runs away. For joint training it is 1 case. So the start that reacts strongly to one small step is also the one to be careful with. Choose the step size and the number of steps on validation tasks, for the number of steps that you will really take.</Prose>
<Prose>Training itself can also become unstable in larger networks. Antoniou, Edwards and Storkey show a case in which two of three runs did. Their list of repairs, MAML++, took Omniglot, handwritten characters with twenty classes to choose from (“20-way”, see <a href={nway}>Few-Shot Learning & N-Way K-Shot Setup</a>) and one example of each, from 91.27% (their own rerun of MAML) to 97.65%. We saw no failed training run in this small network.</Prose>
</Branch>

<H2>{"8. Should you use it?"}</H2>
<Prose>First, is the comparison with joint training special to our program? The paper has the same one for sine curves with 5 points. After 1, 5 and 10 steps it lists 0.67, 0.38 and 0.35 for MAML and 2.41, 2.23 and 2.19 for a network trained on all tasks. (Our numbers are not comparable with these digit by digit: other starting weights, fewer outer steps, another scoring grid.)</Prose>
<Prose>Second, does MAML win when the family is less simple? We tried one change, fixed beforehand together with what would count as a win: the waves also differ in speed, <M>{"y = A\\sin(sx-b)"}</M> with <M>{"s"}</M> between 0.5 and 2. Two curves no longer suffice. All rivals got the same search for settings. The rule for a win: after 10 steps MAML’s error must be below that of <em>every</em> rival, and the intervals of each difference, over runs and over tasks, must both lie below 0.</Prose>
<Table caption="Waves of different speed: mean error on 600 new tasks, 10 steps for the networks (five runs)" headings={['Learner', '5 points', '10 points']} rows={[['MAML', '1.559', '0.840'], ['joint training', '2.983', '2.377'], ['smooth curve', '1.616', '0.370'], ['learned curves', '0.952', '0.172']]} />
<Prose>Again MAML is the better start than joint training, and again it is not the best learner: by the rule it does not win, with 5 points or with 10. Eight learned curves still hold 99% of what varies in this family. With 5 points even the gap to the smooth curve is not settled: MAML minus smooth curve lies between −0.125 and 0.012 over runs and between −0.108 and −0.004 over tasks, and the first interval contains 0. We tried no further family. So we can say when the simple rival wins; that MAML wins where no such list exists is plausible, but we have not shown it.</Prose>
<Prose>What follows for a real problem?</Prose>
<ul><li>Do your tasks look like mixtures of a few shapes, with inputs you can lay on a line or a grid? Fit those shapes first.</li>
<li>Are there few past tasks, or can you afford many steps and examples on the new one? Then ordinary pretraining and fine-tuning is the first candidate. Gao and Sener found joint training competitive with MAML, and often better, on reinforcement learning benchmarks, above all with a small budget. <a href={against}>Transfer Learning vs. Meta-Learning</a> takes up this choice.</li>
<li>Do you have many past tasks, inputs such as images for which you know no list of shapes, and room for only a few steps on a new task? Then a learned start is worth testing. Test it against both rivals above, each with its own step size.</li></ul>
<Prose>And whether the new task belongs to the family at all is a question of its own: see <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a>. The idea of this lesson goes beyond curves. <a href={policies}>Meta-Reinforcement Learning</a> uses it for policies, <a href={bayesian}>Bayesian Meta-Learning (BMAML, VERSA)</a> asks how sure the adapted model may be, and <a href={processes}>Conditional Neural Processes (CNP) & Neural Processes</a> adapt to the same sine tasks without any gradient step.</Prose>
<Prose>Back to the grinders. Set them where the coffee will be good <em>after</em> your correction, not where it is best on average before it. That is near Hill, the cafe that one correction can hardly help, and it is found by following the slope back through the correction.</Prose>
<section className="lesson-ending" data-lesson-ending="practice">
<H2>{"9. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two greenhouses — needs section 5"}</H3>
<Prose>Fern house: best heating level 0, sensitivity 1. Orchid house: best level 4, sensitivity 3. The displeasure is <M>{"\\tfrac12 a(\\text{level}-c)^2"}</M> as for the cafes, both houses are equally likely, and you may correct once with step size 0.25. Where do joint training, the first-order version and MAML come to rest, and what displeasure is left after the correction? Then allow two corrections.</Prose>
<details><summary>Hint</summary><Prose>First find the share of the start that survives one correction in each house. Two corrections square it.</Prose></details>
<details><summary>Solution</summary><Prose>The surviving shares are 0.75 and 0.25. Pulls, fern : orchid. Joint 1 : 3, rests at 3. First-order 0.75 : 0.75, rests at 2. MAML 0.5625 : 0.1875, rests at 1.</Prose><Prose>Mean displeasure after the correction: 0.25 · (0.5625 · start² + 0.1875 · (4 − start)²). That gives 1.3125, 0.75 and 0.5625.</Prose><Prose>Two corrections: the first-order pulls are 0.5625 : 0.1875, and it rests at 1. MAML’s are 0.316 : 0.0117, and it rests at 1/7 = 0.14. Joint training stays at 3. The more corrections, the more the start belongs to the slow house.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two factors, two sets of data"}</H3>
<Prose>A model has one weight: <M>{"y = wx"}</M>. The task’s true weight is 3. Start at <M>{"w = 0"}</M>. The support example has <M>{"x = 1"}</M>, the query example <M>{"x = 2"}</M>. The loss is half the squared error, and <M>{"\\alpha = 0.25"}</M>. Find the adapted weight, the slope of the query loss there, the outer slope of MAML and that of the first-order version, which leaves the factor out.</Prose>
<details><summary>Hint</summary><Prose>The slope of the loss at a point <M>{"x"}</M> is <M>{"x^2(w-3)"}</M>. How fast does it change with <M>{"w"}</M>, and which <M>{"x"}</M> belongs in the factor?</Prose></details>
<details><summary>Solution</summary><Prose>Support slope at 0: 1 · (0 − 3) = −3. Adapted weight: 0 + 0.25 · 3 = 0.75. Query slope there: 4 · (0.75 − 3) = −9.</Prose><Prose>The correction was made with the support example, so its curvature 1 goes into the factor: 1 − 0.25 · 1 = 0.75. The outer slope is 0.75 · (−9) = −6.75. Without the factor it is −9.</Prose><Prose>The tempting mistake is to use the query curvature 4. Then the factor would be 0, and training would stand still at a start that is plainly not good.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Where does the shortcut turn round? — needs section 5"}</H3>
<Prose>Take the greenhouses with one correction and raise the step size from 0.25. From which step size on does one house push the first-order start away? From which on does the start run off without end? Where do the first-order version and MAML rest at step size 0.35?</Prose>
<details><summary>Hint</summary><Prose>Write both first-order pulls with <M>{"\\alpha"}</M> left open. The rule comes to rest only while their sum is positive.</Prose></details>
<details><summary>Solution</summary><Prose>The pulls are <M>{"1-\\alpha"}</M> and <M>{"3(1-3\\alpha)"}</M>. The second is negative above <M>{"\\alpha = 1/3"}</M>. The sum is <M>{"4-10\\alpha"}</M>, which is negative above 0.4. From there on every outer step leads further from the balance point.</Prose><Prose>At 0.35 the pulls are 0.65 and −0.15, so it rests at −0.15 · 4/0.5 = −1.2, outside both best levels. MAML’s pulls are 0.4225 and 0.0075, and it rests at 0.07.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Find the faults"}</H3>
<Prose>A colleague calls this function MAML. The loss falls, but the results are poor. It has two faults. Find them, repair them, and write a test for each that the faulty function fails. A loss for the tests: half of <M>{"a(\\theta-c)^2"}</M>, with a pair <M>{"(a, c)"}</M> as data.</Prose>
<CodeBlock language="python" filename="outer_slope.py">{`import torch

def outer_slope(theta, loss, tasks, alpha):
    total, w = 0, theta
    for support, query in tasks:
        slope, = torch.autograd.grad(loss(w, support), w, retain_graph=True)
        w = w - alpha * slope
        total = total + loss(w, query)
    return torch.autograd.grad(total / len(tasks), theta)[0]`}</CodeBlock>
<details><summary>Hint</summary><Prose>For the first fault, compare with a value worked out by hand. For the second, ask what should happen to the outer slope when the tasks are given in another order.</Prose></details>
<details><summary>Solution</summary><Prose>(1) The inner slope is computed without <code>create_graph=True</code>. PyTorch treats it as a constant, and no error appears. (2) <code>w</code> is not set back to <code>theta</code>. The second task starts from the weights adapted to the first.</Prose><CodeBlock language="python" filename="outer_slope_repaired.py">{`import torch

def outer_slope(theta, loss, tasks, alpha):
    total = 0
    for support, query in tasks:
        slope, = torch.autograd.grad(loss(theta, support), theta, create_graph=True)
        phi = theta - alpha * slope
        total = total + loss(phi, query)
    return torch.autograd.grad(total / len(tasks), theta)[0]`}</CodeBlock><CodeBlock language="python" filename="test_outer_slope.py">{`def bowl(w, data):
    a, c = data
    return 0.5 * a * (w - c) ** 2

def slope_at(start, tasks, alpha=0.1):
    return outer_slope(torch.tensor(start, requires_grad=True), bowl, tasks, alpha).item()

def test_slope_passes_through_the_step():
    task = (2.0, 3.0)
    assert abs(slope_at(1.0, [(task, task)]) - (-2.56)) < 1e-5

def test_order_of_tasks_does_not_matter():
    one, two = ((2.0, 3.0), (2.0, 3.0)), ((5.0, -1.0), (5.0, -1.0))
    assert abs(slope_at(1.0, [one, two]) - slope_at(1.0, [two, one])) < 1e-5`}</CodeBlock><Prose>The first test uses a single task, so nothing can be carried over. By hand: the slope at 1 is 2 · (1 − 3) = −4, the adapted weight 1.4, the slope there −3.2, the factor 0.8, so −2.56. The faulty function gives −3.2. The second test only compares two orders.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Judge a report"}</H3>
<Prose>“Forecasting for new shops from their first week of sales. We trained one network with MAML and one on all old shops together. Then both got one gradient step with step size 0.01 on the first week of 40 new shops. Mean error: MAML 3.1, joint training 5.2. MAML is the best way to forecast for a new shop.” Name three checks that are missing, and say for each how it could change the verdict.</Prose>
<details><summary>Hint</summary><Prose>For whom was the step size 0.01 chosen? What else could a shop owner do with one week of data and many old shops?</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. <strong>(a) The rival’s step size and number of steps.</strong> MAML was trained for exactly one step of 0.01. Joint training may want a larger step or fifty of them, and its 5.2 could fall below 3.1. Choose both on other old shops, kept aside for that. <strong>(b) A simple rival.</strong> For instance, a few typical sales curves found in the old shops, fitted to the first week. If it reaches 2.5, both networks are beaten and the last sentence is false. <strong>(c) Spread.</strong> One run of each and one number. If the gap changes sign between runs, or rests on two shops, nothing is settled. Give the difference with an interval over runs and over shops.</Prose><Prose>Also good: were the new shops really new, or branches of the old ones? The numbers support one sentence: with this one step, MAML’s start was better on these 40 shops.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Choose"}</H3>
<Prose>What would you try first, and why? (a) Ten noisy readings of a river’s level over one day, and no other rivers. (b) Two readings from a new sensor, and records of 5,000 sensors of the same make whose curves all seem to be mixtures of a few shapes. (c) Photos of a new plant disease, five for each stage; thousands of older labelled photo tasks; a phone app that can only run a few training steps. (d) Two old projects, one new one.</Prose>
<details><summary>Hint</summary><Prose>Ask in each case: are there past tasks to learn from, how many, and do they share something that can be written down simply?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A smooth curve. There are no past tasks, so there is nothing to learn a start from. (b) Learn the few shapes and fit their weights. Two readings can fix about two weights, so expect trouble if three or more shapes matter. (c) A learned start is a serious candidate here: many past tasks, inputs without a simple list of shapes, a few steps at test time. Compare it with a network pretrained on the older photos and fine-tuned with its own best step. (d) Two projects say little about what tasks have in common. Take the nearer one as a start for ordinary fine-tuning, or start afresh, and check on held-out examples.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1703.03400">Finn, Abbeel and Levine (2017), Model-Agnostic Meta-Learning for Fast Adaptation of Deep Networks</a>. Sections 2 and 3 follow the order of sections 1 to 4 here; appendix C asks our question about joint training. Read it after section 7.</li>
<li><a href="https://arxiv.org/abs/2010.14672">Collins, Mokhtari and Shakkottai (2020), How Does the Task Landscape Affect MAML Performance?</a> The cafes with many dials: when tasks of different difficulty make MAML pay. Read it after section 3.</li>
<li><a href="https://arxiv.org/abs/1810.09502">Antoniou, Edwards and Storkey (2019), How to Train Your MAML</a>. What goes wrong in larger networks, and six repairs with a table of their effects. Read it before you train one on images.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1703.03400">Finn, Abbeel and Levine (2017)</a>: algorithm, sine tasks, table 1 (miniImageNet), the 33%, and the table of appendix C.1.</li>
<li><a href="https://github.com/cbfinn/maml">The authors’ code</a>: ranges of the sine tasks, starting weights, number of steps.</li>
<li><a href="https://arxiv.org/abs/1803.02999">Nichol, Achiam and Schulman (2018), On First-Order Meta-Learning Algorithms</a>: the table for Omniglot.</li>
<li><a href="https://arxiv.org/abs/1810.09502">Antoniou, Edwards and Storkey (2019)</a>: unstable runs (figure 1) and the Omniglot table.</li>
<li><a href="https://arxiv.org/abs/1908.10400">Fallah, Mokhtari and Ozdaglar (2020), On the Convergence Theory of Gradient-Based Model-Agnostic Meta-Learning Algorithms</a>: the first-order version with quadratic losses, section 5.4.1. Read in part.</li>
<li><a href="https://arxiv.org/abs/2010.14672">Collins, Mokhtari and Shakkottai (2020)</a>: resting places as weighted averages, section 3. Read in part.</li>
<li><a href="https://arxiv.org/abs/2010.12916">Gao and Sener (2020), Modeling and Optimization Trade-off in Meta-learning</a>: joint training against MAML with a small budget. Read in part.</li>
<li><a href="https://docs.pytorch.org/docs/2.6/generated/torch.autograd.grad.html">PyTorch 2.6: torch.autograd.grad</a> and <a href="https://docs.pytorch.org/docs/2.6/generated/torch.func.grad.html">torch.func.grad</a>: <code>create_graph</code>, and slopes of slopes.</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, and <a href={files + 'data-provenance.md'}>where the data comes from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why the best start before a correction and the best start after it differ, and when they are the same; follow a slope back through a step by hand; say which data each of its two factors uses; write the outer step for a network without ever writing down the Hessian; say what the first-order version leaves out; test a learned start against fairly treated rivals; and explain what the outer loop has changed when the drawing before the first step looks the same.</Prose>
<Prose>Where this leads: <a href={reptile}>Reptile</a> finds a start by moving towards the adapted weights. <a href={anil}>ANIL (Almost No Inner Loop) & Meta-SGD</a> asks which layers have to adapt at all, and learns the step sizes. <a href={implicit}>Implicit MAML & iMAML</a> removes the memory cost of long inner loops. <a href={libraries}>Meta-Learning Libraries</a> shows tools that do the bookkeeping.</Prose>
</section>
</div> };
