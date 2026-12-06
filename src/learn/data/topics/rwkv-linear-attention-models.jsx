import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Equation, Table, tx } from '../../components/lesson-labs/RwkvShared.jsx';
import { RwkvProgram } from '../../components/lesson-labs/RwkvFlowPrograms.jsx';
import { RwkvMatrixBlockDrawing, RwkvGooseChannelDrawing, RwkvObjectiveDrawing, RwkvCollapsedHistoryDrawing, RwkvRetNetRotationDrawing, RwkvSequenceCompressionDrawing, RwkvDecayDrawing, RwkvInputDrawing, RwkvSummaryDrawing, RwkvChunkDrawing, RwkvWeightedDrawing, RwkvScaleDrawing, RwkvBlockDrawing, RwkvDeltaDrawing, RwkvReflectionDrawing, RwkvFeatureDrawing, RwkvGradientDrawing, RwkvGooseBlockDrawing, RwkvClassifierDrawing, RwkvBoundaryDrawing, RwkvSplitDrawing } from '../../components/lesson-labs/RwkvFlowDrawings.jsx';
import { RwkvTranscriptFlow, RwkvSummaryFlow, RwkvWeightedFlow, RwkvAddressFlow, RwkvGooseFlow, RwkvNonunitFlow, RwkvRowGateFlow, RwkvCacheFlow } from '../../components/lesson-labs/RwkvFlowLabs.jsx';
import { RwkvTrajectoryProvider, RwkvFittedFlow, RwkvLearningCurves } from '../../components/lesson-labs/RwkvTrajectoryFlow.jsx';
export default {
  title: 'RWKV & Linear Attention Models',
  readTime: '~100 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-flow rwkv-reading-flow"><RwkvTrajectoryProvider><LessonIntro prerequisites="Vector products and a recurrent update. Query/key/value, matrix orientation and stable normalization are refreshed locally." sections={[["1-what-must-the-memory-answer","1. What must the memory answer?"],["2-a-running-summary-that-really-equals-its-attention-rule","2. A running summary that really equals its attention rule"],["3-parallel-training-and-streamed-inference-are-two-computations-of-one-operator","3. Parallel training and streamed inference are two computations of one operator"],["4-rwkv-4-weighted-memories-with-several-forgetting-timescales","4. RWKV-4: weighted memories with several forgetting timescales"],["5-from-one-memory-channel-to-a-trainable-sequence-model","5. From one memory channel to a trainable sequence model"],["6-when-a-summary-needs-an-editable-address","6. When a summary needs an editable address"],["7-nearby-models-shared-algebra-and-different-choices","7. Nearby models, shared algebra and different choices"],["8-train-a-real-movement-classifier-then-interrupt-its-stream","8. Train a real movement classifier, then interrupt its stream"],["9-troubleshooting-by-locating-the-broken-assumption","9. Troubleshooting by locating the broken assumption"],["10-practice-change-the-task-not-just-the-numbers-on-a-trace","10. Practice: change the task, not just the numbers on a trace"],["references-and-other-ways-to-learn","References and other ways to learn"]]}>Choose what a stream must remember: a weighted summary, individual records, or associations that can be corrected.</LessonIntro>
<Prose>{tx`Read each drawing before you change it. Every lab starts from the numbers worked beside it and changes only its own drawing.`}</Prose>

<Prose>{"A conversation can be remembered in two quite different ways. You can keep a transcript and consult individual lines. Or you can maintain a working summary: who is speaking, what they want, which facts changed, and what remains unresolved. A transcript grows. A fixed-size summary must decide what deserves its limited space."}</Prose>

<Prose>{"Sequence models face the same choice. An attention model can retain past keys and values and compare a new query with them. A recurrent model updates a state and carries that state forward. "}<strong>{"Linear attention and RWKV investigate how much useful memory we can build without repeatedly searching an ever-growing list of past vectors."}</strong>{" Their versions differ in what they store, how they forget, and whether they can replace a particular remembered association."}</Prose>

<Prose>{"Suppose a device receives updates: “sensor A reads 2,” “sensor B reads 7,” and later “sensor A now reads 5.” An average, a running sum and an editable key–value memory produce different answers. That small example will help us understand language-model memory, streamed movement classification and the compromises behind efficient sequence processing."}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"preceding state-space lesson"}</a>{" explained how input-dependent coefficients update a state. Here we examine memory as weighted aggregation and as a small associative map. You need vectors, matrix multiplication and the idea of a learned projection; we refresh the attention operation locally."}</Prose>

<Prose>{""}<strong>{"A useful first route:"}</strong>{" read sections 1–5, do the summary and weighted-memory investigations, and then run the real-data example in section 8. Sections 6–7 explain the newer architectures and hardware choices; take them after you can trace one update. The optional derivations and later exercises provide a deeper pass. By the end you should be able to derive a causal summary, distinguish an exact reformulation from a different attention operator, preserve state across chunks, and explain what an efficiency claim does—and does not—measure."}</Prose>

<H2>{"1. What must the memory answer?"}</H2>

<Prose>{tx`What does one input need to remember, and what can another input ask of it? Look at the three matrices: each gives the same input a different job.`}</Prose>
<RwkvInputDrawing />

<Prose>{tx`Think of a **key** as an address or description, a **value** as information stored with that address, and a **query** as a request to retrieve information. These are learned numeric vectors, not necessarily readable words. The same token can produce all three through different learned matrices. A projection takes an input vector $x$ and computes, for example, $q=W_q x$. Its weights are learned from the task the whole network is trained on.`}</Prose>

<Prose>{tx`A dot product $q\cdot k$ is large when the two vectors align in the directions the model has learned to use. It is not automatically a semantic similarity score: training gives those directions their job. A value can contain negative numbers and several channels even when the weight used to combine values is positive.`}</Prose>

<Prose>{tx`How does a request turn stored content into an answer? The next drawing starts from three given scores. Here $\exp$ raises the number $e$ to a power, which makes a positive mass. The largest permitted score $m$ is subtracted from each score first; this common scale cancels when each mass is divided by their sum. Move one score and watch all three weights change.`}</Prose>
<RwkvTranscriptFlow />
<Prose>{tx`The top row holds a score for each permitted record. Exponentiation makes positive masses. Each mass divides by their shared total, and the resulting weight multiplies the value of the same record. Adding the products gives the answer. A score usually comes from a dot product: for a query $[2,1]$ and key $[1,3]$ it is $2\cdot 1+1\cdot 3=5$, divided by the square root of the key width.`}</Prose>

<Prose>{tx`For one attention head, let $q$ and $k$ have $d$ coordinates and let $v$ have $p$ coordinates. At sequence position $t$, causal softmax attention computes`}</Prose>

<Equation narrow={String.raw`\begin{gathered}y_t=\sum_{i\le t}a_{ti}v_i,\\ a_{ti}=\frac{\exp(q_t\cdot k_i/\sqrt d)}{\sum_{j\le t}\exp(q_t\cdot k_j/\sqrt d)}.\end{gathered}`}>{String.raw`y_t=\sum_{i\le t}a_{ti}v_i,\qquad a_{ti}=\frac{\exp(q_t\cdot k_i/\sqrt d)}{\sum_{j\le t}\exp(q_t\cdot k_j/\sqrt d)}.`}</Equation>

<Prose>{tx`The weights are nonnegative and sum to one. The word **causal** means that the answer at $t$ uses only positions through $t$. The factor $\sqrt d$ controls the scale of the dot products; it does not change which keys are stored.`}</Prose>

<Prose>{tx`For scores $[0,\log 2,0]$ and values $[2,8,-1]$, the normalized weights are $[1/4,1/2,1/4]$ and the output is $4.25$. An attention output is usually a mixture, not a command to select one original token. A later query can assign a different mixture to the same stored history.`}</Prose>

<Prose>{"Now imagine replacing that history with two running totals. If the new query can use those totals to obtain the answer, we have a bounded recurrent memory. The question is not merely whether its output looks similar once. It is "}<strong>{"which weighting rule those totals exactly represent"}</strong>{"."}</Prose>

<Prose>{"A useful distinction throughout this lesson:"}</Prose>

<Table caption="What changes during a sequence, and what is learned" headers={[tx`Object`, tx`Changes when a new sequence arrives?`, tx`Learned by ordinary training?`]} rows={[[tx`Projection and block weights`, tx`Normally fixed during evaluation`, tx`Yes, using many training examples`], [tx`Sequence state`, tx`Yes, at each position`, tx`Its update rule is learned; its current contents depend on this sequence`], [tx`Stored keys and values`, tx`Appended as tokens arrive`, tx`The projections that make them are learned`], [tx`A delta-rule memory matrix`, tx`Updated inside the forward computation`, tx`Its update parameters are learned; the matrix itself is the current fast state`]]} />

<Prose>{"Updating a state at inference does not, by itself, mean changing the pretrained model weights."}</Prose>

<Prose>{"Notice two clocks: model parameters change when loss and an optimizer train the network across examples; sequence state changes whenever this particular stream supplies another input. The evaluation weights can stay fixed while the memory changes at every position."}</Prose>

<H2>{"2. A running summary that really equals its attention rule"}</H2>

<Prose>{tx`First change the weighting rule. Choose a feature map $\phi$ that turns a query or key into $m$ features. Define $\kappa(q,k)=\phi(q)\cdot\phi(k)$, and use this kernel in place of the exponential score:`}</Prose>

<Equation>{String.raw`y_t=\frac{\sum_{i\le t}\kappa(q_t,k_i)\,v_i}{\sum_{i\le t}\kappa(q_t,k_i)}.`}</Equation>

<Prose>{"We will assume nonnegative weights and a positive denominator. Nonnegative features alone permit a zero vector or disjoint support, so that last condition must actually hold. A zero total weight makes this normalized expression undefined; returning an arbitrary answer would silently invent a different rule."}</Prose>

<Prose>{tx`Can two totals answer the same request without storing every record? The next drawing follows the second write of a short stream. Its keys and queries are already nonnegative features.`}</Prose>
<RwkvSummaryDrawing />
<Prose>{tx`The key $[0,1]$ multiplies the value $8$, which writes $[0,8]$ into the two feature rows. Adding the old $S=[2,0]$ gives $[2,8]$. On its own route, the key adds to the totals and changes $z=[1,0]$ into $[1,1]$. The query $[2,1]$ reads numerator $12$ and total weight $3$, so the answer is $4$.`}</Prose>

<Prose>{tx`For readability, write $\bar q=\phi(q)$ and $\bar k=\phi(k)$, and treat both as columns. A state $S_t$ of shape $m\times p$ and a vector $z_t$ of length $m$ are enough:`}</Prose>

<Equation narrow={String.raw`\begin{gathered}S_t=S_{t-1}+\bar k_t v_t^\top,\\ z_t=z_{t-1}+\bar k_t,\\ y_t=\frac{S_t^\top\bar q_t}{\bar q_t^\top z_t},\end{gathered}`}>{String.raw`S_t=S_{t-1}+\bar k_t v_t^\top,\qquad z_t=z_{t-1}+\bar k_t,\qquad y_t=\frac{S_t^\top\bar q_t}{\bar q_t^\top z_t},`}</Equation>

