import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/TransformerBlockShared.jsx';
import { BlockAnatomyFigure, BlockAxisDrawing, BlockCommunicationFigure, BlockCopyDrawing, BlockDerivativeRoutesDrawing, BlockGradientDirectionsDrawing, BlockMemoryDrawing, BlockMovementArchitectureDrawing, BlockParameterDrawing, BlockStackDrawing, BlockSystemsFigure, BlockTaskFigure, BlockVarianceDrawing, BlockVariantsFigure, BlockWorkspaceDrawing } from '../../components/lesson-labs/TransformerBlockFlowFigures.jsx';
import { BlockActivationLab, BlockAttentionLab, BlockCostsLab, BlockEpsilonLab, BlockFeedforwardLab, BlockGateLab, BlockLocalityLab, BlockNormalizationCases, BlockNormalizationLab, BlockProbeLab, BlockTraceLab, BlockWiringFigure } from '../../components/lesson-labs/TransformerBlockLabs.jsx';
import { BlockEvidenceFigure, BlockMovementLab } from '../../components/lesson-labs/TransformerBlockMovementLabs.jsx';

export default {
  title: 'Transformer Block Architecture',
  readTime: '~85 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neural-lesson neural-lesson-neutral transformer-block-lesson lesson-flow"><LessonIntro prerequisites="Self-attention, residual additions and per-position feature normalization. Their essential operations are refreshed where used." sections={[["1-a-repeated-workspace-for-each-sequence-position","1. A repeated workspace for each sequence position"],["2-read-the-wiring-pre-norm-and-post-norm","2. Read the wiring: pre-norm and post-norm"],["3-what-the-normalizer-actually-normalizes","3. What the normalizer actually normalizes"],["4-the-ffn-detect-a-feature-pattern-and-write-an-update","4. The FFN: detect a feature pattern and write an update"],["5-follow-a-complete-block-and-implement-it","5. Follow a complete block and implement it"],["6-a-complete-model-on-real-ordered-movements","6. A complete model on real ordered movements"],["7-deeper-what-a-gradient-plot-can-and-cannot-establish","7. Deeper: what a gradient plot can and cannot establish"],["8-deeper-assemble-task-models-and-recognize-real-variants","8. Deeper: assemble task models and recognize real variants"],["9-deeper-count-the-work-then-measure-the-implementation","9. Deeper: count the work, then measure the implementation"],["10-practice-change-the-problem-before-checking-the-answer","10. Practice: change the problem before checking the answer"],["where-this-leads-and-another-way-to-learn","Where this leads, and another way to learn"]]}>Follow one representation through communication, feature processing and the saved residual path.</LessonIntro>
<Prose opening="exploration">Each drawing shows its inputs, the numbers in between and the result. The controls under a drawing change it at once.</Prose>

<Prose>{"A hand follows a curved path. To recognize the movement, a model needs more than a list of isolated coordinates: it needs to relate different moments, combine the resulting evidence, and revise its description of the movement. The previous "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"self-attention lesson"}</a>{" explained the communication mechanism. A "}<strong>{"Transformer block"}</strong>{" packages that communication with a small feature-processing network and carefully arranged update paths. Several blocks can then refine the same sequence of representations."}</Prose>

<Prose>{"This lesson follows one question throughout: "}<strong>{"what changes, and what remains available, as information passes through a block?"}</strong>{" Answering it lets you read an architecture diagram, implement the actual computation, diagnose a misleading gradient plot, and understand why two models both called Transformers need not have the same behavior."}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" read §§1–6, try the block and movement investigations, and solve exercises 1, 2 and 4. You should be able to trace the tensor shapes and explain normalization placement before continuing. Sections 7–9 develop gradient geometry, architecture variants and systems costs; they are deeper branches you can return to. The remaining exercises follow those deeper sections. The next topic is positional encoding, not a requirement to master every large-model training method first."}</Prose>

<H2>{"1. A repeated workspace for each sequence position"}</H2>
<Prose>The previous Self-Attention lesson showed how one moment can read other moments. What must surround that communication to make a useful building block? First give every moment a workspace: a row of features that the model can keep and revise.</Prose>
<BlockWorkspaceDrawing />
<Prose>Read the picture as a multiplication. Each cyan point gives two coordinates, and the amber map above turns them into four features. For the first point, feature 1 is .75 × (−.8) + .5 × 3.2 = 1 and feature 2 is .75 × 3.2 + .5 × (−.8) = 2. The other columns give 5 and 8. The second point becomes [3, 0, 2, 1]. A learned map can therefore turn a narrow observation into a wider description. These weights were chosen to make the hand calculation short; the trained model comes later.</Prose>
<Prose>Outlines show what an array is: cyan for inputs, amber for learned parameters, violet for computed values. Inside a cell, a warm fill marks a positive number and a blue fill a negative one.</Prose>
<Prose>Positions run down the resulting table, and features run across it. Call that table <code>X</code>, its number of rows <code>L</code>, and its feature width <code>d</code>. Here L=2 and d=4. A batch containing N sequences has shape <code>(N,L,d)</code>. A feature is one numeric coordinate of the learned description; these four coordinates need not have individually named human meanings.</Prose>
<Prose>How does a block revise this table? Attention lets rows exchange information; a small feed-forward network processes the features within each resulting row. Residual additions keep the previous row and add the proposed updates. Normalization puts the features on a common reference scale. ReLU, the first activation we will use, keeps a positive response and sets a negative one to zero.</Prose>
<Prose>Here are both positions at once, from top to bottom. Normalization is left out until the next section. Look for the one place where lines cross between the columns.</Prose>
<BlockCommunicationFigure />
<Prose>The crossed lines are communication between positions: a receiving row forms a weighted mixture of projected values, as in <a href="/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals">Self-Attention</a>. At the first ⊕, each position adds that update to its own saved row; the result is the context table Z. Below Z nothing crosses. One feed-forward network, abbreviated FFN, reads each row separately, and its update is added to the saved row of Z to give Y. Section 4 opens the FFN and calculates every entry. Both additions keep the table’s outer shape.</Prose>
<Table caption="Different jobs in one block" headers={['Operation','What it reads to update one position','What it does']} rows={[
 ['Self-attention','All permitted positions','Mixes projected values with input-dependent weights'],
 ['Positionwise FFN','This position’s current row','Detects feature patterns and writes an update'],
 ['Residual addition','Saved row and matching update','Adds corresponding feature coordinates'],
 ['Feature normalization','Features of this one position','Centers/rescales, or rescales, using a specified rule']]} />
<Prose>“Positionwise” means that the <strong>same FFN parameters</strong> act on every row independently. It does not mean a different network is learned for every position. Its input can already contain distant information because attention ran first: local feature processing can respond to a global pattern represented in its own row.</Prose>
<H3>{"Refresh the attention part"}</H3>
<Prose>The earlier lesson named the receiving questions queries Q, the compared descriptions keys K, and the transmitted contents values V. Dot products measure each permitted match. Dividing by <InlineMath>{"\\sqrt{d_h}"}</InlineMath> scales a head whose queries and keys have <InlineMath>{"d_h"}</InlineMath> coordinates, and a row-wise softmax turns the scores into nonnegative weights that sum to one. A mask M contributes zero to a legal pair and negative infinity to a forbidden pair in the mathematical expression.</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{gathered}A=\\operatorname{softmax}_{\\text{keys}}\\left(\\frac{QK^\\top}{\\sqrt{d_h}}+M\\right),\\\\[6pt]Y=AV.\\end{gathered}"}</MathBlock></div>
<Prose>Several heads form separate mixtures; concatenating their results and applying an output projection returns width d. Write this entire same-shape computation as <code>Attn(X)</code> here. Head count is <code>H</code>. The table that attention actually reads is called <InlineMath>{"H_{\\text{attn}}"}</InlineMath>, so the two stay distinct.</Prose>
<H3>{"A block, a stack and a task model are different things"}</H3>
<Prose>Because the output again has L rows and d features, another block can continue revising it.</Prose>
<BlockStackDrawing />
<Prose>Every table in the stack has the same L × d shape, so the next block can read it. A <strong>stack</strong> applies several blocks, usually with independently learned parameters. A <strong>task model</strong> also defines the input representation and the output rule: a movement classifier averages appropriate final rows and predicts a movement class; a language model converts each row to vocabulary scores; an image model first constructs patch representations.</Prose>
<Prose>The original 2017 Transformer assembled encoder and decoder stacks. Its encoder used self-attention then an FFN; its decoder inserted cross-attention, which reads encoder representations using decoder queries. The original FFN used ReLU, and normalization followed each residual addition. Section 8 will draw those task boundaries. These are historical design choices, not requirements that define every Transformer. <a href="https://arxiv.org/html/1706.03762v7">Vaswani et al., §3</a>.</Prose>

<H2>{"2. Read the wiring: pre-norm and post-norm"}</H2>
<Prose>The block keeps old features while proposing updates. Where should normalization sit relative to that saved route? It can normalize what a branch reads, or normalize the whole state after the branch has been added. Here are the two blocks, from top to bottom. The line at the side carries a saved row past a branch to the ⊕ where the update is added.</Prose>
<BlockAnatomyFigure />
<Prose>Follow the first block, <strong>pre-norm</strong>. It saves X and gives attention a normalized view of X. The attention update is added back to the raw X, and the sum is Z. The FFN gets a normalized view of <em>Z</em>, not of the old X, and its update is added back to Z. Neither saved line passes through a normalizer.</Prose>
<Prose>Follow the second block, <strong>post-norm</strong>. Attention reads raw X. Its update is added to X, and the entire sum is normalized to become Z. The FFN reads Z directly, and a second normalizer acts on the entire second sum. Even the saved row passes through normalization on its way to the output. “Pre” and “post” describe this placement; they do not mean preprocessing the data or postprocessing the output.</Prose>
<Prose>Recall from <a href="/learn/path/full-curriculum/residual-connections-skip-connections?module=deep-learning-fundamentals">Residual Connections</a> that an update U is added to its saved input X coordinate by coordinate, <code>X + U</code>. This is addition, not concatenation.</Prose>
<Prose>Now put numbers on the same two blocks. For this small comparison, attention uses one head with Q = K = <InlineMath>{"H_{\\text{attn}}"}</InlineMath>, values <InlineMath>{"H_{\\text{attn}}"}</InlineMath>/4 and an identity output map. The FFN uses ReLU and two small fixed maps that §4 draws, with no biases and no dropout. Both blocks use the same maps, normalization gains of one, zero offsets and epsilon 10⁻⁵, a small positive number that keeps the normalization denominator usable. Section 5 works every step by hand.</Prose>
<Prose>What does each block return when its learned updates shrink? The slider λ multiplies both updates and never a saved row. The cells show position 2.</Prose>
<BlockWiringFigure />
<Prose>At λ = 1 the two outputs already differ, although every map is the same. The stages can now be named.</Prose>

