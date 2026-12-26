import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { FixedFigure, LateFigure, LookFigure, SightFigure, UsageFigure } from '../../components/lesson-labs/mann-reading-flow/MannFigures.jsx';
import { DayLab, WipeLab } from '../../components/lesson-labs/mann-reading-flow/MannLabs.jsx';
import { Table } from '../../components/lesson-labs/mann-reading-flow/MannShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/mann/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const formulation = topic('meta-learning-problem-formulation'), few = topic('few-shot-learning-n-way-k-shot-setup'), episodic = topic('episodic-training'), ntm = topic('neural-turing-machines-differentiable-memory'), fast = topic('fast-weight-programmers'), matching = topic('matching-networks'), caching = topic('caching-strategies-semantic-exact-kv-cache-sharing'), lstms = topic('rnns-lstms-grus');

export default { title: 'Memory-Augmented Neural Networks (MANN)', readTime: '~40 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mann-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Tasks with a few examples and what guessing scores, as in Few-Shot Learning & N-Way K-Shot Setup; a memory beside a network, read by likeness, as in Neural Turing Machines & Differentiable Memory; a state that is carried from step to step, as in RNNs, LSTMs & GRUs.">See how a network can learn a new name from one example without changing a weight: it holds the example, waits for the name, and writes the two down together. In our test a simple list kept by hand does this better: it is right for 80% of the pieces, the trained network for 68%. The network shows how such a habit can be learned.</LessonIntro>

<Prose>Every morning a van brings linen to a laundry. Each customer has drawn a small mark on their things, and no two marks are quite alike, even from the same hand. You stand at the table. A piece comes, with a mark you have never seen, and you must throw it into one of five baskets now. Only when the next piece lies in front of you does a colleague call: “The last one was basket 3!” A few pieces later the same mark comes again. This time you should know. Tomorrow there will be other customers, and the baskets will be dealt anew.</Prose>
<Prose>A person can do this after one look. A network usually learns by changing its weights a little, over many examples. Here there is one example and no time. So how can a network learn a new name while its weights stay as they are?</Prose>

<H2>{"1. The name comes late"}</H2>
<LateFigure />
<Prose>Let us write down what a network gets. In turn <M>{"t"}</M> it sees the drawing <M>{"\\mathbf{x}_t"}</M> that lies on the table, and the basket <M>{"y_{t-1}"}</M> that is called for the piece <em>before</em>. Then it must name a basket for <M>{"\\mathbf{x}_t"}</M>.</Prose>
<Prose>Why so late? If the name came with the piece, there would be nothing to guess: the network could simply repeat it. The delay turns every piece into a question first and an example afterwards.</Prose>
<Prose>But it makes work. When “3” is called, mark A is no longer on the table; B is. So three things have to happen, for every piece:</Prose>
<ol><li><strong>Hold</strong> the drawing for one turn, without knowing yet what it is.</li><li><strong>Bind</strong>: when the name arrives, put the two together.</li><li><strong>Find</strong> them again when a similar drawing comes.</li></ol>
<Prose>This stream was made for just this purpose by Santoro and colleagues in 2016, after an older idea of Hochreiter and colleagues. They called their network a <strong>memory-augmented neural network</strong>, MANN for short. In the words of <a href={formulation}>Meta-Learning Problem Formulation</a> a day is one task, and learning within the day happens in the network’s <em>state</em>, not in its weights.</Prose>
<Prose>Before we ask a network, let us do the job ourselves.</Prose>

<H2>{"2. A slate, kept by hand"}</H2>
<Prose>Take a slate. When a name is called, write one <strong>line</strong>: the drawing you held, and its basket. When a new piece comes, look for the line with the most similar drawing and read off the basket. That is all: hold, bind, find.</Prose>
<Prose>Our marks are drawn by a program: 600 signs, each in 20 versions as if by 20 hands. To say how similar two drawings are we turn each into 40 numbers, with a map learned from 360 signs, and take the cosine of the two rows of numbers. Call it the <strong>likeness</strong>: 1 for the same drawing, around 0 for strangers. Customers in the tests carry other signs, never used for anything before. Every method below gets the same 40 numbers. So we compare how they <em>remember</em>, not how well they see.</Prose>
<Prose>A day has 25 pieces from five customers, in random order. We score by <strong>sight</strong>: how often is the basket right at the first piece of a customer, at the second, the third?</Prose>
<Table caption="The plain list: share of right baskets by sight, new customers, mean of four worlds" headings={['', '1st', '2nd', '3rd', '5th', 'All pieces']} rows={[['list, most similar line', '0.03', '0.84', '0.91', '0.95', '0.74'], ['blind guessing', '0.20', '0.20', '0.20', '0.20', '0.20']]} />
<Prose>After a single example the plain list is right about 84 times in 100. No weight has changed.</Prose>
<Prose>(Careful with one word. “Second sight” is not the one-shot exam of <a href={few}>Few-Shot Learning & N-Way K-Shot Setup</a>. There all five signs are on the card, each exactly once. Here, when a customer comes for the second time, about three of the four others have been seen, some of them several times.)</Prose>
<Prose>Look at the first column, though. At first sight the list does far worse than blind guessing, which would be right once in five. How can looking be worse than guessing?</Prose>

<H2>{"3. What can anyone know at first sight?"}</H2>
<Prose>It <em>always</em> reads a line. For a customer never seen before, every line on the slate belongs to somebody else, and so does the basket it names. Only the very first piece of the day, when the slate is empty, has a chance. (That should give 0.04. All four worlds share the same 600 day plans, and on these the lots fell a little badly.)</Prose>
<Prose>A careful sorter would say: “I do not know this mark. So it is not one of the baskets that already have an owner.” That is worth something. If <M>{"m"}</M> customers have appeared, <M>{"5 - m"}</M> baskets are free, and a blind choice among them is right with chance <M>{"1/(5-m)"}</M>. If all five come in a day, the average over their first pieces is</Prose>
<Equation>{"\\tfrac{1}{5}\\left(\\tfrac15 + \\tfrac14 + \\tfrac13 + \\tfrac12 + 1\\right) = 0.457."}</Equation>
<Prose>In 25 pieces not all five always come. With that counted in, it is <strong>0.455</strong>. This is a ceiling: nobody who only has today’s slate can do better at first sight, however good their eyes. Remember the number. A higher score would mean that the names came from somewhere else.</Prose>
<H3>{"Letting “new” compete"}</H3>
<Prose>How do we teach the list to say “new”? The obvious way is a cut-off: if even the best line has a likeness below, say, 0.3, take a free basket. It helps at first sight and costs at the second, because a badly drawn mark of a known customer is now taken for a stranger.</Prose>
<Prose>There is a better way, and it is simple too. Ask each basket for its <strong>evidence</strong>. A line with a high likeness speaks for its basket; a line with a low likeness speaks <em>against</em> it. How strongly, we measure beforehand on old marks: how much more often does such a likeness occur between drawings of one sign than between different signs? The logarithm of that ratio is the line’s say. Add up the say of all lines of a basket. (We divide the sum by a power of their number, chosen on old marks, because five lines of one customer tell you less than five independent witnesses.) A basket without a line has no evidence for or against: it scores <strong>0</strong>. Now take the largest.</Prose>
<Prose>So “new” is not a special case any more. A free basket wins when all owned baskets speak against themselves.</Prose>
<Table caption="Three ways to read the same list" headings={['Rule', '1st', '2nd', '3rd', '5th', 'All pieces']} rows={[['most similar line', '0.033', '0.835', '0.906', '0.953', '0.738'], ['most similar line, or “new” below 0.3', '0.327', '0.775', '0.892', '0.951', '0.781'], ['evidence added up', '0.329', '0.860', '0.905', '0.943', '0.798'], ['perfect eyes', '0.455', '1', '1', '1', '0.891']]} />
<Prose>The evidence list gains at first sight and does not pay for it at the second. (By the fifth it is a hair behind the plain list.) Perfect eyes would do better, of course: these drawings are not always told apart. Play a day and compare the rules. Watch the scores of the baskets when a new mark comes.</Prose>
<DayLab />
<Prose>We wrote these rules ourselves. Could a network find them on its own, just by working many days?</Prose>

<H2>{"4. Deal the baskets anew"}</H2>
<Prose>It depends on the days. Here are two ways to practise. Both use the 360 old marks, and in both the network’s weights are trained in the usual way to name the right basket.</Prose>
<ul><li><strong>Fixed baskets.</strong> Every old customer has one basket, the same on every day.</li><li><strong>Dealt anew.</strong> Each morning the baskets are given out by lot.</li></ul>
<Prose>The network is the same in both: an LSTM with a slate of 25 lines beside it (how it writes comes in the next section). Which one will do better with customers it has never seen?</Prose>
<FixedFigure />
<Prose>With fixed baskets the network is right at 81% of the <em>first</em> pieces of old customers. That is far above 0.455, and the slate says nothing about a customer who has not come yet. So the names cannot come from the slate. They sit in the weights. With new customers this network guesses at every sight, first or fifth: it has never learned to look at the slate.</Prose>
<Prose>Dealing anew closes that way out. A name learned in the weights today is wrong tomorrow, so what pays is the habit: hold, bind, find. Now even old customers stay below the ceiling at first sight, 0.33. And the habit carries over to new customers. Not in full: at second sight it is right for 67% of them and for 85% of the old ones, whose signs it met in practice.</Prose>
<Prose>(The network with dealt baskets practised longer, 76,800 days against 25,600. That is not what made the difference: after the first 25,600 it was already at 0.61 for new customers at second sight.)</Prose>
<Prose>This is why the names are shuffled in every episode of such training. <a href={episodic}>Episodic Training</a> has more on practising the way you will be tested.</Prose>
<Prose>Now the slate itself. It has only so many lines. Which one should the network write on?</Prose>

<H2>{"5. Which line to wipe?"}</H2>
<Prose><a href={ntm}>Neural Turing Machines & Differentiable Memory</a> built a memory that a network can read and write softly, so that training can follow. There it was called a rack with holes; it is the same thing as our slate with lines. That machine finds a place by likeness or by moving to the neighbour. Moving helps when the order of places means something, as in copying a list. In the laundry it means nothing.</Prose>
<Prose>Santoro and colleagues give their network only two places to choose from:</Prose>
<ul><li><strong>The line it read a turn ago.</strong> Why that one? A turn ago the last piece lay on the table, and the network looked for that customer’s line. The name that is called now belongs to the same piece. So if the customer was known, this is their own line.</li><li><strong>The line least used.</strong> For someone new, take a line nobody needs.</li></ul>
<Prose>A gate <M>{"g_t"}</M> between 0 and 1, set by the network, chooses. With <M>{"\\mathbf{w}^r"}</M>, <M>{"\\mathbf{w}^u"}</M> and <M>{"\\mathbf{w}^w"}</M> for the shares of reading, usage and writing on every line:</Prose>
<Equation>{"\\begin{aligned} \\mathbf{w}^w_t &= g_t\\,\\mathbf{w}^r_{t-1} + (1 - g_t)\\,\\mathbf{w}^{\\text{least}}_{t} \\\\[3pt] \\mathbf{w}^u_t &= \\gamma\\,\\mathbf{w}^u_{t-1} + \\mathbf{w}^r_t + \\mathbf{w}^w_t \\end{aligned}"}</Equation>
<Prose>The second line keeps the books: usage fades by a factor <M>{"\\gamma"}</M> each turn, and grows where the network reads or writes. (In the memory you know, usage lay between 0 and 1 and reading could lower it. Here reading raises it: a line that is still read is still needed.) <M>{"\\mathbf{w}^{\\text{least}}_t"}</M> is 1 on the line with the smallest usage so far and 0 elsewhere. That line is wiped before writing, in <em>every</em> turn, also when the gate then sends the note to the other place. This is called <strong>least recently used access</strong>.</Prose>
<Prose>Do it by hand once. Three lines, <M>{"\\gamma = 0.9"}</M>, pieces A, B, C, A, D. Every line shows its mark and its usage at the end of the turn.</Prose>
<UsageFigure />
<Prose>In turn 5 the name for the second A arrives. If it gets a new line, the least used one goes, and that is B. The slate now holds A twice, and B is forgotten.</Prose>
<Prose>The published rule can send A back to its old line. But the least used line is wiped all the same, so B is forgotten here too, and line 2 stands empty. What has been won? The empty line stays the least used one. As long as known customers come back, it is wiped again and again, and nobody else is lost. In the last row nothing is wiped, because A did not need a new line. That is not the published rule but a repair of ours. (We follow a network that reads one place at a time. The published one reads four, and wipes as many lines as it reads.)</Prose>
<H3>{"Is it a good rule?"}</H3>
<Prose>“Wipe what was not used for longest” sounds right; <a href={caching}>caches work this way</a>. Let us test it with perfect eyes: no drawings, only letters. From a customer’s second piece on, are they still on the slate? The rival is as plain as can be: wipe the lines <strong>in order</strong>, first to last, and start again.</Prose>
<WipeLab />
<Prose>If every piece gets a new line, least recently used is <em>worse</em> than going round in order. You have seen why in turn 5: whoever has just been here is on the slate already, and now both copies are protected. Somebody else has to go.</Prose>
<Prose>Now switch to “their old line”. The published rule keeps far more. With five customers on five lines, coming evenly, it holds 0.86, against 0.63 with new lines. But why not 1, when there is a line for each? Because a known customer who comes back needs no room, and still a line is wiped. So one line stands empty, or somebody has just lost it. With six lines there is one to spare, and nobody is lost.</Prose>
<Prose>Our own repair is simple: <strong>wipe only when a new customer needs a line</strong>. On five lines it loses nobody.</Prose>
<Table caption="Share still on the slate, 60 pieces, mean of 1,000 days" headings={['Customers on lines', 'New line, in order', 'New line, least recent', 'Published rule', 'Our repair, in order', 'Our repair, least recent']} rows={[['5 on 5, evenly', '0.703', '0.627', '0.857', '1.000', '1.000'], ['5 on 5, with favourites', '0.767', '0.711', '0.929', '1.000', '1.000'], ['5 on 5, in visits', '0.840', '0.777', '0.934', '1.000', '1.000'], ['10 on 6, evenly', '0.530', '0.476', '0.612', '0.667', '0.666'], ['10 on 6, with favourites', '0.684', '0.633', '0.826', '0.808', '0.846'], ['10 on 6, in visits', '0.862', '0.824', '0.887', '0.949', '0.960']]} />
<Prose>What does “least recently used” itself add? Compare the last two columns. If all come evenly, the past says nothing about who comes next, and the two rules are equal. If some come more often or in visits, it holds a little more. The line that the published rule gives away costs more than that: when customers come evenly or in visits, it stays behind our repair that simply goes round in order. Only in one row, ten customers with favourites, it is slightly ahead.</Prose>
<Prose>So the half of the rule that sounds dull, going back to the line just read, does the heavy lifting: in this table it adds between 0.06 and 0.23. (A detail: the published rule uses <M>{"\\gamma = 0.99"}</M>. Usage then also counts <em>how often</em> a line was touched, not only how recently. With ten customers on six lines that helps with favourites, 0.825 against 0.792 if only the last use counts, and hurts in visits, 0.890 against 0.942.)</Prose>
<Prose>That is what the rules can do in the best case. What does a trained network do with them?</Prose>

<H2>{"6. The trained network and its rivals"}</H2>
<Prose>Our network has an LSTM of 64 units beside a slate of 25 lines. It writes by the rule of the last section and reads by likeness. (Unlike the published one it may write something else than it searches with, and sets for itself how sharply it reads.) It practises on 76,800 days with old customers, baskets dealt anew. How fast and how long to train we chose beforehand in a fifth world, with one run for each setting: three rates for this network and for the attention below, five for the LSTM, and twice the length for both networks with a state. Then the weights are frozen, and it works 600 days with new customers. We repeat all of it in four worlds, each with other signs, other hands and another start.</Prose>
<Prose>Three rivals work on the same days with the same 40 numbers for each drawing:</Prose>
<ul><li>the <strong>evidence list</strong> of section 3, which nobody trains on days;</li><li><strong>attention over a ready list</strong>: every line already holds a drawing <em>with</em> its basket, so nothing has to be held or bound, and only the likeness is learned, as in <a href={matching}>Matching Networks</a>;</li><li>an <strong>LSTM</strong> of 96 units <em>without</em> a slate, which must keep everything in its <a href={lstms}>state</a>. It practises about twice as long, 160,000 days.</li></ul>
<SightFigure />
<Table caption="New customers, mean of four worlds" headings={['Method', 'Days of practice', 'Learned numbers', '1st', '2nd', '5th', 'All pieces']} rows={[['evidence list, by hand', 'none', 'none', '0.329', '0.860', '0.943', '0.798'], ['attention over a ready list', '25,600', '3,282', '0.039', '0.846', '0.958', '0.745'], ['our memory network', '76,800', '37,999', '0.335', '0.674', '0.821', '0.684'], ['LSTM without a slate', '160,000', '55,013', '0.275', '0.677', '0.787', '0.654'], ['the memory network before training', 'none', '37,999', '0.208', '0.200', '0.205', '0.202']]} />
<Prose>(The list uses a few settings as well: three numbers for the say of a likeness and one power, all found on old marks. The map to 40 numbers is shared by all.)</Prose>
<Prose>Start with what worked. Before training the memory network guesses. Afterwards it names two of three customers right at their second piece, with frozen weights. It even found the careful first guess by itself: 0.335, about as good as our evidence list, though nobody told it that baskets have owners.</Prose>
<Prose><strong>But the list kept by hand wins, and clearly.</strong> Over all pieces it leads by 0.11 (95% interval over the four worlds: 0.08 to 0.15), at second sight by 0.19 (0.12 to 0.25). It was ahead in every world. (Each interval is a <a href={topic('hypothesis-testing-confidence-intervals')}>t interval</a> from four differences, one for each world. Four is few, so it is wide.) Our network had to discover three things: how to hold a drawing, how to write, how to compare. We gave the list all three. We did not test which of them costs the network most, so we give no reason for the gap.</Prose>
<Prose>Attention over a ready list is about as strong as the evidence list from the second sight on. At first sight it falls through. In this form a line can speak <em>for</em> its basket but never against it, so a free basket never comes out ahead.</Prose>
<Prose>And the LSTM? With twice the practice it is level with the memory network at second sight (difference 0.00, interval −0.05 to 0.05) and slightly behind over all pieces (0.03, interval 0.002 to 0.06). That is a hint, not more. And the LSTM was still learning: in its last 32,000 days it gained about 0.02 at second sight in every world. The memory network had levelled off in two worlds and was still gaining in the other two. So a slate is not the <em>only</em> way to remember a day; a large enough state can learn it too. What we saw is that the network with a slate got there with fewer days.</Prose>
<H3>{"A look at the slate"}</H3>
<LookFigure />
<Prose>The written lines run down the diagonal: a new line for every piece. (Line 1 was written in turn 1, before any basket was called. It names nobody.) The gate for “the old line” stayed shut, below 0.01 on average, for known and unknown customers alike. So this network never uses the half of the rule that helped a small slate most in section 5. It had 25 lines for 25 pieces, so every line it wiped was still empty. We tried fewer lines only in two short trial runs, one for each way of writing. That is too little to say which rule helps a <em>trained</em> network when room is short.</Prose>
<Prose>Reading is less tidy. For a known customer about half of it (0.51) falls on their own lines. When a known customer comes, the line read most strongly is one of their own in 67% of the cases. In effect the network has learned to keep a list, and it reads that list with a softer eye than we did.</Prose>
<H3>{"The published network"}</H3>
<Prose>Santoro and colleagues tested their network on Omniglot, a collection of handwritten characters from many alphabets. Their numbers do not belong in one table with ours. They used raw pictures, sequences of 50 pictures with five classes, and 100,000 episodes of training; ours is smaller, gets a ready-made description of each drawing and is built a little differently.</Prose>
<Table caption="Published: Santoro and colleagues (2016), Table 1, in percent. Number of runs not given" headings={['Network', '1st', '2nd', '5th']} rows={[['MANN', '36.4', '82.8', '94.9'], ['LSTM', '24.4', '49.5', '63.6']]} />
<Prose>One thing you can now read off yourself. How can 36.4% be right at first sight, when guessing gives 20%? It is the careful guess of section 3, and it lies below the ceiling, as it must.</Prose>

<H2>{"7. When it goes wrong, and what to take"}</H2>
<H3>{"A small slate"}</H3>
<Prose>Section 5 said: give a known customer their old line. By hand this is easy, and it needs no gate. When “basket 3” is called and basket 3 already has a line, that <em>is</em> the customer’s own line, whatever the drawing looks like. So keep one line for each basket, and on it the mean of all drawings that belong there.</Prose>
<Prose>With at most five lines this gets 0.799 of all pieces right. The evidence list, with a line for every piece, gets 0.798. The published rule cannot do this: it goes back to the line that <em>looked</em> right a turn ago, not to the line that carries the name.</Prose>
<Prose>All the networks in our tables were trained and tested with five customers a day. What they do when more come, we did not test.</Prose>
<H3>{"Yesterday’s chalk"}</H3>
<Prose>Until now the slate was clean every morning. Suppose somebody forgets to wipe it. The network was never trained for that, and our lists were not made for it either.</Prose>
<Table caption="Share right over all pieces of the second day, mean of four worlds" headings={['Method', 'Wiped in the morning', 'Not wiped, other customers', 'Not wiped, same customers with new baskets']} rows={[['evidence list', '0.80', '0.53', '0.33'], ['one line for each basket', '0.80', '0.55', '0.33'], ['most similar line, never “new”', '0.74', '0.71', '0.42'], ['evidence, new lines count more', '0.77', '0.75', '0.75'], ['memory network', '0.69', '0.60', '0.45'], ['LSTM', '0.66', '0.42', '0.36']]} />
<Prose>The two lists that let “new” compete suffer badly. With other customers, every basket still carries the lines of yesterday’s owner, and they speak against the new one. No basket looks free any more. The plain list of section 2 never asks whether a basket is free. It loses little, and without any repair it stays ahead of the memory network, 0.71 against 0.60.</Prose>
<Prose>With the <em>same</em> customers these three lists and both networks suffer: an old line is very similar and names the wrong basket. No likeness can find that out. Only time can.</Prose>
<Prose>So let time speak. In the row “new lines count more” the say of a line shrinks with every piece that comes after it, to 0.6 or 0.7 of what it was (chosen on old marks). On a clean slate this costs 0.04. On a dirty one it repairs nearly everything. Could a network learn to do the same? It would have to practise on days that run into each other. Santoro and colleagues tried training without wiping: with five classes learning became much slower, while with ten classes in longer sequences it was comparable to wiping.</Prose>
<H3>{"Which one would you take?"}</H3>
<ul><li><strong>You have a good measure of likeness and room for a list:</strong> keep the list, and let every possible answer compete, “new” included.</li><li><strong>Room is short, and names repeat:</strong> one line for each name.</li><li><strong>The world changes under the same names:</strong> let old lines fade, or wipe.</li><li><strong>Nobody can say what is worth storing, or what “similar” means, but you have very many practice days:</strong> then a learned slate is worth trying, with the list beside it as the one to beat. Our laundry does not show such a case.</li></ul>
<Prose>Back to the table, then. A piece lies there with a mark that no one in training ever drew. How can a network learn its name from seeing it once, with frozen weights? It writes it down. It holds the drawing until the name is called, puts the two on a line, and later reads the line that looks most alike. The weights hold only the habit, and they learn it only from days on which the names are dealt anew. But if you can say the habit in words, as here, do it by hand: our list was right for 80 of 100 pieces, the trained network for 68, and the list was ahead in all four worlds.</Prose>
<Prose>Notes can also be kept without a slate, inside weights that are rewritten for every task: that is <a href={fast}>Fast-Weight Programmers</a>. What a recurrent network can carry in its state alone, up to a whole learning rule, is the subject of <a href={topic('recurrent-meta-learners-rl-snail')}>Recurrent Meta-Learners (RL², SNAIL)</a>. And <a href={topic('in-context-learning-as-meta-learning')}>In-Context Learning as Meta-Learning</a> asks which training data make a transformer read its past in this way.</Prose>
<H3>{"Programs"}</H3>
<Prose>The stream, all lists and the usage table are in the first file, which needs only NumPy; below it stands what it prints for one world. The second file holds the networks. Everything else, with tests and all saved runs, is linked under the references.</Prose>
<Program file="laundry.py" />
<Output file="laundry.stdout.txt">{`best mean at first sight: 0.4546   chance: 0.20

three lines, every piece on a new line
  turn 1  table A  written: nothing                     usage [0.0, 0.0, 0.0]  slate ---
  turn 2  table B  written: A over -, line 1            usage [1.0, 0.0, 0.0]  slate A--
  turn 3  table C  written: B over -, line 2            usage [0.9, 1.0, 0.0]  slate AB-
  turn 4  table A  written: C over -, line 3            usage [1.81, 0.9, 1.0]  slate ABC
  turn 5  table D  written: A over B, line 2            usage [1.63, 1.81, 0.9]  slate AAC

three lines, a known customer goes back on the old line, the least used line is wiped all the same (published)
  turn 1  table A  written: nothing                     usage [0.0, 0.0, 0.0]  slate ---
  turn 2  table B  written: A over -, line 1            usage [1.0, 0.0, 0.0]  slate A--
  turn 3  table C  written: B over -, line 2            usage [0.9, 1.0, 0.0]  slate AB-
  turn 4  table A  written: C over -, line 3            usage [1.81, 0.9, 1.0]  slate ABC
  turn 5  table D  written: A over A, line 1; B wiped   usage [2.63, 0.81, 0.9]  slate A-C

three lines, a known customer goes back on the old line, nothing is wiped (our repair)
  turn 1  table A  written: nothing                     usage [0.0, 0.0, 0.0]  slate ---
  turn 2  table B  written: A over -, line 1            usage [1.0, 0.0, 0.0]  slate A--
  turn 3  table C  written: B over -, line 2            usage [0.9, 1.0, 0.0]  slate AB-
  turn 4  table A  written: C over -, line 3            usage [1.81, 0.9, 1.0]  slate ABC
  turn 5  table D  written: A over A, line 1            usage [2.63, 0.81, 0.9]  slate ABC

world 2000: cut 0.3, power 0.75, cut for means 0.3, keep 0.7
  600 days of 25 pieces                                1st   2nd   3rd   4th   5th   all
    one line, never says new                           0.033 0.857 0.915 0.945 0.955 0.747
    one line, new below 0.3                            0.336 0.796 0.905 0.942 0.953 0.793
    evidence added up                                  0.343 0.882 0.919 0.945 0.946 0.812
    evidence, new lines count more                     0.341 0.869 0.889 0.897 0.905 0.785
    one line for each basket                           0.369 0.837 0.920 0.955 0.963 0.813
  second day, other customers, not wiped               1st   2nd   3rd   4th   5th   all
    one line, never says new                           0.167 0.755 0.859 0.900 0.917 0.727
    one line, new below 0.3                            0.168 0.755 0.859 0.900 0.917 0.727
    evidence added up                                  0.226 0.391 0.543 0.658 0.731 0.532
    evidence, new lines count more                     0.286 0.843 0.906 0.908 0.908 0.772
    one line for each basket                           0.199 0.391 0.575 0.702 0.799 0.556
  second day, same customers, new baskets, not wiped   1st   2nd   3rd   4th   5th   all
    one line, never says new                           0.202 0.333 0.430 0.510 0.559 0.423
    one line, new below 0.3                            0.202 0.332 0.430 0.510 0.559 0.423
    evidence added up                                  0.214 0.247 0.297 0.358 0.436 0.333
    evidence, new lines count more                     0.324 0.777 0.883 0.910 0.918 0.765
    one line for each basket                           0.207 0.230 0.277 0.349 0.440 0.328`}</Output>
<Program file="networks.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Paper is enough, unless a task says “coding”. “Dealt” always means: by lot, a different basket for each customer.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A smaller laundry — warm-up"}</H3>
<Prose>Four customers, four baskets, and a day long enough that everybody comes. What is the best possible average at first sight?</Prose>
<details><summary>Hint</summary><Prose>How many baskets are free for the first newcomer, the second, the third, the fourth?</Prose></details>
<details><summary>Solution</summary><Prose>The chances are 1/4, 1/3, 1/2 and 1. Their average is 25/48 = 0.52. The last newcomer is certain, because only one basket is left.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. More baskets than customers — core"}</H3>
<Prose>Now five customers share eight baskets, so three stay empty all day. What is the ceiling at first sight? Knowing which baskets are taken helped a lot in the lesson. Why does it help so little here?</Prose>
<details><summary>Hint</summary><Prose>Even the last newcomer has several free baskets to choose from.</Prose></details>
<details><summary>Solution</summary><Prose>(1/8 + 1/7 + 1/6 + 1/5 + 1/4)/5 = 0.18, against 0.125 for a blind guess. With as many baskets as customers, the later newcomers are nearly or fully certain, and they lift the average. Here the best chance of all is 1/4.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Who is still there? — core"}</H3>
<Prose>Three lines, with our repair: a known customer goes back to their old line, and a line is wiped only when a new customer needs one. The pieces are A, B, C, A, D, B, A. Wipe once in order (the line written longest ago) and once by least recent use. At the sixth and seventh piece, is the customer still on the slate?</Prose>
<details><summary>Hint</summary><Prose>Which line does D take under each rule? Seeing a customer again counts as use, not as a new writing.</Prose></details>
<details><summary>Solution</summary><Prose>In order: D wipes A, who was written first. So B is still there, and A is gone. By least recent use: A was used at the fourth piece, so D wipes B. Now B is gone, and coming back B takes the line of C; A is still there. One loss each. On a single short day either rule can be the lucky one, which is why the lab averages over many.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Good or bad? — diagnosis"}</H3>
<Prose>A friend trains a network for the laundry of task 1. On new customers it is right at 40% of the first pieces. “That is only a little above guessing,” they say, “it has failed.” Do you agree? What would it need to do better?</Prose>
<details><summary>Hint</summary><Prose>Put 40% on a scale that runs from blind guessing to the best that anyone can do.</Prose></details>
<details><summary>Solution</summary><Prose>No. Guessing gives 25% and the ceiling is 52%, so 40% is a bit more than half of the way that exists. It must already avoid taken baskets quite often. To reach 52% it would have to recognise every stranger as a stranger, every time, and never choose a basket with an owner. And if it scored 70%, you should worry: check whether the test customers, or their baskets, also occurred in training.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two pieces late — transfer"}</H3>
<Prose>In another laundry the colleague is slower: the basket is called when the piece after the next is on the table. What must the network hold now? And which reading should the gate go back to, so that a known customer’s own line is written again?</Prose>
<details><summary>Hint</summary><Prose>Write down turns 1 to 4, with the piece on the table and the piece the call belongs to.</Prose></details>
<details><summary>Solution</summary><Prose>In turn <M>{"t"}</M> the call belongs to piece <M>{"t-2"}</M>. So two drawings wait at any time, and they must not be mixed up. The right line was read when that piece lay on the table: the gate needs <M>{"\\mathbf{w}^r_{t-2}"}</M>. With <M>{"\\mathbf{w}^r_{t-1}"}</M> it would write the name of one customer on the line of another.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Right every time — diagnosis"}</H3>
<Prose>A program deals the baskets anew each day. In training the loss falls to zero within minutes, and the network is right at every sight, also the first. Used at a real table, it is no better than guessing. One line of the program is wrong. Which?</Prose>
<details><summary>Hint</summary><Prose>Baskets are dealt by lot, so what could possibly tell the network the basket of a first piece?</Prose></details>
<details><summary>Solution</summary><Prose>The names are not shifted. The network gets <M>{"y_t"}</M> together with <M>{"\\mathbf{x}_t"}</M> and just repeats it. It never needed a slate. At the real table the call belongs to the piece before, so it repeats the wrong customer’s basket. A score of 1 at first sight is far above the ceiling, and that alone proves that the answer leaks in.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A slow colleague — coding"}</H3>
<Prose>Change the evidence list so that a basket is called 1, 2, 5 or 10 pieces late. Use world 2090, the choosing signs and 600 days, and print the share right by sight. Before you run it: which sights suffer most?</Prose>
<details><summary>Hint</summary><Prose>In turn t (counted from 0) only the first t + 1 − late baskets have been called. Everything else stays as in <code>evidence_list</code>.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="late_call.py">{`import numpy as np
from laundry import PIECES, SIGNS, by_sight, choose_dials, days, likeness, world_table

def late_list(table, day, dial, late):
    (a, b, c), power = dial
    like, basket = likeness(table, day[0]), day[1]
    say, right, lot = a + b * like + c * like ** 2, np.zeros(basket.shape, bool), np.random.default_rng(0)
    for t in range(PIECES):
        heard = max(0, t + 1 - late)                      # so many baskets have been called by now
        total = np.zeros((len(basket), 5))
        for k in range(5):
            lines = basket[:, :heard] == k
            total[:, k] = np.where(lines, say[:, t, :heard], 0).sum(1) / np.maximum(lines.sum(1), 1) ** power
        right[:, t] = (total + 1e-9 * lot.random(total.shape)).argmax(1) == basket[:, t]
    return right

table = world_table(2090)
dial, day = choose_dials(table)["dial"], days(np.random.default_rng(77), SIGNS["val"], 600)
for late in (1, 2, 5, 10):
    right = late_list(table, day, dial, late)
    print(late, "late:", *(f"{x:.2f}" for x in by_sight(right, day[2], 5)), " all pieces", f"{right.mean():.2f}")`}</CodeBlock>