<Prose>{tx`starting from $S_0=0$ and $z_0=0$. The outer product $\bar k_t v_t^\top$ writes one weighted copy of the value into each feature row. The query then combines those rows. The denominator combines the corresponding total weights.`}</Prose>

<Prose>{"Why is this exact? Expand the numerator:"}</Prose>

<Equation narrow={String.raw`\begin{aligned}S_t^\top\bar q_t&=\Big(\sum_{i\le t}\bar k_i v_i^\top\Big)^{\!\top}\bar q_t\\&=\sum_{i\le t}v_i\,(\bar k_i^\top\bar q_t).\end{aligned}`}>{String.raw`S_t^\top\bar q_t=\Big(\sum_{i\le t}\bar k_i v_i^\top\Big)^{\!\top}\bar q_t=\sum_{i\le t}v_i\,(\bar k_i^\top\bar q_t).`}</Equation>

<Prose>{tx`The same distributive law changes the denominator into $\sum_{i\le t}\bar k_i^\top\bar q_t$. We have regrouped the arithmetic of the **chosen kernel**. We have not proved that an arbitrary kernel equals softmax.`}</Prose>

<H3>{"A complete four-update example"}</H3>

<Prose>{"Use the following already-mapped features and scalar values. Zeros are allowed here because every actual query still has positive overlap with the accumulated keys."}</Prose>

<Table caption="The four-update stream" headers={[tx`$t$`, tx`$\bar q_t$`, tx`$\bar k_t$`, tx`$v_t$`, tx`output`]} rows={[[tx`1`, tx`$[1,1]$`, tx`$[1,0]$`, tx`$2$`, tx`2`], [tx`2`, tx`$[2,1]$`, tx`$[0,1]$`, tx`$8$`, tx`4`], [tx`3`, tx`$[1,2]$`, tx`$[1,1]$`, tx`$-1$`, tx`2.5`], [tx`4`, tx`$[3,1]$`, tx`$[2,1]$`, tx`$5$`, tx`3`]]} />

<Prose>{tx`What does a key decide? Choose a position and change the two numbers of its key. Both $S$ and $z$ move.`}</Prose>
<RwkvSummaryFlow study="key" />

<Prose>{tx`In the worked stream, $S=[2,8]^\top$ and $z=[1,1]^\top$ after the first two writes. The second query gives $(2\cdot 2+1\cdot 8)/(2\cdot 1+1\cdot 1)=4$. At the third write, $S$ becomes $[1,7]^\top$ and $z=[2,2]^\top$; the query returns $15/6=2.5$. At the end $S=[11,12]^\top$ and $z=[4,3]^\top$, so the final answer is $45/15=3$.`}</Prose>

<Prose>{tx`What do two totals forget? The next drawing writes two different pairs of values at one address.`}</Prose>
<RwkvCollapsedHistoryDrawing />

<Prose>{tx`The two summaries contain everything this operator needs. They do not contain a recoverable copy of every original pair. If two histories have the same $S$ and $z$, every later query gets the same answer until something new is written.`}</Prose>

<Prose>{tx`Now keep the keys fixed and change the value written at one position. That position and later ones can change; earlier answers cannot.`}</Prose>
<RwkvSummaryFlow study="value" />
<Prose>{tx`A query changes a read, never the $S$ or $z$ already written. Change the two numbers of one query. If it overlaps no stored key, there is no answer to normalize.`}</Prose>
<RwkvSummaryFlow study="query" />
<Prose>{tx`When every written value is the same $c$, the numerator becomes $c$ times the total weight, so every supported read returns $c$. Change that one value.`}</Prose>
<RwkvSummaryFlow study="constant" />
<Prose>{tx`Does another write change earlier answers? Add or remove a write and read the table. A new write uses key $[1,1]$, query $[1,1]$ and value $2$.`}</Prose>
<RwkvSummaryFlow study="extent" />
<Prose>{tx`To compare two streams, pin the current one, then change a value. The pinned answers stay.`}</Prose>
<RwkvSummaryFlow study="pin" />

<Prose>{tx`This example also reveals a limitation: the summary never forgets a write. Repeating an address can pile up conflicting values. Normalization may average them, but it does not know that a later measurement was meant to replace an earlier one.`}</Prose>

<H3>{"“Linear” describes scaling, not the whole network"}</H3>

<Prose>{tx`For fixed feature dimension $m$ and value width $p$, these updates take $O(Tmp)$ work over $T$ positions and $O(mp+m)$ saved numbers per head. Computing the learned projections and feature map adds its own cost. The full model has nonlinearities, normalization and input-dependent features; it is not a linear function of the original sequence.`}</Prose>

<Prose>{tx`Which feature map should we use? A common one is $\phi(x)=\mathrm{ELU}(x)+1$, applied to each coordinate.`}</Prose>
<RwkvFeatureDrawing />

<Prose>{tx`For $x\ge 0$ the map gives $x+1$, and for $x<0$ it gives $\exp(x)$, so it is strictly positive in exact arithmetic. This chooses a useful kernel. It is **not an exact softmax factorization**.`}</Prose>

<Prose>{tx`The drawing uses one-dimensional keys $0$ and $1$, values $0$ and $10$, and the query $2$. Softmax would return $10e^2/(1+e^2)$, about $8.808$. With $\mathrm{ELU}+1$ the query feature is $3$ and the key features are $1$ and $2$, hence weights proportional to $3$ and $6$ and an output of $6.667$. Both are correct evaluations of different operators.`}</Prose>

<H3>{"Deeper: approximating the exponential kernel"}</H3>

<Prose>{tx`Performer approaches the problem differently. With $x=q/d^{1/4}$ and $y=k/d^{1/4}$, the score we want is $\exp(x\cdot y)$. It can be estimated with random directions:`}</Prose>

<RwkvFeatureDrawing random />

<Prose>{tx`If $\omega$ is a standard Gaussian vector, then`}</Prose>
<Equation>{String.raw`\mathbb E\!\left[e^{\omega\cdot x-\|x\|^2/2}\;e^{\omega\cdot y-\|y\|^2/2}\right]=e^{x\cdot y}.`}</Equation>

<Prose>{tx`The identity follows from $\mathbb E\,e^{\omega\cdot s}=e^{\|s\|^2/2}$ with $s=x+y$. Average $m$ samples, dividing each feature by $\sqrt m$, to estimate that kernel with positive features. FAVOR+ also uses an orthogonal sampling scheme to reduce variance. It is not the ordinary sine/cosine random-feature approximation to a Gaussian distance kernel.`}</Prose>

<Prose>{tx`The kernel estimate can be unbiased while the **ratio** forming normalized attention is biased: in general $\mathbb E[A/B]\ne\mathbb E[A]/\mathbb E[B]$. Feature count, norm scales and numerical stabilization matter. The later [Sparse & Linear Attention Variants](/learn/path/full-curriculum/sparse-linear-attention-variants?module=deep-learning-fundamentals) lesson makes the detailed approximation comparison. Here the essential distinction is exact regrouping for one kernel versus approximate recovery of another. See the [Linear Transformer paper](https://proceedings.mlr.press/v119/katharopoulos20a.html) and [Performer, §2](https://arxiv.org/abs/2009.14794).`}</Prose>

<H2>{"3. Parallel training and streamed inference are two computations of one operator"}</H2>

<Prose>{"During autoregressive generation, the next token is not known until the current step produces it. The model must advance sequentially. During training, the input sequence is already available, so projections for all positions can be computed together, and structured sums or chunk operations can expose parallel work."}</Prose>

<Prose>{"These are execution schedules, not claims that two different weighting operators become identical."}</Prose>

<Prose>{tx`For an ungated positive kernel, divide the sequence into chunks of $c$ positions. An answer then has two parts: what earlier chunks saved, and the permitted positions of its own chunk. Choose a position and a chunk length, and watch the two parts trade places while the answer stays the same.`}</Prose>

<RwkvSummaryFlow study="chunk" />

<Prose>{tx`Let $Q$, $K$ and $V$ hold the mapped queries, the mapped keys and the values of one chunk, one position per row. Let $S_{\mathrm{in}}$ and $z_{\mathrm{in}}$ summarize earlier chunks, and let $L$ be a lower-triangular matrix of ones. The chunk's numerators are`}</Prose>
<Equation>{String.raw`N=Q\,S_{\mathrm{in}}+\big[(QK^\top)\odot L\big]V.`}</Equation>

<Prose>{"The denominator for each row is the corresponding element of"}</Prose>

<Equation>{String.raw`d=Q\,z_{\mathrm{in}}+\big[(QK^\top)\odot L\big]\mathbf 1.`}</Equation>

<Prose>{"Divide each numerator row by its own denominator. Then advance the carried state once:"}</Prose>

<Equation narrow={String.raw`\begin{gathered}S_{\mathrm{out}}=S_{\mathrm{in}}+K^\top V,\\ z_{\mathrm{out}}=z_{\mathrm{in}}+K^\top\mathbf 1.\end{gathered}`}>{String.raw`S_{\mathrm{out}}=S_{\mathrm{in}}+K^\top V,\qquad z_{\mathrm{out}}=z_{\mathrm{in}}+K^\top\mathbf 1.`}</Equation>

<Prose>{tx`There are two sources of context: earlier chunks through the carried state, and earlier or current positions inside this chunk through the triangular mask. Omitting the mask leaks future information. Omitting the first term forgets earlier chunks. Using the fully updated $S_{\mathrm{out}}$ for every output inside the chunk also leaks future writes.`}</Prose>

<Prose>{tx`Our four-update example gives $[2,4,2.5,3]$ for chunk sizes 1, 2, 3, 4 and 8. Size 3 leaves a shorter final chunk; size 8 contains the whole example. That agreement is an algebra check, not evidence that all chunk sizes run equally quickly.`}</Prose>

<Prose>{tx`Here is a complete short program for the causal operator. ~Q~ and ~K~ already contain features, so the program applies no further map:`}</Prose>

<CodeBlock language={"python"} filename="stream_by_chunks.py">{"import numpy as np\n\ndef stream_by_chunks(Q, K, V, size):\n    state = np.zeros((K.shape[1], V.shape[1]))\n    weights = np.zeros(K.shape[1])\n    outputs = []\n    for start in range(0, len(Q), size):\n        q, k, v = [a[start:start+size] for a in (Q, K, V)]\n        local = np.tril(q @ k.T)\n        numerator = q @ state + local @ v\n        denominator = q @ weights + local.sum(axis=1)\n        if np.any(denominator <= 0):\n            raise ValueError(\"A query has zero total kernel weight.\")\n        outputs.append(numerator / denominator[:, None])\n        state += k.T @ v\n        weights += k.sum(axis=0)\n    return np.concatenate(outputs)\n\nQ = np.array([[1., 1.], [2., 1.], [1., 2.], [3., 1.]])\nK = np.array([[1., 0.], [0., 1.], [1., 1.], [2., 1.]])\nV = np.array([[2.], [8.], [-1.], [5.]])\nprint(stream_by_chunks(Q, K, V, 3).ravel())\n# [2.  4.  2.5 3. ]"}</CodeBlock>

<Prose>{tx`For large chunks, forming $c\times c$ local scores costs more temporary space and work. For small chunks, there are more state transitions and smaller matrix multiplications. A useful work count per sequence is $O(Tmp+Tc(m+p))$, excluding projections, when each chunk uses dense local scores. This is linear in $T$ if $c$, $m$ and $p$ are held fixed. The best $c$ depends on implementation and hardware.`}</Prose>

