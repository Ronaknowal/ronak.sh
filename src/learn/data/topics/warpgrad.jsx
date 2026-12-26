import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BoxFigure, CurvesFigure, DialsFigure, FamilyFigure, GrowthFigure, HouseFigure, LayersFigure, StreetsFigure, TargetsFigure, ValleyFigure } from '../../components/lesson-labs/warped-reading-flow/WarpedFigures.jsx';
import { BoxLab, CurveLab, ForeignLab } from '../../components/lesson-labs/warped-reading-flow/WarpedLabs.jsx';
import { Table } from '../../components/lesson-labs/warped-reading-flow/WarpedShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/warped-steps/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
/* A deeper section: says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="wgd-branch" aria-label={`Deeper branch: ${title}`}><p className="wgd-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on at “{next}”.</p>{children}<p className="wgd-branch-end">End of the deeper branch.</p></section>;
const Note = ({ children }) => <p className="wgd-caption-note">{children}</p>;
const topic = id => `/learn/topic/${id}`;
const maml = topic('maml-model-agnostic-meta-learning'), second = topic('second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient'), variants = topic('gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars'), eigen = topic('eigenvalues-eigenvectors');
const anil = topic('anil-almost-no-inner-loop-meta-sgd'), implicit = topic('implicit-maml-imaml'), learned = topic('learned-optimizers-learning-to-optimize'), codes = topic('leo-cavia-latent-space-meta-learning'), bayes = topic('bayesian-meta-learning-bmaml-versa');

export const sections = [['1-every-step-costs-a-day', '1. Every step costs a day'], ['2-a-step-for-each-valve-cannot-turn', '2. A step for each valve cannot turn'], ['3-one-box-for-the-street', '3. One box for the street'], ['4-learned-or-calculated', '4. Learned or calculated?'], ['5-a-box-between-layers', '5. A box between layers'], ['6-what-does-it-buy-over-a-better-start', '6. What does it buy over a better start?'], ['7-when-to-bend-the-map', '7. When to bend the map'], ['8-practice', '8. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Warped Gradient Descent & Task-Specific Parameterization', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="wgd-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Learning a start for gradient steps and passing a slope back through them, as in MAML (Model-Agnostic Meta-Learning); a long valley, its curvature matrix and the Newton step, as in sections 1 and 2 of Second-Order Methods (L-BFGS, K-FAC, Shampoo, Natural Gradient).">When every new task is a valley of the same awkward shape, past tasks can teach a fixed correction that turns each downhill step the right way. You will find such a correction by hand, learn it from two past tasks, and then build it into a network as layers that stay fixed while a task is learned. Turning the step is worth a lot. But learning the turn is only one of three ways to get it. Where past curvature can be measured, calculating the correction does just as well. In a network a learned start does more than the learned correction alone, and the two together do best among the networks. Where a task family is simple enough, a calculation without any network beats them all.</LessonIntro>

<Prose opening="route">For a first pass, leave out the part of section 5 that is marked “Deeper branch”. All practice tasks fit this route.</Prose>

<Prose>A heating engineer works her way down a street of terraced houses. In each house she sets the radiator valves in the evening. The house settles overnight, and the next day the thermometers tell her what she got. The owner here wants it 3 degrees warmer downstairs and no change upstairs. She nudges each valve a little and finds that opening <em>either</em> one brings the house closer to the wish. So she opens both, and next morning it is too warm upstairs. It will take her many evenings to find out that one valve had to be opened and the other closed. She has already done two hundred houses on this street. Can they teach her to do it right on the first evening?</Prose>

<H2>{"1. Every step costs a day"}</H2>
<Prose>Why does the upstairs valve matter for a wish about downstairs? Because the stairwell is open.</Prose>
<HouseFigure />
<Prose>Write the settings as <M>{"w=(w_1,w_2)"}</M>, turns of the downstairs and the upstairs valve. The <strong>building plan</strong> <M>{"G"}</M> says how many degrees each turn brings to each floor, and <M>{"r"}</M> is the wish. We measure <strong>discomfort</strong> as half the squared miss:</Prose>
<Equation>{"\\begin{gathered}G=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix},\\quad r=\\begin{pmatrix}3\\\\0\\end{pmatrix}\\\\L(w)=\\tfrac12\\,\\lVert Gw-r\\rVert^2\\end{gathered}"}</Equation>
<Prose>With both valves at 0 the discomfort is 4.5. The right answer is <M>{"w=(2,-1)"}</M>: downstairs gets 2 · 2 − 1 = 3 degrees, upstairs 2 − 2 = 0. But the slope at the start is <M>{"-G^\\top r=(-6,-3)"}</M>. Walking downhill means going against it, so it says: <em>open both, the first one more</em>.</Prose>
<Prose>The slope is not wrong. Opening the upstairs valve a little does help at first, because it warms downstairs too. It is only a poor guide to where the bottom lies. And she does not have the plan. All she sees is thermometers.</Prose>
<Prose>Now look at what houses of one street have in common. The <em>shape</em> of the problem comes from the building plan, and that is the same next door. <em>Where</em> the bottom lies comes from the owner’s wish, and that is new every time. In the words of meta-learning, a house is a task, the street is the family of tasks, and an evening is one step of adaptation. Steps are dear, so we want few of them.</Prose>
<Prose>What could she carry from old houses to a new one? A good first setting is one idea; <a href={maml}>MAML</a> learns that. Here it is no help: the wishes go in all directions, and their average is “no change”. A second idea is a better step for each valve. Would that do it?</Prose>

<H2>{"2. A step for each valve cannot turn"}</H2>
<Prose>Seen from above, the discomfort is a long narrow valley that runs at a slant.</Prose>
<ValleyFigure />
<Prose>Across the valley, where both valves turn together, the ground is steep: both floors get warmer at once. Along it, where one opens and the other closes, it is nearly flat. The matrix <M>{"H=G^\\top G"}</M> holds these <strong>curvatures</strong>: 9 along <M>{"(1,1)"}</M> and 1 along <M>{"(1,-1)"}</M>; we also call them sharpnesses. (<a href={eigen}>Eigenvalues & Eigenvectors</a> shows how to read them off a matrix.)</Prose>
<Prose>A plain step moves against the slope by a fixed factor. With 0.2 the discomfort goes 4.5, 2.88, 1.843, 1.18, and after ten evenings 0.052 is left. A larger step would make the jumps across the valley grow.</Prose>
<Prose>So give each valve its own step size, learned from past houses. That is the idea of Meta-SGD (<a href={anil}>ANIL (Almost No Inner Loop) & Meta-SGD</a>). But on the first evening the slope asks to open both valves, and a positive step size can only open more or less. It can never turn “open” into “close”. Nor is there anything to gain from two different sizes: the two floors are mirror images, so over wishes in all directions the best pair of steps is twice the same number, 0.12, and one evening then leaves 39% of the discomfort.</Prose>
<Prose>What we need is a step in which each valve listens to the slopes of <em>both</em>. That is a matrix:</Prose>
<Equation>{"\\begin{gathered}P=\\frac19\\begin{pmatrix}5&-4\\\\-4&5\\end{pmatrix}\\\\-P\\begin{pmatrix}-6\\\\-3\\end{pmatrix}=\\frac19\\begin{pmatrix}30-12\\\\-24+15\\end{pmatrix}=\\begin{pmatrix}2\\\\-1\\end{pmatrix}\\end{gathered}"}</Equation>
<Prose>One evening, and the house is right. A matrix that multiplies the slope before the step is called a <strong>preconditioner</strong>. This one is the inverse of the curvature, <M>{"P=H^{-1}"}</M>, and the step is a Newton step.</Prose>
<Prose>But we took it from this house’s plan. Nobody gives that to the engineer. What she does have is a street full of other houses.</Prose>

<H2>{"3. One box for the street"}</H2>
<Prose><a href={second}>Second-Order Methods</a> correct a valley with <em>its own</em> curvature, which has to be found in that valley first. We want something else: a correction found in <em>other</em> valleys that is ready before the first step in a new one.</Prose>
<Prose>Why should one matrix serve different wishes? After one step the miss in the settings is <M>{"(I-PH)"}</M> times the miss before. The wish does not appear in this factor. Only the plan does, through <M>{"H"}</M>. If all houses have the same <M>{"H"}</M>, then <M>{"P=H^{-1}"}</M> makes the factor zero in all of them.</Prose>
<H3>{"The matrix is a box between hand and valves"}</H3>
<Prose>There is a second way to see <M>{"P"}</M>, and we will need it for networks. Suppose the engineer does not touch the valves. She turns two new dials <M>{"z"}</M>, and a fixed box <M>{"T"}</M> translates them: <M>{"w=Tz"}</M>.</Prose>
<BoxFigure />
<Prose>With this box each dial moves <em>both</em> valves, and so it warms exactly one floor. Drawn over the dials, the same discomfort is a round bowl, and the plain slope points straight at the bottom.</Prose>
<DialsFigure />
<Prose>That is the bent map of this lesson: nothing about the house has changed, only the coordinates in which she steps. And the two views are one. The slope for the dials is <M>{"T^\\top"}</M> times the slope for the valves. A plain step of size <M>{"\\alpha"}</M> on the dials therefore moves the valves by</Prose>
<Equation>{"T\\,\\big(-\\alpha\\,T^\\top\\nabla L\\big)=-\\alpha\\,TT^\\top\\,\\nabla L"}</Equation>
<Prose>So <strong>plain steps behind a box <M>{"T"}</M> are preconditioned steps with <M>{"P=\\alpha TT^\\top"}</M></strong>. Our box has rows (2/3, −1/3) and (−1/3, 2/3), and with <M>{"\\alpha=1"}</M> it gives the matrix from section 2. A matrix of the form <M>{"TT^\\top"}</M> has a pleasant side: it can turn the step, but never uphill.</Prose>
<Prose>Try to find the box yourself. Look for one that goes straight for <em>every</em> wish.</Prose>
<BoxLab />
<H3>{"Learn it from two past houses"}</H3>
<Prose>Now without the plan. Start with a cautious plain step, <M>{"P=\\tfrac19 I"}</M>, and take one evening in each of two past houses. In each we read the slope before the step, <M>{"g"}</M>, and the slope after it, <M>{"g'"}</M>. How should <M>{"P"}</M> change? The step is <M>{"-Pg"}</M>. A small change <M>{"dP"}</M> moves the end by <M>{"-dP\\,g"}</M>, and there the discomfort changes by <M>{"g'"}</M> times that move. So the slope of the discomfort with respect to <M>{"P"}</M> is</Prose>
<Equation>{"\\frac{\\partial L}{\\partial P}=-\\,g'\\,g^\\top"}</Equation>
<Table caption="One evening with P = I/9 in two past houses" headings={['Wish', 'Slope before', 'Slope after', 'Slope for P']} rows={[['(3, 0)', '(−6, −3)', '(−4/3, 4/3)', 'rows (−8, −4) and (8, 4)'], ['(0, 3)', '(−3, −6)', '(4/3, −4/3)', 'rows (4, 8) and (−4, −8)']]} />
<Prose>The mean has the rows (−2, 2) and (2, −2). It says: raise the entries on the diagonal, lower the others. A step of 2/9 against it gives</Prose>
<Equation>{"\\frac19\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}-\\frac29\\begin{pmatrix}-2&2\\\\2&-2\\end{pmatrix}=\\frac19\\begin{pmatrix}5&-4\\\\-4&5\\end{pmatrix}"}</Equation>
<Prose>the matrix that we wanted. It came from readings alone. And notice what was <em>not</em> needed: a slope through a longer walk. Each evening is judged by the next morning.</Prose>
<div className="wgd-statement"><p><strong>What this small example rests on.</strong></p>
<ul><li><strong>No step for each valve can close the upper valve</strong> holds for positive steps and for the first evening. Later the slope itself turns: with 0.2 the upper valve goes 0.6, −0.36, 0.02, −0.59. The price of plain steps is time.</li>
<li><strong>One matrix for every wish</strong> needs the same curvature in every house, a plan that can be inverted, and readings without noise.</li>
<li><strong>One learning step was enough</strong> because the two wishes point in different directions, because 1/9 was already right along the steep direction, and because we chose the size 2/9.</li></ul></div>
<Program file="two_valves.py" />
<Output file="two_valves.py: output">{`slope at the start [-6. -3.]  right answer [ 2. -1.]
curvature [[5.0, 4.0], [4.0, 5.0]]  sharpness [1. 9.]  9 P = [[5.0, -4.0], [-4.0, 5.0]]
plain step .2 : [4.5   2.88  1.843 1.18 ]  after ten 0.052
matrix P      : [4.5 0. ]
past wish [3.0, 0.0] before [-6. -3.] after [-1.333  1.333]
past wish [0.0, 3.0] before [-3. -6.] after [ 1.333 -1.333]
learned 9 P = [[5.0, -4.0], [-4.0, 5.0]]
weak pump     : [     4.5      145.778   9217.405 589825.11 ]  sharpness of P H [0.111 9.   ]`}</Output>
<Prose>(The last line belongs to section 4.)</Prose>
<Prose>Real houses have more rooms, thermometers wobble, and no two plans are quite equal. Is the box still worth learning then? Or could we have calculated it?</Prose>

<H2>{"4. Learned or calculated?"}</H2>
<Prose>Take houses with six radiators. A valve warms its own room most and distant rooms less. Every reading of a room is off by about half a degree. The engineer has 200 past houses and gets four evenings in a new one. These streets are invented: that houses share a plan, or nearly, is built in. They show how methods compare <em>when</em> a shape is shared, not how often it is.</Prose>
<Prose>With noise one more dial is needed, because a bold step carries the error of the reading along. All ways below may make their steps smaller from evening to evening, and every size was chosen on past houses.</Prose>
<ul><li><strong>Plain ways:</strong> one step that shrinks, the same with momentum (<a href={variants}>Gradient Descent Variants</a>), a learned step for each valve, and <em>one step for each evening</em>: four numbers, the same for all valves, tuned on past houses. (<a href={learned}>Learned Optimizers</a> goes on from there.)</li>
<li><strong>Learned box:</strong> the learning step of section 3, repeated in 50 past houses at a time, 300 times. It sees only slopes.</li>
<li><strong>Measured curvature:</strong> in each past house she turns all valves at random, on purpose, and notes how the slopes change. Five readings a house are enough to calculate one average curvature matrix. Its inverse is the box, with one dial that holds back the flat directions. No learning.</li></ul>
<StreetsFigure />
<Table caption="Mean discomfort after four evenings, 400 new houses in each of ten streets" headings={['Way', 'One plan for all', 'Plans vary', 'Plans vary, new house has a weak pump']} rows={[['leave the valves', '2.99', '2.99', '3.00'], ['one step, smaller each evening', '1.37', '1.33', '0.94'], ['the same with momentum', '1.18', '1.38', '1.02'], ['learned step for each valve', '1.52', '1.43', '1.00'], ['one step for each evening', '0.55', '1.09', '4.19'], ['measured curvature, inverted', '0.187', '0.371', 'about 10¹³'], ['learned box', '0.182', '0.371', 'about 10¹³']]} />
<Note>The weak pump is explained later in this section. Momentum took the smallest value on its list, 0.1, in 19 of the 20 searches (one plan, and plans that vary). Smaller values lead to no momentum at all, which is the row “one step, smaller each evening”.</Note>
<Prose>Three things stand out.</Prose>
<Prose><strong>Turning is worth a lot.</strong> The box leaves a third of what the best plain way leaves: the ratio is 0.33 with one plan and 0.34 when plans vary. A learned step for each valve gains nothing over one common step. (Behind such ratios we give a <strong>95% t interval</strong>: a range, computed from the spread between streets, by a recipe that catches the true value in 95 of 100 repetitions. Here it is 0.32 to 0.34 and 0.34 to 0.35.)</Prose>
<Prose><strong>Pace helps too, without any turning.</strong> One step for each evening is the plain way to beat. With one plan the best four are about 55, 16.5, 4.3 and 1 divided by the steepest curvature: bold first, which throws the steep direction far out, and at the end a step that catches it exactly. It is a trick on a knife’s edge. Make the last step 2% too large, and the discomfort is not 0.55 but about 1,900.</Prose>
<Prose><strong>Learning the turn is worth little extra here.</strong> The box and the measured curvature draw: ratio 0.97 (0.96 to 0.98) with one plan, 1.00 (0.99 to 1.01) when plans vary. We had said beforehand that anything within about a tenth counts as a draw. Even the exact plans of all past houses, which nobody has, would bring only 1 to 3%. To let the box go on learning from the measured curvature brings 2 to 3%. And the box needed 75,000 readings, the measurement 1,000.</Prose>
<Prose>What did the box learn? Almost exactly the inverse curvature. A single multiple of it explains 98% of the box, against 60% for one common step. So its secret fits into one sentence, <em>go far where past houses were flat and little where they were steep</em>, and that sentence can be calculated.</Prose>
<Prose>One warning about measuring. The slopes she happened to see on ordinary walks are a poor source: plain steps hardly move along the flat directions, so they say little about them. The nudges have to be made on purpose.</Prose>
<Note>Two more conditions. If owners mostly want all rooms warmer or all cooler, nobody has to walk along the valley, and plain steps are nearly as good: 0.23 against 0.17 for the box and 0.16 for the measured curvature. Without reading noise the box and the measured curvature are not told apart: 0.133 and 0.110, ratio 1.17 (0.96 to 1.42). About our search: a first, coarser one for “one step for each evening” with one plan gave 0.93. We repeated it with far more tries after the other results were known, and print the better 0.55. The other two numbers of that row, 1.09 and 4.19, come from the first search; where plans vary, a wider one on a separate street changed only the third decimal.</Note>
<Program file="try_street.py" />
<Output file="try_street.py: output">{`nothing              mean discomfort 3.002
plain                mean discomfort 1.747
measured, inverted   mean discomfort 0.389
learned box          mean discomfort 0.534`}</Output>
<Note>One street with fixed shrinking, 1, 1/2, 1/3, 1/4, and nothing tuned. So the numbers differ from the table.</Note>
<H3>{"A house whose valley lies the other way"}</H3>
<Prose>Some houses have a weak pump. Open one valve, and the other radiator gets less water. In our small house that turns the 1 in the plan into −1, and now the steep and the flat direction have changed places. The box takes bold steps exactly where this valley is steep. The discomfort goes 4.5, then 146, then 9,217: the miss gets 8 times larger every evening.</Prose>
<GrowthFigure />
<Prose>With six radiators it is the same. But look at the first evening in the drawing. In ordinary houses a well tuned way is bold as well: after one evening 88% of them are <em>worse</em> off with the box than at the start, and 93% with plain steps. They recover. So a bad first morning is no sign of a wrong box. The size is, and that it goes on growing: with a weak pump the middle house stands at about 9,000 after one evening and at 14 million after two, and every single house is worse on every evening. This harm is not special to a <em>learned</em> box. The measured curvature explodes in the same way, and one step for each evening ends at 4.19, worse than leaving the valves alone. The cautious plain step comes out at 0.94.</Prose>
<Prose>Can she know in advance? The miss is multiplied by <M>{"I-PH"}</M> each evening, with the <em>new</em> house’s <M>{"H"}</M>. So look at the eigenvalues of <M>{"PH"}</M>. If all lie <strong>between 0 and 2</strong>, every part of the miss shrinks. Beyond 2 it grows. For the weak pump in the small house they are 1/9 and 9.</Prose>
<ForeignLab />
<Prose>Move the slider to the middle. A past with both kinds of houses in equal parts has an average curvature that is round. There is nothing left to bend, and the box is one plain step again. An average hides both shapes.</Prose>
<Prose>We ran this test with the true plans of the six-radiator houses, with the shrinking steps included. It found a growing direction in no ordinary house and in all with a weak pump. But the engineer would have to measure the new house first, and that costs evenings. A cheaper guard only watches: <em>if the discomfort passes 20 times that of the first day, put the valves back and go on in small plain steps</em>. (The limit was chosen on past houses: 20 in nine streets, 50 in one.) In ordinary houses it costs little, 0.378 instead of 0.371, and sends fewer than 1 house in 100 back. With a weak pump it sends every house back and ends at 1.55 instead of 10¹³. It stops the harm, no more: plain steps from the beginning would have reached 0.94. A nervous guard is expensive. On past houses the limit 20 costs about 1%, the limit 5 nearly doubles the discomfort.</Prose>
<Prose>A house has one plan, and one box fits it. A network has layers, and its valley changes shape while it learns. Where would a box go there?</Prose>

<H2>{"5. A box between layers"}</H2>
<Prose>A linear layer computes <M>{"y=Wx"}</M>. Put a second matrix behind it, <M>{"y=TWx"}</M>. The network can draw no new curve with this, since <M>{"TW"}</M> is just another matrix. But let only <M>{"W"}</M> move on a new task and keep <M>{"T"}</M> fixed. Then <M>{"W"}</M> is the set of dials and <M>{"T"}</M> is the box: a plain step on <M>{"W"}</M> changes the product <M>{"A=TW"}</M> by</Prose>
<Equation>{"\\Delta A=-\\alpha\\,TT^\\top\\,\\nabla_{\\!A}L"}</Equation>
<Prose>the formula of section 3. The preconditioner is not written down anywhere. It is built into the network.</Prose>
<LayersFigure />
<Prose>This is a <strong>T-net</strong> (Lee and Choi, 2018). On past tasks both <M>{"W"}</M>’s start and <M>{"T"}</M> are learned. On a new task only <M>{"W"}</M> moves. Three relatives differ in three things: what is shared, what moves, and which slope trains the box.</Prose>
<Table caption="Four ways to learn the geometry of the steps" headings={['Method', 'Shared by all tasks', 'Moves on a new task', 'What trains the shared part']} rows={[['T-net', 'start of W; fixed layers T', 'W', 'slope back through the task’s steps, as in MAML'], ['MT-net', 'the same, and how likely each row of W is to move', 'the rows of W that a mask leaves open, drawn anew for each task', 'the same'], ['WarpGrad', 'fixed “warp” layers, which may be bent (contain a nonlinearity)', 'all other layers', 'warp layers: a local target. The start comes from any other method'], ['Meta-Curvature', 'start; matrices that multiply the slope itself, no extra layer', 'all weights', 'slope back through the task’s steps']]} />
<Prose>The mask of an MT-net narrows the space. If only some rows of <M>{"W"}</M> may move, <M>{"y"}</M> can change only in the directions of the matching columns of <M>{"T"}</M>. Meta-Curvature (Park and Oliva, 2019) keeps the matrix outside the network. Its matrices are not forced into the form <M>{"TT^\\top"}</M>, so nothing guarantees that a step goes downhill. The library learn2learn offers it ready-made as <code>MetaCurvatureTransform</code> in <code>learn2learn.optim</code> (<a href="https://learn2learn.net/docs/learn2learn.optim/">its documentation</a>); not run here.</Prose>
<H3>{"Judge each step where it lands"}</H3>
<Prose>T-nets send a slope back through all steps on a task. With hundreds of steps that is a long way (<a href={implicit}>Implicit MAML & iMAML</a> counts the cost). WarpGrad (Flennerhag and others, 2020) uses what we did with the two past houses.</Prose>
<TargetsFigure />
<Prose>Collect the places that past walks have visited. From each, take <em>one</em> step and judge the place it reaches on fresh examples of that task. Add this up over all places. No slope runs through more than one step. A box trained this way asks “is this a good step from here?”, not “does this walk end well?”.</Prose>
<Branch title="the geometry of a bent layer, and the term that is dropped" next="6. What does it buy over a better start?">
<Prose>Let the warp be any smooth map <M>{"w=\\Omega(z)"}</M> with the derivative matrix <M>{"D\\Omega"}</M>. A small step on <M>{"z"}</M> moves <M>{"w"}</M>, to first order in <M>{"\\alpha"}</M>, by</Prose>
<Equation>{"-\\alpha\\,[D\\Omega]\\,[D\\Omega]^\\top\\,\\nabla L"}</Equation>
<Prose>For a linear box <M>{"D\\Omega=T"}</M>, and the formula is exact. For a bent one <M>{"D\\Omega"}</M> depends on the place, so the correction can differ from place to place. If <M>{"D\\Omega"}</M> has full rank, the product is positive definite and acts as the inverse of a metric, a way of measuring lengths: WarpGrad is steepest descent in that metric. Its authors measured that the learned geometry in one of their networks was <em>not</em> close to the <a href={second}>inverse Fisher matrix</a> of the natural gradient.</Prose>
<Prose>Judging one step still needs care. The box <M>{"T"}</M> appears twice: in the network that is judged, and inside the slope that made the step. The second appearance brings second derivatives. The authors give the full target and a cheaper one without this term. In their picture test the full one reached 84.4 ± 1.7 percent, the cheaper one 83.1 ± 2.7.</Prose>
<Prose>In the small network of the next section, with straight fixed layers and three worlds in which both were trained, the full target left 0.73 times the error of the cheaper one (0.57 to 0.95). Why only three? The full target takes long to train. We had planned to leave it out of two worlds if the first world took more than 135 seconds. It took 125, and we left it out all the same, to keep the total computing time within its limit. So its three scores were already in hand when the last two worlds were started without it; the interval above stayed wide either way. Training through the whole walk of ten steps was clearly better than the cheaper target, and ahead of the full one in all three worlds; with three worlds that last comparison is not settled (0.80, 0.63 to 1.02). We did not test why. For ten steps the local target has no advantage here; its case is long walks.</Prose>
</Branch>
<FlowCheck prompt="A T-net and a plain network can draw exactly the same curves. How can T matter at all?"><Prose>It changes the way, not the set of curves. The same slope information moves <M>{"TW"}</M> in another direction, so after a few steps the two networks stand at different places.</Prose></FlowCheck>
<Prose>In the house a good first setting was no help. In a network it may be: many settings of the weights draw the same curve and answer a step differently, as <a href={maml}>MAML</a> shows. So a learned start may bend the map as well. Is there anything left for the box?</Prose>

<H2>{"6. What does it buy over a better start?"}</H2>
<Prose>The engineer’s second job: each house gets a small curve that foretells its heat demand from the outside temperature and the wind. She has 20 noisy days for each new house.</Prose>
<FamilyFigure />
<Prose>A small network (two hidden layers of 16 tanh units, 337 weights that move) learns each new house in ten steps. All ways begin with the same <strong>ordinary start</strong>: one network trained on 24,000 past houses together. From there each learned way gets 400 updates with 16 further past houses each, 6,400 in all and the same for every way, with the slope taken back through the ten steps. All step sizes are chosen on 200 separate houses. We repeat everything in five worlds, each with its own start and houses.</Prose>
<CurvesFigure />
<Table caption="Mean squared error on 400 new houses after ten steps, five worlds" headings={['Way', 'Mean error', 'Middle house (median, mean of five worlds)', 'Learned from past houses besides the ordinary start']} rows={[['ordinary start, plain steps', '0.0384', '0.0229', 'nothing'], ['ordinary start, momentum', '0.0326', '0.0180', 'nothing'], ['ordinary start, average curvature', '0.0560', '0.0167', 'one matrix, 337 by 337, calculated from 500 houses'], ['ordinary start, learned step for each block', '0.0350', '0.0194', '6 step sizes, from 6,400 houses'], ['ordinary start, fixed layers', '0.0186', '0.0097', 'two layers of 16 by 16 and 6 step sizes, from 6,400 houses'], ['learned start', '0.0150', '0.0093', '337 weights and one step size, from 6,400 houses'], ['learned start, step for each block', '0.0137', '0.0081', '337 weights and 6 step sizes, from 6,400 houses'], ['learned start and fixed layers', '0.0122', '0.0070', '337 weights, two layers of 16 by 16 and 6 step sizes, from 6,400 houses'], ['no network', '0.0048', '0.0035', 'average and spread of 15 weights, from 5,000 houses; no start needed']]} />
<Note>The average curve of past houses has an error of 0.483. The curvature row had 60 settings to choose from; in one world two of the 400 houses blew up (counted as 25), which makes its mean 0.154 there. Fixed layers include a learned step for each block, so the pairs of rows differ in the layers only. Momentum took the smallest value on its list, 0.3; below it lies the row with plain steps.</Note>
<Prose>Read it as a ladder. Each ratio was compared in all five worlds, and each interval stays below 1.</Prose>
<ul><li><strong>Fixed layers beat plain steps.</strong> They halve the error: 0.48 (0.42 to 0.56); against momentum, the best plain way here, 0.57 (0.50 to 0.65).</li>
<li><strong>A learned start beats fixed layers.</strong> 0.81 (0.73 to 0.89).</li>
<li><strong>Both together beat the start alone:</strong> 0.81 (0.74 to 0.88). Part of that is only pace, because a learned step for each block already helps the start. Against <em>that</em> rival the layers still bring something: 0.89 (0.84 to 0.94). This is what learning the box adds here, about a tenth.</li>
<li><strong>No network beats them all.</strong> Fifteen products of powers of temperature and wind, with their average and spread counted from past houses, leave 0.40 (0.35 to 0.45) of the best network’s error. The family is simple, so nothing needs to walk downhill at all.</li></ul>
<Prose>And the calculated box, so good in the street? Here it is less sure. In the middle house the fixed layers leave 0.58 (0.51 to 0.67) of the error of the average curvature. The means are not told apart, because of the two houses that blew up. A network’s curvature is not one matrix for all houses and all places, so an average of it says less.</Prose>
<Prose>What did the fixed layers find? One plain thing is visible: the first layer’s weights got steps 2.5 to 5.2 times as large as the other blocks had on average. But that sentence alone, given to the network as a learned step for each block, leaves 0.035. The layers leave 0.019. So here the turning itself counts.</Prose>
<CurveLab />
<Prose>Go through a few houses. For a single house the order can change; the ladder is about the mean. And with 0 steps you see each start before it has learned anything.</Prose>
<Note>World 421, its first six test houses, not picked. All ways were trained for ten steps, so 1 and 3 steps show how a way travels and are no ranking. Longer outer training was not tried.</Note>

<H2>{"7. When to bend the map"}</H2>
<Prose>Back to the first evening. Yes, two hundred old houses can teach the engineer to open one valve and close the other at once. In the small house two were enough. They have to share their building plan, or nearly. In the houses with six radiators the turned step left a third of what the best plain way left. But she need not <em>learn</em> the turn. Five deliberate readings in each old house give the same correction by calculation. And before she trusts it in a strange house she should ask whether its valley lies the same way, or at least watch for a discomfort that explodes.</Prose>
<Prose>So there are three ways to a turned step. <strong>Calculate it</strong> from the curvature of past tasks. <strong>Learn it</strong> as a box or as fixed layers. Or <strong>start</strong> a network at a place where plain steps already go well.</Prose>
<Table caption="Which way first?" headings={['Situation', 'First choice', 'Why']} rows={[['Few numbers, shared shape, past curvature can be measured', 'average curvature, inverted, flat directions held back', 'draws with the learned box, with 1,000 readings instead of 75,000'], ['A simple family that can be calculated', 'no network at all', '0.0048 against 0.0122 for the best network'], ['A network, few steps', 'a learned start with a learned step for each block', 'better than fixed layers alone: 0.0137 against 0.0186'], ['The same, and the last tenth matters', 'add fixed layers to the learned start', '0.0122, best of the networks here'], ['Steps go along the steep direction anyway', 'plain steps', '0.23 against 0.17: little to gain'], ['A new task may have another shape', 'cautious plain steps, or a guard', 'both boxes, learned or measured, exploded; plain steps left 0.94']]} />
<Prose>One argument remains that we did not test. For a network with a million weights a full matrix <M>{"P"}</M> has a million times a million entries. Nobody can store it, let alone invert a measured one. Fixed layers are a compact way to write down some of these matrices. That is a reason to learn them in large networks, but our network with its 337 weights could do without it. For the large case we have to look at the authors’ tests.</Prose>
<Table caption="WarpGrad’s own test: accuracy in percent on new Omniglot alphabets, 20 characters each, after 100 steps" headings={['Method', '1 past alphabet', '25 past alphabets']} rows={[['WarpGrad, with a learned start', '49.5 ± 7.8', '83.8 ± 1.9'], ['ordinary training on the past, then finetuning', '53.8 ± 5.0', '76.4 ± 2.2'], ['Leap (a learned start)', '37.6 ± 4.8', '74.8 ± 2.7'], ['Reptile (a learned start)', '40.4 ± 4.0', '70.8 ± 1.9'], ['MAML', '40.0 ± 2.6', '56.7 ± 2.1'], ['K-FAC, no past', '56.0', '56.0'], ['plain steps, no past', '51.0', '51.0']]} />
<Note>Flennerhag and others (2020), table 2, in the form called Warp-Leap. The caption there says “test error”, but the text and the neighbouring tables treat the numbers as accuracy. K-FAC and plain steps were allowed larger batches and learning rates than the others. We did not rerun it.</Note>
<Prose>With many past tasks WarpGrad leads. With a single one it does not. There K-FAC, which uses no past at all, is highest with 56.0, and of the ways that do use the past, ordinary training followed by finetuning is the strongest. From a <em>random</em> start, fixed straight layers reached 68.0 ± 4.4 and bent ones 81.3 ± 4.0, against 58.2 ± 3.2 for K-FAC (their table 4). But K-FAC knows only the new task (K-FAC computes a curvature correction for each layer from the task itself; see <a href={second}>Second-Order Methods</a>). In the experiment tables that we read, no rival used the average curvature of the <em>same past tasks</em>, the rival that drew in our street.</Prose>
<Prose>On small pictures the lead is less clear. With one example for each class of miniImageNet, MAML with straight fixed layers reached 52.3 ± 0.8 percent, MAML 48.7 ± 1.8, an MT-net 51.7 ± 1.8 (their table 1). That form was built to be close to a T-net, so it tests neither bent layers nor stored places. About bent layers we measured nothing ourselves.</Prose>

<section className="lesson-ending" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two ovens on one flue"}</H3>
<Prose>A baker has two ovens on one flue. One turn of a damper heats its own oven by 3 units and the other by 1. The wish is (8, 0). Find the curvature matrix, the slope at (0, 0), the matrix that makes one step enough for every wish, and that step.</Prose>
<details><summary>Hint</summary><Prose>The plan has rows (3, 1) and (1, 3). A matrix with rows <M>{"(a,b)"}</M> and <M>{"(b,a)"}</M> has the inverse with rows <M>{"(a,-b)"}</M> and <M>{"(-b,a)"}</M>, divided by <M>{"a^2-b^2"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"H"}</M> has rows (10, 6) and (6, 10). The slope is −(3 · 8, 1 · 8) = (−24, −8). <M>{"P"}</M> has rows (10, −6) and (−6, 10), divided by 64. The step is (240 − 48, −144 + 80)/64 = (3, −1). Check: 3 · 3 − 1 = 8 and 3 − 3 = 0.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. May the box move house?"}</H3>
<Prose>The matrix <M>{"P"}</M> of practice 1 is taken to a second bakery, whose valley is round with curvature 12 in every direction. What happens from step to step? By which factor must the steps be shortened to be safe?</Prose>
<details><summary>Hint</summary><Prose>You need the eigenvalues of <M>{"P"}</M> along (1, 1) and (1, −1), times 12.</Prose></details>
<details><summary>Solution</summary><Prose>Along (1, 1) <M>{"P"}</M> has (10 − 6)/64 = 1/16, along (1, −1) it has (10 + 6)/64 = 1/4. Times 12: 0.75 and 3. The first part of the miss is multiplied by 0.25 each time. The second by −2: it doubles and changes sides. Not safe.</Prose><Prose>Shorten all steps by a factor below 2/3, and 3 falls below 2. The factor 1/3 would bring the two sharpnesses to 1 and 0.25: the second part then vanishes in one step, the first keeps 75% each time.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Can a box point uphill?"}</H3>
<Prose>Take the lopsided box <M>{"T"}</M> with rows (1, 1) and (0, 1), the slope (1, −3) and a step of 0.1 on the dials. How do the valves move, and does the discomfort fall for a small step? Then explain why no box of this kind can ever go uphill. What can go wrong with the box whose rows are (1, 1) and (1, 1)?</Prose>
<details><summary>Hint</summary><Prose>The sign of slope times move decides. Write it with <M>{"T^\\top g"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"TT^\\top"}</M> has rows (2, 1) and (1, 1). Applied to (1, −3) it gives (−1, −2), so the valves move by (0.1, 0.2). Slope times move: 0.1 − 0.6 = −0.5, downhill. The first valve moves <em>against</em> its own slope, and that is fine.</Prose><Prose>In general <M>{"g\\cdot(-\\alpha TT^\\top g)=-\\alpha\\lVert T^\\top g\\rVert^2"}</M>, never positive. A step that is too large can still jump over the bottom.</Prose><Prose>With rows (1, 1) and (1, 1) the valves can only move together. Along (1, −1) the box cannot walk at all, however strong the slope there.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Which numbers move?"}</H3>
<Prose>A cell computes <M>{"y=TWx"}</M> with 5 inputs and 4 outputs, and <M>{"T"}</M> is 4 by 4. For one task the mask of an MT-net leaves 2 rows of <M>{"W"}</M> open. How many numbers can move? In which directions can <M>{"y"}</M> change? What would these directions be without <M>{"T"}</M>?</Prose>
<details><summary>Hint</summary><Prose><M>{"Wx"}</M> has four entries. Which can change, and what does <M>{"T"}</M> do with them?</Prose></details>
<details><summary>Solution</summary><Prose>2 · 5 = 10 of the 20 numbers in <M>{"W"}</M>. The 16 in <M>{"T"}</M> stay. Two entries of <M>{"Wx"}</M> can change, so <M>{"y"}</M> changes within the plane spanned by the two matching columns of <M>{"T"}</M> (a line, if these columns are parallel). Without <M>{"T"}</M> only two outputs themselves could change. <M>{"T"}</M> lets past tasks choose the plane.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Judge a report"}</H3>
<Prose>“We learned a box from 60 buildings of one housing estate. In 20 other buildings of the estate it left a mean discomfort of 0.4, a single step size from a handbook left 1.3. So learned geometry is three times better than calculation, and we now use it in every building in town.” What does this show, what does it not show, and what would you ask for before the last step?</Prose>
<details><summary>Hint</summary><Prose>Ask three times: who had which information, who was tuned, and where was it tested?</Prose></details>
<details><summary>Solution</summary><Prose>A sample answer. <strong>It shows</strong> that something learned on this estate helps on this estate. With 20 buildings and one mean each, ask for the spread as well.</Prose><Prose><strong>It does not show</strong> “better than calculation”: nothing was calculated. The rival was one step size, not even tuned on the 60 buildings. Fair rivals get the same 60: a tuned step for each evening, and the average curvature from deliberate nudges, inverted, with its damping tuned. Ask how many readings each needed.</Prose><Prose><strong>Every building in town</strong> is another family. Ask for a test in buildings of other kinds, for the share of houses that got worse and by how much, not only for a mean. In a new kind of building measure the curvature first and check that the eigenvalues of <M>{"PH"}</M> lie between 0 and 2, or keep a guard.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Find the faults"}</H3>
<Prose>This function adapts a small linear T-net to one task (here each row of <M>{"x"}</M> is an example, so <M>{"W"}</M> stands on the left). It runs, and the error on the first task falls nicely. On a list of tasks the results depend on their order. Find two faults, repair them, and write a test for each.</Prose>
<CodeBlock language="python" filename="adapt.py">{`import numpy as np

def adapt(net, x, y, step=0.1, turns=5):
    """net: W moves on a task, T is shared by all tasks. Returns the weights for this task."""
    for _ in range(turns):
        miss = x @ net["W"] @ net["T"] - y
        slope_W = x.T @ miss @ net["T"].T / len(x)
        slope_T = (x @ net["W"]).T @ miss / len(x)
        for name, slope in (("W", slope_W), ("T", slope_T)):
            net[name] -= step * slope
    return net`}</CodeBlock>
<details><summary>Hint</summary><Prose>Which of the two matrices belongs to all tasks? And what does <code>-=</code> do to an array that somebody else also holds?</Prose></details>
<details><summary>Solution</summary><Prose>(1) <code>T</code> is in the list of things that move. It must stay fixed on a task. (2) <code>net[name] -= …</code> writes into the shared start, so the second task begins where the first one ended.</Prose><CodeBlock language="python" filename="adapt.py (repaired)">{`import numpy as np

def adapt(net, x, y, step=0.1, turns=5):
    """net: W moves on a task, T is shared by all tasks. Returns the weights for this task."""
    W, T = net["W"].copy(), net["T"]
    for _ in range(turns):
        miss = x @ W @ T - y
        W -= step * x.T @ miss @ T.T / len(x)
    return {"W": W, "T": T}`}</CodeBlock><CodeBlock language="python" filename="test_adapt.py">{`import numpy as np
from adapt import adapt

def example():
    rng = np.random.default_rng(0)
    net = {"W": rng.normal(size=(3, 2)), "T": rng.normal(size=(2, 2))}
    return net, rng.normal(size=(8, 3)), rng.normal(size=(8, 2))

def test_shared_layer_stays():
    net, x, y = example()
    T = net["T"].copy()
    assert (adapt(net, x, y)["T"] == T).all()

def test_next_task_begins_at_the_same_start():
    net, x, y = example()
    first = adapt(net, x, y)["W"].copy()
    adapt(net, x, -y)                          # another task in between
    assert (adapt(net, x, y)["W"] == first).all()`}</CodeBlock><Prose>We ran them. The faulty function fails both tests. With only one of the faults it fails only the test for that one.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1801.05558">Lee and Choi (2018), Gradient-Based Meta-Learning with Learned Layerwise Metric and Subspace</a>. T-nets and MT-nets. Section 3 is short and close to our section 5.</li>
<li><a href="https://arxiv.org/abs/1909.00025">Flennerhag, Rusu, Pascanu, Visin, Yin and Hadsell (2020), Meta-Learning with Warped Gradient Descent</a>. Begin with sections 2.2 to 2.4.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1801.05558">Lee and Choi (2018)</a>: the step of a T-net (section 4.1), the mask (section 3.2), training (algorithms 1 and 2), and the MT-net accuracy (table 3).</li>
<li><a href="https://arxiv.org/abs/1909.00025">Flennerhag and others (2020)</a>: warp layers (section 2.2), geometry (equations 7 to 9), local target with and without the second-order term (equations 11 and 12), tables 1 to 4, comparison with the Fisher matrix (appendix G).</li>
<li><a href="https://arxiv.org/abs/1902.03356">Park and Oliva (2019), Meta-Curvature</a>: matrices on the slope (section 3.2), learned together with the start (section 4).</li>
<li><a href={files + 'README.md'}>Programs of this lesson and how to run them</a>, <a href={files + 'summary.stdout.txt'}>all scores</a>, and <a href={files + 'data-provenance.md'}>where the data comes from and what was tried</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a step for each number cannot turn a move, and find the matrix that does; read that matrix as a box with new dials and as fixed layers in a network; learn it from the slope before and the slope after a step; tell T-net, MT-net, WarpGrad and Meta-Curvature apart; and check whether a box is safe in a new valley. You also know its rivals. In the houses the measured curvature of past tasks drew with the learned box. In the network a learned start beat fixed layers alone, both together were the best network, and a calculation without a network beat them all. In a valley that lies another way the box, learned or measured, did great harm.</Prose>
<Prose>Where this leads: <a href={learned}>Learned Optimizers & Learning to Optimize</a> lets the whole rule for a step be learned, not only its direction. <a href={codes}>LEO, CAVIA & Latent Space Meta-Learning</a> moves a few numbers and leaves all weights alone. <a href={bayes}>Bayesian Meta-Learning (BMAML, VERSA)</a> takes up the way without a network: counting from past tasks what to expect of a new one.</Prose>
</section>
</div> };
