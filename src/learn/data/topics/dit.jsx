import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BlocksFigure, JointFigure, PipelineFigure, PositionFigure, SamplesFigure } from '../../components/lesson-labs/dit-reading-flow/DtFigures.jsx';
import { BlockLab, CompareLab, ConditioningLab, PatchLab, ScalingLab } from '../../components/lesson-labs/dit-reading-flow/DtLabs.jsx';
import { Table } from '../../components/lesson-labs/dit-reading-flow/DtShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/dit/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gen = (id, hash = '') => lesson(id, 'generative-models', hash);
const deep = (id, hash = '') => lesson(id, 'deep-learning-fundamentals', hash);
const ldm = (hash = '') => gen('latent-diffusion-stable-diffusion', hash);
const ddpm = (hash = '') => gen('denoising-diffusion-probabilistic-models-ddpm', hash);
const ddim = (hash = '') => gen('diffusion-forward-reverse-processes-ddim-sampling', hash);
const cfg = (hash = '') => gen('classifier-free-guidance-cfg', hash);
const flows = (hash = '') => gen('rectified-flow-flow-matching', hash);
const controlnet = gen('controllable-generation-controlnet-ip-adapter-t2i-adapter');
const rae = gen('representation-autoencoders-rae-for-diffusion-latents');
const metrics = gen('evaluation-metrics-for-generative-models-fid-is-clip-score');
const attention = (hash = '') => deep('self-attention-multi-head-attention', hash);
const blockLesson = (hash = '') => deep('transformer-block-architecture', hash);
const positions = deep('positional-encodings-sinusoidal-learned-rope-alibi', '#2-add-a-position-vector-learned-and-sinusoidal-encodings');
const vit = deep('vision-transformers-vit-deit-swin-dinov2', '#1-turn-an-image-into-a-sequence-without-losing-the-meaning-of-its-axes');
const crossArch = (hash = '') => deep('interleaved-cross-attention-architectures', hash);