<Prose>{"Training memory is a separate question from persistent inference memory. Naive autograd can retain a state matrix for every time step; fused kernels, recomputation and custom backward passes change that tradeoff. “Constant-size recurrent state” does not mean an entire differentiable training run has constant memory."}</Prose>

<Prose>{"When processing a real model in pieces, the carried state may also include token-shift inputs, convolution history, normalization-related state if the architecture has any, or a readout accumulator. Saving only the central matrix is insufficient when other operations cross the chunk boundary. We will test a complete block's continuation in section 8."}</Prose>

<H3>{"Deeper: where does a normalized read send learning credit?"}</H3>
<Prose>{tx`The summary can be part of a learned network. Begin with one answer and its target; this isolates the derivative of a read, before earlier writes receive their share. Follow the two panels: the first computes the loss, the second sends it back.`}</Prose>
<RwkvGradientDrawing />
<Prose>{tx`Here $S=[2,8]$, $z=[1,1]$ and $q=[2,1]$, so $y=12/3=4$. The target $6$ gives the loss $L=\tfrac12(4-6)^2=2$ and $dL/dy=-2$. Write $n=q^\top S$ and $d=q^\top z$. Holding the other numbers fixed,`}</Prose>
<Equation narrow={String.raw`\begin{gathered}\frac{\partial y}{\partial S}=\frac{q}{d},\qquad\frac{\partial y}{\partial z}=-\frac{n\,q}{d^2},\\ \frac{\partial y}{\partial q}=\frac{S\,d-z\,n}{d^2}.\end{gathered}`}>{String.raw`\frac{\partial y}{\partial S}=\frac{q}{d},\qquad\frac{\partial y}{\partial z}=-\frac{n\,q}{d^2},\qquad\frac{\partial y}{\partial q}=\frac{S\,d-z\,n}{d^2}.`}</Equation>
<Prose>{tx`These are $[2/3,1/3]$, $[-8/3,-4/3]$ and $[-2/3,4/3]$. Multiplying by $-2$ gives the orange numbers in the second panel. The denominator is a learned path too; detaching it changes the training operator.`}</Prose>
<Prose>{tx`Earlier writes receive credit too, because $S$ and $z$ depend on their keys and values. Ordinary autograd keeps the computation graph across time. The Linear Transformer paper derives a backward pass that need not store every intermediate state matrix; projections, input and output tensors and the rest of the model still use memory.`}</Prose>
<Prose>{tx`Here is the batched differentiable implementation. $N$ counts independent examples, $T$ positions, $H$ heads, $m$ mapped address features and $p$ value features. Inputs ~q~ and ~k~ have shape ~[N,T,H,m]~, ~v~ has ~[N,T,H,p]~, and the returned state is ~S~ with ~[N,H,m,p]~ plus ~z~ with ~[N,H,m]~. Features enter already mapped. The default is the plain recurrence; ~chunked~ uses bounded lower-triangular score blocks, and ~dense_oracle~ is an independent full-score reference for small inputs.`}</Prose>
<RwkvProgram file="linear-memory-operators.py" title="Differentiable positive memory, bounded chunks and independent dense reference" />
<Prose>{tx`The rules are explicit. Padding emits zero and leaves the state alone; that zero is not an answer to an undefined read. A reset at a valid position clears the previous segment before this position writes; a reset flag on padding does nothing. A read with no support raises an error. Choose recurrence or bounded chunks for the workload, and keep the dense reference, whose cost grows with $T^2$, for small comparison tests.`}</Prose>

<H2>{"4. RWKV-4: weighted memories with several forgetting timescales"}</H2>

<Prose>{"RWKV stands for "}<strong>{"Receptance Weighted Key Value"}</strong>{". Its early published architecture, commonly called RWKV-4, is especially useful for understanding a stable recurrent memory without starting from a full matrix state. Each channel maintains a decaying weighted numerator and denominator. Different channels can learn different retention rates."}</Prose>

<Prose>{tx`What should be used for today's answer, and what should be saved for tomorrow? The next drawing shows the second token of a stream with values $2,8,-1,5$. Two branches leave the same current value.`}</Prose>
<RwkvWeightedDrawing />
<Prose>{tx`The answer branch takes the old $A=2$, $B=1$ and the current value $8$ with weight $4$, giving $(2+4\cdot 8)/(1+4)=6.8$. The storage branch keeps half of the old pair and adds the value with its ordinary weight $2$, saving $A=17$ and $B=2.5$. The current bonus and the retention belong to different branches.`}</Prose>

<Prose>{tx`Use $\lambda\in(0,1]$ for retention, $u$ for a learned log bonus of the current token, $k_t$ for a log weight made from the key, and $v_t$ for a value. All of these act per channel. Before reading token $t$, $A_{t-1}$ and $B_{t-1}$ contain the earlier writes. The current read is`}</Prose>

<Equation>{String.raw`\mathrm{wkv}_t=\frac{A_{t-1}+e^{u+k_t}v_t}{B_{t-1}+e^{u+k_t}}.`}</Equation>

<Prose>{"After that read, store the token for future positions:"}</Prose>

<Equation narrow={String.raw`\begin{gathered}A_t=\lambda A_{t-1}+e^{k_t}v_t,\\ B_t=\lambda B_{t-1}+e^{k_t}.\end{gathered}`}>{String.raw`A_t=\lambda A_{t-1}+e^{k_t}v_t,\qquad B_t=\lambda B_{t-1}+e^{k_t}.`}</Equation>

<Prose>{tx`The two operations have different jobs. **The current-token bonus changes this read; it does not become a permanent bonus on the stored write.** Also notice the indexing: at $t$, the most recent earlier write has not yet been decayed by the update for $t$. Expanding the history gives weight $\lambda^{t-1-i}e^{k_i}$ for $i<t$.`}</Prose>

<Prose>{tx`How long does a contribution last? Compare three retention rates.`}</Prose>
<RwkvDecayDrawing />

<Prose>{tx`A retention of $.5$ halves an old contribution at each later update; a retention near $1$ decays it slowly. Its half-life is $\log(.5)/\log\lambda$ updates when $0<\lambda<1$. Half-life describes the decay factor, not a guaranteed lifespan of meaning after nonlinear layers and later writes. Change $\lambda$ for the same stream:`}</Prose>

<RwkvWeightedFlow study="retention" />

<H3>{"One channel, fully worked"}</H3>

<Prose>{tx`Set $\lambda=.5$, $e^u=2$, key weights $e^k=[1,2,1,4]$ and values $[2,8,-1,5]$.`}</Prose>

<Table caption="One channel, four tokens" headers={[tx`$t$`, tx`$A$ before`, tx`$B$ before`, tx`Read weight`, tx`Answer`, tx`$A$ after`, tx`$B$ after`]} rows={[[tx`1`, tx`0`, tx`0`, tx`2`, tx`2`, tx`2`, tx`1`], [tx`2`, tx`2`, tx`1`, tx`4`, tx`$34/5=6.8$`, tx`17`, tx`2.5`], [tx`3`, tx`17`, tx`2.5`, tx`2`, tx`$15/4.5=3.333$`, tx`7.5`, tx`2.25`], [tx`4`, tx`7.5`, tx`2.25`, tx`8`, tx`$47.5/10.25=4.634$`, tx`23.75`, tx`5.125`]]} />

<Prose>{tx`Without the current bonus, the outputs become $[2,6,4.571,4.4]$, but the saved $A$ and $B$ stay exactly the same. This is a useful diagnostic: if changing $u$ alters stored history for these keys and values, the implementation has confused the two branches.`}</Prose>

<Prose>{tx`The output of the time-mixing sublayer is $W_o[\sigma(r_t)\odot\mathrm{wkv}_t]$. The receptance gate $\sigma(r_t)$ selects how much of each channel's mixture to use. In this RWKV-4 core it does not recompute a different $q_t\cdot k_i$ score for every old token. Across multiple channels and layers the full network is still expressive, but the core differs from ordinary query-dependent attention.`}</Prose>

<H3>{"Stable arithmetic without changing the answer"}</H3>

<Prose>{tx`Computing $e^k$ directly fails for very large keys even when the final normalized answer is modest. If we add $1000$ to all keys in this example, every numerator and denominator is multiplied by $e^{1000}$, so the exact outputs should not change. Raw 64-bit exponentials overflow; a rescaled calculation changes the answer by only about $1.1\times 10^{-13}$.`}</Prose>

<RwkvScaleDrawing />

<Prose>{tx`Represent $A=e^p a$ and $B=e^p b$. Store $a$, $b$ and the log scale $p$, rather than enormous $A$ and $B$. Initially $a=b=0$ and $p=-\infty$. For the read choose $q=\max(p,u+k)$, so`}</Prose>

<Equation>{String.raw`\mathrm{wkv}=\frac{e^{p-q}a+e^{u+k-q}v}{e^{p-q}b+e^{u+k-q}}.`}</Equation>

<Prose>{tx`For the stored update, choose $p'=\max(p+\log\lambda,\,k)$ and compute`}</Prose>

<Equation narrow={String.raw`\begin{gathered}a'=e^{p+\log\lambda-p'}a+e^{k-p'}v,\\ b'=e^{p+\log\lambda-p'}b+e^{k-p'}.\end{gathered}`}>{String.raw`a'=e^{p+\log\lambda-p'}a+e^{k-p'}v,\qquad b'=e^{p+\log\lambda-p'}b+e^{k-p'}.`}</Equation>

<Prose>{tx`Both exponents are at most zero, and one of the two exponentials equals 1, so with finite keys the normalization stays meaningful. Crucially, $a$ may be negative because values may be negative. The scale $p$ tracks the size of the **weights**, not $\log a$. This method works for signed values.`}</Prose>

<Prose>{tx`Adding the same small $\varepsilon$ to the raw and rescaled denominators does not keep them equal: $\varepsilon$ has a different effective size in the two formulas. Diagnose invalid inputs or insufficient precision explicitly rather than treating an arbitrary $\varepsilon$ as an exact identity.`}</Prose>

<Prose>{tx`The complete [linear_memory_mechanisms.py](/learn-code/rwkv-linear-attention-models/linear_memory_mechanisms.py) implements direct log-weight enumeration, the stable recurrence, chunked positive-kernel attention and the later memory updates. Run ~python linear_memory_mechanisms.py~ with NumPy installed. It writes [mechanism-results.json](/learn-code/rwkv-linear-attention-models/mechanism-results.json); the direct and recurrent outputs above agree, and the test with large keys stays finite.`}</Prose>

<RwkvProgram file="linear_memory_mechanisms.py" title="Read the complete scratch memory operators" />

