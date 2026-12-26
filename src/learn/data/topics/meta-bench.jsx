import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CandidatesFigure, ChartRowsFigure, GapFigure, LabelsFigure, PaperFigure, TagsFigure } from '../../components/lesson-labs/meta-bench-reading-flow/MbenchFigures.jsx';
import { ChartsLab, LineLab } from '../../components/lesson-labs/meta-bench-reading-flow/MbenchLabs.jsx';
import { Table, fixed, signed } from '../../components/lesson-labs/meta-bench-reading-flow/MbenchShared.jsx';
import results from '../meta-bench-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/meta-bench/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;

/* Every measured number in the text comes from the saved runs. Index 0 to 3: habits of strength 0.25, 0.5, 1, 1.5. */
const one = results.scores['1 shot'], p = (v, digits = 1) => `${fixed(100 * v, digits)}%`, pm = ([m, h]) => `${p(m)} ± ${fixed(100 * h, 1)}`;
const lead = results.gaps['8 passes - 1 pass']['1 shot'], leadPm = (i, digits = 1) => `${fixed(lead[i].mean[0], digits)} ± ${fixed(lead[i].mean[1], digits)}`;
const total = a => a.reduce((s, v) => s + v, 0), many = v => v.toLocaleString('en-US'), worlds = results.worlds.length;
const slips = name => results.mistakes[name][0], span = a => `${Math.min(...a)} to ${Math.max(...a)}`;
const { close, far } = results.charts, back = (pair, size) => total(pair.reversed[size]), usual = pair => fixed(Math.abs(total(pair['160'].map(r => total(r) / 5)) / worlds), 1);
const paper = results.paper, gap = (reader, kind) => `${signed(paper[reader][kind].mean[0], 1)} ± ${fixed(paper[reader][kind].mean[1], 1)}`, ahead = (reader, kind) => paper[reader][kind].worlds.filter(v => v > 0).length;
const pale5 = results.palePaper5;
const kinds = [['ordinary', 'ordinary paper'], ['specks', 'specks'], ['negative', 'negative'], ['pale', 'pale ink'], ['mean', 'mean of the four']];

