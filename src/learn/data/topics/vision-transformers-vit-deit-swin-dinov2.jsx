import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock as SharedMathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { ModelProvider, Table } from '../../components/lesson-labs/vision-transformer-reading-flow/VitShared.jsx';
import { AttentionReadFigure, EncoderFigure, FourModelsFigure, ImagePatchFigure, PatchLab, PatchProjectionFigure, PositionResizeFigure, RecordAssemblyFigure, ResolutionLab } from '../../components/lesson-labs/vision-transformer-reading-flow/VitPatchFigures.jsx';
import { ContinuousBiasFigure, CosineFigure, EdgeMaskLab, NormOrderFigure, PatchMergeFigure, RelativeBiasLab, RollFigure, ShiftedWindowsFigure, SwinStagesFigure, WindowReachLab } from '../../components/lesson-labs/vision-transformer-reading-flow/VitWindowFigures.jsx';
import { AxialRotationFigure, BalancingLab, CropPairsFigure, DistillationFigure, FusionFigure, GramLab, MaskedPatchFigure, MovingAveragesFigure, MovingTargetLab, NeighbourFigure, RegisterFigure, StudentLab, TeacherTargetLab } from '../../components/lesson-labs/vision-transformer-reading-flow/VitTeacherFigures.jsx';
import { BlockTraceFigure, DataSplitFigure, DenseHeadFigure, HeadLab, HeadTableFigure, MatchingLab, PatchMapLab, PatchSwapLab, PixelLab, ReadoutTraceFigure, StemTraceFigure, ValidationLab, WorkspaceFigure } from '../../components/lesson-labs/vision-transformer-reading-flow/VitStudyFigures.jsx';