<Prose>{tx`Now explore one stream. First change a key and its value at one position.`}</Prose>
<RwkvWeightedFlow study="write" />
<Prose>{tx`Next change only the current log bonus $u$. It changes the answer, while the saved pair stays put.`}</Prose>
<RwkvWeightedFlow study="bonus" />
<Prose>{tx`Adding one amount to every log key should not change the mixture. Move that amount up to 1000, where the raw weight no longer fits a 64-bit number.`}</Prose>
<RwkvWeightedFlow study="scale" />
<Prose>{tx`Now write the same value at every position, starting from an empty memory. Every answer returns that value.`}</Prose>
<RwkvWeightedFlow study="constant" />
<Prose>{tx`Finally, add or remove tokens. A new token uses log key $0$ and value $2$.`}</Prose>
<RwkvWeightedFlow study="extent" />
<Prose>{tx`For differentiable training, the following implementation vectorizes independent examples and channels and exposes all three saved arrays. Its log-weight reference checks the stable recurrence, including a nonempty incoming history. Special handling of an empty history avoids subtracting infinities in autograd. The maximum is not differentiable at ties, but the weighted ratio it represents remains smooth.`}</Prose>
<RwkvProgram file="rwkv-weighted-state.py" title="Differentiable stable read-before-storage and explicit log-weight reference" />

<H2>{"5. From one memory channel to a trainable sequence model"}</H2>

<Prose>{"A useful memory operator is only part of a neural network. The model must learn how to encode input, what to write, how to read, and how to turn that read into a task prediction."}</Prose>

<Prose>{"RWKV-4 alternates a time-mixing sublayer with a channel-mixing sublayer. “Time mixing” combines information from different positions; “channel mixing” transforms the feature coordinates at one position. Pre-normalization and residual additions provide stable paths through a stack of blocks."}</Prose>

<Prose>{tx`The next drawing is one complete block in two parts. Data flows down, and each part ends by adding its result to the input it started from.`}</Prose>
<RwkvBlockDrawing />

<Prose>{"First form shifted inputs. For the key branch, for example,"}</Prose>

<Equation narrow={String.raw`\begin{gathered}\hat x_t^k=\mu_k\odot x_t+(1-\mu_k)\odot x_{t-1},\\ k_t=W_k\hat x_t^k.\end{gathered}`}>{String.raw`\hat x_t^k=\mu_k\odot x_t+(1-\mu_k)\odot x_{t-1},\qquad k_t=W_k\hat x_t^k.`}</Equation>

<Prose>{tx`Separate mixing coefficients and projections produce receptance and value. The previous-position input makes a local change, such as a movement direction or a transition between characters, available before the long-memory update. These learned coefficients need not stay between 0 and 1 in every published implementation. Our teaching model passes them through a sigmoid, so they do.`}</Prose>

<Prose>{"The channel sublayer forms a projected feature, squares its positive part and projects it back:"}</Prose>

<Equation>{String.raw`c_t=\sigma(W_r'\hat x_t^r)\odot W_v'\big[\mathrm{ReLU}(W_k'\hat x_t^k)\big]^2.`}</Equation>

<Prose>{tx`Squaring is elementwise. The hidden projection expands the width, allowing a richer transformation, and $W_v'$ returns to the residual width. This sublayer has its own previous normalized input for token shifting. Reusing the time-mixing previous input would be a different model.`}</Prose>

<Prose>{"How does a task teach those weights? In language training, the current token updates state and the resulting representation produces scores for the next token. Its actual following token is a separate target, given to the loss after those scores."}</Prose>
<RwkvObjectiveDrawing />

<Prose>{tx`For language modeling, token IDs become embedding vectors; the final hidden vector becomes one logit per vocabulary token. Softmax converts logits into probabilities. With training text $x_1,\dots,x_T$, the loss predicts the following token from each prefix:`}</Prose>

<Equation>{String.raw`L=-\sum_{t=1}^{T-1}\log p_\theta(x_{t+1}\mid x_{\le t}).`}</Equation>

<Prose>{tx`A causal state update processes $x_t$ before predicting $x_{t+1}$. Shifting labels incorrectly can ask the model to reproduce an already visible token and create an artificially easy training task. Backpropagation adjusts projections, mixing coefficients, decay and readout weights to reduce this loss. The values of $a$, $b$ and $p$ from one training sequence are not learned model parameters.`}</Prose>

<Prose>{"When training across chunks, passing a state carries context forward. "}<strong>{"Detaching"}</strong>{" that state from the gradient graph preserves its numerical value while truncating credit assignment across the boundary. Resetting it discards context. These two choices can have very different learning consequences. Unrelated documents or movement examples normally start from their designated initial state; state reuse across shuffled examples causes information contamination."}</Prose>

<Prose>{"The original RWKV-4 CUDA kernel assigns parallel work across batch/channel coordinates and runs a serial loop through time inside each such computation. Its projections are parallel over known training tokens. Other implementations can use scan or chunk methods, but “parallelizable training” does not identify one universal prefix-scan algorithm. The "}<a href={"https://aclanthology.org/2023.findings-emnlp.936/"}>{"paper's architecture and Appendix D"}</a>{" and its "}<a href={"https://github.com/BlinkDL/RWKV-LM/blob/main/RWKV-v4/cuda/wkv_cuda.cu"}>{"forward kernel"}</a>{" make that distinction concrete."}</Prose>

<H2>{"6. When a summary needs an editable address"}</H2>

<Prose>{tx`Return to the sensor updates. If the current task asks for the newest reading of A, adding 2 and 5 gives 7, while averaging them gives 3.5. Neither operation performs replacement.`}</Prose>

<Prose>{tx`A matrix can act as a small associative memory. For this section use the **transposed orientation** $M\in\mathbb R^{p\times d}$: a key is a column of length $d$, a value has length $p$, and retrieval is $Mk$. This is the transpose of the key-by-value state $S$ used earlier. Papers differ in this choice, so check it before comparing two formulas.`}</Prose>

<H3>{"Adding and overwriting are different learning rules"}</H3>

<Prose>{tx`How can a new reading of sensor A replace its old one? Return to the updates A=2, B=7, A=5, and give the sensors perpendicular unit addresses $[1,0]$ and $[0,1]$. The next drawing is the last write: the memory is read first, and only the error is written.`}</Prose>
<RwkvDeltaDrawing />

<Prose>{tx`An additive memory writes $M'=M+v\,k^\top$. With $k_A=[1,0]^\top$ and $k_B=[0,1]^\top$, the three writes produce`}</Prose>

<Equation>{String.raw`M_{\mathrm{add}}=[7,\,7].`}</Equation>

<Prose>{"A "}<strong>{"delta rule"}</strong>{" first asks what the memory currently predicts for this key, computes a residual and writes a correction:"}</Prose>

<Equation narrow={String.raw`\begin{gathered}\text{error}=v-Mk,\\ M'=M+\beta\;\text{error}\;k^\top.\end{gathered}`}>{String.raw`\text{error}=v-Mk,\qquad M'=M+\beta\;\text{error}\;k^\top.`}</Equation>

<Prose>{tx`This is one gradient-descent step on the local loss $\tfrac12\|Mk-v\|^2$. Its gradient is $(Mk-v)k^\top$. With keys of length 1 and $\beta=1$, retrieval at that key becomes exactly the new value. With $0<\beta<1$, it moves part of the way. For other keys, the step on the retrieved value is multiplied by $\|k\|^2$, so normalizing the key matters.`}</Prose>

<Prose>{tx`For the same three writes and $\beta=1$, the states are $[2,0]$, then $[2,7]$, then $[5,7]$. The outdated reading of A is replaced while B survives. At the final write the error is $5-2=3$, so we add $[3,0]$, not $[5,0]$.`}</Prose>

<Prose>{tx`The gradient interpretation is real arithmetic, not a metaphor. Starting from $M=[2,7]$, key $[1,0]$ and target $5$, the loss is $4.5$, the gradient is $[-3,0]$, and a step $\beta=.5$ produces $M=[3.5,7]$. It is **fast state adaptation inside the forward pass**, while the outer training process learns the projections and update parameters.`}</Prose>

<Prose>{tx`Keys interfere when they are not perpendicular. Replace the key of B by $[.6,.8]$. After the first two delta writes the memory is $[5.48,4.64]$. It retrieves B as 7, but it no longer retrieves A as 2. Updating A to 5 produces $[5,4.64]$, after which B retrieves $6.712$. A space with $d$ dimensions has only $d$ mutually perpendicular directions. Rotate a query between the two perpendicular addresses to see what it reads:`}</Prose>

<RwkvAddressFlow study="query" />

<Prose>{tx`Now choose one of the three writes and rotate its address. Watch what A and B return after all three writes.`}</Prose>
<RwkvAddressFlow study="write" />
<Prose>{tx`The rate $\beta$ sets how much of the error is written. The next lab draws the last write.`}</Prose>
<RwkvAddressFlow study="rate" />
<Prose>{tx`The starting memory need not be empty. Change its two numbers; the next lab draws the first write, which reads them.`}</Prose>
<RwkvAddressFlow study="initial" />
<Prose>{tx`Add more writes to the same memory. A new write uses the address of A and the target 2.`}</Prose>
<RwkvAddressFlow study="extent" />
<H3>{"Deeper: why a longer key can overshoot"}</H3>
<Prose>{tx`After one delta step, the error at the same address is multiplied by $1-\beta\|k\|^2$. A key with twice the length makes the correction four times stronger. The next lab writes the target $3$ once, starting from an empty memory.`}</Prose>
<RwkvNonunitFlow />
<Prose>{tx`With length $2$ and $\beta=1$, the memory becomes $[6,0]$ and the read becomes $12$, far past the target. With $\beta=.25$ the read is exactly $3$. For repeated updates to one fixed nonzero key, the error shrinks only when $0<\beta<2/\|k\|^2$; a zero key cannot be corrected by this rule. Dividing positive features by their sum is not the same as giving an address length 1.`}</Prose>

<H3>{"RWKV-5 and 6: a matrix state with structured forgetting"}</H3>

<Prose>{tx`RWKV-5, named Eagle, replaces the earlier per-channel weighted average with multi-head matrix states. Follow one head: $u$ weights the rows of the current write, $w$ keeps part of each old row, and $r$ chooses a mixture of rows. GroupNorm normalizes the returned features within a head, and $\mathrm{SiLU}(g)=g\,\sigma(g)$ is the output gate.`}</Prose>
<RwkvMatrixBlockDrawing />
<Prose>{"In key-by-value orientation, a head reads"}</Prose>

<Equation>{String.raw`R_t=S_{t-1}+\mathrm{diag}(u)\,k_t v_t^\top,`}</Equation>

<Prose>{"and stores"}</Prose>

<Equation>{String.raw`S_t=\mathrm{diag}(w_t)\,S_{t-1}+k_t v_t^\top.`}</Equation>

<Prose>{tx`The receptance vector reads rows of $R_t$; per-head normalization, a SiLU gate and an output projection follow. This core is not the normalized positive-kernel operator of section 2, and its keys and values need not be positive. The current token still gets special treatment through $u$.`}</Prose>

<Prose>{tx`For RWKV-5, the retention vector is learned but fixed over sequence positions, with $w=\exp(-\exp\omega)$. RWKV-6, Finch, makes both retention and token-shift mixing depend on the current and previous input through small low-rank networks. Its retention is $w_t=\exp(-\exp d_t)$, so it lies in $(0,1)$ in exact arithmetic.`}</Prose>

<Prose>{tx`An important practical consequence is the state shape: a head of width $d$ now carries $d\times d$ entries, rather than one weighted numerator and denominator per channel. The state still does not grow with sequence length, but it is much larger. More address interactions cost more memory and arithmetic.`}</Prose>

<H3>{"RWKV-7: decay, targeted removal, then a fresh write"}</H3>