<Prose>With λ = 1 and dropout omitted, the pre-norm route computes:</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{aligned}H_{\\rm attn}&=\\operatorname{Norm}_1(X),\\\\U&=\\operatorname{Attn}(H_{\\rm attn}),\\\\Z&=X+U,\\\\G&=\\operatorname{Norm}_2(Z),\\\\V&=\\operatorname{FFN}(G),\\\\Y&=Z+V.\\end{aligned}"}</MathBlock></div>
<Prose>The post-norm route uses the same component names in a different order:</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{aligned}U&=\\operatorname{Attn}(X),\\\\Z&=\\operatorname{Norm}_1(X+U),\\\\V&=\\operatorname{FFN}(Z),\\\\Y&=\\operatorname{Norm}_2(Z+V).\\end{aligned}"}</MathBlock></div>
<H3>{"The zero-update test"}</H3>
<Prose>At λ = 0 the learned updates are zero arrays. Pre-norm returns X unchanged. Post-norm still normalizes X twice and returns approximately <code>[1.341634, −1.341634, .447211, −.447211]</code>. Its output is useful, but its function is not the identity. This difference does not establish a universal training winner; optimization also depends on initialization, depth, task and loss. Next we need to understand what those normalizations actually calculate.</Prose>

<H2>{"3. What the normalizer actually normalizes"}</H2>
<Prose>What counts as a large feature? LayerNorm measures a feature's distance from its row's mean; RMSNorm measures its distance from zero. They use the same feature group but different reference points.</Prose>
<Prose>In the next drawing each bar runs from the dashed reference line to one feature. Below it, each column follows that feature through the calculation, from input to output. The sliders change the first feature, then multiply all four features, then add the same amount to all four. Epsilon stays at 10⁻⁵, the gains are one and the LayerNorm offsets are zero. The two numbers at the left are the ends of the vertical scale, which widens for large features.</Prose>
<BlockNormalizationLab />
<Prose>Start from [1, 2, 5, 8]. Its mean is 4. Subtracting that reference gives [−3, −2, 1, 4]; squaring gives [9, 4, 1, 16], whose average is 7.5. Divide each centered feature by √(7.5 + 10⁻⁵) to get approximately [−1.095444, −.730296, .365148, 1.460593]. RMSNorm instead squares the raw values, [1, 4, 25, 64], averages them to 23.5, and divides by √(23.5 + 10⁻⁵), giving [.206284, .412568, 1.031421, 1.650274]. It keeps the positive mean.</Prose>
<Prose>Now name those steps. For a row x of width d, μ is its feature mean, v its mean squared deviation, γ its learned per-feature gain, and β its learned per-feature offset. Epsilon ε is a small positive number that keeps the denominator usable near a constant row.</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\mu=\\frac1d\\sum_i x_i,\\\\[6pt]v=\\frac1d\\sum_i(x_i-\\mu)^2,\\\\[6pt]\\operatorname{LN}(x)_i=\\gamma_i\\frac{x_i-\\mu}{\\sqrt{v+\\epsilon}}+\\beta_i.\\end{gathered}"}</MathBlock></div>
<Prose>The variance uses divisor d, not the sample-estimation divisor d−1. The displayed RMSNorm uses a learned gain but no additive offset:</Prose>
<div className="neural-equation"><MathBlock>{"\\operatorname{RMSNorm}(x)_i=\\gamma_i\\frac{x_i}{\\sqrt{\\frac1d\\sum_jx_j^2+\\epsilon}}."}</MathBlock></div>
<Prose>These are different functions and invariances, not interchangeable names. <a href="https://arxiv.org/pdf/1607.06450">Layer Normalization, §3</a> and <a href="https://arxiv.org/pdf/1910.07467">RMSNorm, §4</a> derive the two mechanisms.</Prose>
<H3>{"An offset and a scale are different interventions"}</H3>
<Prose>Add five to every feature with the last slider. Centering removes that shift, so LayerNorm remains unchanged. RMSNorm now normalizes [6, 7, 10, 13] and changes to approximately [.637793, .744092, 1.062988, 1.381884]. Multiplying by a positive constant preserves either normalized direction exactly when ε = 0 and the denominator is nonzero; positive epsilon makes that invariance approximate. A negative multiplier reverses the direction before any affine offset. A multiplier of zero erases all original spread rather than preserving a direction.</Prose>
<Prose>What happens at the boundary cases? A zero-mean row makes the two reference frames coincide. A constant nonzero row has no centered spread, although it remains far from zero.</Prose>
<BlockNormalizationCases />
<Prose>For [−1, −1, 1, 1], the mean is zero and both squared averages are one: matching gains, zero LayerNorm offsets and matching epsilon give exactly the same result. For [2, 2, 2, 2], LayerNorm’s centered output is zero while RMSNorm’s four outputs are approximately one. For [0, 0, 0, 0], both outputs are zero; epsilon prevents a zero denominator. Learned gains and offsets can then change these values.</Prose>
<Prose>The rescaled centered vector has RMS almost one but Euclidean length almost two because √d=2. Its variance is v/(v+ε), slightly below one. Unequal learned gains or offsets can change its mean, variance and length again; normalization does not guarantee unit variance after the affine step.</Prose>
<H3>{"Why keep epsilon when a row is nearly constant?"}</H3>
<Prose>Shrink the spread s around the constant value 2, then change ε. The curve shows how large the output is (its RMS) for every spread, and the ring marks the current row.</Prose>
<BlockEpsilonLab />
<Prose>At zero spread the centered output is exactly zero. With a very small nonzero spread, epsilon limits how strongly dividing by a small denominator magnifies the deviations. Changing epsilon changes the function; matching it matters when comparing library and scratch implementations.</Prose>
<H3>{"The reference set is one row, not the whole sequence"}</H3>
<Prose>Where do those statistics come from in a batch? Each position uses its own features, independently of other positions and other examples.</Prose>
<BlockAxisDrawing />
<Prose>Each arrow takes one row of features to that row’s own mean; the spread is computed the same way. <code>LayerNorm(d)</code> on (N, L, d) has no running averages and no reduction over time. A joint reduction over (L, d) can let future inputs change an earlier normalized row despite a correct causal attention mask. Pooling across positions is a different operation and must exclude padding. The reduction axis is part of the model’s information boundary.</Prose>

<H2>{"4. The FFN: detect a feature pattern and write an update"}</H2>
<Prose>Normalization gives the branch a reference scale, but how can it propose a useful feature update? An FFN first detects patterns in the row, transforms those responses, and writes a weighted combination of learned directions.</Prose>
<Prose>Temporarily switch from [1, 2, 5, 8] to the signed row x = [1, 2, −1, −2]: its positive detector responses make all three writes visible. There are no biases. In each amber cell of the drawing, the upper number is a learned weight. The violet number under it is that weight times the value at the left of its row. What happens to the update when you change one input, one detector weight or one write weight?</Prose>
<BlockFeedforwardLab />
<Prose>Read each up-map column as one question. Column 1 computes x₁−x₃: its coordinate products are [1, 0, 1, 0], summing to 2. Column 2 computes x₂−x₄=4; column 3 computes x₁+x₂=3. ReLU keeps all three positive responses. The down-map rows are write directions. Response 2 writes [2, 0, 0, 0]; response 4 writes [0, 4, 0, 0]; response 3 multiplies [0, 0, .5, −.5] to write [0, 0, 1.5, −1.5]. Adding those rows gives [2, 4, 1.5, −1.5]. The third hidden scalar is not the final update: it controls a whole direction.</Prose>
<Prose>The intermediate response count is the hidden width f, here 3. Expansion beyond d is common but not required. In row-vector notation, the drawn maps have dimensions d×f and f×d; an activation φ transforms each intermediate response. Bias vectors add learned offsets at the two maps:</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{gathered}h=\\phi(xW_{\\rm up}+b_{\\rm up}),\\\\[4pt]\\operatorname{FFN}(x)=hW_{\\rm down}+b_{\\rm down}.\\end{gathered}"}</MathBlock></div>
<Prose>Without the activation, expansion and compression collapse to one affine map: <InlineMath>{"x(W_{\\rm up}W_{\\rm down})+(b_{\\rm up}W_{\\rm down}+b_{\\rm down})"}</InlineMath>. The nonlinearity in between gives this FFN more expressive power than that single affine transformation. Attention itself is also nonlinear through its input-dependent softmax, and normalization is nonlinear; the FFN is not a Transformer’s only nonlinearity.</Prose>
<H3>{"Shared parameters, separate direct inputs"}</H3>
<Prose>Do the same maps require different positions to give the same response? No. Apply them to a second row [−1, 0, 1, 0]: its responses are [−2, 0, −1], and ReLU turns all three into zero. Change only this second row and watch both updates.</Prose>
<BlockLocalityLab />
<Prose>Whatever row 2 writes, row 1 keeps writing [2, 4, 1.5, −1.5]. The parameters are shared, but direct FFN rows do not communicate. Editing an earlier input before attention is a different intervention: communication can first change both FFN inputs. This local shared transformation also resembles a <code>1×1</code> convolution over channels, which changes each position's features without mixing neighboring positions at that step. Combining local feature transforms with communication produces a different system from either operation alone.</Prose>

<H3>{"ReLU, GELU and a multiplicative gate"}</H3>

<Prose>{"ReLU is "}<code>{"max(0,z)"}</code>{": it sets negative responses to zero. GELU is "}<code>{"z Φ(z)"}</code>{", where "}<code>{"Φ"}</code>{" is the standard normal cumulative distribution function. SiLU, also called Swish with parameter one, is "}<code>{"z σ(z)"}</code>{", where "}<code>{"σ(z)=1/(1+e⁻ᶻ)"}</code>{". GELU and SiLU smoothly attenuate negative values; they do not generally turn half of a layer into exact zeros. Their standard scalar forms have no learned parameters. A library may use an approximation to GELU, so specify it when exact comparisons matter."}</Prose>

<Prose>What happens to one response under these three rules? Move it through zero and compare the three marked outputs.</Prose>
<BlockActivationLab />
<Prose>{"A "}<strong>{"SwiGLU FFN"}</strong>{" uses two up projections and an elementwise product:"}</Prose>

<Prose>The same row now feeds two maps. Each gate response passes through SiLU and multiplies its matching up response at ⊗. The product, not the response alone, scales a write direction. Change the first input feature, the first gate’s weight on it, and the third write’s weight on output 3.</Prose>
<BlockGateLab />
<Prose>Both amber maps read exactly the same input, the cyan column beside each. Their results meet only in the coordinatewise product, drawn as ⊗ and written ⊙ in the equation. The down-map rows then turn those three products into four written features. Unlike attention weights, these multipliers need not sum to one.</Prose>
<div className="neural-equation"><MathBlock>{"\\begin{gathered}u=xW_{\\rm up},\\\\[6pt]g=\\operatorname{SiLU}(xW_{\\rm gate}),\\\\[6pt]\\operatorname{FFN}_{\\rm SwiGLU}(x)=(u\\odot g)W_{\\rm down}.\\end{gathered}"}</MathBlock></div>