const files = '/learn-code/vision-transformers-vit-deit-swin-dinov2/';
const Program = ({ file, title }) => <RemoteCodeBlock source={files + file} filename={file} language="python" title={title} />;
const MathBlock = ({ children }) => <div className="vt-equation" tabIndex={0} role="region" aria-label="Equation"><SharedMathBlock>{children}</SharedMathBlock></div>;
export default {
 title: 'Vision Transformers: ViT, DeiT, Swin & DINOv2',
 readTime: '~100 min read + experiments and practice',
 hasIntegratedGuide: true,
 content: () => <div className="vit-lesson lesson-flow"><ModelProvider><LessonIntro prerequisites="Convolutions, attention weights, vector products and gradient descent. Patch shapes, masking and softmax are refreshed as they come up.">Learn how an image becomes a sequence, how its parts exchange information, and how such a model is trained with labels, with a teacher, or with no labels at all.</LessonIntro>

<Prose>{"A handwritten digit is an arrangement of marks. A loop near the top and a loop near the bottom can suggest an eight; the same dark pixels rearranged across the page can suggest something else. An image model needs both the appearance of small regions and their relationships."}</Prose>

<Prose>{"A "}<strong>{"Vision Transformer"}</strong>{", or ViT, turns small image regions into vectors, lets those vectors exchange information, and uses the resulting representation to make a prediction. The Transformer machinery is familiar. The new questions are visual: how do pixels become tokens, how is location preserved, how can windows communicate, and what should a model learn before we have labels for a particular task?"}</Prose>
<Prose>Four designs organize this lesson. Each starts from the same picture; notice what changes from one to the next.</Prose>
<FourModelsFigure/>
<Prose><strong>ViT</strong> is the plain design of §§1–3. <strong>Swin</strong> (§4) changes who can read whom. <strong>DeiT</strong> (§5) and <strong>DINOv2</strong> (§6) change what the model learns from.</Prose>

<Prose>We will build these ideas on a small real problem: recognizing handwritten digits from 8×8 images. The programs, data and trained weights are included. The accuracy we report describes that small study; a pretrained model still has to be tested on your own images.</Prose>

<Prose opening="route"><strong>First pass:</strong> read §§1–2, the practical parts of §3, §§4–5, §6 up to “What DINOv2 adds”, and §§7–8, then try the core exercises in §9. Sections marked “Deeper” can wait; nothing in the first pass depends on them.</Prose>

<Prose>{"You need vectors, a linear layer, softmax, cross-entropy and the residual Transformer block. "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention"}</a>{" and "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"Transformer Block Architecture"}</a>{" teach those mechanisms. We refresh their visual meaning here. The immediately preceding "}<a href={"/learn/path/full-curriculum/sparse-linear-attention-variants?module=deep-learning-fundamentals"}>{"Sparse and Linear Attention"}</a>{" explains why restricting who can communicate changes an operator; Swin makes that restriction follow an image grid."}</Prose>

<Prose>{"By the end, you should be able to track an image through a patch Transformer, explain what each special token does, calculate the cost of a resolution change, trace a shifted-window connection, distinguish supervised distillation from self-distillation, and design an honest evaluation of image features."}</Prose>

<H2>{"1. Turn an image into a sequence without losing the meaning of its axes"}</H2>
<Prose>How can a model compare distant parts of an image without treating every pixel as a separate message? Start with a small region that stays visible while we turn its pixels into a vector.</Prose>
<ImagePatchFigure/>
<Prose>The square is a 4×4 image with one brightness value per pixel. The four colours mark its 2×2 <strong>patches</strong>. Number the patches along the top row, then along the bottom row, and write each patch out the same way: top row of pixels first. Patch 0 becomes <code>[0,1,4,5]</code>, patch 1 <code>[2,3,6,7]</code>, patch 2 <code>[8,9,12,13]</code> and patch 3 <code>[10,11,14,15]</code>. The values have been rearranged for storage, not changed.</Prose>
<Prose>A <strong>token</strong> is the vector that the model uses to describe one patch. It is not a word or an object label, and a patch need not contain one whole object. We will first build two-number tokens by hand; the digit model later uses 32 numbers per token.</Prose>
<Prose>What should those numbers measure? Use the same two rules on every patch. Feature 0 adds the first and last pixels plus 0.5. Feature 1 subtracts the third pixel from the second and adds 1. Read each column from top to bottom.</Prose>
<PatchProjectionFigure/>
<Prose>For feature 0: <code>0×1 + 1×0 + 4×0 + 5×1 + 0.5 = 5.5</code>. For feature 1: <code>0×0 + 1×1 + 4×(−1) + 5×0 + 1 = −2</code>. Patch 0 becomes <code>[5.5,−2]</code>. The same rules turn the other patches into <code>[9.5,−2]</code>, <code>[21.5,−2]</code> and <code>[25.5,−2]</code>. A negative feature is fine: here it is a difference between two pixels, not a negative brightness.</Prose>
<Prose>Now name the rule. A linear map multiplies each input coordinate by a coefficient and sums the products. An <strong>affine map</strong> also adds a bias. We use the PyTorch convention: the learned weight matrix <InlineMath>W</InlineMath> has one row per output feature and one column per input value. For a column-form patch <InlineMath>x_j</InlineMath>, our example is</Prose>
<MathBlock>{String.raw`e_j=Wx_j+b,\qquad W=\begin{bmatrix}1&0&0&1\\0&1&-1&0\end{bmatrix},\quad b=\begin{bmatrix}0.5\\1\end{bmatrix}.`}</MathBlock>
<Prose>Real models learn the coefficients from data. They may detect combinations that have no simple human-readable name. A shared map means the same pixel arrangement has the same initial description wherever it occurs; we will supply location separately in §2.</Prose>
<H3>Change a pixel, then change the rule</H3>
<Prose>Which features react when one pixel changes, and what does a zero weight do? This lab starts from a different patch, <code>[2,1,4,0]</code>, under the same rules. Pick a pixel, a weight (written feature, pixel) or a bias, and move it.</Prose>
<PatchLab/>
<Prose>Lowering pixel 2 from 4 to 2 changes only feature 1, because feature 0 gives that pixel weight 0. Changing a bias shifts its feature by the same amount for every patch.</Prose>
<H3>Carry the same calculation into tensor code</H3>
<Prose>Our four pixel vectors are rows in a batch, so row-vector code uses <code>patches @ W.T + b</code>. PyTorch's <code>unfold</code> extracts the patches in order. A convolution with a 2×2 kernel and stride 2 does the same projection in one call. This program copies the same weights and bias into both and compares the results.</Prose>
<CodeBlock language="python" filename="patch_projection.py">{`import torch
from torch.nn import functional as F

image = torch.arange(16, dtype=torch.float64).reshape(1, 1, 4, 4)
weight = torch.tensor([[1., 0., 0., 1.], [0., 1., -1., 0.]], dtype=torch.float64)
bias = torch.tensor([.5, 1.], dtype=torch.float64)
patches = F.unfold(image, kernel_size=2, stride=2).transpose(1, 2)
explicit = patches @ weight.T + bias
convolution = F.conv2d(image, weight.reshape(2, 1, 2, 2), bias, stride=2)
convolution = convolution.flatten(2).transpose(1, 2)
print(explicit)
print(torch.equal(explicit, convolution))`}</CodeBlock>
<CodeBlock kind="output" filename="patch_projection_output.txt">{`tensor([[[ 5.5000, -2.0000],
         [ 9.5000, -2.0000],
         [21.5000, -2.0000],
         [25.5000, -2.0000]]], dtype=torch.float64)
True`}</CodeBlock>
<Prose>The four rows are the vectors we calculated, and the two routes agree exactly. For RGB images, <code>unfold</code> lists all values of one channel before the next, row by row inside the patch, so any reshape must keep that order. <code>vision-mechanisms.py</code> in §4 and <code>vision-study.py</code> in §7 use the same operation inside trainable models.</Prose>
<H3>Scale the picture without confusing pixels and channels</H3>
<Prose>Keep the same patch construction, but imagine an RGB image of height 224 and width 224. There are 50,176 spatial pixel positions, each carrying three channel values: 150,528 scalars. Making each RGB pixel one token gives 50,176 tokens, not 150,528. One attention head would consider 2,517,630,976 query–key pairs. With 16×16 patches there are 14×14 = 196 region tokens instead. Each region supplies 16×16×3 = 768 input scalars to its shared projection.</Prose>
<Prose>For image height <InlineMath>H</InlineMath>, width <InlineMath>{String.raw`W_{\mathrm{img}}`}</InlineMath>, channel count <InlineMath>C</InlineMath>, patch side <InlineMath>P</InlineMath> and token width <InlineMath>d</InlineMath>, use</Prose>
<MathBlock>{String.raw`N=\frac{H}{P}\frac{W_{\mathrm{img}}}{P},\qquad x_j\in\mathbb R^{P^2C},\quad W\in\mathbb R^{d\times P^2C},\quad e_j\in\mathbb R^d.`}</MathBlock>
<Prose>These dimensions assume divisibility by the patch side. If a last strip does not fit, choose and document resizing, cropping or padding. Silently throwing the strip away changes the observed image. Reducing the patch side preserves finer distinctions but increases the number of communicating records: halving it quadruples the count and multiplies the number of full-attention pairs by sixteen.</Prose>
<H3>Deeper: what can the patch map preserve, and how does it learn?</H3>
<Prose>The little map has four inputs and only two outputs. It cannot preserve every possible change to the four pixels. For example, change them by <code>[−1,0,0,1]</code>: both output coordinates stay fixed, because the diagonal sum and middle difference stay fixed. This is a <strong>null direction</strong> of the map. More generally, <InlineMath>{String.raw`\operatorname{rank}(W)\le\min(d,P^2C)`}</InlineMath>; the null-space dimension is <InlineMath>{String.raw`P^2C-\operatorname{rank}(W)`}</InlineMath>. A smaller output width can remove information, while a larger one cannot manufacture newly measured pixels. Lossy projections can still be useful when they preserve distinctions needed for the task.</Prose>
<Prose>Learning changes the rules using the loss gradient: how much the loss reacts to each output. Suppose that for the patch <code>[2,1,4,0]</code> the gradient at the two outputs is <code>g=[1,−2]</code>. The gradient at the pixels is <code>W.T @ g=[1,−2,2,1]</code>. The gradient of the weights multiplies each entry of <code>g</code> by the pixels, giving rows <code>[2,1,4,0]</code> and <code>[−4,−2,−8,0]</code>. The gradient of the biases is <code>[1,−2]</code>. Every patch uses the same map, so these gradients add up over all patches and images.</Prose>
<MathBlock>{String.raw`\nabla_x\ell=W^Tg,\qquad \nabla_W\ell=gx^T,\qquad \nabla_b\ell=g.`}</MathBlock>
<Prose>These are the affine-layer derivatives from <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation</a>, applied to pixels. Patches that do not overlap are a choice. Overlapping projections, small convolutional stems and learned grouping balance locality and cost differently. The <a href="https://arxiv.org/html/2010.11929v2#S3">original ViT paper</a> also tests a hybrid with a convolutional front end, and <a href="/learn/path/full-curriculum/convnext-modern-cnn-designs?module=deep-learning-fundamentals">ConvNeXt</a> explains why modern convolutional networks remain strong alternatives.</Prose>

<H2>{"2. Let regions exchange information, then read out the image"}</H2>
<Prose>The patch map can describe a small region, but it cannot tell whether that region forms the upper or lower loop of a digit. How do we attach location and combine evidence from multiple regions? Add a location vector to each patch and give the image one learned place to collect information.</Prose>
<RecordAssemblyFigure/>
<Prose>Each colour is one patch from §1. Add its position vector (amber) to its content: patch 0 stays <code>[5.5,−2]</code>, patch 1 becomes <code>[9.7,−2]</code>, patch 2 <code>[21.5,−1.8]</code> and patch 3 <code>[25.7,−1.8]</code>. These position vectors are small numbers chosen for the example; a real model learns them. We will call each resulting row a <strong>record</strong>: it carries what a patch looks like and where it is.</Prose>
<Prose>The first record is different. <strong>CLS</strong>, the class token, is a learned vector that collects a summary of the image. It starts the same for every image: here <code>[0,0]</code> plus its own position vector <code>[0.1,0.1]</code>. It becomes specific to an image when it reads the patch records. CLS is not an extra observed pixel.</Prose>
<Prose>Write the learned CLS vector as <InlineMath>c</InlineMath>, stack the patch vectors underneath it, and call the complete position table <InlineMath>{String.raw`P_{\mathrm{pos}}`}</InlineMath>. The sequence that enters the network is</Prose>
<MathBlock>{String.raw`Z_0=[c;e_1;\ldots;e_N]+P_{\mathrm{pos}}\in\mathbb R^{(N+1)\times d}.`}</MathBlock>
<H3>What does one region actually read?</H3>
<Prose>Attention makes a weighted read of information from other records. To see every multiplication, use a smaller example: one reading patch and three sources, with two numbers each. The reader's <strong>query</strong> is <code>[1,0]</code>. Each source has a <strong>key</strong>, which is compared with the query, and a <strong>value</strong>, which is what it passes on. In the drawing each colour is one source; follow it down.</Prose>
<AttentionReadFigure/>
<Prose>First multiply the query by each key and add: the dot products are 1, 0 and −1. Divide by the square root of the vector width, 2, to get the scores 0.707, 0 and −0.707. A higher score is a better match, but it is not yet a share.</Prose>
<Prose>Next turn scores into positive amounts. Subtract the largest score from all three, then take exponentials: 1, 0.493 and 0.243. They add up to 1.736. Dividing each by that sum gives the weights 0.576, 0.284 and 0.14, which add up to 1. This is <strong>softmax</strong>. Subtracting the largest score does not change the weights; it keeps the exponentials from overflowing.</Prose>
<Prose>Last, multiply each source's value by its weight and add the three results: <code>[1.292,0.708]</code>. Keys decided how much to read; values decided what was passed on. A large weight on a zero value still passes on zero.</Prose>
<MathBlock>{String.raw`s_{ij}=\frac{q_i^Tk_j}{\sqrt{d_h}},\qquad a_{ij}=\frac{\exp(s_{ij}-\max_m s_{im})}{\sum_m\exp(s_{im}-\max_n s_{in})},\qquad o_i=\sum_j a_{ij}v_j.`}</MathBlock>
<Prose>Here <InlineMath>i</InlineMath> names the reader, <InlineMath>j</InlineMath> a source, and <InlineMath>{String.raw`d_h`}</InlineMath> the width of one head. In a real block, learned maps produce the queries, keys and values from normalized records, and every reader uses the same maps. <a href="/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals">Self-Attention</a> derives the gradients, the reason for the scaling, and masking. For image classification, every record may read every other: an image has no future to hide. Padding and the windows of §4 are the reasons to exclude some sources.</Prose>
<H3>Where does that read sit in the whole network?</H3>
<Prose>Now the digit model. Its 2×2 patches cut an 8×8 image into sixteen patches; with CLS that makes 17 records of 32 numbers. Follow the drawing from top to bottom. The cyan wires carry a saved copy around each step and add it back.</Prose>
<EncoderFigure/>
<Prose>First normalize each record over its 32 numbers. Four attention heads then read all seventeen records, each returning eight numbers; joined, they make 32 again, and a learned output map mixes them. Add this result to the saved copy. After a second normalization, a <strong>feed-forward network</strong> treats each record on its own: a 64×32 map widens it to 64 numbers, GELU bends them, and a 32×64 map narrows it back. Add that to the second saved copy. Attention moves information between records; the feed-forward network works inside one.</Prose>
<Prose>Those two updates form one <strong>Transformer block</strong>. The digit model stacks two, then normalizes once more. Its classifier takes only the final CLS record and applies a learned 10×32 map plus ten biases to get one <strong>logit</strong>, a real-valued class score, per digit. Softmax turns the ten scores into probabilities. §7 shows the trained numbers inside every one of these steps.</Prose>
<MathBlock>{String.raw`U=Z+\operatorname{MHA}(\operatorname{LN}(Z)),\qquad Z_{\mathrm{next}}=U+\operatorname{FFN}(\operatorname{LN}(U)),\qquad \ell_{\mathrm{class}}=W_{\mathrm{class}}\operatorname{LN}(Z_{\mathrm{final}})_0+b_{\mathrm{class}}.`}</MathBlock>
<Prose>Layer normalization computes its statistics over one record's numbers, not over the patches, and then applies a learned gain and offset. <a href="/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals">Transformer Block Architecture</a> builds the saved-copy wires and the normalization in code.</Prose>
<H3>Why locations must enter somewhere</H3>
<Prose>A dark region above a light one is a different picture from the opposite arrangement. Two operations are easy to confuse here. Swapping the content of two patches while their positions stay fixed describes a different picture. Listing the same records, each with its own position, in another order describes the same picture. §7 lets you try both on a real digit.</Prose>
<Prose>In our trained digit model, swapping patches 5 and 6 of the first test image while the positions stay fixed changes a class score by as much as 7.8398. Moving the position vectors together with their patches changes every score by less than 0.000001.</Prose>
<Prose><strong>Deeper: prove the listing invariance.</strong> Let <InlineMath>R</InlineMath> be a permutation matrix fixing CLS. Shared per-row projections produce <InlineMath>{String.raw`Q'=RQ,\ K'=RK,\ V'=RV`}</InlineMath>. The score matrix becomes <InlineMath>{String.raw`R(QK^T)R^T`}</InlineMath>; row softmax therefore gives <InlineMath>{String.raw`A'=RAR^T`}</InlineMath> and <InlineMath>{String.raw`A'V'=RAV`}</InlineMath>. Shared row normalization, FFNs and residual additions preserve this equivariance: patch outputs permute and CLS stays unchanged. Move any mask and positional structure consistently too. Independently resampled dropout can break a literal numerical equality even when the operator has the symmetry.</Prose>
<H3>CLS is a choice of readout</H3>
<Prose>An alternative model can average its patch representations and train a classifier on that pooled vector. Earlier attention has already mixed information, so pooling is not simply averaging raw pixels. CLS is a learned accumulation site; mean pooling is a prescribed aggregation rule. Neither universally dominates. Replacing the pooling rule in a trained checkpoint without adapting its head supplies a different representation to that head.</Prose>
<Prose>ViT also has inductive biases: a patch grid, shared projection, shared per-row maps, position conventions and augmentations. Compared with small convolutional neighborhoods, full attention imposes less local spatial structure. “Less image-specific bias” is useful; “no inductive bias” is false. Its effectiveness depends on the complete architecture, data and training protocol, which we now make explicit when changing resolution and communication.</Prose>
<H2>{"3. Change resolution deliberately"}</H2>
<Prose>What changes when a larger image produces more patches? The position table needs more rows. Some rows, such as the one for CLS, do not belong to any place in the image. Call them <strong>prefix</strong> rows and keep them apart from the grid.</Prose>
<PositionResizeFigure/>
<Prose>In this small example a 2×3 grid of position vectors becomes a 3×4 grid: every new vector is blended from the old ones near it. The two prefix vectors are copied unchanged. A table with 2 + 6 = 8 rows becomes one with 2 + 12 = 14 rows. Each square stands for a whole vector, and the image's pixels are not involved.</Prose>

<Prose>{"At 224×224 with 16×16 patches, the patch grid is 14×14. At 384×384, it is 24×24. The patch projection still consumes 768 values per patch, so its weights can remain unchanged. The learned table of spatial positions, however, needs 576 patch slots rather than 196."}</Prose>

<Prose>{"Treat the old patch-position vectors as a 14×14 grid with "}<InlineMath>{"d"}</InlineMath>{" channels. Interpolate that grid to 24×24, flatten it back to a sequence, and keep the CLS position separate. This adapts the representation's coordinates. It does not recover image detail that was already lost in a low-resolution source image, and it does not guarantee that a model trained at one resolution has equal accuracy at another."}</Prose>

<Prose>For a rectangular image, keep both grid dimensions. A sequence of 192 patches could come from a 12×16 or an 8×24 grid, and the square root of 192 recovers neither. Some models have more prefix rows: a second summary token for a teacher's answer (DIST, §5) or extra working records (registers, §6). Check how a given checkpoint orders its tokens before reshaping anything into a grid.</Prose>

<Prose>{"The complete "}<code>{"resize_positions"}</code>{" function in "}<a href={"/learn-code/vision-transformers-vit-deit-swin-dinov2/vision-mechanisms.py"}>{"vision-mechanisms.py"}</a>{" takes the old and new grid shapes and the number of prefix rows. It uses bicubic interpolation with "}<code>{"align_corners=False"}</code>{", preserves prefixes exactly, and returns an exact copy for an unchanged grid. These settings matter: bicubic interpolation can overshoot, so a new value may lie outside the range of the old ones. Some checkpoints use different interpolation details or position schemes."}</Prose>

<Prose>{"Changing the patch side from 16 to 14 is a different operation: the projection's input width changes from 768 to 588 for RGB. Resizing only the position table cannot fix that mismatch. Methods designed to adapt patch embeddings can address it, but they change more than a position lookup."}</Prose>

<H3>{"Deeper: count work without inventing a speed measurement"}</H3>

<Prose>{"Use "}<strong>{"one multiply–accumulate (MAC)"}</strong>{" as our matrix-operation counting unit. If a report counts multiplication and addition as separate floating-point operations, its corresponding dense matmul count is roughly twice this number. Neither convention includes all execution costs."}</Prose>

<Prose>How much of the work goes into attention between patches, and how does that change with image size? Count a ViT-B/16: RGB patches of side 16, width 768, twelve blocks, a 4× feed-forward network and 1,000 classes. Change the image size.</Prose>
<ResolutionLab/>
<Prose>The patch map and the class map run once; the other three parts run in each of the twelve blocks. Pair products, in pink, compare every query with every key and then multiply every weight by a value. They are small at 224 pixels and dominate at 1,024.</Prose>
<Prose>{"Let "}<InlineMath>{"S=N+1"}</InlineMath>{", width "}<InlineMath>{"d"}</InlineMath>{", and FFN expansion ratio 4. Per block:"}</Prose>

<Table caption="Work in one block" headings={['Operation','MACs','Why']} rows={[['Q, K, V and output maps',<InlineMath>4Sd^2</InlineMath>,'Four width-to-width linear maps'],['Feed-forward, two maps',<InlineMath>8Sd^2</InlineMath>,<>From <InlineMath>d</InlineMath> to <InlineMath>4d</InlineMath> and back, at each token</>],['Scores and weighted values',<InlineMath>2S^2d</InlineMath>,<><InlineMath>QK^T</InlineMath> and <InlineMath>AV</InlineMath>, over all heads</>]]}/>

<Prose>{"Splitting a fixed width into more heads does not multiply these leading totals by the head count: "}<InlineMath>{"h d_h=d"}</InlineMath>{". Biases, normalization, softmax, activation, residuals, memory traffic and kernel overhead are excluded here."}</Prose>

<Prose>{"For a 12-block ViT-B-width model, "}<InlineMath>{"d=768"}</InlineMath>{", RGB patches 16, one CLS and a 1,000-class head, the calculated counts are:"}</Prose>

<Table caption="ViT-B/16 at four image sizes (MACs in billions)" headings={['Image side',<>Tokens <InlineMath>S</InlineMath></>,'Feed-forward per block','Pairs per block','Pairs, share of block','Whole model']} rows={[['224','197','0.930','0.0596','4.10%','17.56'],['384','577','2.723','0.5114','11.13%','55.48'],['512','1,025','4.837','1.6138','18.20%','107.03'],['1,024','4,097','19.332','25.7824','47.06%','659.78']]}/>

<Prose>{"The whole-model sum includes patch projection and the classifier, with the same exclusions. Doubling image height and width approximately quadruples tokenwise work and multiplies dense pair work by sixteen. The FFN remains linear in token count, not quadratic."}</Prose>

<Prose>{"At 224, optimizing pair attention alone cannot eliminate the much larger projection/FFN work. At larger resolutions, pair work and attention intermediates become more significant. Fused exact attention can reduce intermediate memory without changing the dense mathematical pair count. Local windows change the allowed pairs. That is our next mechanism."}</Prose>

<H2>{"4. Swin: change the neighborhoods, then build a hierarchy"}</H2>
<Prose>Full attention makes every patch available to every other patch. Can patches talk to their neighbours first, and pass information further in later layers? A <strong>window</strong> is a square block of neighbouring patches that read only each other. Moving the window borders in the next layer lets separate windows exchange information.</Prose>

<H3>{"Follow one two-layer connection"}</H3>
<Prose>Take a 4×4 grid of patches and windows of 2×2 patches. To see only who can reach whom, let every read be a plain average; real Swin layers learn unequal weights. White lines are window borders, and each patch is coloured by the window it belongs to in the first read.</Prose>
<ShiftedWindowsFigure/>
<Prose>In the first read each window mixes its own four patches and nothing else. In the second read the borders have moved by one patch, so the centre window holds one patch from each earlier window. Patch (2, 2) therefore receives something from all sixteen original patches. Each share is one quarter of one quarter, 1/16.</Prose>

<Prose>{"Window side is measured in patch tokens, not original pixels. With an "}<InlineMath>{"M\\times M"}</InlineMath>{" window, each query attends to at most "}<InlineMath>{"M^2"}</InlineMath>{" keys. For an "}<InlineMath>{"h\\times w"}</InlineMath>{" token grid, window pair work is "}<InlineMath>{"2hwM^2d"}</InlineMath>{" MACs instead of "}<InlineMath>{"2(hw)^2d"}</InlineMath>{". This is linear in the number of tokens when "}<InlineMath>{"M"}</InlineMath>{" is fixed. Projections and FFNs still need to be calculated."}</Prose>
<Prose>Reach depends on where the reader sits. The corner patch (0, 0) is in a cut-off window after the shift and still holds information from only four original patches. Window size, shift and depth all matter, so there is no single reach that holds for every patch after two blocks.</Prose>

<Prose>If the windows never moved, the attention layers could never relate patches from different windows. The network could still classify an image, because a final pooling step combines all windows. It would just have to combine descriptions that were made separately.</Prose>

<Prose>Now try it on a larger grid. Which original patches reach a given reader, and through which middle patches? The first grid shows whom the reader (white) reads in the shifted second read. The second shows how much of every original patch arrives. Click a patch in the first grid to choose the reader and one in the second to choose an original patch, or use the lists. The reader has a white outline; the original patch, the source, has an amber one. Amber outlines in the first grid mark the patches that pass it on.</Prose>
<WindowReachLab/>
<Prose>Set the shift to 0 and the two reads use the same windows, so nothing outside the reader's own window can arrive. Pick a reader near the edge and its shifted window shrinks; the shares inside it grow.</Prose>
<H3>{"Why rolling needs a mask"}</H3>
<Prose>Shifted windows are cut off at the image edges, so they have different sizes, and a batch of unequal windows is awkward to compute. Swin avoids this with a trick: roll the whole grid up and to the left, so the pieces that fall off one edge come back at the opposite edge, and cut equal windows again.</Prose>
<RollFigure/>
<Prose>In the second grid the amber window holds four patches that are neighbours in memory but sit in four opposite corners of the image. An attention <strong>mask</strong> blocks every pair of patches that were not in the same window on the image. Switch it off to see the damage: one corner holds the value 16 and every other patch 0.</Prose>
<EdgeMaskLab/>

<Prose>If the grid does not divide evenly into windows, it must also be padded. <a href={"/learn-code/vision-transformers-vit-deit-swin-dinov2/vision-mechanisms.py"}>vision-mechanisms.py</a> blocks reads from padding, undoes the roll and cuts the padding off again. Other implementations pad differently, so check what a given model does instead of resizing every image to a multiple of 224.</Prose>

<H3>{"Relative position belongs in the actual score"}</H3>
<Prose>So far every allowed patch got an equal weight. Swin also learns a <strong>relative position bias</strong>: one number for each offset between reader and source, added to the score. The offset is the query's row and column minus the key's. In a 2×2 window each part of the offset is −1, 0 or 1, so a table of 3×3 = 9 numbers covers every case. Here content scores are all 0 and patch A holds the value 10. Raise the bias at offset (1, 1) and follow it to the output.</Prose>
<RelativeBiasLab/>
<Prose>With all biases at 0 the reader takes a plain average, 2.5. Raising the bias that query D uses for key A increases A's weight and lowers the other three. A bias at an offset that no pair in this window uses changes nothing. Edge-masked patches stay blocked whatever their bias is.</Prose>

<Prose>{"Within one window, a head uses"}</Prose>

<MathBlock>{"a_{ij}=\\operatorname{softmax}_j\\left(q_i^Tk_j/\\sqrt{d_h}+b_{\\Delta r,\\Delta c}+m_{ij}\\right),"}</MathBlock>

<Prose>{"where "}<InlineMath>{"m_{ij}=0"}</InlineMath>{" for allowed pairs and "}<InlineMath>{"-\\infty"}</InlineMath>{" for blocked pairs. The learned bias is indexed by the row and column displacement from key to query. Each displacement lies between "}<InlineMath>{"-(M-1)"}</InlineMath>{" and "}<InlineMath>{"M-1"}</InlineMath>{", giving "}<InlineMath>{"(2M-1)^2"}</InlineMath>{" learned entries per head. Many pairs share an entry because they share a relative displacement."}</Prose>

<Prose>{"For a 2×2 window, query "}<code>{"(0,0)"}</code>{" and key "}<code>{"(1,1)"}</code>{" have displacement "}<code>{"(−1,−1)"}</code>{". If that displacement's bias rises while the content scores stay equal, this pair gets more weight and the other allowed pairs get less, because all weights share one sum."}</Prose>

<H3>{"A hierarchy changes resolution and width"}</H3>
<Prose>Windows change who communicates, but the grid keeps its size. How does Swin make fewer, wider records? It takes each 2×2 block of neighbours, joins their vectors, normalizes, and applies a learned map. Here are four neighbours with two numbers each.</Prose>
<PatchMergeFigure/>
<Prose>The four vectors join into the row <code>[1,2,5,6,3,4,7,8]</code>, top-left first, then bottom-left, top-right and bottom-right. Normalize all eight numbers together, then apply a 4×8 map; the one drawn adds pairs of entries, where a trained Swin would use learned weights. Four records of width 2 have become one record of width 4.</Prose>

<Prose>{"Swin starts with smaller patches, commonly 4×4 image pixels. A patch-merging layer groups 2×2 neighboring token vectors, concatenates them into a "}<InlineMath>{"4d"}</InlineMath>{"-wide vector, normalizes, and projects to width "}<InlineMath>{"2d"}</InlineMath>{" in the original Swin V1 convention. Spatial resolution halves along each axis, token count quarters, and channel width doubles. This is a learned reduction, not merely averaging four cells."}</Prose>

<Prose>{"For a 224×224 image and an initial width of 96, the records pass through four stages. Each block below is drawn to scale: its height is the side of the grid and its length is the width of a record."}</Prose>

<SwinStagesFigure/>
<Prose>From one stage to the next the grid side halves, 56, 28, 14, 7, while the record width doubles, 96, 192, 384, 768.</Prose>

<Prose>{"The small, medium and coarse grids can feed different parts of a detection or segmentation system. A tiny object may need finer spatial features; broader context can use coarser features. A head must still learn how to turn those features into boxes, masks or labels. A plain ViT's single-resolution features can also support dense prediction through appropriate adapters; “hierarchical features are convenient” does not mean other backbones cannot work. "}<a href="/learn/topic/object-detection-yolo-detr-rt-detr#9-detr-a-set-of-answers">Object Detection</a>{" shows such a head, with attention, in DETR."}</Prose>

<Prose>{"The source paper's "}<a href={"https://arxiv.org/html/2103.14030v2#S3"}>{"method section"}</a>{" is the reference for windows, shifting, relative bias and merging. Swin V2 changes details such as attention and normalization; do not mix its rules with this V1 derivation."}</Prose>

<H3>{"Carry the window and merge into torchvision"}</H3>
<Prose>The program below implements everything in this section: window reads with learned queries, keys and values, the edge mask, relative position bias, patch merging and position resizing. It also contains the DINO loss and update used in §6.</Prose>
<Program file="vision-mechanisms.py" title="Windows, merging, resizing and the DINO loss"/>

<Prose>torchvision ships the same two operations as <code>ShiftedWindowAttention</code> and <code>PatchMerging</code>. The next program copies our weights into them and compares outputs and gradients. Run it beside <code>vision-mechanisms.py</code>.</Prose>

<Prose>The comparison uses a 6×9 grid because it divides evenly into 3×3 windows. Our code never reads from padding; torchvision pads with zeros and lets them be read, and it blocks masked pairs with −100 instead of minus infinity. Grids that need padding can therefore give different results. <a href={"https://docs.pytorch.org/vision/0.29/_modules/torchvision/models/swin_transformer.html"}>torchvision's Swin source</a> shows both choices.</Prose>

<Program file="vision_library_bridge.py" title="The same Swin operations in torchvision"/>
<CodeBlock kind="output" filename="vision_library_bridge_output.txt">{`shifted-window output error: 1.6653345369377348e-16
input/parameter gradients: matched; odd-grid merge shape: (1, 3, 4, 8)`}</CodeBlock>
<Prose>This run used Python 3.12.8, PyTorch 2.6.0 and torchvision 0.21.0. The difference is rounding error.</Prose>

<Prose><strong>Try it:</strong> change the grid to 9×12 and compare again, then to 5×7. The first should agree. The second needs padding and will not; to make it agree you would have to change which patches may be read, not loosen the tolerance.</Prose>

<H3>Deeper: Swin V2 changes the operator, not only the model size</H3>
<Prose>Everything above is Swin V1, which normalizes a record before attention or the feed-forward network. Swin V2 normalizes the result instead, just before adding the saved copy. To see that the order matters, replace attention by a very simple branch that only adds the bias <code>[0.5,−1,2,0]</code>.</Prose>
<NormOrderFigure/>
<Prose>Both start from <code>[1,2,3,4]</code> and both add that same saved copy (cyan wire) at the end. V1 normalizes, then adds the bias. V2 adds the bias, then normalizes. The final records differ.</Prose>
<MathBlock>{String.raw`\text{pre: }x+F(\operatorname{LN}(x)),\qquad \text{residual post: }x+\operatorname{LN}(F(x)).`}</MathBlock>
<Prose>This is also distinct from <code>LN(x + F(x))</code>, which would normalize the complete sum. The exact location of normalization affects activation and gradient routes; <a href="/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals">Transformer Block Architecture</a> develops those Jacobians. Swin V2 also changes patch merging to reduction followed by normalization, whereas the V1 merge we calculated normalizes before its reduction.</Prose>
<Prose>V2 also changes the score. It compares only the directions of query and key and controls the size of the score separately. Take the query <code>[3,4]</code>, which has length 5, and the key <code>[0,2]</code>, which has length 2.</Prose>
<CosineFigure/>
<Prose>Dividing each vector by its length moves it onto the unit circle: <code>[0.6,0.8]</code> and <code>[0,1]</code>. Their dot product, the cosine of the angle, is 0.8. Multiply by a learned scale. If the learned number is <InlineMath>{String.raw`\log 10`}</InlineMath>, the scale is 10 and the score is 8. The released code never lets the scale exceed 100, and it defines what happens for a zero vector.</Prose>
<MathBlock>{String.raw`s_{ij}=\exp(\min(\alpha,\log100))\,\frac{q_i^Tk_j}{\lVert q_i\rVert_2\lVert k_j\rVert_2}+b(\Delta r,\Delta c)`}</MathBlock>
<Prose>Making a query longer does not change this score; a larger learned scale does, and it makes the weights more decisive. V1 divides by <InlineMath>{String.raw`\sqrt{d_h}`}</InlineMath> instead.</Prose>
<Prose>A bias table only covers offsets that fit in its window. V2 replaces the table by a small network that computes a bias for any offset. Follow an offset of 2 rows and −1 column in a window of side 4; the network's weights are made up for the example.</Prose>
<ContinuousBiasFigure/>
<Prose>Divide by the window side minus one, multiply by 8, then compress with a logarithm so that large offsets grow slowly. The small network returns one number, and 16 × sigmoid keeps the bias between 0 and 16. This is the transform in torchvision's code; the paper describes the logarithm slightly differently.</Prose>
<Prose><code>vision-objectives.py</code> in §6 implements the coordinate transform and the cosine score. A real V2 block also needs V2's normalization order, scale limit, bias network and merge order together. The <a href="https://arxiv.org/html/2111.09883v2#S3">Swin V2 paper</a> and <a href="https://docs.pytorch.org/vision/main/_modules/torchvision/models/swin_transformer.html">torchvision's source</a> show each of them.</Prose>

<H2>{"5. DeiT: use a teacher's decisions as another learning signal"}</H2>
<Prose>So far we have changed the encoder. How can a trained teacher help a new student? DeiT gives the student a second special token, <strong>DIST</strong>. CLS learns the label in the dataset; DIST learns the class the teacher chose. Follow the image from the top.</Prose>
<DistillationFigure/>
<Prose>The image enters two separate models. Inside the student, CLS and DIST both read the patches, and each has its own classifier head. Loss 1 compares the CLS head with the true label <InlineMath>y</InlineMath>. Loss 2 compares the DIST head with the teacher's class <InlineMath>{String.raw`\hat y`}</InlineMath>. Both train only the student. Once training ends, the teacher is no longer needed.</Prose>

<Prose>{"A Transformer architecture does not specify the entire training recipe. Data selection, augmentation, optimization, regularization and supervision all affect the result. DeiT demonstrated that a carefully trained image Transformer could be effective using ImageNet-1k alone, and introduced a particularly visual way to distill a teacher into a student. When augmentation helps, and when it changes the label, is the subject of "}<a href="/learn/topic/image-classification#5-augmentation-is-a-claim-about-labels">Image Classification</a>{"."}</Prose>

<H3>{"Hard and soft targets solve related but different problems"}</H3>

<Prose>{"With hard distillation, let "}<InlineMath>{"y"}</InlineMath>{" be the true label and "}<InlineMath>{"\\hat y_t=\\arg\\max_c z_{t,c}"}</InlineMath>{" the teacher's predicted class. For student logits "}<InlineMath>{"z_c"}</InlineMath>{" at CLS and "}<InlineMath>{"z_d"}</InlineMath>{" at DIST:"}</Prose>

<MathBlock>{"\\mathcal L=\\tfrac12\\operatorname{CE}(z_c,y)+\\tfrac12\\operatorname{CE}(z_d,\\hat y_t)."}</MathBlock>

<Prose>{"The cross-entropy implementation takes logits and applies its own log-softmax. If the true class is 2 and the teacher predicts 7, the heads receive different targets. This disagreement can carry a teacher error or reflect a crop whose visible content no longer matches the original image label. Inspect the image and protocol before deciding which."}</Prose>

<Prose>Soft distillation keeps the teacher's whole distribution <InlineMath>{String.raw`p_t=\operatorname{softmax}(z_t/T)`}</InlineMath>. A common loss is <InlineMath>{String.raw`T^2\operatorname{KL}(p_t\|p_s)`}</InlineMath> with <InlineMath>{String.raw`p_s=\operatorname{softmax}(z_d/T)`}</InlineMath>, mixed with the label loss. The temperature <InlineMath>T</InlineMath> sets how sharp the target is, and the factor <InlineMath>T^2</InlineMath> keeps the gradients at a similar size. The KL term is <InlineMath>{String.raw`\sum_c p_{t,c}\log(p_{t,c}/p_{s,c})`}</InlineMath>, so classes the teacher finds likely count most.</Prose>

<Prose>If the teacher's distribution is <code>[0.6,0.3,0.1]</code>, the hard target keeps only class 0. The student never learns that the teacher found class 1 plausible. The soft target passes that on, along with any mistakes in the teacher's probabilities. Neither form always wins.</Prose>

<Prose>{"The original DeiT paper's Table 3 reports 83.4% ImageNet top-1 for the distilled base model at 224 resolution after its 300-epoch training setting; the corresponding non-distilled base row is 81.8%. These are specific published comparisons, not expected scores for a new dataset or our small program. "}<a href={"https://proceedings.mlr.press/v139/touvron21a/touvron21a.pdf"}>{"DeiT paper, §4 and Table 3"}</a>{"."}</Prose>

<H3>{"Be precise about combining the heads"}</H3>
<Prose>Two trained heads leave a choice at prediction time: average their scores, or average their probabilities? Take three classes, with CLS scores <code>[−3,−2,0]</code> and DIST scores <code>[2,3,0]</code>.</Prose>
<FusionFigure/>

<Prose>The two averages pick different classes, because softmax is not linear. The DeiT paper describes averaging the two softmax outputs, but the released <code>DistilledVisionTransformer.forward</code> averages the two <strong>logit</strong> vectors. Our program follows the released code:</Prose>

<CodeBlock language="python" filename="distillation_step.py">{"cls_logits, dist_logits = student(images, return_heads=True)\nloss = 0.5 * F.cross_entropy(cls_logits, true_labels)\nloss += 0.5 * F.cross_entropy(dist_logits, teacher_labels)\ninference_logits = (cls_logits + dist_logits) / 2"}</CodeBlock>

<Prose>So read a checkpoint's forward method before combining its heads; the word “fusion” does not say which average is meant. <a href={"https://github.com/facebookresearch/deit/blob/main/models.py"}>The official DeiT code</a> shows its choice.</Prose>

<Prose>Our small experiment in §7 adds a DIST token and a small teacher. It does not reproduce the rest of DeiT's training recipe.</Prose>

<H2>{"6. DINO and DINOv2: learn features before assigning task labels"}</H2>
<Prose>DeiT's teacher already predicts named classes. What could a teacher supply when there are no human labels? DINO asks different views of one image to agree on a learned description. We now switch from supervised digit recognition to a representation-learning mechanism; the examples below do not train a DINO model.</Prose>
<Prose>Make three views of one image: A is the whole image, B is its mirror image and C is a small crop. The teacher sees only the two large views. The student sees all three. Each model returns a distribution over <strong>prototypes</strong>: learned outputs that need not match any named class.</Prose>
<CropPairsFigure/>
<Prose>Each filled cell is one loss term: the student's distribution for that column should match the teacher's for that row. The two cells where both saw the same view are skipped, so the student has to relate different views instead of copying. Four terms remain. A real training run also changes brightness and colour, and uses more small crops.</Prose>
<Prose>This can help a local region acquire information supported by the larger image. It also depends on the crop being useful: a blank crop or an unrelated object can create an inappropriate target. Agreement alone says nothing about whether the resulting representation distinguishes the tasks we care about.</Prose>
<H3>Build one teacher target before writing the loss</H3>
<Prose>Take one of those cells, with three prototypes. The teacher's scores are <code>t=[0.4,0.1,−0.2]</code>. A running average of earlier scores, the <strong>centre</strong>, is <code>c=[0.1,0,−0.1]</code>. Subtract the centre, divide by a positive <strong>temperature</strong>, here 0.2, and apply softmax.</Prose>
<TeacherTargetLab/>
<Prose>At the start, subtracting the centre gives <code>[0.3,0.1,−0.1]</code>, dividing gives <code>[1.5,0.5,−0.5]</code> and softmax gives <code>[0.665,0.245,0.09]</code>. The centre pulls down a prototype that has been winning for most images. The temperature sets how decisive one target is: lower it and the largest share grows. Adding the same amount to every score changes nothing, because softmax only sees differences.</Prose>
<MathBlock>{String.raw`q=\operatorname{softmax}((t-c)/\tau_t),\qquad \tau_t>0.`}</MathBlock>
<H3>What does the student change?</H3>
<Prose>Keep the target just computed and look at the student. Its scores are <code>s=[0.1,0.2,−0.1]</code> and its temperature is 0.5. The teacher target is <strong>detached</strong>: it tells the student where to go, but no gradient flows back into the teacher. Take a few steps and watch the student's bars approach the target's.</Prose>
<StudentLab/>
<Prose>Before any step the student's probabilities are <code>[0.346,0.422,0.232]</code>. Multiply each target share by minus the logarithm of the student's probability and add: the cross-entropy is 1.0489 nats. The student gives prototype 0 too little, so its gradient is negative and gradient descent raises that score. These steps change the scores directly; a real network would change its weights, and one change would affect many images.</Prose>
<MathBlock>{String.raw`p=\operatorname{softmax}(s/\tau_s),\quad \tau_s>0,\qquad \ell=-\sum_k q_k\log p_k,\qquad \frac{\partial\ell}{\partial s_k}=\frac{p_k-q_k}{\tau_s}\approx[-0.63885,0.35530,0.28355].`}</MathBlock>
<Prose>The gradient sums to zero because a common shift of every student logit leaves softmax unchanged. Derive it by differentiating log-softmax: <InlineMath>{String.raw`\partial\log p_j/\partial s_k=(\delta_{jk}-p_k)/\tau_s`}</InlineMath>, then use <InlineMath>{String.raw`\sum_jq_j=1`}</InlineMath>. This is a fixed-target derivative. Backpropagation through the student head and backbone continues using their ordinary chain rule; it does not differentiate through the teacher target.</Prose>
<Prose>The two temperatures do different jobs. The teacher's changes the target. The student's changes its own distribution and also divides the gradient. With a student temperature near 0.05, one step can jump past the target.</Prose>
<Prose>The target also moves during training, and that can reverse the student's direction. In this separate example the student never changes. Move one teacher score down from 0.4 to 0 and watch the gradient for prototype 0.</Prose>
<MovingTargetLab/>
<Prose>The gradient goes from +0.2 to −0.382, and the cross-entropy drops from 1.4126 to 1.2261 although the student learned nothing: the target moved. A falling self-distillation loss is therefore not a score of how good the features are.</Prose>
<H3>Two moving averages, two different jobs</H3>
<Prose>If no gradient reaches the teacher, how does it change? Its weights follow the student's weights slowly. Separately, the centre follows the average teacher score of each batch. In both cases the old value moves a tenth of the way towards the new one.</Prose>
<MovingAveragesFigure/>
<Prose>A teacher weight of 2 and a student weight of 4 give 0.9 × 2 + 0.1 × 4 = 2.2. This is an <strong>exponential moving average</strong> (EMA) over training steps. A centre entry of 0.1 and a batch mean of 0.5 give 0.14. The factor 0.9 is called the momentum, and real training uses different momentums for the two averages.</Prose>
<MathBlock>{String.raw`\theta_t\leftarrow m\theta_t+(1-m)\theta_s,\qquad c\leftarrow\mu c+(1-\mu)\overline t_{\mathrm{batch}}.`}</MathBlock>
<Prose>The complete two-view loss, detached targets and update functions are in <code>vision-mechanisms.py</code>, shown in §4. The <a href="https://arxiv.org/html/2104.14294v2#S3">original DINO method and algorithm</a> connect these local operations to the multi-crop training recipe.</Prose>
<H3>Agreement alone is not enough</H3>
<Prose>If every image produces the same distribution, the views can agree while the representation carries no useful image distinctions. With three zero teacher and student logits, both distributions are uniform, the cross-entropy is <InlineMath>{String.raw`\log3`}</InlineMath> and the student gradient is zero. A zero center and a lower temperature do not break equal-logit symmetry. This stationary case explains why data, augmentations, schedules and representation evaluation matter. Real DINO training usually avoids it.</Prose>
<H3>What DINOv2 adds: retain local information as well as a summary</H3>
<Prose>The losses so far compare one summary per view. How can the model also learn what belongs at each place in the image? DINOv2 adds a second task, called <strong>iBOT</strong>: hide some patches from the student and let it describe them. Follow patch 5, outlined in amber.</Prose>
<MaskedPatchFigure/>
<Prose>The student cannot see patch 5; a learned mask vector takes its place, so it must use the surrounding patches. The teacher sees the whole image. The patch loss compares their two descriptions of patch 5, as distributions over prototypes. It does not ask the student to redraw the hidden pixels. The image loss is the crop comparison from before: it compares the student's CLS with the teacher's CLS for another view. Each loss has its own heads, and patches that were not masked enter no patch loss.</Prose>
<Table caption="What each part of DINOv2 does" headings={['Part','Acts on','Why it is there']} rows={[
 ['Image loss (DINO)','CLS distributions of different views','One summary of the whole image'],
 ['Patch loss (iBOT)','Masked patches','Local detail, which the summary can ignore'],
 ['Separate heads','Two sets of prototypes','The two losses need not share outputs'],
 ['Balancing','Prototype use across a batch','Stops a few prototypes taking every image'],
 ['KoLeo','Directions of image features','Spreads images apart'],
 ['Curated data, high resolution','Images and patch grids','A loss cannot replace good data'],
 ['Distillation from a large model','Smaller released models','A fixed teacher, not the moving average'],
 ]}/>
<H3>Deeper: alternate two balancing constraints</H3>
<Prose>Softmax balances the shares of one image. <strong>Sinkhorn–Knopp balancing</strong> also asks that, over a whole batch, every prototype gets used equally. Take two images (rows) and three prototypes (columns), with starting amounts <code>[[1,2,3],[3,1,1]]</code>. Divide everything by the total, then take turns: rescale every column to one third, rescale every row to one half. Totals that miss their goal are orange.</Prose>
<BalancingLab/>
<Prose>Fixing the columns disturbs the rows, and fixing the rows disturbs the columns, but by less each time. After three rounds, doubling the rows gives each image's target shares, and the column sums are 0.668, 0.666 and 0.666, where exact balance would be two thirds.</Prose>
<Prose>Real code starts from scores, takes exponentials, and adds the sums over all devices. When comparing two implementations, check whether images are rows or columns. Every amount must stay above zero: a column of zeros cannot be rescaled.</Prose>
<Prose><strong>Why rescaling works.</strong> With a fixed strictly positive kernel matrix <InlineMath>K</InlineMath> and positive desired sample/prototype masses <InlineMath>r,c</InlineMath> with the same total, balancing finds a nonnegative matrix close to that kernel while satisfying both marginals. One precise formulation minimizes generalized KL divergence, not Euclidean distance:</Prose>
<MathBlock>{String.raw`\min_{Q\ge0}\sum_{i,k}\left[Q_{ik}\log\frac{Q_{ik}}{K_{ik}}-Q_{ik}+K_{ik}\right]\quad\text{subject to}\quad \sum_kQ_{ik}=r_i,\quad \sum_iQ_{ik}=c_k.`}</MathBlock>
<Prose>Lagrange multipliers give <InlineMath>{String.raw`\log(Q_{ik}/K_{ik})+\alpha_i+\beta_k=0`}</InlineMath>, so the solution has the form <InlineMath>{String.raw`Q=\operatorname{diag}(u)K\operatorname{diag}(v)`}</InlineMath>. Fix column factors and choose row factors to meet their targets; then reverse those jobs. For these positive inputs and matching masses, alternating rescaling converges to the unique KL projection. Three rounds approximate that limit. Zeros can remove required support; underflow can introduce such zeros accidentally. Real code works with logarithms and adds sums across devices. <a href="https://colab.research.google.com/github/gpeyre/ot4ml/blob/main/notebooks/2-sinkhorn.ipynb">Peyré's Sinkhorn notebook</a> develops the projection and scaling derivation.</Prose>
<H3>Deeper: spread directions without pretending to assign classes</H3>
<Prose>Prototypes can be used evenly while the image features still crowd together. <strong>KoLeo</strong> pushes the features themselves apart. It looks at directions only, so every feature has length 1. Take A, B and C and find each one's nearest neighbour.</Prose>
<NeighbourFigure/>
<Prose>A and C are both nearest to B; B has an A/C tie. Each selected distance is <InlineMath>{String.raw`\sqrt2`}</InlineMath>. The mean negative logarithm is approximately −0.346574: a negative loss value is valid. As two directions approach coincidence, the distance approaches zero and this idealized penalty grows without bound.</Prose>
<MathBlock>{String.raw`u_i=x_i/\lVert x_i\rVert_2,\qquad \mathcal L_{\mathrm{KoLeo}}=-\frac1n\sum_i\log\min_{j\ne i}\lVert u_i-u_j\rVert_2.`}</MathBlock>
<Prose>When two features coincide, the logarithm is undefined, so code adds a small number to the distance; PyTorch's and DINOv2's versions differ slightly from ours there. Spreading features apart does not give them meaning, and it does not guarantee that rare kinds of image are described well. The <a href="https://arxiv.org/html/2304.07193v2#S4">DINOv2 paper</a> explains how the parts are combined.</Prose>
<Prose><strong>Why it pushes neighbours apart.</strong> The gradient of minus the log distance points along the line between the two features, away from the neighbour. Because the features are scaled to length 1, growing longer does not help; only turning does. If the nearest neighbour changes, the gradient jumps to the new one.</Prose>
<H3>Deeper and current: give internal computation its own records</H3>
<Prose>Researchers noticed that in large models a few patch outputs grow unusually long and stop describing their place in the image: the model uses them as scratch space. <strong>Registers</strong> are extra learned records that give it scratch space of its own.</Prose>
<RegisterFigure/>
<Prose>All five records read each other. At the end, only the two patch outputs go back to their places in the image grid. CLS is kept as the summary and the registers are dropped. The <a href="https://arxiv.org/html/2309.16588v2">registers paper</a> does not say that every model needs exactly four. It trains the registers together with the model, and simply inserting untrained ones into a finished checkpoint is not the same method. <a href="https://arxiv.org/abs/2506.08010">Later work</a> does add untrained registers to a finished model, but it also moves the unusually large activations into them.</Prose>
<H3>Deeper and current: encode two spatial axes in the attention match</H3>
<Prose>DINOv3, a later family, no longer adds position vectors. It turns queries and keys instead: one pair of numbers turns by an angle set by the patch's row, another pair by an angle set by its column. Here the angle is a quarter turn per row or column, for the patch in row 1, column 0.</Prose>
<AxialRotationFigure/>
<Prose>The query <code>[1,0,1,0]</code> becomes <code>[0,1,1,0]</code>: its first pair turned, its second did not. Keys turn by their own patch's row and column, and values never turn. Released models use many different angles; <a href="https://github.com/facebookresearch/dinov3/blob/main/dinov3/layers/rope_position_encoding.py">DINOv3's code</a> lists them. <a href="/learn/path/full-curriculum/positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals">Positional Encodings</a> shows why the match then depends only on how far apart two patches are.</Prose>
<H3>Deeper and current: preserve relationships, not absolute coordinates</H3>
<Prose>In very long training runs, patch features slowly get worse. DINOv3's <strong>Gram anchoring</strong> holds them to an earlier snapshot of the teacher. It does not compare the features themselves, only how similar each pair of patches is. A <strong>Gram matrix</strong> lists all those dot products; for vectors of length 1 they are cosines. Which changes alter it? Turn one feature, then press Reset and turn all four together.</Prose>
<GramLab/>
<Prose>Turning all four together changes no pair, so the difference stays 0. Turn only feature 3, from 270° to 0°, and it lands on feature 0. Six units of squared difference appear, or 6/16 = 0.375 on average over the sixteen entries.</Prose>
<MathBlock>{String.raw`U_i=x_i/\lVert x_i\rVert_2,\quad G=UU^T,\quad \mathcal L=\frac1{n^2}\lVert G-G_*\rVert_F^2.`}</MathBlock>
<Prose>Here <InlineMath>{String.raw`G_*`}</InlineMath> is the fixed reference Gram matrix and the Frobenius norm squares and sums all matrix entries. With <InlineMath>{String.raw`D=UU^T-G_*`}</InlineMath> symmetric, the unit-coordinate gradient is <InlineMath>{String.raw`4DU/n^2`}</InlineMath>. To return it to a raw nonzero feature, remove its radial component and divide by raw length:</Prose>
<MathBlock>{String.raw`\nabla_{x_i}\mathcal L=\frac{(I-u_i u_i^T)(\nabla_U\mathcal L)_i}{\lVert x_i\rVert_2}.`}</MathBlock>
<Prose>This gradient can turn a feature but not lengthen it. Turning all the features together leaves the Gram matrix alone, so this loss cannot fix the coordinate system, and it does not by itself make features useful for a task. The <a href="https://arxiv.org/html/2508.10104v1#S4">DINOv3 paper</a> gives the training motivation; <a href="/learn/path/full-curriculum/self-distillation-byol-dino-dinov2?module=self-supervised-learning">Self-Distillation</a> follows the training method further.</Prose>
<Prose>DINO asks for agreement between two views. Other methods ask for something else, such as hidden pixels or a caption. <a href="/learn/topic/self-supervised-vision-an-overview-mae-dino-simclr-clip#1-one-question-four-answers">Self-Supervised Vision: An Overview</a> puts the four families side by side, and shows on small pictures what each demand makes a network ignore.</Prose>
<H3>Implement the losses and check them against PyTorch</H3>
<Prose>This program implements the Gram loss and its gradient, the DINO loss, balancing, KoLeo, the pair rotation and the two Swin V2 formulas. It checks them against PyTorch's automatic gradients and against small finite differences.</Prose>
<Program file="vision-objectives.py" title="The losses of this section, checked against PyTorch"/>
<CodeBlock kind="output" filename="vision-objectives_output.txt">{`DINO loss: 1.0489189855883116 student gradient: [-0.6388526872346243, 0.35530090009294835, 0.2835517871416762]
Mean normalized Gram loss: 0.6338040866333122 largest finite-difference error: 6.761458060111636e-11
Balanced prototype totals: [0.6682241582943826, 0.6661272462064307, 0.6656485954991864]
KoLeo loss: -0.3465735902799727 nearest indices: [1, 0, 1]
All comparisons with PyTorch and finite differences agree.`}</CodeBlock>
<Prose>This run used Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0. The program rejects inputs for which a loss is undefined, such as a feature of length zero.</Prose>

<H2>{"7. Run a small image study and interpret every result"}</H2>
<Prose>We now have enough to build and test a complete system. Return to the 8×8 digits. Before looking at any result, see which images may influence what.</Prose>
<DataSplitFigure/>
<Prose>The weights are fitted on 1,200 images. During training, 300 other images decide which update to keep. The 1,797 test images come from different writers and are used once, after that decision.</Prose>

<Prose>The images come from the <strong>Optical Recognition of Handwritten Digits</strong> collection. Each 8×8 image counts the marked pixels in 4×4 blocks of a 32×32 scan, so every cell is a whole number from 0 to 16. We divide by 16. This is not MNIST, and these are not photographs. <a href={"https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits"}>UCI dataset, CC BY 4.0</a>.</Prose>

<Prose>The training file has 3,823 images from 30 writers. We take 120 images per digit to fit the weights and 30 per digit for validation, chosen with NumPy's generator seeded with 173. No image appears twice, within or across the files. The collection does not say who wrote which image, so a writer can appear in both our fitting and validation images, but never in the test images.</Prose>

<H3>{"What stays the same, and what changes?"}</H3>

<Prose>The program below loads the data, defines and trains three models, and saves the results. Run it beside the <code>optdigits</code> files:</Prose>

<CodeBlock language="bash" filename="train-digits.sh">{"python vision-study.py"}</CodeBlock>

<Prose>All results in this section come from one run with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 (CPU) and scikit-learn 1.9.1, on one CPU thread. Other versions can give other numbers. With PyTorch 2.6.0 the first two models came out the same, but the third stopped at a different update and got 1,651 test images right instead of 1,658. The <a href={"/learn-code/vision-transformers-vit-deit-swin-dinov2/data-provenance.md"}>data and settings</a> are listed separately.</Prose>

<Program file="vision-study.py" title="Train and compare three small image models"/>

<Prose>{"The CNN has two small convolutions and a 32-wide feature layer. The ViT has sixteen 2×2 patch tokens, a 32-wide CLS representation, two pre-normalization blocks, four heads of width 8, and FFNs of width 64. The distilled student adds DIST and its head. Its common tensors are copied from the plain ViT's initial state; the extra token/position start at zero and its head starts as a copy of the CLS head."}</Prose>

<Prose>{"Each model receives 600 AdamW updates, learning rate 0.002, weight decay 0.01 on all parameters, and batches of 128 sampled with replacement from the same seed 301 index stream. There is no augmentation, learning-rate schedule, dropout or stochastic depth. Every 50 updates, validation cross-entropy is measured; the smallest value selects the checkpoint, with ties going to the earliest. The fixed test pool is evaluated afterward. This recipe is far simpler than DeiT's or DINO's."}</Prose>

<Prose>The trained CNN is the teacher. Its answers differ from the true labels on 8 of the 1,200 fitting images. The student with DIST also has an extra token and an extra head, so a difference from the plain ViT is not due to the teacher's answers alone.</Prose>

<Prose>When should training stop? Every 50 updates the validation images were scored, giving thirteen measurements per model. Rings mark the lowest cross-entropy of each run; the update at the ring is the one we keep.</Prose>
<ValidationLab/>
<Prose>The lines only connect the dots. The plain ViT is best at update 350 and then gets slightly worse; the other two are best near the end. The kept models gave these results:</Prose>

<Table caption="The three kept models" headings={['Model','Parameters','Kept update','Validation, correct of 300','Test, correct of 1,797','Test cross-entropy (nats)']} rows={[['Small CNN (teacher)','15,386','550','293','1,723','0.13587'],['Plain ViT','18,218','350','285','1,630','0.38152'],['ViT with DIST','18,612','600','283','1,658','0.30758']]}/>

<Prose>{"Distillation improves this student's test count and cross-entropy, but the CNN remains stronger. The distilled student's validation count is lower than the plain student's, even though its validation cross-entropy is lower. That is possible because checkpoint selection minimizes a probability-sensitive loss, not simply the number of correct argmax decisions. A few confident mistakes can matter substantially to cross-entropy."}</Prose>

<Prose>This is one run of each model with one small budget. It does not show how much another random seed would change, and it does not rank the architectures in general. The CNN winning on 1,200 tiny images is an ordinary result.</Prose>

<H3>{"Features and their classifier are separate parts"}</H3>

<Prose>Keep each trained model fixed, remove its classifier and use its 32 output numbers as features. Then fit a new classifier on them, with <code>StandardScaler</code> followed by <code>{"LogisticRegression(C=1, max_iter=2000)"}</code>, using the fitting images only. For comparison, fit the same classifier on the 64 raw pixels.</Prose>

<Table caption="A new linear classifier on fixed inputs" headings={['Input','Test, correct of 1,797','Test cross-entropy (nats)']} rows={[['64 raw pixels','1,695','0.16831'],['CNN features','1,725','0.12642'],['Plain ViT, CLS','1,637','0.41823'],['ViT with DIST, CLS only','1,648','0.34947']]}/>

<Prose>{"The raw-pixel baseline is strong on these already normalized small images. The distilled CLS readout uses only CLS, whereas that network's original classifier fuses CLS and DIST. Its score need not match the two-head score. A linear readout can improve the count but worsen cross-entropy, as happens for plain ViT here. It fits a different decision surface with a different regularizer."}</Prose>

<Prose>All three networks were trained with labels, so this only shows how features are tested. To test DINO features you would use a DINO checkpoint and images it has not seen.</Prose>

<H3>Change a real image</H3>
<Prose>Tables hide single images. How much can one pixel matter? This is the third test image, a 2 that the plain ViT gets wrong. Click a pixel and change its count. The trained weights stay as they are.</Prose>
<PixelLab/>
<Prose>At the start the model gives digit 2 a probability of only 0.019. Lower the selected pixel, row 2, column 3, from 13 to 3 and it rises to 0.997. One pixel decides this image, which says little about how a 2 is recognized in general. Compare the first image, a 0 with probability 0.998: changing its pixel in row 2, column 4 from 0 to 16 only lowers that to 0.997.</Prose>
<H3>Follow one image through the trained model</H3>
<Prose>Now look inside, with the same 2 and no edits. Start with patch 5. Each strip below is one vector, one cell per number: amber is positive, blue is negative, and stronger colour means larger.</Prose>
<StemTraceFigure/>
<Prose>This is the projection of §1 with trained numbers: four pixels become 32. Adding the learned vector for position 5 gives the record of patch 5. Doing this for all sixteen patches, and adding the CLS record on top, gives everything the first block receives:</Prose>
<WorkspaceFigure/>
<H3>See what one attention head reads</H3>
<Prose>Each block has four heads, and in each head every record reads all seventeen. Which patches does a head use? Choose a block, a head, a reader and a source. The numbers below then show how that one weight comes about and what is passed on. An even split over the 17 records would give each a weight of 1/17 ≈ 0.0588.</Prose>
<HeadLab/>
<Prose>The query has eight numbers because each head works with a quarter of the 32. The query comes from the reader; the key and value come from the source; each is a learned 8×32 map of the normalized record. Their scaled dot product is the score, and softmax over all seventeen scores gives the weight. A weight is a share of one read. It is not a class probability and does not show by itself what decided the answer.</Prose>
<HeadTableFigure/>
<H3>Write the result back without losing the record</H3>
<Prose>Follow the CLS record through the first block. The cyan wire carries the saved copy past the steps between.</Prose>
<BlockTraceFigure/>
<Prose>In the attention half, the four heads return eight numbers each. Joined, not averaged, they make 32; the output map mixes them, and the saved record is added. In the feed-forward half the strip doubles to 64 numbers and returns to 32. GELU, <InlineMath>{String.raw`\operatorname{GELU}(x)=x\Phi(x)`}</InlineMath> with <InlineMath>{String.raw`\Phi`}</InlineMath> the standard normal distribution function, keeps positive numbers and nearly erases negative ones, so the blue cells fade. Normalization divides by <InlineMath>{String.raw`\sqrt{\operatorname{Var}(x)+10^{-5}}`}</InlineMath> and applies a learned gain and offset.</Prose>
<Prose>The second block does the same with its own weights. After that, only CLS is used: normalize it and turn it into ten class scores.</Prose>
<ReadoutTraceFigure/>
<Prose>The white outline marks the highest score, which is not the true class: this is the image the model gets wrong.</Prose>
<Prose>Softmax, cross-entropy and the gradients of the classifier follow the rules in <a href="/learn/path/full-curriculum/loss-functions-ce-mse-focal-contrastive-triplet?module=deep-learning-fundamentals">Loss Functions</a>.</Prose>
<H3>Move patches with or without their positions</H3>
<Prose>§2 claimed that swapping two patches matters only if their positions stay behind. Test it on the first image, a 0.</Prose>
<PatchSwapLab/>
<Prose>With positions staying in place, the model is told that two parts of the digit have traded places, and its scores change a lot. With positions moving along, the same records are only listed in another order, and the scores stay the same up to rounding.</Prose>
<Prose>These drawings run the saved weights in your browser. The results match PyTorch to about five decimal places.</Prose>
<H3>Check the saved models yourself</H3>
<Prose>You can check the saved models without training. The program below reloads them, recomputes the ViT in plain NumPy, compares it with PyTorch, and repeats the pixel and patch edits. Keep <code>vision-study.py</code>, <code>vision-models.json</code>, <code>study-results.json</code> and the <code>optdigits</code> files beside it.</Prose>
<Program file="check-saved-model.py" title="Reload the trained models and check them in NumPy"/>

<H2>{"8. Use image features for a real task"}</H2>
<Prose>The classifier used only the final CLS record. The sixteen final patch records also describe the image, each for its own place. What can we do with them?</Prose>

<H3>{"A spatial feature map is not a segmentation mask"}</H3>

<Prose>Each patch has 32 numbers, too many to look at. Principal component analysis (PCA) finds the directions in which the features of the training images vary most. Call the first three PC1, PC2 and PC3. Project every patch on them and draw one map per direction, lighter for higher values. Click a patch to compare.</Prose>
<PatchMapLab/>
<Prose>The colours show numbers, not objects or classes. To get a patch's three coordinates, subtract the average training feature <InlineMath>{String.raw`\mu_{\mathrm{train}}`}</InlineMath> and project on the three directions, the columns of <InlineMath>{String.raw`B_{\mathrm{train}}`}</InlineMath>:</Prose>
<MathBlock>{String.raw`z=(h-\mu_{\mathrm{train}})B_{\mathrm{train}},\qquad h\in\mathbb R^{32},\quad B_{\mathrm{train}}\in\mathbb R^{32\times3}.`}</MathBlock>
<Prose>Both come from the 1,200 × 16 = 19,200 patches of the fitting images and stay the same for every image shown. <a href="/learn/path/full-curriculum/pca-dimensionality-reduction?module=classical-ml">PCA and Dimensionality Reduction</a> derives the directions.</Prose>
<Prose>Here the three directions explain about 22.72%, 16.76% and 10.50% of the variation, 49.98% together, so half of it is not drawn. If PCA were refitted for each image, the maps could not be compared, and a direction may flip its sign without any loss.</Prose>

<Prose>Can a patch find a similar patch in another image? Divide both features by their lengths and take the dot product: the cosine similarity. Here patch 5 of the first image searches the second.</Prose>
<MatchingLab/>
<Prose>The best matches are patches 10, 2 and 14, with cosines 0.362, 0.296 and 0.290. There is always a best match, even when nothing fits. These are different digits, the similarities are low, and the model was trained to classify, not to match parts.</Prose>

<Prose>{"The mechanism nevertheless explains a useful application: "}<strong>{"copy detection and image retrieval"}</strong>{". A global image embedding can find similar images despite some appearance changes; local patch matching can inspect whether corresponding regions agree. Distinguishing a cropped copy from two different but similar products requires labeled evaluation pairs and geometric verification. Similarity by itself cannot establish identity, ownership or authenticity. DINO's paper explicitly studies retrieval and copy detection; the later vision lessons can develop the full evaluation. "}<a href={"https://arxiv.org/html/2104.14294v2#S4.SS2"}>{"DINO §4.2.1"}</a>{"."}</Prose>

<Prose>Matching is one use. Another is <strong>dense prediction</strong>: an output for every place in the image. Attach the same small linear head to every patch feature, then enlarge the grid of scores. Here are four features of two numbers each.</Prose>
<DenseHeadFigure/>
<Prose>The scores 2.5, −0.5, 1.5 and 0.5 are stretched to 4×4 by bilinear interpolation (<code>align_corners=False</code>). Sixteen outputs still come from four features. For segmentation, interpolate the class scores and pick the class afterwards; averaging class numbers would mix unrelated classes.</Prose>
<Prose>The program below computes exactly this head, then checks it and its gradients against <code>nn.Linear</code>.</Prose>
<Program file="dense-feature-head.py" title="One head for every patch feature"/>
<CodeBlock kind="output" filename="dense-feature-head_output.txt">{`Coarse scores: [[[[2.5, -0.5], [1.5, 0.5]]]]
Fine scores: [[[[2.5, 1.75, 0.25, -0.5], [2.25, 1.625, 0.375, -0.25], [1.75, 1.375, 0.625, 0.25], [1.5, 1.25, 0.75, 0.5]]]]
Feature, weight and bias gradients agree with nn.Linear.`}</CodeBlock>
<Prose>In a real system the head has one output per class, or one for a quantity such as depth. With 14-pixel patches, a 518-pixel image gives 37 patches per side. Enlarging the output adds no new measurements and does not guarantee sharp edges. The head must be trained on masks or measured depths, even if the model below it stays fixed.</Prose>

<Prose>{"This makes a less obvious application easy to interpret: a remote-sensing encoder may supply patch features to a canopy-height estimator. The features encode image patterns; a regressor learns the relationship to measured heights. Pixel size, geographic split, acquisition conditions and target units become part of the evaluation. The DINOv3 report explores this domain, but there is no reason to assume a generic natural-image checkpoint gives calibrated heights without that task-specific work. "}<a href={"https://arxiv.org/html/2508.10104v1#S8"}>{"DINOv3 geospatial study, §8"}</a>{"."}</Prose>

<H3>{"Attention is one internal quantity, not the entire explanation"}</H3>

<Prose>{"A CLS-to-patch row shows how one head mixes its values at one layer. It omits other heads, the value projection, earlier layers, residual streams and the classifier. With 16 patches plus CLS, uniform attention has weight "}<InlineMath>{"1/17"}</InlineMath>{" at every token. If a display excludes CLS and renormalizes the remaining weights, it should say so, because the 16 patch weights alone do not add up to one."}</Prose>

<Prose>{"Attention rollout composes attention matrices, often with a residual approximation. It can be an informative visualization but still does not replace the network's actual value/FFN computation. Perturbation gives an actual input–output contrast for the chosen edit, with its own limit: masking a region can create an out-of-distribution image. Use maps to pose a testable question, then measure the effect relevant to that question."}</Prose>

<H3>{"Checkpoint preparation is part of the model"}</H3>

<Prose>{"For a pretrained system, record the exact checkpoint and its model configuration. Then preserve its expected color channels, pixel range, resize/crop policy, interpolation, normalization, patch size, special tokens and output layout."}</Prose>

<Prose>{"A PIL RGB image usually supplies byte-range input to a processor that rescales and normalizes. An already rescaled float image may require disabling the processor's rescaling; otherwise it can be divided twice. “All ViTs use mean 0.5” is false: normalization belongs to a checkpoint's training pipeline."}</Prose>

<Prose>{"In "}<code>{"timm"}</code>{", resolve the data configuration before creating a transform:"}</Prose>

<CodeBlock language="python" filename="timm_transform.py">{"import timm\nfrom PIL import Image\n\nmodel = timm.create_model(\"vit_base_patch16_224\", pretrained=True).eval()\ndata_config = timm.data.resolve_data_config(model.pretrained_cfg)\ntransform = timm.data.create_transform(**data_config, is_training=False)\nimage = Image.open(\"example.png\").convert(\"RGB\")\nimage_tensor = transform(image).unsqueeze(0)"}</CodeBlock>

<Prose>We did not run this example: it downloads about 330 MB of weights the first time and needs an image of your own, <code>example.png</code>. Asking timm for <code>{"num_classes=8"}</code> creates an 8-class head but does not train it. Switching to <code>{"eval()"}</code>, turning off gradients and leaving parameters out of the optimizer are three different steps. <a href={"https://huggingface.co/docs/timm/quickstart"}>timm quickstart</a>.</Prose>

<Prose>The next program extracts DINOv2 features from your own images. It expects the <code>facebook/dinov2-small</code> checkpoint and processor in a local folder and never uses the network. It returns CLS and patch features and a table of image similarities:</Prose>

<CodeBlock language="bash" filename="extract-features.sh">{"python inspect-pretrained-features.py --checkpoint ./dinov2-small --output features.npz image-a.png image-b.png"}</CodeBlock>

<Prose>We have not run this one either, since it needs the checkpoint. It is written for DINOv2 without registers and checks that the number of tokens is one CLS plus the patch grid. Models with registers, and DINOv3, arrange their tokens differently. The output format also depends on the library: Transformers returns one tensor, <code>last_hidden_state</code>, with CLS first, while <code>forward_features</code> in the official DINOv2 code returns a dictionary. <a href={"https://huggingface.co/docs/transformers/model_doc/dinov2"}>Transformers DINOv2 documentation</a>, <a href={"https://github.com/facebookresearch/dinov2/blob/main/dinov2/models/vision_transformer.py"}>official DINOv2 code</a>.</Prose>

<Program file="inspect-pretrained-features.py" title="DINOv2 features from your own images"/>

<H3>{"Choose an experiment before choosing a fashionable model"}</H3>

<Prose>{"For a new catalog classifier, begin with an explicit label set, grouped image/product split and a held-out evaluation. Fit a simple baseline, then a linear classifier on fixed features from a suitable checkpoint. Inspect errors by category, crop size and image source. Measure latency and memory on the actual deployment device with the intended batch, dtype and preprocessing."}</Prose>

<Prose>{"If fixed features cannot tell the classes apart, compare partial or full fine-tuning under a validation protocol. If there is useful unlabeled in-domain data, continued representation learning is another experiment, with data contamination, compute and forgetting to assess. There is no universal “fine-tune only when the gap exceeds 3%” or guaranteed ranking between those choices."}</Prose>

<Prose>{"Text-defined zero-shot labels require an image–text alignment mechanism. "}<a href="/learn/topic/clip-language-supervised-visual-learning#6-sentences-as-a-classifier">CLIP</a>{" and SigLIP are examples, and DINO-based systems can add text alignment too; a bare visual feature vector does not acquire that ability simply by calling softmax. "}<a href={"/learn/path/full-curriculum/vision-language-models-clip-siglip-blip-2?module=nlp-cv-multimodal"}>{"Vision-Language Models"}</a>{" covers the pairwise objective of SigLIP. Promptable masks require a prompt encoder and mask-prediction system, developed in "}<a href={"/learn/path/full-curriculum/foundation-models-for-segmentation-sam-sam-2?module=nlp-cv-multimodal"}>{"Foundation Models for Segmentation"}</a>{". Pixel reconstruction objectives belong in "}<a href={"/learn/path/full-curriculum/masked-autoencoders-mae-beit-data2vec?module=self-supervised-learning"}>{"Masked Autoencoders"}</a>{". These are distinct uses of learned visual representations, not interchangeable promises attached to “ViT.”"}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: explain, calculate, intervene and choose"}</H2>

<Prose>The core exercises are 1–4, 7 and 8. Exercises 5, 6 and 9 belong to the deeper sections. Try each one before opening its hint or solution.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A rectangular camera image"}</H3>

<Prose>{"An RGB image is 96×160. Use 8×8 patches and width 64, with one learned CLS and a learned absolute position for every token. How many pixel positions, patches and sequence tokens are there? What is the input width of the patch projection? Count all patch-projection weights and biases, the CLS parameter and the position table. What changes if DIST and its position are added, before counting its classifier?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Keep channel values separate from pixel positions. The grid is rectangular. Count the special token parameter independently from its positional vector."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>There are 15,360 pixel positions and 46,080 RGB values. The patch grid is 12×20, so <InlineMath>N=240</InlineMath> and <InlineMath>S=241</InlineMath>. Each patch has <InlineMath>{String.raw`8^2\cdot3=192`}</InlineMath> values. The parameters are <InlineMath>{String.raw`192\cdot64+64+64+241\cdot64=27{,}840`}</InlineMath>: projection weights, projection biases, CLS and positions. DIST adds one 64-wide token and one 64-wide position, giving 27,968 parameters and 242 tokens, before counting its classifier.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>2. Two readings, one token</H3>
<Prose>A heat sensor reports strips of three temperatures, stored as whole numbers from 0 to 255. A projection turns a strip <code>[a,b,c]</code> into two features: <code>2a − c + 10</code> and <code>b + c − 5</code>. Find the token for <code>[120,35,60]</code>. Then find a different strip of whole numbers with the same token. What does that mean for everything after the projection?</Prose>
<details><summary>Hint</summary>
<Prose>Change <code>a</code> by 1. What must <code>c</code> do to keep the first feature? What must <code>b</code> then do to keep the second?</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The token is <code>[190,90]</code>: 240 − 60 + 10 and 35 + 60 − 5. Raising <code>a</code> by 1 adds 2 to the first feature, so <code>c</code> must rise by 2, and then <code>b</code> must fall by 2. The strip <code>[121,33,62]</code> also gives <code>[190,90]</code>. If both strips arrive at the same position with the same surroundings, no later layer can tell them apart. Three numbers were squeezed into two, so some change always goes unseen; another projection would hide a different one.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>3. A larger window near the edge</H3>
<Prose>A satellite image gives a 12×12 grid of patches. Layer 1 uses 4×4 windows. Layer 2 uses 4×4 windows shifted by 2, with a correct edge mask. Every read is a plain average. Which original patches reach the patch at row 0, column 9, and with what share each? Compare with the patch at row 5, column 9.</Prose>
<details><summary>Hint</summary>
<Prose>First find the shifted window of the reader. Its borders lie at rows and columns 2, 6 and 10. Then count how many of its patches come from each layer-1 window.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>Row 5, column 9 sits in the shifted window of rows 2–5 and columns 6–9: 16 patches, four from each of four layer-1 windows. Those windows cover rows 0–7 and columns 4–11, which is 64 original patches. Each original patch has share 1/16 in its own window and reaches the reader through 4 of 16 middle patches, so its final share is 4/16 × 1/16 = 1/64.</Prose>
<Prose>Row 0, column 9 sits at the top edge, where the shifted window is cut to rows 0–1 and columns 6–9: 8 patches, four from each of two layer-1 windows. Only the 32 original patches in rows 0–3 and columns 4–11 reach it, each with share 4/8 × 1/16 = 1/32.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A teacher makes a different decision"}</H3>

<Prose>{"The true class is 2. A frozen teacher predicts class 0. The student's CLS probabilities are "}<code>{"[0.2,0.5,0.3]"}</code>{", and its DIST probabilities are "}<code>{"[0.6,0.1,0.3]"}</code>{". Compute the half-and-half hard distillation loss. Which head is trained toward which class? Does the teacher need to run when deploying the student?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Each cross-entropy selects the probability assigned by its own head to its own target. Class indices are zero-based."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The loss is "}<InlineMath>{"-\\tfrac12\\log0.3-\\tfrac12\\log0.6\\approx0.85740"}</InlineMath>{" nats. CLS is trained toward class 2, DIST toward class 0. The teacher gets no gradient and is unnecessary for the student's deployed forward pass. The two targets conflict for this image; distillation does not make the teacher automatically correct. The final prediction additionally depends on how the two heads are combined, which is separate from these two training targets."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>5. Where does a resized position come from?</H3>
<Prose>A model was trained on 96×192 images with 16-pixel patches, width 48 and two prefix rows. You want to run it on 160×160 images. How many rows do the old and new position tables have, and how many numbers does the table gain? Which old grid row does row 4 of the new grid mostly come from?</Prose>
<details><summary>Hint</summary>
<Prose>With <code>align_corners=False</code>, the centre of new row <InlineMath>r</InlineMath> lies at old row <InlineMath>{String.raw`(r+0.5)\cdot h_{\mathrm{old}}/h_{\mathrm{new}}-0.5`}</InlineMath>.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The old grid is 6×12 and the new one 10×10. The tables have 2 + 72 = 74 and 2 + 100 = 102 rows, so the table gains 28 × 48 = 1,344 numbers. New row 4 lies at <InlineMath>{String.raw`4.5\cdot6/10-0.5=2.2`}</InlineMath>, so it comes mostly from old row 2 with a smaller part from row 3. The grid got taller but narrower: rows are stretched while columns are squeezed from 12 to 10.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>6. One step of self-distillation</H3>
<Prose>A model has two prototypes. The teacher's target is <code>[0.8,0.2]</code>. The student's scores are 0 and 0.25 × ln 3 ≈ 0.2747, and its temperature is 0.25. Find the student's probabilities and the gradient of the two scores. Then take one step with rate 0.1. What probability does prototype 0 have now?</Prose>
<details><summary>Hint</summary>
<Prose>Dividing the second score by 0.25 gives ln 3, so the two exponentials are 1 and 3.</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The probabilities are <code>[0.25,0.75]</code>. The gradient is <code>(p − q) / 0.25 = [−2.2,2.2]</code>. The step changes the scores to 0.22 and 0.0547. Their difference divided by 0.25 is 0.6614, so prototype 0 now has probability 1 / (1 + e<sup>−0.6614</sup>) ≈ 0.660. It moved from 0.25 most of the way to 0.8 in one step, because the low temperature makes the gradient large.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>7. Find the step that differs</H3>
<Prose>The same ViT runs in a notebook and in a phone app. For one photo their image features have cosine similarity 0.62, and there is no error message. You run four tests and measure the cosine between the two outputs each time: the same prepared tensor in both gives 1.0000; the same decoded pixel array in both gives 0.9996; a photo file taken with the phone held sideways gives 0.9991; a photo file taken with the phone upright gives 0.62. Which step is at fault? Which steps can you rule out, and why does a ViT react so strongly to this fault?</Prose>
<details><summary>Hint</summary>
<Prose>Each test starts one step earlier than the one before it. What is different about the last two files?</Prose>
</details>
<details><summary>Solution</summary>
<Prose>The fault lies in reading the file. Phones store upright photos sideways with a note saying how to turn them, and one of the two programs ignores the note. The first test rules out the weights and the model code. The second rules out resizing, cropping and normalization. The third shows that file reading works when no turning is needed.</Prose>
<Prose>Turning the image puts every patch at another place, so it meets another position vector, and the pixels inside each patch are turned too. A convolutional network would react as well, but here both the patch content and its position change. To confirm, apply the stored rotation in both programs and repeat the last test.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>8. Recognize individual turtles</H3>
<Prose>Biologists have 9,000 underwater photos of 400 sea turtles, taken from five boats over six years. Each turtle has a unique pattern of face scales. Given a new photo, they want to know which turtle it is, or that it has not been seen before. Design a test of fixed ViT features for this. Name the split, the images to search, the measure, one thing you would look at by eye, and a failure you expect.</Prose>
<details><summary>Possible solution</summary>
<Prose>Split by time: search photos from the earlier years with photos from the last year, so water, camera and turtle age differ as they will in use. Photos from one dive belong on the same side. Keep some turtles out of the searched images entirely, to test “not seen before”. Report how often the right turtle is among the first 1 and first 5 results, and, for the unseen turtles, how often the best similarity stays under a threshold chosen on other turtles.</Prose>
<Prose>Look at wrong matches next to their query. Expect the features to match water colour, boat or viewing angle instead of scales, and expect a left side to match no right side of the same turtle. Compare with a simple baseline, such as cropping the head first. If the crop helps more than a larger model, background was the problem.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>9. Two sets of features with one Gram matrix</H3>
<Prose>Three patch features have three numbers each and length 1: <code>[1, 0, 0]</code>, <code>[2/3, 1/3, 2/3]</code> and <code>[0, 1, 0]</code>. Write their Gram matrix. Replace only the third by <code>[0, 0, 1]</code> and compute the sum of squared differences. Then go back, and find a different value for <em>only the second</em> feature, still of length 1, that leaves the Gram matrix exactly as it was.</Prose>
<details><summary>Hint</summary>
<Prose>A dot product multiplies matching numbers. Which number of the second feature is always multiplied by 0?</Prose>
</details>
<details><summary>Solution</summary>
<Prose>First and second give 2/3, first and third 0, second and third 1/3, with 1 on the diagonal. After the replacement, the second and third give 2/3 and the other products stay as they were. One product changed by 1/3 and appears twice in the matrix, so the sum is 2 × 1/9 = 2/9 ≈ 0.222.</Prose>
<Prose>Change the second feature to <code>[2/3, 1/3, −2/3]</code>. The first and third features have 0 in the last place, so its sign never enters a dot product, and the length is still 1. The new set is the mirror image of the old one. In general, two sets with the same Gram matrix differ only by turning or mirroring the whole set, so the Gram loss fixes how the patches relate but not the directions themselves.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>A closing project</H3>

<Prose>Use the trained digit models without changing their test results. Follow one correctly classified and one misclassified image from patches to class scores. Make one change of your own, such as covering a patch, and compare. Say whether the outcome tells you something about the projection, the positions, the reach of attention, or only about this one model. Then propose one new training experiment that your findings justify, with new test images: the current ones have been looked at.</Prose>

<Prose>A good explanation names the input, what you changed, what stayed the same, what you measured and one limit.</Prose>

<Prose>{"The next topic in this module is "}<a href={"/learn/path/full-curriculum/mixture-of-experts-transformers-moe?module=deep-learning-fundamentals"}>{"Mixture-of-Experts Transformers"}</a>{". It changes which feedforward experts process a token. Keep that separate from Swin's restriction on which tokens exchange information through attention."}</Prose></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. References and another way to learn it"}</H2>

<Prose>You do not need these to follow the lesson. They offer another explanation, the original evidence or code to read. Links and versions were checked in October 2026.</Prose>

<ul><li>{""}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/vision-transformer.html"}>{"Dive into Deep Learning, §11.8: Transformers for Vision"}</a>{": a free, code-oriented route through patch embedding, the encoder, model assembly and training. Its convolutional patch implementation and exercises are particularly useful; the discussion's broad scaling language should be read alongside the conditions in the original experiments."}</li><li>{""}<a href={"https://cs231n.stanford.edu/slides/2025/lecture_8.pdf"}>{"Stanford CS231n Lecture 8 slides, 2025"}</a>{" and "}<a href={"https://www.youtube.com/watch?v=RQowiOF_FvQ"}>{"Stanford Online's accompanying lecture video"}</a>{": another visual explanation for learners who benefit from a spoken progression. Slides 100–109 trace image→patch→projection→attention→pooling. The slides illustrate mean pooling, a useful contrast with CLS; the recording offers a separate spoken route."}</li><li>{""}<a href={"https://arxiv.org/html/2010.11929v2"}>{"Dosovitskiy et al., An Image Is Worth 16×16 Words"}</a>{": original ViT architecture, resolution adaptation, data/compute comparisons and attention analyses. Read §3 before interpreting the particular benchmark protocols in §4."}</li><li>{""}<a href={"https://proceedings.mlr.press/v139/touvron21a/touvron21a.pdf"}>{"Touvron et al., Training Data-Efficient Image Transformers and Distillation Through Attention"}</a>{", with "}<a href={"https://github.com/facebookresearch/deit/blob/main/models.py"}>{"official model code"}</a>{": supervised hard/soft distillation and the second token. Compare the paper's fusion wording with the released forward method, as developed in §5 here."}</li><li>{""}<a href={"https://arxiv.org/html/2103.14030v2"}>{"Liu et al., Swin Transformer"}</a>{": §3 and Figures 2–4 explain the spatial hierarchy and shifted windows. Trace original coordinates through the roll before reading its throughput comparisons."}</li><li><a href="https://arxiv.org/html/2111.09883v2#S3">Swin V2 method</a> and <a href="https://docs.pytorch.org/vision/main/_modules/torchvision/models/swin_transformer.html">official Torchvision implementation</a>: compare residual-post-normalization, cosine scale, continuous relative bias and merge order with the V1 route in §4.</li><li><a href="https://colab.research.google.com/github/gpeyre/ot4ml/blob/main/notebooks/2-sinkhorn.ipynb">Gabriel Peyré’s Sinkhorn notebook</a>: a separate worked route through entropic regularization, diagonal scaling and alternating constraints. Connect its positive-kernel construction with the finite-round prototype balancing in §6.</li><li>{""}<a href={"https://arxiv.org/html/2104.14294v2"}>{"Caron et al., Emerging Properties in Self-Supervised Vision Transformers"}</a>{": DINO's cross-view objective, EMA teacher, centering/sharpening and representation evaluations. Its algorithm and collapse discussion complement the worked gradient here."}</li><li>{""}<a href={"https://arxiv.org/html/2304.07193v2"}>{"Oquab et al., DINOv2"}</a>{": §4–5 explain the combined objectives and implementation, with the evaluation protocol distinguishing a frozen backbone from a trained downstream head."}</li><li>{""}<a href={"https://arxiv.org/html/2309.16588v2"}>{"Darcet et al., Vision Transformers Need Registers"}</a>{" and "}<a href={"https://arxiv.org/html/2508.10104v1"}>{"Siméoni et al., DINOv3"}</a>{": deeper reading about nonspatial tokens, dense-feature behavior and relational regularization. DINOv3 §3.2 and §4.2–4.3 develop its architecture and relational objective; its full training and deployment are beyond this lesson's small experiment."}</li><li>{""}<a href={"https://huggingface.co/docs/timm/quickstart"}>{"timm quickstart"}</a>{", "}<a href={"https://huggingface.co/docs/transformers/model_doc/dinov2"}>{"Transformers DINOv2 interface"}</a>{", and "}<a href={"https://github.com/facebookresearch/dinov3"}>{"official DINOv3 repository"}</a>{": use the interface and preprocessing for the actual checkpoint. DINOv3's access/license terms differ from DINOv2's; inspect the version you intend to use."}</li><li>{""}<a href={"https://doi.org/10.24432/C50P49"}>{"UCI Optical Recognition of Handwritten Digits"}</a>{": E. Alpaydin and C. Kaynak, 1998, CC BY 4.0. The files and "}<a href={"/learn-code/vision-transformers-vit-deit-swin-dinov2/data-provenance.md"}>{"notes on the data"}</a>{" come with this lesson."}</li></ul></section>
 </ModelProvider></div>,
};