<Prose>{tx`RWKV-7, Goose, uses a generalized delta-like update. Its paper switches to a value-by-key state $M$, the orientation of our correction example.`}</Prose>

<Prose>{tx`Here $w$ is one retention coefficient per key coordinate, $\hat\kappa$ is a removal direction of length 1, $a$ controls its erase strength per coordinate, $\tilde k$ is a separate address for the replacement, and $v$ is the new content. The next lab uses a two-by-two state. Rotate the removal direction.`}</Prose>
<RwkvGooseFlow />

<Prose>{tx`Per head, the whole update is`}</Prose>
<Equation narrow={String.raw`\begin{aligned}M_t={}&M_{t-1}\big[\mathrm{diag}(w_t)\\&-\hat\kappa_t(a_t\odot\hat\kappa_t)^\top\big]+v_t\tilde k_t^\top.\end{aligned}`}>{String.raw`M_t=M_{t-1}\big[\mathrm{diag}(w_t)-\hat\kappa_t(a_t\odot\hat\kappa_t)^\top\big]+v_t\tilde k_t^\top.`}</Equation>

<Prose>{"Evaluate that transition without forming its full dense matrix:"}</Prose>

<Equation narrow={String.raw`\begin{aligned}M_t={}&M_{t-1}\mathrm{diag}(w_t)\\&-(M_{t-1}\hat\kappa_t)(a_t\odot\hat\kappa_t)^\top\\&+v_t\tilde k_t^\top.\end{aligned}`}>{String.raw`M_t=M_{t-1}\mathrm{diag}(w_t)-(M_{t-1}\hat\kappa_t)(a_t\odot\hat\kappa_t)^\top+v_t\tilde k_t^\top.`}</Equation>

<Prose>{tx`This second form needs a matrix–vector read and an outer product, not a multiplication of two dense $d\times d$ matrices. This is why a **diagonal plus rank-one transition** can provide richer state evolution without cubic work per token.`}</Prose>

<Prose>{tx`The ordinary delta rule is a special case: choose $w=1$, $a=\beta\mathbf 1$, $\hat\kappa=k$ with length 1, and $\tilde k=\beta k$. RWKV-7 separates removal, write strength and decay. Its full learned update is therefore not exactly one ordinary gradient step on that simple loss.`}</Prose>

<Prose>{tx`The lab opens with`}</Prose>

<Equation narrow={String.raw`\begin{gathered}M=\begin{bmatrix}2&7\\-1&3\end{bmatrix},\\ w=[.8,.9],\quad a=[.6,.2],\\ \hat\kappa=\tilde k=[1,0],\quad v=[5,2].\end{gathered}`}>{String.raw`M=\begin{bmatrix}2&7\\-1&3\end{bmatrix},\quad w=[.8,.9],\quad a=[.6,.2],\quad\hat\kappa=\tilde k=[1,0],\quad v=[5,2].`}</Equation>

<Prose>{tx`The transition is then $\mathrm{diag}(.2,.9)$, and the new memory has rows $[5.4,6.3]$ and $[1.8,2.7]$. The first column undergoes targeted removal and replacement; the second column only decays. If $\hat\kappa$ becomes $[.6,.8]$, the transition becomes`}</Prose>

<Equation>{String.raw`\begin{bmatrix}.584&-.096\\-.288&.772\end{bmatrix},`}</Equation>

<Prose>{tx`and the new memory has rows $[4.152,5.212]$ and $[.552,2.412]$. The off-diagonal entries now couple key directions. A set of independent forget gates cannot express that cross-direction transition.`}</Prose>

<Prose>{tx`Where does that core sit in a complete block? In the next drawing one normalized input makes six vectors: value, key, keep, erase, read and gate. The first layer's value $v_0$ is blended into the current one.`}</Prose>
<RwkvGooseBlockDrawing />

<Prose>{tx`The full model learns those vectors from token-shifted input using projections and small low-rank branches. It gives $\kappa$ length 1 per head; uses a sigmoid to keep $a$ in $(0,1)$; sets $w=\exp[-e^{-.5}\sigma(d_t)]$, where $d_t$ is a learned decay input, not the head width; and mixes the first-layer value with the current one using $\sigma(l)$, where $l$ is a learned logit. The readout applies receptance to the updated matrix, normalizes within the head, adds a separately weighted current-token value term, then gates and projects the combined heads. Its feed-forward branch uses squared ReLU but drops the receptance gate of RWKV-4. Changing the recurrence alone does not recreate a released RWKV-7 block.`}</Prose>
<Prose>{tx`The channel branch changes feature coordinates after the time branch. Compare its fourfold expansion and direct residual addition with the twofold, gated branch of section 5.`}</Prose>
<RwkvGooseChannelDrawing />
<Prose>{tx`Each positive expanded coordinate is squared, then contracted to the residual width. The previous normalized channel input is saved for the next token. The first-layer value passed between layers belongs to one token and is not saved.`}</Prose>

<Prose>{tx`These architectural details and their ablations are in [RWKV-7, §§3–4](https://arxiv.org/abs/2503.14456). The two-dimensional calculation above isolates its state update; it is not a measurement of a pretrained language model.`}</Prose>

<H3>{"Deeper: what the expressivity and stability claims actually establish"}</H3>

<Prose>{tx`What can a rank-one change do that separate decays cannot? It can swap two coordinates. Compare the two panels.`}</Prose>
<RwkvReflectionDrawing />

<Prose>{tx`A diagonal transition rescales coordinate directions independently. A rank-one correction can mix them, enabling richer state tracking. With $n=[1,-1]/\sqrt 2$, the matrix $I-2nn^\top$ swaps two coordinates. A product of such transitions can track ordered transformations that an elementwise decay cannot express in the same way.`}</Prose>

<Prose>{tx`The revised RWKV-7 paper, v2 Appendix D.3, also describes a scaled construction that removes an extra factor of 2. With no fresh write, halving both that factor and the retention halves the transition: $[3,8]$ becomes $[4,1.5]$ instead of $[8,3]$. An ideal normalization can remove that common scale. Practical per-head GroupNorm subtracts the coordinate mean and divides by the square root of the variance plus a small constant; it does more than set the length to 1. The construction's retention of $.5$ is below the released parameter floor $\exp(-e^{-.5})\approx .545239$, and finite precision matters. That a construction exists under stated depth and precision assumptions does not show that a trained model can solve arbitrary reasoning tasks.`}</Prose>

<Prose>{tx`Similarly, stable eigenvalues of individual transitions do not automatically bound every product of changing transitions. The product bound in Appendix C assumes a vector $a$ that does not change over time; a changing $a$ is evaluated empirically. Normalization and constrained updates provide useful structure, while actual long-stream state norms, gradients and task behavior still need examination.`}</Prose>

<Prose>{tx`These updates need no multiplication of two dense matrices. The next complete program uses value-by-key matrices ~[N,H,p,d]~, computes the delta correction with one matrix–vector read and one outer write, and evaluates the diagonal-plus-rank-one transition the same way. A separate dense option exists for small comparison tests.`}</Prose>
<RwkvProgram file="delta-memory-operators.py" title="Differentiable additive, corrective, row-gated and generalized Goose cores" />

<H2>{"7. Nearby models, shared algebra and different choices"}</H2>

<Prose>{"RWKV is one architecture family in a larger design space. Related methods often share state equations without sharing every gate, positional mechanism, normalization or objective."}</Prose>

<Prose>{tx`A position can rotate a pair of feature coordinates without changing its length. Look at the angle between a key and a rotated query.`}</Prose>
<RwkvRetNetRotationDrawing />
<Prose>{tx`The key stays in place and the query rotates by 60 degrees; their dot product becomes $\cos 60^\circ=.5$. Rotating both by their own positions makes their difference enter the compatibility. The later positional-encoding lesson derives the full pairwise construction.`}</Prose>
<Prose>{tx`**RetNet** uses a decayed unnormalized associative state. Ignoring its positional rotations for a moment,`}</Prose>

<Equation narrow={String.raw`\begin{gathered}S_t=\gamma S_{t-1}+k_t v_t^\top,\\ y_t=S_t^\top q_t.\end{gathered}`}>{String.raw`S_t=\gamma S_{t-1}+k_t v_t^\top,\qquad y_t=S_t^\top q_t.`}</Equation>

<Prose>{tx`It assigns different fixed retention rates to heads. The full retention layer includes relative positional rotations, per-head or group normalization and a nonlinear gate. Its parallel, recurrent and chunkwise forms compute the same chosen retention mechanism; they are not three different models. A fixed scalar $\gamma$ applies one timescale per head.`}</Prose>

<Prose>{tx`**Gated Linear Attention, GLA**, makes forgetting input-dependent. In the form its paper adopts,`}</Prose>

<Equation narrow={String.raw`\begin{gathered}S_t=\mathrm{diag}(\alpha_t)\,S_{t-1}+k_t v_t^\top,\\ y_t=S_t^\top q_t.\end{gathered}`}>{String.raw`S_t=\mathrm{diag}(\alpha_t)\,S_{t-1}+k_t v_t^\top,\qquad y_t=S_t^\top q_t.`}</Equation>

<Prose>{tx`The key rows decay separately, using a low-rank input projection and a sigmoid-derived gate. The more general expression $G_t\odot S_{t-1}$ allows a full matrix of elementwise gates, but the paper deliberately chooses a structured row gate for efficient computation.`}</Prose>

<Prose>{tx`Using the queries, keys and values of section 2 with every row gate equal to $.5$ gives unnormalized outputs $[2,10,5.5,35.75]$. Change only the third pair of gates to $[.1,.9]$ and the outputs become $[2,10,11.5,36.75]$. At that step, one address direction forgets faster while another lasts. These values are not weighted averages, so they can leave the range of the inputs. Change the two gates of the third write:`}</Prose>

<RwkvRowGateFlow />

<Prose>{"The "}<a href={"https://arxiv.org/abs/2307.08621"}>{"RetNet paper, §2"}</a>{" and "}<a href={"https://arxiv.org/abs/2312.06635"}>{"GLA paper, §§2–4"}</a>{" derive these relationships and their chunked algorithms. A global cumulative product of tiny gates can underflow, while dividing by that product can overflow. GLA's hardware work therefore uses chunking and log-space treatment where needed; an algebraically convenient quotient is not automatically a stable GPU implementation."}</Prose>

<Prose>{tx`Unlike these recurrent updates, sequence compression combines different positions into fewer stored rows. A learned matrix $E$ does this for keys and another, $F$, for values. Feature width stays fixed while four positions become two slots.`}</Prose>
<RwkvSequenceCompressionDrawing />
<Prose>{"The preceding Mamba-2/SSD construction has a scalar transition per head with matrix-valued state. That brings it close to a gated linear-attention equation. The parameter generators, block structure and normalization still differ. Conversely, "}<strong>{"Linformer"}</strong>{" compresses the sequence axis of keys/values into a smaller set before attention; it is not simply a feature-map prefix sum. A global sequence projection can mix future positions, so autoregressive use needs a genuinely causal construction. See "}<a href={"https://arxiv.org/abs/2006.04768"}>{"Linformer, §4"}</a>{"."}</Prose>

