import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { DeskFigure, FitFigure, MovedFigure, OrderFigure, OverlapFigure, RoundFigure, TrainFigure, WriteFigure } from '../../components/lesson-labs/fast-weights-reading-flow/FwpFigures.jsx';
import { DeskLab, FillLab, RuleLab } from '../../components/lesson-labs/fast-weights-reading-flow/FwpLabs.jsx';
import { Table } from '../../components/lesson-labs/fast-weights-reading-flow/FwpShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/fast-weights/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const formulation = topic('meta-learning-problem-formulation'), ntm = topic('neural-turing-machines-differentiable-memory'), linear = topic('sparse-linear-attention-variants'), rwkv = topic('rwkv-linear-attention-models'), titans = topic('titans-multi-memory-architecture');

export default { title: 'Fast-Weight Programmers', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="fwp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A matrix times a vector, and what a slope is; queries, keys and values, as in Self-Attention & Multi-Head Attention; linear attention as a running sum, as in Sparse & Linear Attention Variants; tasks, support and query examples, as in Meta-Learning Problem Formulation.">Use the weights of a network as its memory. Write two pairs by hand, count how many fit, correct an old one, and see when writing is the same as learning.</LessonIntro>

<Prose opening="route">For a first pass, read everything except the parts marked “Deeper”: one in section 4, one in section 6 and one in section 8.</Prose>

<Prose>A small music club has another band every night. In the afternoon there is a soundcheck. Each singer sings a note and says how loud they want to be in each loudspeaker, and the engineer turns the knobs on the mixing desk. In the evening nobody asks again. The knobs know. The next day another band comes, and all knobs go back to zero. The engineer needed years to learn how to turn knobs. The knobs learn a band in ten minutes. What if both were networks?</Prose>

<H2>{"1. Knobs that hold an evening"}</H2>
<DeskFigure />
<Prose>Look at what the desk does. For each loudspeaker it takes every microphone, multiplies it by a knob and adds up. That is a matrix times a vector: a network with one layer. <strong>The knobs are its weights.</strong></Prose>
<Prose>So there are two kinds of weights here, and they change at different speeds. <strong>Fast weights</strong> are set within one evening and wiped after it. <strong>Slow weights</strong> hold the skill of setting them. A network whose job is to write the weights of another one is called a <strong>fast-weight programmer</strong>. We will say <em>writer</em>.</Prose>
<Prose><a href={formulation}>Meta-Learning Problem Formulation</a> has words for this. An evening is a task. The soundcheck is its support set, and the show brings the queries.</Prose>
<Table caption="What is learned when" headings={['Part', 'When it changes', 'In the words of meta-learning', 'At the end of the evening']} rows={[
  ['the writer’s skill (slow weights)', 'over many past evenings', 'shared parameters, outer loop', 'stays'],
  ['the knobs (fast weights)', 'within one evening, from the soundcheck', <>adapted parameters <M>{"\\phi_i"}</M>, inner loop</>, 'wiped']]} />
<Prose>In sections 1 to 6 we write by a rule that we make up ourselves. Only in section 7 is the writer trained. That way you can check every number on the way.</Prose>
<H3>{"One write, one read"}</H3>
<Prose>Two microphones, three loudspeakers. Ines stands at microphone 1; Raj stands at microphone 2. As the desk hears them, their voices are <M>{"\\mathbf{k} = (1, 0)"}</M> and <M>{"(0, 1)"}</M>. For the left, middle and right loudspeaker Ines wishes <M>{"\\mathbf{v} = (2, 0, 1)"}</M> and Raj <M>{"(0, 3, 1)"}</M>.</Prose>
<Prose>The rule could not be simpler. Each knob gets the wish of its loudspeaker times the strength in its microphone. A second singer is added on top:</Prose>
<WriteFigure />
<Equation>{"\\mathbf{W} \\leftarrow \\mathbf{W} + \\mathbf{v}\\,\\mathbf{k}^{\\top}"}</Equation>
<Prose>The product <M>{"\\mathbf{v}\\,\\mathbf{k}^{\\top}"}</M> of a column and a row is called an <strong>outer product</strong>. It fills the whole matrix at once. To read, just use the network: <M>{"\\mathbf{W}\\mathbf{q}"}</M> for a voice <M>{"\\mathbf{q}"}</M>. For Ines, (1, 0) picks out the first column: 2, 0, 1. For Raj the second: 0, 3, 1. When both sing, the voice is (1, 1) and out comes (2, 3, 2), the two wishes added.</Prose>
<Prose>Nothing was looked up. Compare <a href={ntm}>Neural Turing Machines & Differentiable Memory</a>, where a network has a rack <em>beside</em> it and must find the right hole. Here there is no rack. The notes are in the weights.</Prose>
<Prose>But be fair to a simpler method. A <strong>notebook</strong> with one line for each singer, voice and wish, can do this too. We will keep it beside us all the way. And now Raj takes a step to the side.</Prose>

<H2>{"2. Crosstalk"}</H2>
<OverlapFigure />
<Prose>Raj stands between the microphones now. His voice is (0.6, 0.8); it is still 1 long, but part of it goes into Ines’s microphone. We write as before:</Prose>
<Equation>{"\\mathbf{W} = \\begin{pmatrix} 2 & 0 \\\\ 1.8 & 2.4 \\\\ 1.6 & 0.8 \\end{pmatrix}"}</Equation>
<Prose>Ines sings. She wanted (2, 0, 1) and gets (2, 1.8, 1.6). The middle loudspeaker should be silent and plays 1.8. Where does it come from? It is 0.6 times Raj’s 3. She gets her own wish plus 0.6 of <em>his whole wish</em>. The same happens to him: (1.2, 3, 1.6) instead of (0, 3, 1).</Prose>
<Prose>Sound engineers call this <strong>crosstalk</strong>. For voices of length 1 it follows one line, whatever the number of singers:</Prose>
<Equation>{"\\mathbf{W}\\mathbf{k}_i = \\mathbf{v}_i + \\sum_{j \\ne i} (\\mathbf{k}_j \\cdot \\mathbf{k}_i)\\, \\mathbf{v}_j"}</Equation>
<Prose>Your own wish, plus everyone else’s, each by how much the two voices share. Only voices at right angles leave each other alone. In the lab, turn Raj’s voice. What happens at 90 degrees, and what beyond?</Prose>
<DeskLab />
<Prose>With two singers you can hear the mixture and live with it. How many singers until it drowns the wish?</Prose>

<H2>{"3. How many singers fit?"}</H2>
<Prose>It depends on what you mean by “fit”. There are two useful questions.</Prose>
<Prose><strong>Is there any setting of the knobs that serves everyone?</strong> With <M>{"d"}</M> microphones, yes for up to <M>{"d"}</M> singers, for <em>any</em> wishes, as long as no voice is a mixture of the others. For Ines and Raj the perfect desk is <M>{"\\begin{pmatrix} 2 & -1.5 \\\\ 0 & 3.75 \\\\ 1 & 0.5 \\end{pmatrix}"}</M>. (A knob below zero turns the sound over.) From <M>{"d + 1"}</M> singers on there are always wishes that no desk can fulfil.</Prose>
<Prose><strong>Does our simple rule find it?</strong> Only when all voices are at right angles. Otherwise crosstalk piles up, and we can say how fast. Suppose that voices have length 1 and random directions, and wishes are drawn on their own with mean 0 and variance 1. Then each other singer adds <M>{"1/d"}</M> to the expected squared error:</Prose>
<Equation>{"\\begin{aligned}\\text{error of adding} &= \\frac{n - 1}{d} \\\\[4pt] \\text{with the best volume} &= \\frac{n-1}{n-1+d}\\end{aligned}"}</Equation>
<Prose><M>{"n"}</M> is the number of singers. The <strong>volume</strong> is one dial for the whole desk: when a mixture gets loud, turning everything down helps a little. Silence has error 1, since the wishes have variance 1. So an error near 1 means that nothing useful is left.</Prose>
<FitFigure />
<Prose>Perhaps the wishes are only yes or no, +1 or −1, and we listen to the sign. Then the desk may be wrong by a lot before anyone notices. With 64 microphones, 9 singers give 0.2% wrong answers, 17 give 2.3%, 32 give 7.5% and 65 give 16%. (Exact, for voices made of 64 fair signs.)</Prose>
<Prose>The notebook makes no mistakes at all. Does it cost more? Not at first. It keeps <M>{"d + p"}</M> numbers for each singer, the voice and the wish for <M>{"p"}</M> loudspeakers. The desk keeps <M>{"d \\cdot p"}</M>, always. With 64 and 64 that is 128 for each singer against 4,096. <strong>Below 32 singers the notebook is smaller and exact.</strong> That is counted in numbers. Counted in bits the notebook does even better when voices and wishes are only signs: a singer costs 128 bits, while a knob must tell <M>{"n + 1"}</M> values apart, and the two meet near 255 singers.</Prose>
<Prose>So as a store for separate facts, the desk is the worse choice. Why would anyone write into weights? First, let us notice that we have met this machine before.</Prose>
<FlowCheck prompt="Sixteen microphones, 16 singers whose voices are not mixtures of each other. Can a desk serve all of them exactly? Will adding do it?"><Prose>Yes: 16 microphones are enough for 16 such voices and any wishes. But adding will not find that desk. Its expected error is 15/16 at volume 1, almost as bad as silence, and 15/31 with the best volume.</Prose></FlowCheck>

<H2>{"4. The same sum, called attention"}</H2>
<Prose>The desk after <M>{"n"}</M> singers is a sum of outer products. Move the brackets:</Prose>
<Equation>{"\\mathbf{W}\\mathbf{q} = \\Big(\\sum_{i} \\mathbf{v}_i \\mathbf{k}_i^{\\top}\\Big)\\mathbf{q} = \\sum_{i} \\mathbf{v}_i\\, (\\mathbf{k}_i \\cdot \\mathbf{q})"}</Equation>
<OrderFigure />
<Prose>On the right of the equation stands a list: compare the query with each key, and weigh the values by the result. This is attention with the softmax left out. On its left stands a network that is being written. <a href={linear}>Sparse & Linear Attention Variants</a> teaches this regrouping and what it saves. Read its running sum with today’s eyes: <strong>it is a weight matrix, written afresh for every sequence.</strong> (There the matrix is turned on its side: its rows are keys, ours are loudspeakers.)</Prose>
<Prose>The equality is exact, but it has conditions:</Prose>
<Table caption="When the desk and the list give the same number" headings={['Condition', 'If it does not hold']} rows={[
  ['Keys and queries are compared by a plain product, after any fixed map', 'With a softmax, a stored line also changes the weight of the others'],
  ['Both use the same pairs', 'A desk that is read before the present pair is written lacks one line'],
  [<>The desk starts at zero</>, <>Otherwise the list needs an extra term, <M>{"\\mathbf{W}_0 \\mathbf{q}"}</M></>],
  ['The desk forgets nothing', <>If it is multiplied by <M>{"\\lambda"}</M> before every write, a line that is <M>{"m"}</M> writes old must count <M>{"\\lambda^m"}</M></>],
  ['Exact arithmetic', 'In a computer the last digits depend on the order of adding (here about one part in a hundred million million)']]} />
<p className="fwp-deeper"><strong>Deeper: could a cleverer map bring the softmax back?</strong> Not for all sets of keys. Suppose a map into <M>{"m"}</M> numbers gave <M>{"e^{\\mathbf{k} \\cdot \\mathbf{q}}"}</M> as a plain product. Take <M>{"n > m"}</M> different keys and make the table of <M>{"e^{\\mathbf{k}_i \\cdot \\mathbf{k}_j}"}</M>. As a product of tables with <M>{"m"}</M> columns it has rank at most <M>{"m"}</M>. But this table always has full rank <M>{"n"}</M>: it is a Gaussian kernel with its rows and columns rescaled. So no fixed number of features is enough for every set of keys. That says nothing yet about which of the two is better at a job.</p>
<Prose>Our sum can only grow, however. And in the middle of the soundcheck Ines changes her mind.</Prose>

<H2>{"5. Correct, don’t pile up"}</H2>
<Prose>Ines now wants (0, 1, 1). If we simply add the new wish to the desk of section 2, she gets the old and the new one together, plus Raj’s share: (2, 2.8, 2.6). A list has the same trouble if both lines count.</Prose>
<Prose>A good engineer listens first. What does the desk give Ines now? Write only the difference:</Prose>
<Equation>{"\\mathbf{W} \\leftarrow \\mathbf{W} + \\beta\\, (\\mathbf{v} - \\mathbf{W}\\mathbf{k})\\, \\mathbf{k}^{\\top}"}</Equation>
<Prose>With write strength <M>{"\\beta = 1"}</M> and a voice of length 1, Ines gets exactly (0, 1, 1). (For other lengths divide by <M>{"|\\mathbf{k}|^2"}</M>.) This is the <strong>delta rule</strong>. A single such write is taught in <a href={rwkv}>RWKV & Linear Attention Models</a>, <a href={titans}>Titans: a memory that learns while a sequence arrives</a> and <a href={linear}>Sparse & Linear Attention Variants</a>. We ask what those lessons leave open: what does it do to <em>all the others</em>?</Prose>
<Prose>Start again with an empty desk. Write Ines, then correct for Raj. The desk would give him (1.2, 0, 0.6), so the difference is (−1.2, 3, 0.4). Afterwards he is exact. Ines gets (1.28, 1.8, 1.24). Her squared error is 3.8. With adding it was 3.6, and his was 1.8. (These are sums over three loudspeakers. All other errors in this lesson are for one loudspeaker, where silence scores 1.) <strong>Correcting removes the error of the last singer. The earlier ones pay.</strong></Prose>
<Prose>With many singers this becomes a pattern. The lab shows the expected error of each one, in the order in which they came. Let it run to 32 singers. Then try adding, and then the volume.</Prose>
<FillLab />
<Prose>At full strength the last singer is perfect, the fourth last has an error of 0.33, and the first has 1.62: worse than silence. The mean is 1.06. Adding looks far worse, 1.94 for everyone. But that comparison is not fair, because adding is only too loud. Give it the best volume and it has 0.66, less than correcting even with <em>its</em> best volume, 0.80.</Prose>
<Prose>Correcting has a second dial, though: the write strength. With both dials at their best:</Prose>
<Table caption="Mean squared error over all stored singers, 16 microphones (exact; silence 1)" headings={['Singers', 'Adding, best volume', 'Correcting, full strength, best volume', 'Correcting, best strength and volume', 'That strength', 'Best knobs there are']} rows={[
  ['4', '0.158', '0.113', '0.107', '0.76', '0'], ['8', '0.304', '0.269', '0.240', '0.61', '0'], ['12', '0.407', '0.410', '0.348', '0.50', '0'], ['16', '0.484', '0.528', '0.433', '0.41', '0'], ['32', '0.660', '0.795', '0.635', '0.23', '0.5'], ['64', '0.797', '0.939', '0.790', '0.11', '0.75']]} />
<Prose>At full strength, correcting pays for the newest singers with the oldest. With both dials set best it is a little better than adding, and the gain goes away as the desk fills. It is no surprise that it is never worse: with a very small strength, correcting <em>is</em> adding.</Prose>
<Prose>One thing only correcting can do. Run the soundcheck again, with the same singers. For Ines and Raj her squared error, summed as above, falls from 3.82 to 0.49 to 0.06, by the same factor each time. As long as no voice is a mixture of the others, the laps lead to a desk that serves everyone.</Prose>
<Prose>(All this holds for voices of length 1 in random directions and wishes with nothing in common.) But wishes often do have something in common. Then the picture changes completely.</Prose>

<H2>{"6. When one rule lies behind the wishes"}</H2>
<Prose>Tonight the band has a sound engineer of its own, and all wishes follow one hidden rule: high notes to the left, low ones to the middle, and so on. As a formula, a singer with the sound <M>{"\\mathbf{s}"}</M> wishes <M>{"\\mathbf{v} = \\mathbf{R}\\mathbf{s}"}</M>, where <M>{"\\mathbf{R}"}</M> is another matrix every evening. Nobody tells us <M>{"\\mathbf{R}"}</M>. And one singer missed the soundcheck. What should they get?</Prose>
<Prose>The desk answers at once, because it is a matrix and takes any voice. If the knobs have come close to <M>{"\\mathbf{R}"}</M>, the answer is good. So now we do not ask whether pairs come back. We ask <strong>how much of the wish of a singer never heard is still missing</strong>. Silence misses 1.</Prose>
<Prose>For random voices and rules, all three ways to set the knobs have a short law. After <M>{"K"}</M> pairs with <M>{"d"}</M> microphones:</Prose>
<Table caption="Missing for a new singer after K pairs: laws, and numbers for 8 microphones" headings={['Way', 'Law', '4 pairs', '8 pairs', '16 pairs', '32 pairs']} rows={[
  ['adding, best volume', <M>{"1 - \\frac{K}{K + d - 1}"}</M>, '0.636', '0.467', '0.304', '0.179'],
  ['correcting, strength 1', <M>{"(1 - 1/d)^K"}</M>, '0.586', '0.344', '0.118', '0.014'],
  ['notebook, best fit to all pairs (least squares)', <M>{"\\max(0, 1 - K/d)"}</M>, '0.5', '0', '0', '0'],
  ['notebook, by likeness', 'drawn, no short law', '0.617', '0.444', '0.278', '0.162'],
  ['notebook, only the best line', 'drawn, no short law', '0.732', '0.640', '0.538', '0.451']]} />
<Prose>Why these laws? Correcting is the easiest. Look at the difference between <M>{"\\mathbf{W}"}</M> and <M>{"\\mathbf{R}"}</M>. One correction removes it completely in the direction of one voice and leaves the other directions alone. A random direction carries <M>{"1/d"}</M> of the whole. So each pair leaves <M>{"1 - 1/d"}</M> of what was missing. Adding never looks at what is already there, so directions heard twice are written twice. Its errors shrink only like one over <M>{"K"}</M>.</Prose>
<Prose>The notebook can answer too, and it deserves its best form. Compare the new voice with every line. Take the similar ones and also the <em>opposite</em> ones, with a minus sign. Scale by loudness, and tune how sharply to choose. That gives 0.278 after 16 pairs, slightly better than adding at every length in the table. But it answers <em>by likeness</em>. <strong>Correcting works out the rule, step by step, and leaves both behind.</strong></Prose>
<Prose>And yet the winner is a notebook. Keep all pairs, solve for the matrix that fits them best, and from 8 pairs on nothing is missing. So writing into weights is not the most exact way. It is the way that keeps a fixed size, needs a few multiplications for each pair, and is ready at any moment.</Prose>
<Prose><strong>This is learning, literally.</strong> Take half the squared error of one pair, <M>{"\\tfrac12 |\\mathbf{v} - \\mathbf{W}\\mathbf{k}|^2"}</M>. Its slope is <M>{"-(\\mathbf{v} - \\mathbf{W}\\mathbf{k})\\,\\mathbf{k}^{\\top}"}</M>. Correcting is therefore one step of gradient descent on each pair as it comes, with a step size of <M>{"\\beta"}</M>. At <M>{"\\mathbf{W} = 0"}</M> the slope is just <M>{"-\\mathbf{v}\\mathbf{k}^{\\top}"}</M>. So adding is <em>one</em> step from zero on the whole soundcheck. That holds as it stands for voices of length 1. For other lengths, dividing by <M>{"|\\mathbf{k}|^2"}</M> gives each pair a step size of its own. A machine that reads a sequence and writes in this way is training a small network while it reads.</Prose>
<Prose>In the lab, press “new rule”. After 16 pairs the band swaps its engineer. The best fit to <em>all</em> pairs now mixes two rules and misses 1.13 eight pairs later. Correcting replaces the old rule by the new one and misses 0.65. That is no proof against the notebook. If someone tells it when the change came, it wins at once, and if old lines may fade, it wins again after about eight new pairs. Then add noise and look for a better strength.</Prose>
<RuleLab />
<Prose>With noise of 1, full strength is a bad idea: the desk believes every slip of the tongue and never does better than silence: 1.04 after one pair, 1.22 after eight. A strength of 0.2 or 0.3 is better from the first pair on, and at 0.3 it misses 0.69 after eight. Without noise it is the other way round: there a small strength is only slower. The write strength is a step size, and it means the same as anywhere: how much to trust one new example.</Prose>
<p className="fwp-deeper"><strong>Deeper: what the laws assume.</strong> The rule is drawn apart from the voices, with mean 0 and entries of variance <M>{"1/d"}</M>. There is no noise, and the new voice is drawn like the others. Correcting needs voices in uniformly random directions; the best fit needs only independent ones. Adding uses pairs divided by <M>{"|\\mathbf{k}|^2"}</M>, just like correcting, and a volume of <M>{"d/(K+d-1)"}</M> that knows <M>{"K"}</M>. Without that division, for normal voices, it is a little worse: <M>{"1 - K/(K+d+1)"}</M>, or 0.36 after 16 pairs. All values are averages over rules, soundchecks and new voices. If the rule’s entries are normal, no method that sees the same pairs can beat the best fit on average.</p>
<Prose>Here are the two writes for many evenings at once, and what our program measured on 4,000 drawn evenings, with the laws beside it.</Prose>
<CodeBlock language="python" filename="the two writes, from club.py">{`def add(voices, wishes):
    """Every pair is added: W = sum of wish x voice / |voice|^2."""
    keys = voices / (voices ** 2).sum(-1, keepdims=True)
    return np.einsum("enp,end->epd", wishes, keys)

def correct(voices, wishes, strength=1.0, desk=None):
    """Ask the desk first, then write only the difference."""
    evenings, n, d = voices.shape
    desk = np.zeros((evenings, wishes.shape[-1], d)) if desk is None else desk.copy()
    for t in range(n):
        x = voices[:, t]
        error = wishes[:, t] - np.einsum("epd,ed->ep", desk, x)
        desk += strength * error[:, :, None] * (x / (x ** 2).sum(-1, keepdims=True))[:, None, :]
    return desk`}</CodeBlock>
<Output file="first table of rule_evening.py">{`Share of the wish still missing for a singer never heard (silence: 1)
pairs   adding (law)     correcting (law)  least squares (law)  soft notebook  nearest line
    4   0.632 (0.636)   0.581 (0.586)   0.494 (0.500)           0.617         0.732
    8   0.468 (0.467)   0.345 (0.344)   0.000 (0.000)           0.444         0.640
   16   0.304 (0.304)   0.118 (0.118)   0.000 (0.000)           0.278         0.538
   32   0.184 (0.179)   0.014 (0.014)   0.000 (0.000)           0.162         0.451`}</Output>
<Prose>So far we turned the knobs by a rule of our own, and every voice arrived clean. Where are the slow weights?</Prose>

<H2>{"7. Learn to write"}</H2>
<Prose>In a real club the microphones hear each other’s sounds. Each one picks up 0.6 of what belongs to its neighbour, 0.36 of the next one, and so on. We call this <strong>bleed</strong>. The desk no longer gets the sound <M>{"\\mathbf{s}"}</M> but a mixture <M>{"\\mathbf{x} = \\mathbf{A}\\mathbf{s}"}</M>. All voices now look alike, crosstalk is everywhere, and correcting with the raw voices at full strength still misses 0.985 after 16 pairs. That is almost silence.</Prose>
<Prose>But the microphones stand in the same places <em>every</em> evening. So here is something that evenings share, and that slow weights can learn. We give the writer a matrix <M>{"\\mathbf{B}"}</M>, a <strong>key map</strong>. Every voice goes through it before it is written or read. The writer also learns one dial: for correcting the write strength, for adding the number <M>{"a"}</M> in the volume <M>{"d/(K + a)"}</M>. (By the law of section 6 the best <M>{"a"}</M> is <M>{"d - 1 = 7"}</M>.) In all that makes 65 numbers.</Prose>
<Prose>The training has two loops. Inner loop: a new evening, a new rule, 16 pairs are written into an empty desk. Outer loop: four new singers sing, and the error of what they get moves <M>{"\\mathbf{B}"}</M> and the dials by gradient descent, back through all 16 writes. Then the desk is wiped. Nobody tells the writer about bleed.</Prose>
<TrainFigure />
<Prose>We trained ten writers for each way of writing, each on its own 64,000 past evenings, and then tested them on 4,000 new ones. The notebook got a key map too, with sharpness and one volume as its dials. They all practised with 16 pairs only.</Prose>
<Prose>How do they do with fewer or more? Here we must be careful to be fair. Adding’s volume <M>{"d/(K + a)"}</M> knows the number of pairs; the notebook’s volume, learned at 16, does not. So for this table all three got the same help. The key map stays as trained. The dials (strength for correcting, sharpness for the notebook, and a volume for each) are picked anew for each number of pairs, on other evenings than the test ones.</Prose>
<Table caption="Missing for singers never heard, under bleed 0.6: mean of ten trained writers, dials picked for each number of pairs (silence 1)" headings={['Way', '4 pairs', '8 pairs', '16 pairs (practised)', '32 pairs']} rows={[['adding', '0.642', '0.467', '0.304', '0.182'], ['correcting', '0.593', '0.345', '0.118', '0.014'], ['notebook, by likeness', '0.630', '0.443', '0.278', '0.162']]} />
<Prose>Look back at the table of section 6. Correcting reached its law: 0.118, as if there were no bleed at all. Adding reached 0.304, its law too, and the notebook by likeness is again slightly better than adding at every length. (With raw voices and their best strength and volume, the two miss 0.687 and 0.789.) The ten writers hardly differ. A 95% t interval is a range in which the mean over many more trainings would plausibly lie. For correcting at 16 pairs both of its ends print as 0.1178. (It covers the luck of training, not the choice of test evenings, which were the same for all.) In training the strength came out between 0.997 and 1.002; without noise 1 is best.</Prose>
<Prose>Do the picked dials matter? For adding and correcting hardly: with the dials exactly as trained they miss the same to within 0.001. The notebook, left with its dials for 16 pairs, would miss 0.803 after 4. That is a badly set dial, not a bad notebook.</Prose>
<Prose>The rates and the length of training were chosen beforehand on other evenings, with the same search for every way. Only for adding did the best rate lie at the edge of the search, so there we tried larger rates too. We knew the laws and had seen small trial runs, so these results are a check, not a surprise. With 65 slow weights and linear rules, they are no evidence about large models.</Prose>
<Prose>What did the writer find? Look at how a singer’s own sound arrives after bleed <em>and</em> key map. If the map undoes the bleed, each part of the sound stays apart from the others. Below, the similarity of parts, <M>{"(\\mathbf{B}\\mathbf{A})^{\\top}(\\mathbf{B}\\mathbf{A})"}</M>, scaled so that the diagonal is 1 on average.</Prose>
<RoundFigure />
<Prose>Before training, neighbours blur into each other. Afterwards every square off the diagonal is below 0.03, for all ten writers. <strong>The slow weights learned what all evenings share: how the microphones stand.</strong> The rule of an evening they cannot know; that is left to the fast weights.</Prose>
<Prose><a href={titans}>Titans: a memory that learns while a sequence arrives</a> has an outer loop that learns <em>one number</em>, how strongly to write. Here the slow weights learn mainly <em>where</em> to write.</Prose>
<H3>{"Is training the only way to find the map?"}</H3>
<Prose>No, and the simple way is worth knowing. The singers’ own sounds are equally strong in every part and unrelated to each other. Then all the likeness between microphones comes from the bleed. So collect old voices and find a map that makes their cloud round again. This is called <strong>whitening</strong>. It needs no wishes and no training. With correcting at 16 pairs:</Prose>
<Table caption="Who undoes the bleed? Missing after 16 pairs, correcting" headings={['Key map', 'Missing']} rows={[['none, raw voices', '0.985'], ['whitening, from 16 past voices', '0.321'], ['whitening, from 160 past voices', '0.131'], ['whitening, from 1,600 past voices', '0.121'], ['the exact inverse of the bleed', '0.119'], ['whitening, from this evening’s own 16 voices', '0.066']]} />
<Prose>The last row even beats the exact map. It makes <em>these</em> 16 voices round, not voices in general. But it has to hear all of them before the first write, and with fewer voices than microphones it does not work at all. A shared writer earns its place when an evening is short, or when it must be written while you listen.</Prose>
<Prose>Do not forget the best fit either: from 8 pairs on it misses 0, bleed or no bleed. The trained writer does not give a better answer. It buys a cheap write and a memory of fixed size.</Prose>
<H3>{"Now move the microphones"}</H3>
<Prose>The writer learned what its past evenings had in common. What if the stage is rebuilt? We took the same ten writers, without new training, to evenings with other bleed.</Prose>
<MovedFigure />
<Prose>At home they miss 0.12. With bleed 0.3 it is 0.32, already worse than raw voices with no training at all (0.27). With no bleed it is 0.66 against 0.12, and when neighbours arrive turned over (−0.3 and −0.6) the trained writers are worse than silence: 1.13 and 1.92. The map takes away a bleed that is no longer there, and so puts one in. The exact inverse for 0.6 does the same, 0.66 without bleed, so this is not a fault of training. It is what “shared” means. <a href={formulation}>Meta-Learning Problem Formulation</a> says it in general: what you learn across tasks helps only for new tasks from the same family.</Prose>
<Prose>And where evenings share nothing useful, there is nothing to gain. We trained three more writers on evenings without bleed. They miss 0.119, exactly like raw voices.</Prose>

<H2>{"8. Which one would you take?"}</H2>
<Table caption="Four ways to keep an evening with K pairs, d microphones, p loudspeakers" headings={['Way', 'A stored pair comes back', 'A new singer, one rule behind the wishes', 'A changed wish', 'Numbers kept', 'One read']} rows={[
  ['notebook, by likeness', 'exact, if only the best line counts', 'fair', 'replace the line', 'K(d + p), grows', 'compares with every line'],
  ['desk, adding', 'crosstalk from the second pair on', 'fair', 'old and new pile up', 'd · p', 'one multiplication'],
  ['desk, correcting', 'newest exact, oldest fade', 'good, and better with every pair', 'replaced; others shift', 'd · p', 'one multiplication'],
  ['notebook, best fit', 'exact up to d pairs', 'best; exact from d pairs without noise', 'replace the line, solve again', 'K(d + p), grows', 'solve once, then one multiplication']]} />
<Prose>Separate facts belong in a list. When something general lies behind the examples, when the stream is long and the memory must not grow, weights are a good place.</Prose>
<Prose>So back to the club. Can the weights themselves be the memory, written afresh for every task by another network? <strong>Yes.</strong> One network learns slowly, over many evenings, how to write. Another, very plain one is written within minutes, and to use it is to remember. The price: all pairs share the same knobs, so they mix. The gain: if a rule lies behind the pairs, writing them down with care is the same as learning the rule.</Prose>
<div className="fwp-branch">
<p className="fwp-branch-head"><strong>Deeper: from a parked car to language models.</strong></p>
<Prose>Fast weights are an old idea; von der Malsburg (1981) and Feldman (1982) wrote about weights that change quickly. The step “one network learns to program the fast weights of another” was described by Schmidhuber in 1991 and published in 1992. (That it was the first is the author’s own account.) A tiny example from that paper: a car is parked in one of three slots, and a slow network must keep in mind which. It has three fast weights to write to and learns it within 6,000 time steps. The paper has both forms: one output of the slow network for every fast weight, or two short vectors whose outer product is written. The second needs only <M>{"d + p"}</M> outputs instead of <M>{"d \\cdot p"}</M>, and it is the one of this lesson.</Prose>
<Prose>Ba and colleagues (2016) let fast weights fade and put them inside a recurrent network. In 2021 Schlag, Irie and Schmidhuber pointed out the equality of section 4 and proposed correcting, with a strength chosen by the network at every step. On a language modelling task (WikiText-103) they report these test perplexities; lower is better:</Prose>
<Table caption="Published by Schlag and colleagues (2021), Table 2; not our runs" headings={['Model size', 'Transformer with softmax', 'Linear, adding', 'Linear, correcting']} rows={[['small', '34.1', '38.3', '35.5'], ['medium', '29.6', '33.0', '31.5']]} />
<Prose>Correcting closes part of the gap that adding opens, and in this table softmax stays ahead. Later work trains correcting writes in parallel over a whole sequence (Yang and colleagues, 2024). Our own experiment is far smaller: 65 slow weights and linear rules. It shows that such a writer <em>can</em> be found from past evenings. It is no evidence about large models.</Prose>
<p className="fwp-branch-end">End of the deeper part.</p>
</div>
<Prose>A writer that turns out <em>all</em> the weights of a larger network is the subject of <a href={topic('meta-networks-metanet-hypernetworks-for-meta-learning')}>Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning</a>. Whether a trained transformer does something like section 6 when it reads examples is asked in <a href={topic('task-vectors-gradient-descent-in-transformers')}>Task Vectors & Gradient Descent in Transformers</a>.</Prose>
<Prose>The band leaves, and the knobs go back to zero. What stays is knowing how to turn them.</Prose>
<H3>{"Programs"}</H3>
<Prose>The writers of section 7, with all three ways of writing and their training, and the functions of the club. A folder with every program, its tests and the saved results is linked under the references.</Prose>
<Program file="train_writer.py" />
<Program file="club.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Most tasks play at a shop’s till. It hears the features of an item (the key) and shows, for example, price and bonus points (the value). Paper is enough unless a task says “coding”.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Half and half — warm-up"}</H3>
<Prose>The till sees three features and shows two numbers, price and points. Write tea, key (1, 0, 0), value (2, 1), and a returned bottle, key (0, 0, 1), value (4, −2), by adding. Give the matrix. What does it show for the key (0.5, 0, 0.5)? Why was no third write needed?</Prose>
<details><summary>Hint</summary><Prose>Rows are the two outputs, columns the three features. Each key here fills one column.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\mathbf{W} = \\begin{pmatrix} 2 & 0 & 4 \\\\ 1 & 0 & -2 \\end{pmatrix}"}</M>. For (0.5, 0, 0.5) it shows (3, −0.5): half of one value plus half of the other. The till is linear, so a mixture of stored keys gives the same mixture of their values. If that is <em>not</em> what the shop wants for such an item, the item needs a line of its own.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Without the matrix — core"}</H3>
<Prose>Three items have keys of length 1. Items A and B share 0.3; C is at right angles to both. Their values are (5, 0), (0, 10) and (4, 4). All are added. What does the till show for each? Do not compute the matrix.</Prose>
<details><summary>Hint</summary><Prose>Own value, plus everyone else’s times what the keys share.</Prose></details>
<details><summary>Solution</summary><Prose>A: (5, 0) + 0.3 · (0, 10) = (5, 3). B: (0, 10) + 0.3 · (5, 0) = (1.5, 10). C: (4, 4), exact. You need the angles between the keys, not the keys.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. When is the list smaller? — core"}</H3>
<Prose>A till has 32 features and 8 outputs. Up to how many items does a notebook keep fewer numbers than the matrix? What changes with a single output? And in bits, if all features and values are only signs?</Prose>
<details><summary>Hint</summary><Prose>For the bits: after <M>{"n"}</M> writes a weight is a sum of <M>{"n"}</M> signs. How many values can that take?</Prose></details>
<details><summary>Solution</summary><Prose>The matrix keeps 256 numbers, the notebook 40 for each item: smaller up to 6 items. With one output the matrix keeps 32 numbers and a single line of the notebook already 33, so the notebook is never smaller. In bits a line costs 40, and a weight about <M>{"\\log_2(n+1)"}</M>: the notebook is smaller while <M>{"40\\,n < 256 \\log_2(n+1)"}</M>, which holds up to 32 items. How you count can change the answer by a factor of five.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Three tills that disagree — diagnosis"}</H3>
<Prose>Each of three programs should give the same numbers as the plain matrix version with adding. You store a single item, key (1, 0), value 1, and ask with (0.5, 0). Then you write 100 items that are all zero and ask again.</Prose>
<Table caption="What the programs show" headings={['Program', 'Right after the write', 'After 100 empty writes']} rows={[['A', '1.00', '1.00'], ['B', '0 in the same step, 0.50 one step later', '0.50'], ['C', '0.50', '0.18']]} />
<Prose>What is wrong with each? (In A the empty items carry a mark that hides them.)</Prose>
<details><summary>Hint</summary><Prose>What should a query of half the length give? For C, take the 100th root of 0.18/0.5.</Prose></details>
<details><summary>Solution</summary><Prose>The right answer is 0.50 both times. A ignores the length of the query: its weights are divided so that they add up to 1, as a softmax does, and a single line always gets everything. B reads before it writes, so the present item is missing. C forgets: <M>{"(0.18/0.5)^{1/100} \\approx 0.99"}</M>, so the matrix is multiplied by 0.99 before each write. One stored item is a good test because each fault leaves its own mark.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. “It copes with new microphones” — diagnosis"}</H3>
<Prose>A second club reports: “We trained a writer at bleed 0.6 and tested it in another hall, with bleed 0.5. It misses 0.148 after 16 pairs. Raw voices miss 0.647. So the writer has learned to handle any hall.” Which number is missing from the report? What would you measure before you believe the last sentence?</Prose>
<details><summary>Hint</summary><Prose>How well does the writer do at home? And how far did the microphones really move?</Prose></details>
<details><summary>Solution</summary><Prose>Missing is the writer’s own error at bleed 0.6. It is 0.12, so the new hall already costs it something. The large gap to raw voices comes from the raw voices, which are poor at 0.5 too. And one small move says nothing about “any hall”. Test several, further away, always with raw voices beside. With the exact map for 0.6 we get 0.33 at bleed 0.3 (raw 0.28) and 0.56 at 0.1 (raw 0.13). Also try whitening the evening’s own voices: it needs no training and does not care about the hall.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Prices change — transfer"}</H3>
<Prose>A shop wants fast weights for two jobs. (a) From a barcode, a random row of signs, show the price; prices change during the day. (b) From weight, size and shelf life, propose a markdown for the evening; the manager gives a few examples each day, and today’s policy differs from yesterday’s. Which write, which strength, or would you keep a list?</Prose>
<details><summary>Hint</summary><Prose>Is there a rule behind the pairs? Will anyone ask for a key that was never stored?</Prose></details>
<details><summary>Solution</summary><Prose>(a) Keep a list. Barcodes have nothing to do with prices, nobody asks for an unknown code, and a price must be exact. If it has to be a matrix, correct with strength 1: the changed price is right at once, but other prices drift a little with every change. (b) Here a rule lies behind the examples, and new items ask. Correcting fits; if the manager is not quite consistent, use a smaller strength. Still, with only a few examples a day a list of them with a best fit is cheap and at least as good. Fast weights pay when the stream is long or the policy moves all the time.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Does the order matter? — stretch"}</H3>
<Prose>One output, two features. Key (1, 0) has value 2, key (0.8, 0.6) has value 1. Correct with strength 1 from an empty matrix, once in this order and once in the other. Which matrices come out? What happens if you go through both items again and again? And with a third item, key (−0.6, 0.8), value 1?</Prose>
<details><summary>Hint</summary><Prose>Two unknown weights, two equations: is there a matrix that fits both? And three?</Prose></details>
<details><summary>Solution</summary><Prose>In this order: (1.52, −0.36). The other way round: (2, 0.6). Each fits its last item exactly. After many laps both orders reach (2, −1), the only matrix that fits both. With the third item there are three equations for two weights and no common solution. The laps end in a circle, and where you stop depends on the order: (0.2, 1.4) in the given order, (2, 1.4) in the reverse. Smaller strengths make the circle smaller.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Trust that gets smaller — coding, stretch"}</H3>
<Prose>Rule evenings with 8 microphones and noise of spread 1. A fixed strength of 0.3 is quick at first; 0.2 is better after 64 pairs. Let the strength fall instead. Try 1/t and one schedule of your own, use <code>correct</code> from <code>club.py</code> one pair at a time, and print what is missing after 4, 16 and 64 pairs.</Prose>
<details><summary>Hint</summary><Prose>1/t is right for averaging one number. Here eight directions share the pairs, so each direction is heard only every eighth time. Try 8/(16 + t).</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="falling_strength.py">{`import numpy as np
from club import correct, missing, read, rule_evenings

def run(strength, pairs=64, d=8):
    x, v, _ = rule_evenings(np.random.default_rng(72), 4000, pairs + 4, d, noise=1.0)
    desk, out = np.zeros((4000, 4, d)), {}
    for t in range(pairs):
        desk = correct(x[:, t:t + 1], v[:, t:t + 1], strength(t), desk)
        if t + 1 in (4, 16, 64):
            out[t + 1] = round(missing(read(desk, x[:, pairs:]), v[:, pairs:]) - 1, 3)
    return out          # minus 1: the noise on the new wishes themselves

for name, s in {"0.2": lambda t: 0.2, "0.3": lambda t: 0.3, "1/t": lambda t: 1 / (t + 1), "8/(16+t)": lambda t: 8 / (16 + t)}.items():
    print(name, run(s))`}</CodeBlock>