export const sections = [["1-cut-the-noisy-grid-into-tokens","1. Cut the noisy grid into tokens"],["2-patch-size-sets-the-token-count-and-the-cost","2. Patch size sets the token count and the cost"],["3-give-every-token-its-place","3. Give every token its place"],["4-four-ways-to-tell-the-blocks-the-step-and-the-class","4. Four ways to tell the blocks the step and the class"],["5-adaln-zero-every-block-starts-as-the-identity","5. adaLN-Zero: every block starts as the identity"],["6-from-tokens-back-to-noise-and-variance","6. From tokens back to noise and variance"],["7-the-transformer-against-the-convolution","7. The transformer against the convolution"],["8-what-the-seeds-say-about-the-four-blocks","8. What the seeds say about the four blocks"],["9-the-scaling-result-and-its-conditions","9. The scaling result and its conditions"],["10-mmdit-text-and-image-tokens-in-one-attention","10. MMDiT: text and image tokens in one attention"],["11-deeper-costs-variants-and-where-the-design-went","11. Deeper: costs, variants and where the design went"],["12-practice","12. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'DiT (Diffusion Transformers)', readTime: '~90 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="dt-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites={<>From <a href={ddpm('#6-the-training-loss-and-the-bound-behind-it')}>DDPM</a>: the forward shortcut and the simple loss. From <a href={ddim('#4-sampling-with-fewer-steps')}>DDIM</a>: deterministic sampling in tens of steps. From <a href={ldm('#1-what-one-network-call-costs')}>Latent Diffusion</a>: why diffusion runs on a small latent grid, and how multiply-adds are counted. From <a href={attention('#2-compute-one-complete-attention-head')}>Self-Attention</a> and <a href={blockLesson('#5-follow-a-complete-block-and-implement-it')}>Transformer Block Architecture</a>: queries, keys and values, layer norm, the MLP and the residual additions.</>}>Replace a diffusion model’s convolutional noise predictor with a transformer: cut the noisy grid into tokens, tell every block the noise step and the class through its layer norms, start every block as the identity, turn tokens back into noise, and see what more compute buys, first on digits and then in the published results.</LessonIntro>
<Prose opening="exploration">The patch lab and the block lab compute in your browser. Two more labs read results saved by the lesson’s programs, which train small networks on 8 × 8 handwritten digits with a laptop CPU, and one plots the twelve models of the DiT paper’s own table. No published DiT weights are run.</Prose>
<Prose opening="route">First pass: sections 1–7, section 9 and practice 1–4. Section 8 repeats the paper’s comparison of conditioning methods at toy size and shows how little three seeds can settle. Sections 10–11 and practice 5–6 go deeper.</Prose>

<Prose>A diffusion model asks one question over and over: here is a noisy grid of numbers and the noise step it is at; which part of it is noise? In the <a href={ddpm('#10-real-data-handwritten-digits')}>DDPM</a> and <a href={ldm('#6-pixels-against-latents-at-equal-compute')}>latent diffusion</a> lessons, and in Stable Diffusion, a convolutional network answers it. Nothing in the loss asks for convolutions. Any network that takes a grid and a step, and returns a grid of the same shape, will do.</Prose>
<Prose>In 2022 William Peebles and Saining Xie tried the plainest alternative: a standard transformer, changed as little as possible. Their <strong>diffusion transformer</strong>, or <strong>DiT</strong>, treats a noisy latent the way a language model treats a sentence, and the paper’s central finding is about size: the more multiply-adds they gave it, by making the network larger or the tokens finer, the better its samples scored. Stable Diffusion 3 and OpenAI’s Sora are both described by their makers as built on diffusion transformers. This lesson builds one that fits the digits.</Prose>
<Prose>Here is the whole network, from top to bottom, working on a real noisy digit. Look first at what goes in and what comes out: a grid, and a grid of the same shape.</Prose>
<PipelineFigure />
<Prose>The noisy digit is cut into 16 patches. A linear map turns each patch into a <strong>token</strong>, a row of 64 numbers, and a code for the patch’s place is added. Four transformer blocks revise the 16 tokens; the noise step <M>{"t"}</M> and the wanted class <M>{"y"}</M> enter each of them. A last norm and linear map turn every token into the noise of its own patch, and the patches go back to their places. Sections 1–6 take these parts in order. Published DiTs do the same to the latent of an autoencoder instead of to pixels; a grid is a grid, and the digits are small enough to need no autoencoder.</Prose>

<H2>{"1. Cut the noisy grid into tokens"}</H2>
<Prose>A transformer reads a list of vectors, so the grid has to become a list. Cut it into squares of <M>{"p"}</M> by <M>{"p"}</M> positions, called <strong>patches</strong>, and write out the numbers of each square as one row. That is <strong>patchifying</strong>, the same first step as in a <a href={vit}>vision transformer</a>. For a 4 × 4 grid holding the numbers 1 to 16 and <M>{"p=2"}</M>:</Prose>
<Equation>{"\\begin{aligned}&\\begin{bmatrix}1&2&3&4\\\\5&6&7&8\\\\9&10&11&12\\\\13&14&15&16\\end{bmatrix}\\\\[4pt] &\\to\\;\\begin{bmatrix}1&2&5&6\\\\3&4&7&8\\\\9&10&13&14\\\\11&12&15&16\\end{bmatrix}\\end{aligned}"}</Equation>
<Prose>Each row of the second table is one patch. Its four numbers were neighbours in the grid: 1 and 5 sit in the same column. For a grid with <M>{"C"}</M> channels, side <M>{"I"}</M> and patch side <M>{"p"}</M>, there are</Prose>
<Equation>{"N=\\Big(\\frac Ip\\Big)^2\\text{ tokens of }C\\,p^2\\text{ numbers.}"}</Equation>
<Prose>No number is lost or changed: <M>{"N\\times Cp^2=C\\,I^2"}</M>, the size of the grid. The paper’s latent for a 256 × 256 image has <M>{"I=32"}</M> and <M>{"C=4"}</M>, so <M>{"p=2"}</M> gives 256 tokens of 16 numbers. A learned linear map, the same for every patch, then takes the <M>{"Cp^2"}</M> numbers to the network’s width <M>{"d"}</M>. From here on, every token has <M>{"d"}</M> numbers whatever the patch size was.</Prose>
<Prose>Why not simply make every position a token? Because the number of tokens decides what the network costs. The lab cuts one digit, without noise so that you can see it, at four patch sizes. Before you press p = 1, guess how many tokens there will be and how many pairs of tokens attention will compare.</Prose>
<PatchLab />
<Prose>With <M>{"p=8"}</M> the whole digit is a single token and attention has nothing to compare. With <M>{"p=1"}</M> every pixel can ask every other pixel, 4,096 pairs in each head, for about 4 times the price of <M>{"p=2"}</M>.</Prose>

<H2>{"2. Patch size sets the token count and the cost"}</H2>
<Prose>Count one block’s <a href={ldm('#1-what-one-network-call-costs')}>multiply-adds</a> for <M>{"N"}</M> tokens of width <M>{"d"}</M>. The query, key, value and output maps each multiply every token by a <M>{"d\\times d"}</M> matrix: <M>{"4Nd^2"}</M>. The MLP goes from <M>{"d"}</M> to <M>{"4d"}</M> and back: <M>{"8Nd^2"}</M>. Comparing all pairs of tokens costs <M>{"N^2d"}</M>, and mixing the values with the resulting weights another <M>{"N^2d"}</M>. Together:</Prose>
<Equation>{"\\underbrace{12\\,N d^2}_{\\text{every token by itself}}+\\underbrace{2\\,N^2 d}_{\\text{all pairs of tokens}}"}</Equation>
<Prose>Halving <M>{"p"}</M> multiplies <M>{"N"}</M> by 4, so the first term grows 4 times and the second 16 times. Which one matters? They are equal when <M>{"N=6d"}</M>. DiT-XL, the paper’s largest network, has <M>{"d=1152"}</M> and 256 tokens at <M>{"p=2"}</M>, far below 6,912: the pair term is under 4% of its cost. For these networks “halve the patch, pay four times” is close to the truth.</Prose>
<Prose><Id>{"patch_count.py"}</Id> runs the 4 × 4 example and then applies the count, plus the small maps outside the blocks, to this lesson’s network and to all twelve models of the paper.</Prose>
<Program file="patch_count.py" />
<Output file="patch-count-output.txt">{`a 4 x 4 grid with one channel:
     1   2   3   4
     5   6   7   8
     9  10  11  12
    13  14  15  16
patchified with p = 2:
   token 1: [1, 2, 5, 6]
   token 2: [3, 4, 7, 8]
   token 3: [9, 10, 13, 14]
   token 4: [11, 12, 15, 16]
unpatchify gives the grid back: True

the lesson's network on an 8 x 8 digit (width 64, 4 blocks, adaLN-Zero)
  p   tokens   numbers per token   million multiply-adds per call
  4        4                  16                             0.91
  2       16                   4                             3.40
  1       64                   1                            14.80

the same count for the paper's models: a 32 x 32 x 4 latent, 8 output channels (noise and variance)
  model    width  blocks  tokens   counted, billion   paper's Gflops
  DiT-S/8    384      12      16               0.36             0.36
  DiT-S/4    384      12      64               1.41             1.41
  DiT-S/2    384      12     256               6.06             6.06
  DiT-B/8    768      12      16               1.42             1.42
  DiT-B/4    768      12      64               5.57             5.56
  DiT-B/2    768      12     256              23.01            23.01
  DiT-L/8   1024      24      16               5.01             5.01
  DiT-L/4   1024      24      64              19.70            19.70
  DiT-L/2   1024      24     256              80.70            80.71
  DiT-XL/8  1152      28      16               7.39             7.39
  DiT-XL/4  1152      28      64              29.04            29.05
  DiT-XL/2  1152      28     256             118.62           118.64`}</Output>
<Prose>The formula reproduces the paper’s column to within 0.02 billion, which settles a question of units: what the paper calls Gflops are billions of <em>multiply-adds</em> per call. The patch size barely changes the number of weights, since only the first and last linear maps depend on it. So a DiT has two separate dials. Width and depth change the network; the patch size changes how much work the same network does.</Prose>
<FlowCheck prompt="An image twice as wide and twice as high gives a latent with twice the side. With the same patch size, what happens to the number of tokens and to the two terms of the cost?">
<Prose>Four times the tokens: 4 times the first term and 16 times the second, just as if the patch side had been halved. The paper’s DiT-XL/2 rises from 118.64 billion multiply-adds at 256 × 256 to 524.60 billion at 512 × 512, 4.4 times: at 1,024 tokens the pair term has started to show.</Prose>
</FlowCheck>

<H2>{"3. Give every token its place"}</H2>
<Prose>Attention does not know where its tokens came from. It compares contents, so if you shuffle the tokens, it returns the same results, shuffled. For a noise predictor that is a serious gap: a bright patch means something different at the top of a digit than in the middle.</Prose>
<Prose>The repair is the one the <a href={positions}>positional encodings lesson</a> explains: add to each token a vector that depends only on its place. DiT uses the fixed sines and cosines of vision transformers, in two dimensions. Half of the code’s numbers describe the patch’s row and half its column. With <M>{"q=d/4"}</M> rates, the half for row <M>{"r"}</M> is</Prose>
<Equation>{"\\begin{aligned}&\\big(\\sin(r\\,\\omega_i),\\;\\cos(r\\,\\omega_i)\\big)_{i=0}^{q-1},\\\\ &\\omega_i=10000^{-i/q},\\end{aligned}"}</Equation>
<Prose>and the column’s half has the same form. The drawing compares one patch’s code with those of all sixteen: the outlined patch in row 2, column 2. Look at how the numbers fall as you move away from it.</Prose>
<PositionFigure />
<Prose>Neighbours have the most similar codes, and moving one row changes the similarity exactly as much as moving one column. That is a start for a network that has to learn which patches belong together. What happens without the codes? The lesson trains the same network both ways.</Prose>
<SamplesFigure />
<Prose>With the codes, 2,000 training steps are enough for recognisable, if rough, digits. Without them, the network produces believable 2 × 2 patches, light and dark in sensible amounts, and scatters them. It has no way to know which patch belongs at the top. Section 8’s table puts numbers on this gap, and its last two lines check the claim about shuffling directly.</Prose>

<H2>{"4. Four ways to tell the blocks the step and the class"}</H2>
<Prose>The network must know how noisy its input is, and which class to draw. Both start as single numbers. The step <M>{"t"}</M> becomes a few sines and cosines and then goes through a small MLP; the class <M>{"y"}</M> picks a row of a learned table. The result is two vectors of width <M>{"d"}</M>. How should they reach the tokens? The paper tried four blocks. Follow the blue parts in each drawing, from top to bottom.</Prose>
<BlocksFigure />
<Prose><strong>In-context conditioning</strong> puts the two vectors into the list as two more tokens. The blocks stay ordinary transformer blocks, the image tokens read the extra ones through self-attention, and the two are dropped after the last block.</Prose>
<Prose><strong>Cross-attention</strong> keeps the two vectors in a list of their own and adds a layer to every block in which the image tokens ask questions of that list, as <a href={crossArch('#1-a-query-reads-a-memory')}>a query reads a memory</a> and as <a href={ldm('#7-conditioning-by-cross-attention')}>Stable Diffusion’s U-Net reads its prompt</a>.</Prose>
<Prose><strong>Adaptive layer norm</strong>, or <strong>adaLN</strong>, uses no attention at all. A <a href={blockLesson('#3-what-the-normalizer-actually-normalizes')}>layer norm</a> usually ends with a learned scale and shift, fixed after training. adaLN computes them from the condition instead. With <M>{"c"}</M> the sum of the two vectors, a linear map of <M>{"c"}</M> gives a scale <M>{"\\gamma"}</M> and a shift <M>{"\\beta"}</M> for each norm, and the branch reads</Prose>
<Equation>{"\\tilde h=\\operatorname{norm}(h)\\odot(1+\\gamma(c))+\\beta(c)"}</Equation>
<Prose>instead of <M>{"h"}</M>. Here <M>{"\\odot"}</M> multiplies feature by feature, and the 1 means that zero outputs leave the normalised token alone. (In diffusion lessons <M>{"\\alpha_t"}</M> and <M>{"\\beta_t"}</M> name the noise schedule. In this lesson <M>{"\\alpha"}</M>, <M>{"\\beta"}</M> and <M>{"\\gamma"}</M> without a subscript are the numbers of a block.) Notice what adaLN cannot do: every token of the image gets the <em>same</em> <M>{"\\gamma"}</M> and <M>{"\\beta"}</M>. That suits a step or a class, which concern the whole image. A sentence such as “a red cube left of a blue ball” has to reach different places differently, and section 10 returns to that.</Prose>
<Prose><strong>adaLN-Zero</strong> adds a third output, a <strong>gate</strong> <M>{"\\alpha(c)"}</M> that multiplies each branch just before it is added back, and starts all of these outputs at zero. Section 5 works through what that does.</Prose>
<Prose>The paper compared the four in its largest network, DiT-XL/2, on class-labelled ImageNet at 256 × 256, after 400,000 training steps. FID measures how far the statistics of 50,000 samples are from those of real images; lower is better.</Prose>
<Table caption="Four conditioning blocks in DiT-XL/2 (Peebles and Xie, Table 4)" headings={['Block', 'Billion multiply-adds', 'Million weights', 'FID-50K']} rows={[['in-context', '119.37', '449', '35.24'], ['cross-attention', '137.62', '598', '26.14'], ['adaLN', '118.56', '600', '25.21'], ['adaLN-Zero', '118.64', '675', '19.47']]} />
<Prose>adaLN-Zero scored best while costing almost nothing extra in compute, and every later DiT in the paper uses it. The middle two rows also hold a warning: cross-attention and adaLN are 0.93 apart, and the table reports one training run of each.</Prose>

<H2>{"5. adaLN-Zero: every block starts as the identity"}</H2>
<Prose>A deep network starts with random weights, so each block at first adds random numbers to what it was given, and the next block builds on that. adaLN-Zero removes this. One gated step of a block, with <M>{"F"}</M> standing for the attention or the MLP, is</Prose>
<Equation>{"\\begin{aligned}h_{\\text{out}}&=h+\\alpha(c)\\odot F(\\tilde h),\\\\ \\tilde h&=\\operatorname{norm}(h)\\odot(1+\\gamma(c))+\\beta(c).\\end{aligned}"}</Equation>
<Prose>All three, <M>{"\\alpha"}</M>, <M>{"\\beta"}</M> and <M>{"\\gamma"}</M>, come from one linear map of <M>{"c"}</M>. Set that map’s weights and biases to zero. Then <M>{"\\alpha=0"}</M> for every condition, and <M>{"h_{\\text{out}}=h"}</M> exactly, whatever <M>{"F"}</M> is.</Prose>
<Prose>Work it with four numbers. Take the token <M>{"h=(3,3,-1,-1)"}</M> and, in place of a real attention or MLP, a toy branch that swaps the two halves and doubles them: <M>{"F(u)=(2u_3,2u_4,2u_1,2u_2)"}</M>.</Prose>
<ol><li>Normalise. The mean of the four features is 1 and their standard deviation is 2, so <M>{"\\operatorname{norm}(h)=(1,1,-1,-1)"}</M>.</li>
<li>At the start, <M>{"\\gamma=\\beta=\\alpha=0"}</M>. The branch gives <M>{"F=(-2,-2,2,2)"}</M>, the gate multiplies it by 0, and the token leaves as it came: <M>{"(3,3,-1,-1)"}</M>.</li>
<li>Without a gate, as in plain adaLN, the same zeros give <M>{"h+F=(1,1,1,1)"}</M>. The untrained branch has overwritten the token.</li>
<li>Later in training, some condition might give <M>{"\\gamma=(0.5,0,0,0)"}</M>, <M>{"\\beta=(0,0,1,0)"}</M> and <M>{"\\alpha=(0.1,0.1,0,0.5)"}</M>. Then <M>{"\\tilde h=(1.5,1,0,-1)"}</M>, <M>{"F=(0,-2,3,2)"}</M>, and the token leaves as <M>{"(3,\\,2.8,\\,-1,\\,0)"}</M>. The branch’s largest output, 3, is shut out by its gate of 0.</li></ol>
<Prose>In the lab the token and the toy branch are the same, but one <M>{"\\alpha"}</M>, one <M>{"\\gamma"}</M> and one <M>{"\\beta"}</M> serve all four features. The gate starts at 0. Move <M>{"\\gamma"}</M> and <M>{"\\beta"}</M> first and watch the last row; then open the gate.</Prose>
<BlockLab />
<Prose>If the gate multiplies everything by zero, how does the block ever learn? Look at the gradients. Write <M>{"g"}</M> for the gradient of the loss at the step’s output. For the gate it is</Prose>
<Equation>{"\\frac{\\partial\\mathcal L}{\\partial\\alpha}=g\\odot F(\\tilde h),"}</Equation>
<Prose>which is not zero when <M>{"\\alpha=0"}</M>: the gate can feel whether letting the branch through would help. Everything inside the branch receives a gradient multiplied by <M>{"\\alpha"}</M>, which is zero until the gate has moved. So the gates move first and the branches after them. DiT also sets its very last linear map to zero, so the untrained network predicts zero noise everywhere; until that map moves, <M>{"g"}</M> itself is zero. <Id>{"identity_block.py"}</Id> checks the hand example, then measures the gradients in the lesson’s network during its first four training steps.</Prose>
<Program file="identity_block.py" />
<Output file="identity-block-output.txt">{`token h (3, 3, -1, -1)   normalised (1, 1, -1, -1)
all zero (adaLN-Zero at the start)
   modulated (1, 1, -1, -1)   branch (-2, -2, 2, 2)   out (3, 3, -1, -1)
the same, but no gate (adaLN)
   modulated (1, 1, -1, -1)   branch (-2, -2, 2, 2)   out (1, 1, 1, 1)
a trained-looking condition
   modulated (1.5, 1, 0, -1)   branch (0, -2, 3, 2)   out (3, 2.8, -1, 0)
adaln       fresh block of the lesson's network: largest |output - input| = 2.5952
adaln_zero  fresh block of the lesson's network: largest |output - input| = 0.0000

size of the gradient in each part at the first training steps (same 256 noisy digits each time)
step   loss           last linear map  gates, scales, shifts      attention and MLP        patch embedding         step and class
   1  1.0123                      1.7                      0                      0                      0                      0
   2  0.9882                      1.7                 0.0054                      0                 0.0085                      0
   3  0.9642                      1.7                  0.011                0.00016                  0.017                0.00064
   4  0.9402                      1.7                  0.018                0.00051                  0.024                 0.0023

parameters: 313,540, of which 99,840 (32%) map the condition to gates, scales and shifts`}</Output>
<Prose>Read the last table from top to bottom. At step 1 only the last linear map gets a gradient, and the loss is close to 1, which is what predicting “no noise” costs when the noise has variance 1. At step 2 the gates and the patch embedding join in, and at step 3 everything else. The network wakes in three stages, the last map first and the attention and MLP weights at the end. Zero is safe here only because each zeroed map receives a non-zero input; two zeroed maps directly after one another would block each other for ever.</Prose>
<Prose>The idea is older than DiT. The paper points to residual networks trained faster by starting each block’s last normalisation scale at zero, and to diffusion U-Nets that zero the last convolution of each block. A gate that starts shut is also how some vision-language models <a href={crossArch('#4-compressing-a-memory-and-opening-a-gate')}>open a cross-attention layer gradually</a>. In the paper, the zero start is worth a good deal: adaLN-Zero’s 19.47 against 25.21 for adaLN, though the gate itself, as well as its starting value, separates the two.</Prose>
<FlowCheck prompt="Someone starts the adaLN-Zero map with zero weights but sets the bias of α to 1. Is the block still the identity at the start?">
<Prose>No. The gate is then 1 for every condition, so the block adds its untrained branch in full, exactly as plain adaLN does. It is the zero gate that makes the block the identity; zero <M>{"\\gamma"}</M> and <M>{"\\beta"}</M> only make the norm ignore the condition.</Prose>
</FlowCheck>

<H2>{"6. From tokens back to noise and variance"}</H2>
<Prose>After the last block there are <M>{"N"}</M> tokens of width <M>{"d"}</M>, and the sampler needs a grid. One more norm, again with a scale and shift from <M>{"c"}</M>, and one linear map turn each token back into the numbers of its own patch. <strong>Unpatchifying</strong> then puts every patch where it came from. It must undo section 1’s order exactly, and it is worth testing: <Id>{"patch_count.py"}</Id> checks that a grid survives the round trip.</Prose>
<Prose>How many numbers per patch? To predict only the noise, <M>{"Cp^2"}</M>. The published DiT predicts <M>{"2Cp^2"}</M>: for every position a noise value <M>{"\\varepsilon_\\theta"}</M> and a second number <M>{"v"}</M> that sets the variance of the reverse step. This is the <a href={ddpm('#11-deeper-design-choices-in-practice')}>learned variance</a> of Nichol and Dhariwal, which mixes the two fixed choices on a log scale:</Prose>
<Equation>{"\\begin{aligned}\\sigma_\\theta^2(x_t,t)=\\exp\\big(&v\\log\\beta_t\\\\ &+(1-v)\\log\\tilde\\beta_t\\big).\\end{aligned}"}</Equation>
<Prose>For a latent of 32 × 32 × 4 the output is therefore 32 × 32 × 8. The noise half trains with the simple loss and the variance half with the full bound. A sampler with random steps uses both halves. A <a href={ddim('#5-a-deterministic-map-from-noise-to-data')}>deterministic DDIM sampler</a> adds no noise, so it needs only the first, and that is why this lesson’s network has no variance output. When you use a published DiT, split the output before anything else: the first <M>{"C"}</M> channels are the noise. <a href={cfg('#3-guidance-without-a-classifier')}>Classifier-free guidance</a> belongs to the noise half; the paper’s guided results apply it to only the first three of the four noise channels.</Prose>
<Prose>Here is the complete network. The four blocks of section 4 are four branches of <Id>{"DiTBlock.forward"}</Id>, and <Id>{"initialise"}</Id> holds the zeros of section 5.</Prose>
<Program file="dit_core.py" />

<H2>{"7. The transformer against the convolution"}</H2>
<Prose>Does the swap help on the digits? The opponent is the <a href={ldm('#6-pixels-against-latents-at-equal-compute')}>latent diffusion lesson’s convolutional network</a>, told the class as well: a learned vector per class is added to the step’s features, which every block reads. One call costs it 3.58 million multiply-adds, and the transformer with <M>{"p=2"}</M> 3.40 million, so equal steps mean nearly equal compute. Equal compute is not equal size. Both networks reuse their weights at every position, but the convolution does so at up to 64 pixels and the transformer at 16 tokens. For the same number of multiply-adds, the convolution therefore has far fewer weights: 61,633 against 313,540.</Prose>
<Prose>Everything else is shared: the 1,257 training digits at their full 8 × 8 pixels, the 1,000-step noise schedule, batches of 128, Adam, and an average of the weights for sampling. The learning rate cannot be shared, because each design has its own best one. <Id>{"pick_rate.py"}</Id> tries five rates per network and scores them on validation images, so that the test images stay unseen.</Prose>
<Program file="pick_rate.py" />
<Output file="pick-rate-output.txt">{`noise error on the 269 validation images after 1,000 steps, seed 0
learning rate              0.001     0.002     0.004     0.008     0.016
convolutional             0.0945    0.0889    0.0885    0.0901    0.0913
DiT, adaLN-Zero           0.1230    0.1138    0.1026    0.0989    0.1004
DiT, adaLN                0.1246    0.1182    0.1132    0.1154    0.1376
DiT, cross-attention      0.1237    0.1163    0.1110    0.1186    0.1366
DiT, in-context           0.1194    0.1124    0.1092    0.1120    0.1258`}</Output>
<Prose>The runs below use 0.004 for the convolutional network and 0.008 for the transformers with adaLN-Zero. That rate was chosen at <M>{"p=2"}</M>; <M>{"p=4"}</M> and <M>{"p=1"}</M> use it without a search of their own, so their results could improve a little. <Id>{"train_runs.py"}</Id> trains each network three times. A <strong>training seed</strong> sets the first weights, the batches and the noise. <Id>{"measure.py"}</Id> then scores the saved networks in three ways:</Prose>
<ul><li>the <strong>noise error</strong>, the mean squared error of the predicted noise on the 271 test images, with the same noise and the same 20 steps for every network;</li>
<li>the <a href={ldm('#3-stage-one-an-autoencoder-that-keeps-what-you-see')}><strong>Fréchet distance</strong></a> between 540 samples and the 540 images kept out of training, in the features of a small digit reader. It is computed as FID is, but its values cannot be compared with FID values. Each network is sampled three times with different starting noise;</li>
<li>the share of samples that a second digit reader sees as the digit asked for.</li></ul>
<Program file="train_runs.py" />
<Program file="measure.py" />
<Program file="dit_vs_conv.py" />
<Output file="dit-vs-conv-output.txt">{`real images: Frechet distance of 540 training images to the 540 held-out ones 0.59, 0.62, 0.43; right digit for 0.978 of the held-out images

network         million   parameters   steps   training      noise error on the test      Frechet distance, three seeds    right
                per call                       compute (T)   images, three seeds          (each the mean of 3 samplings)   digit
convolutional      3.58       61,633     500       0.69      0.1041  0.1019  0.0984       4.45    3.95    3.60  mean   4.00   0.178
convolutional      3.58       61,633    1000       1.37      0.0901  0.0891  0.0866       3.68    2.63    2.37  mean   2.90   0.345
convolutional      3.58       61,633    2000       2.75      0.0786  0.0788  0.0774       1.47    1.29    1.14  mean   1.30   0.645
convolutional      3.58       61,633    4000       5.50      0.0723  0.0726  0.0721       0.72    0.65    0.64  mean   0.67   0.861
                after 4000 steps, median distance from a sample to its nearest training image: 0.180, 0.177, 0.170
DiT, p = 4         0.91      315,088    1000       0.35      0.0949  0.0976  0.0961       2.04    2.29    2.26  mean   2.20   0.951
DiT, p = 4         0.91      315,088    2000       0.70      0.0837  0.0849  0.0851       1.13    1.29    1.19  mean   1.21   0.984
DiT, p = 4         0.91      315,088    4000       1.40      0.0759  0.0760  0.0762       0.79    0.77    0.74  mean   0.76   0.986
                after 4000 steps, median distance from a sample to its nearest training image: 0.133, 0.131, 0.132
DiT, p = 2         3.40      313,540     500       0.65      0.1130  0.1154  0.1164       6.87    7.99    8.13  mean   7.66   0.322
DiT, p = 2         3.40      313,540    1000       1.30      0.0931  0.0967  0.0971       3.30    4.98    4.33  mean   4.20   0.702
DiT, p = 2         3.40      313,540    2000       2.61      0.0799  0.0814  0.0808       1.79    1.36    1.28  mean   1.48   0.908
DiT, p = 2         3.40      313,540    4000       5.22      0.0720  0.0723  0.0716       0.74    0.76    0.63  mean   0.71   0.971
                after 4000 steps, median distance from a sample to its nearest training image: 0.140, 0.138, 0.141
DiT, p = 1        14.80      313,153     500       2.84      0.1052  0.1128  0.1148       5.37    7.63    6.29  mean   6.43   0.608
DiT, p = 1        14.80      313,153    1000       5.68      0.0875  0.0921  0.0967       2.35    3.35    3.16  mean   2.95   0.839
                after 1000 steps, median distance from a sample to its nearest training image: 0.188, 0.191, 0.179

the same distance for the held-out real images: 0.129
largest gap between two samplings of one trained network: 0.33
saved dit-vs-conv.json`}</Output>
<Prose>Before you compare networks, look at how far apart equal things are. Sets of 540 real training images score 0.43, 0.59 and 0.62, so a distance near 0.5 is as good as this measure can show. Sampling one network again moved its distance by up to 0.33. Another training seed moved it by up to 2.3 early in training, and by no more than 0.13 after 4,000 steps. A difference smaller than these says nothing.</Prose>
<Prose>In the lab, start with the noise error and compare the convolutional network with <M>{"p=2"}</M>, whose marks sit almost at the same compute. Then select <M>{"p=4"}</M> and switch to the Fréchet distance.</Prose>
<CompareLab />
<Prose><strong>Convolution against <M>{"p=2"}</M>.</strong> The convolutional network learns faster at first. Its noise error is lower in all three seeds at 500, 1,000 and 2,000 steps. By 4,000 steps the seeds overlap, 0.0721–0.0726 against 0.0716–0.0723, and so do the Fréchet distances, 0.64–0.72 against 0.63–0.76. One difference remains: 97% of the transformer’s samples show the digit asked for, against 86%. The two networks receive the class in different ways, so this run cannot say whether attention or the conditioning is the reason.</Prose>
<Prose><strong>Patch size.</strong> On this data the coarse patches are the bargain. With four tokens and 1.40 trillion multiply-adds of training, <M>{"p=4"}</M> reaches a Fréchet distance of 0.76, where the convolutional network and <M>{"p=2"}</M> still score 1.30 and 1.48 with about twice that compute. They draw level only with nearly four times as much. Compare at equal steps instead, and <M>{"p=2"}</M> has the lower noise error in every seed from 2,000 steps on, 0.072 against 0.076 at 4,000. But each of its steps costs 3.7 times as much. Single-pixel tokens are the poorest buy: 5.68 trillion multiply-adds pay for only 1,000 steps, and leave <M>{"p=1"}</M> at 2.95, where the convolutional network and <M>{"p=2"}</M> reach about 0.7 on a similar budget and <M>{"p=4"}</M> reached 0.76 on a quarter of it. At equal steps its noise error has the lowest mean of the three patch sizes, 0.092, but its seeds overlap those of the other two.</Prose>
<Prose>Does this contradict the paper, where finer patches score better? Check what is held equal. At equal training <em>compute</em> the paper, too, finds that the coarser patch is the better buy at first: its XL/2 overtakes XL/4 only after roughly 10<sup>19</sup> multiply-adds of training. This run may simply stop before such a crossing, since <M>{"p=4"}</M> was not trained on a larger budget. The difference lies at equal <em>steps</em>. There the paper has the finer patches ahead throughout training. Here <M>{"p=4"}</M> has the lower mean Fréchet distance at 1,000 and 2,000 steps, and the two overlap at 4,000.</Prose>
<Prose>A possible reason is that an 8 × 8 digit has little fine detail to lose, so four large tokens already carry it, and four are easier to coordinate than sixteen. That is an explanation to test, not something this run shows. The samples are not copies of training images: the typical distance from a <M>{"p=4"}</M> sample to its nearest training image, 0.13, is that of a real image kept out of training, 0.129. The convolutional network’s samples lie farther from any real digit, at 0.17–0.18.</Prose>
<Prose>So on these digits the answer to “transformer or convolution?” depends on the patch size and the budget. With <M>{"p=2"}</M> the two draw level once both are trained long enough; with <M>{"p=4"}</M> the transformer is well ahead on both measures up to the 1.40 trillion multiply-adds it was given, and this run does not say what more would bring. What made the published result matter is what happens as the network grows.</Prose>

<H2>{"8. What the seeds say about the four blocks"}</H2>
<Prose>The same small network can be built with each of section 4’s four blocks. Their costs per call are within 16% of each other, from 3.36 to 3.90 million. The rates come from the table in section 7: 0.004 for in-context, cross-attention and adaLN, 0.008 for adaLN-Zero. A fifth network is adaLN-Zero without position codes; it takes the 0.008 as well, without a search of its own. Each has three training seeds.</Prose>
<Program file="conditioning.py" />
<Output file="conditioning-output.txt">{`block                      million/call  parameters   steps   noise error, 3 seeds        Frechet, 3 seeds (mean of 3 samplings each)   right digit
in-context                         3.72     206,532     500   0.1237  0.1302  0.1275        7.02    8.21    8.57   mean   7.93           0.249
in-context                         3.72     206,532    1000   0.1059  0.1140  0.1109        4.45    5.97    6.29   mean   5.57           0.407
in-context                         3.72     206,532    2000   0.0901  0.0960  0.0940        1.73    2.94    2.74   mean   2.47           0.746
cross-attention                    3.90     273,604     500   0.1288  0.1284  0.1339        8.75    8.74   10.07   mean   9.19           0.161
cross-attention                    3.90     273,604    1000   0.1106  0.1115  0.1124        6.14    6.29    6.94   mean   6.46           0.295
cross-attention                    3.90     273,604    2000   0.0934  0.0934  0.0946        2.46    2.43    3.04   mean   2.64           0.694
adaLN                              3.36     280,260     500   0.1297  0.1271  0.1274        9.26    9.18    9.06   mean   9.17           0.153
adaLN                              3.36     280,260    1000   0.1108  0.1108  0.1098        6.34    6.84    6.49   mean   6.56           0.258
adaLN                              3.36     280,260    2000   0.0903  0.0906  0.0920        2.12    2.57    2.50   mean   2.40           0.677
adaLN-Zero                         3.40     313,540     500   0.1130  0.1154  0.1164        6.87    7.99    8.13   mean   7.66           0.322
adaLN-Zero                         3.40     313,540    1000   0.0931  0.0967  0.0971        3.30    4.98    4.33   mean   4.20           0.702
adaLN-Zero                         3.40     313,540    2000   0.0799  0.0814  0.0808        1.79    1.36    1.28   mean   1.48           0.908
adaLN-Zero, no positions           3.40     313,540     500   0.1525  0.1499  0.1513       28.80   28.71   29.57   mean  29.03           0.116
adaLN-Zero, no positions           3.40     313,540    1000   0.1453  0.1442  0.1436       27.43   27.69   27.96   mean  27.69           0.115
adaLN-Zero, no positions           3.40     313,540    2000   0.1383  0.1393  0.1379       27.17   27.09   27.31   mean  27.19           0.109

largest gap between two samplings of one trained network: 0.89
adaLN-Zero                 prediction for shuffled patches against the shuffled prediction: largest difference 1.8e+00
adaLN-Zero, no positions   prediction for shuffled patches against the shuffled prediction: largest difference 9.5e-07
saved conditioning.json`}</Output>
<Prose>Each circle in the lab is one trained network. For each measure and training length, ask first whether the circles of two rows overlap, and only then which mean is lower.</Prose>
<ConditioningLab />
<Prose><strong>What the seeds support.</strong> adaLN-Zero has the lowest noise error in every seed at all three training lengths: its worst seed beats the best seed of every other block. On the Fréchet distance it has the lowest mean each time, but its seeds overlap those of the in-context network.</Prose>
<Prose><strong>What they do not support.</strong> A ranking of the other three. In-context tokens, the paper’s weakest block, are not the weakest here: they have the lowest mean noise error of the three at 500 steps, and at 2,000 steps the three lie close together. A list of 18 tokens, two of them the condition, is a very different place from a list of 258.</Prose>
<Prose>There is a second lesson in the table of learning rates. At a rate of 0.001 or 0.002, the in-context network was ahead of adaLN-Zero. adaLN-Zero gained from larger rates and was barely hurt by the largest, while the others got worse. Starting as the identity did not simply give a better network at any setting; here it gave one that could be trained harder. Compare the four at one shared small rate, and you would report a different winner. That table has one seed per entry, so read it as a warning about method rather than as a measurement.</Prose>
<Prose>The last two printed lines confirm section 3. Shuffle the patches of a noisy image, and the network without position codes returns the same prediction, shuffled, up to rounding. With the codes, the prediction changes.</Prose>

<H2>{"9. The scaling result and its conditions"}</H2>
<Prose>The paper’s main experiment trains twelve networks: four sizes, S, B, L and XL, each at patch sides 8, 4 and 2. A name such as DiT-L/4 means size L with <M>{"p=4"}</M>.</Prose>
<Table caption="The four sizes" headings={['Size', 'Blocks', 'Width d', 'Heads', 'Million weights']} rows={[['S', '12', '384', '6', '33'], ['B', '12', '768', '12', '130'], ['L', '24', '1,024', '16', '458'], ['XL', '28', '1,152', '16', '675']]} />
<Prose>In the lab, colour is the network size and shape is the patch side. Join the four models with one patch side first, then the three with one size. Both lines go down. Then look for models with nearly the same compute and very different scores.</Prose>
<ScalingLab />
<Prose>Along every line, more multiply-adds per call go with a lower FID, and the paper reports a strong negative correlation over all twelve. Its best class-conditional model, DiT-XL/2 trained for 7 million steps with guidance scale 1.5, reached FID 2.27 on ImageNet 256 × 256, better than the 3.60 of the latent diffusion paper’s guided U-Net and the 2.30 of the best GAN in the paper’s comparison.</Prose>
<Prose>It is tempting to shorten this to “compute decides quality”. The same table does not support that. Four of the models cost between 5 and 7.4 billion multiply-adds per call:</Prose>
<Table caption="Similar compute, different tokens (Table 4, 400,000 steps)" headings={['Model', 'Billion multiply-adds', 'Tokens', 'FID-50K']} rows={[['DiT-S/2', '6.06', '256', '68.40'], ['DiT-B/4', '5.56', '64', '68.38'], ['DiT-L/8', '5.01', '16', '118.87'], ['DiT-XL/8', '7.39', '16', '106.41']]} />
<Prose>S/2 and B/4 agree, and that pair is the kind the paper uses to argue that compute, not the number of weights, is what matters. But L/8 and XL/8 spend as much and score far worse. With 16 tokens, each one carries an 8 × 8 piece of the latent, 256 numbers, and a wider network does not undo that. Compute predicts FID well when it is spent on enough tokens.</Prose>
<Prose>Keep the other conditions in view too:</Prose>
<ul><li><strong>Equal steps, not equal cost.</strong> Every model trained for 400,000 steps with batches of 256, so DiT-XL/2 used about 330 times the training compute of DiT-S/8. The paper does look at total training compute separately, counted as multiply-adds per call × batch × steps × 3, and finds that small models trained for longer end up less efficient than large ones trained for less. For patch size it names one pair, XL/4 and XL/2, and the crossing that section 7 mentions.</li>
<li><strong>One data set and one autoencoder.</strong> Class-labelled ImageNet at 256 × 256, latents from Stable Diffusion’s <M>{"f=8"}</M> autoencoder, one constant learning rate, one run per model.</li>
<li><strong>One measure.</strong> FID-50K with 250 random sampling steps and, in Table 4, no guidance. Guidance changes it a great deal: the 7-million-step XL/2 scores 9.62 without and 2.27 with. The lesson on <a href={metrics}>evaluation metrics</a> takes FID apart.</li>
<li><strong>Multiply-adds are not seconds.</strong> They ignore memory traffic and how well a chip runs each operation.</li></ul>
<Prose>One more finding helps when you choose a sampler. Extra sampling steps do not rescue a small model. DiT-L/2 with 1,000 steps spends 80.7 trillion multiply-adds per image and reaches FID-10K 25.9; DiT-XL/2 with 128 steps spends 15.2 trillion and reaches 23.7.</Prose>
<FlowCheck prompt="DiT-B/2 costs 23.01 billion multiply-adds per call and DiT-L/4 19.70 billion. Which has more weights, and which has more tokens?">
<Prose>L/4 has more weights, about 458 million against 130 million. B/2 has more tokens, 256 against 64. Their FIDs, 43.47 and 45.64, are close: here a smaller network on finer tokens and a larger one on coarser tokens came out about even.</Prose>
</FlowCheck>

<H2>{"10. MMDiT: text and image tokens in one attention"}</H2>
<Prose>A class is one vector. A prompt is a list of words, and different parts of the image need different ones. Section 4 gave two ways to handle a list: cross-attention, or placing its members among the image tokens. Stable Diffusion 3 (Esser and colleagues, 2024) builds on the second in its <strong>multimodal diffusion transformer</strong>, <strong>MMDiT</strong>. Follow the two streams in the drawing from top to bottom, and look for the one box they share.</Prose>
<JointFigure />
<Prose>Text features and image patches are different kinds of things, so each kind has its own norms, its own query, key and value maps and its own MLP. For attention, the two lists are joined end to end. With <M>{"N_t"}</M> text tokens and <M>{"N_i"}</M> image tokens, the queries, keys and values are</Prose>
<Equation>{"\\begin{aligned}Q&=\\begin{bmatrix}Q_{\\text{text}}\\\\Q_{\\text{image}}\\end{bmatrix},\\quad K=\\begin{bmatrix}K_{\\text{text}}\\\\K_{\\text{image}}\\end{bmatrix},\\\\[4pt] V&=\\begin{bmatrix}V_{\\text{text}}\\\\V_{\\text{image}}\\end{bmatrix},\\end{aligned}"}</Equation>
<Prose>and one ordinary softmax attention runs over all <M>{"N_t+N_i"}</M> tokens. Its table of weights has four parts: image tokens reading image tokens, image reading text, text reading text, and text reading image. A block with self-attention among the image tokens and cross-attention to the text already has the first two. The joint table adds the two in which text tokens do the reading: the words’ own features are revised in every block, in the light of each other and of the picture so far, instead of staying as the text encoder left them.</Prose>
<Prose>The step still enters through adaLN-Zero: it is combined with a summary vector of the whole prompt, and each stream has its own map from that to its scales, shifts and gates. In Stable Diffusion 3 the text list has 154 tokens from its text encoders, the image tokens are 2 × 2 patches of a 16-channel latent, the network is trained with the <a href={flows('#3-training-is-regression-on-pair-velocities')}>flow-matching regression</a>, and queries and keys are normalised to keep training stable. In the authors’ comparison MMDiT did better than a DiT with one shared set of weights, than a DiT with cross-attention, and than the UViT of Hoogeboom and colleagues, a hybrid of U-Net and transformer. (Section 11’s U-ViT is a different network with nearly the same name.) Across model sizes a lower validation loss went with better scores from metrics and people.</Prose>
<Prose><Id>{"diffusers_bridge.py"}</Id> puts this lesson’s parts next to the library’s. It builds the published DiT-XL/2 without weights to count them, and a tiny MMDiT with random weights to see who reads whom.</Prose>
<Program file="diffusers_bridge.py" />
<Output file="diffusers-bridge-output.txt">{`our attention against torch's scaled_dot_product_attention: largest difference 8.9e-08

DiT-XL/2 as diffusers builds it: 749.8 million parameters, output channels 8
  every one of its 28 blocks holds its own step and class embedding, 2.78 million; with one shared copy: 674.8 million
dit_core.DiT at the same sizes (noise output only): 674.8 million

a tiny MMDiT (diffusers' Stable Diffusion 3 class, random weights)
  latent (16, 8, 8) -> output (16, 8, 8); first block: text tokens (5, 64), image tokens (16, 64)
  separate weights in the first block: to_q / add_q_proj, to_k / add_k_proj, to_v / add_v_proj, ff / ff_context
  parameters used for image tokens 74,688, for text tokens 74,688
  after changing text token 3, tokens that changed in the first block's output: text 5 of 5, image 16 of 16`}</Output>
<Prose>The lesson’s DiT, enlarged to XL/2, has the same number of weights as the published model once the library’s repeated embeddings are counted once. In the tiny MMDiT, changing one word changes every token of the block’s output, text and image alike, and the two streams have equally many weights of their own.</Prose>

<H2>{"11. Deeper: costs, variants and where the design went"}</H2>
<Prose><strong>adaLN is cheap in compute and expensive in weights.</strong> Each block’s map from <M>{"c"}</M> has <M>{"6d^2"}</M> weights, against <M>{"12d^2"}</M> for the attention and MLP together: a third of the block. The table in section 4 shows it: 675 million weights with adaLN-Zero, 449 million with in-context tokens. The map runs once per image rather than once per token, so it hardly appears in the multiply-adds. The authors of PixArt-α, who built a text-to-image model from DiT, put such maps at 27% of DiT’s weights by their count. They judged that wasteful for their model, where no class passes through the maps, only the step, and used one shared map plus a small learned offset per block, <strong>adaLN-single</strong>.</Prose>
<Prose><strong>Other transformers for diffusion.</strong> U-ViT, published shortly before DiT, makes everything a token, the step and the condition included, and adds long skip connections from early to late blocks, which its authors found crucial. DiT has none and does well without them, so what is needed seems to depend on the rest of the design.</Prose>
<Prose><strong>The network and the objective are separate choices.</strong> SiT keeps DiT’s network exactly and changes only what it is trained to predict and how it is sampled, using the interpolation view of <a href={flows('#5-the-same-flow-seen-as-a-diffusion')}>flow matching</a>; its largest model reaches FID 2.06 on ImageNet 256 × 256 with guidance. OpenAI’s report on Sora describes a diffusion transformer whose tokens are patches in space and time, an idea <a href={gen('video-generation-architectures-training')}>Video Generation</a> develops.</Prose>
<Prose><strong>What is not established.</strong> The DiT paper shows that a transformer can replace the U-Net and keeps improving over the range it tested. It does not show that convolutions are worse at every size, and section 7 is a small example in which the answer depends on how much compute you give both.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Tokens and cost of another model — core"}</H3>
<Prose>A model runs on a 64 × 64 latent with 16 channels and has width 1,536. For <M>{"p=2"}</M> and <M>{"p=4"}</M>, give the number of tokens, the numbers per token before the linear map, and the multiply-adds of one block. By what factor does <M>{"p=2"}</M> cost more per block? At how many tokens would the pair term equal the other term?</Prose>
<details><summary>Hint</summary><Prose>Use <M>{"12Nd^2+2N^2d"}</M>, and set the two terms equal for the last part.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"p=2"}</M>: <M>{"32^2=1024"}</M> tokens of <M>{"16\\times4=64"}</M> numbers; 28.99 + 3.22 = 32.21 billion. <M>{"p=4"}</M>: 256 tokens of 256 numbers; 7.25 + 0.20 = 7.45 billion. The factor is 4.32, a little above 4 because the pair term grows 16 times. The terms are equal at <M>{"N=6d=9216"}</M> tokens, for example a 192 × 192 latent at <M>{"p=2"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A block by hand, and its first update — core"}</H3>
<Prose>A token is <M>{"h=(5,1,5,1)"}</M> and the branch reverses the order of the four features: <M>{"F(u)=(u_4,u_3,u_2,u_1)"}</M>. (a) Compute the output for <M>{"\\gamma=(0,0,-0.5,1)"}</M>, <M>{"\\beta=(1,0,0,0)"}</M>, <M>{"\\alpha=(0,0.5,1,-1)"}</M>. (b) Now start from <M>{"\\gamma=\\beta=\\alpha=0"}</M>, with loss gradient <M>{"g=(1,-2,0.5,1)"}</M> at the output. Which of the three have a non-zero gradient? Take one gradient step of size 0.1 directly on <M>{"\\alpha"}</M> and give the new output.</Prose>
<details><summary>Hint</summary><Prose>The normalised token is <M>{"(1,-1,1,-1)"}</M>. For (b), multiply <M>{"g"}</M> and <M>{"F"}</M> feature by feature.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"\\tilde h=(2,-1,0.5,-2)"}</M>, <M>{"F=(-2,0.5,-1,2)"}</M>, output <M>{"(5,\\,1.25,\\,4,\\,-1)"}</M>. (b) With zeros, <M>{"F=(-1,1,-1,1)"}</M> and the output is <M>{"h"}</M>. The gradients of <M>{"\\gamma"}</M> and <M>{"\\beta"}</M> carry a factor <M>{"\\alpha=0"}</M>, so only <M>{"\\alpha"}</M> has one: <M>{"g\\odot F=(-1,-2,-0.5,1)"}</M>. The step gives <M>{"\\alpha=(0.1,0.2,0.05,-0.1)"}</M> and the output <M>{"(4.9,\\,1.2,\\,4.95,\\,0.9)"}</M>. Every feature moved against its gradient.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A shortcut in unpatchify — core"}</H3>
<Prose>For one-channel grids a colleague replaces <Id>{"unpatchify"}</Id> by <Id>{"tokens.reshape(n, 1, g * p, g * p)"}</Id>. The shapes are right and the training loss falls. Apply it to section 1’s four tokens. How many of the 16 numbers land in the right place? Why can the loss fall anyway?</Prose>
<details><summary>Hint</summary><Prose>The reshape writes the rows of the token table one after another as rows of the grid.</Prose></details>
<details><summary>Solution</summary><Prose>The grid’s rows become (1, 2, 5, 6), (3, 4, 7, 8), (9, 10, 13, 14) and (11, 12, 15, 16). Eight numbers are right: 1, 2, 7, 8, 9, 10, 15 and 16. The error is a fixed rearrangement, so each token is asked for the noise of positions that partly belong to its neighbour’s patch, and attention can bring some of that information over; the loss falls, but the task has become harder than it should be. Section 6’s round trip, on a grid whose numbers are all different, catches the mistake at once.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A budget is not a number of steps — core"}</H3>
<Prose>You can afford exactly the training compute that DiT-L/4 used in the paper’s Table 4: 400,000 steps with batches of 256. How many multiply-adds is that? For how many steps could you train DiT-XL/2 instead? A colleague points at the table, 19.47 against 45.64, and says XL/2 is clearly the better use of the budget. What does the table really say about that choice?</Prose>
<details><summary>Hint</summary><Prose>Training compute is multiply-adds per call × batch × steps × 3. Their costs per call are 19.70 and 118.64 billion.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"19.70\\times10^9\\times256\\times400{,}000\\times3=6.05\\times10^{18}"}</M>. XL/2 gets <M>{"400{,}000\\times19.70/118.64"}</M>, about 66,400 steps. The 19.47 belongs to an XL/2 trained six times longer, so the table says nothing about XL/2 at this budget. You would need FID against training compute: the paper plots it and finds that large models overtake small ones, but only after enough compute, so the answer depends on where the budget falls on those curves. Section 7’s crossing between XL/4 and XL/2, at roughly <M>{"10^{19}"}</M>, lies above this budget, a reason not to take XL/2’s lead for granted.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Who reads whom in a joint attention — deeper"}</H3>
<Prose>An MMDiT makes a 768 × 512 image from a latent with <M>{"f=8"}</M> and patches of side 2, with 154 text tokens. How many image tokens are there, and how large is one head’s table of attention weights? Split it into its four parts. What share is new compared with a DiT that uses self-attention among image tokens and cross-attention to the text?</Prose>
<details><summary>Hint</summary><Prose>The latent is 96 × 64. The two parts that a self-attention plus cross-attention block already has are image–image and image–text.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"48\\times32=1536"}</M> image tokens; the table is <M>{"1690\\times1690=2{,}856{,}100"}</M> weights. Image reading image: 2,359,296. Image reading text: 236,544. Text reading image: 236,544. Text reading text: 23,716. The last two are new, 260,260 weights or 9.1%. That small share is what lets the text tokens change with the image.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Take away one of the zeros — deeper"}</H3>
<Prose>In a copy of the lesson’s folder, edit <Id>{"DiT.initialise"}</Id> in <Id>{"dit_core.py"}</Id> so that the last linear map <Id>{"self.out"}</Id> keeps its random Xavier weights and everything else stays the same. Predict three things in the output of <Id>{"identity_block.py"}</Id>: does a fresh block still return its input, is the loss at step 1 still about 1, and which columns of the gradient table are non-zero at step 1 and at step 2? Then run it.</Prose>
<details><summary>Hint</summary><Prose>The gradient <M>{"g"}</M> that reaches the blocks passes backwards through the last linear map.</Prose></details>
<details><summary>Solution</summary><Prose>Blocks are still the identity, because their gates are still zero. The network’s output is no longer zero but a random function of the patches, so the loss starts higher; the run here printed 4.4805. Now <M>{"g"}</M> is non-zero from the first step, so the gates (6.1) and the patch embedding (4.6) learn at step 1, while attention, the MLP, the step and the class still wait for the gates and the maps behind them to move, and join at step 2 (0.1 and 0.45). The zero on the last map delays the rest of the network by one step and starts training from the sensible guess “no noise”.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2212.09748">Peebles and Xie, Scalable Diffusion Models with Transformers</a>. Section 3.2 describes the four blocks and is short; read it after section 5 here. Then study Table 4 with section 9’s questions in mind.</li>
<li><a href="https://github.com/facebookresearch/DiT">The DiT repository</a>. One file, <code>models.py</code>, holds the whole network. After this lesson you can compare it line by line with <Id>{"dit_core.py"}</Id>; look for <code>modulate</code> and <code>initialize_weights</code>.</li>
<li><a href="https://arxiv.org/abs/2403.03206">Esser and colleagues, Scaling Rectified Flow Transformers for High-Resolution Image Synthesis</a>. Section 4 and figure 2 show the MMDiT block in full. Best after section 10 and the flow-matching lesson.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2212.09748">Peebles and Xie (2023), Scalable Diffusion Models with Transformers</a>, ICCV 2023, arXiv v2: section 3.2 (patchify, the four blocks, the zero initialisation and its precedents, the decoder’s <M>{"p\\times p\\times 2C"}</M> output), section 4 (training setup and evaluation), section 5 and figures 5–10 (conditioning, scaling, training and sampling compute), tables 1–4 (sizes, benchmark results, all twelve models and the conditioning runs).</li>
<li><a href="https://github.com/facebookresearch/DiT">DiT source code</a>, <code>models.py</code>: normalisation without its own weights, the six-part modulation, the initial values, guidance on the first three latent channels.</li>
<li><a href="https://arxiv.org/abs/2102.09672">Nichol and Dhariwal (2021), Improved Denoising Diffusion Probabilistic Models</a>: section 3.1, the learned variance.</li>
<li><a href="https://arxiv.org/abs/2403.03206">Esser et al. (2024), Scaling Rectified Flow Transformers for High-Resolution Image Synthesis</a>: section 4 and figure 2 (separate weights, joined sequences, modulation from the step and the pooled text), section 5 (comparison with DiT, CrossDiT and the UViT of Hoogeboom et al., 2023, scaling and validation loss).</li>
<li><a href="https://arxiv.org/abs/2310.00426">Chen et al. (2023), PixArt-α</a>: section 2.3, adaLN-single and the 27% share of DiT’s parameters.</li>
<li><a href="https://arxiv.org/abs/2209.12152">Bao et al. (2023), All are Worth Words: A ViT Backbone for Diffusion Models</a>: U-ViT, the network section 11 describes.</li>
<li><a href="https://arxiv.org/abs/2401.08740">Ma et al. (2024), SiT</a>: DiT’s network with other interpolations and samplers.</li>
<li><a href="https://openai.com/index/video-generation-models-as-world-simulators/">OpenAI (2024), Video generation models as world simulators</a>: Sora as a diffusion transformer on spacetime patches.</li>
<li><a href="https://huggingface.co/docs/diffusers/api/pipelines/dit">diffusers DiT documentation</a> and the installed diffusers 0.35.2 source: the DiT transformer class, the pipeline’s split into noise and variance, and the Stable Diffusion 3 transformer class, checked by running <Id>{"diffusers_bridge.py"}</Id>.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>; <a href={files + 'data-provenance.md'}>about the data</a>, and <a href={files + 'README.md'}>the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now cut a grid into tokens and put it back; say what a patch size does to token count, compute and weights; explain why position codes are needed; describe four ways to give a transformer the step and the class; work an adaLN-Zero step by hand and explain how a block that starts as the identity still learns; separate a DiT’s noise output from its variance output; read a scaling result together with its conditions; and say what joint attention adds to cross-attention.</Prose>
<Prose>The published DiT works on the latents of an autoencoder trained only to rebuild images. <a href={rae}>Representation Autoencoders (RAE)</a> asks what happens when the latents come from a network trained to understand images, and builds on this lesson’s transformer. <a href={controlnet}>Controllable Generation</a> adds conditions such as edges and poses to a trained diffusion model, and <a href={flows()}>Rectified Flow &amp; Flow Matching</a> covers the training objective that Stable Diffusion 3 pairs with its transformer.</Prose></section>
</div> };
