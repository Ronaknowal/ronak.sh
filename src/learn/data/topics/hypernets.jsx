import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CornersFigure, FoldFigure, MetaNetFigure, MixFigure, ResultsFigure, StripFigure, WaysFigure, WriterFigure } from '../../components/lesson-labs/hypernets-reading-flow/HynFigures.jsx';
import { BillLab, CountLab, PaperLab, StartLab } from '../../components/lesson-labs/hypernets-reading-flow/HynLabs.jsx';
import { Table } from '../../components/lesson-labs/hypernets-reading-flow/HynShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/hypernets/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const formulation = topic('meta-learning-problem-formulation'), initial = topic('weight-initialization-xavier-kaiming-p'), maml = topic('maml-model-agnostic-meta-learning'), fast = topic('fast-weight-programmers');
const gan = topic('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix'), dit = topic('dit-diffusion-transformers'), leo = topic('leo-cavia-latent-space-meta-learning'), processes = topic('conditional-neural-processes-cnp-neural-processes'), transfer = topic('transfer-learning-fine-tuning-strategies');

export default { title: 'Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="hyn-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A matrix times a vector, a hidden layer with a bend (ReLU) and one step of gradient descent, as in Perceptrons, Neurons & Activation Functions; tasks, past and new, as in Meta-Learning Problem Formulation. Helpful, but not needed: Weight Initialization: Xavier, Kaiming, Orthogonal Methods & μP.">Let one network write the weights of another. Follow a slope through a written weight by hand, count what the writing costs, and find out when a much simpler trick does the job better.</LessonIntro>

<Prose opening="route">For a first pass, read everything except the parts marked “Deeper”: one at the end of section 2, one in section 5 and one at the end of section 9.</Prose>

<Prose>A new paper arrives at a small print shop. The file is the same as yesterday, the inks are the same, and the blue comes out wrong. Every paper drinks, tints and smears in its own way. So for every paper the shop needs another recipe: which inks to put down for which colour. Working one out takes a morning of test prints. But this shop has done it for thousands of papers. Could a network that has seen them all look at the data sheet of the new one, and simply <em>write down</em> the recipe?</Prose>

<H2>{"1. A new paper on the shelf"}</H2>
<Prose>In the printer sits a tiny network. A wanted colour goes in, three numbers; the amounts of three inks come out. The shop calls it the <strong>profile</strong>. Once it is right, thousands of colours run through it. There are two ways to get one for a new paper.</Prose>
<WaysFigure />
<Prose>The first way is ordinary training: start with some weights, print patches, take many small steps. The second way has no step at all. A network that was trained earlier, on many other papers, reads the data sheet and puts out all the weights of the profile at once. A network whose output is the weights of another network is called a <strong>hypernetwork</strong>. We will call it the <strong>writer</strong>, and the profile the <strong>written net</strong>.</Prose>
<Prose>In the words of <a href={formulation}>Meta-Learning Problem Formulation</a>, a paper is a task and a wanted colour is a query. What differs from most methods there is how the adapted weights come about:</Prose>
<Equation>{"\\phi = h(\\mathbf{s};\\, \\omega)"}</Equation>
<Table caption="What the letters mean" headings={['Letter', 'In the shop', 'When it changes']} rows={[
  [<M>{"\\mathbf{s}"}</M>, 'the data sheet: four numbers that describe the paper', 'given with each paper'],
  [<M>{"h"}</M>, 'the writer', <>its weights <M>{"\\omega"}</M> are trained on past papers, then fixed</>],
  [<M>{"\\phi"}</M>, 'the weights of the written net', 'written anew for each paper, never trained themselves']]} />
<Prose>“In a single pass” means just that: no step is taken for the new paper. All the steps were taken before, on others.</Prose>
<Prose>There is an obvious objection. Why two networks? Give the four numbers of the paper to the <em>one</em> network, next to the colour. That is less work, and we will keep this rival beside us all the way. A small improvement of it will turn out to be hard to beat. First we need to see what is wrong with the plain version.</Prose>

<H2>{"2. A paper beside the colour only adds"}</H2>
<Prose>Take the simplest shop: one ink, one shade <M>{"x"}</M>, and papers that differ only in their thirst <M>{"s"}</M>. A thirsty paper needs more ink, in proportion: ink = <M>{"s \\cdot x"}</M>. One layer that gets both numbers can compute only this:</Prose>
<Equation>{"a\\,s + b\\,x + c"}</Equation>
<CornersFigure />
<Prose>With thirst and shade both 0 or 1, the best such rule is <M>{"\\tfrac12 s + \\tfrac12 x - \\tfrac14"}</M>. It misses every one of the four cases by a quarter. The reason is easy to see. In this rule the paper adds the same amount <M>{"a\\,s"}</M> to every shade. But a thirsty paper needs nothing extra for white and a lot extra for black. <strong>The paper has to change how strongly the shade counts, and adding cannot do that.</strong></Prose>
<Prose>Write the weight instead. The net is ink = <M>{"w \\cdot x"}</M>, the writer says <M>{"w = s"}</M>, and all four cases are exact.</Prose>
<Prose>Real networks have more than one layer, though, and bends between them. Does that help? Yes. A product is a difference of two squares,</Prose>
<Equation>{"s\\,x = \\tfrac14\\big[(s+x)^2 - (s-x)^2\\big]"}</Equation>
<Prose>and bent units can follow a square with short straight pieces. If each square is made of <M>{"k"}</M> equal pieces, and <M>{"s"}</M> and <M>{"x"}</M> lie between −1 and 1, the largest miss is <M>{"1/k^2"}</M>: 0.0625 with 4 pieces, 0.01 with 10. That is about twenty bends to bring <em>one</em> product within a hundredth. So a network with the paper beside the colour can come as close as you like. It pays with units for something that a single multiplication gives for nothing.</Prose>
<Prose>Which suggests a third way. Do the multiplication ourselves, before the network: hand in <M>{"s"}</M>, <M>{"x"}</M> <em>and</em> <M>{"s \\cdot x"}</M>. No writer, one more input. We call this <strong>products handed in</strong>. Remember it.</Prose>
<p className="hyn-deeper"><strong>Deeper: far outside the range.</strong> Take a ReLU network with finite weights that sees the paper only as an input, or only in its shifts. Fix the paper and let the shade grow without end. The paper’s share stays the same size while everything else grows, so in the end all papers get the same extra ink for each extra unit of shade. In a small random network in <code>hand.py</code> this slope is −0.355, −3.672 and −3.722 for three papers near shade 1, and 0.631 for all three beyond shade 100. No amount of units repairs that. Written tables, written scales and handed-in products escape it. In the shop no shade is that far out; in a job where new inputs may be larger than all past ones, it matters.</p>

<H2>{"3. Three papers, three things to write"}</H2>
<Prose>Now two inks, red and blue, and three kinds of trouble:</Prose>
<ul><li>A <strong>tinted</strong> paper has some colour already. It needs the same correction everywhere: a <strong>shift</strong>, one added number for each ink.</li>
<li>A <strong>thirsty</strong> paper needs every amount multiplied: a <strong>scale</strong>, one factor for each ink.</li>
<li>On a <strong>bleeding</strong> paper blue runs into red. Red must be cut wherever there is much blue. No factor on red alone can know that. It takes a <strong>table</strong>, with an entry that leads from blue to red.</li></ul>
<Prose>In the lab the bleed goes up by itself. The best answer with shifts alone soon goes wrong. Which way of writing never does? Then set the bleed back to 0 and try tint and thirst.</Prose>
<PaperLab />
<Prose>So must we write whole tables? Not quite. These were scales on the <em>inks</em>. Put a hidden layer in between and look again:</Prose>
<MixFigure />
<Prose>The third hidden unit does nothing but carry blue to the red ink. All connections are shared by all papers. Only one number is written, the scale <M>{"g"}</M> on that unit. With <M>{"g = 0"}</M> the paper is ordinary. With <M>{"g = -0.5"}</M> the net computes red − 0.5 blue: a bleeding paper. <strong>A scale on a hidden unit can mix, too,</strong> if a unit with the right connections is there.</Prose>
<Prose>Writing one scale and one shift for each hidden unit, and nothing else, is called <strong>FiLM</strong> (feature-wise linear modulation). You may know it from pictures: in <a href={gan}>StyleGAN</a> a style sets scales, in <a href={dit}>diffusion transformers</a> a time step and a class do. Here a task does.</Prose>
<Prose>The line that matters runs between <em>adding</em> and <em>multiplying</em>. Shifts add. Scales, tables and handed-in products let the paper multiply the colour. But who finds the right numbers for a paper?</Prose>

<H2>{"4. The writer learns through what it writes"}</H2>
<WriterFigure />
<Prose>There are two networks but only one set of trained weights, <M>{"\\omega"}</M>. The weights of the written net appear for a moment, are used, and vanish when the next paper comes. So nothing can be “learned into” them. When the ink is wrong, the slope goes back through the written net to its weights, and from there on into the writer, by the chain rule. The writer is what changes.</Prose>
<Prose>Do it once by hand. The written net has one weight: ink = <M>{"w\\,x"}</M>. The writer has two: <M>{"w = a\\,s + b"}</M>. It starts with <M>{"a = 0"}</M>, <M>{"b = 1"}</M>, so it writes 1 for every paper. The loss is half the squared miss, the step size 0.1. The truth, which the writer does not know, is <M>{"w = 1 + 0.5\\,s"}</M>.</Prose>
<Table caption="Two steps, two papers" headings={['Paper and colour', 'Written w', 'Ink and wish', 'Slope at w: (ink − wish) · x', 'Slope at a: times s', 'New a and b']} rows={[
  ['s = 1, x = 2', '1', '2, wish 3', '−2', '−2', 'a = 0.2, b = 1.2'],
  ['s = −1, x = 2', '1.2 − 0.2 = 1', '2, wish 1', '2', '−2', 'a = 0.4, b = 1']]} />
<Prose>Follow the second row. The first paper had pushed <M>{"b"}</M> up; the second pushes it back. Both push <M>{"a"}</M> in the same direction. After two papers the writer says <M>{"w = 1 + 0.4\\,s"}</M> and is close to the rule <em>behind</em> the papers. That is what it learns: how the weight depends on the paper.</Prose>
<FlowCheck prompt="For the training of the writer, what is one example: a printed colour, or a paper?"><Prose>For the question “which weights belong to which sheet?” it is a paper. A thousand colours on one paper tell the writer very exactly what to write for that one sheet, and nothing about the next. This will come back in section 8.</Prose></FlowCheck>
<Prose>This writer has one output. A real profile has hundreds of weights.</Prose>

<H2>{"5. One output for every weight"}</H2>
<Prose>Let the written net have one input, two hidden layers of 40 and one output. Small, but it has 1,761 weights. The writer needs an output for each. If 32 units stand before that last layer, the last layer alone has 33 · 1,761 = 58,113 weights. To write a net of 1,761 we train 59,713. And it gets worse with size, since the tables grow with the square of the width.</Prose>
<CountLab />
<Prose>There are three common ways out, and each gives something up:</Prose>
<Table caption="A net of 1,761 weights, written by a writer with two layers of 32" headings={['What the writer puts out', 'Numbers put out', 'Trained weights in all', 'What it gives up']} rows={[
  ['everything', '1,761', '59,713', 'nothing'],
  ['two thin tables whose product changes a shared table, and shifts', '243', '11,380', 'the change has rank 1: all its rows are multiples of one row'],
  ['scales and shifts of the hidden units (FiLM)', '160', '8,641', 'connections stay shared; a paper only turns units up, down or over'],
  ['chunks of 60 weights, 30 times, each with a label of 8 trained numbers', '60 each time', '4,076', 'all chunks come from one small writer that is told only the label']]} />
<Prose>In the middle two rows the written net also keeps a <strong>shared table</strong> of its own that is trained for all papers together. The writer only puts out the difference for this paper. That is worth remembering for the next section. And it is the idea behind low-rank fine-tuning, which you find in <a href={transfer}>Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify</a>; there the thin tables are trained for one task, here they are written.</Prose>
<p className="hyn-deeper"><strong>Deeper: chunks were there first, for another purpose.</strong> Ha, Dai and Le, who gave hypernetworks their name in 2016, wanted <em>fewer</em> weights, not new tasks. In an image network, a small writer gets a trained label for each layer and writes that layer’s filters. For handwritten digits, 4,240 trained weights (4,244 in the paper’s table) wrote a layer of 12,544, and the test error went from 0.72% to 0.76%. For CIFAR-10 a network of 2.236 million weights was replaced by one of 0.148 million; the error rose from 5.66% to 7.23%. Smaller, and somewhat worse.</p>
<Prose>Suppose we pay the price and start training. The first answers are not just wrong. They can be in the thousands.</Prose>

<H2>{"6. The usual start is wrong here"}</H2>
<Prose>An ordinary layer with <M>{"m"}</M> inputs starts with random weights of variance <M>{"2/m"}</M>. That keeps the signal at the same size from layer to layer (<a href={initial}>Weight Initialization</a> shows why). A writer is an ordinary network, so its last layer, with <M>{"H"}</M> inputs, gets <M>{"2/H"}</M>. This is right for the writer. But <em>its output is somebody else’s weights</em>.</Prose>
<Prose>Call the mean square of the writer’s last hidden signal <M>{"q"}</M>. A written weight is a sum of <M>{"H"}</M> terms of size <M>{"q \\cdot 2/H"}</M>, so its variance is <M>{"2q"}</M>. It should have been <M>{"2/m"}</M>. It is too large by the factor <M>{"m\\,q"}</M>, and the factor comes back with each written table. After <M>{"L"}</M> of them the mean square of the answer is</Prose>
<Equation>{"2\\,(m\\,q)^L"}</Equation>
<Prose>This holds on average over fresh starts, for colours with mean square 1, no shifts, ReLU between the tables, and if every written table has <M>{"m"}</M> inputs. With <M>{"q = 1/3"}</M>, width 32 and three tables the law says 2,427; in 4,000 starts we measured 2,431 ± 10. (Our shop’s first table has only the three numbers of the colour as inputs, so there the factor is <M>{"3q"}</M>.)</Prose>
<StartLab />
<Prose>There are two repairs. You can start the writer’s last layer with the variance <M>{"2/(m\\,H\\,q)"}</M>, so that the <em>written</em> weights come out at the right size. Or you use the shared table of section 5: start it in the usual way, and start the written part small. The second also protects against another effect. Without a shared table, the size of all written weights follows the size of the paper’s numbers; with it, hardly.</Prose>
<Prose>Does training mend a bad start by itself? We trained writers for whole nets of width 64 for 600 steps with Adam, in three made-up print shops (section 7 describes them). At the best of three step sizes, 0.1, the usual start still has an error of 0.49, where 1 means that the paper’s sheet is of no use. At the better of two, 0.03, the repaired start has 0.022 and the shared table 0.005. After 600 steps the usual start has not caught up, at any step size we tried.</Prose>
<Prose>All our other runs use the shared table. Now the race can begin.</Prose>

<H2>{"7. A fair test, and a surprise"}</H2>
<H3>{"The shop we made up"}</H3>
<Prose>A colour is three numbers, a sheet is four, all between −1 and 1. Each paper has a table of its own that says how colours turn into inks. It is an ordinary table plus four “spill” tables, each multiplied by one number of the sheet. At the end the ink runs through a saturation curve (tanh), because a paper cannot take unlimited ink. We call these <strong>bleed papers</strong>. There are ten shops, each with other tables.</Prose>
<Prose>One rival needs no network. Someone who knows the ink curve can undo it. What remains is a straight-line rule with 45 numbers, and least squares finds them exactly from ten past papers. If you know the form of your law, do that. Our networks are not told.</Prose>
<Prose>The <strong>error</strong> is the squared miss on 400 new papers, divided by the squared miss of the best rule that ignores the paper. So 1 means “the sheet was of no use”, and 0 is perfect. Every way gets at most 3,000 trained weights, everything included, 1,500 steps, and new past papers in each step. For every way we searched the split of the weights and the step size in the same manner, on three other shops. That includes the number of hidden layers: one to three for the written nets, one to four for the others.</Prose>
<H3>{"Bleed papers"}</H3>
<ResultsFigure world="bleed" />
<Table caption="Bleed papers, 1,500 steps, ten shops" headings={['Way', 'Something is written', 'The paper can multiply', 'Mean error', '95% t interval']} rows={[
  ['ink curve known, 45 numbers', 'no', 'yes', '0', 'exact up to rounding'],
  ['products handed in', 'no', 'yes', '0.0004', '0.0002 to 0.0005'],
  ['first table and its shifts written', 'yes', 'yes', '0.0009', '0.0007 to 0.0010'],
  ['all tables and shifts written', 'yes', 'yes', '0.0019', '0.0012 to 0.0025'],
  ['scales and shifts written (FiLM)', 'yes', 'yes', '0.0052', '0.0045 to 0.0059'],
  ['paper joined to the input', 'no', 'no', '0.0066', '0.0050 to 0.0082'],
  ['shifts written', 'yes', 'no', '0.0101', '0.0084 to 0.0119']]} />
<Prose>(The interval says where the mean would probably lie for other shops of this kind: 95% of intervals made in this way contain the true mean.)</Prose>
<Prose>Sort the ways by the third column. The four in which the paper can multiply the colour stand above the two in which it can only add. “Shifts written” has a writer and no multiplication: it comes last. “Products handed in” has no writer and all the multiplication: it comes first, with about a seventeenth of the error of the joined net. Even with only 417 weights it reaches 0.0019. <strong>What helped was that the paper could multiply the colour.</strong> Having a second network was not the reason.</Prose>
<Prose>The full hypernetwork, the thing we set out to build, does beat the plain net with four more inputs. Shop by shop, tables minus joined is −0.0047 on average, with a 95% t interval from −0.0062 to −0.0032, and it is ahead in all ten. But writing only the first table is better still, and the small products net gets the same 0.0019 with a seventh of the weights.</Prose>
<Prose>And yet the winner is a hypernetwork in disguise. Take its first layer, for one fixed paper:</Prose>
<FoldFigure />
<Equation>{"\\mathbf{W}_0\\,\\mathbf{x} + \\sum_k \\mathbf{A}_k\\,(s_k\\,\\mathbf{x}) = \\Big(\\mathbf{W}_0 + \\sum_k s_k \\mathbf{A}_k\\Big)\\,\\mathbf{x}"}</Equation>
<Prose>On the left, the products are handed in. On the right, a writer with a single straight layer writes the first table. It is the same function with the same weights. So the honest sentence is: on bleed papers one table, written by one straight layer, was enough, and at 3,000 weights writing all tables was worse.</Prose>
<Prose>We must add that this shop suits the products well. Before the ink curve, our invented law is <em>exactly</em> a straight line in the numbers they hand in. Let us make a shop where it is not.</Prose>
<H3>{"Odd papers"}</H3>
<Prose>Suppose the sheet lists, among other things, the angle of the fibres. Turn them a little and blue runs one way, turn them further and it runs back. The spill is no longer proportional to the number on the sheet; it goes up and down with it. In our odd papers the sine of <M>{"\\pi s_k"}</M> takes the place of <M>{"s_k"}</M>. Products of <M>{"s_k"}</M> and colour no longer fit.</Prose>
<ResultsFigure world="odd" />
<Table caption="Odd papers, 1,500 steps, ten shops" headings={['Way', 'Mean error', '95% t interval']} rows={[
  ['ink curve known, products with s to the fifth power, 189 numbers', '0.00005', 'worst shop 0.00006'],
  ['curves handed in', '0.0006', '0.0004 to 0.0008'],
  ['first table and its shifts written, writer with two bent layers', '0.0040', '0.0035 to 0.0044'],
  ['scales and shifts written (FiLM)', '0.0161', '0.0135 to 0.0187'],
  ['all tables and shifts written', '0.0194', '0.0118 to 0.0270'],
  ['paper joined to the input', '0.0383', '0.0312 to 0.0455'],
  ['products handed in', '0.0412', '0.0368 to 0.0457'],
  ['ink curve known, 45 numbers as before', '0.446', 'worst shop 0.512']]} />
<Prose>Products alone fall back to the level of the joined net. The bent writer does much better. It first turns the sheet into the right numbers, and then lets them multiply. Has the second network earned its place now?</Prose>
<Prose>Not yet. There is a plain middle. Hand in some <em>bent</em> versions of each number of the sheet, and the products of these with the colour. We took Legendre polynomials: <M>{"s"}</M>, <M>{"\\tfrac12(3s^2-1)"}</M> and so on to the fifth power, a standard set of curves that differ from each other as much as they can. No writer, and nobody has to know the ink curve. That is <strong>curves handed in</strong>, and it wins: about a sixth of the error of the written first table, and ahead in all ten shops. Even the choice of the highest power was easy. On the setting shops, 3, 5 and 7 gave 0.0028, 0.0008 and 0.0009.</Prose>
<Prose>So what is left for the writer? <strong>Nobody had to choose the curves beforehand.</strong> It found usable ones by itself, at the price of a larger error. With four numbers on a sheet, a list of curves is quickly made. If the description were a photograph of the paper or a sentence about it, there would be no such list. A writer may be the better way there. We have not tested that.</Prose>
<Prose>And here, too, not everything has to be written. Writing only the first table is about five times better than writing all of them. Our guess is that with 3,000 weights to spend, every output that is not needed takes weights away from the part that is. (In our invented law the paper acts in one table. Where it acts in several places, one written table may be too few.)</Prose>
<Prose>Person against network, once more: whoever knows the ink curve <em>and</em> tries powers of the sheet’s numbers has a twelfth of the error of the best network. Without powers the same person fails badly.</Prose>
<Prose>Does more training change the picture? With three times the steps, on five shops, the joined net reaches 0.0052 and all tables 0.0007 on bleed papers. The full hypernetwork keeps improving; the plain net hardly does. All tables then come close to what the products had after a third of the steps.</Prose>
<Prose>One warning belongs here. The setting that looked best on our three setting shops was a writer only five units wide. On the ten scored shops it broke down in three (0.012, 0.027 and 0.039; about 0.002 in the others), so its mean of 0.0090 was worse than the joined net’s 0.0066: the very thing this section says a writer beats. We went back to seven more setting shops and took eight units. So a very narrow writer can fail, and three trials do not show it.</Prose>
<Prose>Error is only one side. The shop also looks at the clock.</Prose>

<H2>{"8. The bill, and a shop with few papers"}</H2>
<Prose>A written net has a charm that we have not counted yet. The writer runs once for a paper. After that only the small net is needed. The joined net must push every colour through all its weights. Here are the networks of the odd papers, counted in multiplications:</Prose>
<BillLab />
<Table caption="What a paper and a colour cost (networks of the odd papers)" headings={['Way', 'Once for a paper', 'For each colour', 'Error']} rows={[
  ['paper joined to the input', '0', '2,800', '0.0383'],
  ['products handed in, folded into one table', '512', '2,240', '0.0412'],
  ['curves handed in, folded into one table', '2,128', '832', '0.0006'],
  ['scales and shifts written', '2,280', '585', '0.0161'],
  ['first table written', '2,576', '315', '0.0040'],
  ['all tables written', '2,780', '96', '0.0194']]} />
<Prose>From the second colour on, writing is cheaper than the joined net <em>of equal weight</em>, and all tables leave the smallest net for each colour. Two things belong beside it. Handed-in products and curves can be folded, too: add up their blocks once for a paper, as in the drawing above. On bleed papers the products net with 417 weights then takes 288 multiplications once and 108 for each colour. All tables take 2,640 and 270 there, for the same error of 0.0019. So the bill alone is no argument for a writer. And training is not in the bill. If each colour comes on another paper, nothing is saved at all.</Prose>
<H3>{"Thirty papers instead of 48,000"}</H3>
<Prose>In the race each step used 32 new papers, 48,000 in all. A real shop may have ten. How far does the writer get then? A sheet with its paper is one example for it, however many colours were printed.</Prose>
<Table caption="Bleed papers, few past papers, five shops, mean error on new papers" headings={['Way', '10 past papers', '30 past papers']} rows={[
  ['ink curve known, 45 numbers', '0', '0'],
  ['products handed in', '0.052', '0.002'],
  ['first table written', '0.174', '0.048'],
  ['paper joined to the input', '0.163', '0.080'],
  ['all tables written', '0.199', '0.075']]} />
<Prose>Products need the fewest papers by far. We had expected the full writer to be the hungriest, since it has the most to put out. Our runs do not settle that. With 10 papers the three other ways lie so close together that their order means nothing. With 30, the first table is ahead of the joined net in all five shops, and all tables are not. But all tables with two hidden layers instead of one had 0.159 and 0.052, so the shape of the net matters as much. All three stay more than twenty times worse than the products at 30. Every way had weight decay, chosen on three other shops, and stopped at its best moment. That moment was read off 100 further papers, which a shop with ten does not have. So these numbers are friendly to all.</Prose>
<Prose>One thing we took for granted all along: that a data sheet exists.</Prose>

<H2>{"9. No data sheet: read a strip, or read slopes"}</H2>
<Prose>The new paper comes without papers. We print a strip of 16 patches and measure them: 16 pairs of colour and ink. Now the task is described by <em>examples</em>, as in most of meta-learning.</Prose>
<StripFigure />
<Prose>One small <strong>reader</strong> goes over all patches. Its outputs are averaged, so the order of the patches does not matter, and the average takes the place of the sheet. (How to read a set well, and how to say how sure one is, belongs to <a href={processes}>Conditional Neural Processes (CNP) & Neural Processes</a>.) Reader and writer are trained together. The reader has 1,544 weights, on top of the 3,000 of before.</Prose>
<Table caption="Bleed papers from 16 patches, 3,000 steps for the first three, five shops, 100 new papers in each" headings={['Way', 'Steps on the new paper', 'Mean error', '95% t interval']} rows={[
  ['ink curve known, only 3 patches', 'none', '0', 'exact up to rounding'],
  ['reader, then products handed in', 'none', '0.012', '0.010 to 0.015'],
  ['reader, then paper joined to the input', 'none', '0.016', '0.013 to 0.019'],
  ['reader, then first table written', 'none', '0.018', '0.014 to 0.022'],
  ['polynomial fitted to the strip, with a penalty', 'none', '0.136', '0.090 to 0.183'],
  ['net of the average paper, then trained on the strip', '300', '0.078', '0.057 to 0.100'],
  ['fresh net, trained on the strip', '300', '0.282', '0.252 to 0.312']]} />
<Prose>The reader pays off for everyone who has one: what was learned from past papers is worth more than 300 steps on 16 patches. But what stands <em>behind</em> the reader matters little here, and the writer is no better than its two simple rivals. Products are slightly ahead; joined and written cannot be told apart. (We did not try writing all tables here.) Compare the errors with section 7: with a data sheet the products had 0.0004, from a strip they have 0.012. The bottleneck is now what is read, and no longer how the net is told. And the person who knows the ink curve needs three patches and no past papers at all.</Prose>
<Prose>One pass also means: read once, no second look. If the written net does badly on the very patches it was written from, nothing corrects it. You can let gradient steps follow. <a href={maml}>MAML</a> learns a start for them, and <a href={leo}>LEO</a> corrects the short code from which a writer writes.</Prose>
<H3>{"MetaNet: a writer that reads slopes"}</H3>
<Prose>What should a writer look at, if it only has examples? Munkhdalai and Yu gave a clever answer in 2017 with <strong>MetaNet</strong> (Meta Networks). Do not show it the example. Show it <em>how the present net fails on it</em>: the slope of the loss.</Prose>
<MetaNetFigure />
<Prose>By hand, with one weight again. The <strong>slow weight</strong> is 1, trained over all tasks. An example says: colour 2, ink 3. The slow net gives 2, so the slope is (2 − 3) · 2 = −2. The writer has learned to multiply slopes by −0.2 and writes the <strong>fast weight</strong> 0.4. For the next colour, 1, both are used side by side: 1 + 0.4 = 1.4. (The truth, 1.5 times the colour, would be 1.5.)</Prose>
<Prose>With a fixed factor this would be an ordinary gradient step. MetaNet’s writers are small networks, so they may turn a slope into something better than a step. In the full design:</Prose>
<ul><li>One writer makes fast weights from the slope of <em>each</em> example. They are kept in a memory. A query looks up the examples it resembles and mixes their fast weights by attention.</li>
<li>Another writer, a recurrent network, reads the slopes of several examples and writes fast weights for the whole task. They help to build the representation by which queries and examples are compared.</li>
<li>Each layer runs along two paths, one with slow and one with fast weights. Both results go through their own bend and are then added.</li>
<li>The writers work on one weight at a time and are shared by all of them. That is how the problem of section 5 is avoided. In the paper’s networks only the last three layers get fast weights.</li></ul>
<Prose>With fast weights alone, the authors write, their networks failed to converge. That sounds like section 6, where a shared table beside the written part was the cure, but the paper does not say why.</Prose>
<Table caption="MetaNet’s published accuracy in %, new classes from one example each; not rebuilt by us" headings={['Test', 'MetaNet', 'Beside it, in the same paper']} rows={[
  ['Omniglot (letters), 5 classes', '98.95', '98.4 without the task-wide fast weights'],
  ['Omniglot, 20 classes', '97.0', '96.13 without the task-wide fast weights'],
  ['miniImageNet (photos), 5 classes', '49.21 ± 0.96', '43.56 ± 0.84 for Matching Networks']]} />
<Prose>The letters use the split of classes that earlier papers used, not the official one. The numbers come from the authors’ own networks and should not be set beside later miniImageNet tables. They show that the whole system works. They do not show which part of it does the work, and after section 7 you know which control you would ask for.</Prose>
<Prose>In <a href={fast}>Fast-Weight Programmers</a> you meet fast weights that are added to pair by pair while a sequence is read. Here a net is written once for each task or example.</Prose>
<div className="hyn-branch"><p className="hyn-branch-head"><strong>Deeper: three hypernetworks at work.</strong> You can skip to section 10.</p>
<Prose><strong>An LSTM that is retuned at every letter</strong> (Ha, Dai and Le, 2016). A small LSTM runs beside a large one and at each step writes for it. Whole tables would need too much memory, so it writes only one scale for each row, starting at 0.1. On text, letter by letter (Penn Treebank, bits per letter, lower is better), a plain LSTM with 1,000 units has 1.312. With written scales it has 1.265. But layer normalisation alone, without any writer, has 1.267, with 4.26 instead of 4.91 million weights. Both together have 1.250. Most of the gain can be had without a hypernetwork.</Prose>
<Prose><strong>An image network written from the examples</strong> (HyperTransformer; Zhmoginov, Sandler and Vladymyrov, 2022). A transformer reads a few labelled pictures and writes a small convolutional network. Writing all layers helped as long as that network was tiny. From 8 channels on, writing the last layer alone was enough for the best results on Omniglot and tieredImageNet. It is the pattern of our shop: write what must depend on the task, share the rest.</Prose>
<Prose><strong>A language model adapted by a sentence</strong> (Text-to-LoRA; Charakorn and colleagues, 2025). The writer reads a description of a task in words and writes thin tables for a large language model. On ten tasks it was not trained on, the mean score is 67.7 for the largest writer, 66.3 for a single adapter shared by all tasks, 67.3 for an earlier kind of writer that makes an adapter for each single question (Hyperdecoders), 60.6 for the bare model with the description in the prompt and 55.8 without it. On eight of these tasks, adapters trained for each task reach 75.8 and the writer 73.9. So writing is close to training, and only a little ahead of a good shared adapter and of the earlier writer.</Prose>
<p className="hyn-branch-end">End of the deeper part.</p></div>

<H2>{"10. What would you use in the shop?"}</H2>
<Prose>Back to the question. Can one network write another one’s weights in a single pass? Yes, and for a new paper it takes no training step. It costs four things: an output for every weight, unless it writes thriftily; a start that needs care; many past tasks; and no second look at a bad guess. What it buys is a small net for each query, and that nobody has to say beforehand how the weights follow the description. If you can say it, or list a few likely curves, hand in the products and leave the writer out. In our shop that was better every time.</Prose>
<Table caption="Choose by what you know and what you must pay" headings={['Your situation', 'First choice', 'What we saw']} rows={[
  ['You know the form of the law', 'Fit it by least squares, no network', 'Exact on bleed papers from ten past papers; with powers, best on odd papers too'],
  ['The task only shifts the answer', 'Join its description to the input', 'By hand: a shift is adding'],
  ['The task changes how strongly the input counts, in proportion to its description', 'Hand in the products', 'Lowest error of all networks on bleed papers, and with 10 past papers'],
  ['The same, but in a curved way, and the description is a few numbers', 'Hand in curves of the numbers, times the input', 'Curves 0.0006, first table written 0.0040, plain products 0.041 on odd papers'],
  ['The same, but no list of curves can be made: a picture, a sentence', 'A bent writer, for one table first', 'Not tested here. On odd papers it found usable curves by itself'],
  ['Very many queries for each task on a weak device', 'Products or curves folded into their table, or a writer for a small net', 'Small products net: 108 multiplications for each colour on bleed papers, with the same error as all tables'],
  ['Only examples, no description', 'A reader before any of these, and gradient steps if you can afford them', 'Reader: 0.012 to 0.018 without a step; best net trained on the strip: 0.078'],
  ['Few past tasks', 'Use what you know, or hand in the products', 'With 10 past papers: products 0.05, all other networks 0.16 to 0.20']]} />
<Prose>The new paper lies on the shelf. The writer needs one pass for its profile, because thousands of papers were printed before it.</Prose>
<Prose>The networks of this lesson, with every slope written out, are in one file:</Prose>
<Program file="nets.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Most tasks play at an exchange booth. The task is the day, with a rate <M>{"r"}</M> and a fee <M>{"f"}</M>. A query is an amount <M>{"x"}</M>; the answer is the money handed out, <M>{"r\\,x - f"}</M>. Paper is enough unless a task says “coding”.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Rate and fee — warm-up"}</H3>
<Prose>Which of the two is a shift, which a scale? There is no fee this week, the amounts are 10 and 20 and the rates 2 and 4, all four pairs equally often. How far is the best rule off that only adds something for the rate and something for the amount?</Prose>
<details><summary>Hint</summary><Prose>Write the four true answers as a two by two table. For an adding rule, the step from one row to the other must be the same in both columns.</Prose></details>
<details><summary>Solution</summary><Prose>The fee is a shift, the rate a scale. The true answers are 20 and 40 at rate 2, 40 and 80 at rate 4. Going from rate 2 to 4 should add 20 for the small amount and 40 for the large one. An adding rule has one step for both; the best is 30, and likewise 30 from the small to the large amount. It answers 15, 45, 45 and 75: off by 5 every time.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Count the outputs — core"}</H3>
<Prose>The booth’s net has 4 inputs, two hidden layers of 20 and 2 outputs. The writer has 16 units before its last layer. How many weights does the writer’s last layer have if it writes (a) everything, (b) one scale and one shift for each hidden unit, (c) for each table two thin tables of rank 1, and all shifts?</Prose>
<details><summary>Hint</summary><Prose>Each output of the writer costs 16 weights and a shift of its own. For (c), a table with <M>{"a"}</M> rows and <M>{"b"}</M> columns needs <M>{"a + b"}</M> numbers.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Tables 80 + 400 + 40 = 520, shifts 20 + 20 + 2 = 42, together 562 outputs, times 17 is 9,554. (b) 80 outputs, 1,360 weights. (c) 24 + 40 + 22 = 86 and 42 shifts, 128 outputs, 2,176 weights. In (b) and (c) the shared net of 562 weights comes on top.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. An answer from outer space — core"}</H3>
<Prose>A writer writes two tables, and each table has 64 inputs. It was started in the usual way, and the mean square of its last hidden signal is 0.5. The amounts have mean square 1, there are no shifts. How large is the mean square of the answer on average over starts? By what must you divide the variance of the writer’s last weights so that it becomes 2?</Prose>
<details><summary>Hint</summary><Prose>What is <M>{"m\\,q"}</M> here, and how many times does it enter?</Prose></details>
<details><summary>Solution</summary><Prose><M>{"m\\,q = 32"}</M>, twice: <M>{"2 \\cdot 32^2 = 2{,}048"}</M>. Divide the variance by 32, that is, the start weights by <M>{"\\sqrt{32} \\approx 5.7"}</M>. Then each table has the variance 2/64 that an ordinary layer of this width would get.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. When does the writer pay? — core"}</H3>
<Prose>The writer needs 50,000 multiplications each morning. After that an amount costs 1,000. The net that gets rate and fee as inputs costs 6,000 for each amount. From how many customers a day does the writer pay? And at an online booth where rate and fee change with every customer?</Prose>
<details><summary>Hint</summary><Prose>How much does the writer save for each customer?</Prose></details>
<details><summary>Solution</summary><Prose>It saves 5,000 for each customer, so both are equal at 10, and it pays from the 11th. If every customer has a day of their own, each costs 51,000 instead of 6,000. Then writing only makes sense if its answers are better.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The missing run — diagnosis"}</H3>
<Prose>A colleague reports on a booth where the rate has to be worked out from the day’s news: “Error 0.02 with a net whose tables are all written, 0.05 with the news joined to the input, both with 5,000 weights. And a writer that writes only shifts has 0.05, too. This proves that we need a deep network that writes all weights.” What do the three runs show? Which two runs would you ask for, and what would each outcome mean?</Prose>
<details><summary>Hint</summary><Prose>Separate three things: multiplying, the depth of the writer, and how much is written.</Prose></details>
<details><summary>Solution</summary><Prose>They show that the ability to multiply matters: the writer that only adds is no better than the joined net. They show nothing about depth or about writing <em>all</em> weights. Ask for (1) products handed in, which is a straight writer of the first table, and (2) a deep writer for the first table only. If (1) is as good as 0.02, no deep writer is needed. If (1) is bad and (2) good, the weights follow the news in a curved way, and writing everything is not needed. Even then a third run is missing before the deep writer gets the credit: bent versions of the news’s numbers, times the amount, handed in without a writer. If (1) and (2) are both clearly worse than 0.02, writing more than the first table helps at this booth. All runs need the same search for step size and split, and more than one seed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Eight past days — transfer"}</H3>
<Prose>A booth has opened. It has records of eight past days, each with a thousand amounts, and a sheet with four numbers for each day. Everybody agrees that the answer is rate times amount minus fee; how the sheet gives rate and fee is unknown. Your team wants a network that writes a net with 500 weights. What do you propose, and why do the eight thousand records not calm you?</Prose>
<details><summary>Hint</summary><Prose>How many numbers have to be written if the form is known? How many examples does a writer have?</Prose></details>
<details><summary>Solution</summary><Prose>The form is known, so only two numbers depend on the day. From the thousand amounts of each day, fit rate and fee by least squares: almost exact. What is left is a rule from four numbers to two with eight examples, for which a straight line with a penalty is already ambitious. Try it by leaving out one day at a time. The eight thousand records are eight examples of the question “which rate belongs to which sheet?”. A writer of 500 weights has the same eight.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The same net twice — coding, stretch"}</H3>
<Prose>A day has 2 numbers, a customer 5. Write a net with one hidden layer of 7 bent units in two ways. (a) A straight writer without a bend puts out the first table and its shifts for the day, on top of shared ones. (b) An ordinary net gets customer, day and all products. Copy the weights of (a) into (b) and check that both give the same numbers. How many weights stand before the hidden layer?</Prose>
<details><summary>Hint</summary><Prose>The first table of (b) is a stack: the shared table, the shifts for each number of the day, then one table for each number of the day.</Prose></details>
<details><summary>Solution</summary><Prose>The largest difference in our run is below <M>{"10^{-12}"}</M>, over 100 days with 50 customers each. Before the hidden layer stand 5 · 7 + 2 · 7 + 2 · 5 · 7 = 119 weights in the table and 7 shifts, 126 in all, in both versions.</Prose><Program file="first_table.py" /></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Ha, Dai and Le (2016), <a href="https://arxiv.org/abs/1609.09106">HyperNetworks</a>. The paper that gave the idea its name; the introduction and section 3 are easy to follow after this lesson.</li>
<li>Munkhdalai and Yu (2017), <a href="https://arxiv.org/abs/1703.00837">Meta Networks</a>. Look at its Figures 1 and 2 with the two paths in mind.</li>
<li>Jayakumar and colleagues (2020), <a href="https://iclr.github.io/build/virtual/poster_rylnK6VtDH.html">Multiplicative Interactions and Where to Find Them</a>. Gating, attention and hypernetworks seen as forms of one operation: letting two inputs multiply.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026. All numbers of the print shop come from our own programs; numbers in the MetaNet table and in the deeper parts are quoted.</Prose>
<ul><li>Ha, Dai and Le (2016), <a href="https://arxiv.org/abs/1609.09106">arXiv 1609.09106</a>: chunks with labels, digits and CIFAR-10 (Tables 2 and 7), the LSTM with written scales (Table 3).</li>
<li>Munkhdalai and Yu (2017), <a href="https://arxiv.org/abs/1703.00837">arXiv 1703.00837</a>: writers that read slopes, layer augmentation, Tables 1 and 2, appendix A for the sizes.</li>
<li>Chang, Flokas and Lipson (2020), <a href="https://arxiv.org/abs/2312.08399">Principled Weight Initialization for Hypernetworks</a>: the wrong size of written weights and the repaired start.</li>
<li>Gonzalez Ortiz, Guttag and Dalca (2023), <a href="https://arxiv.org/abs/2304.07645">Magnitude Invariant Parametrizations Improve Hypernetwork Learning</a>, sections 3 and 4: without shifts the written weights grow in proportion to the size of the writer’s input; written changes to shared weights as part of the repair.</li>
<li>Jayakumar and colleagues (2020), as above, abstract only: layers that multiply enlarge what networks can represent, and are often a better choice than joining inputs. The four cases of section 2 are our own calculation.</li>
<li>Galanti and Wolf (2020), <a href="https://arxiv.org/abs/2002.10006">On the Modularity of Hypernetworks</a>: joined input as a writer of first-layer shifts; under their assumptions its main net must be much larger. The theorems are about what can be expressed, not about what training finds.</li>
<li>Perez and colleagues (2018), <a href="https://arxiv.org/abs/1709.07871">FiLM</a>; Bertinetto and colleagues (2016), <a href="https://arxiv.org/abs/1606.05233">Learning Feed-Forward One-Shot Learners</a>, for scales between two shared tables; von Oswald and colleagues (2020), <a href="https://arxiv.org/abs/1906.00695">Continual Learning with Hypernetworks</a>, for chunk labels.</li>
<li>Zhmoginov, Sandler and Vladymyrov (2022), <a href="https://arxiv.org/abs/2201.04182">HyperTransformer</a>, section 5.4; Charakorn and colleagues (2025), <a href="https://arxiv.org/abs/2506.06105">Text-to-LoRA</a>, Table 2.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_hypernets.py'}>their tests</a>, <a href={files + 'results.json'}>every run of every table</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say which weights are trained and which are written; follow a slope through a written weight; show why a task joined to one layer only adds; count a writer’s outputs for four ways of writing; repair its start; and ask for the controls, products, curves and first table, before you credit a writer. You also know when to leave the networks out: when the form of the law is known, fit it.</Prose>
<Prose>Lessons that continue from here: <a href={leo}>LEO, CAVIA & Latent Space Meta-Learning</a> for a written guess that is then improved, <a href={processes}>Conditional Neural Processes (CNP) & Neural Processes</a> for reading a handful of examples and saying how sure you are, and <a href={topic('bayesian-meta-learning-bmaml-versa')}>Bayesian Meta-Learning (BMAML, VERSA)</a> for a writer that puts out a belief over weights.</Prose>
</section>
</div> };