<Prose>{"The representation creates both the value-like response and the multiplier. If a hidden coordinate has "}<code>{"u=2"}</code>{" and gate preactivation "}<code>{"1"}</code>{", its product is "}<code>{"2×.731059≈1.462117"}</code>{". If the gate preactivation becomes "}<code>{"−1"}</code>{", the multiplier is "}<code>{"−.268941"}</code>{" and the product is "}<code>{"−.537883"}</code>{". Unlike a sigmoid gate, the SiLU multiplier is neither restricted to "}<code>{"[0, 1]"}</code>{" nor always nonnegative. Calling it a gate is a description of multiplicative control, not a probability interpretation."}</Prose>

<Prose>{"The bias-free two-map FFN has "}<code>{"2df"}</code>{" weights. The bias-free SwiGLU FFN has "}<code>{"3df"}</code>{" because it adds an independent up projection. To match the dominant weight count of a conventional FFN with "}<code>{"f=4d"}</code>{", choose a gated width near "}<code>{"8d/3"}</code>{": "}<code>{"3d(8d/3)=8d²"}</code>{". Rounding widths for implementation changes the exact count. For "}<code>{"d=512"}</code>{", a biased GELU FFN with "}<code>{"f=2048"}</code>{" has 2,099,712 parameters; a bias-free SwiGLU FFN rounded to "}<code>{"f=1408"}</code>{" has 2,162,688. They are close, not identical."}</Prose>

<Prose>{"Shazeer's GLU-variant study compared these mechanisms under one T5 training setup with reduced gated widths. It is evidence for a useful option, not proof that a ratio or activation is optimal for every task. "}<a href={"https://arxiv.org/html/2002.05202v1"}>{"GLU Variants Improve Transformer, §§1–3"}</a>{""}</Prose>

<H3>{"A useful memory interpretation, with the algebra visible"}</H3>

<Prose>{"The sum "}<code>{"Σᵣ φ(x·wᵣ+bᵣ)vᵣ"}</code>{" resembles reading from learned keys and writing their associated values. Here "}<code>{"wᵣ"}</code>{" is a column of the up matrix, and "}<code>{"vᵣ"}</code>{" is a row of the down matrix. These “keys” and “values” are persistent parameters, rather than representations generated from the current neighboring tokens. The coefficients need not add to one; with GELU they can be negative. This is different from the probability-normalized attention mixture."}</Prose>

<Prose>{"Researchers have investigated such pattern-reading behavior in trained language-model FFNs. It offers a way to ask which inputs activate a direction and what that direction contributes. It does not require every neuron to mean one clean human concept, or imply that all factual knowledge resides only in FFNs. An interpretable hand-built circuit explains the operation; discovering a trained model's features requires evidence. "}<a href={"https://aclanthology.org/2021.emnlp-main.446.pdf"}>{"Geva et al., §§2–3"}</a>{""}</Prose>

<H2>{"5. Follow a complete block and implement it"}</H2>

<Prose>We will first use an example small enough to check every stage. There are two positions, four features, one attention head, no biases and no dropout. As in §2, <InlineMath>{"H_{\\text{attn}}"}</InlineMath> is whatever table the wiring lets attention read; Q = K = <InlineMath>{"H_{\\text{attn}}"}</InlineMath>, V = <InlineMath>{"H_{\\text{attn}}"}</InlineMath>/4, and the attention output projection is the identity. Dividing the values by four keeps the update easy to compare with the saved row. The FFN uses the two maps from §4 and ReLU.</Prose>

<Prose>The two positions start as</Prose>

<div className="neural-equation"><MathBlock>{"X=\\begin{bmatrix}1&2&5&8\\\\3&0&2&1\\end{bmatrix}."}</MathBlock></div>

<Prose>For pre-norm, the first row entering attention is approximately <code>[−1.095444, −.730296, .365148, 1.460593]</code>. The second row is approximately <code>[1.341635, −1.341635, .447212, −.447212]</code>. How does one position use them to build its attention update? Multiply the reading row with each row it reads, feature by feature. Add the products and divide by √4 = 2 to get a score, and let softmax turn the two scores into weights. Each “from” row is a row of <InlineMath>{"H_{\\text{attn}}"}</InlineMath>/4 times its weight.</Prose>

<BlockAttentionLab />

<Prose>Position 2 gives positions 1 and 2 the weights <code>[.076571, .923429]</code>. The update is added to the <strong>original</strong> X. Then normalize that new state for the FFN, compute the hidden responses, and add the FFN update. What does one position’s row look like at every stage? The drawing is the block from §2 with every intermediate row filled in; switch the wiring to compare.</Prose>
<BlockTraceLab />

<Prose>Here is position 2 through the pre-norm block, to six decimals.</Prose>

<Table caption={"Position 2 through the pre-norm block"} headers={[<>{"Stage"}</>,<>{"Vector, approximately"}</>]} rows={[[<>{"Input X"}</>,<>{""}<code>{"[3, 0, 2, 1]"}</code>{""}</>],[<>{"Attention update"}</>,<>{""}<code>{"[.288757, −.323706, .110232, −.075282]"}</code>{""}</>],[<>{"First addition, "}<code>{"Z"}</code>{""}</>,<>{""}<code>{"[3.288757, −.323706, 2.110232, .924718]"}</code>{""}</>],[<>{"Normalized FFN input"}</>,<>{""}<code>{"[1.330590, −1.356588, .453929, −.427931]"}</code>{""}</>],[<>{"Three ReLU responses"}</>,<>{""}<code>{"[.876661, 0, 0]"}</code>{""}</>],[<>{"FFN update"}</>,<>{""}<code>{"[.876661, 0, 0, 0]"}</code>{""}</>],[<>{"Final output"}</>,<>{""}<code>{"[4.165418, −.323706, 2.110232, .924718]"}</code>{""}</>]]} />

<Prose>{"The first hidden response is positive because "}<code>{"1.330590−.453929≈.876661"}</code>{"; its write direction adds only to feature 1. At the first position all three FFN responses happen to be zero, so its final output equals its contextual state. Repeating the computation with the same parameters under post-norm gives second-position output approximately "}<code>{"[.695474, −1.720968, .632590, .392905]"}</code>{". The changed result comes from the wiring, including which vectors determine attention scores, not from learning new parameters between the two calculations."}</Prose>


<Prose>Keep three objects apart: what a branch reads after normalization, the update it learns to write, and the state that is carried past it. When someone reports an RMS or a length, ask which of the three it measures and over which axis.</Prose>

<H3>{"A complete PyTorch block"}</H3>
<Prose>The drawn FFN uses row-vector maps: a four-feature row multiplies a 4×3 up matrix. PyTorch <code>nn.Linear(4,3)</code> stores the transpose as a 3×4 weight array and evaluates <code>x @ weight.T + bias</code>. Keep that storage difference explicit when copying weights; it does not change the detector-and-write operation.</Prose>

<Prose>{"The following program uses standard multi-head attention from the previous lesson and implements both wirings directly. Install PyTorch in your own Python environment if needed with "}<code>{"python -m pip install torch"}</code>{". Save the program as "}<code>{"transformer_block.py"}</code>{" and run "}<code>{"python transformer_block.py"}</code>{". It uses CPU float64 for a small comparison. All dropout probabilities are zero so that randomness does not obscure the wiring."}</Prose>

<CodeBlock language={"python"} filename="transformer_block.py">{"import torch\nfrom torch import nn\n\ntorch.set_num_threads(1)\n\nclass TransformerBlock(nn.Module):\n    def __init__(self, width, heads, hidden, pre_norm=True):\n        super().__init__()\n        self.pre_norm = pre_norm\n        self.attention = nn.MultiheadAttention(\n            width, heads, dropout=0, batch_first=True)\n        self.norm_attention = nn.LayerNorm(width)\n        self.norm_feedforward = nn.LayerNorm(width)\n        self.feedforward = nn.Sequential(\n            nn.Linear(width, hidden), nn.GELU(), nn.Linear(hidden, width))\n\n    def forward(self, inputs, blocked=None):\n        h = self.norm_attention(inputs) if self.pre_norm else inputs\n        update, _ = self.attention(\n            h, h, h, attn_mask=blocked, need_weights=False)\n        context = inputs + update\n        if not self.pre_norm:\n            context = self.norm_attention(context)\n        g = self.norm_feedforward(context) if self.pre_norm else context\n        output = context + self.feedforward(g)\n        return output if self.pre_norm else self.norm_feedforward(output)\n\ntorch.manual_seed(31)\nblock = TransformerBlock(8, 2, 16).double()\ninputs = torch.randn(2, 4, 8, dtype=torch.float64)\nblocked = torch.ones(4, 4, dtype=torch.bool).triu(1)\n\nfor pre_norm in (True, False):\n    block.pre_norm = pre_norm\n    reference = nn.TransformerEncoderLayer(\n        8, 2, dim_feedforward=16, dropout=0, activation=\"gelu\",\n        batch_first=True, norm_first=pre_norm).double()\n    reference.self_attn.load_state_dict(block.attention.state_dict())\n    reference.norm1.load_state_dict(block.norm_attention.state_dict())\n    reference.norm2.load_state_dict(block.norm_feedforward.state_dict())\n    reference.linear1.load_state_dict(block.feedforward[0].state_dict())\n    reference.linear2.load_state_dict(block.feedforward[2].state_dict())\n    actual = block(inputs, blocked)\n    expected = reference(inputs, src_mask=blocked)\n    print(pre_norm, tuple(actual.shape),\n          torch.allclose(actual, expected, atol=1e-12, rtol=1e-12))\n    block.zero_grad(set_to_none=True)\n    reference.zero_grad(set_to_none=True)\n    left = inputs.clone().requires_grad_()\n    right = inputs.clone().requires_grad_()\n    probe = torch.linspace(-.9, 1.1, inputs.numel(), dtype=inputs.dtype).reshape_as(inputs)\n    (block(left, blocked)*probe).sum().backward()\n    (reference(right, src_mask=blocked)*probe).sum().backward()\n    torch.testing.assert_close(left.grad, right.grad, atol=1e-10, rtol=1e-10)\n    pairs = [(block.attention, reference.self_attn),\n             (block.norm_attention, reference.norm1),\n             (block.norm_feedforward, reference.norm2),\n             (block.feedforward[0], reference.linear1),\n             (block.feedforward[2], reference.linear2)]\n    with torch.no_grad():\n        for ours, theirs in pairs:\n            for (name, parameter), (other_name, other) in zip(\n                    ours.named_parameters(), theirs.named_parameters(), strict=True):\n                assert name == other_name\n                torch.testing.assert_close(parameter.grad, other.grad, atol=1e-10, rtol=1e-10)\n                parameter.add_(parameter.grad, alpha=-.01)\n                other.add_(other.grad, alpha=-.01)\n    torch.testing.assert_close(block(inputs, blocked), reference(inputs, src_mask=blocked),\n                               atol=1e-10, rtol=1e-10)\n    print({\"pre_norm\": pre_norm, \"gradient_and_update_checks\": \"passed\"})"}</CodeBlock>

