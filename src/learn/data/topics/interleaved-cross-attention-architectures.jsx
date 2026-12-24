import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/cross-attention-reading-flow/XaShared.jsx';
import { QuestionsFigure, ReadFigure, TraceFigure, ProjectionFigure, HeadShapesFigure, ResidualFigure, MaskFigure } from '../../components/lesson-labs/cross-attention-reading-flow/XaReadFigures.jsx';
import { MatchLab, PermissionLab, ShapesLab, PairingLab, HeadsLab, CreditLab } from '../../components/lesson-labs/cross-attention-reading-flow/XaReadLabs.jsx';
import { FusionFigure, SourceFigure, AnswerShiftFigure, ResamplerFigure, GateFigure, FrozenFigure, BrokenRouteFigure } from '../../components/lesson-labs/cross-attention-reading-flow/XaRouteFigures.jsx';
import { ArrivalLab, PlacementLab, IndirectLab, CollisionLab, GateLab } from '../../components/lesson-labs/cross-attention-reading-flow/XaRouteLabs.jsx';
import { FlamingoFigure, BlipFigure, LlavaFigure, IdeficsFigure, ObjectivesFigure } from '../../components/lesson-labs/cross-attention-reading-flow/XaModelFigures.jsx';
import { SplitFigure, PatchesFigure, ClassifierFigure } from '../../components/lesson-labs/cross-attention-reading-flow/XaStudyFigures.jsx';
import { LossLab, ResultsTable, MismatchLab, ReadsLab, StepsLab, EditLab } from '../../components/lesson-labs/cross-attention-reading-flow/XaStudyLabs.jsx';
import { PairsLab, PayloadLab, ReuseFigure, StaleLab, YocoFigure, YocoLab } from '../../components/lesson-labs/cross-attention-reading-flow/XaCacheLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const code = '/learn-code/interleaved-cross-attention-architectures/', assets = '/learn-assets/interleaved-cross-attention-architectures/';
const path = id => `/learn/path/full-curriculum/${id}?module=deep-learning-fundamentals`;
/** A file name that may break after _ and -. */
const breakable = name => name.split(/(?<=[_-])/).map((part, i) => <span key={i}>{part}<wbr /></span>);
const Eq = ({ children }) => <div className="neural-equation"><MathBlock>{children}</MathBlock></div>;

