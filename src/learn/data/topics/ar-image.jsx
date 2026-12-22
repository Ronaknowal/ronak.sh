import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BitsFigure, BlocksFigure, CostFigure, GuidedFigure, KernelFigure, OrdersFigure, SamplesFigure, StacksFigure, Table, TokensFigure, TradeFigure, WorldFigure } from '../../components/lesson-labs/ar-image-reading-flow/ArFigures.jsx';
import { FinishLab, ReachLab, ScaleLab, ScanLab } from '../../components/lesson-labs/ar-image-reading-flow/ArLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ar-image/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gm = (id, hash = '') => lesson(id, 'generative-models', hash);
const llm = (id, hash = '') => lesson(id, 'large-language-models', hash);
const dl = (id, hash = '') => lesson(id, 'deep-learning-fundamentals', hash);
const flows = (hash = '') => gm('normalizing-flows-realnvp-glow-neural-ode', hash);
const metrics = (hash = '') => gm('evaluation-metrics-for-generative-models-fid-is-clip-score', hash);
const vq = (hash = '') => gm('vq-vae-discrete-latent-spaces', hash);

export default { title: 'Autoregressive Image Models (PixelCNN, ImageGPT, VAR)', readTime: '~90 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ar-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Probability, likelihood and bits (generative modelling lesson), convolution, self-attention, and training a small network in PyTorch. Section 8 builds on the VQ-VAE lesson and links to it.">Write an image one piece at a time, with a probability for every piece. You will factorise small pictures by hand, build the masks that keep a network from looking ahead, score handwritten digits exactly, and then change what a piece is: a pixel, a learned code, or a whole coarse map.</LessonIntro>
<Prose opening="exploration">The four labs run in your browser. Two replay what the lesson’s trained networks computed. One follows an exact rule. The last adds up maps, made from real digits by plain averaging or drawn by a network.</Prose>
<Prose opening="route">First pass: sections 1–6 and practice 1–4. Sections 7–11 carry the idea to large images, and practice 5–7 go with them.</Prose>

<H2>{"1. Write a picture one pixel at a time"}</H2>
<Prose>A language model writes text by asking, again and again, which word comes next. A picture can be written the same way. Visit the pixels row by row, and at each one ask: given everything written so far, how probable is each grey level?</Prose>
<Prose>The lab replays this on handwritten digits of 8 × 8 pixels, whose levels run from 0 (black) to 16 (white). A network has been trained to answer the question. Move through the pixels and watch when it is sure and when it hesitates.</Prose>
<ScanLab />
<Prose>Where strokes never go, one tall bar at 0 says so, and the true level costs almost nothing. At the edge of a stroke the bars spread out, and the pixel is expensive. The price of a level with probability <M>{"p"}</M> is <M>{"-\\log_2 p"}</M> <a href={gm('generative-modelling-density-likelihood-sampling', '#3-likelihood-scoring-a-model-on-times-it-has-not-seen')}>bits</a>: 1 bit for a coin flip, 0 for a certainty.</Prose>
<Prose>The same bars do two jobs. Look up the level that is really there and you <strong>score</strong> a given picture. Draw a level from the bars and write it down and you <strong>sample</strong> a new one. A model that predicts each value from those before it is called <strong>autoregressive</strong>.</Prose>

<H2>{"2. The chain rule, and why an order is needed"}</H2>
<Prose>Multiplying the answers gives the probability of the whole picture. That is no approximation, as a world small enough to list shows. It holds four pictures of 2 × 2 pixels, and white counts as 1.</Prose>
<WorldFigure />
<Prose>Score the left stroke in the order a, b, c, d. Two pictures have <M>{"a=1"}</M>, left and top, so <M>{"P(a{=}1)=0.4+0.1=0.5"}</M>. Of that 0.5, the left stroke has 0.4, so <M>{"P(b{=}0\\mid a{=}1)=0.8"}</M>. Now only the left stroke is possible, and the last two answers are 1. The product is <M>{"0.5\\times0.8\\times1\\times1=0.4"}</M>, the probability we started from. This is the <strong>chain rule</strong>, true of every distribution over <M>{"n"}</M> pixels:</Prose>
<Equation label="The chain rule over pixels">{"\\begin{gathered}P(x_1,\\dots,x_n)\\\\ =\\prod_{i=1}^{n}P(x_i\\mid x_1,\\dots,x_{i-1}).\\end{gathered}"}</Equation>
<Prose>Go down the columns instead, a, c, b, d. The answers come in another order, and the product is again 0.4. With exact conditionals every order gives the same distribution. A picture has no natural first pixel, so an order is ours to choose.</Prose>
<Prose>There must be one, though. Suppose two pixels agree 90% of the time, and each is predicted from the other. Both predictions are correct, yet multiplying them gives the pictures 00 and 11 a value of 0.81 each, and all four pictures together 1.64. That is not a distribution. If each pixel reads only earlier ones, no pixel’s evidence leads back to itself, and the total is always 1.</Prose>
<Prose>The choice of order starts to matter when the conditionals are imperfect, and learned ones are. The program lets every pixel see only the one written just before it.</Prose>
<Program file="chain_rule.py" />
<Output file="chain_rule.py" />
<Prose>With all earlier pixels in view, both orders cost 1.846 bits per picture, the <strong>entropy</strong> of this world and the lowest average cost possible. With one pixel of memory the column order costs 2.236 bits and the row order 2.997, because the strokes are mostly vertical and the pixel above is the helpful one. (Part 4 of the output belongs to section 10.)</Prose>
<FlowCheck prompt="In the row order, why is the one-pixel model still a proper distribution, although its predictions are poor?"><Prose>Each pixel’s probabilities add up to 1 whatever it is told, and it is told only about earlier pixels. Summing the last pixel out gives 1, then the one before it, and so on. Poor conditionals raise the cost; they do not break the total.</Prose></FlowCheck>

<H2>{"3. One network for all the conditionals: masks"}</H2>
<Prose>A picture of 64 pixels needs 64 different conditionals. PixelCNN (van den Oord, Kalchbrenner and Kavukcuoglu, 2016) gets them all from one convolutional network, run once. A convolution already gives one output per pixel; the output at a pixel must simply not read that pixel or any later one. So part of every kernel is multiplied by zero.</Prose>
<KernelFigure />
<Prose>The kernel sits over the grey levels 2, 5, 1 in the row above, 3, 4, 6 in its own row, and 0, 7, 2 below, with its centre on the 4. In row order the four cells before the centre are known. <strong>Mask A</strong> keeps just those: <M>{"0.5\\cdot2+0.1\\cdot5-0.2\\cdot1+0.4\\cdot3=2.5"}</M>. <strong>Mask B</strong> also keeps the centre and adds <M>{"0.3\\cdot4"}</M>, giving 3.7.</Prose>
<Prose>The first layer reads the picture, where the centre is the very value to be predicted, so it must use mask A. Later layers read feature maps, where the centre holds only what mask A let through. It is safe to use, and throwing it away would waste it, so they use mask B.</Prose>
<Prose>In colour, each pixel has three values, and the chain simply runs through red, green and blue in turn: green may read this pixel’s red, and blue both. The masks then also select channels.</Prose>
<Prose>A mistake in a mask is dangerous because nothing crashes. The training loss even looks wonderful, since the network copies the answer. So test it: change one pixel, and see which outputs move.</Prose>
<Program file="masked_conv.py" />
<Output file="masked_conv.py" />
<Prose>Part 4 shows both mistakes. With mask B in the first layer each output reads its own pixel. With mask A in every layer nothing leaks, but after three layers an output no longer sees even its left neighbour.</Prose>

<H2>{"4. The blind spot, and two stacks"}</H2>
<Prose>Part 2 of that output shows a subtler fault. The upper drawing obeys the order, but a wedge of earlier pixels is missing, up and to the right. More layers widen the view, so perhaps they fill the wedge. Try it.</Prose>
<ReachLab />
<Prose>They do not. To move one column to the right, a path through the kernels must also move one row up, because the cells to the right in the centre’s own row are masked. After <M>{"k"}</M> rows it is at most <M>{"k"}</M> columns to the right. The missing pixels form the <strong>blind spot</strong>. With 3 × 3 kernels and <M>{"n"}</M> layers it takes <M>{"n(n-1)/2"}</M> of <M>{"2n^2+2n"}</M> pixels, which approaches a quarter.</Prose>
<Prose>The repair (van den Oord and colleagues, 2016) splits the network in two. A <strong>vertical stack</strong> sees only whole rows, so it needs no mask inside a row and its view grows as a full rectangle. A <strong>horizontal stack</strong> sees the current row up to the pixel. At every layer the vertical stack passes its result across, moved down by one row so that it speaks only of rows above.</Prose>
<StacksFigure />
<Prose>The arrow goes one way only. If the horizontal stack reported back, the vertical stack would carry news of a row to pixels earlier in that same row, and the order would be broken. In the lab, switch to two stacks: the wedge fills.</Prose>
<Prose>The same paper replaces the usual activation by a <strong>gate</strong>, where one half of the channels decides how much of the other half passes:</Prose>
<Equation label="The gated activation">{"\\begin{gathered}y=\\tanh(W_f*x)\\\\ \\odot\\,\\sigma(W_g*x).\\end{gathered}"}</Equation>
<Prose>Here <M>{"*"}</M> is a masked convolution, <M>{"\\sigma"}</M> the logistic function and <M>{"\\odot"}</M> multiplication place by place. On small colour photographs (CIFAR-10) the gated two-stack network cost 3.03 bits per value, where the first PixelCNN had 3.14. The recurrent PixelRNN had 3.00, but took more than twice as long to train.</Prose>

<H2>{"5. An exact cost in bits per dimension"}</H2>
<Prose>Training is ordinary classification: at every pixel, a <a href={llm('causal-language-modeling-next-token-prediction', '#4-turn-surprise-into-a-learning-signal')}>cross-entropy</a> between the predicted bars and the true level. Its average is also the exact cost of the picture. In bits, per pixel:</Prose>
<Equation label="Bits per pixel of a discrete model">{"\\begin{gathered}\\text{bits per pixel}\\\\ =-\\frac1{64}\\sum_{i=1}^{64}\\log_2P(x_i\\mid x_{<i}).\\end{gathered}"}</Equation>
<Prose>For colour images the sum is divided by the number of values, three per pixel, and the result is called <strong>bits per dimension</strong>. It is a file size: with such a model, an ideal compressor would store the picture in that many bits. No bound is involved, and no noise.</Prose>
<Prose>Now train on scikit-learn’s 1,797 digits, split into 1,257 for training, 269 for validation and 271 for testing. Three networks answer the question of section 1: one stack of masked convolutions, two stacks, and a transformer, which section 7 explains. Each starts out as a simple baseline, a histogram of 17 counts for every pixel alone, and learns corrections to it. The data, layers, training and sampling live in one file, and one run is a short program.</Prose>
<Program file="ar_common.py" />
<Program file="train.py" />
<Program file="compare.py" />
<Output file="compare.py" />
<CostFigure />
<Prose>The two-stack network costs 1.738 bits per pixel, about 111 bits for a whole digit, against 155 for the separate histograms. It is 0.029 bits per pixel below the single stack, and lower with each of the three seeds. Two things limit what that lead means.</Prose>
<ul><li><strong>The design was changed after a look at the test digits.</strong> A first version, trained once, cost 1.926 on these same 271 digits. We then removed the dropout on its input picture, added a residual path to the vertical stack, and trained the three runs shown here. So neither 1.738 nor the lead is a clean held-out result. That would need digits that played no part in the change.</li>
<li><strong>The two networks differ in more than the blind spot.</strong> Their kernels differ, and so does their size: 145,000 weights against 119,000. Section 7 changes the blind spot alone.</li></ul>
<Prose>The transformer comes last, at 1.862. It is also the smallest, with 93,000 weights against 119,000 and 145,000. All three were trained with one shared set of settings, and none had a search for settings of its own. With tuned networks, or with more pictures, the order need not be the same. A convolution uses the same weights at every place from the start, while the transformer has to learn how places relate. That may play a part, but these runs do not test it. All the networks cost their own training digits less than the test digits, so all of them overfit somewhat. Where does the saving come from?</Prose>
<BitsFigure />
<Prose>Almost everywhere at once: no pixel costs the network more, on average, than its histogram does. In the top row, where nothing lies above to read, it saves only 2.5 bits. From the second row on it saves between 4.3 and 6.6 bits per row.</Prose>
<H3>{"What may be compared with this number"}</H3>
<Prose>The <a href={flows('#8-realnvp-on-handwritten-digits')}>normalizing flows lesson</a> reports costs for the same 271 digits, and three different quantities meet here.</Prose>
<ul><li><strong>A discrete likelihood</strong>, as above: the exact cost of a whole-number picture.</li>
<li><strong>An exact density of noisy pixels.</strong> A flow scores <M>{"y=(v+u)/17"}</M>, the level plus uniform noise. For the whole-number picture that is only <a href={flows('#7-whole-number-pixels-need-noise-first')}>an upper bound</a> on the cost.</li>
<li><strong>A bound.</strong> For a VAE, only an upper bound on the cost is known.</li></ul>
<Prose>A fair comparison with the flow is still possible, if the question is chosen well. Spread each of our probabilities evenly over the small cube of noise around its picture. That turns the discrete model into a density of the same noisy pixels, with the same bits per pixel. Read that way, our 1.738 and the flow’s 1.946 are both exact densities of noisy pixels, on the same split, and ours is lower by 0.208. Our side of that gap comes from the design that was changed after a test result, so the gap is not a clean held-out result either. Read as costs of whole-number pictures, ours is exact and the flow’s true cost could be somewhat below 1.946. These are small models of one small data set, so the gap says little about the two families.</Prose>
<Prose>Published numbers for photographs have 256 levels per value and cannot be set beside ours at all. On CIFAR-10, PixelCNN++ (Salimans and colleagues, 2017) reached 2.92 bits per dimension. It replaced the 256 separate bars by a smooth mixture that knows that 127 is next to 128, and used dropout: without it the training cost fell below 2.0 while the test cost rose above 6.0. The pictures drawn from an overfitted version were poor too.</Prose>

<H2>{"6. Why sampling is slow"}</H2>
<Prose>Scoring a given picture takes one pass, since every pixel is already there to be read. Sampling cannot do that. Pixel 2 needs the value drawn for pixel 1, pixel 3 needs both, and so on: 64 passes for our digits, one after another, and 3,072 for a 32 × 32 colour picture. The <a href={flows('#11-autoregressive-flows-one-direction-is-slow')}>autoregressive flows</a> of the flows lesson have the same lopsidedness.</Prose>
<Prose>A cache helps with one part of this. The transformer recomputes what it already knew about old pixels at every pass; storing that, as language models do with a <a href={llm('kv-cache-memory-management', '#2-prove-why-the-old-rows-can-stay')}>KV cache</a>, leaves one new pixel’s work per pass. The first part of the next program times both.</Prose>
<Program file="sample.py" />
<Output file="sample.py" />
<Prose>Scoring a hundred pictures took 0.10 seconds on one processor thread, and drawing a hundred took 6.96. With the cache it took 0.75, and the pictures were identical. The cache removes repeated work. It does not remove the 64 steps, which still have to happen one after another.</Prose>
<Prose>The sequence has a use as well. Whatever is given first is simply treated as already written, so the model can finish a picture without extra training, as long as the missing part comes last in its order. In the lab, give it more rows, or change the temperature, which sharpens or flattens the bars (section 10).</Prose>
<FinishLab />
<Prose>With no rows given, the six pictures have little in common. The more rows are given, the fewer pixels are left to disagree about, and a high temperature makes the rest ragged. A row-by-row model can continue downwards but not upwards: it has no conditional for a top given a bottom. That is one price of fixing an order.</Prose>

<H2>{"7. Pixels as tokens: ImageGPT"}</H2>
<Prose>A mask is easier still in a transformer. In <a href={dl('self-attention-multi-head-attention', '#3-decide-which-information-is-allowed-to-travel')}>self-attention</a> every position could read every other, and a table says who may. Allow exactly the earlier pixels and there is no blind spot at any depth, and no kernel shape to design.</Prose>
<Prose>ImageGPT (Chen and colleagues, 2020) took this literally. It fed pixels, row by row, to nearly the same network as GPT-2, with no two-dimensional structure except learned positions. The aim was to learn features rather than to make pictures: a linear classifier on features joined from five inner layers of the largest model reached 72.0% on ImageNet. That model had been trained on ImageNet mixed with 100 million web images. Probing a smaller one layer by layer showed the most useful features in the middle, not at the end.</Prose>
<Prose>The obstacle is cost. Attention compares every pair of tokens. A 224 × 224 colour picture has 150,528 values and so 23 billion pairs in every head and layer. ImageGPT therefore shrank its pictures to 32 × 32, 48 × 48 or 64 × 64, and grouped colours into a palette of 512, so that one token stands for a whole pixel. A 32 × 32 picture becomes 1,024 tokens and about a million pairs. The largest model, with 6.8 billion weights, saw 64 × 64 pixels.</Prose>
<Prose>Our transformer has three layers and 93,000 weights. In it, a change of order is only a change of the table, which allows two clean experiments.</Prose>
<ul><li><strong>The blind spot alone.</strong> Give the transformer the table of section 4’s single stack, wedge included, and change nothing else. The cost rises from 1.862 to 1.878 bits per pixel, about 1 bit per digit. The rise is small, but it appears with all three seeds (0.031, 0.006 and 0.011).</li>
<li><strong>The order alone.</strong> Replace row by row with an order that jumps around the picture, so that pixels written one after another lie far apart. The cost rises to 1.930, and by at least 0.051 with every seed.</li></ul>
<Prose>With perfect conditionals neither order could be better (section 2). For a trained network, order matters. VQGAN’s authors (section 8) compared six orders on learned tokens, and there too row by row had the lowest cost and an order that jumps about the highest. It need not be so elsewhere: RAR (Yu and colleagues, 2024) starts training with shuffled orders, gradually returns to rows, and reports better pictures than training on rows alone.</Prose>
<Prose>The ready-made version is in the transformers library. It shifts the sequence instead of separating question and answer: position <M>{"t"}</M> receives pixel <M>{"t-1"}</M> and predicts pixel <M>{"t"}</M>, with a special start token first. The program checks it with the test of section 3, on random weights.</Prose>
<Program file="library_imagegpt.py" />
<Output file="library_imagegpt.py" />

<H2>{"8. Learned tokens"}</H2>
<Prose>Most pixels of a large picture are predictable from their neighbours, so a transformer spends most of its passes on little. The <a href={vq('#7-learning-a-prior-over-the-codes')}>VQ-VAE lesson</a> shows the way out: first learn a small vocabulary of picture pieces, then model the grid of code numbers.</Prose>
<TokensFigure />
<Prose>A 16 × 16 grid of codes needs 256 passes where the pixels of a 256 × 256 picture would need 196,608. The chain rule does not change; only what <M>{"x_i"}</M> stands for does. So does the meaning of the likelihood: it is now the cost of a code grid, which depends on the tokenizer. Costs under different tokenizers, or beside pixel costs, are not comparable.</Prose>
<ul><li><strong>VQGAN</strong> (Esser, Rombach and Ommer, 2021) trains the tokenizer with a perceptual and an adversarial loss, so that a coarse grid still decodes to sharp texture, and writes 16 × 16 codes, from a table of 1,024 in most of its models and of 16,384 in the class-conditional ImageNet model of section 11. For larger pictures the transformer looks through a sliding window.</li>
<li><strong>Parti</strong> (Yu and colleagues, 2022) treats text to image as translation. An encoder reads the prompt and a decoder writes 32 × 32 codes. Growing the model from 350 million to 20 billion weights lowered its <a href={metrics('#3-fid-the-distance-between-two-gaussians')}>FID</a> on captioned photographs (COCO) from 14.10 to 7.23.</li>
<li><strong>LlamaGen</strong> (Sun and colleagues, 2024) applies a plain language-model architecture to 256 codes from a table of 16,384, with a tokenizer that uses 97% of its table. It reports an FID of 2.18 on ImageNet at 256 × 256, for 3 billion weights and tuned guidance. For its models of up to 1.4 billion weights it also reports faster sampling with a server built for language models.</li></ul>
<Prose>The decoder sets a ceiling. What the tokenizer cannot represent, no transformer over its codes can write. This is why such papers also report how well real pictures survive a round trip through the tokenizer.</Prose>

<H2>{"9. Next-scale prediction: VAR"}</H2>
<Prose>Row by row is an odd way to draw. The first tokens settle the top left corner in full detail before anything is known about the rest. A person would sketch the whole and then refine it. Tian and colleagues (2024) build this into the order. Their <strong>visual autoregressive model</strong>, VAR, writes a picture as a series of maps, from a single token up to the full grid. One step of the chain is one whole map:</Prose>
<Equation label="Next-scale prediction">{"\\begin{gathered}P(r_1,\\dots,r_K)\\\\ =\\prod_{k=1}^{K}P(r_k\\mid r_1,\\dots,r_{k-1}).\\end{gathered}"}</Equation>
<Prose>Here <M>{"r_k"}</M> is the <M>{"k"}</M>-th map. Each map holds what the coarser ones, enlarged and added up, still get wrong. This is <a href={vq('#9-deeper-other-discrete-codes-and-where-the-module-goes')}>residual quantisation</a> across sizes. The program does it to digits with plain averages, rounded to whole numbers, in place of a learned tokenizer.</Prose>
<Program file="pyramid.py" />
<Output file="pyramid.py" />
<Prose>The real pictures in the lab are split that way. The drawn one comes from a network that wrote all the numbers of a map in one pass. Add the maps one at a time.</Prose>
<ScaleLab />
<H3>{"What is drawn in parallel, and what that assumes"}</H3>
<Prose>The chain rule still holds from map to map. Within a map, VAR draws all tokens at once, each from its own bars. That multiplies their probabilities as if they were independent once the coarser maps are known:</Prose>
<Equation label="Tokens of a map drawn independently">{"\\begin{gathered}P(r_k\\mid r_{<k})\\\\ \\text{is written as}\\ \\prod_jP(r_{k,j}\\mid r_{<k}).\\end{gathered}"}</Equation>
<Prose>This is an assumption, not a rule of probability. The attention table shows it as blocks: a token may read every coarser map, but not the drawn value of its neighbour.</Prose>
<BlocksFigure />
<Prose>In VAR’s own network the tokens of a map do attend to one another, but what they exchange is the enlarged sum of the coarser maps, never one another’s drawn values. If two neighbours could both be black or both be white, and nothing coarser decides which, a parallel draw will sometimes make one of each. Why might it work for pictures? The coarser maps have already settled much of what neighbours share. How much is a question for an experiment.</Prose>
<H3>{"Measuring the price of parallel draws"}</H3>
<Prose>The effect does not depend on having several sizes, so first test it on plain pixels. Take an order in which consecutive pixels are far apart, as Reed and colleagues (2017) did in spirit, and cut it into groups. The same order can be written pixel by pixel or group by group. Then do the same with the pyramid of maps.</Prose>
<OrdersFigure />
<Table caption="The same order or maps, drawn one by one or together (averages of three seeds)" headings={['Written', 'Passes', 'Cost in bits per pixel', 'Sure', 'Covered']} rows={[
['spread-out pixels, one by one', '64', '1.930', '0.53', '0.82'],
['spread-out pixels, 4 at a time', '16', '1.930', '0.48', '0.72'],
['spread-out pixels, 16 at a time', '4', '1.922', '0.28', '0.49'],
['maps, number by number', '85', '2.428', '0.44', '0.79'],
['maps, one map at a time', '4', '2.519', '0.25', '0.45'],
]} />
<Prose>The last two columns come from the output in section 6. <strong>Sure</strong> is the share of samples that a digit classifier assigns to some class with at least 90% confidence; real test digits reach 0.77. <strong>Covered</strong> is the share of test digits that have a sample close by, the <a href={metrics('#5-precision-recall-density-and-coverage')}>coverage</a> of the metrics lesson; the same number of real training digits reaches 0.99.</Prose>
<Prose>The result is not what we expected. On plain pixels, writing 16 at a time costs no measurable extra bits: 1.922 against 1.930, and the sign changes from seed to seed. Yet the pictures are far worse, for every seed. Half as many are clear digits, and only half of the test digits are covered. A cost in bits did not warn of the damage. For the maps both measures get worse: 0.091 bits per pixel more (0.046 to 0.164 by seed), and again far fewer clear digits.</Prose>
<Prose>Two cautions. The map rows price the 85 numbers, not the picture. Many lists of numbers add up to the same picture, and the network spends probability on lists that the program never makes from real digits. So 2.428 is only an upper bound on the cost of the picture, and its height does not show that coarse to fine is a bad idea. And our maps are plain averages of a tiny picture, written by a tiny network. VAR’s learned tokenizer, its size and its training are all missing, and its published results (section 11) show that parallel maps can work well.</Prose>
<H3>{"Passes and arithmetic"}</H3>
<Prose>For a 16 × 16 grid VAR uses maps with 1, 2, 3, 4, 5, 6, 8, 10, 13 and 16 tokens per side.</Prose>
<Program file="counting.py" />
<Output file="counting.py" />
<Prose>That is ten passes instead of 256, though for 680 tokens instead of 256. The paper puts the total work at the order of <M>{"n^4"}</M> for an <M>{"n\\times n"}</M> grid, against <M>{"n^6"}</M> row by row. Its proof counts a row-by-row model that recomputes everything at each step. With a cache, row by row also needs only the order of <M>{"n^4"}</M> pairs, and in this example fewer than VAR: 32,896 against 286,434. What VAR saves is waiting. A processor that handles many tokens at once is idle most of the time when they arrive one by one.</Prose>
<Prose>In its ablation the paper goes from a row-by-row baseline with an FID of 18.65 and 227 million weights to VAR with 5.22 and 207 million, at about 1/77 of the baseline’s running time. The step changes tokenizer, order and parallel drawing together, so it does not say which of them helped. Early mistakes are a known weakness: training always shows the true coarser maps, while sampling builds on its own. Infinity (Han and colleagues, 2024) flips some bits of the coarser maps during training to teach repair.</Prose>
<FlowCheck prompt="VAR needs no causal mask when it samples with a cache. Why not?"><Prose>Finer maps do not exist yet, so there is nothing forbidden to read. The mask is needed in training, where all maps are fed in at once.</Prose></FlowCheck>

<H2>{"10. Sampling settings and what they trade"}</H2>
<Prose>A trained model leaves freedom in how to draw from its bars. The <a href={llm('decoding-strategies-greedy-beam-top-k-top-p-temperature', '#4-temperature-changes-odds-not-rank')}>decoding lesson</a> derives the tools for text: <strong>temperature</strong> <M>{"T"}</M> divides the logits before the softmax, so <M>{"T<1"}</M> sharpens the bars, and <strong>top-k</strong> drops all but the <M>{"k"}</M> tallest.</Prose>
<Prose>Cooling every step is not the same as cooling the model over whole pictures. Part 4 of <Id>chain_rule.py</Id> has a small case. Pixel a is 0 with probability 0.6, followed by three equally likely choices; or it is 1, with one choice. The likeliest single picture starts with 1 and has probability 0.4. Yet the likeliest first step is 0, so always taking the tallest bar ends at a picture with probability 0.2. The steps cannot see how many ways lie ahead.</Prose>
<Prose>Part 2 of the output in section 6 measures the trade for the two-stack network with the two numbers of section 9: how many samples are clearly a digit, and how many test digits have a sample close by.</Prose>
<TradeFigure />
<Prose>Cooling from 1 to 0.6 raises the sure share from 0.59 to 0.71 and lowers coverage from 0.89 to 0.85. Cooling on to 0.4 loses coverage (0.69) without gaining clarity (0.68). Heating to 1.2 worsens both. Top-5 raised the sure share to 0.72 with no measurable loss of coverage (0.91), while top-2 left only 0.58 covered. Three seeds and 271 samples each are enough for these large steps, not to choose between neighbouring settings.</Prose>
<Prose>Always taking the likeliest level gives one picture, the same every time. The network prices it at 1.09 bits per pixel, far below the 1.74 that real test digits cost it (section 5). A very probable picture need not be a typical one.</Prose>
<SamplesFigure />
<H3>{"Guidance with logits"}</H3>
<Prose>To ask for a class, train with the label in the start slot and hide it now and then. That one network gives the bars with and without the label, and <a href={gm('classifier-free-guidance-cfg', '#3-guidance-without-a-classifier')}>classifier-free guidance</a> carries over from diffusion with logits in place of noise predictions:</Prose>
<Equation label="Guidance on logits">{"\\ell=\\ell_{\\text{free}}+w\\,(\\ell_{\\text{class}}-\\ell_{\\text{free}})."}</Equation>
<Prose>With <M>{"w=1"}</M> it is the plain class model; larger values exaggerate what the label changes, at the price of a second network evaluation in every pass.</Prose>
<GuidedFigure />
<Table caption="Class model, 27 samples of each digit from each of three seeds" headings={['Weight', 'Classified as the digit asked for', 'Sure', 'Covered', 'Distance within a class']} rows={[
['1', '0.96', '0.86', '0.93', '0.272'], ['1.5', '0.99', '0.95', '0.89', '0.249'], ['2', '0.99', '0.97', '0.77', '0.236'], ['3', '0.98', '0.98', '0.62', '0.223'], ['5', '0.96', '0.97', '0.45', '0.209'], ['real test digits', '0.98', '0.77', '—', '0.285'],
]} />
<Prose>A little guidance fixes most wrong digits. More of it does not raise the first measure and lifts the second only from 0.95 to about 0.98, while the pictures of a class grow alike and coverage halves. Note the “sure” column: guided samples pass the classifier more often than real digits do. So a high score here does not mean “closer to real”: the real digits include more doubtful ones.</Prose>
<Prose>The label helps before any guidance, too. The class model costs 1.778 bits per pixel against 1.862 without labels, 5.4 bits per digit. A label with ten values can tell a perfect model at most <M>{"\\log_2 10=3.3"}</M> bits, so the label’s information alone cannot explain the gain. Training with labels, hidden now and then, also gave a better model of the pictures: when the class model is not told the label and its ten answers are averaged, it still costs only 1.827.</Prose>
<Prose>At scale the same dials decide the published scores. In VAR’s ablation, sampling from the 600 likeliest codes moves the FID from 4.95 to 4.64, and guidance of 2.0 to 3.60, without a larger model. LlamaGen reports that its large model’s FID was best near a weight of 2 and worsened beyond, as precision rose and recall fell. So when two papers’ scores are compared, compare the sampling settings too.</Prose>

<H2>{"11. Beside diffusion"}</H2>
<Prose>Both families build a picture in many network passes. They differ in what a pass settles. An autoregressive pass fixes some tokens for good. A <a href={gm('denoising-diffusion-probabilistic-models-ddpm', '#9-why-so-many-steps')}>diffusion</a> pass revises the whole picture a little.</Prose>
<Table caption="What each family gives and asks for" headings={['Question', 'Autoregressive', 'Diffusion']} rows={[
['Likelihood', 'exact, for the chosen tokens and order', 'a bound, or an estimate through its probability-flow equation'],
['Passes per picture', 'fixed by the design: one per token, or one per map', 'chosen after training, trading quality for speed'],
['Can a later pass correct an earlier one?', 'not in the basic form', 'yes, every pass revises everything'],
['Values', 'discrete in the basic form; needs a tokenizer for large pictures', 'continuous; large models use a tokenizer too'],
['Filling a gap in the middle', 'only if the order puts it last', 'any region, with extra care at the border'],
]} />
<Prose>The next table shows published results on one task, class labels to 256 × 256 ImageNet pictures.</Prose>
<Table caption="Reported results on ImageNet at 256 × 256 (FID: lower is better)" headings={['Model', 'Passes', 'Weights', 'FID', 'Reported by']} rows={[
['VQGAN, row by row', '256', '1.4 billion', '15.78', 'VAR paper, Table 1'],
['LlamaGen-3B, row by row', '256', 'about 3 billion', '2.18', 'LlamaGen paper'],
['VAR-d30, map by map', '10', '2.0 billion', '1.92', 'VAR paper, Table 1'],
['DiT-XL/2, diffusion', '250', '0.68 billion', '2.27', 'VAR paper, Table 1'],
]} />
<Prose>Read it as a list, not a race. The models differ in size, tokenizer, training length and guidance, and each group tuned its own. VAR’s code repository lists 1.97 for the same model. The weights matter: the diffusion model is a third of VAR’s size. Its 250 passes are also a setting, and fewer are possible. The table does show that row by row with a strong tokenizer and tuned guidance comes close to diffusion on this score, and that ten passes can be enough.</Prose>
<Prose>The border between the families is thin. MAR (Li and colleagues, 2024) writes tokens in random order and gives each token a small diffusion model for its continuous value, so it needs no table of codes. <a href={gm('discrete-masked-diffusion-d3pm-mdlm-llada')}>Masked diffusion</a> fills in discrete tokens in any order. An order, a choice of token, and a way to draw one token are separate decisions, and they can be mixed.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice with other data"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A day of weather in two orders — core"}</H3>
<Prose>Morning, afternoon and night are each dry (0) or wet (1). Only four days occur: 110 with probability 0.3, 111 with 0.2, 011 with 0.1 and 000 with 0.4. Compute the probability of 110 by the chain rule, forwards and backwards in time. Then go backwards with a memory of one step only. What does that model give the day 111, whose true probability is 0.2?</Prose>
<details><summary>Hint</summary><Prose>Backwards, start with the probability that the night is dry. With a memory of one, the morning sees only the afternoon.</Prose></details>
<details><summary>Solution</summary><Prose>Forwards: <M>{"P(1)=0.5"}</M>, the afternoon is then wet for certain, and the night is dry with <M>{"0.3/0.5=0.6"}</M>: product 0.3. Backwards: a dry night has probability 0.7, a wet afternoon given that <M>{"0.3/0.7=0.429"}</M>, and a wet morning is then certain: again 0.3. With one step of memory, 111 gets <M>{"0.3\\times1\\times(0.5/0.6)=0.25"}</M>. The morning forgot that the night was wet, which makes a dry morning more likely.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A larger kernel — core"}</H3>
<Prose>A network starts with a 5 × 5 convolution under mask A, followed by two 5 × 5 layers under mask B. How many weights of one kernel does each mask keep? How far up, left and right can the last output see? Which column is the furthest right that it can see one row up?</Prose>
<details><summary>Hint</summary><Prose>One 5 × 5 kernel reaches two rows up and, from there, two columns to each side. In its own row it cannot go right at all.</Prose></details>
<details><summary>Solution</summary><Prose>Mask A keeps two full rows and two cells: 12 of 25. Mask B keeps 13. Three layers reach 6 rows up and 6 columns to the left. To the right, each layer that goes up one or two rows can also move up to two columns, so 6 columns are possible when at least three rows up. One row up, only one layer can have moved up, so the furthest is 2 columns to the right. The blind spot is there again, with a flatter slope.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Three reports — core"}</H3>
<Prose>A model of 64 × 64 colour pictures with 256 levels has a test cost of 25,000 nats per picture. What is that in bits per dimension, and how large would an ideally compressed picture be? A colleague’s flow reports 2.99 bits per dimension on dequantised pixels, and another’s VAE has a bound of 2.90. Which statements about whole-number pictures can you make?</Prose>
<details><summary>Hint</summary><Prose>There are 12,288 values. Ask of each number whether the true cost could be lower.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"25000/(12288\\times0.6931)=2.935"}</M> bits per dimension, and <M>{"25000/0.6931/8=4508"}</M> bytes, against 12,288 uncompressed. The flow’s and the VAE’s numbers are upper bounds on their costs for whole-number pictures. The VAE costs at most 2.90, so it beats the first model on this test set. The flow costs at most 2.99, which leaves open whether it is better or worse than 2.935.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Find the leak in a sound model — core, code"}</H3>
<Prose>A network predicts each sample of a sound from earlier ones. It stacks causal convolutions that read two values each: the current one and the one 1, then 2, then 4 steps back. Its training loss is suspiciously low. Write a test that lists which inputs the output at time <M>{"t"}</M> depends on. Repair the network, then extend it to read 64 past samples.</Prose>
<details><summary>Hint</summary><Prose>The gradient of one output with respect to the input is zero wherever the output does not look. Which mask of section 3 is missing?</Prose></details>
<details><summary>Solution</summary><Program file="audio_receptive_field.py" /><Output file="audio_receptive_field.py" /><Prose>The first layer is of kind B: the output reads its own target. Shifting the input by one step makes it kind A, and the three layers then read the last 8 samples. Doubling the gap at every layer reaches 64 with six layers.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A deeper pyramid — core"}</H3>
<Prose>A next-scale model writes maps with 1, 2, 4, 8, 16 and 32 tokens per side. Compare it with writing the 32 × 32 grid row by row: tokens, passes, and attention pairs with a cache, if each token reads all coarser maps and its own. Which model would you expect to be faster on a processor that handles one token at a time?</Prose>
<details><summary>Hint</summary><Prose>With a cache, a map of <M>{"s^2"}</M> tokens costs <M>{"s^2"}</M> times the number of tokens up to and including it.</Prose></details>
<details><summary>Solution</summary><Prose>The pyramid has 1,365 tokens in 6 passes, the rows 1,024 tokens in 1,024 passes. With a cache the pyramid needs 1,490,853 pairs and the rows <M>{"1024\\times1025/2=524{,}800"}</M>. On a processor without parallel work the rows would be faster. The pyramid wins only if a pass over many tokens takes much less time than handling them in turn.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. One guided step — core"}</H3>
<Prose>At one step the bars without a class are 0.5, 0.3, 0.2 and with the class 0.4, 0.2, 0.4. Compute the guided bars for <M>{"w=3"}</M>. Which token gained, and why is it not enough that a token is likely under the class?</Prose>
<details><summary>Hint</summary><Prose>Adding logits multiplies probabilities: the guided bar is proportional to <M>{"p_{\\text{free}}(p_{\\text{class}}/p_{\\text{free}})^3"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The products are 0.256, 0.0889 and 1.6, so the bars are 0.132, 0.046 and 0.823. The first and third tokens are equally likely under the class, but only the third became <em>more</em> likely because of it. Guidance rewards the ratio, not the probability, so it pushes towards what is typical of the class and rare elsewhere.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Choose a design — deeper"}</H3>
<Prose>Pick a token, an order and a way to draw for each job. (a) Lossless compression of 16-level medical scans. (b) Interactive previews in under a second at 512 × 512. (c) Repairing a scratch across the middle of a photograph. (d) A model that must continue a sentence with a picture and then with more text.</Prose>
<details><summary>Hint</summary><Prose>Ask what must be exact, what must be quick, and what is already known when writing starts.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Pixels as tokens with an exact cost, since a learned tokenizer loses detail. Decoding is as slow as sampling, which has to be acceptable. (b) Learned tokens and few passes: map by map, or a diffusion model with few steps. (c) An order that puts the scratch last: a model trained with random orders, masked diffusion or diffusion. Row by row would ignore everything below the scratch. (d) Learned codes in one token sequence with the text, written one by one, which is simplest to train and serve in one transformer. Other choices can be defended if they respect these constraints.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://deepgenerativemodels.github.io/notes/autoregressive/">Stanford CS236, Autoregressive models</a>. Short notes that start from logistic regressions, one per pixel, and lead to NADE. Read them after section 2.</li>
<li><a href="https://arxiv.org/abs/1606.05328">van den Oord and colleagues, Conditional Image Generation with PixelCNN Decoders</a> (2016). Eight readable pages; its Figure 1 shows the blind spot and Figure 2 one gated layer. Read it after section 4.</li>
<li><a href="https://github.com/FoundationVision/VAR">The VAR code repository</a>. After section 9, look for the list of map sizes and the attention mask in the model file.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1601.06759">van den Oord, Kalchbrenner and Kavukcuoglu (2016), Pixel Recurrent Neural Networks</a>: equations 1 and 2, section 3 (masks, PixelCNN), CIFAR-10 table.</li>
<li><a href="https://arxiv.org/abs/1606.05328">van den Oord and colleagues (2016), Conditional Image Generation with PixelCNN Decoders</a>: section 2.2 (blind spot), equation 2 (gate), CIFAR-10 table.</li>
<li><a href="https://openreview.net/forum?id=BJrFC6ceg">Salimans, Karpathy, Chen and Kingma (2017), PixelCNN++</a>: section 2.1 (logistic mixture), Table 1, section 3.4 (runs without dropout).</li>
<li><a href="https://arxiv.org/abs/1511.01844">Theis, van den Oord and Bethge (2016), A Note on the Evaluation of Generative Models</a>: the dequantisation bound.</li>
<li><a href="https://proceedings.mlr.press/v70/reed17a.html">Reed and colleagues (2017), Parallel Multiscale Autoregressive Density Estimation</a>: abstract, groups of pixels treated as independent.</li>
<li><a href="https://cdn.openai.com/papers/Generative_Pretraining_from_Pixels_V2.pdf">Chen and colleagues (2020), Generative Pretraining from Pixels, version 2</a> (PDF): section 3 (web images), section 3.2 (resolutions and palette), section 3.3 (sizes), section 4 (linear probes). The model with 6.8 billion weights and the 72.0% are in this version only, not in the ICML proceedings.</li>
<li><a href="https://arxiv.org/abs/2012.09841">Esser, Rombach and Ommer (2021), Taming Transformers for High-Resolution Image Synthesis</a>: section 3 and appendix F (orders).</li>
<li><a href="https://arxiv.org/abs/2206.10789">Yu and colleagues (2022), Parti</a>, and <a href="https://arxiv.org/abs/2406.06525">Sun and colleagues (2024), LlamaGen</a>: tokenizers, sizes and FID tables.</li>
<li><a href="https://arxiv.org/abs/2404.02905">Tian and colleagues (2024), Visual Autoregressive Modeling</a>: section 3 (next-scale prediction), Tables 1 and 3, appendix B (operation counts).</li>
<li><a href="https://arxiv.org/abs/2412.04431">Han and colleagues (2024), Infinity</a>, <a href="https://arxiv.org/abs/2406.11838">Li and colleagues (2024), MAR</a>, and <a href="https://arxiv.org/abs/2411.00776">Yu and colleagues (2024), RAR</a>: later variants.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">Alpaydin and Kaynak, Optical Recognition of Handwritten Digits</a>, UCI Machine Learning Repository, CC BY 4.0. <a href="/learn-code/ar-image/data-provenance.md">About the data</a> and <a href="/learn-code/ar-image/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: the chain rule turns a picture into a list of predictions, and any fixed order makes it exact. Masks let one network make all predictions at once for scoring, but sampling still goes step by step. On the digits, two stacks of masked convolutions cost 1.738 bits per pixel, against 2.415 for separate histograms; the 1.738 belongs to a design that was changed after a first test result. Larger pictures need fewer, richer tokens: a palette, learned codes, or whole maps. Drawing many tokens together saves passes and assumes that they are independent given what came before. In our small test on plain pixels that assumption hardly showed in the bits, but it showed clearly in the pictures. On maps it showed in both.</Prose>
<Prose>You have the essentials if you can, without the page: factorise a small picture in two orders and say what goes wrong without one; place masks A and B and test them; draw the blind spot and explain the one-way arrow that removes it; turn nats into bits per dimension and name what the number may be compared with; count passes and pairs for a grid of tokens; and say what a model that draws several tokens at once assumes.</Prose>
<Prose>Related lessons go on from here. The <a href={vq()}>VQ-VAE lesson</a> builds the learned codes. <a href={gm('latent-diffusion-stable-diffusion', '#2-two-stages-compress-once-then-diffuse')}>Latent diffusion</a> uses the same two stages with a diffusion model in the second. <a href={flows()}>Normalizing flows</a> give an exact density without an order, and <a href={metrics()}>evaluation metrics</a> explains the scores in section 11.</Prose></section>

</div> };