<Prose>It prints:</Prose>
<CodeBlock kind="output" filename="transformer_block_output.txt">{"True (2, 4, 8) True\n{'pre_norm': True, 'gradient_and_update_checks': 'passed'}\nFalse (2, 4, 8) True\n{'pre_norm': False, 'gradient_and_update_checks': 'passed'}"}</CodeBlock>

<Prose>This output comes from Python 3.12.8 with PyTorch 2.6.0 on the CPU. Each first line gives the wiring, the output shape and whether our output matches PyTorch’s layer. Each second line appears only if the input gradients, the parameter gradients and the outputs after one equal update also match. Both blocks use the same copied parameters; separately initialized blocks would not agree.</Prose>

<Prose>{"Notice three small decisions. We calculate "}<code>{"Norm(X)"}</code>{" once and reuse it as the input to the three attention projections. The FFN receives the updated contextual state. For this "}<code>{"MultiheadAttention"}</code>{" API, boolean "}<strong>{"True means blocked"}</strong>{"; do not transfer that convention to an API where True means allowed. Padding masks are additionally needed for variable-length batches, and padded query outputs must be excluded from the task's loss or pooling."}</Prose>

<Prose>{"The comparison follows the input derivative and each attention, normalizer and FFN parameter through the same nonuniform output probe, then makes one equal SGD update. It reuses attention from the "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention §5 implementation"}</a>{", and normalizer mechanisms from the "}<a href={"/learn/path/full-curriculum/batch-layer-group-rms-normalization?module=deep-learning-fundamentals"}>{"Normalization lesson"}</a>{". The new operation here is the block's wiring, including the two placements and parameter/state correspondence."}</Prose>

<Prose>{""}<strong>{"Take control:"}</strong>{" change both normalizers' epsilon to .001 in both routes and repeat. "}<strong>{"Hint:"}</strong>{" epsilon is part of the function, even with copied affine parameters. "}<strong>{"Solution:"}</strong>{" a matched change preserves the checks; changing epsilon on only one side generally breaks both output and derivative equality. For nonzero dropout, instead compare under identical masks or study the stochastic distributions; do not demand pointwise agreement from unrelated draws."}</Prose>

<H3>{"Defaults and training behavior are part of the model"}</H3>

<Prose>{"In PyTorch, "}<code>{"TransformerEncoderLayer"}</code>{" defaults to post-norm, ReLU, "}<code>{"dim_feedforward=2048"}</code>{", dropout "}<code>{".1"}</code>{" and sequence-first tensors. The FFN default does "}<strong>{"not"}</strong>{" automatically become four times your chosen model width. The explicit arguments above make the intended architecture reviewable. "}<code>{"TransformerEncoder"}</code>{" constructs separate copies of the layer you give it, initially with equal parameter values; those parameters are not shared storage. If independent initial values are intended, initialize the copies appropriately or construct separate blocks with a "}<code>{"ModuleList"}</code>{". "}<a href={"https://docs.pytorch.org/docs/2.12/generated/torch.nn.TransformerEncoderLayer.html"}>{"PyTorch TransformerEncoderLayer"}</a>{", "}<a href={"https://docs.pytorch.org/docs/2.12/generated/torch.nn.TransformerEncoder.html"}>{"TransformerEncoder"}</a>{""}</Prose>

<Prose>{"When dropout is part of the intended design, specify its locations. Attention-probability dropout, FFN hidden-activation dropout, and dropout on a branch before residual addition are different operations. In a common pre-norm pattern, for example, "}<code>{"Z=X+Drop(Attn(Norm(X)))"}</code>{"; the bypass itself is never dropped. PyTorch’s encoder layer has additional FFN/residual dropout sites beyond the probability dropout inside its attention module. Matching only the attention constructor's probability does not make two training implementations equivalent. "}<code>{"eval()"}</code>{" disables ordinary module dropout; "}<code>{"no_grad()"}</code>{" alone does not switch it off."}</Prose>

<Prose>{"A pre-norm stack commonly applies a final normalizer before the output head because its carried stream can change scale across blocks. That final normalizer is part of the architecture; a custom block does not add it for you. Keeping shapes identical while silently moving a normalizer, replacing an activation or deleting a bias changes the represented function. Loading a pretrained checkpoint requires matching its exact architecture and conventions before considering optimization."}</Prose>

<H2>{"6. A complete model on real ordered movements"}</H2>
<Prose>We can now implement one block. What input and readout turn a stack into a classifier? Switch from the two-row hand calculation to the real 45-point trajectories from Self-Attention, with a learned 24-feature workspace.</Prose>

<Prose>{"Can a stack turn sampled hand positions into useful movement classes? We use the same openly licensed "}<strong>{"Libras Movement"}</strong>{" source introduced in self-attention: 360 recorded trajectories, 45 normalized two-dimensional points each, and 15 movement types. The task is to classify those movement types. These centroid traces are not full signs, body-pose recordings or language translations. "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{""}</Prose>

<Prose>A time tag is an extra feature identifying a point's sampling position. The fixed coordinate transformation first maps x and y to 2x−1 and 2y−1, leaving the time tag unchanged. A learned stem map plus a learned bias turns those three features into 24 learned features; two independently weighted blocks process those rows, a final LayerNorm rescales them, and averaging the valid rows gives a 24-feature summary. A learned output head maps that summary to 15 class scores, called logits. Softmax converts those logits to probabilities. The bars in the next drawing are as wide as their number of features.</Prose>
<BlockMovementArchitectureDrawing />
<Prose>Read it from top to bottom. The fixed scaling, the stem map and its bias turn each record into 24 features; the two blocks keep that shape; the mean leaves one row, and the output map gives 15 logits. Each block has two heads of width 12 and an FFN hidden width of 48. Order enters only through the time tag in each record; the block itself does not know in which row a record is stored.</Prose>
<H3>{"Give the block an explicit time tag"}</H3>

<Prose>{"The previous pooled self-attention model had no way to distinguish permutations of the same point collection. A positionwise FFN and feature normalization do not by themselves remove that symmetry: both apply the same rule at every row. Here each sampled point receives a simple third coordinate,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}s_t=2t/44-1,\\quad t=0,\\ldots,44,\\\\[6pt]h_t=[2x_t-1,\\,2y_t-1,\\,s_t]W_{\\rm stem}+b_{\\rm stem}.\\end{gathered}"}</MathBlock></div>

<Prose>{"The first and last time tags are "}<code>{"−1"}</code>{" and "}<code>{"1"}</code>{". They describe position within the sampled trajectory, not seconds measured by a clock. A linear map sends these three numbers into 24 features. The model can now respond differently to the same location early and late in a movement. This is a deliberately simple position representation; the next lesson explores better choices for different sequence tasks."}</Prose>

<Prose>{"The complete model is:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}&\\text{tagged points}\\\\&\\rightarrow \\text{Linear}(3,24)\\\\&\\rightarrow \\text{Block}_1\\\\&\\rightarrow \\text{Block}_2\\\\&\\rightarrow \\operatorname{LN}(24)\\\\&\\rightarrow \\text{mean over valid positions}\\\\&\\rightarrow \\text{Linear}(24,15).\\end{aligned}"}</MathBlock></div>

<Prose>{"Each block has two heads and a GELU FFN of width 48. The last linear layer returns logits; softmax is used to inspect class probabilities, while the training cross-entropy function accepts logits directly. Attention is bidirectional because the whole recorded movement is available for classification. That would be the wrong information boundary for predicting a future point before observing it."}</Prose>

<H3>{"A comparison planned before its results"}</H3>

<Prose>{"There are 330 unique coordinate sequences: 30 rows repeat other trajectories exactly, with consistent labels. Keep the first occurrence of each unique trajectory, then use the fixed class-stratified seed 73 split of 220 training, 50 validation and 60 test records. All 45 points from one trajectory stay together; every test class has four examples. The exact row IDs and duplicate groups are listed in the "}<a href={"/learn-code/transformer-block-architecture/study-results.json"}>{"results file"}</a>{". The source describes four performers and two collection sessions, but does not attach usable performer/session IDs to each row. This study therefore cannot establish generalization to an unseen signer or collection session."}</Prose>

<Prose>{"Compare pre-norm and post-norm placement with otherwise identical model definitions. To change nothing but the placement, "}<strong>{"both"}</strong>{" models have the final LayerNorm before pooling, including the post-norm model. This keeps their 10,263 parameters and readout convention matched; it is not a reproduction of the original translation architecture. Each seed gives the same initial parameter tensors to the two wirings. Both use no dropout, no weight decay, Adam at "}<code>{".003"}</code>{", and 180 full-training-batch epochs. The three seeds are 101, 102 and 103."}</Prose>

<Prose>{"For each fit, select the checkpoint with highest validation macro F1, then lower validation cross entropy, then the earliest exact tie. Macro F1 calculates a precision/recall balance per class and averages the 15 class scores. Evaluate the 60 test records after selection. Keeping the same data boundary as the previous lesson supports continuity, but the new task model changes several architectural ingredients; comparing its score with the earlier model does not isolate the benefit of any one added component."}</Prose>

<H3>{"What actually happened"}</H3>

<Prose>How did the six training runs go? Choose a fit to see its loss on the training and validation records. The dashed line marks the epoch whose weights were kept under the rule above.</Prose>
<BlockEvidenceFigure />
<Prose>All six fits side by side, from Python 3.12.14 with NumPy 2.3.5, PyTorch 2.14.0 on the CPU and scikit-learn 1.9.1:</Prose>

<Table caption={"Six fits, each scored at its selected epoch"} headers={[<>{"Placement"}</>,<>{"Seed"}</>,<>{"Selected epoch"}</>,<>{"Training correct, of 220"}</>,<>{"Validation correct, of 50"}</>,<>{"Test correct, of 60"}</>,<>{"Test macro F1"}</>]} rows={[[<>{"Pre-norm"}</>,<>{"101"}</>,<>{"83"}</>,<>{"216"}</>,<>{"43"}</>,<>{"49"}</>,<>{".8070"}</>],[<>{"Pre-norm"}</>,<>{"102"}</>,<>{"146"}</>,<>{"219"}</>,<>{"41"}</>,<>{"49"}</>,<>{".8050"}</>],[<>{"Pre-norm"}</>,<>{"103"}</>,<>{"112"}</>,<>{"218"}</>,<>{"43"}</>,<>{"51"}</>,<>{".8435"}</>],[<>{"Post-norm"}</>,<>{"101"}</>,<>{"125"}</>,<>{"218"}</>,<>{"45"}</>,<>{"52"}</>,<>{".8668"}</>],[<>{"Post-norm"}</>,<>{"102"}</>,<>{"170"}</>,<>{"220"}</>,<>{"39"}</>,<>{"51"}</>,<>{".8520"}</>],[<>{"Post-norm"}</>,<>{"103"}</>,<>{"129"}</>,<>{"220"}</>,<>{"42"}</>,<>{"47"}</>,<>{".7814"}</>]]} />
<Prose>Another version can shift a fit slightly. With Python 3.12.8 and PyTorch 2.6.0, the post-norm fit with seed 102 selects epoch 171 and reaches macro F1 .8523. The number of correct test movements is the same for all six fits.</Prose>
<Prose>{"Both placements learn this small task. Post-norm has more test-correct examples for seeds 101 and 102; pre-norm has more for 103. The outcome does not support declaring pre-norm a universal winner or post-norm unable to train. These six fits vary initialization within one fixed small data split; they are not independent samples of all possible datasets or a hardware benchmark. They also show a train-to-test gap despite near-perfect training accuracy."}</Prose>


<H3>{"Inspect a failure before designing a repair"}</H3>

<Prose>{"Choose source row 77, the first test example of class 4, before choosing any favorable prediction. Its source class is "}<strong>{"anticlockwise arc"}</strong>{". Under the seed 101 checkpoints, the pre-norm model predicts class 7 and assigns class 4 probability about "}<code>{".000211"}</code>{"; the post-norm model predicts class 3 and assigns class 4 probability about "}<code>{".200043"}</code>{". Both are wrong. The trace remains useful precisely because we can inspect an actual error instead of showing only impressive predictions. In the drawings, y is measured from the top, as in the video frames."}</Prose>

<BlockMovementLab />

<Prose>{"Three contrasts make the mechanism concrete:"}</Prose>

<ol start={1}><li>{""}<strong>{"Reverse the coordinates while keeping time slots fixed."}</strong>{" The sequence now visits the observed locations in the opposite order. The largest logit change is about 4.885 for pre-norm and 5.746 for post-norm. Both predict class 5, clockwise arc. This is evidence that these models use the relationship between locations and time tags. It is not a new labeled test case proving accuracy on every reversed gesture."}</li><li>{""}<strong>{"Reverse coordinates and their time tags together."}</strong>{" This just permutes the complete tagged records. Each block is permutation-equivariant and the mean is invariant, so the pooled classifier should give the same result. The observed maximum logit changes are below "}<code>{"1.5×10⁻⁶"}</code>{", consistent with floating-point reduction order. Time information lives in the tags; arbitrary storage-row ordering is not an additional secret input."}</li><li>{""}<strong>{"Append five padding records."}</strong>{" Preserve the original 45 tags, assign zero tag to the five pads, block padded keys in "}<strong>{"both"}</strong>{" layers, and exclude padded rows from pooling. The output agrees within "}<code>{"10⁻⁶"}</code>{". If the pads are treated as real observations instead, the largest logit changes are about 1.923 and 2.424. A mask only in the first block would not be enough."}</li></ol>

<Prose>Reflecting only point 23’s x coordinate, <code>x → 1 − x</code>, gives one more contrast. The seed 101 pre-norm prediction becomes class 2 and the post-norm prediction becomes class 11. You can make this edit in the first of the four labs above, which runs the fitted weights on whatever path you give it. The original class belongs to the original record; an edited path has no measured label.</Prose>

<H3>{"Reproduce the study"}</H3>

<Prose>Download <a href="/learn-code/transformer-block-architecture/movement_study.py">the complete program</a>, <a href="/learn-code/transformer-block-architecture/movement_libras.data">the data</a> and <a href="/learn-code/transformer-block-architecture/movement_libras.names">its description</a> into one directory. Install <code>numpy torch scikit-learn</code> in your own environment, then run <code>python movement_study.py</code>. The program contains the block, the time-tagged classifier, the removal of duplicates, the split, the training loop, the checkpoint selection and the edits discussed above. It writes <a href="/learn-code/transformer-block-architecture/study-results.json">all results</a> and <a href="/learn-code/transformer-block-architecture/movement-models.json">the two seed 101 models</a>. The <a href="/learn-code/transformer-block-architecture/data-provenance.md">data notes</a> give the attribution, licence, file hashes and versions. No network or GPU is needed once you have the files.</Prose>

<Prose>{"This gives you a full system to inspect: real inputs, a defined representation, a differentiable model, a loss, a selection rule and a held-out result. It also leaves a useful research question: would a representation designed around movement direction or a different validation protocol help? That question calls for a new experiment with its own plan, not a second reading of this one."}</Prose>

<H2>{"7. Deeper: what a gradient plot can and cannot establish"}</H2>
<Prose>The fitted models showed why an output and an intervention must be named. The same is true of derivatives: which scalar question are we asking the block to change?</Prose>

<Prose>{"A gradient is sensitivity of a "}<strong>{"specified output quantity"}</strong>{" to a specified input or parameter. It is not an intrinsic score attached to a layer. Before plotting gradients, write down the loss, reduction, tensor being differentiated, initialization and measurement norm."}</Prose>

<H3>{"A convincing-looking diagnostic can be identically uninformative"}</H3>

<Prose>A probe is a set of weights you choose for the normalized output features. Multiply matching coordinates and add them to form one scalar. What does the input gradient of that scalar look like? Start with all probe weights at one, then increase the contrast: at one, the scalar is the first output minus the second. The spread slider changes how far the input features lie from their mean, 4; epsilon stays 10⁻⁵.</Prose>
<BlockProbeLab />
<Prose>The orange row says how much the scalar changes per unit change of each input feature. With all weights at one, centering makes the scalar constantly zero. With contrast weights [1, −1, 0, 0], the two features can change in opposite directions, so the gradient can be nonzero.</Prose>
<Prose>{"Take LayerNorm with all gains one and all offsets zero. Its output coordinates sum to zero:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\sum_i\\operatorname{LN}(x)_i\n=\\frac{\\sum_i(x_i-\\mu)}{\\sqrt{v+\\epsilon}}=0."}</MathBlock></div>

<Prose>{"The gradient of this sum with respect to "}<code>{"x"}</code>{" is therefore zero. If you place "}<code>{"loss=output.sum()"}</code>{" after the final default-affine LayerNorm of a post-norm stack, tiny upstream gradients may simply reveal that you asked the network to change a constant. "}<strong>{"One normalizer is already enough."}</strong>{" The learned final gains or offsets can still receive gradients; that does not make the upstream diagnostic informative."}</Prose>

<Prose>Use a nonconstant contrast, such as the first normalized coordinate minus the second, to see the distinction:</Prose>

<CodeBlock language={"python"} filename="layernorm_gradient.py">{"import torch\nfrom torch.nn import functional as F\n\nx = torch.tensor([1., 2., 5., 8.], dtype=torch.float64,\n                 requires_grad=True)\ny = F.layer_norm(x, (4,), eps=1e-5)\nsum_gradient = torch.autograd.grad(y.sum(), x, retain_graph=True)[0]\ncontrast_gradient = torch.autograd.grad(y[0] - y[1], x)[0]\nprint(sum_gradient)\nprint(contrast_gradient)"}</CodeBlock>
<CodeBlock kind="output" filename="layernorm_gradient_output.txt">{"tensor([0., 0., 0., 0.], dtype=torch.float64)\ntensor([ 0.3286, -0.3895,  0.0122,  0.0487], dtype=torch.float64)"}</CodeBlock>

<Prose>{"The first gradient is "}<code>{"[0, 0, 0, 0]"}</code>{". The second is approximately "}<code>{"[.328633, −.389491, .012172, .048686]"}</code>{". The normalizer is differentiable and sensitive to the contrast even though it cannot change the centered sum. If gains are unequal or a nonlinear readout follows the normalizer, the sum need not remain constant; inspect the actual function rather than applying this particular null indiscriminately."}</Prose>

<H3>{"Derive the normalization Jacobian"}</H3>

<Prose>Which directions can the normalizer change? Use the centered input c = [−3, −2, 1, 4] from §3. A common offset moves all features together; a radial change stretches this centered row; a perpendicular contrast has zero sum and zero dot product with c.</Prose>
<BlockGradientDirectionsDrawing />
<Prose>The all-one direction vanishes because subtracting the mean removes it. The radial direction almost vanishes when epsilon is small. The perpendicular example [3, −4, 1, 0] has sum zero and dot product −9 + 8 + 1 = 0 with c, so it is divided by s. Those facts explain the three terms of the derivative matrix below.</Prose>
<Prose>{"This extends the derivative rule in the normalization lesson. Let "}<code>{"c=x−μ1"}</code>{", "}<code>{"s=√(cᵀc/d+ε)"}</code>{", and initially take identity affine parameters. Differentiating the centering and scaling steps gives"}</Prose>

<div className="neural-equation"><MathBlock>{"J_{\\rm LN}(x)\n=\\frac1s\\left(I-\\frac{11^\\top}{d}-\\frac{cc^\\top}{d s^2}\\right)."}</MathBlock></div>

<Prose>{"The first subtraction removes the common-offset direction: "}<code>{"J1=0"}</code>{". For a vector perpendicular to both "}<code>{"1"}</code>{" and "}<code>{"c"}</code>{", the Jacobian multiplies it by "}<code>{"1/s"}</code>{". For the centered radial direction "}<code>{"c"}</code>{", it multiplies by "}<code>{"ε/s³"}</code>{". When epsilon is zero and "}<code>{"c≠0"}</code>{", scaling this vector does not change its normalized direction, so that radial derivative is also zero."}</Prose>

<Prose>{"The crucial point is that "}<code>{"1/s"}</code>{" can be greater than one when the input feature spread is small. A LayerNorm Jacobian is "}<strong>{"not necessarily a contraction"}</strong>{". With learned gains, left-multiply the expression by "}<code>{"diag(γ)"}</code>{", introducing further scale and direction dependence. These equations concern one position's feature vector, not a scalar “gradient retention percentage” shared by every block."}</Prose>

<Prose>Now place that derivative back into one residual step, where F stands for the attention or FFN branch. Trace which derivative each route to the output must pass through.</Prose>
<BlockDerivativeRoutesDrawing />
<Prose>In the pre-norm step, the saved line reaches the output directly and contributes an identity derivative; the branch contributes its own derivative times the normalizer’s. In the post-norm step, both routes pass through the same normalizer after the addition. Use <InlineMath>{"J_F"}</InlineMath> for the branch’s derivative matrix and <InlineMath>{"J_{\\rm Norm}"}</InlineMath> for the normalizer’s.</Prose>
<Prose>{"For a pre-norm residual sublayer "}<code>{"y=x+F(Norm(x))"}</code>{", the local derivative is"}</Prose>

<div className="neural-equation"><MathBlock>{"J_{\\rm pre}=I+J_F(\\operatorname{Norm}(x))J_{\\rm Norm}(x)."}</MathBlock></div>

<Prose>{"For a post-norm sublayer "}<code>{"y=Norm(x+F(x))"}</code>{", it is"}</Prose>

<div className="neural-equation"><MathBlock>{"J_{\\rm post}=J_{\\rm Norm}(x+F(x))(I+J_F(x))."}</MathBlock></div>

<Prose>{"Pre-norm exposes an explicit identity contribution outside normalization. Other terms can reinforce or cancel it. Through a stack, these Jacobians multiply in order. An identity term in every factor is useful architecture, but does not prove that the product's every direction stays well-conditioned at arbitrary depth."}</Prose>

<H3>{"Measuring untrained stacks"}</H3>

<Prose>{"The experiment computes stacks of 1, 4 and 12 blocks at width 8, two heads and FFN width 16. Both placements use the same initial tensors at each depth. A separately seeded random input has shape "}<code>{"(1, 3, 8)"}</code>{". After a shared affine-free final LayerNorm, the output is dotted with a fixed random probe of unit L2 length. Autograd measures the L2 norm of the gradient with respect to each "}<strong>{"carried state"}</strong>{". This is a vector-Jacobian product for that probe, not the full Jacobian's largest singular value and not an average of incompatible parameter tensors."}</Prose>

<Prose>Does either placement lose the gradient on its way back through the stack? Choose a depth. The first plot shows the gradient’s length at each carried state and the second shows that state’s feature RMS.</Prose>
<BlockEvidenceFigure gradients />
<Table caption={"Input gradient and final state at the three depths"} headers={[<>{"Blocks"}</>,<>{"Pre-norm input-gradient L2"}</>,<>{"Post-norm input-gradient L2"}</>,<>{"Pre-norm final carried-state RMS"}</>,<>{"Post-norm final carried-state RMS"}</>]} rows={[[<>{"1"}</>,<>{".868298"}</>,<>{".828193"}</>,<>{"1.023500"}</>,<>{".999995"}</>],[<>{"4"}</>,<>{".980193"}</>,<>{".851472"}</>,<>{"1.100291"}</>,<>{".999996"}</>],[<>{"12"}</>,<>{".927944"}</>,<>{".893780"}</>,<>{"1.653763"}</>,<>{".999995"}</>]]} />

<Prose>{"Neither placement loses this probe's sensitivity in the measured depths. Replacing the probe with an all-ones output sum makes both input gradients effectively zero after their shared final normalizer. That contrast explains why specifying the output quantity is essential."}</Prose>


<Prose>{"Xiong et al. analyze initialization with a simplified mean-field setting, including single-head attention, zero-initialized query/key matrices giving uniform weights, Gaussian input assumptions, and a loss on a prediction readout. Their analysis and experiments explain why normalization placement can affect initial gradient scale and the usefulness of learning-rate warmup. In particular, the post-norm concern includes large gradients near the output, not just a slogan about vanishing lower-layer gradients. Their result does not make every pre-norm training setup safe without warmup. "}<a href={"https://proceedings.mlr.press/v119/xiong20b/xiong20b.pdf"}>{"Xiong et al., §§3–4"}</a>{""}</Prose>

<H3>{"The residual stream's magnitude needs its own explanation"}</H3>

<Prose>Does normalizing each branch keep the accumulated state small? Compare additions across a population of examples: independent signs spread like separate sources of noise, while repeatedly adding the same sign reinforces it.</Prose>
<BlockVarianceDrawing />
<Prose>The first chart adds one random sign eight times, so the total is always −8 or 8 and its variance is 64. The second adds eight independent signs. Their totals cluster around zero, and the variance is 8. These are variances across examples, not the feature RMS of one row.</Prose>
<Prose>{"Across a population of examples, for one coordinate of a carried state "}<code>{"x"}</code>{" and update "}<code>{"u"}</code>{","}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\\operatorname{Var}(x+u)={}&\\operatorname{Var}(x)+\\operatorname{Var}(u)\\\\&+2\\operatorname{Cov}(x,u).\\end{aligned}"}</MathBlock></div>

<Prose>{"If independent zero-mean updates of fixed variance accumulate, variance grows linearly with the number of updates. If every update equals the same random vector "}<code>{"z"}</code>{", then after "}<code>{"k"}</code>{" additions the contribution is "}<code>{"kz"}</code>{", whose variance is "}<code>{"k² Var(z)"}</code>{". If an update cancels the state, its variance can shrink instead. Normalizing branch inputs does not erase these correlations or fix the carried stream's variance by itself."}</Prose>

<Prose>{"A final norm, scaled residual branches, depth-aware initialization and alternative norm placement are different tools for controlling a model. Their effects should be measured with a real objective and the intended training recipe. Do not confuse RMS across feature coordinates in one activation with variance across a population; the labels in the table above deliberately use the former."}</Prose>

<H2>{"8. Deeper: assemble task models and recognize real variants"}</H2>
<Prose>The movement readout and gradient probes were explicit choices. What changes when the task is translating or generating tokens? Start by specifying which input rows may reach each prediction.</Prose>

<H3>{"Three familiar attention layouts"}</H3>

<Prose>The encoder reads a complete observation; a decoder predicts an unseen next token using only present and past inputs. Cross-attention lets a decoder query encoder rows, using those encoder rows as keys and values.</Prose>
<BlockTaskFigure />
<Prose>Each small grid is a mask: a row is the position that reads, a column is the position being read, and a crossed cell is forbidden. The encoder may read every source token except the padding. The decoder’s diagonal is legal because the input [BOS, a, b] predicts the shifted targets [a, b, c], not the same token. Cross-attention takes its queries from the decoder and its keys and values from the encoder rows, and it excludes the source padding too.</Prose>
<Table caption={"Three familiar attention layouts"} headers={[<>{"Task layout"}</>,<>{"Self-attention boundary"}</>,<>{"Extra block component"}</>,<>{"Typical output rule"}</>]} rows={[[<>{"Encoder for a complete observation"}</>,<>{"All valid input positions"}</>,<>{"None required"}</>,<>{"Per-position output or pooling/classification"}</>],[<>{"Autoregressive decoder-only model"}</>,<>{"Present and past positions"}</>,<>{"None required"}</>,<>{"Next-token logits for each position"}</>],[<>{"Encoder–decoder model"}</>,<>{"Encoder sees valid source; decoder self-attention is causal"}</>,<>{"Cross-attention from decoder to encoder"}</>,<>{"Target-token logits conditioned on source"}</>]]} />

<Prose>{"For next-token training, a causal mask is only half the specification. Shift inputs and targets. With sequence "}<code>{"[BOS, a, b, c]"}</code>{", input positions "}<code>{"[BOS, a, b]"}</code>{" predict targets "}<code>{"[a, b, c]"}</code>{". The diagonal of causal attention is legal because the current "}<strong>{"input"}</strong>{" token is not the next target. If the current input already contains the answer being scored, masking future tokens does not repair the leakage."}</Prose>

<Prose>{"At generation time, produce a distribution, choose a next token, append it and repeat. A cache can keep each layer's keys and values from earlier steps; cached values must correspond to the same block inputs, positional convention and causal computation as a full-prefix run. Previous outputs stay valid because their legal information did not include the newly appended future token. Cache arithmetic and sharing get their own lessons after positional encoding."}</Prose>


<H3>{"A copy task teaches why the loss denominator matters"}</H3>

<Prose>Return to the copying example from Self-Attention: eight fresh symbols from ten choices, then a separator, then those same eight symbols again. The letters a to h below stand for one sampled source, not for an alphabet of eight symbols. Each input token is drawn above the token it must predict.</Prose>
<BlockCopyDrawing />
<Prose>The full sequence has 19 tokens, and every token after BOS is a target, so there are 18 targets. The first eight ask for fresh randomness. The eight copies can be read from the part already seen, and the two delimiters follow from the format.</Prose>
<Prose>{"Suppose an autoregressive exercise uses"}</Prose>

<Prose>{""}<code>{"[BOS, a₁,…,a₈, SEP, a₁,…,a₈, EOS]"}</code>{","}</Prose>

<Prose>{"where the eight source symbols are drawn independently and uniformly from ten choices for every new example. There are 19 tokens and 18 next-token prediction targets. The first eight source-symbol targets are fresh randomness given the prefix: no causal architecture can predict them better than the uniform distribution in expectation. Their best expected contribution is "}<InlineMath>{"8\\ln 10"}</InlineMath>{". The repeated symbols and delimiters are predictable in principle. Thus a model that performs the repeat perfectly can still have mean next-token loss approaching"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac8{18}\\ln10\\approx1.023371\\ \\text{nats per target}."}</MathBlock></div>

<Prose>{"Report accuracy on the eight repeated-symbol targets separately from the total loss. "}<code>{"SEP"}</code>{", at input index 9 under zero-based indexing, predicts the first repeated symbol at target index 9. Changing the source length, symbol distribution or set of scored targets changes the loss floor. A finite memorized training set can also behave differently from fresh independent examples. This is a useful debugging task, not proof that only Transformers can copy or that any named small model has already achieved perfect copying."}</Prose>

<H3>{"Modern designs change more than one switch"}</H3>

<Prose>{"The precise computation is more informative than grouping every model into one recommended recipe:"}</Prose>

<Prose>A branch can read the state after attention, or both branches can read the incoming state. A normalizer may instead act on a branch’s output, on both sides of the branch, or on the whole sum. In the five drawings, F stands for an attention or FFN branch.</Prose>
<BlockVariantsFigure />
<Prose>The saved row rejoins at each ⊕. Wiring 1 saves the attention-updated Z for its FFN stage; wiring 2 gives the same normalized X to attention and to the FFN. Wirings 3 and 4 normalize only the branch output, or both its input and its output. In wiring 5, α scales the saved row and the normalizer acts on the whole sum. That α is different from the λ of §2, which scaled the learned updates only.</Prose>
<Table caption={"The five wirings as update rules"} headers={[<>{"Design"}</>,<>{"Example update rule for one sublayer or block"}</>,<>{"What to notice"}</>]} rows={[[<>{"Sequential pre-norm"}</>,<>{""}<code>{"z=x+A(N₁(x)); y=z+F(N₂(z))"}</code>{""}</>,<>{"FFN reads the attention-updated state"}</>],[<>{"Parallel attention and FFN"}</>,<>{""}<code>{"y=x+A(N(x))+F(N(x))"}</code>{""}</>,<>{"Both branches read the same incoming state; the FFN does not consume this block's attention output"}</>],[<>{"Residual-post normalization"}</>,<>{""}<code>{"y=x+N(F(x))"}</code>{""}</>,<>{"Normalize the branch output before adding it to an unnormalized bypass"}</>],[<>{"Norms before and after a branch"}</>,<>{""}<InlineMath>{"y=x+N_{\\text{out}}(F(N_{\\text{in}}(x)))"}</InlineMath>{""}</>,<>{"Controls both branch input and branch update"}</>],[<>{"Scaled post-norm residual"}</>,<>{""}<code>{"y=N(αx+F(x))"}</code>{" with a matching initialization"}</>,<>{"Changes bypass scale and initialization together"}</>]]} />

<Prose>{"PaLM uses parallel attention/MLP branches. Swin V2 uses residual-post normalization; its name must not be confused with normalization "}<strong>{"after the whole addition"}</strong>{". Gemma 2 normalizes sublayer inputs and outputs with RMSNorm. DeepNorm uses a scaled residual together with architecture-dependent initialization. These are real alternatives, so "}<code>{"x+Norm(F(x))"}</code>{" is not automatically a bug. Their cited studies have their own tasks and ablations; changing a line in a pretrained model does not reproduce them. "}<a href={"https://arxiv.org/html/2204.02311v5"}>{"PaLM, §2"}</a>{", "}<a href={"https://arxiv.org/html/2111.09883v2"}>{"Swin V2, §3.2"}</a>{", "}<a href={"https://arxiv.org/html/2408.00118v3"}>{"Gemma 2, §2"}</a>{", "}<a href={"https://arxiv.org/pdf/2203.00555"}>{"DeepNet, §§2,4.1"}</a>{""}</Prose>

<Prose>{"A practical architecture description should therefore state the norm's formula and placement, FFN type and actual hidden width, serial versus parallel branches, attention head layout, positional convention, masks, biases, dropout sites and final readout. “Llama-like” or “modern Transformer” alone does not specify a compatible checkpoint. RMSNorm and SwiGLU are useful examples, but neither is universal across contemporary models."}</Prose>


<H3>{"A compact RMSNorm/SwiGLU branch you can read"}</H3>

<Prose>{"This standalone program implements the two components explicitly and checks their shapes. It uses float32; a mixed-precision implementation should consider accumulation precision in its reductions. It is a component example, not a reproduction of a named model's complete attention or positional convention."}</Prose>

<CodeBlock language={"python"} filename="rmsnorm_swiglu.py">{"import torch\nfrom torch import nn\nfrom torch.nn import functional as F\n\nclass RMSNorm(nn.Module):\n    def __init__(self, width, eps=1e-5):\n        super().__init__()\n        self.gain = nn.Parameter(torch.ones(width))\n        self.eps = eps\n\n    def forward(self, x):\n        inverse_rms = torch.rsqrt(x.square().mean(dim=-1, keepdim=True)\n                                 + self.eps)\n        return self.gain * x * inverse_rms\n\nclass SwiGLU(nn.Module):\n    def __init__(self, width, hidden):\n        super().__init__()\n        self.up = nn.Linear(width, hidden, bias=False)\n        self.gate = nn.Linear(width, hidden, bias=False)\n        self.down = nn.Linear(hidden, width, bias=False)\n\n    def forward(self, x):\n        return self.down(self.up(x) * F.silu(self.gate(x)))\n\ntorch.manual_seed(41)\ninputs = torch.randn(2, 3, 12)\nnorm = RMSNorm(12)\nffn = SwiGLU(12, 32)\noutput = inputs + ffn(norm(inputs))\nprint(tuple(output.shape))\nprint(sum(p.numel() for p in ffn.parameters()))"}</CodeBlock>
<CodeBlock kind="output" filename="rmsnorm_swiglu_output.txt">{"(2, 3, 12)\n1152"}</CodeBlock>

<Prose>The first line is the output shape. The second counts the three bias-free matrices, 3 × 12 × 32 = 1,152 weights. Insert this component only where the intended architecture calls for it. The earlier comparison with PyTorch’s layer uses a GELU FFN and LayerNorm, so it would no longer compare the same function after this replacement.</Prose>

<H2>{"9. Deeper: count the work, then measure the implementation"}</H2>
<Prose>Those architecture choices change the arrays we learn and compute. Which arrays contain parameters, which grow with sequence length, and which must travel between devices?</Prose>

<H3>{"Parameters belong to maps, not sequence positions"}</H3>

<Prose>Count the maps and vectors themselves before counting how often they are used. The sheets are drawn to scale for f = 2d.</Prose>
<BlockParameterDrawing />
<Prose>The four squares are the learned Q, K, V and output maps, each d × d. The two FFN maps are d × f and f × d. Each affine LayerNorm adds one d-wide gain vector and one d-wide offset vector. No sheet has a side of length L.</Prose>
<Prose>{"For standard attention with total head width equal to "}<code>{"d"}</code>{", its query/key/value/output weights contain "}<code>{"4d²"}</code>{" scalars. With biases they add "}<code>{"4d"}</code>{". A two-map FFN adds "}<code>{"2df+f+d"}</code>{". Two ordinary affine LayerNorms add "}<code>{"4d"}</code>{". One block therefore has"}</Prose>

<div className="neural-equation"><MathBlock>{"P_{\\rm block}=4d^2+2df+f+9d."}</MathBlock></div>

<Prose>{"At "}<code>{"f=4d"}</code>{", this becomes "}<code>{"12d²+13d"}</code>{". For "}<code>{"d=256"}</code>{", it is 789,760 parameters. Not every block has this formula: grouped/latent heads, gated FFNs, different biases or extra normalizers change it. Block count multiplies the count when blocks have independent parameters. Token/position embeddings and the output head must be added separately; tying input/output embeddings changes the total."}</Prose>

<Prose>{"Increasing sequence length creates more activations and work, but does not create new parameters in these shared maps. This is why a parameter count alone does not tell you whether a long-context run will fit in memory."}</Prose>

<H3>{"Distinguish MACs, FLOPs and elapsed time"}</H3>

<Prose>{"A multiply–accumulate, or MAC, multiplies two numbers and accumulates the result. Under the convention of two FLOPs per MAC, the dominant dense work for one forward block on "}<code>{"(N,L,d)"}</code>{" is:"}</Prose>

<Table caption={"Distinguish MACs, FLOPs and elapsed time"} headers={[<>{"Part"}</>,<>{"MACs"}</>]} rows={[[<>{"Q/K/V and output projections"}</>,<>{""}<code>{"4NLd²"}</code>{""}</>],[<>{"Two FFN projections"}</>,<>{""}<code>{"2NLdf"}</code>{""}</>],[<>{"Score matrix and value mixture"}</>,<>{""}<code>{"2NL²d"}</code>{""}</>]]} />

<Prose>{"At "}<code>{"f=4d"}</code>{", the approximate forward FLOP count is "}<code>{"24NLd²+4NL²d"}</code>{". Divide by "}<code>{"NL"}</code>{" for a per-token count: "}<code>{"24d²+4Ld"}</code>{". These expressions omit softmax, normalization, activations, bias additions and masking overhead. A conventional backward pass through dense maps often adds roughly twice their forward work; that is an approximation for planning, not an exact universal three-times total."}</Prose>

<Prose>{"The quadratic term becomes important as "}<code>{"L"}</code>{" grows. For "}<code>{"d = 512, f = 2048, N = 1"}</code>{", projections plus FFN take about 1.611 billion MACs at "}<code>{"L=512"}</code>{"; the attention matrix products add about .268 billion. At "}<code>{"L=4096"}</code>{", those terms become 12.885 billion and 17.180 billion. The source of the growth matters more than giving either number the unqualified label “Transformer cost.”"}</Prose>

<Prose>When do the pairwise products overtake the learned maps? Change the length and the width. Both axes are logarithmic: equal steps multiply by the same factor, so quadratic growth appears as the steeper line.</Prose>
<BlockCostsLab />

<H3>{"Activation memory and inference cache are different objects"}</H3>

<Prose>Three kinds of array grow with the sequence. They are drawn for one sequence and one layer; a batch multiplies them by N.</Prose>
<BlockMemoryDrawing />
<Prose>The score square has one reading position per row and one position being read per column, repeated for H heads. The hidden sheet has L rows of f responses. The two cache sheets each have L rows of d features in total under ordinary equal-width heads. None of them is a parameter matrix.</Prose>
<Prose>{"A materialized attention matrix has "}<code>{"NH L²"}</code>{" entries for "}<code>{"H"}</code>{" heads. A training implementation may keep intermediate activations for backward computation, including FFN hidden tensors of shape "}<code>{"(N,L,f)"}</code>{", subject to its particular schedule and recomputation choices. The autoregressive key/value cache instead stores prior keys and values at every layer. With ordinary equal-width K/V heads, its per-layer element count is "}<code>{"2NLd"}</code>{". Neither is the same as parameter storage or optimizer-state storage."}</Prose>

<Prose>{"Exact tiled attention can avoid materializing the whole score/probability matrix while computing the same mathematical softmax-attention operation. Different reduction orders need not give bit-identical floating-point outputs. It changes memory traffic and the execution schedule, not the fact that every permitted query/key interaction is part of dense attention. "}<a href={"https://arxiv.org/pdf/2205.14135"}>{"FlashAttention, §§2–3"}</a>{""}</Prose>

<Prose>How can those arrays be saved, recomputed or divided between devices? The first drawing splits the FFN of §4 between two devices. The second shows two other ways to fit a model into memory.</Prose>
<BlockSystemsFigure />
<Prose>Device A owns detectors 1 and 2 with their write rows and produces [2, 4, 0, 0]. Device B owns detector 3 with its write row and produces [0, 0, 1.5, −1.5]. The partial updates must be sent and added to recover the full update. Checkpointing keeps X and Y and recomputes the hidden values when the backward pass needs them. A pipeline instead sends feature rows from one group of blocks to the next.</Prose>
<Prose>{""}<strong>{"Activation checkpointing"}</strong>{" stores selected boundary activations and recomputes omitted intermediates during backward. It trades additional computation for less saved activation memory. Recomputed stochastic operations must preserve the intended randomness and side effects; otherwise the backward path may not correspond to the forward computation. It does not automatically halve every model's memory or double its elapsed time. Prefer measurements for the exact checkpoint policy and workload."}</Prose>

<Prose>{"Fusing a sequence of kernels can reduce launches and intermediate memory transfers. Lower-precision kernels change numerical and hardware conditions. A shorter formula is not a guaranteed speedup: a gated FFN's extra elementwise product, matrix shapes, alignment, fusion and memory traffic all matter. Measure training and inference separately, report batch/length/dtype/hardware, and keep mathematical counts separate from wall-clock results."}</Prose>

<H3>{"How a block can be distributed"}</H3>

<Prose>{"There are two useful levels of partitioning. "}<strong>{"Pipeline parallelism"}</strong>{" places groups of blocks on different devices and passes activations between them. "}<strong>{"Tensor parallelism"}</strong>{" splits a large map within a block. In our row-vector convention, split "}<InlineMath>{"W_{\\rm up}"}</InlineMath>{" by its output columns, so each device computes a subset of hidden features; split the corresponding rows of "}<InlineMath>{"W_{\\rm down}"}</InlineMath>{", so each device forms a partial output. Summing those partial outputs recovers the full down projection. That sum requires communication. A gated FFN must keep matching gate and up coordinates together."}</Prose>


<Prose>{"Partitioning positions is another choice, with attention communication across position partitions. The later Ring Attention/Sequence Parallelism lesson develops that mechanism. None of these mathematical partitions specifies a universal device count or speed; workload, communication, scheduling and available memory determine the useful implementation."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice: change the problem before checking the answer"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. One loud feature"}</H3>

<Prose>A row has six features, [4, 4, 4, 4, 4, 10]. Use gains of one, zero offsets and epsilon 10⁻⁵, and calculate the LayerNorm and RMSNorm outputs to three decimals. Then the last feature jumps to 100. Which of the two outputs still tells the next operation how loud that feature is? What is the largest value LayerNorm can give when one feature stands out from d − 1 equal ones?</Prose>

<details><summary>Hint</summary>

<Prose>The second row is the first one after a shift and a positive scale.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The first row has mean 5 and variance 5, so LayerNorm gives [−.447, −.447, −.447, −.447, −.447, 2.236]. With 100 the mean is 20 and the variance 1,280, and the output is the same row: going from 10 to 100 only shifts and stretches the pattern. RMSNorm gives [.730, …, .730, 1.826] first and [.098, …, .098, 2.440] after the jump, so it does change. Its other five features shrink almost to zero. With one feature standing out, its distance from the mean is d − 1 times the distance of each other feature, which makes its LayerNorm output √(d − 1). Here that is √5 ≈ 2.236, however loud the feature is.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Repair a detector with one number"}</H3>

<Prose>A different FFN reads three features and has two detectors with ReLU. Detector 1 computes x₁ − x₃ + b with b = 2, and detector 2 computes x₂ + x₃. Their write directions are [0, 1, −1] and [2, 0, 1]. Find the update for x = [2, −1, 3]. Then change one number so that detector 1 is silent exactly when x₃ exceeds x₁ by 2.5 or more, without touching detector 2. What is the update for x now?</Prose>

<details><summary>Hint</summary>

<Prose>ReLU is silent when its response is zero or less. Write that condition for detector 1 and solve it for b.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The responses are 2 − 3 + 2 = 1 and −1 + 3 = 2. The update is 1 × [0, 1, −1] + 2 × [2, 0, 1] = [4, 1, 1]. Detector 1 is silent when x₃ − x₁ ≥ b, so set b = 2.5. Its response becomes 1.5 and the update becomes [4, 1.5, .5]. The bias moves the threshold of one detector; it does not change what that detector looks for or where it writes.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A flat line from another scalar"}</H3>

<Prose>A stack ends in RMSNorm with gains of one. A colleague differentiates <code>output.square().mean()</code> with respect to the input, sees values near 10⁻⁷, and reports that the stack blocks gradients. Take the single row x = [3, 4] and epsilon 10⁻⁵ and work out why. Work out the gradient of <code>output.sum()</code> for the same row. What happens to that second gradient if the row is ten times as large?</Prose>

<details><summary>Hint</summary>

<Prose>Write r for the mean square of x. What is the mean square of the RMSNorm output in terms of r and ε?</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The mean square of the output is r / (r + ε), which is almost exactly one for any row that is not tiny. Here r = 12.5 and the gradient is ε x / (r + ε)², about [1.92 × 10⁻⁷, 2.56 × 10⁻⁷]. The colleague asked the stack to change a constant. The sum is not constant under RMSNorm, because nothing is centered: its gradient is about [.0453, −.0339]. For [30, 40] the output is the same, so the same change of the output needs a step ten times as large: the gradient is about [.00453, −.00339].</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Two hands, one set of records"}</H3>

<Prose>A model like the one in §6 now reads two hands. Every record is (x, y, s) with the time tag s, and the records of the left and the right hand are put into one list. Someone swaps the two hands’ paths. Can the prediction change in exact arithmetic? What is the smallest change to the records that lets the model tell the hands apart? Finally, the mean over the rows is replaced by “take the last stored row”. Name two things that can now change the prediction although no record changed.</Prose>

<details><summary>Hint</summary>

<Prose>Write down the set of records before and after the swap. Then ask which row the new readout uses.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>It cannot change. Before and after the swap the list holds the same set of (x, y, s) records, only stored in another order, and nothing in a record says which hand made it. Add a hand tag, for example −1 or 1, as a fourth input feature. With the last-row readout, storing the same records in another order changes which row is read, and appended padding can become the last row. The readout would have to pick the last valid record by its time tag.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Count a different block"}</H3>

<Prose>{"A biased standard-attention block has "}<code>{"d=96"}</code>{", FFN width "}<code>{"f=240"}</code>{", and two affine LayerNorms. Count its parameters. Then replace only the FFN with a bias-free SwiGLU FFN having the same dominant FFN weight count; find the gated width and the resulting complete block count."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Keep the attention weights/biases and both normalizers. Match "}<code>{"2df"}</code>{" to "}<code>{"3dg"}</code>{" before deciding what happens to the removed FFN biases."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Attention contains "}<code>{"4×96²+4×96=37,248"}</code>{" parameters. The original FFN has "}<code>{"2×96×240+240+96=46,416"}</code>{". Two LayerNorms have "}<code>{"4×96=384"}</code>{". Total 84,048. The gated width is "}<code>{"g=2×240/3=160"}</code>{"; its bias-free FFN has 46,080 weights. The new total is 83,712, which is 336 lower because the original FFN's 240 + 96 biases are gone. Matching leading matrix counts is not the same as matching every scalar parameter."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A source that is partly predictable"}</H3>

<Prose>An exercise uses [BOS, six symbols, SEP, the same six symbols, EOS]. The symbols are 0 or 1. The first is a fair coin flip, and each later one repeats the symbol before it with probability 3/4. Every next-token target is scored on fresh samples. What is the lowest mean loss any causal model can reach? A colleague reports .20 nats per target on fresh samples. What do you check first?</Prose>

<details><summary>Hint</summary>

<Prose>There are 14 targets. One source symbol costs ln 2; each of the other five costs the entropy of a 3/4 to 1/4 choice.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The entropy of a 3/4 to 1/4 choice is about .562335 nats, so the six source symbols cost ln 2 + 5 × .562335 ≈ 3.504823. The delimiters and the copies can cost nothing. The floor is 3.504823 / 14 ≈ .2503 nats per target. A loss of .20 is below what is possible, so the model sees something it should not. Check that inputs and targets are shifted, that the causal mask is applied in every layer, and that the “fresh” samples were not in the training set.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A block that partly cancels its state"}</H3>

<Prose>Across examples, one coordinate of the carried state x has variance 4. Each block adds the update u = −x/2 + n, where n is fresh noise with variance 1 that is independent of x. Find the variance after one, two and three blocks, and the value it settles at. A colleague sees the variance of a deep stack stay at that value and concludes that the later blocks have stopped updating the state. Is that right?</Prose>

<details><summary>Hint</summary>

<Prose>After a block the state is x/2 + n.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The new variance is a quarter of the old one plus 1, which gives 2, 1.5 and 1.375. It settles where V = V/4 + 1, at 4/3. The colleague is wrong. At that point an update has variance (4/3)/4 + 1 = 4/3, as large as the state itself. Each block removes half of the old state and writes fresh content of matching size.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. How far can a signal travel?"}</H3>

<Prose>One model has 12 sequential pre-norm blocks, another has 12 parallel blocks with the same widths. Follow signals from the input to the output. What is the largest number of attention and FFN steps that one signal can pass through, one after another, in each model? How many blocks does each model need before an FFN can respond to a combination of position 1 and its neighbour?</Prose>

<details><summary>Hint</summary>

<Prose>A signal can take the saved line past a branch. Count the branches it can enter within one block.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>In a sequential block a signal can pass through attention and then through the FFN, so 12 blocks allow 24 steps. In a parallel block it can enter only one of the two before they are added, so 12 blocks allow 12. For the second question, the neighbour’s content must first be added to position 1’s row. A sequential block does that before its FFN, so one block is enough. A parallel block does it at its end, so the first FFN that can respond to both is in the second block.</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"Where this leads, and another way to learn"}</H2>

<Prose>{"You can now trace how a block communicates across positions, processes features locally, preserves or normalizes its carried state, and becomes a task model. The next lesson in the module is "}<a href={"/learn/path/full-curriculum/positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals"}>{"Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi"}</a>{". It asks how order and distance should enter the representation or attention calculation; our simple movement time tag is a starting point, not the end of that design problem."}</Prose>

<Prose>{"For a different presentation or deeper source reading:"}</Prose>

<ul><li><a href="https://web.stanford.edu/class/cs224n/slides/cs224n-spr2024-lecture08-transformers.pdf">Stanford CS224N, Transformer lecture 8, slides 31–56</a> draws the positionwise network, residual routes and encoder–decoder assembly. Use it as an alternate visual route; keep this lesson’s precise qualifications about attention’s softmax nonlinearity and epsilon/affine normalization.</li><li>{""}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html"}>{"D2L 1.0.3, Transformer Architecture"}</a>{" connects a post-norm block to an encoder–decoder translation model. Its FFN, add/norm, encoder/decoder and training sections are useful next reading if you want the larger sequence-to-sequence assembly. The examples use the book's helper framework and a different training task; their scores are not comparisons with our movement study."}</li><li>{""}<a href={"https://www.3blue1brown.com/lessons/mlp/"}>{"3Blue1Brown, How might LLMs store facts?"}</a>{" offers an accompanying video and illustrated creator notes on FFN feature detection and update directions. Read the assumptions around its deliberately simplified feature circuit. The current notes also correct a near-orthogonality demonstration from the video; use the corrected notes, and do not treat the numerical capacity illustration as a measured fact about a particular language model. The matrix interpretation is the useful bridge here."}</li><li>{""}<a href={"https://arxiv.org/pdf/1706.03762"}>{"Attention Is All You Need, §3"}</a>{" defines the original post-norm encoder–decoder model and its ReLU FFN. Read it to distinguish historical choices from the family of later variants."}</li><li>{""}<a href={"https://proceedings.mlr.press/v119/xiong20b/xiong20b.pdf"}>{"On Layer Normalization in the Transformer Architecture"}</a>{" is the deeper source for placement, initialization gradients and warmup. Its stated theoretical assumptions are essential to interpreting the conclusions."}</li><li>{""}<a href={"https://arxiv.org/pdf/1607.06450"}>{"Layer Normalization"}</a>{" and "}<a href={"https://arxiv.org/pdf/1910.07467"}>{"RMSNorm"}</a>{" explain the distinct normalization mechanisms. The latter's efficiency measurements belong to its evaluated implementations, not a universal current speed ratio."}</li><li>{""}<a href={"https://arxiv.org/html/2002.05202v1"}>{"GLU Variants Improve Transformer"}</a>{" provides the gated FFN equations and parameter-matched experimental setup. "}<a href={"https://aclanthology.org/2021.emnlp-main.446.pdf"}>{"Transformer Feed-Forward Layers Are Key-Value Memories"}</a>{" develops the persistent-memory interpretation and investigates trained examples."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.12/generated/torch.nn.TransformerEncoderLayer.html"}>{"PyTorch's reference encoder layer"}</a>{" is the API matched in §5. The complete program and data are linked in §6 for working offline."}</li></ul></section>
  </div>,
};