<Table caption="Share right when the call comes late" headings={['Pieces late', '1st', '2nd', '3rd', '4th', '5th', 'All pieces']} rows={[['1', '0.33', '0.83', '0.87', '0.91', '0.92', '0.78'], ['2', '0.31', '0.73', '0.87', '0.91', '0.91', '0.75'], ['5', '0.25', '0.50', '0.74', '0.87', '0.90', '0.66'], ['10', '0.22', '0.30', '0.49', '0.66', '0.78', '0.52']]} />
<Prose>The second sight suffers most. On average four other pieces lie between two pieces of one customer, so with a call five pieces late the first example is often still without a name. By the fifth sight several older examples have been named. The list itself holds everything; only the names are missing.</Prose></details></div>
</section>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Santoro, Bartunov, Botvinick, Wierstra and Lillicrap (2016), <a href="https://arxiv.org/abs/1605.06065">One-shot Learning with Memory-Augmented Neural Networks</a>. Sections 2 and 3 are the task and the machine of this lesson; section 4 also has a task with curves instead of characters.</li>
<li>Kaiser, Nachum, Roy and Bengio (2017), <a href="https://arxiv.org/abs/1703.03129">Learning to Remember Rare Events</a>. A slate with fixed rules: a right line is averaged with the new example, otherwise the line that has gone longest without being right or rewritten makes room. The slate is never wiped.</li>
<li>Ren, Iuzzolino, Mozer and Zemel (2021), <a href="https://arxiv.org/abs/2007.04546">Wandering Within a World: Online Contextualized Few-Shot Learning</a>. A stream in which “new” is one of the answers, with lists, class means and memory networks side by side.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026 in the papers’ own text. All numbers of the laundry come from our own programs; the table with Omniglot is quoted.</Prose>
<ul><li>Santoro and colleagues (2016), <a href="https://arxiv.org/abs/1605.06065">arXiv 1605.06065</a>: the late label and the shuffling (section 2), reading and writing (section 3), Table 1, memory that is not wiped (section 4.2.1). For the set-up they point to Hochreiter, Younger and Conwell (2001), which we did not read.</li>
<li>Kaiser and colleagues (2017), <a href="https://arxiv.org/abs/1703.03129">arXiv 1703.03129</a>: the writing rule.</li>
<li>Ren and colleagues (2021), <a href="https://arxiv.org/abs/2007.04546">arXiv 2007.04546</a>: the online task and its baselines.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_laundry.py'}>their tests</a>, <a href={files + 'results.json'}>all results with every world</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now explain why the name comes one step late and what a network must do because of it; work out the best possible score at first sight and use it to catch names hidden in the weights; say why the names are dealt anew; keep a list that can say “new”; trace least recently used writing by hand and say what it gives away; and put a simple list beside a learned memory before you believe in the memory. Here the simple list won.</Prose>
<Prose>Lessons that continue from here: <a href={topic('recurrent-meta-learners-rl-snail')}>Recurrent Meta-Learners (RL², SNAIL)</a> for a state that holds a way of learning, <a href={fast}>Fast-Weight Programmers</a> for notes kept in weights, and <a href={topic('meta-learning-for-continual-learning')}>Meta-Learning for Continual Learning</a> for streams that never stop.</Prose>
</section>
</div> };