<Prose>{tx`This family continues to evolve. The RWKV project's history page also describes experimental RWKV-8 directions, including token-indexed DeepEmbed modulation and a suffix-automaton retrieval mechanism called ROSA. An external table or growing automaton changes the memory accounting: moving parameters or history to RAM or disk does not make their storage and access free. Judge a new branch by its explicit operator, available code and evidence, not by a version number alone.`}</Prose>

<H3>{"Count the state before comparing speed"}</H3>

<Prose>{"For one sequence and 12 layers of width 512:"}</Prose>

<Table caption="Saved state for one sequence" headers={[tx`Stored object`, tx`Assumptions`, tx`Size`]} rows={[[tx`RWKV-4 recurrent slots`, tx`Five vectors of width 512 per layer, float32`, tx`122,880 bytes, or 120 KiB`], [tx`A matrix-memory core`, tx`Eight 64 × 64 heads per layer, float32; shift slots not counted`, tx`1,572,864 bytes, or 1.5 MiB`], [tx`Full attention key/value cache`, tx`4,096 tokens, eight heads of width 64, float16`, tx`100,663,296 bytes, or 96 MiB`], [tx`Grouped-query key/value cache`, tx`The same, with two key/value heads`, tx`25,165,824 bytes, or 24 MiB`]]} />

<Prose>{tx`These counts exclude parameters, activations, temporary buffers, allocator overhead and serving replicas. Other number formats change the totals. The [GQA/MQA lesson](/learn/path/full-curriculum/grouped-query-attention-gqa-multi-query-attention-mqa?module=deep-learning-fundamentals) explains why sharing key/value heads reduces cache storage without removing all query-head attention arithmetic. Change the number of stored tokens and see which bars move:`}</Prose>

<RwkvCacheFlow />

<Prose>{tx`For an attention head, cached decoding at position $t$ reads $t$ keys and values: the work per token grows roughly linearly with $t$. Generating an entire length-$T$ continuation from scratch can sum to quadratic attention work. Full-sequence training also has quadratic dense attention arithmetic. FlashAttention avoids storing a full $T\times T$ score matrix in high-bandwidth memory while computing exact attention; quadratic score arithmetic and a stored quadratic score matrix are different claims.`}</Prose>

<Prose>{tx`For recurrent memory, the saved state and the memory work per step do not grow with $T$, at fixed widths. Projections, feed-forward networks and output vocabulary operations can dominate at small $T$. Chunk size, precision, batch size, head dimensions, hardware and kernel fusion decide actual timing.`}</Prose>

<Prose>{"A fair deployment measurement separates "}<strong>{"prefill"}</strong>{" from "}<strong>{"decode"}</strong>{", records the exact checkpoint/tokenizer/kernel revision, reports latency distribution and peak memory, warms up and synchronizes the accelerator, and compares equivalent task quality. Equal parameter count alone does not imply equal training data or ability. The "}<a href={"https://github.com/fla-org/flash-linear-attention"}>{"FLA implementation project"}</a>{" provides current kernels, model layers and benchmark examples; its API and backend requirements should be pinned when running them."}</Prose>

<Prose>{"Fixed state is useful for long-running sensor streams, locally processed interactions and predictable per-request memory. It also creates interference and forgetting pressure. A model may accept another million tokens without retaining an arbitrary exact fact from the beginning. An external retrieval system or occasional attention layer can address different requirements; the later "}<a href={"/learn/path/full-curriculum/hybrid-ssm-transformer-architectures-jamba?module=deep-learning-fundamentals"}>{"hybrid architecture lesson"}</a>{" explores that combination."}</Prose>

<H2>{"8. Train a real movement classifier, then interrupt its stream"}</H2>

<Prose>{tx`The [Libras Movement dataset](https://archive.ics.uci.edu/dataset/181/libras%2Bmovement) gives us a small real sequence task: classify a two-dimensional hand path into one of 15 movement classes. A row contains 45 ordered x/y coordinate pairs and a class label. $x$ is measured from the left edge of the video image and $y$ from its top edge, so a larger $y$ means a lower hand. Unlike the address examples, the useful keys, values and readout must now be learned.`}</Prose>

<Prose>{tx`This continues the real-data thread from the preceding lessons while changing the mechanism. Keeping the raw task and the split visible helps us ask whether the model has learned anything useful.`}</Prose>

<H3>{"Data and evaluation"}</H3>

<Prose>{tx`Download [movement_libras.data](/learn-code/rwkv-linear-attention-models/movement_libras.data), [movement_libras.names](/learn-code/rwkv-linear-attention-models/movement_libras.names), [trajectory_memory_models.py](/learn-code/rwkv-linear-attention-models/trajectory_memory_models.py) and [data-provenance.md](/learn-code/rwkv-linear-attention-models/data-provenance.md) into one directory. Credit Daniel Dias, Sarajane Peres and Helton Bíscaro, University of São Paulo; UCI provides the dataset under CC BY 4.0. The last file states the source, the license and the preparation steps.`}</Prose>

<RwkvSplitDrawing />

<Prose>{tx`The source has 360 rows, and 30 of them are exact copies of another row, with matching labels. We keep the first copy of each path, which leaves 330 different paths. Within each class, NumPy's ~default_rng(73)~ shuffles the row numbers; the first two thirds, rounded down, are used for fitting, the last 4 for the final check, and the middle rows for validation. The totals are 220, 50 and 60. The file [trajectory-results.json](/learn-code/rwkv-linear-attention-models/trajectory-results.json) lists the row numbers of every group.`}</Prose>

<Prose>{tx`Both coordinates are mapped by the fixed rule $c\mapsto 2c-1$, which keeps $y$ growing downwards, and processed in their original order. So no preprocessing step can learn from the validation or final rows. The dataset includes four performers in two sessions but does not say which row belongs to whom. This split measures behavior on new rows of this small corpus; it cannot show transfer to a new performer. The 45 points are not a physical velocity trace or a complete sign-language utterance.`}</Prose>

<Prose>{tx`Our baseline is multinomial logistic regression on all 90 ordered coordinates, with $C=1$. It sees the whole path and, through the feature order, each position. It is a meaningful simple competitor.`}</Prose>

<H3>{"What exactly are we fitting?"}</H3>

<Prose>{tx`The teaching networks share this route, from 45 points to 15 class scores:`}</Prose>

<RwkvClassifierDrawing />

<Prose>{tx`In words: 45 × 2 coordinates, a learned projection from 2 to 16 features, two residual memory blocks, the mean over 45 feature vectors, and a linear map from 16 features to 15 scores.`}</Prose>

<Prose>{tx`Each block has layer normalization, a memory mixer, a residual connection and a gated squared-ReLU channel branch. The RWKV-4-style mixer uses the stable weighted recurrence from section 4. The positive-kernel mixer uses $\mathrm{ELU}+1$ queries and keys and the normalized matrix summary from section 2. Both use a one-position shift before projections, so local transitions are available.`}</Prose>

<Prose>{tx`The configuration is small: width 16, two blocks, channel expansion 2, sigmoid input mixing and a classification readout. It studies the stated operators inside trainable blocks. It does not reproduce the initialization, scale or training recipe of a published language model.`}</Prose>

<Prose>{tx`For a path with class $c$, the loss is`}</Prose>

<Equation>{String.raw`-\log\frac{\exp(\ell_c)}{\sum_{j=1}^{15}\exp(\ell_j)},`}</Equation>

<Prose>{tx`where $\ell$ are its 15 scores. The program uses the library's stable cross-entropy operation, backpropagates through the time steps, and updates the model weights with Adam. Model state starts fresh for every path; the batch dimension holds independent examples.`}</Prose>

<Prose>{"The following loop is the central training operation, already included in the complete program:"}</Prose>

<RwkvProgram file="trajectory_memory_models.py" title="Read the complete trainable PyTorch model and study" />

<CodeBlock language={"python"} filename="training_step.py">{"optimizer.zero_grad()\nlogits = model(x[fit])\nloss = torch.nn.functional.cross_entropy(logits, labels[fit])\nloss.backward()\noptimizer.step()"}</CodeBlock>

<Prose>{tx`Validation chooses which epoch to keep. Every run uses 100 full-batch epochs and learning rate $.003$, with seeds 17 and 41 for each of the two models, and keeps the epoch with the lowest validation cross-entropy. The final 60 paths are scored only after that choice. Both seeds are reported, whatever their result.`}</Prose>

<Prose>{tx`To run everything in a separate Python environment:`}</Prose>

<CodeBlock language={"text"} filename="commands.txt">{"python -m pip install numpy torch scikit-learn\npython linear_memory_mechanisms.py\npython trajectory_memory_models.py\npython continuation_checks.py"}</CodeBlock>

<Prose>{tx`The last command runs [continuation_checks.py](/learn-code/rwkv-linear-attention-models/continuation_checks.py), which cuts and edits paths with the fitted models. The numbers below come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 on a CPU and scikit-learn 1.9.1, with two CPU threads and deterministic algorithms. No GPU, remote checkpoint or external training service is required. A different library or platform can produce small numerical differences.`}</Prose>

<H3>{"The result"}</H3>

<Prose>{tx`Each panel shows one run. Compare how the fitting loss keeps falling while the validation loss levels off.`}</Prose>
<RwkvLearningCurves />

<Table caption="Errors on the three groups of paths" headers={[tx`Model and seed`, tx`Parameters`, tx`Epoch kept`, tx`Fitting errors of 220`, tx`Validation errors of 50`, tx`Final errors of 60`]} rows={[[tx`Logistic baseline`, tx`1,365`, tx`single fit`, tx`35`, tx`17`, tx`22`], [tx`RWKV-4 style, seed 17`, tx`5,263`, tx`67`, tx`31`, tx`18`, tx`19`], [tx`RWKV-4 style, seed 41`, tx`5,263`, tx`61`, tx`46`, tx`23`, tx`23`], [tx`Positive kernel, seed 17`, tx`5,199`, tx`54`, tx`70`, tx`31`, tx`34`], [tx`Positive kernel, seed 41`, tx`5,199`, tx`69`, tx`34`, tx`22`, tx`23`]]} />

<Prose>{tx`One RWKV-4-style run has fewer final errors than the baseline; the other does not. The positive-kernel runs vary considerably. This is evidence about these small fits. It does not rank full RWKV, Performer, Transformer or Mamba architectures, nor isolate a single cause of the differences.`}</Prose>

<Prose>{tx`Error count and cross-entropy can prefer different epochs, because cross-entropy also measures how much probability goes to the correct class. For example, the RWKV-4-style run with seed 41 has 23 validation errors but a lower validation cross-entropy than the run with seed 17, which has 18 errors.`}</Prose>

<H3>{"Carry the whole state, including the small forgotten pieces"}</H3>

<Prose>{tx`What exactly must survive when a stream is cut in two? The next drawing cuts a four-input stream in the middle. Follow the light-grey cells down across the dashed line, then compare the branch that starts again from zeros.`}</Prose>
<RwkvBoundaryDrawing />

<Prose>{tx`The first chunk leaves $S$, $z$, the last input and a running sum and count. Continuing from them gives the outputs $7$ and $4$. Starting again from zeros gives $2$ and $2$ for the same two inputs. The last input is easy to forget: the one-step shift needs it to build the next value.`}</Prose>

