import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChanceFigure, DoorFigure, DrawnFigure, EncoderFigure, GapFigure, MissFigure, NightFigure, ScoreFigure } from '../../components/lesson-labs/neural-processes-reading-flow/NpFigures.jsx';
import { AveragesLab, FlowersLab, TonightLab } from '../../components/lesson-labs/neural-processes-reading-flow/NpLabs.jsx';
import { Table } from '../../components/lesson-labs/neural-processes-reading-flow/NpShared.jsx';
import results from '../neural-processes-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neural-processes/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="text" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const problem = topic('meta-learning-problem-formulation'), gp = topic('gaussian-processes-gp'), maml = topic('maml-model-agnostic-meta-learning'), bayesMeta = topic('bayesian-meta-learning-bmaml-versa'), mixture = topic('gaussian-mixture-models-gmm-em-algorithm'), attention = topic('attention-mechanism-bahdanau-luong'), graphs = topic('message-passing-graph-convolutions-gcn-gat-graphsage'), variational = topic('variational-inference'), transformers = topic('transformer-based-meta-learners-tnp-in-context-learners'), matching = topic('matching-networks'), calibration = topic('calibration-conformal-prediction'), pixels = topic('autoregressive-image-models-pixelcnn-imagegpt-var'), testing = topic('hypothesis-testing-confidence-intervals'), shift = topic('meta-learning-evaluation-task-shift-adaptation-baselines');

const two = v => (v === undefined ? '—' : v.toFixed(2).replace('-', '−'));
const mean = row => row.reduce((a, b) => a + b, 0) / row.length;
const scoreRows = (rows, table, counts) => rows.map(([name, key]) => [name, ...counts.map(k => two(table[key]?.[k]))]);
const steadyRows = scoreRows([['exact answer', 'exact'], ['one kernel, fitted on 900 past nights', 'one kernel'], ['one kernel, fitted on 10 past nights', 'kernel from 10 nights'], ['one joint bell, measured on 900 past nights', 'one kind'], ['similar nights', 'similar nights'], ['average night', 'average night'], ['CNP', 'cnp'], ['attentive network', 'attentive']], results.steady, ['1', '3', '10']);
const faultRows = scoreRows([['exact answer', 'exact'], ['kinds of night', 'kinds'], ['one kind of night', 'one kind'], ['one kernel', 'one kernel'], ['similar nights', 'similar nights'], ['average night', 'average night'], ['CNP', 'cnp'], ['attentive network', 'attentive']], results.fault, ['1', '3', '10', '20']);
const shapeRows = scoreRows([['exact answer', 'exact'], ['kinds of night', 'kinds'], ['similar nights', 'similar nights'], ['network with one draw for the night', 'latent']], results.faultShape, ['1', '3', '10', '20']);
const chance = (k, key) => two(results.chance[k][key].distance), counts = ['2', '3', '10'];
const chanceRows = [['exact bells', 'place by place', 'exact | place_by_place'], ['attentive network', 'place by place', 'attentive | place_by_place'], ['network with one draw for the night', 'whole nights', 'latent | whole'], ['kinds of night', 'whole nights', 'kinds | whole'], ['similar nights', 'whole nights', 'similar nights | whole'], ['one kernel', 'whole nights', 'one kernel | whole']].map(([a, b, key]) => [a, b, ...counts.map(k => chance(k, key))]);
const feedRows = [['place by place, the same nights', 'place by place'], ['places in random order', 'random'], ['from early to late', 'early to late'], ['only the luck of 100 draws', '100 draws of the exact answer']].map(([a, key]) => [a, ...counts.map(k => two(mean(results.feeding[k][key])))]);
const widthRows = [['CNP, 16 numbers', 'cnp 16'], ['CNP, 64 numbers', 'cnp'], ['CNP, 256 numbers', 'cnp 256'], ['attentive network, 64 numbers', 'attentive']].map(([a, key]) => [a, two(results.steadyMiss[key]['10']), two(results.steady[key]['10'])]);