export default { title: 'Meta-Learning Benchmarks', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mbench-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Past and new tasks, as in Meta-Learning Problem Formulation; ways, shots and episodes, as in Few-Shot Learning & N-Way K-Shot Setup; standard errors and 95% intervals, as in Hypothesis Testing & Confidence Intervals.">Learn what a score on Omniglot, miniImageNet, Meta-Dataset, VTAB or Meta-World tells you, what it hides, and how to choose the benchmark that fits your own question.</LessonIntro>

<Prose opening="route">For a first pass, leave out the parts marked “Deeper”.</Prose>

<Prose>Two friends read an eye chart that holds one line of very large letters. Both read every letter. Are their eyes equally good? You cannot say: the chart was too easy to tell them apart. Hang up a chart with smaller lines, and one of them may stop at the fourth line and the other at the seventh. Now let one of them wear glasses, and the scores change again, though nobody’s eyes did. A benchmark is such a chart, made for learning methods: a fixed collection of tasks, with rules, that everyone can use. What does the number that comes out of it tell you, and which chart should you hang up?</Prose>

<H2>{"1. A perfect score from two unequal readers"}</H2>
<Prose>Let us hang up a chart of our own. A small program draws invented signs, each in the hand of 20 invented writers. It is the world of <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>, and the exam is the one from there: a reader sees one example of each of five new signs and must name further drawings of them. That is 5-way 1-shot; one such task is an episode. A guesser gets 20%.</Prose>
<Prose>Our two readers are the same small neural network, trained on the same past signs. One went through them once (1 pass), the other eight times (8 passes). After that they learn nothing more. We only change the chart: the same new signs by the same writers, whose habits, such as slant and wobble, are made weaker or stronger.</Prose>
<ChartRowsFigure />
<Prose>With very steady hands both readers are close to perfect: {p(one['1 pass'][0][0])} and {p(one['8 passes'][0][0])}. With ordinary hands they get {p(one['1 pass'][2][0])} and {p(one['8 passes'][2][0])}. The readers are the same in every row. Only the chart is different, and on the top line a large difference between them is nearly invisible.</Prose>
<Prose>(Each number is a mean over {worlds} worlds. A world has its own signs, writers and training, and each reader answers 45,000 questions in it.)</Prose>
<Prose>So a score does not belong to the reader alone. What else is inside it?</Prose>

<H2>{"2. What must stand beside the number"}</H2>
<Prose>An optician notes the distance, which eye was covered and whether you wore glasses. The same notes for a benchmark are called its <strong>protocol</strong>. You already know two lines of it, ways and shots. The others are just as able to move the score:</Prose>
<ul><li>which classes were used for the test, and how many;</li>
<li>how large the pictures were, and how large the network;</li>
<li>what help came from <em>outside</em> the benchmark, such as a network already trained on other pictures;</li>
<li>whether each question was answered alone, or all questions of an episode together;</li>
<li>how many episodes were run, and what the ± beside the score covers.</li></ul>
<Prose>Outside help is the pair of glasses. Here are two published scores. Both stand under the heading “miniImageNet, 5-way 1-shot”, a well-known set of small everyday pictures.</Prose>
<TagsFigure />
<Prose>The first is the Prototypical Network of Snell and colleagues (2017). The second is a much larger network, tested by Hu and colleagues (2022). Before it ever saw this benchmark it had learned from ImageNet, without labels. The pictures of miniImageNet were taken from ImageNet, so the pictures it had learned from overlap with those of the test. The authors say so, and doubt that it explains much. These two scores answer different questions, and we do not rank them. The first asks: how far do you get from 64 classes alone? The second asks: how well can a large ready-made network be turned to new classes?</Prose>
<Prose>Even the name can mean two things. The first miniImageNet of Vinyals and colleagues (2016) had 80 classes for training and 20 for testing. Snell and colleagues, like many after them, used another choice of classes: 64 for training, 16 for validation and 20 for testing. Same name, other letters on the chart.</Prose>
<FlowCheck prompt="A paper beats an older score on miniImageNet by 6 points, at the same ways and shots. It uses 224 × 224 pictures; the old one used 84 × 84. What have you learned about the new method?"><Prose>Nothing certain. The larger pictures alone may be worth some points, or all six. You would need the old method on large pictures, or the new one on small ones.</Prose></FlowCheck>
<Prose>Suppose, then, that two methods were tested under one and the same protocol. Can the number now tell them apart? Our own two readers were, and on the top line it hardly could.</Prose>

<H2>{"3. Where a chart tells you most"}</H2>
<Prose>Everyone reads the largest line, nobody reads the smallest. A difference between two readers shows in between. Here is how strongly our two showed theirs, for four strengths of the writers’ habits:</Prose>
<GapFigure />
<Prose>The lead is {leadPm(2)} points with ordinary hands and only {leadPm(0, 2)} with very steady ones. (The ± gives a 95% interval over the {worlds} worlds: we treat them as {worlds} measurements, and use the t distribution because they are few.) With shaky hands the lead shrinks again, to {leadPm(3)}, because now both readers are lost. A hard chart is not automatically a good one.</Prose>
<Prose>When nearly everyone scores near the top, a benchmark is called <strong>saturated</strong>. But look again at the top line, this time at the mistakes. In a world of 45,000 answers, the network with 1 pass made {span(slips('1 pass'))} mistakes there, the one with 8 passes {span(slips('8 passes'))}. Added up over all worlds: {many(total(slips('1 pass')))} against {many(total(slips('8 passes')))}. In points that is almost nothing, in mistakes it is a great deal. So an easy chart does not make two readers equal. It makes their difference <em>expensive to see</em>: with a few hundred answers you would probably have seen no difference at all.</Prose>
<Prose>Why is that so? Two things happen as a line gets easier.</Prose>
<ul><li><strong>The lead shrinks.</strong> Near 100% there is no room above.</li>
<li><strong>The wobble shrinks too, but more slowly.</strong> By wobble we mean how much the lead jumps by luck when other questions are asked. With <M>{"n"}</M> independent answers, a score <M>{"p"}</M> has the standard error <M>{"\\sqrt{p(1-p)/n}"}</M>. The wobble of the lead combines those of both scores.</li></ul>
<Prose>What counts is the lead <em>divided by</em> the wobble. To work with it we need a reader’s curve. Give a reader a skill <M>{"s"}</M> and a line a hardness <M>{"b"}</M>. A simple model, used for school tests as well, says that the chance of a right answer rises along an S-shaped curve:</Prose>
<Equation>{"L = \\frac{1}{1 + e^{\\,b - s}}"}</Equation>
<Prose>This curve starts at 0. With <M>{"N"}</M> choices a guesser already gets <M>{"1/N"}</M>, so the curve must start there:</Prose>
<Equation>{"p = \\frac{1}{N} + \\Bigl(1 - \\frac{1}{N}\\Bigr) L"}</Equation>
<Prose>In the lab two readers differ in skill by a fixed amount, <M>{"\\delta = 0.4"}</M>. The line slides from easy to hard. Watch the two bars: where is the lead longest compared with the wobble? The last line of the drawing says how many answers of each reader would make the lead 1.96 times the wobble, the usual mark for calling it settled. With “endless” ways, guessing gets nothing.</Prose>
<LineLab />
<Prose>In the middle of the curve the lead stands out. At both ends it sinks into the wobble. More answers shorten the wobble everywhere, but on a nearly perfect line you need very many of them. Here are the exact chances for 750 answers from each reader, at 5 ways:</Prose>
<Table caption="Two readers with the same difference in skill, on four lines (750 answers each, 5 ways)" headings={['Scores', 'Better reader ahead', 'Better reader behind', 'Lead above 1.96 standard errors']} rows={[['56.0% and 64.0%', '99.9%', '0.1%', '88%'], ['81.3% and 86.4%', '99.6%', '0.3%', '77%'], ['95.2% and 96.7%', '92.5%', '5.8%', '33%'], ['99.0% and 99.3%', '70.7%', '20.1%', '9%']]} />
<Prose>(What is missing to 100% in the first two columns are ties.) On the last line the better reader comes out behind in one comparison of five. The program that worked this out needs nothing but Python. Change the difference in skill or the number of answers and run it again. In its output, “settled” is the last column of our table. The last two lines give, for 5 and for 20 ways, the score at which an answer tells most, and how many times more answers a line with another score needs to show the same small difference as clearly.</Prose>
<Program file="chart_line.py" />
<Output file="chart_line.stdout.txt">{`middle hardness   weaker  stronger   ahead  behind  settled
           1.39   0.336    0.387    0.979   0.018   0.543
           0.00   0.560    0.640    0.999   0.001   0.883
          -1.39   0.813    0.864    0.996   0.003   0.772
          -2.94   0.952    0.967    0.925   0.058   0.326
          -4.59   0.990    0.993    0.707   0.201   0.089
5 ways, best score 0.653; answers needed, best line = 1:  30%: 4.7  50%: 1.2  80%: 1.2  90%: 2.0  95%: 3.7  98%: 8.8  99%: 17.3
20 ways, best score 0.546; answers needed, best line = 1:  30%: 1.4  50%: 1.0  80%: 1.5  90%: 2.5  95%: 4.8  98%: 11.6  99%: 22.9`}</Output>
<Prose>Real life is a little harder. The answers in an episode share their examples, so they are not independent and usually count for less than their number. And nobody promises that two methods keep the same difference in skill on every line. Use the curve for its shape, not for predictions.</Prose>
<H3>{"Deeper: the most telling score"}</H3>
<Prose>For a small difference in skill, the lead is <M>{"\\delta"}</M> times the slope of the curve. The slope is <M>{"(1 - \\frac1N) L (1 - L)"}</M>. Written with the score, <M>{"(1-\\frac1N)L = p - \\frac1N"}</M> and <M>{"1 - L = \\frac{1-p}{1-1/N}"}</M>. Now square lead over wobble and drop what does not depend on <M>{"p"}</M>:</Prose>
<Equation>{"\\Bigl(\\frac{\\text{lead}}{\\text{wobble}}\\Bigr)^2 \\;\\propto\\; \\frac{(p - \\frac1N)^2 (1-p)^2}{p(1-p)} = \\frac{(p - \\frac1N)^2 (1-p)}{p}"}</Equation>
<Prose>Take the logarithm, set its slope to zero, and you get <M>{"2p^2 - p - \\frac1N = 0"}</M>. The solution between 0 and 1 is</Prose>
<Equation>{"p^* = \\frac{1 + \\sqrt{1 + 8/N}}{4}"}</Equation>
<Prose>Without guessing that is 50%, with 20 ways 55%, with 5 ways 65%. The expression above also tells how many answers another line needs for the same clarity: at 5 ways twice as many at 90%, almost nine times as many at 98%.</Prose>
<H3>{"A chart that is nearly full: Omniglot"}</H3>
<Prose>Omniglot holds 1,623 handwritten characters from 50 alphabets, each drawn by 20 people. In the common 5-way test, Chen and colleagues (2019) ran six methods with the same small network and the same rules. With five examples of each character all six scored between 99.1% and 99.5%. Whatever you invent, under this protocol you can add less than one point.</Prose>
<Prose>A step from 98% to 99% would still halve the mistakes. But to lift even that whole point to 1.96 standard errors takes about 1,100 independent answers for each method. A step from 98.7% to 98.8% takes about 95,000.</Prose>
<Prose>The characters themselves are not used up. In the original test of Lake and colleagues, all 20 choices come from <em>one</em> alphabet, with one example of each. In their report of 2019, people made at most 4.5% mistakes, and a Prototypical Network 13.7%. The same letters, hung up as a harder chart, have room again.</Prose>
<Prose>A high score can mean that a chart is too easy to separate good readers. It can also mean something more awkward: that it can be read without the ability you wanted to test.</Prose>

<H2>{"4. Let someone read it who never trained"}</H2>
<Prose>We want to know whether learning across tasks helps. So let simpler readers have a go first. There are three kinds, and they answer three questions.</Prose>
<Prose><strong>A reader that learned nothing.</strong> Ours describes a drawing by the directions of its strokes in each part of the picture and picks the sign whose examples are nearest. No past sign is used. If it scores as high as the trained methods, the benchmark does not show that past tasks were of any use.</Prose>
<Prose><strong>A reader that learned something simple.</strong> It starts from the same stroke directions and takes weighted sums of them, 40 for each drawing. The weights are worked out once, from the past signs, so that drawings of one sign fall close together. That is a linear map, not a neural network. If it does as well as the network, the benchmark does not show that you need one.</Prose>
<Table caption={`Right answers in %, 5 ways, 1 shot (mean and 95% interval over ${worlds} worlds)`} headings={['Hands', 'Stroke directions, nothing learned', 'Linear map, learned', 'Network, 8 passes']} rows={[0, 1, 2, 3].map(i => [['very steady', 'steady', 'ordinary', 'shaky'][i], pm(one['stroke directions'][i]), pm(one['linear map'][i]), pm(one['8 passes'][i])])} />
<Prose>With very steady hands the reader that learned nothing gets {p(one['stroke directions'][0][0], 2)}, as much as the two that learned. That chart says nothing about learning from past signs. With ordinary hands it falls well behind, and there learning shows its worth. Notice also who leads there: the linear map, not the network. Without that column we might have praised the network for something that a much simpler reader does better.</Prose>
<Prose><strong>A reader that learned, but is not given the labels.</strong> This one is easy to mistake for the first. It has trained on past tasks. In the new task, however, nobody tells it which example has which label:</Prose>
<LabelsFigure />
<Prose>It can only sort the drawings into groups; we then see whether the groups are the true signs. If that works, the task did not really ask it to <em>learn from the examples</em>. Telling the classes apart had been learned long before. Huang and colleagues (2019) did this with a method called Centroid Networks. Omniglot, 5 ways and 5 shots: 99.1%, without a single label from the new task. On tieredImageNet, a larger set of everyday pictures, the same method got 75.4%, and a comparable network that was given the labels 84.0%. There the labels still counted.</Prose>
<FlowCheck prompt="On some benchmark, a rule that learned nothing gets 31%, a method without the labels of the new task 78%, and a method with them 80%. What does this benchmark reward?"><Prose>Learning from past tasks (from 31 to 78), and hardly the use of the new examples (from 78 to 80). If your question is how well a method uses new examples, look for another chart.</Prose></FlowCheck>
<Prose>So a useful chart is neither full nor readable without learning. Does it matter how many letters are on it?</Prose>

<H2>{"5. How many letters are on the chart?"}</H2>
<Prose>miniImageNet has 20 test classes. tieredImageNet has 160. You can deal thousands of episodes from 20 classes, but they are the same 20 classes again and again. That a longer exam does not help here is shown in <a href={topic('few-shot-learning-n-way-k-shot-setup')}>Few-Shot Learning & N-Way K-Shot Setup</a>. Here we ask what it does to a <em>ranking</em>: would the same method win on 20 other classes?</Prose>
<Prose>With real pictures more classes are hard to come by. With our signs we simply draw them. Every world has 800 new signs, and we cut them into 40 separate charts of 20 signs, or 5 of 160. For every chart we compute the mean over <em>all</em> possible 1-shot episodes. So no luck of the dealing is left, and what remains is the choice of signs.</Prose>
<Prose>Two pairs compete. The close pair is one and the same recipe, the network with 8 passes, started from two different random starting points. The far pair is the linear map against the network, about {usual(far)} points apart.</Prose>
<ChartsLab />
<Prose>In all {worlds} worlds together, {back(close, '20')} of {many(40 * worlds)} charts of 20 signs put the close pair in the wrong order, that is, not in the order of all 800 signs of their world. By world it is {span(close.reversed['20'])} of 40. The 40 charts of a world are read by the same two networks, so these are {worlds} worlds, not {many(40 * worlds)} separate trials. On charts of 160 signs it still happened on {back(close, '160')} of {5 * worlds}. The far pair changed places on {back(far, '20')} of {many(40 * worlds)} small charts and {back(far, '160')} of {5 * worlds} large ones.</Prose>
<Prose>The clearer measure is how much the gap spreads from chart to chart. For the close pair it is {fixed(close.spread[0], 2)} points (one standard deviation) on 20 signs and {fixed(close.spread[1], 2)} on 160. The small charts spread {fixed(close.ratio[0], 1)} times as much (95% interval {fixed(close.ratio[1], 1)} to {fixed(close.ratio[2], 1)}). Eight times as many separate signs should give about 3: the square root of 8 is 2.8, and a little more because a chart of 160 is already a fifth of all 800. So a large chart is steadier, but it does not make a tiny difference safe. A difference of three points was nearly safe even on the small ones.</Prose>
<Prose>The same happens with real pictures. Setlur, Li and Smith (2021) compared two published methods whose true difference, over 552 classes, was half a point. They drew sets of test classes 100 times. With 20 classes, 20% of the sets put the wrong method first; with 160 classes none did. After training on more classes (351 instead of 64) it was 9% and again none.</Prose>
<Prose>One more trouble comes with a small chart that hangs for years. People learn it by heart. Not on purpose: paper after paper keeps what scored well on the same 20 classes. How a test set wears out through use is a subject of <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a>.</Prose>
<Prose>So take a chart with many letters. Yet 160 classes of the same kind of picture are still one kind of picture.</Prose>

<H2>{"6. Another chart, another winner"}</H2>
<Prose>Some people read well by day and badly at night. We keep the signs and the writers and change only the paper: specks of dirt, a negative, pale ink on grainy paper. Our three readers stay as they are. Two learned from past signs on ordinary paper, one learned nothing.</Prose>
<PaperFigure />
<Table caption={`Lead over stroke directions in points, 5 ways, 1 shot (mean and 95% interval over ${worlds} worlds)`} headings={['Paper', 'Linear map', 'Linear map ahead in', 'Network', 'Network ahead in']} rows={kinds.map(([k, name]) => [name, gap('linear map', k), `${ahead('linear map', k)} of ${worlds} worlds`, gap('8 passes', k), `${ahead('8 passes', k)} of ${worlds} worlds`])} />
<Prose>On ordinary paper the two readers that learned from past signs win, in every world. On specks and on the negative the one that learned nothing beats both of them, again in every world. On pale ink it beats the linear map; between it and the network ten worlds do not decide. With five examples instead of one, every mean lies on the same side as here, and pale ink is decided too: the network is behind by {fixed(-pale5.mean[0], 1)} ± {fixed(pale5.mean[1], 1)} points, in {pale5.worlds.filter(v => v < 0).length} of {worlds} worlds. If you had only the first chart, you would recommend the linear map. If your drawings come from a dirty scanner, that advice is wrong.</Prose>
<Prose>Look also at the last row. By the mean over the four papers the rule that learned nothing wins, and the mean does not tell you that on ordinary paper it loses by {fixed(paper['linear map'].ordinary.mean[0], 0)} points to the linear map. We have not tested <em>why</em> the learned readers lose their lead. For one paper we can say that the race with the network was not quite even: a negative keeps every edge and only turns its direction round, which suits a rule made of edges. The linear map starts from the same edges, though, and loses there too.</Prose>
<Prose>Published methods change places too. Chen and colleagues trained six of them on miniImageNet and tested them twice, once on new classes of miniImageNet and once on CUB, a collection of birds. Network, shots and rules were the same.</Prose>
<Table caption="Right answers in %, 5 ways, 5 shots, all trained on miniImageNet (ResNet-18; Chen and colleagues, 2019)" headings={['Method', 'New classes of miniImageNet', 'Birds']} rows={[['Baseline++', '75.7', '62.0'], ['Baseline', '74.3', '65.6'], ['ProtoNet', '73.7', '62.0'], ['RelationNet', '69.8', '57.7'], ['MatchingNet', '68.9', '53.1'], ['MAML', '65.7', '51.3']]} />
<Prose>“Baseline” is the plainest of the six: an ordinary classifier that gets a new last layer for the new classes. “Baseline++” is the same with another last layer. On the birds the two change places. Baseline’s lead over ProtoNet grows from 0.6 to 3.6 points.</Prose>
<Prose>This is why Meta-Dataset (Triantafillou and colleagues, 2020) puts ten sources side by side, from aircraft to fungi to traffic signs, and gives a score for each. Its summary is not a mean but an average rank. Read the single scores. VTAB, with 19 different picture tasks, is summed up in one mean, but its tables show the tasks too. One of its networks has a mean of 67.5%; its single tasks run from 30.6% to 95.9%.</Prose>
<Prose>How do you know whether a chart resembles your own use? Ask three things.</Prose>
<ol><li><strong>Is it the same kind of picture?</strong> Birds are not furniture.</li>
<li><strong>Are the classes as alike as yours?</strong> Classes drawn at random are mostly unlike each other. Bennequin and colleagues (2022) built episodes from <em>related</em> classes of tieredImageNet. The same Prototypical Network with one example got 65.2% on random episodes and 53.1% on these.</li>
<li><strong>Is it the same kind of work?</strong> Many small tasks with a handful of examples; or one longer adaptation with 1,000 labelled pictures, as in VTAB; or trial and error, as with the simulated robot arm of Meta-World.</li></ol>
<H3>{"Deeper: average rank"}</H3>
<Prose>With many sources one can rank the methods on each and average the ranks. Then one easy source with large gaps cannot decide everything. But a rank depends on who else took part. Four methods, three sources, made-up scores:</Prose>
<Table caption="Four methods on three sources" headings={['Method', 'Source 1', 'Source 2', 'Source 3', 'Average rank, only A and B', 'Average rank, all four']} rows={[['A', '62', '71', '30', '1.33', '2.00'], ['B', '60', '70', '48', '1.67', '1.67'], ['C', '55', '66', '44', '–', '2.67'], ['D', '40', '50', '39', '–', '3.67']]} />
<Prose>Between A and B alone, A leads. Let C and D enter, and B leads, although no score of A or B has changed. On source 3 the newcomers slip in between the two. The few lines that compute it are in <a href={files + 'average_rank.py'}>average_rank.py</a>.</Prose>
<Prose>All this assumed that the chart, at least, stays the same.</Prose>

<H2>{"7. The chart that was changed on the wall"}</H2>
<Prose>Meta-World is a benchmark of 50 tasks for a simulated robot arm: push, open a drawer, press a button. In its test ML10 a program practises on 10 tasks and is tried on 5 new ones. The arm learns from rewards, points that say how well it is doing. After publication the reward rules were replaced by others. McLean and colleagues (2025) found results from both versions in the literature and warn that they cannot be compared. Someone who put them into one table would be comparing charts, not readers.</Prose>
<Prose>The second case is a fault. In Meta-Dataset, the pictures of traffic signs came in runs of 30, taken one after the other of the same physical sign. In November 2020 a contributor to the project noted that code which did not shuffle them would more often put near-copies into the examples and the questions of one episode, so that scores on this source were too good. The project corrected its data conversion, and its notes ask for shuffled pictures. The contributor warned that data prepared earlier, and code copied from the old example, would still have the fault.</Prose>
<Prose>So write down the version of a benchmark as you write down ways and shots. And read the project’s own notes and open issues, not only the paper.</Prose>

<H2>{"8. Choosing a chart"}</H2>
<Prose>Now you can choose one. Take a case. A museum has drawers full of beetles. Someone puts in a kind that the program does not know, photographs it three times, and wants to find it again later among the ten kinds of a drawer. A ready-made image network may be used. Which benchmark tells the museum what method to take?</Prose>
<ol><li><strong>Write the question first.</strong> Ten ways, three shots, very similar classes, outside help allowed. Not “which method is best?”</li>
<li><strong>Look for tasks like it.</strong> Close-up pictures of related species, not cars against teapots.</li>
<li><strong>Let known methods and simple readers try it.</strong> The scores should lie well above guessing and well below 100%, and the reader that learned nothing should fall behind.</li>
<li><strong>Count the test classes.</strong> Trust only differences that are larger than what another set of classes would change.</li>
<li><strong>Fix the protocol</strong>, the outside help and the version, and write them beside the number.</li>
<li><strong>Keep one unlike chart</strong> as a warning light: pictures from another camera, say. If the order changes there, say so.</li></ol>
<Prose>For step 3, here are three candidates. The scores are invented for this example.</Prose>
<CandidatesFigure />
<Prose>A is full. On B the methods are hardly better than the rule that learned nothing. C has room at both ends, and the methods stand apart. The museum should take C, and best of all make a small test from its own drawers. A public benchmark tells you which methods deserve a try. Only your own pictures tell you which one works for you.</Prose>
<Prose>And the famous names? Each is good for something.</Prose>
<Table caption="Six well-known benchmarks" headings={['Benchmark', 'What it asks', 'Good for', 'Watch for']} rows={[
  ['Omniglot', 'handwritten characters that were not in training', 'checking in minutes that a program works; the test within one alphabet is harder', 'the common 5-way test is nearly full'],
  ['miniImageNet', 'small everyday pictures, new classes', 'comparing with older work under the identical protocol', '20 test classes; two choices of classes under one name; its pictures are part of ImageNet'],
  ['tieredImageNet', 'the same, with whole groups of classes held back', 'a wider sample: 160 test classes', 'random episodes mostly mix unlike classes; its pictures are part of ImageNet too'],
  ['Meta-Dataset', 'ten picture sources; ways and shots vary', 'does a method hold on other kinds of picture?', 'read the score for each source, not only the average rank; shuffling and version'],
  ['VTAB', '19 picture tasks, 1,000 labelled examples each in its main test', 'how well a ready-made network adapts', 'no episodes; what the network saw before matters greatly'],
  ['Meta-World', 'tasks for a simulated robot arm', 'learning new tasks by trial and error', 'the reward version; only 5 test tasks in ML10 and in ML45']]} />
<Prose><strong>So what does the number tell you?</strong> How well one method, with its training data and outside help, did on one chart under one set of rules. It tells you which of two methods is better only if both read the same chart under the same rules, if the chart is neither full nor hopeless, and if the lead is larger than another set of letters would change. Choose the benchmark whose tasks resemble yours and on which known methods land in the middle.</Prose>
<Prose>Here the eye chart has done its work, and one difference is worth keeping in mind. An eye chart measures a person’s eyes. A benchmark score measures a method, its data and its settings together.</Prose>
<Prose><strong>What we have not settled.</strong> Our signs are invented, so our numbers say what <em>can</em> happen on a benchmark, not how often it does on real ones. We do not know why the learned readers lose to the untrained rule on specks and on the negative. And we have not said how to run a fair comparison of your own on shifted tasks: that is the subject of <a href={topic('meta-learning-evaluation-task-shift-adaptation-baselines')}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 7 need paper and a calculator. Task 8 uses a program of this lesson.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two headlines"}</H3>
<Prose>One paper reports 71%, another 78%, both “5-way 5-shot on miniImageNet”. Name four facts that you need before you may compare them. Which single experiment would replace all four?</Prose>
<details><summary>Hint</summary><Prose>What was on the chart, how far away was it, and did anyone wear glasses?</Prose></details>
<details><summary>Solution</summary><Prose>For example: which choice of classes; the size of the pictures and of the network; whether the network had learned from other pictures before; whether the questions of an episode were answered together. Also useful: how settings were chosen, and what the ± covers. One experiment replaces them: run both methods yourself with the same classes, network and episodes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The price of an easy chart"}</H3>
<Prose>Two benchmarks both use 10 ways. On the first, methods stand near 98%, on the second near 55%. Two methods differ by the same small amount in skill on both. About how many times more answers does the first benchmark need to show it as clearly?</Prose>
<details><summary>Hint</summary><Prose>Compare <M>{"(p - 1/N)^2 (1-p)/p"}</M> at both scores.</Prose></details>
<details><summary>Solution</summary><Prose>Guessing gets 10%. At 98%: <M>{"0.88^2 \\cdot 0.02/0.98 = 0.0158"}</M>. At 55%: <M>{"0.45^2 \\cdot 0.45/0.55 = 0.1657"}</M>. The ratio is 10.5. It holds if the answers are independent and the difference in skill really is the same on both.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Three points above the pixels"}</H3>
<Prose>On a 5-way benchmark, the nearest example on raw pixels gets 88%. Your trained method gets 91%, on the same episodes, and the interval of the lead is far from zero. Which of these may you write? (a) “Our method beats raw pixels on this benchmark.” (b) “Our method learns to learn.” (c) “This benchmark needs learning across tasks.”</Prose>
<details><summary>Hint</summary><Prose>How much of the way from guessing to 91% did the pixels go alone?</Prose></details>
<details><summary>Solution</summary><Prose>(a) only, with the protocol beside it. Raw pixels cover 68 of the 71 points between guessing and your score, so the benchmark hardly asks for learning across tasks, and (c) is wrong. (b) would need a chart on which readers without that ability fail. The three points are real; they are a quarter of the mistakes. They just do not carry the larger claim.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Labels taken away"}</H3>
<Prose>On benchmark R, a method that gets no labels in the new task scores 40% at 5 ways; the same kind of method with labels scores 80%. On benchmark S the numbers are 89% and 91%. You want to study how methods use new examples. Which do you take, and what would you say about S?</Prose>
<details><summary>Hint</summary><Prose>What did the labels add?</Prose></details>
<details><summary>Solution</summary><Prose>R: there the labels are worth 40 points. On S they are worth 2, so S mostly measures how well classes were told apart before the new task began. That can be a sensible thing to measure. It is only another question.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. What the mean says"}</H3>
<Prose>Method P gets 90, 40, 62 and 58% on four sources. Method Q gets 72, 48, 66 and 60%. Who has the higher mean? On how many sources is the other one ahead? Which source decides the mean? Write one sentence for a reader who works with pictures like those of source 2.</Prose>
<details><summary>Hint</summary><Prose>Write down the four differences first.</Prose></details>
<details><summary>Solution</summary><Prose>P leads by the mean, 62.5 against 61.5. The differences P − Q are +18, −8, −4 and −2: Q is ahead on three of four sources, and source 1 alone decides the mean. A good sentence: “On source 2, Q is 8 points ahead; P’s higher mean comes from source 1.”</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three charts for three people"}</H3>
<Prose>Choose a benchmark from the table for each, defend it in a sentence, and name one thing it will not tell: (a) someone who has just written a few-shot program and wants to know in ten minutes whether it works at all; (b) a company that wants to adapt a ready-made network to 500 labelled pictures of roof damage; (c) a laboratory whose robot arm must learn to open new kinds of drawer.</Prose>
<details><summary>Hint</summary><Prose>Ask what kind of work each one does: many small tasks, one longer adaptation, or trial and error?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Omniglot, 5 ways and 5 shots: the six methods above all reach 99%, so a program that gets 60% probably has a fault. It will not tell whether the method is better than others. (b) VTAB: adapting a ready-made network with about a thousand labelled pictures is just what it asks. It will not tell how the network does on roofs; for that they should put some of their own pictures aside. (c) Meta-World, with the reward version written down. It will not tell how a real arm behaves, and with 5 test tasks one task more or less moves the score a lot. Other choices are fine if the defence is good.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The class that knows everything"}</H3>
<Prose>In a school test with 20 questions every pupil gets 19 or 20 points. The teacher wants to choose two pupils for a competition. What has the teacher learned? A colleague proposes a test so hard that everyone gets 0 to 2 points. Is that better? What would you do?</Prose>
<details><summary>Hint</summary><Prose>On which lines of an eye chart do readers differ?</Prose></details>
<details><summary>Solution</summary><Prose>The teacher has learned that everyone can do these questions, which is good to know, and almost nothing about who is best: one slip decides. The very hard test has the same fault at the other end. Better: questions that the strongest pupils get about half right, more of them, and of the kind that the competition asks.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Find the best chart — programming"}</H3>
<Prose>Two rules that learned nothing read the signs: raw pixels, and pixels after the drawing is moved to the middle. <a href={files + 'two_readers.py'}>two_readers.py</a> scores them on five strengths of the writers’ habits. Before you run it, sketch the lead of the second rule against the strength. Then run it. If you could ask each rule only 200 questions, which of the five strengths would you choose?</Prose>
<details><summary>Hint</summary><Prose>You need the lead and the wobble. The wobble follows from the two scores and the number of questions.</Prose></details>
<details><summary>Solution</summary><Prose>The lead rises and falls again:</Prose>
<Output file="two_readers.stdout.txt">{`difficulty   raw     centred   gap (points)   mistakes of raw per mistake of centred
    0.25    0.9952   0.9998     0.46         23.2
    0.50    0.8489   0.9568    10.79         3.5
    1.00    0.4484   0.5892    14.08         1.3
    1.50    0.2962   0.3534     5.72         1.1
    2.50    0.2198   0.2229     0.31         1.0`}</Output>
<Prose>With 200 independent questions for each rule, the wobble is <M>{"\\sqrt{(p(1-p) + q(1-q))/200}"}</M>, where <M>{"p"}</M> and <M>{"q"}</M> are the two scores. Lead over wobble is 0.9, 3.7, 2.8, 1.2 and 0.1. So 0.5 is the best of the five for these two, although the lead in points is larger at 1.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">Meta-Dataset</a>. Ten sources, uneven tasks, and a careful discussion of what earlier tests left out.</li>
<li>Zhai and colleagues (2019), <a href="https://arxiv.org/abs/1910.04867">A Large-scale Study of Representation Learning with the Visual Task Adaptation Benchmark</a>. How 19 tasks were chosen, and what they show about ready-made networks.</li>
<li>McLean and colleagues (2025), <a href="https://arxiv.org/abs/2505.11289">Meta-World+</a>. What an undocumented change does to a benchmark, and how to repair it.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read in the parts named, on 25 December 2026. None of these experiments was run again here.</Prose>
<ul><li>Vinyals and colleagues (2016), <a href="https://arxiv.org/abs/1606.04080">Matching Networks for One Shot Learning</a>, section 4: the first miniImageNet, 80 and 20 classes.</li>
<li>Snell, Swersky and Zemel (2017), <a href="https://arxiv.org/abs/1703.05175">Prototypical Networks for Few-shot Learning</a>, section 3.2 and Table 2: 49.42 ± 0.78, 600 episodes, and the other choice of classes.</li>
<li>Hu and colleagues (2022), <a href="https://arxiv.org/abs/2204.07305">Pushing the Limits of Simple Pipelines for Few-Shot Learning</a>, Table 2: 93.1% with a ViT-small first trained by DINO on ImageNet; the overlap is discussed there.</li>
<li>Chen and colleagues (2019), <a href="https://arxiv.org/abs/1904.04232">A Closer Look at Few-Shot Classification</a>, Tables 3, A3 and A5: Omniglot, miniImageNet and birds.</li>
<li>Lake, Salakhutdinov and Tenenbaum (2019), <a href="https://arxiv.org/abs/1902.03477">The Omniglot challenge: a 3-year progress report</a>, Table 1.</li>
<li>Huang, Larochelle and Lacoste-Julien (2019), <a href="https://arxiv.org/abs/1902.08605">Are Few-Shot Learning Benchmarks Too Simple? Solving Them without Task Supervision at Test-Time</a>, Table 1: 5 ways, 5 shots, 600 episodes.</li>
<li>Ren and colleagues (2018), <a href="https://arxiv.org/abs/1803.00676">Meta-Learning for Semi-Supervised Few-Shot Classification</a>: tieredImageNet, 351, 97 and 160 classes.</li>
<li>Setlur, Li and Smith (2021), <a href="https://arxiv.org/abs/2102.11503">Two Sides of Meta-Learning Evaluation: In vs. Out of Distribution</a>, the part on test classes and the table in Figure 3: Prototypical Networks against ridge regression.</li>
<li>Triantafillou and colleagues (2020), <a href="https://arxiv.org/abs/1903.03096">arXiv 1903.03096</a>, section 3; the project’s <a href="https://github.com/google-research/meta-dataset">notes</a> and its <a href="https://github.com/google-research/meta-dataset/issues/54">issue 54</a> on traffic signs.</li>
<li>Bennequin and colleagues (2022), <a href="https://arxiv.org/abs/2205.05155">Few-Shot Image Classification Benchmarks are Too Far From Reality</a>, table for 1 shot: 65.24 ± 0.35 on random episodes, 53.10 ± 0.40 on related classes, ResNet-12.</li>
<li>Zhai and colleagues (2019), <a href="https://arxiv.org/abs/1910.04867">arXiv 1910.04867</a>, Table 6: “Sup-Rot-100%”, 1,000 examples for each task, median of three runs.</li>
<li>Yu and colleagues (2019), <a href="https://arxiv.org/abs/1910.10897">Meta-World</a>, section 4: ML10 and ML45. McLean and colleagues (2025), <a href="https://arxiv.org/abs/2505.11289">arXiv 2505.11289</a>, sections 4 and 5: the two reward versions.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, the <a href={files + 'eye_charts.py'}>three experiments</a> and <a href={files + 'eye_charts_report.stdout.txt'}>all their numbers</a>, the <a href={files + 'test_meta_bench.py'}>tests</a>, and <a href={files + 'data-provenance.md'}>where the drawings and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what must stand beside a benchmark score; explain why a nearly full chart hides differences, and what they cost to see; name three simple readers and what each reveals; judge whether 20 test classes can carry a ranking; notice when a mean hides a change of order; and choose a benchmark for a question of your own.</Prose>
<Prose>Lessons that continue from here: <a href={topic('meta-train-meta-test-split')}>Meta-Train / Meta-Test Split</a> for keeping test classes really new, <a href={topic('transfer-learning-vs-meta-learning')}>Transfer Learning vs. Meta-Learning</a> for what a ready-made network brings along, <a href={topic('meta-learning-evaluation-task-shift-adaptation-baselines')}>Meta-Learning Evaluation, Task Shift & Adaptation Baselines</a> for fair comparisons of your own, and <a href={topic('benchmark-saturation-when-benchmarks-stop-being-useful')}>Benchmark Saturation & When Benchmarks Stop Being Useful</a> for the same trouble with language models.</Prose>
</section>
</div> };