<Prose>{tx`The fitted classifier behaves the same way. Take row 7, a curved swing. For the RWKV-4-style model with seed 17, its class 1 probability is about $.754$. Process 22 points, carry every block's memory and previous inputs, then process the remaining 23 points. Combine the feature sums and counts for the final mean. The carried computation agrees with the uninterrupted scores within $2.4\times10^{-7}$.`}</Prose>

<Prose>{tx`Now deliberately reset the block states at that boundary but keep the same 45 points and final mean. The class 1 probability falls to $.047$ and the predicted class becomes 10, vertical zigzag. Merely splitting an input should not change a computation; discarding its history does.`}</Prose>

<Prose>{tx`The positive-kernel model with seed 17 already predicts class 10 for the whole row, with class 1 probability $.252$. Carrying its state gives the same result; resetting midway changes its prediction to class 7. This contrast separates **implementation equivalence** from **prediction correctness**. A model can consistently compute the wrong class.`}</Prose>

<Prose>{tx`For all four fits, running the first five rows in chunks of 1, 12, 16 and 16 points agrees with the full-sequence features within $7.7\times10^{-6}$. These are floating-point agreements, not bit-identical guarantees.`}</Prose>

<Prose>{tx`Choose another validation path. Row 20 opens the lab because the model gets it wrong: carrying its memory correctly does not make a wrong prediction right.`}</Prose>
<RwkvFittedFlow study="source" />
<Prose>{tx`Now move one of the 45 points. Drag it, or use the sliders. The features of earlier points cannot change.`}</Prose>
<RwkvFittedFlow study="edit" />
<Prose>{tx`Order matters too. Reverse the path, or mirror the single outlined point, and compare how much the probability moves. An edited path has no known correct class.`}</Prose>
<RwkvFittedFlow study="order" />
<Prose>{tx`Do the four fits agree? Keep the path of row 20 and switch the model or the seed.`}</Prose>
<RwkvFittedFlow study="model" />
<Prose>{tx`Move the cut. Carrying keeps each block's memory and shifts, plus the running sum and count. Resetting clears the block memory but keeps the same 45 points and the same mean, so only the lost context differs.`}</Prose>
<RwkvFittedFlow study="cut" />
<Prose>{tx`To compare two fits number by number, pin one set of probabilities, then switch the model.`}</Prose>
<RwkvFittedFlow study="pin" />

<Prose>{tx`For row 7, mirroring the centered x coordinate of the 23rd point from $.250$ to $-.250$ means changing its raw x from $.625$ to $.375$. It barely changes the RWKV-4-style class 1 probability, from $.7539$ to $.7538$, while reversing the entire order changes it to $.5806$. The same edits affect the kernel model differently. A small visual edit need not produce a large class change; a weak response is informative.`}</Prose>

<Prose>{tx`Changing point 31 leaves the features of earlier points unchanged. The final classifier averages the whole path, so its prediction can change. Causal internal features do not mean that a whole-sequence class is available without seeing the whole sequence.`}</Prose>

<H3>{"Where these mechanisms are useful"}</H3>

<Prose>{tx`A streamed classifier can process a long observation in pieces without storing every intermediate input in its model state. On a local sensor device, predictable state size can simplify resource planning. The receiving application still needs to decide when a sequence starts and ends, how missing observations are represented, and whether its training data matches deployment.`}</Prose>

<Prose>{tx`A more unusual use of the delta view is **online calibration of associations**: a compact learned state can revise a mapping when a recurring address receives a new value. With learned keys that are not perpendicular, revisions interfere, so a practical system must check the answers it did not mean to change. The movement experiment does not test this use.`}</Prose>

<Prose>{"For language generation, select a compatible checkpoint, tokenizer, numerical backend and state format together. A “RWKV checkpoint” does not identify a version-independent tensor layout. Prefill a prompt, pass the returned state into subsequent steps, and reset or branch state deliberately between conversations. A shared mutable state across unrelated users is both a correctness and information-isolation problem. The project's maintained inference examples are better starting points than assuming an old Transformers class supports every new RWKV variant."}</Prose>

<H3>{"Carry the same contract into a released model"}</H3>

<Prose>{tx`The small ~TrajectoryMemoryClassifier~ above is the ordinary trainable PyTorch route: its time state, shift state, channel state and parameters are visible. For an existing language model, use the model's own inference implementation and tokenizer instead of assuming our small block has its checkpoint layout. The optional [checkpoint program](/learn-code/rwkv-linear-attention-models/rwkv_checkpoint_state.py) uses the official ~rwkv~ API on a local checkpoint. Its parameters choose generation 4 or 7, the matching tokenizer and CPU float32; it downloads no model.`}</Prose>

<RwkvProgram file="rwkv_checkpoint_state.py" title="Continue a local RWKV checkpoint from saved state" />

<H3>{"Current Transformers-format Goose: the returned object is state"}</H3>
<Prose>{tx`The newer Transformers format of Goose is a separate integration. Its bundled model returns a state object with, per layer, the memory matrices ~[N,H,d,d]~, an attention shift ~[N,D]~ and a feed-forward shift ~[N,D]~. The number format of the matrices is set separately from that of the shifts. The bundled code runs in chunks by default, while the Transformers library itself runs token by token; the program below selects the token-by-token ("eager") version explicitly.`}</Prose>
<Prose>{tx`Obtain a fixed local snapshot, read its Python code, and note the repository revision and the SHA256 hash of the model source. Pass both to the program; it loads only local files. Continuing a state can change it in place, so deep-copy it before branching. A continuation needs its own matching attention mask: unrelated mask columns can hide valid tokens.`}</Prose>
<RwkvProgram file="goose-transformers-state.py" title="Continue a local Goose snapshot and list its saved state" />
<Prose>{tx`The program needs a compatible local checkpoint, so no output is shown here. Run ~python goose-transformers-state.py --snapshot ./snapshot --revision YOUR_REVISION --model-source-sha256 YOUR_HASH~. It compares whole, chunked and tokenwise scores, checks that padding leaves the state alone, and prints the bytes of every saved tensor. Those checks establish correct continuation for that configuration; they do not measure language quality or speed. FLA's layer uses its own ~past_key_values~ interface, while the older ~rwkv~ package uses a list of state tensors. Unrelated sequences packed together also need the implementation's reset convention.`}</Prose>

<Prose>{tx`For the ~rwkv~ program, install the official package in a separate environment and note its version. A World checkpoint uses the matching packaged ~rwkv_vocab_v20230424~; a Pile checkpoint needs its matching local tokenizer JSON. For example: ~python rwkv_checkpoint_state.py --checkpoint ./model.pth --generation 7 --tokenizer rwkv_vocab_v20230424~. Choose a checkpoint that fits available memory.`}</Prose>

<Prose>{tx`The program computes the final scores three ways: one full call, two chunks, and one token at a time after the split. ~None~ starts a fresh state; later calls carry the returned state. It deep-copies the prefix state before branching because the package may update it in place. The interface follows the [official API example](https://github.com/BlinkDL/ChatRWKV/blob/main/API_DEMO.py). It also needs a local checkpoint, so no output is shown.`}</Prose>

<Prose>{tx`**Take control:** run a different split point, then replace the carried state with ~None~ for the second part. **Hint:** chunk boundaries are an execution choice; forgetting the prefix changes available information. **Solution:** the correctly carried scores should agree within the stated tolerance; resetting need not. Reuse a cached state only for the same token prefix, checkpoint, tokenizer and numerical configuration.`}</Prose>

<H2>{"9. Troubleshooting by locating the broken assumption"}</H2>

<Prose>{"Use one diagnostic chain rather than adding numerical patches everywhere:"}</Prose>

<Table caption="Where to look first" headers={[tx`Symptom`, tx`First useful question`, tx`Specific check`]} rows={[[tx`A past output changes after a future edit`, tx`Did a mask, sequence projection or within-chunk summary include future inputs?`, tx`Change one later token and compare all earlier features`], [tx`Splitting the same input changes outputs`, tx`Which state or boundary input was lost?`, tx`Compare all recurrent slots and readout sums and counts at the cut`], [tx`A normalized kernel returns an invalid number`, tx`Is its total query weight positive and finite?`, tx`Inspect feature values and the denominator before changing the operator`], [tx`RWKV-4 changes when one amount is added to every log key`, tx`Were numerator and denominator rescaled together?`, tx`Compare direct log-weight enumeration and the stable update`], [tx`Edits to the current bonus change future stored writes`, tx`Was the bonus incorrectly stored?`, tx`Separate the read and write equations`], [tx`New associations damage older answers`, tx`Are keys correlated, or is forgetting applied too broadly?`, tx`Measure retrieval before and after each write`], [tx`Tiny kernels look slower than dense attention`, tx`What dominates this workload?`, tx`Time projections, Python overhead and kernels separately`], [tx`A long stream runs but fails recall`, tx`Can the needed information be recovered from a bounded state?`, tx`Change the delay and the number of competing associations`]]} />