<Table caption="Missing with noise of spread 1" headings={['Strength', '4 pairs', '16 pairs', '64 pairs']} rows={[['0.2', '0.856', '0.563', '0.193'], ['0.3', '0.823', '0.512', '0.246'], ['1/t', '0.897', '0.687', '0.497'], ['8/(16 + t)', '0.814', '0.507', '0.174']]} />
<Prose>1/t falls too fast: after a few pairs the desk hardly listens any more. The slower schedule is at least as good as both fixed strengths at all three lengths. Keeping all pairs and fitting with the right penalty still does better, 0.126 after 64 pairs. And if the rule may change, a strength that falls towards zero is a trap: the desk stops learning.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Schlag, Irie and Schmidhuber (2021), <a href="https://arxiv.org/abs/2102.11174">Linear Transformers Are Secretly Fast Weight Programmers</a>. Sections 2 and 3 are the story of this lesson; section 4 is about capacity and correcting.</li>
<li>Ba, Hinton, Mnih, Leibo and Ionescu (2016), <a href="https://arxiv.org/abs/1610.06258">Using Fast Weights to Attend to the Recent Past</a>. Fast weights that fade, with a readable introduction from the side of the brain.</li>
<li>Yang, Wang, Zhang, Shen and Kim (2024), <a href="https://arxiv.org/abs/2406.06484">Parallelizing Linear Transformers with the Delta Rule over Sequence Length</a>. How correcting, which looks strictly one after the other, is made fast.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 25 December 2026. All numbers of the club come from our own programs; the table in the last deeper part is quoted.</Prose>
<ul><li>Schmidhuber (1992), <a href="https://people.idsia.ch/~juergen/fastweights/ncfastweightsrev.html">Learning to Control Fast-Weight Memories: An Alternative to Dynamic Recurrent Networks</a>, Neural Computation 4(1), in the author’s web version: the two forms, the parked car. A technical report describes it in March 1991.</li>
<li>Schmidhuber, <a href="https://people.idsia.ch/~juergen/fast-weight-programmer-1991-transformer.html">page on the fast weight programmers of 1991</a>: the author’s own account, which also names the earlier work of 1981 and 1982.</li>
<li>Schlag, Irie and Schmidhuber (2021), <a href="https://arxiv.org/abs/2102.11174">arXiv 2102.11174</a>: equality with linear attention, capacity, the correcting rule with a learned strength, Table 2.</li>
<li>Ba and colleagues (2016), <a href="https://arxiv.org/abs/1610.06258">arXiv 1610.06258</a>.</li>
<li>Yang and colleagues (2024), <a href="https://arxiv.org/abs/2406.06484">arXiv 2406.06484</a>.</li>
<li>Ahn, Cheng, Daneshmand and Sra (2023), <a href="https://arxiv.org/abs/2306.00297">Transformers Learn to Implement Preconditioned Gradient Descent for In-Context Learning</a>, Theorem 1: the best single layer of linear attention on random linear rules is one step of gradient descent with a key map, as in our adding arm.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_fast_weights.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say which weights of a system are slow and which are fast; write and read pairs by hand; work out crosstalk from angles alone; say how many pairs fit, for two meanings of the word; state when a written matrix and linear attention are the same; compare adding and correcting with fair dials; and decide between weights, a list and a best fit.</Prose>
<Prose>Lessons that continue from here: <a href={topic('memory-augmented-neural-networks-mann')}>Memory-Augmented Neural Networks (MANN)</a> for binding a new class from one example, <a href={topic('meta-networks-metanet-hypernetworks-for-meta-learning')}>Meta-Networks (MetaNet) & Hypernetworks for Meta-Learning</a> for writing whole networks, and <a href={titans}>Titans: a memory that learns while a sequence arrives</a> for a memory that keeps learning while a language model reads.</Prose>
</section>
</div> };