export default { title: 'Interleaved / Cross-Attention Architectures', readTime: '~80 min read + experiments and practice', hasIntegratedGuide: true, content: () => <div className="xa-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Dot products, softmax and residual connections; the lesson repeats each step where it is needed.">See how a question reads a separate memory such as an image, what comes back, and what can be kept for the next question.</LessonIntro>

<Prose>One picture can answer many questions. “Which digit is this?” and “Is it even or odd?” need the same pixels but different answers. Cross-attention lets the question decide what to take from the image. We start with one small read, place it inside larger models, and then look inside a small trained one.</Prose>

<Prose opening="prerequisites">The lesson <a href={path('self-attention-multi-head-attention')}>Self-Attention &amp; Multi-Head Attention</a> introduces queries, keys and values. <a href={path('residual-connections-skip-connections')}>Residual Connections</a> explains the path around a layer, <a href={path('batch-layer-group-rms-normalization')}>Normalization</a> explains how rows are rescaled, and <a href={path('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a> shows how an image becomes a list of rows.</Prose>

<H2>{"1. A query reads a memory"}</H2>

<Prose>Here is a handwritten digit with two questions. The answers come from its label; no model has been asked yet.</Prose>
<QuestionsFigure />
<Prose>A model that looks only at the question cannot know the answer. A model that looks only at the image does not know what is being asked. The question has to fetch something from the image.</Prose>

<Prose>In the next drawing the question reads three pieces of the image, A, B and C. A thicker line means a larger share.</Prose>
<ReadFigure />
<Prose>Half of what comes back is from A, and a quarter each from B and C. The image itself does not change. Another question would produce other shares from the same three pieces.</Prose>

<Prose><strong>Where do the shares come from?</strong> The question has a <strong>query</strong>, a list of numbers that says what it looks for. Each piece of the image has a <strong>key</strong>, which says what it offers, and a <strong>value</strong>, the numbers it hands over. A model learns all three. Here they are small enough to follow by hand.</Prose>
<TraceFigure />
<Prose>Read the upper half first. The query is (√2, 0), about (1.41, 0). Multiply it with each key, add up, and divide by √2, the square root of the key’s width. Row A gets the score ln 2, about 0.69; the others get 0. The exponentials are 2, 1 and 1. Dividing by their sum, 4, gives the shares. In the lower half each value is multiplied by its share, and the three products add up to (1.5, 1.5).</Prose>

<Prose>Dividing by the root keeps scores from growing just because keys are longer. Turning scores into positive shares that add up to 1 is called <strong>softmax</strong>. Programs first subtract the largest score from all of them. That keeps the exponentials small and does not change the shares.</Prose>

<Eq>{"S=\\frac{QK^\\top}{\\sqrt{d_k}}"}</Eq>
<Eq>{"A_{ij}=\\frac{e^{S_{ij}}}{\\sum_{u} e^{S_{iu}}},\\qquad O=AV"}</Eq>

<Prose>Here <InlineMath>{"d_k"}</InlineMath> is the width of a key. Each line of <InlineMath>{"Q"}</InlineMath> belongs to one question, and each line of <InlineMath>{"K"}</InlineMath> and <InlineMath>{"V"}</InlineMath> to one memory row. The result <InlineMath>{"O"}</InlineMath> has one row per question, however many rows the memory has. In self-attention all three come from the same rows. In cross-attention, the queries come from one source and the keys and values from another.</Prose>

<Prose>What happens when the question looks for something else? Move the two numbers of its query.</Prose>
<MatchLab />
<Prose>Raise coordinate 1 and row B takes over. With both numbers negative, C wins, although its key is all zeros: the other two now score below zero.</Prose>

<H3>Some rows may be off limits</H3>

<Prose>Often a question may not read every row, for instance because an image has not arrived yet. A forbidden row is left out <em>before</em> the shares are computed. In the next lab there are two readers, and reader 0 may not read C. Try to change its answer by changing the value of C.</Prose>
<PermissionLab />
<Prose>Reader 0 now divides by 3, not by 4. Its shares are 2/3 and 1/3, and it gets (4/3, 4/3). Nothing you do to C’s value changes that. Reader 1 still reads C, so its answer moves.</Prose>
<Prose>If every row is forbidden, there is nothing to mix and softmax has no answer. A program then has to skip the read, or provide an “empty” row that can always be read.</Prose>

<Prose>The <a href="/learn-code/self-attention-multi-head-attention/trajectory_attention.py">attention program of the self-attention lesson</a> also computes such a read. Next we add the learned maps that produce queries, keys and values.</Prose>

<H2>{"2. Shapes reveal the architecture"}</H2>

<Prose>So far Q, K and V were given. A model makes them with three learned maps. The question rows X (cyan) pass through one map, and the memory rows M pass through two.</Prose>
<ProjectionFigure />
<Prose>The results are exactly the Q, K and V from section 1. One memory row can offer one thing for matching and hand over another, because the key map and the value map are different.</Prose>

<Prose>Each learned map is stored as outputs × inputs, like the weight of <code>nn.Linear</code> in PyTorch. Our data lie in rows, so the map is flipped in the formula. The bias terms <InlineMath>{"b"}</InlineMath> are 0 in this example.</Prose>
<Eq>{"Q=XW_Q^\\top+b_Q"}</Eq>
<Eq>{"K=MW_K^\\top+b_K,\\quad V=MW_V^\\top+b_V"}</Eq>

<Prose>The two sources can have different lengths and different widths. Which size in the result comes from which source? Change the counts.</Prose>
<ShapesLab />
<Prose>Queries and keys need the same width, because they are multiplied. The carried width can be anything. With T question rows and S memory rows there are T × S shares, and the result has T rows.</Prose>

<Prose>A model usually reads with several <strong>heads</strong> at once. Each head has its own small Q, K and V. This drawing shows four heads with 7 question rows and 11 memory rows. The sizes are to scale.</Prose>
<HeadShapesFigure />
<Prose>Each head returns 7 rows of width 8. Side by side they are 32 wide. The question rows are 48 wide, so a learned output map turns 32 numbers into 48. Only then can the result be added to the question rows.</Prose>

<Prose>Does each head read something else? This layer has random weights and has never been trained. It reads five rows with two heads. Choose one of three questions.</Prose>
<HeadsLab />
<Prose>The heads divide their attention differently. Their four numbers each are joined, not averaged, and the output map can mix all eight. Training may or may not give a head a job that people can name.</Prose>

<Prose><strong>Does the order of the memory matter?</strong> Reverse the stored rows, or only their values.</Prose>
<PairingLab />
<Prose>As long as every key keeps its value, the order makes no difference. If a row also carries its position in the image, that position must move with it, and so must its permissions.</Prose>

<H3>Add the read to the question row</H3>

<Prose>The result is usually added to the question row it belongs to. That row travels around the read without change.</Prose>
<ResidualFigure />
<Prose>The first row becomes (1, 0) + (1.5, 1.5) = (2.5, 1.5). A plain read always lies between the values it mixes. The output map and this addition can move the new row anywhere.</Prose>
<Eq>{"Y=X+[O_1,\\ldots,O_H]\\,W_O^\\top+b_O"}</Eq>

<H3>{"Deeper: matching credit and carried-value credit"}</H3>

<Prose>How does a layer learn to read better? Suppose reader 0 should have received (0.5, 2.5) but got (1.5, 1.5). Its error G is (1, −1). The loss, half the squared error, is 1. A <strong>gradient</strong> tells each number how the loss changes when that number grows a little. In the drawing, gradients are orange.</Prose>
<CreditLab />
<Prose>A value has a simple job: it is handed over. Its gradient is its share times the error. For C that is (0.25, −0.25).</Prose>
<Prose>A key decides about shares, and shares compete: when one grows, the others shrink. So each row’s match with the error, G·V, is compared with the average over all rows (the column “−mean”). At the start the matches are 2, −4 and 0, and their average, weighted by the shares, is 0. Row C is exactly average, so its key does not learn, although its value does. Change C’s value and watch the balance break.</Prose>

<Prose>For any number of rows the same steps read:</Prose>
<Eq>{"dV=A^\\top G,\\qquad dA=GV^\\top"}</Eq>
<Eq>{"dS_{ij}=A_{ij}\\Bigl(dA_{ij}-\\sum_u A_{iu}\\,dA_{iu}\\Bigr)"}</Eq>
<Eq>{"dQ=\\frac{dS\\,K}{\\sqrt{d_k}},\\qquad dK=\\frac{dS^\\top Q}{\\sqrt{d_k}}"}</Eq>
<Prose>Forbidden rows get no gradient. From here the gradients pass back through the learned maps. The memory collects two of them, one through the keys and one through the values:</Prose>
<Eq>{"dX=dQ\\,W_Q,\\qquad dM=dK\\,W_K+dV\\,W_V"}</Eq>
<Eq>{"dW_Q=dQ^\\top X,\\quad dW_K=dK^\\top M"}</Eq>
<Eq>{"dW_V=dV^\\top M"}</Eq>

<H3>The same read in PyTorch</H3>

<Prose>PyTorch has two ready-made functions. <a href="https://docs.pytorch.org/docs/2.14/generated/torch.nn.functional.scaled_dot_product_attention.html"><code>scaled_<wbr />dot_<wbr />product_<wbr />attention</code></a> (SDPA) takes finished queries, keys and values, so their widths are up to you. <a href="https://docs.pytorch.org/docs/2.14/generated/torch.nn.MultiheadAttention.html"><code>nn.<wbr />MultiheadAttention</code></a> (MHA) also does the projections and splits one width evenly over its heads. Its options <code>kdim</code> and <code>vdim</code> are the widths of the inputs.</Prose>
<Prose>The two disagree about masks. Here is one permission grid, written for each function. T stands for True and F for False.</Prose>
<MaskFigure />
<Prose>In SDPA, True means “may read”. In MHA, True means “blocked”. So <code>~allowed</code> is right for MHA. To see each head’s shares, call MHA with <code>need_<wbr />weights=<wbr />True, average_<wbr />attn_<wbr />weights=<wbr />False</code>.</Prose>
<Prose>Both functions also have the option <code>is_<wbr />causal=<wbr />True</code>. It is meant for a text that reads itself, where each row may read only itself and earlier rows. It cannot express which images have arrived. Pass the permission grid for that.</Prose>

<Prose>This short program repeats the read with the forbidden row. It needs the file <code>cross_<wbr />attention_<wbr />mechanisms.<wbr />py</code> from section 4 beside it.</Prose>
<CodeBlock language="python" filename="read_example.py">{`import numpy as np
from cross_attention_mechanisms import head, head_pullback

q = np.sqrt(2) * np.eye(2)
k = np.array([[np.log(2), 0], [0, np.log(2)], [0, 0]])
v = np.array([[2., 0], [0, 4], [2, 2]])
allowed = np.array([[True, True, False], [True, True, True]])

answer, trace = head(q, k, v, allowed)
print("shares")
print(trace["weights"].round(3))
print("answers")
print(answer.round(3))

# Gradient of the loss at the two answers; only reader 0 has an error.
back = head_pullback(trace["tape"], [[1., -1.], [0., 0.]])
print("value gradients")
print(back["value"].round(3))`}</CodeBlock>
<CodeBlock language="text" filename="output.txt">{`shares
[[0.667 0.333 0.   ]
 [0.25  0.5   0.25 ]]
answers
[[1.333 1.333]
 [1.    2.5  ]]
value gradients
[[ 0.667 -0.667]
 [ 0.333 -0.333]
 [ 0.     0.   ]]`}</CodeBlock>

<H2>{"3. Three choices that are easy to confuse"}</H2>

<Prose>An image and a text can meet in many ways. Three separate choices are involved: in what order they arrive, how their rows are combined, and in which layers.</Prose>

<H3>Order: what has arrived?</H3>

<Prose>In a longer conversation, images and text alternate. That is called <strong>interleaved</strong> input. Arcs show which image each piece of text may read.</Prose>
<ArrivalLab />
<Prose>At first each text reads the latest image before it. Switch to every earlier image, and the second question can read both. Move image A back, and the first question has nothing to read. It then needs the fallback from section 1.</Prose>

<H3>Fusion: one stream or a separate memory?</H3>

<Prose>The order does not say how the two meet inside the model. Here are two Transformer blocks for the same image and text. The plus signs mark where a row is added back after passing around a step.</Prose>
<FusionFigure />
<Prose>In the first design, the text rows read one another and then, in an extra step, read the image. The image rows stay as they are. In the second design, image and text stand in one list, and ordinary self-attention handles both. Normalization is left out of the drawing.</Prose>

<H3>Placement: in which layers?</H3>

<Prose>A separate memory does not have to be read in every layer. How many reads does a 12-layer model get?</Prose>
<PlacementLab />
<Prose>Fewer reads cost less, but give the text fewer chances to look. An architecture can have interleaved input <em>and</em> cross-attention; Flamingo in section 5 has both.</Prose>

<H3>A route through earlier text</H3>

<Prose>If text 2 may only read image B, does it know anything about image A? Text 1 has read A, and text 2 can read text 1. Each layer first lets the text read itself, then the images. In this toy version reading A adds 1 and reading B adds 2.</Prose>
<IndirectLab />
<Prose>With one layer, text 1 learns about A too late to pass it on. From the second layer on there is a route. Set the carried amount to 0: the route is still there, but nothing travels along it. A possible route does not prove that a trained model uses it.</Prose>

<H3>What a row already contains</H3>

<Prose>Before the text reads anything, an encoder turns each video frame into a state. A state may already contain other frames.</Prose>
<SourceFigure />
<Prose>With a two-way encoder, the state of frame 1 also contains frames 2 and 3. A text that may only read state 1 then still learns about the future. For a finished sentence or a finished video that is fine. For live video it is a leak, and no mask on the final read can remove it.</Prose>

<H3>{"Shift the answer, then choose supervised positions"}</H3>

<Prose>Now let the model write an answer, “red bicycle”. During training it gets the correct earlier words as input. Each word must be predicted before it is shown.</Prose>
<AnswerShiftFigure />
<Prose>With the shift, “start” predicts “red”, and “red” predicts “bicycle”. Without it, every target already stands in the input, and the model can copy. The question’s own words usually do not count in the loss. The model still reads them, of course.</Prose>
<Eq>{"L=-\\sum_{r}\\log p(a_r\\mid \\text{image},\\text{question},a_{<r})"}</Eq>
<Prose>A very small training loss is therefore no proof of learning. Check first that no target is visible.</Prose>

<H2>{"4. Compressing a memory and opening a gate"}</H2>

<Prose>An image can produce hundreds of rows. Reading all of them in many layers is expensive. A <strong>resampler</strong> reads them once with a few learned queries, called slots, and keeps only what the slots return. Brighter violet means a larger share.</Prose>
<ResamplerFigure />
<Prose>Four slots read sixteen patches, so sixteen rows become four. These slots were set by hand to look for ink, empty paper, the top and the bottom. Trained slots find their own jobs, and those need not match places in the image. The <a href={path('long-context-sequence-models-transformer-xl-griffin-perceiver')}>Perceiver lesson</a> shows how to repeat such reads.</Prose>

<Prose><strong>What can get lost?</strong> The simplest compressor stores only the mean. Circles are the stored numbers and the diamond is their mean.</Prose>
<CollisionLab />
<Prose>The memories (1, 3) and (2, 2) both leave the mean 2. A later reader that sees only this 2 cannot say which memory had the larger number. More layers after it do not help. A trained compressor keeps what its training tasks needed; a new kind of question may need something else.</Prose>

<H3>{"Start an inserted adapter at the old network's function"}</H3>

<Prose>Suppose we add a visual read to a language model that already works well. The new part is untrained and would disturb it. A <strong>gate</strong> starts closed and opens during training. Read the drawing from left to right: X is the old row and F is the update from the new part.</Prose>
<GateFigure />
<Eq>{"Y=X+\\tanh(\\alpha)\\,F"}</Eq>
<Prose>At α = 0 the update is multiplied by 0, so Y = X. The model starts out exactly as it was. That holds at the start only; later training can still change what it knows.</Prose>
<Prose>How can a closed gate learn? Look at the orange numbers, for a target of 3. The update F gets gradient 0, because it is multiplied by 0. The gate’s own number α gets −4, so it can move. Once the gate is open, F learns too.</Prose>
<Eq>{"\\frac{\\partial L}{\\partial \\alpha}=(1-\\tanh^2\\alpha)\\,\\frac{\\partial L}{\\partial Y}\\cdot F"}</Eq>
<Eq>{"\\frac{\\partial L}{\\partial F}=\\tanh(\\alpha)\\,\\frac{\\partial L}{\\partial Y}"}</Eq>

<Prose>The next plot shows the loss for every position of the gate. The circle is where the gate is now, and the diamond is where one learning step takes it.</Prose>
<GateLab />
<Prose>From 0, one step moves α to 0.4, and the loss falls from 2 to 0.769. Set F to 0: the curve is flat and the gate stays shut. With a negative F, the gate learns to go below 0.</Prose>

<H3>{"Keep the needed derivative through frozen parameters"}</H3>

<Prose>In such a setup the old network is usually <strong>frozen</strong>: its weights are not updated. The new part may sit in front of it, so gradients must still travel through. Solid arrows run forward and dashed ones run back. The target is 3.</Prose>
<FrozenFigure />
<Prose>The output 2 misses the target 3, so its gradient is −1. On the way back the frozen weight multiplies it by 2, and <code>a</code> receives −2. That is what <code>requires_<wbr />grad_(False)</code> on the frozen weights does. Running the frozen layer inside <code>no_grad()</code>, or detaching its output, cuts the way back, and <code>a</code> cannot learn.</Prose>
<Prose>If nothing in front of a frozen image encoder is trained, its output can be computed once and saved. Keep image cropping and other random steps fixed then. Also note that <code>eval()</code> only changes layers such as dropout. It neither freezes weights nor stops gradients.</Prose>

<H3>{"Complete scratch and library mechanisms"}</H3>

<Prose>This program contains everything so far: the read, its gradients, the several-head block, a resampler and a gated residual. It computes the gradients by hand with NumPy and compares them with PyTorch.</Prose>
<RemoteCodeBlock source={`${code}cross_attention_mechanisms.py`} title="Cross-attention by hand and with PyTorch" />
<CodeBlock language="text" filename="output.txt">{`Read: [[1.5, 1.5], [1.0, 2.5]]
Third key and value gradients: [0.0, 0.0] [0.25, -0.25]
Hand-written gradients agree with PyTorch
Both PyTorch attention functions agree with the hand-written read
Gradient that passes through a frozen weight: -2.0`}</CodeBlock>
<Prose>The function <code>cross_block</code> projects both sources, splits them into heads, reads and joins. <code>cross_pullback</code> goes through the same steps backwards. The output comes from Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU.</Prose>

<H2>{"5. Read named models as design choices"}</H2>

<Prose>Four published models combine the parts you know in different ways. All four drawings have the same layout. An image goes through a vision encoder and a connector, and reaches the language model. The length of a bar shows its number of rows, always at the same scale. Each small box marked “text layers” stands for several layers.</Prose>

<H3>{"Flamingo: a resampler and two gated residual branches"}</H3>

<FlamingoFigure />
<Prose><a href="https://arxiv.org/html/2204.14198">Flamingo (2022)</a> keeps a separate memory. A resampler reduces each image to 64 rows, and trained reads in front of the frozen text layers use them. Each inserted block has two gated parts, a visual read and a small network, and both gates start at 0.</Prose>
<Prose>The resampler’s slots can read the image rows and one another. Each text piece directly reads only the latest image. Earlier images can still reach it through earlier text, as in section 3.</Prose>

<H3>{"BLIP-2: the objective changes access"}</H3>

<BlipFigure />
<Prose><a href="https://proceedings.mlr.press/v202/li23q/li23q.pdf">BLIP-2 (2023)</a> puts a trained network, the Q-Former, between a frozen image encoder and a frozen language model. Its 32 learned queries read the 257 image rows with cross-attention. A linear map then fits them to the language model, where they stand in front of the text.</Prose>
<Prose>Before that, the Q-Former is trained on image-text pairs with three goals. Each goal has its own rule about who may read whom. Rows read and columns are read.</Prose>
<ObjectivesFigure />
<Prose>To <em>contrast</em>, the model compares an image summary with a text summary, so neither may see the other. To <em>match</em>, it decides whether the two belong together, and both may see everything. To <em>generate</em> the text, each word may read the queries and earlier words, but not later ones. The queries also read the image; that is a separate step.</Prose>
<Prose>One version uses OPT, which continues a text directly. Another uses Flan-T5, where an encoder takes the image rows and the start of the text, and a decoder writes the rest.</Prose>

<H3>{"Original LLaVA and Idefics2: two prefix choices"}</H3>

<LlavaFigure />
<Prose>The first <a href="https://arxiv.org/pdf/2304.08485">LLaVA (2023)</a> has the simplest connector. A linear map changes the width of each row and keeps all of them. An image of 224 × 224 pixels in patches of 14 gives 16 × 16 = 256 rows. The drawing shows the first training stage. In the second, the language model is trained too. A later LLaVA uses a small network (MLP) in place of the linear map; that is a different recipe.</Prose>
<IdeficsFigure />
<Prose><a href="https://arxiv.org/html/2405.02246">Idefics2 (2024)</a> also puts image rows among the text, but first pools them down to 64. The drawing uses an image that gives 729 rows. All parts are adapted during training, some through small added weights. An image can also be shown as a whole plus four crops. That makes five views of 64 rows, or 320 rows.</Prose>
<Prose>So “it uses a resampler” and “it has a separate memory” are different statements. BLIP-2 and Idefics2 compress with cross-attention and still end up with one stream. These papers also differ in data and training, so the drawings do not say which design is better. <a href="/learn/topic/early-fusion-multimodality-llama-4#3-four-designs-same-weights-same-tuning">Early Fusion Multimodality</a> trains four small designs under equal conditions. <a href="/learn/topic/vision-language-models-clip-siglip-blip-2#7-three-ways-to-connect">Vision-Language Models</a> compares published results for both kinds.</Prose>

<H2>{"6. A complete small image-and-question experiment"}</H2>

<Prose>Those models are too large to look into here. A small one is not: it answers “which digit?” and “even or odd?” about handwritten digits. The <a href={`${code}digits-400.csv`}>400 images</a> come from the UCI collection <em>Optical Recognition of Handwritten Digits</em> by E. Alpaydin and C. Kaynak (CC BY 4.0). <a href={`${code}data-provenance.md`}>About the data</a> explains the selection.</Prose>

<SplitFigure />
<Prose>The images are divided first. Only then does each get its two questions. If the questions were divided instead, the same image could appear in training and in the test. The files do not say who wrote a digit, so the test does not show how the models handle new writers.</Prose>

<Prose>Each image is an 8 × 8 grid of ink counts from 0 to 16. It is cut into sixteen patches.</Prose>
<PatchesFigure />
<Prose>Dividing by 16 brings the counts between 0 and 1. Each patch is now a row of four numbers, and the image is a memory of sixteen rows. The model below turns each into 24 numbers and adds a learned row for its place.</Prose>
<ClassifierFigure />
<Prose>The question is a learned row of 24 numbers, one for each of the two questions. It reads the sixteen patches with three heads. The result is added to the question row. A small network (FFN) with normalization follows, and its result is added too. The last map gives twelve scores: ten for the digits and two for even and odd. Softmax turns them into probabilities, and training lowers the cross-entropy loss.</Prose>

<Prose>We compare three models. <strong>Cross</strong> is the one above, with 5,676 parameters. <strong>Gated</strong> adds a gate to the read, which starts at 0 (5,677). <strong>Flat</strong> has no attention: a plain network receives all 64 pixels and the question (4,908). Each is trained three times with different random seeds.</Prose>

<H3>{"Read the complete program before interpreting scores"}</H3>

<RemoteCodeBlock source={`${code}cross-attention-study.py`} title="Train and test all nine models" />
<Prose>In <code>QuestionClassifier</code>, the line <code>self.<wbr />read(query, memory, memory)</code> is the cross-attention: the question gives the queries, and the image gives keys and values. Training takes a minute or two on a CPU.</Prose>
<Prose>The results on this page were made with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0 on one CPU thread. With other versions, some counts for the cross and gated models come out a few answers higher or lower. The flat models gave the same counts in a second run.</Prose>

<Prose>How good is a model that never looks at the image? Always guessing one digit gets 8 of 80 right. Always guessing “even” gets 40 of 80. Together that is 48 of 160, or 30%.</Prose>
<ResultsTable />
<Prose>All nine models do much better than 48. The flat model is best, so a more elaborate read does not pay off on this small task. The gated models did open their gates: the final values of tanh(α) are about −0.413, 0.583 and 0.423.</Prose>

<Prose>Did the models learn the training images too closely? Compare the two losses as training goes on.</Prose>
<LossLab />
<Prose>In the first cross model the training loss falls to almost 0, while the loss on the checking images does not fall below about 0.34. The marks stand at five epochs, which are drawn equally far apart.</Prose>

<H3>{"Ask what the input control actually changed"}</H3>

<Prose>Do the models use the image at all? Give each question a wrong image and count the right answers. Each dot is one trained model, and the dashed line is the score without any image.</Prose>
<MismatchLab />
<Prose>With shuffled images the scores fall to about 48, so the models do depend on the image. Now choose the next image. The scores fall much less. The test images are sorted by digit, and the next image usually shows the same digit. A test like that looks strict but changes almost nothing.</Prose>

<H3>{"See which patches each head reads"}</H3>

<Prose>Where does the model look? Each small grid shows how one head divides its attention over the sixteen patches. Brighter violet means a larger share. The scale is the same in all grids.</Prose>
<ReadsLab />
<Prose>Ask the other question: the pattern changes, although the image is the same. Other seeds learn other patterns. A large share means that this patch was mixed in strongly. It does not prove that the patch decided the answer, because values, other heads and the path around the read count as well.</Prose>

<H3>{"Compute an edited image with one complete saved state"}</H3>

<Prose>The next two labs run the first cross model in your browser. What does it hold between its steps? The input is the zero from section 1. Amber cells are positive and blue ones negative.</Prose>
<StepsLab />
<Prose>The question row is the same for every image. The image enters only through what the heads return.</Prose>

<Prose>Now change the image. Set the ink of single pixels, or erase the lower half.</Prose>
<EditLab />
<Prose>After an edit there is no correct label any more: nobody wrote that digit. The lab shows what the model answers, not whether it is right.</Prose>

<Prose>The same calculation in Python needs <a href={`${assets}cross-11-state.json`}>the saved weights</a> and <a href={`${assets}observed-reads.json`}>the images</a> in one folder.</Prose>
<RemoteCodeBlock source={`${code}saved_cross_image.py`} title="Run the saved model on an edited image" />
<CodeBlock language="bash" filename="run-one-image.sh">{"python saved_cross_image.py --source 127 --question 1 --pixel 9 --value 15.375"}</CodeBlock>
<Prose>It computes every step with NumPy, repeats the read with PyTorch and checks that both agree. Image 127 is another zero. With more ink in this pixel, the answer is still class 10, “even”.</Prose>

<H2>{"7. Count the work and the cache you actually keep"}</H2>

<Prose>What do the two designs from section 3 cost? Attention compares pairs of rows. Each small square is one pair: the row of the grid reads and the column is read.</Prose>
<PairsLab />
<Prose>One shared stream compares every row with every other, (T + S)² pairs. With a separate memory only the text reads: T² pairs among the text and T × S with the image. When T = S, that is half as many. Blocked pairs may still be computed, depending on the program.</Prose>
<Prose>A pair costs <InlineMath>{"d_k+d_v"}</InlineMath> multiplications per head. Making queries, keys and values and the rest of the block cost extra. A resampler with M slots compares M × S pairs each time it reads the image, so a large image still costs something.</Prose>

<H3>Count all stored rows, not only the image</H3>

<Prose>When a model writes word by word, it stores keys and values so it need not compute them again. With one stream, every layer stores them for all image rows. With a separate memory, only the layers that read it do. In the drawing, width stands for layers and height for image rows. The area is the memory needed.</Prose>
<PayloadLab />
<Prose>The prefix has 32 layers and 576 image rows. With keys and values 1,024 wide and 2 bytes per number it needs 72 MiB. A memory of 64 rows, read in 8 layers, needs 2 MiB. Set the rows to 576: it is 18 MiB. So fewer layers save a factor of 4, and fewer rows a factor of 9.</Prose>
<Eq>{"\\text{bytes}=2\\cdot N\\cdot L\\cdot S\\cdot d\\cdot b"}</Eq>
<Prose>The 2 counts keys and values. N is the number of requests, L the number of layers, S the number of image rows, d the stored width and b the bytes per number. Text keys and values, the model’s weights and temporary results come on top. So do the original image rows, if the program keeps them as well. <a href={path('multi-head-latent-attention-mla')}>Multi-head latent attention</a> stores narrower rows.</Prose>

<H3>{"Project the memory once; do not cache the question's answer"}</H3>

<Prose>Someone asks three questions about one image. What can be kept?</Prose>
<ReuseFigure />
<Prose>The keys and values depend only on the image and the weights. They are computed once. Each question needs its own query, shares and answer.</Prose>
<Prose>The same holds for a resampler whose slots are fixed after training: its rows serve every question. If a resampler also looks at the question, its output cannot be reused for another question.</Prose>
<Prose>The stored rows are only right as long as the image and the weights stay the same. In the next lab one memory row changes, but the stored keys and values do not. The layer is the one from section 2. Question 1 may read rows A and B, question 2 may read A to D, and question 3 may read all five.</Prose>
<StaleLab />
<Prose>Changing E harms only question 3. The first two may not read it, so their answers stay right. That makes the mistake hard to notice. Change A instead, and all three are wrong. A program should therefore store the version of the image and of the weights together with the keys and values, and refuse them when either has changed.</Prose>
<RemoteCodeBlock source={`${code}cross_attention_cache.py`} title="Store a projected memory and refuse it when it is out of date" />
<CodeBlock language="text" filename="output.txt">{`checked: the same answers as nn.MultiheadAttention
checked: one reader at a time gives the same answers
checked: readers that may not see row 4 ignore its change
checked: the old stored memory is refused after the change`}</CodeBlock>
<Prose>The function <code>project_memory</code> runs once, and <code>read_memory</code> runs for every question. Run the program inside <code>no_grad()</code>, as it does: during training the gradients would be needed. Each layer has its own maps, so layers cannot normally share stored keys and values. (Python 3.12.8, PyTorch 2.6.0, CPU.)</Prose>

<H3>Deeper: a text can be a memory too</H3>

<Prose>In translation, the memory holds the encoded words of the source sentence. The grids in section 3 apply here as well. A two-way encoder mixes later words into every row. That is fine when the whole sentence is there before translation starts. A live interpreter needs a causal encoder, because otherwise every new word changes the rows already stored.</Prose>

<H3>Deeper: one stored memory for many layers (YOCO)</H3>

<Prose><a href="https://arxiv.org/html/2405.05254">YOCO</a> is a pure language model whose second half shares one memory. Follow it from top to bottom. The drawing has only four layers.</Prose>
<YocoFigure />
<Prose>The first layers read the text with self-attention. Their result is normalized and turned into keys and values once. All later layers read these same rows, each with its own queries. Sharing works because the key map and the value map are shared too. With 4 tokens, width 8 and 2 bytes per number, one set takes 128 bytes. Two layers with their own maps would need 256.</Prose>
<Prose>A token may read only itself and earlier tokens. Try to change the answers through token 4.</Prose>
<YocoLab />
<Prose>Tokens 1 to 3 never react to token 4. Put the reader at token 4 and they do. The rows in this small example are rescaled with RMS normalization: each is divided by the root of its mean square.</Prose>
<Prose>The first half of the model also keeps caches of its own. If these stay small, the total grows with the number of tokens <em>plus</em> the number of layers. If every layer stored keys and values for all tokens, it would grow with tokens <em>times</em> layers.</Prose>

<H2>{"8. Choose a design through its failure cases"}</H2>

<Prose>Reading small print in a scanned form needs many detailed rows. A general question about a video can do with a few. For a video, also ask how its frames are chosen, and whether the stored rows summarize each frame or the whole clip. Start from the mistakes that would matter. Here is one that is easy to overlook in live video.</Prose>
<BrokenRouteFigure />
<Prose>The answer may read only state 1, and the mask works. But the encoder has already mixed frame 2 into state 1. The repair belongs in the encoder, not in the mask. Follow the data from the start: what went into each row, what may be read, what is scored and how long it is kept.</Prose>

<Table caption="Where to look first" headings={["What you see", "Look at", "Why"]} rows={[
["Answers hardly change with the image", "Scores with the question alone and with clearly different images", "A swapped image may still have the same answer"],
["The training loss is suspiciously small", "Which words each position can read", "A visible target can be copied"],
["Fine details disappear", "Errors for each number of image rows", "Different images may be stored as the same rows"],
["An added part never learns", "The gradients of its gate and of its weights, separately", "A closed gate stops one of them"],
["A part before a frozen network gets no gradient", "Any use of detach or no_grad", "Freezing weights alone does not stop gradients"],
["Stored answers look wrong now and then", "The versions of the image and the weights, and the order of rows and permissions", "Some questions never read the changed row"],
["More memory is used than expected", "Stored rows in every layer, text rows and temporary results", "The image is only one part"],
["A new image encoder breaks the answers", "Its scaling, its output layer and its width", "The same shape does not mean the same features"],
["A sharp attention picture is taken as a reason", "What happens when that part of the image changes", "Shares show mixing, not causes"]]} />

<Prose>Learned queries are also used to produce a fixed number of outputs. An object detector can have 100 of them, each asking the image for one object. How many queries there are then sets how many answers come out, not how much of the image is read.</Prose>
<Prose>Before relying on such a system, trace one example completely: preparation of the image, number of rows, permissions, scored words. Then measure errors, memory and speed on the real task and device. The small digit study cannot tell you which design is best at large scale.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice, hints and solutions"}</H2>

<Prose>Work each question out on paper first. The first five use reads, masks and gates. The others apply the same ideas to memory, compression and claims.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Four recipe steps</H3>
<Prose>A cooking assistant reads four recipe steps. Their scores are ln 4, ln 3, ln 2 and 0, and their values are (10, 0), (0, 5), (5, 5) and (0, 20). What does it read? Then the second step is hidden. What does it read now?</Prose>
<details><summary>Hint</summary><Prose>The exponentials are 4, 3, 2 and 1. Hiding a step changes the number you divide by.</Prose></details>
<details><summary>Solution</summary><Prose>The shares are 0.4, 0.3, 0.2 and 0.1. The read is (4 + 1, 1.5 + 1 + 2) = (5, 4.5). Without the second step the shares are 4/7, 2/7 and 1/7, and the read is (50/7, 30/7), about (7.14, 4.29).</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>2. The song that would not fit</H3>
<Prose>A lyrics model has 90 words of width 96. It reads 250 pieces of audio, each 40 wide, with 6 heads. Keys are 10 wide and values 20 wide per head. The program stops at the output map, which was built as 60 → 96. What is wrong? How many shares does the layer compute?</Prose>
<details><summary>Hint</summary><Prose>Which of the two widths comes back from a read?</Prose></details>
<details><summary>Solution</summary><Prose>The heads return values, so the joined width is 6 × 20 = 120. The map must be 120 → 96. The program used 6 × 10 = 60, the joined width of the keys. There are 6 × 90 × 250 = 135,000 shares.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>3. Two captions in one line</H3>
<Prose>To save space, a program puts two captions into one training line. The input is “start, three, start, a, small” and the targets are “three, birds, a, small, boat”. Each position may read itself and everything before it. What does the model see when it predicts “boat”? How many of the 15 allowed pairs must be blocked?</Prose>
<details><summary>Hint</summary><Prose>The second caption begins at the third position.</Prose></details>
<details><summary>Solution</summary><Prose>It sees “start, three, start, a, small”, so part of another caption. It should see only “start, a, small”. The last three positions each read the first two, so 3 × 2 = 6 pairs must be blocked. Nine allowed pairs remain.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>4. A gate that stays shut</H3>
<Prose>Rows now have two numbers. X = (1, 2), the update is F = (2, −1) and the target is (0, 0). The loss is half the sum of squares, and α starts at 0. Does the first step move the gate? What happens if F is (2, 1) and the step size is 0.1?</Prose>
<details><summary>Hint</summary><Prose>At α = 0 the gradient of α is the error times F, number by number, added up.</Prose></details>
<details><summary>Solution</summary><Prose>Y = (1, 2), so the gradient is 1 × 2 + 2 × (−1) = 0. The gate does not move, although F is not zero: this update does not point towards or away from the target. With F = (2, 1) the gradient is 4 and α becomes −0.4. Then Y ≈ (0.240, 1.620), and the loss falls from 2.5 to about 1.341.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>5. Test a shop assistant</H3>
<Prose>A shop assistant answers yes-or-no questions about products. There are 300 products, four photos of each, and three questions per photo. The team kept all questions about one photo together when it made the test set. The assistant scores 91%, and 55% of the right answers are “yes”. What is still wrong with the test set? Which score should 91% be compared with, and how would you check that the photo matters?</Prose>
<details><summary>Hint</summary><Prose>What do two photos of one kettle have in common?</Prose></details>
<details><summary>Solution</summary><Prose>Photos of the same product can be in both training and test, and their answers agree. Keep all 12 questions about a product together. If 60 products are for testing, that is 720 questions. Always saying “yes” scores 55%, and a model that gets only the question may do better, so train one and compare. To check the photo, swap it for one of another product whose answer is different. Another photo of the same product would change nothing.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>6. A limit of 20 million bytes</H3>
<Prose>A server handles 3 requests at once. Its language model has 40 layers and stores keys and values 768 wide with 4 bytes per number. Each image has 500 rows. How much does an image prefix need? How much does a separate memory need that is read in 10 layers? How many rows may that memory keep if it must stay below 20,000,000 bytes?</Prose>
<details><summary>Hint</summary><Prose>Work out the bytes for one image row first.</Prose></details>
<details><summary>Solution</summary><Prose>One image row needs 2 × 3 × 768 × 4 = 18,432 bytes in each layer. The prefix needs 40 × 500 times as much, 368,640,000 bytes. The separate memory needs 92,160,000 bytes. Over 10 layers one row takes 184,320 bytes, so 108 rows fit, with 19,906,560 bytes.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>7. The delivery log</H3>
<Prose>A delivery van carries four parcels a day. To save space, the log keeps only their total weight and the heaviest one. Find two days that look the same in the log but differ in a useful way. Which single number would you add?</Prose>
<details><summary>Hint</summary><Prose>Fix the heaviest parcel and move weight between two others.</Prose></details>
<details><summary>Solution</summary><Prose>For example, parcels of 9, 6, 4 and 1 kg, and parcels of 9, 5, 5 and 1 kg. Both days have a total of 20 and a heaviest parcel of 9. “How many parcels weigh more than 5.5 kg?” has the answer 2 on the first day and 1 on the second. Adding that count to the log answers this question, but others will still fail.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>8. Three sentences from a brochure</H3>
<Prose>A brochure says: “With the photo we answer 71% of 500 questions, without it 64%, so the photo matters for 7% of the questions. We read the image in 4 layers and our rival in 8, so we need half the memory. We keep 32 image rows, so we recognize up to 32 objects.” Our model keeps 576 rows per reading layer in its memory, and the rival keeps 64; their widths are equal. What can really be said?</Prose>
<details><summary>Hint</summary><Prose>Count in both directions, and count rows as well as layers. Two of the sentences do not even agree with each other.</Prose></details>
<details><summary>Solution</summary><Prose>The photo adds 35 right answers on balance. It may have repaired 60 and spoiled 25, so report both numbers. For the memory, 4 × 576 = 2,304 stored rows against 8 × 64 = 512: the product needs 4.5 times as much as its rival. The 576 rows also contradict the 32 in the brochure. And a row is a mixture, not an object: one row can describe several, and one object can be spread over many. Test it with photos that show more and more objects.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>9. The row that says what everyone says</H3>
<Prose>One reader has the shares 0.6, 0.2 and 0.2. The values are single numbers: 4, 0 and 3. The target is 1 and the loss is half the squared error. Which gradients do the third row’s score and value get? What changes if its value is 5?</Prose>
<details><summary>Hint</summary><Prose>Compare the third value with the answer.</Prose></details>
<details><summary>Solution</summary><Prose>The answer is 3 and the error is 2. The third value gets 0.2 × 2 = 0.4. Its score gets 0.2 × 2 × (3 − 3) = 0: the row says exactly what the mixture already says, so a larger share would change nothing. With the value 5 the answer is 3.4 and the error 2.4. The value gets 0.48, and the score gets 0.2 × 2.4 × (5 − 3.4) = 0.768.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>10. The frame that had not arrived</H3>
<Prose>Three camera frames have the same score, and the third has not arrived yet. A colleague calls SDPA with <code>attn_<wbr />mask=<wbr />allowed.<wbr />float()</code>, so the mask is (1, 1, 0). The documentation says that a mask of decimal numbers is <em>added to the scores</em>. Which shares come out, and which two masks would be right?</Prose>
<details><summary>Hint</summary><Prose>Adding 1 to a score multiplies its exponential by e, about 2.718.</Prose></details>
<details><summary>Solution</summary><Prose>The shares are e : e : 1, about 0.422, 0.422 and 0.155. The missing frame is still read. Right are the True/False mask (True, True, False) and the number mask (0, 0, −∞). Both give 0.5, 0.5 and 0.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. What to read or watch next"}</H2>

<ul>
<li><a href="https://arxiv.org/html/2204.14198">Flamingo</a>: section 2 and appendix A.1 show the resampler, the gated reads and which image each text may see.</li>
<li><a href="https://proceedings.mlr.press/v202/li23q/li23q.pdf">BLIP-2</a>: sections 3.1–3.3 and figures 2–3 explain the three training goals and the two stages.</li>
<li><a href="https://arxiv.org/pdf/2304.08485">Visual Instruction Tuning (LLaVA)</a>: sections 4.1–4.2 describe the linear connector and which words are scored.</li>
<li><a href="https://arxiv.org/html/2405.02246">What matters when building vision-language models?</a>: sections 2–3 compare one stream with cross-attention, and pooling with no pooling.</li>
<li><a href="https://samuelalbanie.com/digests/2022-05-flamingo/">Samuel Albanie’s Flamingo digest</a>: a video with slides. Useful after section 5.</li>
<li><a href="https://arxiv.org/html/2405.05254">YOCO</a>: sections 2.1–2.3 describe the shared memory and the caches.</li>
<li><a href="https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html">Dive into Deep Learning, Bahdanau attention</a>: cross-attention as it first appeared, in translation. It computes scores with a small network and not with a dot product.</li>
<li><a href="https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html">Dive into Deep Learning, the Transformer</a>: how an encoder and a decoder are put together, with cross-attention between them.</li>
<li><a href="https://nlp.seas.harvard.edu/2018/04/03/attention.html">The Annotated Transformer</a>: the decoder in runnable code. The code normalizes before each step, while its drawing shows normalization after it.</li>
</ul></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H3>{"Implementation files"}</H3>

<ul>{['cross_attention_mechanisms.py', 'cross_attention_cache.py', 'cross-attention-study.py', 'saved_cross_image.py', 'digits-400.csv', 'calculated-inputs.json', 'data-provenance.md'].map(file => <li key={file}><a href={code + file} download>{breakable(file)}</a></li>)}
{['cross-11-state.json', 'observed-reads.json'].map(file => <li key={file}><a href={assets + file} download>{breakable(file)}</a></li>)}</ul>

<Prose>The programs need NumPy and PyTorch. To run the study, keep <code>digits-400.csv</code> beside <code>cross-attention-study.<wbr />py</code>. It writes its results to <code>calculated-inputs.<wbr />json</code>.</Prose></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>{"Check readiness and continue"}</H3>

<Prose>You are ready to go on when you can follow a question through scores, permissions, shares, values and the addition at the end, and name one thing that can go wrong at each step. A good lesson to read after this one is <a href={path('message-passing-graph-convolutions-gcn-gat-graphsage')}>Message Passing &amp; Graph Convolutions</a>. There, too, a row gathers information from others, but a graph decides from whom.</Prose></section>
</div> };