<Prose>{"A key outside a vocabulary is normally an indexing/tokenization error, not an explanation for every numerical failure. Likewise, a constrained retention factor cannot simply become positive growth because its raw parameter moved: inspect the actual transformed value. Keep the failing example and find its mechanism before silently replacing invalid values or dropping difficult training batches."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice: change the task, not just the numbers on a trace"}</H2>

<Prose>{tx`Try each problem before opening its hint or solution. The early tasks test the core route; later ones use the matrix and systems sections.`}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Build the summary"}</H3>

<Prose>{tx`A store map keeps three key features and writes two numbers for every product: shelf and price. The key $[1,0,2]$ writes $[4,1]$; the key $[0,3,1]$ writes $[-2,5]$. Find $S$, $z$ and the answer to the query $[1,2,0]$.`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`$S$ has three rows and two columns. One denominator serves both numbers of the answer.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`The outer products add to rows $[4,1]$, $[-6,15]$ and $[6,7]$, and $z=[1,3,3]$. The query reads $[4-12,\;1+30]=[-8,31]$ and the total weight $1+6=7$, so the answer is $[-8/7,\,31/7]$, about $[-1.143,4.429]$.`}</Prose>

<Prose>{tx`Check with direct scores: the query scores the keys $1$ and $6$, and $(1\cdot[4,1]+6\cdot[-2,5])/7$ is the same pair.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. One message or two?"}</H3>

<Prose>{tx`Three histories use the normalized summary. History A writes key $[2,3]$ with value $7$. History B writes key $[2,0]$ with value $7$, then key $[0,3]$ with value $7$. History C writes key $[2,0]$ with value $10$, then key $[0,3]$ with value $5$. Which histories can the query $[1,1]$ tell apart? Which can some other query tell apart?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Compute $S$ and $z$ for each history before thinking about any query.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`A and B both leave $S=[14,21]$ and $z=[2,3]$, so no query can ever separate them; even the number of writes is lost. C leaves $S=[20,15]$ and the same $z$.`}</Prose>

<Prose>{tx`The query $[1,1]$ reads $35/5=7$ in all three cases and separates nothing. The query $[1,0]$ reads $14/2=7$ for A and B but $20/2=10$ for C. One agreeing read does not prove that two memories are equal.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Place the current bonus correctly"}</H3>

<Prose>{tx`A one-channel RWKV-4 memory has $\lambda=.25$ and $e^u=3$. The first two writes have key weights $2$ and $3$ and values $4$ and $-2$. Compute both reads and the stored state after the second write.`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Read the second token from the previous state before applying its storage update.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`The first read is $4$, and the memory stores $A=8$, $B=2$. The second read is $(8+9\cdot(-2))/(2+9)=-10/11$, about $-.909$. The stored state becomes $A=.25\cdot 8+3\cdot(-2)=-4$ and $B=.25\cdot 2+3=3.5$. Storing the bonus at both writes would wrongly give $A=-12$ and $B=10.5$.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A sensor goes silent"}</H3>

<Prose>{tx`A one-channel memory holds $A=12$, $B=3$ with $\lambda=.5$. The sensor sends nothing for five steps. The program writes nothing but still multiplies $A$ and $B$ by $\lambda$ at every step. What average does the memory hold afterwards? A new reading of $10$ then arrives with read weight $1$. What is the answer, and what would it have been without the silence?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Compare what happens to $A/B$ with what happens to the size of $B$.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`Both totals shrink by the same factor $1/32$, so the stored average is still $12/3=4$. The evidence behind it is weaker: $A=.375$ and $B=.09375$.`}</Prose>

<Prose>{tx`The new answer is $(.375+10)/(.09375+1)\approx 9.486$. Without the silence it would have been $(12+10)/(3+1)=5.5$. Decay during silence does not change the old average; it changes how easily the next reading overrides it.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Repair one address"}</H3>

<Prose>{tx`A delta memory $M=[3,-6,9]$ has three address coordinates. It is corrected once at the unit address $[2/3,2/3,1/3]$ with target $10$ and $\beta=1/3$. Find the loss, the gradient and the new memory. Does the read at $[1,0,0]$ change?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Read the memory first. The correction points along the address.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`The read is $2-4+3=1$, the error is $9$ and the loss is $40.5$. The gradient is $-9k=[-6,-6,-3]$. One third of the error is written: $M'=[3,-6,9]+[2,2,1]=[5,-4,10]$, which now reads $4$ at the corrected address.`}</Prose>

<Prose>{tx`The read at $[1,0,0]$ moves from $3$ to $5$, because that address overlaps the corrected one.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. An address of the wrong length"}</H3>

<Prose>{tx`A delta memory starts empty and is corrected repeatedly at the address $[3,4]$ with target $10$ and $\beta=.1$. Find the read after the first and the second correction. Keep $\beta=.1$ and the direction of the address: what length makes one correction exact?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Follow the error. The same factor multiplies it at every correction.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`The address has squared length $25$, so each correction multiplies the error by $1-2.5=-1.5$. The error goes $10$, $-15$, $22.5$; the reads are $25$ and then $-12.5$. The memory moves away from the target.`}</Prose>

<Prose>{tx`One correction is exact when $\beta$ times the squared length is $1$, so the length must be $\sqrt{10}\approx 3.162$.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Choose what crosses the cut"}</H3>

<Prose>{tx`A classifier reads a long recording in two parts and carries every block state correctly. Its final readout could use (a) the largest value of each feature over all points, (b) the features of the last point only, or (c) the median of each feature. For each readout, what else must be saved at the cut?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Ask which small record of the first part is enough to finish the calculation exactly.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`(a) The largest value of each feature so far. (b) Nothing more: the last point lies in the second part. (c) In general, every earlier feature value: one new point can move the median to a different old value, so no fixed small record is enough.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Compare storage with the assumptions visible"}</H3>

<Prose>{tx`A matrix-memory core has 7 layers with five $40\times 40$ heads per layer in float32. A cached attention model has 7 layers with three key/value heads of width 40 in float16 and 1,500 cached tokens. Count the bytes of each. From how many cached tokens is the cache the larger one?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Count both keys and values for the cache. A float32 number takes 4 bytes and a float16 number takes 2.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`Matrix core: $7\cdot 5\cdot 40\cdot 40\cdot 4=224{,}000$ bytes, or $218.75$ KiB. Cache: $7\cdot 1500\cdot 2\cdot 3\cdot 40\cdot 2=5{,}040{,}000$ bytes, about $4.81$ MiB.`}</Prose>

<Prose>{tx`One cached token costs $3{,}360$ bytes, and $224{,}000/3{,}360\approx 66.7$, so the cache is larger from 67 tokens on.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Test a claim about the opening minute"}</H3>

<Prose>{tx`A colleague streams ten-minute recordings through a recurrent classifier and gets most labels right. She concludes that the model remembers the first minute. Design a test that could show she is wrong.`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Could the last nine minutes be enough to find the label?`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`Build pairs of recordings that share the last nine minutes exactly but have different first minutes and, because of that, different labels. A model that has forgotten the first minute must give both members of a pair the same answer, so it gets at most half of them right.`}</Prose>

<Prose>{tx`Add two controls. Pairs that differ in the last minute show that the model can use such a cue at all. Pairs that differ in the first minute of a two-minute recording show whether the delay is the problem. If only the ten-minute pairs fail, the claim is refuted.`}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Read two timings"}</H3>

<Prose>{tx`On one phone, a recurrent model needs 2.1 s for a 1,000-token prompt and 4.1 s for 2,000 tokens. An attention model needs 1.1 s and 4.1 s. Estimate both times for 500 and for 10,000 tokens. Which model suits short replies, and which suits long documents? What did you assume?`}</Prose>

<details><summary>Hint</summary>

<Prose>{tx`Fit a fixed cost plus a term proportional to the length for one model, and a fixed cost plus a term proportional to its square for the other.`}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{tx`The recurrent model fits $0.1+0.002n$ seconds and the attention model fits $0.1+10^{-6}n^2$. At 500 tokens they need about 1.1 s and 0.35 s; at 10,000 tokens, about 20.1 s and 100.1 s. On speed alone, attention suits short replies and the recurrent model suits long documents.`}</Prose>

<Prose>{tx`Two points cannot test either formula, and 10,000 tokens lies far outside the measured range. The attention model might also run out of memory first. None of this says which model gives better answers.`}</Prose>

</details></div>

<Prose>{tx`**Ready to move on:** you can trace a weighted read and a stored write separately, derive $S$ and $z$, explain why a different kernel is not exact softmax, and identify which state crosses a chunk boundary. The advanced test is explaining additive versus corrective writes and the assumptions behind a claimed memory or stability advantage.`}</Prose>

<Prose>{"The next lesson is "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention & Multi-Head Attention"}</a>{". It develops the query-based operator and multiple heads systematically. Having seen the alternative memory choices first, you can now ask precisely what keeping individual keys and values buys."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and other ways to learn"}</H2>

<ul><li>{""}<a href={"https://proceedings.mlr.press/v119/katharopoulos20a.html"}>{"Katharopoulos et al., Transformers are RNNs"}</a>{": start with §3 for the feature-map rearrangement, causal state and backward-memory discussion. Match its tensor orientation to the equations here."}</li><li>{""}<a href={"https://aclanthology.org/2023.findings-emnlp.936/"}>{"RWKV-4 paper and supplemental material"}</a>{": §3 and Appendix D explain the block and stable recurrence; the "}<a href={"https://github.com/BlinkDL/RWKV-LM/blob/main/RWKV-v4/cuda/wkv_cuda.cu"}>{"official forward kernel"}</a>{" makes read-versus-write order explicit. Best after section 4."}</li><li>{""}<a href={"https://arxiv.org/abs/2404.05892"}>{"Eagle and Finch"}</a>{": §§3–4 distinguish matrix state, input-dependent retention and token shifting. Useful for seeing why version changes affect more than model size."}</li><li>{""}<a href={"https://arxiv.org/html/2503.14456v2"}>{"RWKV-7 Goose"}</a>{": §§3–4 define the generalized correction; Appendices C–D state the conditions behind stability and expressivity claims. Advanced follow-up rather than a substitute for the worked matrix example."}</li><li>{""}<a href={"https://arxiv.org/abs/2009.14794"}>{"Performer"}</a>{": §§2.3–2.4 explain positive and orthogonal random features. Read alongside the local expectation identity, then continue to the later attention-variants lesson."}</li><li>{""}<a href={"https://arxiv.org/abs/2307.08621"}>{"RetNet"}</a>{" and "}<a href={"https://arxiv.org/abs/2312.06635"}>{"GLA"}</a>{": mechanism papers for fixed decay, dynamic row gating and chunked computation. Their benchmark figures describe particular setups, not universal rankings."}</li><li>{""}<a href={"https://arxiv.org/abs/2006.04768"}>{"Linformer"}</a>{": §4 gives a different form of compression along the sequence axis. Useful for separating several ideas that are sometimes all called “linear attention.”"}</li><li>{""}<a href={"https://wiki.rwkv.com/basic/architecture.html"}>{"RWKV Architecture History"}</a>{": a visual history by the project, version notes and links to inference/training guides. Use it to locate actual implementations; treat experimental features and broad performance language as claims to inspect."}</li><li>{""}<a href={"https://ghost.oxen.ai/how-rwkv-7-goose-works-notes-from-the-author"}>{"Oxen Arxiv Dive: How RWKV-7 Goose Works"}</a>{": an illustrated article with an embedded YouTube discussion involving RWKV contributor Eugene Cheah. The article's memory and correction walkthrough offers another entry point after section 6. Its broad attention-complexity shorthand needs the prefill/decode and storage distinctions in section 7. The accompanying video offers another discussion of memory and correction; use the papers for formal conditions."}</li><li>{""}<a href={"https://github.com/fla-org/flash-linear-attention"}>{"Flash Linear Attention"}</a>{": maintained code, supported model layers and current benchmark/integration examples. Best for moving from the small programs to an actual accelerated implementation; pin the backend and revision."}</li><li>{""}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{": the original task description and data license. The data-provenance.md file beside the programs lists the preparation steps."}</li></ul>

<H3>{"Another mathematical route and current implementation docs"}</H3>
<ul><li><a href="https://proceedings.mlr.press/v139/schlag21a.html">Linear Transformers Are Secretly Fast Weight Programmers</a>: sections 2–4 connect additive summaries with corrective fast memory, normalization choices and interference. Read after the sensor-address example.</li><li><a href="https://github.com/fla-org/flash-linear-attention/blob/main/fla/ops/rwkv7/RWKV7%28Goose%29.md">FLA’s Goose derivation</a>: association-loss derivation and structured forward/backward arithmetic. Match matrix orientation and initial-state assumptions carefully.</li><li><a href="https://huggingface.co/RWKV/RWKV7-G1j-7.2B-20260831/blob/main/README.md">Official Transformers-format Goose guide</a>: matching model/config/tokenizer, backend choices, state and packing contracts. Read the bundled source before running a local snapshot.</li><li><a href="https://www.youtube.com/watch?v=4Bdty7GOrbw">RWKV-7 author discussion</a>: a longer alternative to the illustrated article; use the worked circuits here alongside the discussion, then check formal claims in v2 Appendices C–D.</li></ul>

<Prose>{tx`The [mechanism program](/learn-code/rwkv-linear-attention-models/linear_memory_mechanisms.py), the [training program](/learn-code/rwkv-linear-attention-models/trajectory_memory_models.py), its [results](/learn-code/rwkv-linear-attention-models/trajectory-results.json) and the [cut and edit results](/learn-code/rwkv-linear-attention-models/investigation-checks.json) let you reproduce the examples.`}</Prose></section>
  </RwkvTrajectoryProvider></div>,
};