export default { title: 'Conditional Neural Processes (CNP) & Neural Processes', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="np-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Past and new tasks with their support sets, as in Meta-Learning Problem Formulation; a belief about a whole curve that is updated by a few points, as in Gaussian Processes (GP). The lesson repeats what it needs from both.">Learn how a network can read a handful of points of a new curve and state at once what the rest looks like and how sure it is, when a simpler model of past curves does better, and why good answers for single places can mislead you about the whole curve.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 without the parts marked “Deeper”.</Prose>

<Prose>A van full of cut flowers is on the road all night. A logger in the back measures the temperature every quarter of an hour, but the radio is poor, and by four in the morning only three readings have come through: 4.6 °C after two hours, 5.7 °C after four and a half, 5.4 °C after seven. The full list will be copied in the morning, when the van is there. You have to decide now whether to order new flowers. What was the rest of the night like, and how sure can you be?</Prose>

<H2>{"1. Three readings and a van full of flowers"}</H2>
<Prose>Two questions hide in this one. The first is about single moments: how warm was it at nine hours, give or take how much? The second is about the night as a whole. The buyer has a rule: <strong>flowers that spent more than two hours in total above 6 °C are lost.</strong> (We invented the rule, the van and all its nights.)</Prose>
<NightFigure />
<Prose>Three points alone answer neither. Any curve can be drawn through them. What helps is behind them in the drawing: past nights, whose full lists you own. They show how fast the temperature moves and how far it strays.</Prose>
<Prose>In the words of <a href={problem}>Meta-Learning Problem Formulation</a>, every night is a task. Tonight is the new task, its readings are the support set, and the missing hours are what we shall be asked about. We want to learn from a thousand past tasks how to complete a new one, at once and without fitting anything tonight.</Prose>
<Prose>Here is where the lesson goes. We build a network that does this: it reads any handful of readings and states a middle and a spread for any hour. That is a <strong>conditional neural process</strong>. It works, and <em>it will not be the best predictor for our van</em>. A plain fitted model of past nights does better on both sorts of night that we shall try. You will see why one would still want to know it, and you will meet a trap that catches every method that answers hour by hour, the exact one included.</Prose>

<H2>{"2. Past nights as teachers"}</H2>
<Prose>How do you learn to complete a night? Take a past night. Cover most of it. Guess the covered hours, then uncover them and see how you did. Next night. A thousand full lists give as many exercises as you like, because each can be covered in a different way.</Prose>
<Prose>Two simple guesses set the floor. The <strong>average night</strong> gives the same answer every time and ignores tonight’s readings. <strong>Similar nights</strong> looks up past nights that agree with the readings and lets each one vote, more if it agrees better.</Prose>
<Prose>There is also a ceiling here, because we made the nights ourselves and know the recipe. In this first world every night is drawn from one <a href={gp}>Gaussian process</a>. A reminder: such a model says that the temperatures at any set of hours follow a joint bell curve, and a <strong>kernel</strong> says how strongly two hours move together. Our nights lie around 5 °C, swing by about 1.5 °C, and two hours stay alike when they are less than about an hour and a half apart. Each reading has a noise of 0.2 °C. We call these <strong>steady nights</strong>. Given some readings, the model returns a middle and a spread for every other hour by solving one set of linear equations. For nights that really come from it, nothing can do better on average. We call that the <strong>exact answer</strong>.</Prose>
<Prose>So why look further? Because somebody had to say “one Gaussian process, with this shape of kernel”. Can the past nights teach a network to complete nights without anyone choosing a family of curves? It would have to do two things: read a handful of points, and say how sure it is. We take them one at a time.</Prose>

<H2>{"3. Reading a handful of points"}</H2>
<Prose>An ordinary network has a fixed number of inputs in a fixed order. Our readings are neither. Tonight there are three, tomorrow eleven, and the list “4.6 at 2 h, 5.7 at 4.5 h” says the same as “5.7 at 4.5 h, 4.6 at 2 h”.</Prose>
<Prose>An average has both properties we need. It takes any number of things, and it does not care about their order. But surely an average of the readings throws nearly everything away? Look at what one can do with averages if one averages the right things.</Prose>
<Prose>Take the points (1, 2), (2, 3) and (4, 7), and look for the straight line that fits best. For every point write down four numbers: <M>{"x"}</M>, <M>{"y"}</M>, <M>{"x^2"}</M> and <M>{"xy"}</M>. Average each over the points: 7/3, 4, 7 and 12. That is enough:</Prose>
<Equation>{"\\begin{aligned}\\text{slope} &= \\frac{\\overline{xy} - \\bar x\\,\\bar y}{\\overline{x^2} - \\bar x^2} = \\frac{12 - 28/3}{7 - 49/9} = \\frac{12}{7} \\\\ \\text{start} &= \\bar y - \\text{slope}\\cdot \\bar x = 0\\end{aligned}"}</Equation>
<Prose>This is the least-squares line. The points themselves are no longer needed. (At least two different <M>{"x"}</M> are, or the bottom of the fraction is 0.) So the trick is not the average. It is what you turn each point into <em>before</em> averaging. Those numbers are called <strong>features</strong>.</Prose>
<Prose>Change the last point, change the order, or read the last point several times. Which of the three leaves the averages alone?</Prose>
<AveragesLab />
<Prose>Order never matters. A repeated point pulls the line towards itself, as it should: it has been read more often.</Prose>
<H3>{"Let a network choose the features"}</H3>
<Prose>For a line, somebody worked out the four features long ago. For nights in a van nobody has. So let a small network turn each reading into <M>{"d"}</M> numbers, and learn which numbers are useful. It is the same network for every reading:</Prose>
<Equation>{"r_j = \\text{read}(x_j, y_j), \\qquad r = \\frac{1}{n}\\sum_{j=1}^{n} r_j"}</Equation>
<Prose>Here <M>{"x_j"}</M> is the hour of reading <M>{"j"}</M>, <M>{"y_j"}</M> its temperature, and <M>{"n"}</M> the number of readings. The column <M>{"r"}</M> of <M>{"d"}</M> averages is all that the rest of the network gets to know about tonight. This part is a <strong>set encoder</strong>.</Prose>
<EncoderFigure />
<H3>{"What an average can lose"}</H3>
<Prose>Two things are worth knowing before you trust it.</Prose>
<Prose><strong>The count.</strong> One reading of 4 °C and sixteen readings of 4 °C at the same moment have the same average. But they should not leave you equally sure. Suppose that the temperature there is known beforehand to within 1.5 °C and a poor thermometer has a noise of 1 °C. After one reading the spread is 0.83 °C, after sixteen 0.25 °C. If the count matters, hand it to the network as an extra number, or add up instead of averaging. A sum keeps the count, but it has a weakness of its own; practice 3 asks you to find it. Neither is <em>the</em> right one.</Prose>
<Prose><strong>Detail.</strong> The sets {"{0, 3, 3} and {1, 1, 4}"} have the same average, 2, and the same average square, 6. Two averages cannot tell them apart; the average cube can (18 and 22). There is a theorem behind this (Wagstaff and colleagues, 2019): for sets of more than <M>{"N"}</M> numbers there are order-free functions without jumps that cannot be written <em>exactly</em> through a sum of <M>{"N"}</M> continuous features. It speaks about exact answers and about some functions. It does not say that your problem needs so many, or how large the mistake would be.</Prose>
<Prose>(Averaging over neighbours in <a href={graphs}>message passing on graphs</a> rests on the same idea.)</Prose>
<Prose>We have a summary of tonight. Now we want to ask it something.</Prose>

<H2>{"4. Saying how sure"}</H2>
<Prose>A second network gets the summary <M>{"r"}</M> and the hour <M>{"x"}</M> that you ask about. It gives two numbers, the <strong>middle</strong> <M>{"\\mu(x)"}</M> and the <strong>spread</strong> <M>{"s(x)"}</M> of a bell curve:</Prose>
<Equation>{"\\bigl(\\mu(x),\\, s(x)\\bigr) = \\text{answer}(r, x)"}</Equation>
<Prose>You may ask about any hour, also one between two quarter hours, and about as many as you like. How do you teach it to be honest about the spread? Mark it with a score that looks at both numbers. If the temperature <M>{"y"}</M> comes out, the <strong>log score</strong> is the logarithm of the height of the stated bell at <M>{"y"}</M>:</Prose>
<Equation>{"-\\frac{(y-\\mu)^2}{2s^2} \\;-\\; \\ln s \\;-\\; \\tfrac12\\ln 2\\pi"}</Equation>
<ScoreFigure />
<Prose>Higher is better. The first term punishes a miss, more so if you claimed to be sure. The second punishes a wide bell that says little. Whoever is wrong and sure pays most: −12.73. A single log score means nothing by itself. Differences count: an average lead of 0.1 means about 10% more height at what really happened.</Prose>
<Prose>Why does this make the network honest? Fix the readings and think of all nights that fit them. The average score is highest when <M>{"\\mu"}</M> is the mean of those nights at that hour and <M>{"s"}</M> their standard deviation. (Set the two slopes of the average score to zero and you find exactly that.) So with enough past nights and a flexible enough network, training aims at the best single bell for each hour.</Prose>
<Prose>Training is the exercise of section 2. Take 32 past nights, show between 1 and 40 readings of each, ask about other hours too, raise the log score by a small step, repeat. Here is the whole network in PyTorch:</Prose>
<CodeBlock language="python">{`class CNP(nn.Module):
    def __init__(self, d=64):
        super().__init__()
        self.read = net(2, d)
        self.answer = net(d + 1, 2)

    def forward(self, x, y, asked):
        # x, y: (nights, n, 1)
        # asked: (nights, m, 1)
        r_j = self.read(torch.cat([x, y], -1))
        r = r_j.mean(1, keepdim=True)
        r = r.expand(-1, asked.shape[1], -1)
        out = self.answer(
            torch.cat([r, asked], -1))
        middle, raw = out[..., 0], out[..., 1]
        spread = 0.05 + 0.95 * softplus(raw)
        return Normal(middle, spread)`}</CodeBlock>
<Prose>That is a <strong>conditional neural process</strong>, CNP for short (Garnelo and colleagues, 2018). For a new night it needs one pass and no gradient step. <a href={maml}>MAML</a> also learns from past tasks, but adapts by a few steps of training on the support set; here the reading <em>is</em> the adapting. If one more reading arrives, only its own features must be computed and mixed into the average.</Prose>
<FlowCheck prompt="The smallest spread this network can state is 0.05 °C. Why have a floor at all?"><Prose>Without one, training could raise the score without end at a place where it happens to know the answer, for example a reading that it is shown and asked about. A bell of width zero has infinite height. The floor lies below the noise of the thermometer, 0.2 °C, so it costs nothing elsewhere.</Prose></FlowCheck>
<Prose>Is it any good?</Prose>

<H2>{"5. Steady nights: a fitted kernel wins"}</H2>
<Prose>Everybody now gets the same 1,000 past nights: 900 to learn from, and 100 to choose settings with, or the moment to stop training. Then all are asked about the same 400 new nights. We repeat this with five different pasts and five fresh networks, and print the mean.</Prose>
<Prose>The strongest simple rival is <strong>one kernel</strong>: a Gaussian process whose level, swing, length and noise are fitted once, to the past nights. Mind what it is given: the <em>formula</em> of the kernel, and it is the true one of these nights. The network is not told. A rival without that gift is <strong>one joint bell</strong>: take the mean of the past nights at each of the 41 moments, and measure how every two moments vary together. No kernel is chosen.</Prose>
<Table caption="Steady nights: mean log score at the hidden hours, higher is better" headings={['Answer', '1 reading', '3 readings', '10 readings']} rows={steadyRows} />
<Prose>The fitted kernel is as good as the exact answer. Because it was handed the right formula, only four numbers were left to fit, and ten past nights are nearly enough. The attentive network, which we meet in a moment, stays behind: with ten readings by 0.20 on average over five runs (95% t interval 0.16 to 0.25: the range from a t test on the five differences, see <a href={testing}>Hypothesis Testing & Confidence Intervals</a>). This is not only the gift of the formula: the joint bell without a kernel leads the network as well, by 0.08 with three readings (0.05 to 0.10) and 0.20 with ten (0.15 to 0.25). With one reading both leads are 0.03 and may be nothing (kernel: −0.002 to 0.065). The CNP is much further back, and with ten readings even similar nights beat it. Whoever knows that the nights come from one Gaussian process has no reason to train a network.</Prose>
<H3>{"It misses what it was told"}</H3>
<MissFigure />
<Prose>One night, ten readings. The band of the CNP is wide, and its middle passes beside points that the network has just read. On average over the test nights its middle is off by 0.58 °C <em>at the readings themselves</em>. Kim and colleagues (2019) described the same fault and called it <strong>underfitting</strong>.</Prose>
<Prose>Their explanation: the average gives every reading the same weight, whichever hour you ask about. If you want to know how warm it was at nine hours, the reading at 8.75 h matters far more than the one at 2 h. The exact answer knows this: its weights depend on the distance between the hours. The CNP has to pack everything into one column first and find the right detail again afterwards.</Prose>
<DoorFigure />
<Prose>The repair is to let <strong>each asked hour take its own average</strong>. The asked hour is compared with the hour of every reading, the comparison becomes weights that add up to 1, and these weights form the average. That is <a href={attention}>attention</a>, with the asked hour as the query, the hours of the readings as keys and their features as values:</Prose>
<Equation>{"r(x) = \\sum_{j=1}^{n} w_j(x)\\, r_j, \\qquad \\sum_{j} w_j(x) = 1"}</Equation>
<Prose>How to compare two hours is learned too. If all weights are equal, the CNP is back. We call it the <strong>attentive network</strong>; the paper’s version, the attentive neural process, has further parts. (<a href={matching}>Matching Networks</a> let support examples vote in the same way, for classes instead of curves.)</Prose>
<Table caption="Steady nights, 10 readings: does a longer column help? (width 16 and 256: three runs, the others five; 8,000 steps each)" headings={['Network', 'Miss at the readings, °C', 'Log score at the hidden hours']} rows={widthRows} />
<Prose>Own averages cut the miss at the readings to about a quarter. A longer column does not: with 16, 64 or 256 numbers the CNP is about equally far off. We had expected 256 to help. So a short column is not the reason, at least not at this length of training. The explanation of Kim and colleagues may still be right, but our table does not show it. What it shows is that own averages repair most of the fault.</Prose>
<Prose>The price of own averages: with <M>{"n"}</M> readings and <M>{"m"}</M> asked hours the CNP does work in proportion to <M>{"n + m"}</M>, the attentive network to <M>{"n \\cdot m"}</M>. The exact answer solves equations, in proportion to <M>{"n^3"}</M>. With ten readings nobody notices any of this. With ten thousand you would.</Prose>
<Prose>Try the three answers on twenty nights. Start with the CNP and add readings: does the miss at the readings go away? Then switch to the attentive network and to the exact answer.</Prose>
<TonightLab />
<Prose>The networks run in your browser; they are the first of our five runs. Choose “with a fault” only after you have looked at a few steady nights: that is where we go next.</Prose>

<H2>{"6. Nights that no single kernel fits"}</H2>
<Prose>So far the van was kind to the kernel. Now let the cooling fail. On a <strong>fault night</strong> the van starts at about 4 °C. At some moment, any moment of the ten hours being equally likely, the cooling breaks and the temperature settles around 7 °C. On top there is a wobble of 1 °C, slow as before, and the same noise.</Prose>
<Prose>No single Gaussian process describes such nights: a joint bell curve cannot say “either still 4 or already 7”. The exact answer can still be worked out. For each possible moment of the fault the night is a Gaussian process around a known step. Weigh the moments by how well each explains the readings, and mix.</Prose>
<Prose>Is this at last the place for a network? Before we say so, one more simple rival. If one bell curve over whole nights is too poor, take several: <strong>kinds of night</strong>, each with its own average night and its own way of varying. This is a <a href={mixture}>Gaussian mixture</a> whose points are whole nights, 41 numbers long. It is fitted to the past nights in a few seconds. How many kinds, 5, 10, 20 or 40, is chosen on the 100 nights kept aside; it was 40 every time, the most we offered. So was the strength with which each kind is pulled towards the common way of varying. More of either might do better still. (One kind of night is the joint bell of section 5.) For a new night, each kind is weighed by how well it explains the readings.</Prose>
<Table caption="Fault nights: mean log score at the hidden hours, as one bell for each hour (five pasts of 1,000 nights, the same for all)" headings={['Answer', '1 reading', '3 readings', '10 readings', '20 readings']} rows={faultRows} />
<GapFigure />
<Prose>In the drawing every mark is one of five runs; left is better. The kinds of night win. With three readings they lead the attentive network by 0.09 (95% t interval 0.07 to 0.12), with ten by 0.14 (0.12 to 0.16), in every run. With twenty readings the lead has shrunk to 0.02 and may be nothing (−0.03 to 0.08).</Prose>
<Prose>Among the others it depends on how much you have been told. With one reading similar nights are ahead of the attentive network, by 0.04 (0.02 to 0.07). With three readings the attentive network and similar nights are level: many past nights agree with three points. With ten readings hardly any past night fits everywhere, and similar nights fall far behind. The network leads them by 0.32 there, and one kernel by 0.23. If we had stopped at those two rivals, this section would now praise the network.</Prose>
<Prose>(On the steady nights of section 5 the kinds of night are ahead of the network too, by 0.19 with ten readings.)</Prose>
<div className="np-branch">
<p className="np-branch-head"><strong>Deeper: more than one bell, and a world that we changed.</strong> You can go on with the next heading and lose nothing.</p>
<Prose>Our networks may state only one bell for each hour, so the table compares everybody’s best single bell. The mixtures know more: at one hour they can hold two bumps, one at 4 and one at 7. Scored with their full shape, the exact answer and the kinds of night gain another tenth. (The network with one draw for the night, a relative of the CNP, comes in section 7. As single bells it scores about like the CNP.)</Prose>
<Table caption="Fault nights: mean log score with the full shape" headings={['Answer', '1 reading', '3 readings', '10 readings', '20 readings']} rows={shapeRows} />
<Prose>We must also own up to a choice. Our first fault nights had a wobble of 0.3 °C. In a pilot with three readings, looking up similar nights came within 0.09 of the exact answer. The attentive network was as close, the network with one draw 0.17 behind. When a simple vote is that good, there is little left to compare, so we raised the wobble to 1 °C before the final runs. The nights of this section are therefore not a neutral pick: they were chosen to be harder for similar nights.</Prose>
<Table caption="The first fault nights, wobble 0.3 °C, 3 readings. Pilot runs: one past for similar nights, one run of each network with 16,000 steps. The networks saw fresh nights at every step, similar nights had 1,000, with settings picked on the test nights themselves. The rows only explain the choice; do not compare them with the tables above." headings={['Answer', 'Log score', 'Exact answer, scored the same way on the same nights']} rows={[['similar nights, full shape', '−0.51', '−0.43'], ['network with one draw for the night, full shape', '−0.61', '−0.44'], ['attentive network, one bell', '−0.86', '−0.78']]} />
<p className="np-branch-end">End of the deeper part.</p>
</div>
<H3>{"What the network does not need"}</H3>
<Prose>The kinds of night in this form need complete past nights, all on the same 41 moments. If one logger writes every seven minutes and another at odd times, you must first bring them onto one grid, or model the curves in another way. The network never saw a grid. Each reading comes with its own hour, any hour can be asked, and nobody chose a kernel or a number of kinds. We state this as a property. We have not shown a case in which it wins.</Prose>

<H2>{"7. Are the flowers lost?"}</H2>
<Prose>Back to the buyer. We have a bell for every quarter of an hour. Surely that is enough to work out the chance of more than two hours above 6 °C? Draw a temperature for each quarter hour from its bell, count the hours, and repeat a few thousand times.</Prose>
<Prose>Do it for a fault night with 5.5 °C read after two hours and again after seven. The result is that the flowers are lost in <strong>98%</strong> of the drawn nights. We used the best possible bells, from the exact answer. And yet the true chance is <strong>71%</strong>.</Prose>
<DrawnFigure />
<Prose>Look at what was drawn. Place by place, the temperature jumps every fifteen minutes, as no van ever does. Some quarter hours land above 6 °C on almost every such night, and their number hardly varies. In a real night the hours hold together: if it is warm at five hours, it is warm at a quarter past five. So one night has five hours above the limit and another has none.</Prose>
<Table caption="Fault night, 5.5 °C read at 2 h and at 7 h (exact formulas, 40,000 drawn nights)" headings={['Nights drawn', 'Hours above 6 °C, mean', 'Their spread', 'Chance that the flowers are lost']} rows={[['whole', '3.06', '1.60', '0.71'], ['place by place, best single bells', '3.43', '0.68', '0.98']]} />
<Prose>A bell for each hour says nothing about how the hours go together. The mean number of hours is still nearly right, because the mean of a sum is the sum of the means, whether the parts hang together or not. (The rest of the gap, 3.43 against 3.06, comes from pressing two bumps into one bell.) The <em>spread</em> of the hours is far too small, and so every chance about the whole night is pushed towards 0 or towards 1:</Prose>
<ChanceFigure />
<Prose>With 4 °C read twice, the true chance is 28% and place by place says 2%. That is a florist who does not order new flowers. 5.5 °C is close to the worst case. Over 300 fault nights with readings at random hours, the best bells place by place are off by 0.11 on average with two readings, 0.07 with three and 0.02 with ten. With two readings, one night in four is off by more than 0.2.</Prose>
<Prose>This is no fault of the network. It follows from the question that we put to it. For the whole night, we need whole nights.</Prose>
<FlowersLab />
<Prose>One thing in the last line hardly changes when you switch between the two ways of drawing: the chance for the single moment, 4.5 h. For one place, one bell is fair enough (up to its shape). Trouble starts with “in total”, “at any time” and “the longest”.</Prose>
<H3>{"First repair: one draw for the whole night"}</H3>
<Prose>Let the summary not be a fixed column but a belief about a few hidden numbers <M>{"z"}</M>, 16 in ours. Draw one <M>{"z"}</M>. It decides what kind of night this is, and all hours are answered with the same <M>{"z"}</M>. Draw again for another night. Hours now move together, because they share a cause. This is the <strong>neural process</strong> without the word “conditional” (Garnelo and colleagues, 2018). For contrast it is often called the latent version.</Prose>
<Equation>{"z \\sim \\text{belief}(r), \\qquad \\bigl(\\mu(x),\\, s(x)\\bigr) = \\text{answer}(z, x)"}</Equation>
<Prose>Training it is harder, because the score of a night is now an average over all <M>{"z"}</M>. We estimate it with 8 draws. (<a href={bayesMeta}>Bayesian Meta-Learning (BMAML, VERSA)</a> also draws hidden numbers for a task; there they are the task’s own parameters.)</Prose>
<div className="np-branch">
<p className="np-branch-head"><strong>Deeper: the paper’s objective.</strong> You can go on with the next heading and lose nothing.</p>
<Prose>The original paper trains with an objective that looks like the bound of <a href={variational}>variational inference</a>: draw <M>{"z"}</M> from a belief that has seen the whole night, and pay for the distance to the belief from the readings alone. The exact belief of the model after the readings cannot be computed, so the network’s own belief is put in its place. Foong and colleagues (2020) point out that after this swap the objective is no longer a valid bound on the model’s likelihood, and they often got better results by estimating the likelihood directly with several draws, as we do. The logarithm of an average of 8 draws lies too low on average; they used 16 to 32. So read our numbers for this version as the numbers of this set-up.</Prose>
<p className="np-branch-end">End of the deeper part.</p>
</div>
<H3>{"Second repair: feed the guesses back"}</H3>
<Prose>The other repair needs no new network. Take the attentive network from section 6. Pick a hidden hour, draw a temperature from its bell, and add it to the readings <em>as if it had been measured</em>. Pick the next hour and ask again. The second draw knows the first, the third knows both, and after all hours you hold one whole night. Repeat for the next night. The paper’s name is autoregressive use of a CNP (Bruinsma and colleagues, 2023); <a href={pixels}>image models</a> that write pixel after pixel work alike.</Prose>
<Table caption="Fault nights: how far the stated chance of loss lies from the exact one (mean distance over 300 nights, five runs)" headings={['Method', 'Nights drawn', '2 readings', '3 readings', '10 readings']} rows={chanceRows} />
<Table caption="The attentive network with its guesses fed back (mean distance over 200 of these nights, 100 drawn nights each, three runs)" headings={['Order', '2 readings', '3 readings', '10 readings']} rows={feedRows} />
<Prose>Both repairs help when little is known. With two readings the attentive network place by place is off by 0.12. One draw for the night brings its network to 0.07, and guesses fed back in random order bring the attentive one to 0.04 (from 0.13 on the same 200 nights), of which about 0.02 is the luck of drawing only 100 nights. With ten readings the picture changes. Feeding back still helps, but the network with one draw is now worse than place by place. (It reads tonight through one plain average, as the CNP does. Whether that is the reason, we did not test.)</Prose>
<Prose>And again the kinds of night are the ones to beat: a joint model of the whole night answers questions about the whole night, with an error of 0.02 throughout. With two readings even similar nights, at 0.03, are nearer than either repair.</Prose>
<Prose>What does feeding back cost? With 3 readings there are 38 hidden places, so one night takes 38 passes instead of one. And something is given up: the answer depends on the order of the places. The authors draw a new random order for every night, and we see why: from early to late is much worse here, no better than place by place. They prove that for an <em>ideal</em> CNP the method is at least as good as the best joint bell curve, measured by the average log score. For our network that is a hope which the table supports. Our networks were trained with up to 40 readings, so the growing list never leaves what they know.</Prose>
<Prose>A third way is to let the network state one joint bell for all asked places, with numbers for how they vary together (Bruinsma and colleagues, 2021). We did not run it.</Prose>

<H2>{"8. What to use, and when"}</H2>
<H3>{"Another van"}</H3>
<Prose>All of this was learned from past nights, and holds for nights like them. Suppose that a new van has thinner walls and its temperature changes twice as fast. The methods still answer from the old nights:</Prose>
<Table caption="Nights that change twice as fast, 10 readings, answered by what was learned on steady nights (400 nights, five runs)" headings={['Answer', 'Truth inside the stated 95% range, old nights', 'The same, faster nights', 'Log score, faster nights']} rows={[['exact answer for each sort', '95%', '95%', '−0.99'], ['one kernel, from the old nights', '95%', '62%', '−2.84'], ['attentive network, from the old nights', '92%', '68%', '−2.11']]} />
<Prose>Ranges that should hold 95 times in 100 hold about 65 times. The network is hit a little less hard than the kernel. Both are badly wrong.</Prose>
<Prose>Nothing in the answer warns you. Check with the full lists that arrive each morning: how often did the truth lie inside the stated range? (<a href={calibration}>Calibration & Conformal Prediction</a> and <a href={shift}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> go on from here.)</Prose>
<H3>{"The waves of the MAML lesson"}</H3>
<Prose>The lesson on <a href={maml}>MAML</a> adapts to waves with a few gradient steps. Our two networks learn the same waves and need no step. We tried each once. Do not rank them against MAML from this table: it is one run, on other tasks than MAML’s, and with more steps MAML’s 0.111 falls to 0.085. One thing is plain, though. Two shared curves, learned from past waves and mixed, do far better than all of them.</Prose>
<Table caption="Waves of the MAML lesson: mean squared error, lower is better (networks: one run, 128 numbers wide, no spread below 0.15, 375,000 past tasks, scored on validation tasks; the other rows are printed there, scored on test tasks)" headings={['Method', '5 points', '10 points']} rows={[['CNP (one run)', '0.182', '0.095'], ['attentive network (one run)', '0.107', '0.039'], ['MAML, 10 steps, 375,000 past tasks', '0.344', '0.111'], ['shared curves learned from 10,000 past tasks', '0.003', '0.002']]} />
<H3>{"What to tell the buyer"}</H3>
<Prose>It is four in the morning, and the readings are 4.6, 5.7 and 5.4 °C. The exact answers (<a href={files + 'tonight.py'}>tonight.py</a>):</Prose>
<Table caption="The night of the beginning, by the sort of night that the van has" headings={['Sort of night', 'At nine hours, °C', 'Flowers lost, whole nights', 'Flowers lost, place by place']} rows={[['steady', '5.1 ± 1.4', '29%', '14%'], ['with a fault', '6.4 ± 1.4', '58%', '79%']]} />
<Prose>So it matters most which past nights belong to this van. If its cooling holds, the flowers are probably fine; if it is a van of fault nights, they are more likely lost than not. Order new ones when they cost less than that share of the damage that a failed delivery does. And place by place would have misled you both times: too hopeful for the steady van, too gloomy for the other.</Prose>
<Prose>And the question behind it? Yes, a network can learn from many past curves to look at a handful of points of a new one and say at once what the rest looks like and how sure it is. It turns each point into features, averages them, and states a bell for any place you ask. An own average for every asked place makes it much sharper. For our van, though, a model of whole nights that was fitted in seconds did better: one kernel, or one joint bell, on steady nights, several kinds of night on fault nights. (Two cases stayed open: a steady night with one reading and a fault night with twenty.) And whatever model you use, a question about the whole night needs whole nights.</Prose>
<Table caption="Which one?" headings={['What you have', 'Start with', 'Watch out for']} rows={[
  ['past curves of one smooth sort, and a kernel formula that suits them', 'a Gaussian process with that kernel fitted', 'a wrong formula (ours was given the true one); jumps; several sorts'],
  ['many complete past curves of one sort on one grid, no formula', 'one joint bell, measured on them', 'fewer past curves than places on the grid'],
  ['many complete past curves on one grid, of several sorts', 'a mixture of kinds of curve, its size chosen on curves kept aside', 'too few curves for each kind'],
  ['many past curves at irregular places, and no family that you trust', 'an attentive network, beside every simple rival you can fit', 'misses at the given points; what it never saw'],
  ['a question about the whole curve', 'any of them, but with whole curves drawn: a joint model, one shared draw, or guesses fed back', 'chances put together from separate places']]} />

<H2>{"Run it yourself"}</H2>
<Prose>The first program does the small sums of the lesson and the chances for the flowers. It needs NumPy and, in the same folder, <a href={files + 'van.py'}>van.py</a>, which makes the nights and holds the exact answer. The second trains a small CNP on steady nights in about a minute; it is shorter than the runs in the tables, and its numbers are worse. The programs behind the tables are listed in the <a href={files + 'README.md'}>README</a>.</Prose>
<Program file="by_hand.py" />
<Output file="by_hand.stdout.txt" />
<Program file="small_cnp.py" />
<Output file="small_cnp.stdout.txt" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A parabola from averages — warm-up"}</H3>
<Prose>You want the least-squares parabola <M>{"y = a + bx + cx^2"}</M> through any number of points, and may keep only averages of features. Which features do you need, and how many are they?</Prose>
<details><summary>Hint</summary><Prose>Set the three slopes of the mean squared miss to zero. Which averages appear?</Prose></details>
<details><summary>Solution</summary><Prose>Multiply the miss by 1, by <M>{"x"}</M> and by <M>{"x^2"}</M> and average. What appears is <M>{"x, x^2, x^3, x^4"}</M> and <M>{"y, xy, x^2y"}</M>: seven averages. With three equations for three unknowns they fix the parabola, provided that there are at least three different <M>{"x"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Two forecasters — warm-up"}</H3>
<Prose>For the same hour, Ada states 5 ± 1 °C and Ben states 6 ± 0.25 °C. It was 5.6 °C. Whose log score is higher? A colleague says: “So that one is the better forecaster.”</Prose>
<details><summary>Hint</summary><Prose>The term <M>{"\\tfrac12\\ln 2\\pi = 0.92"}</M> is the same for both. Leave it out if you only compare.</Prose></details>
<details><summary>Solution</summary><Prose>Ada: −0.36/2 − 0 − 0.92 = −1.10. Ben: −0.16/0.125 + 1.39 − 0.92 = −0.81. Ben is ahead by 0.29. One case proves little: had it been 5.3 °C, Ben would have scored −3.45 and Ada −0.96. Compare means over many hours of many nights, and count a night as one case, because hours of one night go together.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Sums at forty — core"}</H3>
<Prose>A colleague replaces the average by a sum, “because the count must not get lost”, and trains on 1 to 10 readings. In the field a better radio delivers 40. What may go wrong, and what would you do? Would the average have been safe?</Prose>
<details><summary>Hint</summary><Prose>How long is the column that the second network receives, compared with those it was trained on?</Prose></details>
<details><summary>Solution</summary><Prose>The sum of 40 columns is about four times as large as the largest it ever saw. The second network then works outside its training, where nothing holds its answers in check. Train on up to 40 readings, or hand over the average and the count (and train with those counts too). The average stays in the familiar range of sizes, so it is less likely to go astray, but the network has never learned to become surer than ten readings justify. Test it at 40 in either case.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The river wall — core"}</H3>
<Prose>A model gives, for every hour of the coming week, a bell for the height of a river. For each single hour the chance of topping the wall is 1%. Somebody multiplies: “168 hours, so the chance of staying dry is 0.99 to the power 168, or 18%.” What does this assume? High water comes and goes slowly, so neighbouring hours rise and fall together. Is the true chance of a flood larger or smaller than the 82% that follow? Between which two values do you expect it?</Prose>
<details><summary>Hint</summary><Prose>Think of the two extremes: hours that know nothing of each other, and hours that all rise and fall together.</Prose></details>
<details><summary>Solution</summary><Prose>It assumes that hours are independent. High water at noon makes high water at one o’clock likely, so the 1% hours come in clumps: fewer weeks have a flood, and those that do have many hours of it. The chance is smaller than 82%. If all hours moved as one, it would be 1%. So for hours that rise and fall together expect something between 1% and 82%; the bells alone do not say where. (Without that condition only the lower end is sure. If floods avoided each other’s hours, the chance could even reach 100%.) You need whole weeks, drawn or taken from the past.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The calm cellar — core"}</H3>
<Prose>A cellar behaves like our steady nights. Its cheese is fine if no two neighbouring readings, a quarter of an hour apart, differ by more than 1.2 °C in the whole night. Someone has a correct bell for every quarter hour and draws nights from them place by place. Does the chance of “fine” come out too high or too low? In section 7 the reason was that the total of the drawn hours varies too little. Is that the reason here too?</Prose>
<details><summary>Hint</summary><Prose>Draw two neighbouring quarter hours separately from the same wide bell. How far apart do they usually land? How far apart are they in a real night?</Prose></details>
<details><summary>Solution</summary><Prose>Far too low. Separate draws jump, so almost every drawn night breaks the rule somewhere. With 5.5 °C read at 2 h and at 7 h, whole nights are fine in 97% of cases, nights drawn place by place never (40,000 tries each) (<a href={files + 'practice_steps.py'}>practice_steps.py</a>). So it is not the same reason: for the flowers the total varied too little, here the steps vary too much. Both have one cause: neighbouring hours that no longer go together.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Thirty growth curves — choice"}</H3>
<Prose>A nursery has the heights of 30 plants of one variety over a season, each measured on its own days, about 15 times. For a new plant with four measurements it wants the rest of the curve with a range. A consultant proposes an attentive neural process. What do you try first? What would change your mind?</Prose>
<details><summary>Hint</summary><Prose>Count the past tasks. How many past nights did the fitted kernel need in section 5?</Prose></details>
<details><summary>Solution</summary><Prose>First a Gaussian process around the average growth curve, with its kernel fitted on all 30 plants. It takes measurements on any day. Thirty curves are very few for a network. Beside it, for control, the average curve moved to fit the four measurements. Check by leaving out one plant at a time: log score, and the share of truths inside the range. What would change my mind: thousands of plants, clearly different sorts of curve, and a network that beats both on plants kept aside.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The longest warm spell — coding, stretch"}</H3>
<Prose>Change the buyer’s rule: flowers are lost if they spend more than two hours above 6 °C <em>without a break</em>. Use <code>van.py</code> to work out the chance for a fault night with 5.5 °C read at 2 h and 7 h, once from whole nights and once place by place. First guess in which direction the second one errs.</Prose>
<details><summary>Hint</summary><Prose>Use <code>whole_nights</code> and <code>one_bell</code> as <code>by_hand.py</code> does. For the longest run, go through the 41 places and count up, back to zero at each place below the limit. More than two hours means at least nine readings in a row.</Prose></details>
<details><summary>Solution</summary><Prose>Whole nights: 52%. Place by place: 2%, and the longest warm spell lasts one hour on average instead of two. Under the old rule the separate bells made the chance too high; now they make it far too low, because separate draws keep breaking the spell. The program is <a href={files + 'practice_longest_spell.py'}>practice_longest_spell.py</a>.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Garnelo and colleagues (2018), <a href="https://arxiv.org/abs/1807.01613">Conditional Neural Processes</a>. Section 2 is our sections 3 and 4 in the authors’ words; section 4 completes pictures from a few pixels.</li>
<li>Kim and colleagues (2019), <a href="https://arxiv.org/abs/1901.05761">Attentive Neural Processes</a>. Look at their first figure beside ours in section 5.</li>
<li>Reading the whole set with a transformer: <a href={transformers}>Transformer-Based Meta-Learners (TNP, In-Context Learners)</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026.</Prose>
<ul><li>Garnelo, Rosenbaum, Maddison and colleagues (2018), <a href="https://arxiv.org/abs/1807.01613">Conditional Neural Processes</a>, sections 2 and 4.1.</li>
<li>Garnelo, Schwarz, Rosenbaum and colleagues (2018), <a href="https://arxiv.org/abs/1807.01622">Neural Processes</a>, the shared draw and equation 9.</li>
<li>Kim, Mnih, Schwarz and colleagues (2019), <a href="https://arxiv.org/abs/1901.05761">Attentive Neural Processes</a>: underfitting, and attention as the repair.</li>
<li>Wagstaff, Fuchs, Engelcke, Posner and Osborne (2019), <a href="https://arxiv.org/abs/1901.09006">On the Limitations of Representing Functions on Sets</a>, theorems 4.1, 4.3 and 4.4.</li>
<li>Foong, Bruinsma, Gordon and colleagues (2020), <a href="https://arxiv.org/abs/2007.01332">Meta-Learning Stationary Stochastic Process Prediction with Convolutional Neural Processes</a>: what the objective of neural processes is, and training by the likelihood.</li>
<li>Bruinsma, Markou, Requeima and colleagues (2023), <a href="https://arxiv.org/abs/2303.14468">Autoregressive Conditional Neural Processes</a>, procedure 2.1 and proposition 2.1.</li>
<li>Bruinsma, Requeima, Foong, Gordon and Turner (2021), <a href="https://arxiv.org/abs/2101.03606">The Gaussian Neural Process</a>: one joint bell for all places.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_neural_processes.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why an average makes order irrelevant and what it can lose. You can follow a CNP from the readings to a bell for any place, work out its log score, and say what an own average for each place repairs and costs. You can show with one night why correct bells place by place give a wrong chance for the whole night, and name two repairs with their price.</Prose>
<Prose>In one line: a network can learn to complete a curve in one pass, but in our two worlds a fitted model of whole nights did it better.</Prose>
<Prose>Lessons that continue from here: <a href={transformers}>Transformer-Based Meta-Learners (TNP, In-Context Learners)</a> for readings that also look at each other, <a href={bayesMeta}>Bayesian Meta-Learning (BMAML, VERSA)</a> for where the sureness about a new task comes from, and <a href={gp}>Gaussian Processes (GP)</a> for the exact answer in full.</Prose>
</section>
</div> };
