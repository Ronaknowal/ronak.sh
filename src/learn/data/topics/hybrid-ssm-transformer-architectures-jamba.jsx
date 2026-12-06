import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import { HybridFlowTable, HybridCollisionDrawing, HybridDepthDrawing, HybridResidualDrawing, HybridOriginalCycleDrawing, HybridAffineScanDrawing, HybridDiagonalOrderDrawing, HybridAttentionAnatomyDrawing, HybridGroupedHeadsDrawing, HybridCausalPairsDrawing, HybridCacheAnatomyDrawing, HybridSwiGluDrawing, HybridExpertBankDrawing, HybridPrecisionDrawing, HybridRequestForkDrawing, HybridAlternativeRoutesDrawing, HybridSharedWeightsDrawing, HybridApplicationInterventionsDrawing } from '../../components/lesson-labs/HybridMemoryFlowFigures.jsx';
import { HybridRecordEditFlow, HybridSummaryFlow, HybridAddressFlow, HybridRecordOrderFlow, HybridMemoryCaseFlow, HybridTinyStateFlow, HybridDiscretizationFlow, HybridBudgetFlow, HybridWindowFlow, HybridRouterScoreFlow, HybridRouterValueFlow } from '../../components/lesson-labs/HybridMemoryFlowLabs.jsx';
import { HybridStudySelectionFlow, HybridStrokeEditFlow, HybridEmbeddingFlow, HybridStudyArchitectureDrawing, HybridLayerTraceFlow, HybridStateCellFlow, HybridAttentionCellFlow, HybridClassifierFlow, HybridTrainingHistoriesDrawing, HybridContinuationFlow, HybridPrefixCacheFlow, HybridFlowProgram, HybridFlowDownloads } from '../../components/lesson-labs/HybridMemoryFlowStudy.jsx';
import '../../components/lesson-labs/neural-lesson-neutral.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/hybrid-memory-flow.css';
export default {
  title: 'Hybrid SSM–Transformer Architectures: Jamba and Complementary Memory',
  readTime: '~90 min read + investigations and practice', hasIntegratedGuide: true,
  content: () => <div className="neural-lesson neural-lesson-neutral lesson-flow hybrid-memory-flow">
<Prose opening="summary">{"Follow information through a model that keeps a compact evolving state and separately addressable records. Build its selective update and attention read, calculate its request storage, distinguish expert selection from memory selection, and inspect a complete trained example through its input, layers, classifier and resumed requests."}</Prose>

<Prose opening="prerequisites">{"Review the "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"state-space model's retain/write/read update"}</a>{", "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"causal attention and projected query/key/value vectors"}</a>{", and "}<a href={"/learn/path/full-curriculum/residual-connections-skip-connections?module=deep-learning-fundamentals"}>{"both residual additions"}</a>{". We rebuild the small objects here before composing them. The "}<a href={"/learn/path/full-curriculum/mixture-of-experts-transformers-moe?module=deep-learning-fundamentals"}>{"MoE lesson"}</a>{" covers trainable expert dispatch in full."}</Prose>

<Prose opening="exploration">{"Work through the records, state cells and stored keys before counting their bytes. Each small investigation changes a quantity just explained and keeps its own settings, so changing one never alters another; reset controls restore its starting case. Deeper derivations and complete programs stay visible."}</Prose>

<Prose>{"The preceding "}<a href={"/learn/path/full-curriculum/neural-ode-continuous-depth-models?module=deep-learning-fundamentals"}>{"Neural ODE lesson"}</a>{" made depth a continuous trajectory. Here depth is a discrete sequence of different operations. A document assistant may need both the evolving argument and the exact amount beside an earlier invoice identifier. Those needs motivate two information routes inside one network. A hybrid does not mean a vote between separately trained answers: it can mean a single learned representation passing through different kinds of memory operation."}</Prose>

<H2>{"1. Which information should survive the next input?"}</H2>

<Prose>{"Imagine three labelled measurements arriving. What recent level do they describe, and which measurement belongs to A?"}</Prose>

<Prose>{"The same records can answer two different questions through two different reads. Edit one record and watch both reads below."}</Prose>

<HybridRecordEditFlow />

<Prose>{"The cyan fields are the stored records. A key is the label used to address a record; its value is the measurement. Arrival order is separate from the label. A recent-level question can compress the measurements into a summary. An A-specific question needs some representation that distinguishes A's value from B's value. Relabel the second record from B to A and only the key-sensitive read changes; change a value and both reads can change. Neither question has yet required a neural network."}</Prose>

<H3>{"Keep two running numbers"}</H3>

<Prose>{"How could a summary remember recent measurements without retaining the entire list?"}</Prose>

<Prose>{"Maintain a weighted numerator and its matching normalizer; update both when each record arrives. Trace one arrival at a time, and change λ."}</Prose>

<HybridSummaryFlow />

<Prose>{"Follow the two vertical routes. Their old registers are violet computed state. The cyan multiplier λ scales both registers. The left addition inserts the arriving measurement; the right addition inserts one unit of normalizing mass. Dividing their new values gives the current weighted average. Keeping only the numerator would let the scale change when the number or weights of records change."}</Prose>

<Prose>{"With the records A:2, B:7, C:4 and λ = 1/2, the first update is (2, 1), the second (8, 1.5) and the third (8, 1.75). The final ratio is 32/7, approximately 4.571429. The newest record contributes 4, the middle record 3.5 and the oldest 0.5 to the numerator. Their normalizing weights are 1, 0.5 and 0.25."}</Prose>

<div className="neural-equation"><MathBlock>{"s_t=\\lambda s_{t-1}+v_t,\\quad n_t=\\lambda n_{t-1}+1,\\quad r_t=s_t/n_t."}</MathBlock></div>

<Prose>{"Here t counts arrivals and v is the arriving value. Starting with both registers zero gives a positive normalizer after the first input even when λ = 0. At λ = 0 the read is the newest value; at λ = 1 it is the ordinary average. Between them it is a recency-weighted average. Relabelling a key cannot change this particular rule because no key enters its update."}</Prose>

<Prose>{"Unrolling the update makes its memory explicit:"}</Prose>

<div className="neural-equation"><MathBlock>{"r_T=\\frac{\\sum_{j=1}^{T}\\lambda^{T-j}v_j}{\\sum_{j=1}^{T}\\lambda^{T-j}}."}</MathBlock></div>

<Prose>{"The persistent state is still just two numbers. This rule is linear in values before normalization; a learned selective model will make its coefficients depend on the input. We will draw that change in §3."}</Prose>

<H3>{"Read by an address instead"}</H3>

<Prose>{"What changes when the question names A instead of asking for a recent level?"}</Prose>

<Prose>{"Score the keys against the query, then use normalized scores to combine the separately stored values. Choose the query and the score gap below the drawing; the table after the result lists every term."}</Prose>

<HybridAddressFlow />

<Prose>{"Follow the upper rows of the drawing: each score passes through exp to become a positive mass, and every mass joins the bus into Σ, giving one shared sum. In the lower blocks that same sum reaches every ÷, and each ÷ also receives its own mass; the repeated mass circles show the same computed values, not a second exponentiation. Then read across the table: record → compatibility score → positive exponential mass → normalized weight → signed value contribution. A matching A receives score log 9, the natural logarithm of 9; the other keys receive score 0. Exponentiation turns that score back into 9, while exp(0) = 1. Their masses are 9, 1, 1, whose sum is 11. Dividing each mass by 11 makes the weights sum to one. Summing the final column yields 29/11, approximately 2.636364."}</Prose>

<div className="neural-equation"><MathBlock>{"\\alpha_j=\\frac{e^{s_j}}{\\sum_r e^{s_r}},\\qquad o=\\sum_j\\alpha_jv_j."}</MathBlock></div>

<Prose>{"The calculation is exact softmax arithmetic for these inputs, but the answer is a mixture rather than A's stored value 2. Larger positive score gaps concentrate more probability on matching keys; they do not create a separate absence detector. Repeated matching keys share the mass. No matching key gives a uniform mixture here. A negative matching score can even make a matching record less influential. These distinctions matter when using attention for retrieval."}</Prose>

<Prose>{"Changing the query or the score gap leaves the summary fixed, because no key enters its update. If every stored value were equal, either weighted read would return that common value whatever the weights."}</Prose>

<H3>{"A collision shows precisely what was lost"}</H3>

<Prose>{"Could later computation recover every old value from those two summary registers?"}</Prose>

<Prose>{"Two different streams can leave identical registers while preserving different separately addressed values."}</Prose>

<HybridCollisionDrawing />

<Prose>{"The streams 2, 7, 4 and 6, 5, 4 both leave s = 8 and n = 1.75 under this rule. Any later function receiving only those two numbers must return the same answer for both. Their query-A reads are 29/11 and 63/11 because their stored value lists differ. This counterexample concerns this two-register summary. It does not prove that every recurrent network has the same copying limitation: a larger state, a selective write, training or a different representation can preserve different information."}</Prose>

<Prose>{"Does changing arrival order change both reads equally?"}</Prose>

<Prose>{"Move a record earlier or later; its key and value stay the same. Each card also shows the recency weight that the summary gives its arrival position."}</Prose>

<HybridRecordOrderFlow />

<Prose>{"The recency weights depend on arrival order. The key-sensitive sum here does not: the same key/value/score terms are merely permuted. Later attention over contextualized, order-dependent representations need not have that invariance."}</Prose>

<Prose>{"What storage grows when more records arrive?"}</Prose>

<Prose>{"The summary keeps its two registers while an addressable bank keeps each added record. Change the number of arrivals."}</Prose>

<HybridMemoryCaseFlow />

<Prose>{"The bank grows by one key/value row per arrival while the summary stays at two numbers. A hybrid can carry both kinds of information into a later vector; it does not have to average the two displayed answers together."}</Prose>

<Prose>{"The following "}<code>{"memory_read"}</code>{" function calculates the two-register recurrence and addressed read just drawn. Subtracting the largest score before exponentiation preserves the normalized weights while avoiding avoidable exponential overflow. Its returned states and weights expose the intermediate calculations instead of hiding them behind a hybrid-model library."}</Prose>

<CodeBlock language={"python"} filename="memory_read.py">{"import math\nimport numpy as np\n\ndef memory_read(values,keys,query,decay=.5,beta=math.log(9)):\n    values=np.asarray(values,dtype=float);keys=np.asarray(keys)\n    scores=np.array([beta if key==query else 0 for key in keys])\n    weights=np.exp(scores-scores.max());weights/=weights.sum()\n    numerator=normalizer=0.;states=[]\n    for value in values:\n        numerator=decay*numerator+value;normalizer=decay*normalizer+1\n        states.append([numerator,normalizer,numerator/normalizer])\n    return {'states':states,'weights':weights.tolist(),'attention':float(weights@values),\n            'summary':states[-1][-1]}"}</CodeBlock>

<Prose>{""}<code>{"values"}</code>{" and "}<code>{"keys"}</code>{" describe the same ordered records. The loop carries only the numerator and normalizer; the separately constructed "}<code>{"weights"}</code>{" keep one term per key. "}<code>{"weights @ values"}</code>{" is the sum of those weighted measurements. The full program appears after the storage and expert calculations in §7, once those operations have also been explained."}</Prose>

<H2>{"2. Where do the different operations sit in one network?"}</H2>

<Prose>{"We now have a compact update and an addressable read. How can both participate in one learned computation?"}</Prose>

<Prose>{"Separate input positions across the drawing from depth layers down the drawing."}</Prose>

<HybridDepthDrawing />

<Prose>{"Each column follows a particular arriving position through the stack. Each row is a different learned layer, with its own memory. Horizontal arrows carry that row's state between positions; vertical arrows carry the current position's computed representation into the next layer. An attention layer's stored keys and values are projections of its own inputs, which already include lower layers' computations. Thirty-two depth layers do not mean thirty-two input tokens."}</Prose>

<Prose>{"A "}<strong>{"sequence mixer"}</strong>{" lets one position depend on other permitted positions. Both the recurrent update and causal attention are mixers. A feed-forward network, or FFN, transforms one position's current vector; it uses context already mixed into that vector but does not independently visit other positions."}</Prose>

<H3>{"Preserve both residual routes"}</H3>

<Prose>{"How does a mixer change a representation without discarding its direct input path?"}</Prose>

<Prose>{"The complete layer adds the mixer output, then separately adds the FFN output to that new intermediate."}</Prose>

<HybridResidualDrawing />

<Prose>{"The first bypass carries the input x into the first addition. Norm rescales the complete vector before the mixer. Its output 3 is a constructed scalar example, not the result of applying real matrices to the scalar 2. The first intermediate is u = 2 + 3 = 5. The second bypass starts at u, not at x. Adding the constructed FFN output 4 therefore gives 9. Adding 4 to x instead would give 6 and remove the mixer's direct residual contribution."}</Prose>

<div className="neural-equation"><MathBlock>{"u^\\ell=x^\\ell+\\operatorname{Mixer}_\\ell(\\operatorname{RMSNorm}(x^\\ell)),\\qquad\nx^{\\ell+1}=u^\\ell+\\operatorname{FFN}_\\ell(\\operatorname{RMSNorm}(u^\\ell))."}</MathBlock></div>

<Prose>{"The superscript ℓ selects a depth layer. RMSNorm multiplies each coordinate by the inverse root-mean-square magnitude and a learned gain; it does not subtract the mean. With gains g and small positive ε,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\operatorname{RMSNorm}(x)_i=g_i x_i\\big/\\sqrt{\\tfrac1d\\sum_j x_j^2+\\epsilon}."}</MathBlock></div>

<Prose>{"The later real trace shows every normalized coordinate and both additions. Keeping a direct path supports information and gradient flow; it does not guarantee that arbitrary training is stable."}</Prose>

<H3>{"Read the Jamba-v0.1 release pattern"}</H3>

<Prose>{"Which layer chooses a state update, which chooses attention, and which chooses experts?"}</Prose>

<Prose>{"Mixer choice and FFN choice are separate columns in the released eight-layer cycle."}</Prose>

<HybridOriginalCycleDrawing />

<Prose>{"The zero-based depth index 4 uses attention. The seven other mixer positions use Mamba selective updates. Odd indices use top-2 of 16 FFN experts; even indices use a dense FFN. Repeating four cycles gives 32 layers: attention at 4, 12, 20 and 28, and 28 selective layers. Those attention positions have dense FFNs in this release. Every token passes through every depth layer; this cycle is not a rule to attend only to every eighth token."}</Prose>

<Prose>{"This pattern comes from the "}<a href={"https://huggingface.co/ai21labs/Jamba-v0.1/blob/main/config.json"}>{"Jamba-v0.1 configuration"}</a>{" and the "}<a href={"https://arxiv.org/html/2403.19887v1"}>{"Jamba report"}</a>{". The paper's 1.3B models trained on 250B tokens compared 1:3 and 1:7 ratios with similar reported results in that experiment. That observation motivated the tested cheaper pattern; it is not a theorem that every task should use one attention layer per eight layers. Early attention can already read available input representations, and late attention can still directly influence the head. Placement needs an actual comparison."}</Prose>

<H2>{"3. What exactly does a selective state layer update?"}</H2>

<Prose>{"The two-register summary was key-blind and used one fixed λ. What would a learned mixer need to decide what to retain, write and read for this input?"}</Prose>

<Prose>{"Start with the full input, projection, short history and old state rather than a box labelled “Mamba.”"}</Prose>

<HybridTinyStateFlow view="objects" />

<Prose>{"This two-channel example is constructed so that every coefficient fits on the page. The walk-through uses the mixer input [2, −1], already downstream of the enclosing layer's normalization. The four rows of the learned input matrix produce two projected channel values and two separate output-gate precursors. All biases are zero. With this input they give projected [2, −1] and gate [1, 1]. Gate values modulate the later read; they are not additional persistent state cells."}</Prose>

<Prose>{"In each projection circuit, input₀ meets coefficient₀ and input₁ meets coefficient₁. Each × produces one product; both products and the zero bias enter Σ + b. The gate circuit follows the same arithmetic with a different learned matrix row. Circles round to two decimal places; the tables after the circuits give more digits, and every operation uses the unrounded values."}</Prose>

<Prose>{"Each channel's projected input joins its own two previous projected inputs. The first causal window [1, 0, 2] meets kernel [0.25, 0.5, 1], producing 2.25. The second window [−1, 0, −1] meets [0.5, −0.25, 1], producing −1.5. Each channel has its own kernel; there is no cross-channel sum in this depthwise convolution. Applying SiLU, defined as a times sigmoid(a), gives transformed inputs approximately 2.035463704 and −0.273638286. After the step, the history keeps the final two projected window entries. Keeping H alone would lose these distinct convolution operands."}</Prose>

<H3>{"Choose the current write, read and elapsed step"}</H3>

<Prose>{"How can these transformed inputs choose how strongly the old state decays and where new information goes?"}</Prose>

<Prose>{"Separate learned projections from the current computed timestep, write and read coefficients."}</Prose>

<HybridTinyStateFlow view="coefficients" />

<Prose>{"Follow the first weighted-sum circuit from the transformed input to the timestep precursor, including the learned bias. Its next arrow passes through softplus. Follow the second weighted sum to the write precursor. In the RMS drawing, square both write coordinates, add them, divide by their count of two, add ε and take a square root. This computes one shared divisor. Both precursor coordinates (not their squares) are divided by it, then multiplied by their own learned gains."}</Prose>

<Prose>{"The complete Δ matrix and biases produce two precursors. Softplus converts them to positive steps without requiring them to mean seconds. The write matrix produces two coordinates that are shared across the channels' state-coordinate axis; the read matrix produces two coefficients used after the new state has been assembled. The read vector follows the same projection-and-RMS arithmetic just drawn for the write vector, using the distinct learned read matrix listed in the table. Each vector uses unit RMS gains and ε = 0.000001. These normalized B and C vectors can have either sign. They are input-dependent computed quantities, not themselves fixed parameter matrices."}</Prose>

<Prose>{"Jamba additionally normalizes the low-rank timestep features before the later timestep projection and softplus. This example and the small trained study use a full small timestep projection instead of that low-rank factorization. Normalizing the residual output instead would not reproduce the official placement. Check "}<a href={"https://github.com/huggingface/transformers/blob/main/src/transformers/models/jamba/modeling_jamba.py"}>{"the official callable source"}</a>{" when implementing a particular checkpoint."}</Prose>

<H3>{"Work one retain–write–read step"}</H3>

<Prose>{"Which old cells survive and how do they become an output vector?"}</Prose>

<Prose>{"Every state cell receives a retained old term and a new write term; the completed state is then read, skipped, gated and projected."}</Prose>

<HybridTinyStateFlow view="state" />

<Prose>{"Start at the top of the drawing: the current Δ₀ and learned A[0,0] meet at ×, then exp computes the retention factor. Multiplying old H[0,0] by that retention gives the retained term. The separate three-input product computes the current write from Δ₀, u₀ and B₀. Only the final + joins these two terms into new H[0,0]. The table after the drawing extends that same operation to every cell: H has a channel row and a state-coordinate column. The continuous coefficients are negative, represented by A=−exp(a); our rows are [−1, −2]. Exponentiating ΔA yields a cellwise retention factor strictly between zero and one for finite positive Δ. Multiply it by the carried H cell. Add Δ times the current channel input times the corresponding B coefficient. The old row and the new outer write remain separate until their addition."}</Prose>

<Prose>{"In the read circuit, each new state cell of channel 0 meets its C coefficient. Their products enter one sum; the direct skip D₀ × u₀, drawn just before it, enters that same sum as a separate current-input contribution. It is not an additional learned bias. The gate drawing then multiplies each read-plus-skip value by SiLU of the separately projected gate. The two gated channels enter the learned output matrix. No gate arrow feeds back into stored H."}</Prose>

<Prose>{"For a channel i and state coordinate n, the computed transition and read are"}</Prose>

<div className="neural-equation"><MathBlock>{"H_{t,i,n}=e^{-\\Delta_{t,i}e^{a_{i,n}}}H_{t-1,i,n}+\\Delta_{t,i}B_{t,n}u_{t,i},\\qquad\ny_{t,i}=\\sum_n C_{t,n}H_{t,i,n}+D_i u_{t,i}."}</MathBlock></div>

<Prose>{"The read contracts across state coordinates, not channels. Its direct D×u path bypasses that stored-state read. The separate projected gate enters through SiLU(gate)×y. The output matrix then mixes channels back into the residual vector. The complete constructed output is approximately [3.312887417, −1.013090770]. All state cells, coefficients, direct-skip terms and output-matrix entries are shown; these are not learned values from a released foundation model."}</Prose>

<Prose>{"Having followed that path once, change the mixer input. Does each output coordinate respond to both input coordinates?"}</Prose>

<HybridTinyStateFlow view="output" />

<Prose>{"The investigation recomputes the projection, causal convolution, selective coefficients, state and gated output under the same constructed weights and old buffers; the table after it lists every intermediate value. The saved-model trace in §9 shows the corresponding 16 × 4 states and learned matrices of a trained model."}</Prose>

<H3>{"Deeper: a discrete update is a modelling choice"}</H3>

<Prose>{"Does the write ΔBu equal exact integration of every continuous-time state equation?"}</Prose>

<Prose>{"Compare the same old state, decay and constant input under the two different write coefficients, and change Δ and A."}</Prose>

<HybridDiscretizationFlow />

<Prose>{"For the scalar equation dh/ds=Ah+f with constant f over an interval Δ, the exact zero-order-hold update is"}</Prose>

<div className="neural-equation"><MathBlock>{"h_{\\mathrm{new}}=e^{A\\Delta}h_{\\mathrm{old}}+\\frac{e^{A\\Delta}-1}{A}f."}</MathBlock></div>

<Prose>{"The fraction has limit Δ at A = 0. A stable implementation uses "}<code>{"expm1(A*Δ)/A"}</code>{", with that explicit zero-rate branch, rather than subtracting nearly equal numbers carelessly. Mamba's common input discretization uses Δf for its write while keeping the exponential decay. At A = −1, Δ = 1, old state 1 and f = 2, exact integration gives "}<InlineMath>{"2-e^{-1}"}</InlineMath>{", approximately 1.632121; the common write gives "}<InlineMath>{"2+e^{-1}"}</InlineMath>{", approximately 2.367879. At Δ = 0 both leave the old state unchanged. This distinction is developed with its full derivation in the "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"state-space lesson"}</a>{"."}</Prose>

<H3>{"Deeper: why a scan can replace a sequential loop"}</H3>

<Prose>{"How can a state dependency be computed in parallel without pretending the dependency disappeared?"}</Prose>

<Prose>{"Compose the actual affine maps in arrival order before applying them to the starting state."}</Prose>

<HybridAffineScanDrawing />

<Prose>{"A scalar state update is "}<InlineMath>{"h\\mapsto ah+b"}</InlineMath>{" after the current coefficients are fixed. If a left map "}<InlineMath>{"(a_L,b_L)"}</InlineMath>{" runs before a right map "}<InlineMath>{"(a_R,b_R)"}</InlineMath>{", their composition has "}<InlineMath>{"a=a_Ra_L"}</InlineMath>{" and "}<InlineMath>{"b=a_Rb_L+b_R"}</InlineMath>{". The first two maps (0.5, 2) and (0.25, −1) combine into (0.125, −0.5); adding the third, (0.8, 0.2), gives (0.1, −0.2). Applying each in sequence or the combined map to the same initial h gives the same answer in exact arithmetic."}</Prose>

<div className="neural-equation"><MathBlock>{"(a_L,b_L)\\star(a_R,b_R)=(a_Ra_L,\\;a_Rb_L+b_R)."}</MathBlock></div>

<Prose>{"Function composition is associative, so a parallel prefix tree can compute every ordered prefix. It is not commutative: exchanging arrival order usually changes b. Floating-point reduction order can change small rounding errors. Once all input-dependent coefficients have been computed, this is an affine scan over the state; the projections, input-dependent coefficients and nonlinear gates still make the complete input-to-output model nonlinear."}</Prose>

<Prose>{"At fixed expanded-channel and state dimensions the state update costs a fixed amount per input, giving work proportional to sequence length T for that operation. Training needs gradients and intermediate information; a compact inference cache does not promise that training stores only one state. The derivative along the old-state route multiplies retention coefficients, which can attenuate distant credit. Input-dependent Δ/B/C routes and skip/residual paths add further derivatives. Negative A ensures decay of the homogeneous frozen-coefficient step, not unconditional boundedness of arbitrary learned writes or gradients. Optimized scans, recomputation and fused kernels address these engineering costs. The explanatory loop is a computational reference, not an optimized-kernel timing forecast."}</Prose>

<H2>{"4. What does an attention layer keep instead?"}</H2>

<Prose>{"We have unpacked a state that is updated in place. What changes when a layer keeps a separately addressable representation of every permitted position?"}</Prose>

<Prose>{"Draw the query and the stored key/value operands before drawing attention's formula."}</Prose>

<HybridAttentionAnatomyDrawing />

<Prose>{"This vector example reproduces the scores of §1 exactly. Each label is a three-coordinate one-hot key. The query has coordinate "}<InlineMath>{"\\sqrt3\\,\\log 9"}</InlineMath>{" along A and zeros along B and C. Dividing its dot product with each key by "}<InlineMath>{"\\sqrt3"}</InlineMath>{" produces log 9, 0, 0. The values are still 2, 7, 4. The table carries every score, exponential mass, probability and weighted value to the same 29/11 sum."}</Prose>

<Prose>{"In a learned head, "}<InlineMath>{"q=W_qx"}</InlineMath>{", "}<InlineMath>{"k=W_kx"}</InlineMath>{" and "}<InlineMath>{"v=W_vx"}</InlineMath>{" are projections of the layer's current input vectors, with their defined biases if present. Keys and values from older positions are stored; the newest key and value are appended before the newest query reads them. The read is then projected back to the residual stream. Unlike the compact H, the bank preserves a separate row for each retained position."}</Prose>

<div className="neural-equation"><MathBlock>{"\\alpha_{t,j}=\\frac{\\exp(q_t^\\top k_j/\\sqrt{d_h})}{\\sum_{r\\le t}\\exp(q_t^\\top k_r/\\sqrt{d_h})},\\qquad o_t=\\sum_{j\\le t}\\alpha_{t,j}v_j."}</MathBlock></div>

<Prose>{"The causal convention includes j = t, so a position may read itself; future positions are excluded. Cached K/V avoids recomputing old projections, but the new query still compares with and combines retained rows. Masking, correct offsets and actual head grouping remain part of the function."}</Prose>

<H3>{"Shared stored heads still answer distinct queries"}</H3>

<Prose>{"Does storing fewer K/V heads mean computing fewer queries?"}</Prose>

<Prose>{"Four distinct query heads can read one shared stored K/V head."}</Prose>

<HybridGroupedHeadsDrawing />

<Prose>{"The four query circles have separate q values. Follow one query arrow down into its own read, then into its own output circle. The two other arrows into that read come from the shared K bus on the left and the shared V bus on the right. Repeat that path for the other three query rows: no query arrow merges with another query arrow. The single key bank and single value bank provide operands to all four reads; they are not four duplicated banks. Jamba-v0.1 has 32 query heads sharing 8 K/V heads, each width 128. Its stored head count is 8; its score calculations still serve 32 queries. The "}<a href={"/learn/path/full-curriculum/grouped-query-attention-gqa-multi-query-attention-mqa?module=deep-learning-fundamentals"}>{"GQA/MQA lesson"}</a>{" explains the grouping and its full implementation."}</Prose>

<H3>{"Where can order enter a no-RoPE hybrid?"}</H3>

<Prose>{"The simple position-free record read in §1 was invariant to record permutation. The state update was not. A later attention layer reading outputs of lower recurrent/causal-convolution layers can therefore receive already order-dependent vectors. Jamba-v0.1 does not add RoPE or another explicit positional embedding; the Jamba report compared variants with and without RoPE. Its result does not imply that raw unordered token embeddings already encode order or that every hybrid can safely remove positional mechanisms."}</Prose>

<Prose>{"The small comparison in §9 adds the same global position tags to every neural candidate, including the all-attention baseline. It is therefore a controlled teaching experiment, not a replica of the release's no-RoPE architecture."}</Prose>

<H2>{"5. What storage grows with the sequence?"}</H2>

<Prose>{"We can now name what survives the next input. How many bytes does that request really need?"}</Prose>

<Prose>{"Separate persistent H, short projected history and K/V rows before multiplying tensor dimensions."}</Prose>

<HybridCacheAnatomyDrawing />

<Prose>{"H has expanded channels down one axis and state coordinates across the other. Short history has a different slot axis. K and V have growing position rows. Each layer and request owns its own bundle. Model weights are shared across requests, and temporary activations/​workspaces have a separate lifetime. A small K/V bank alone does not show that the weights or peak training allocations fit on a device."}</Prose>

<Prose>{"For batch "}<InlineMath>{"B"}</InlineMath>{", attention layer count "}<InlineMath>{"L_A"}</InlineMath>{", kept length "}<InlineMath>{"T"}</InlineMath>{", stored heads "}<InlineMath>{"H_{KV}"}</InlineMath>{", head width "}<InlineMath>{"d_h"}</InlineMath>{" and K/V scalar bytes "}<InlineMath>{"b_{KV}"}</InlineMath>{","}</Prose>

<div className="neural-equation"><MathBlock>{"M_{KV}=B L_A T\\,2H_{KV}d_hb_{KV}."}</MathBlock></div>

<Prose>{"The 2 is the K/V pair. With "}<InlineMath>{"L_M"}</InlineMath>{" selective layers, expanded channels "}<InlineMath>{"I"}</InlineMath>{", state width "}<InlineMath>{"N"}</InlineMath>{", reserved history slots "}<InlineMath>{"C"}</InlineMath>{" and separately stated dtypes,"}</Prose>

<div className="neural-equation"><MathBlock>{"M_H=B L_M I N b_H,\\qquad M_{\\mathrm{history}}=B L_M I C b_{\\mathrm{history}}."}</MathBlock></div>

<Prose>{"GiB divides integer bytes by "}<InlineMath>{"2^{30}"}</InlineMath>{"; GB divides by "}<InlineMath>{"10^9"}</InlineMath>{". The displayed counts use exact integer arithmetic before conversion. A reserved width-C implementation can allocate C slots even though only C − 1 previous inputs are mathematically necessary. The small study in §9 stores only the two previous inputs that its width-3 kernel needs."}</Prose>

<Prose>{"Which dimensions are replicated when requests or input positions increase?"}</Prose>

<HybridBudgetFlow view="request" />

<Prose>{"Increasing batch multiplies all request tensors. Increasing length grows K/V only; changing attention-layer count exchanges the two kinds of layer allocation at fixed depth. Setting no attention layers gives zero K/V; all-attention depth gives zero selective state and history. At zero input positions the counted preallocated selective buffers stay nonzero even while K/V has no rows. Pin a budget before changing it to see the difference in bytes."}</Prose>

<Prose>{"Which dimensions belong to the selective state rather than attention?"}</Prose>

<HybridBudgetFlow view="state" />

<Prose>{"Width times expansion gives I. Increasing state-coordinate count multiplies H but not the short history's slot count. Width influences both persistent channels and learned projection work, so a storage edit alone is not a quality or timing comparison."}</Prose>

<Prose>{"Which stored-head dimensions remain separate from depth?"}</Prose>

<HybridBudgetFlow view="heads" />

<Prose>{"Head count and coordinates per stored head multiply K/V. Total depth here keeps the four attention layers, so it cannot fall below 4; the added or removed layers are selective, so K/V stays the same while the total in the readout changes."}</Prose>

<Prose>{"Which dtype belongs to which object?"}</Prose>

<HybridBudgetFlow view="history" />

<Prose>{"The state and history can have different dtypes. A byte-count choice describes storage scalar size, not whether a particular backend supports that precision or whether it preserves numerical accuracy. Changing reserved convolution slots does not change N."}</Prose>

<H3>{"The Jamba-v0.1 calculation"}</H3>

<Prose>{"Use B = 1, 32 layers (4 attention, 28 selective), d = 4096, expansion 2, I = 8192, N = 16, C = 4, 8 K/V heads of width 128, two-byte K/V and history, and four-byte H. One attention layer stores 4096 bytes per token; all four together store 16,384 bytes per token. H takes 14 MiB; history takes 1.75 MiB. At 262,144 positions K/V is 4 GiB and total counted request storage is 4.015380859375 GiB. A hypothetical 32-layer all-attention K/V bank with the same stored-head shape is 32 GiB."}</Prose>

<HybridFlowTable caption={"Jamba-v0.1 request storage at five context lengths (GiB)"} headings={["Context positions", "Hypothetical all-attention K/V", "Hybrid K/V", "Hybrid H + history", "Hybrid counted total"]} rows={[["1,024", "0.125", "0.015625", "0.015380859375", "0.031005859375"], ["4,096", "0.5", "0.0625", "0.015380859375", "0.077880859375"], ["16,384", "2", "0.25", "0.015380859375", "0.265380859375"], ["65,536", "8", "1", "0.015380859375", "1.015380859375"], ["262,144", "32", "4", "0.015380859375", "4.015380859375"]]} />

<Prose>{"K/V is exactly eight times smaller in this shape comparison. Total counted request storage is not, because the hybrid also carries H and history. This is calculated tensor size, not measured allocator memory, equal-capacity model quality or latency."}</Prose>

<Prose>{"Could a fixed attention window bound the remaining growing bank? Switch between the full bank and a window, and change W."}</Prose>

<HybridWindowFlow />

<Prose>{"The kept length becomes min(T, W). The last eight integer positions are drawn; dashed grey positions are outside the directly addressable window. Removing their rows changes the attention operator. Distant information might survive through recurrent state or later contextualized vectors, but the storage bound alone does not guarantee recovery of arbitrary old identifiers."}</Prose>

<H2>{"6. Why are prompt processing and one-token decoding different jobs?"}</H2>

<Prose>{"The bank's growth does not directly tell us its arithmetic. Which query/key pairs are actually evaluated?"}</Prose>

<Prose>{"The prompt forms a causal triangle; a new decoding token adds one query row."}</Prose>

<HybridCausalPairsDrawing />

<Prose>{"The violet cells show all permitted pairs for a prompt of T = 5: 1 + 2 + 3 + 4 + 5 = 15. Its next query reads those five stored positions and itself, adding 6 white-outlined pairs. The small triangle is an exact counting example, not a latency plot."}</Prose>

<Prose>{"For learned Q/K/V/output matrices, query and output widths d give two d × d projections; key and value widths "}<InlineMath>{"k=H_{KV}d_h"}</InlineMath>{" give two k × d projections. Counting a multiplication and addition as two operations gives projection work 4BTd(d+k). Score dot products and value accumulation each use d coordinates across query heads. The ideal causal pair-product work is"}</Prose>

<div className="neural-equation"><MathBlock>{"4Bd\\frac{T(T+1)}2=2BdT(T+1)."}</MathBlock></div>

<Prose>{"After T retained positions, one new query's pair products cost 4Bd(T+1), plus its projections. The history-dependent work is linear for that new query but sums quadratically across full-attention prefill. Actual kernels may process padded tiles or additional masked products."}</Prose>

<Prose>{"At T = 32768, d = 4096, k = 1024 and B = 1, one layer's prompt projections use 2,748,779,069,440 operations; ideal pair products use 8,796,361,457,664. These are per prompt, not per token. Biases, normalization, softmax, recurrence, FFNs and implementation overhead were excluded. Fused attention and selective scan libraries may change utilization and data movement without changing these equations. Measure time-to-first-token, decoding, peak memory and concurrency on the actual backend rather than converting operation counts into invented seconds."}</Prose>

<H2>{"7. Why are experts a separate choice from memory?"}</H2>

<Prose>{"Attention selected information from earlier positions. What does selecting an expert select instead?"}</Prose>

<Prose>{"Begin with one complete gated FFN before drawing a router or a bank of experts."}</Prose>

<HybridSwiGluDrawing />

<Prose>{"The normalized vector [1, 2] is a constructed FFN example. In the first drawing both input coordinates feed both projection branches: Wg and Wu produce gate [1, −2] and up [3, 1]. In the second drawing only the gate branch passes through SiLU; each activated gate meets the matching up coordinate at ×, and these products are the hidden vector. In the third, Wd combines both hidden coordinates into each output coordinate. The table after the drawings gives the same values with more decimal places. No history is stored by this operation. In the residual layer of §2, its output is added to u."}</Prose>

<div className="neural-equation"><MathBlock>{"F_e(x)=W_{\\mathrm{down},e}\\left[\\operatorname{SiLU}(W_{\\mathrm{gate},e}x)\\odot W_{\\mathrm{up},e}x\\right]."}</MathBlock></div>

<Prose>{"For model width d and hidden width f, gate and up are f×d, down is d×f. Ignoring biases, three matrices contribute 3df entries per expert. Counting just two matrices misses the gating branch."}</Prose>

<H3>{"Trace every router probability"}</H3>

<Prose>{"Which experts execute for this current token vector? Change one expert's score, or the number k of selected experts."}</Prose>

<HybridRouterScoreFlow />

<Prose>{"The first drawing repeats the score → exp → shared sum → individual division route from §1, now for four expert scores rather than three stored records. A router produces these four compatibility scores. The starting scores log 4, log 2, 0, 0 have masses 4, 2, 1, 1 and full probabilities 0.5, 0.25, 0.125, 0.125. Top-2 selects E₀ and E₁, the two largest weights; white rings mark the selected experts in the drawing. The four expert outputs, listed after the investigation, are [2, −1], [0, 3], [−2, 0] and [1, 1]. Their selected contributions sum to [1, 0.25]."}</Prose>

<div className="neural-equation"><MathBlock>{"p=\\operatorname{softmax}(r(x)),\\qquad z(x)=\\sum_{e\\in\\operatorname{TopK}(p)}p_eF_e(x)."}</MathBlock></div>

<Prose>{"The inspected Jamba implementation keeps these full-softmax probabilities after selection. Changing an unselected score changes the denominator and can therefore change selected weights before the selected set changes. Top-k ties use the explicitly stated lower-ID convention in this teaching implementation; another device's "}<code>{"topk"}</code>{" need not choose the same tied order."}</Prose>

<Prose>{"Does changing an unselected expert's output have the same effect? The investigation below also lets you change k and the rule that weights the selected outputs. Its cyan cells are each expert's output; a white outline marks a selected expert, whose output is multiplied by its weight into the violet cells, and dashed grey rows are not used."}</Prose>

<HybridRouterValueFlow />

<Prose>{"It is a genuine null when scores and selection stay fixed, because that output does not enter the sum. Selected vector coordinates can also cancel, so a zero output does not by itself imply that no expert executed."}</Prose>

<Prose>{"What happens if selected probabilities are renormalized? Switch the selected-weight rule in the investigation above."}</Prose>

<Prose>{"Dividing the selected probabilities by the selected mass 0.75 instead gives [4/3, 1/3]. This is a deliberately different operator, not a repair inferred from the words “top-2”. Selecting all four makes their mass 1 and the two rules coincide. Match the actual checkpoint's rule. The result sentence always gives both rules' outputs side by side; Reset restores the starting outputs, k = 2 and the full-probability rule."}</Prose>

<H3>{"Deeper: stored capacity is different from active work"}</H3>

<Prose>{"Where are the unselected experts' weights during this token's computation?"}</Prose>

<HybridExpertBankDrawing />

<Prose>{"Their gate/up/down matrices remain stored even when they do not execute for this token. Other tokens in the batch can activate them. Routing may require dispatch, weight movement or communication; expert balancing, capacity and training gradients are developed in the "}<a href={"/learn-code/mixture-of-experts-transformers-moe/moe_study.py"}>{"complete MoE program"}</a>{"."}</Prose>

<Prose>{"Using d = 4096, f = 14336, 16 dense FFNs, and 16 expert FFNs with 16 experts each gives:"}</Prose>

<HybridFlowTable caption={"Jamba-v0.1 feed-forward parameters, excluding biases, routers and mixers"} headings={["FFN quantity", "Calculation", "Parameters"]} rows={[["One SwiGLU expert", "3df", "176,160,768"], ["All stored FFN matrices", "(16 + 16 × 16) 3df", "47,915,728,896"], ["FFN matrices active for one token", "(16 + 16 × 2) 3df", "8,455,716,864"], ["Hypothetical 32 dense FFNs", "32 × 3df", "5,637,144,576"]]} />

<Prose>{"Stored FFN entries are 8.5 times the hypothetical all-dense pool; active entries are 1.5 times it. These scoped counts help explain the approximately 52B total and 12B active parameters of Jamba-v0.1. Sparse selection limits executed work while retaining a larger parameter pool; it does not erase unselected weights or make the capacity free."}</Prose>

<Prose>{"The complete scalar mechanisms program brings together the memory read, byte accounting, stable softmax and selected-expert mixture. "}<code>{"route"}</code>{" returns the full probabilities, selected indices, retained weights and vector sum separately; its "}<code>{"renormalize"}</code>{" argument explicitly changes the convention. The byte calculation uses integer products and separately counts K/V, recurrent state and short history. Its direct entry point writes an example-results file in the program's directory; importing its functions does not run that writer."}</Prose>

<HybridFlowProgram file="hybrid_mechanisms.py" />

<H2>{"8. What changes when the release or numerical format changes?"}</H2>

<Prose>{"We have separated request state and active FFN work. Which of those facts may be reused for a different checkpoint?"}</Prose>

<Prose>{"Keep the release's actual dimensions separate from its family's name."}</Prose>

<HybridFlowTable caption={"Jamba releases and their dimensions"} headings={["Release", "Approximate total / active parameters", "Depth and width", "Architectural scope"]} rows={[["Jamba-v0.1", "52B / 12B", "32 layers, width 4096", "First base release; 4 attention layers"], ["Jamba-1.5 Mini", "52B / 12B", "Same size family", "Updated instruction-tuned successor"], ["Jamba-1.5 Large", "398B / 94B", "72 layers, width 8192", "9 attention layers; 64 query heads and 8 K/V heads"]]} />

<Prose>{"The larger model is not the 32-layer budget with a new name. "}<a href={"https://arxiv.org/html/2408.12570v1#S2"}>{"Jamba-1.5 §2"}</a>{" describes its configurations and the authors' tested choice to keep Mamba-1 after comparing Mamba-2 hybrids. A newer mixer was not automatically better in that combination."}</Prose>

<H3>{"Weight-storage precision and activation range solve different problems"}</H3>

<Prose>{"Does storing expert weights in int8 make every computation and request buffer int8?"}</Prose>

<HybridPrecisionDrawing />

<Prose>{"The first route stores selected FFN weight tiles as integers and reconstructs their scaled values inside the compute kernel. ExpertsInt8 uses dequantization for BF16 computation; it does not make the entire model a uniform-int8 network. Approximately 52B weights at two bytes each already mean 104 billion bytes before caches and workspaces. A discussion of fitting such a model in a single 80 GB device depends on the actual quantization/​allocation method, not only the active-parameter count."}</Prose>

<Prose>{"The second route concerns activations. FP16's largest finite magnitude is 65504; BF16 has a much wider exponent range but fewer fraction bits. Switching activation dtype can therefore overflow a computation that was finite in BF16. The "}<a href={"https://arxiv.org/html/2408.12570v1#S3.SS2"}>{"1.5 report §3.2"}</a>{" describes a small mean-squared activation penalty to adapt training to the serving constraint. For α times the average of n squared activation entries, its local derivative is 2αu/n. The complete training derivative includes how u depends on parameters. This is a source-scoped engineering choice, not a universal coefficient or clipping rule for every hybrid."}</Prose>

<Prose>{"Pretraining → a stage emphasizing long documents → mixed-skill/long-context post-training changes what the model learns. A maximum context field or enough memory to allocate its cache does not establish reliable reasoning across the entire context. Current model-card identifiers, parameter layouts, normalization placement, routing convention and kernel support must be checked against the exact chosen revision."}</Prose>

<Prose>{"The "}<a href={"https://huggingface.co/ai21labs/AI21-Jamba-Mini-1.7"}>{"Mini 1.7 card"}</a>{" describes 256K context and instruction/grounding updates. Its repository title and example identifier order differ, so resolve the actual ID before copying a deployment command. Its stated BF16 multi-GPU requirements and reported capabilities are model-card claims, not results from the small experiment we now turn to."}</Prose>

<H2>{"9. Can we follow an actual learned hybrid from its input to a prediction?"}</H2>

<Prose>{"The coefficients so far were constructed. From here on the lesson uses a measured handwriting study whose saved weights and complete results can be inspected."}</Prose>

<Prose>{"An eight-point spatial pen path is the whole model input. Choose a saved model and a validation row, and see what it predicts."}</Prose>

<HybridStudySelectionFlow />

<Prose>{"The "}<a href={"https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits"}>{"UCI PenDigits dataset"}</a>{" contains traces from 44 writers, released as eight spatially resampled (x, y) points and a digit label. The samples are approximately regular along distance travelled, not regular time intervals. Direction arrows show point order; neither elapsed seconds, pressure nor pen lifts were recorded. Its 7494 development rows come from 30 writers; its 3498 assessment rows come from 14 different writers."}</Prose>

<Prose>{"All 10992 released coordinate sequences are distinct. Seed 181 selects 1000 fitting and 300 validation rows, balanced across ten labels, from the development file; 6194 development rows remain unused. All 3498 official assessment rows remain. Fit/validation are row selections from the development writers, not a new writer-disjoint split; the official assessment writer separation is distinct."}</Prose>

<H3>{"Turn the actual coordinates into model features"}</H3>

<Prose>{"What does changing one point change before any memory operation runs? Move one point and run the frozen MAM-37 model again."}</Prose>

<HybridStrokeEditFlow />

<Prose>{"The grey dashed path is the unedited row, kept as a reference while the current path changes. Row 2970 is labelled 1; an edited path receives no invented ground-truth label. Each later investigation starts again from the unedited row 2970 and the MAM-37 model, so an edit here does not carry into them."}</Prose>

<Prose>{"How does a point become an embedding vector? Choose a point and one of the sixteen embedding coordinates."}</Prose>

<HybridEmbeddingFlow />

<Prose>{"Divide x and y by 50 and subtract 1, putting them in [−1, 1]. Add the global zero-based position tag t/7 and its square. This fixed transformation learns nothing from held-out rows. Each learned embedding row multiplies all four features and adds its bias; the drawing shows the chosen row's four coefficients, every product and the bias, not just one highlighted coefficient."}</Prose>

<div className="neural-equation"><MathBlock>{"f_t=[x_t/50-1,\\;y_t/50-1,\\;t/7,\\;(t/7)^2],\\qquad h_t=W_{\\mathrm{embed}}f_t+b_{\\mathrm{embed}}."}</MathBlock></div>

<Prose>{"The position denominator stays 7 for a partial prefix or resumed suffix. Restarting t at a chunk boundary changes the input basis even when all caches were correctly preserved."}</Prose>

<H3>{"Compose the complete small network"}</H3>

<Prose>{"Where do those sixteen embedding coordinates go next?"}</Prose>

<HybridStudyArchitectureDrawing />

<Prose>{"Every neural candidate has three causal layers, each with the two residual additions of §2, a final RMSNorm, and a ten-row classifier at the last position. M is a selective mixer with 16 channels, state width 4 and causal convolution width 3; A is one 16-coordinate attention head. Every layer's dense SwiGLU has hidden width 32. M0 and M2 in MAM each own their H and projected history; A1 owns growing K/V. The default model has no trained experts: routing in §7 was a separate controlled scalar/vector investigation."}</Prose>

<Prose>{"The tiny mixer omits Jamba's expansion and low-rank timestep factorization; the tiny attention has one head rather than GQA. All candidates use the same global position tags. These deliberate choices make each operation inspectable. They prevent this model from being a miniature performance benchmark for a released language model."}</Prose>

<Prose>{"Which values actually enter the two residual additions? Choose a point, a layer and a coordinate."}</Prose>

<HybridLayerTraceFlow />

<Prose>{"The drawing is the residual layer of §2 with the saved model's numbers for one coordinate: the input, its normalized value, the mixer output, u = x + mixer, the second normalized value, the FFN output and u + FFN. A normalized coordinate depends on the whole vector's RMS. An FFN coordinate also depends on all its incoming vector terms; showing one coordinate does not turn the layer into sixteen independent scalar classifiers."}</Prose>

<Prose>{"How is one trained selective cell assembled? Choose a selective layer, a channel, a state coordinate and a point."}</Prose>

<HybridStateCellFlow />

<Prose>{"The drawing is the state-cell circuit of §3 with the saved model's numbers: Δ, the learned rate A, the retention factor, the old and retained cell, u, B, the write and the new cell. The table after the result lists the causal window that produced u, all four cells of the channel’s read contraction, and its read and gate. Only layers 0 and 2 of MAM are selective; layer 1 is attention and has no H cell."}</Prose>

<Prose>{"What can a trained attention query read at this point? Choose the query point, a stored position to highlight and a coordinate."}</Prose>

<HybridAttentionCellFlow />

<Prose>{"In the attention layer, every permitted stored key row contributes a full 16-coordinate dot product divided by "}<InlineMath>{"\\sqrt{16}=4"}</InlineMath>{", then a normalized weight and a value-coordinate contribution. The current point is included; a future point is absent. The highlighted coordinate is one product in the full score, not the whole score. The complete selected stored K/V row remains inspectable through the prefix-cache view in §10."}</Prose>

<Prose>{"How do these contextualized coordinates become a digit decision? Choose a readout point and a classifier row."}</Prose>

<HybridClassifierFlow />

<Prose>{"The final normalized 16-coordinate vector meets every coefficient in the selected classifier row and its learned bias. This produces one logit: a real-valued score, not yet a probability. All ten scores participate in one softmax denominator. Selecting a different row does not retrain the model. Earlier-point logits show its intermediate computation, but training supervised only point 8, so they are not calibrated guarantees about partial-stroke recognition."}</Prose>

<H3>{"Implement the composition from scratch, using ordinary tensor tools"}</H3>

<Prose>{"The complete "}<code>{"stroke_models.py"}</code>{" uses "}<code>{"nn.Linear"}</code>{" and registered parameters for learned projections, a per-channel convolution kernel, explicit selective tensor updates, explicit masked attention, RMSNorm and both residual additions. "}<code>{"SelectiveMixer.step"}</code>{" follows the retain/write/read/gate operands drawn in §3. Its returned pair is (state, projected history). "}<code>{"AttentionMixer.step"}</code>{" returns (K, V); "}<code>{"Layer.step"}</code>{" composes a mixer with the correctly retained u+FFN path. "}<code>{"StrokeModel.positioned"}</code>{" creates the four-feature input basis, and its classifier reads the final normalized vector."}</Prose>

<HybridFlowProgram file="stroke_models.py" />

<Prose>{""}<code>{"SelectiveMixer.forward"}</code>{" deliberately loops over positions to expose the state contract; an optimized scan can compute the same affine dependencies with a different schedule. "}<code>{"AttentionMixer.forward"}</code>{" uses a triangular future mask; "}<code>{"step"}</code>{" appends K/V and reads the complete permitted prefix. This small reference uses repeated concatenation for the attention bank, which can copy old data. A production cache may preallocate or page memory while preserving the same model/​position/​request identity contract. Changing allocation must preserve the same step outputs and owned prefix-cache values."}</Prose>

<Prose>{"The dense channel route first computes its second RMSNorm, projects 64 coordinates split into 32 gate and 32 up values, multiplies SiLU(gate)×up, and projects those 32 hidden values back to 16. Its output is added to the intermediate u. The learned projections and parameters remain ordinary PyTorch objects, so autograd, state dictionaries and Adam can operate on the explicitly implemented mechanism."}</Prose>

<Prose>{"All six predeclared runs used 80 epochs, batches 100, Adam learning rate 0.003, gradient-norm clipping 1 and the same batch-permutation sequence from seed 491. Each fit chooses its earliest lowest-validation-cross-entropy epoch, not lowest validation error count. Four neural patterns at seed 37, the second MAM seed 73 and a 170-parameter flattened linear model are all reported. Matching depth is not matching capacity."}</Prose>

<div className="neural-equation"><MathBlock>{"\\mathcal L=-\\frac1m\\sum_{i=1}^{m}\\log\\operatorname{softmax}(z_i)_{y_i}."}</MathBlock></div>

<Prose>{"In a directory containing the companion data, arrays and programs, run "}<code>{"python stroke_models.py"}</code>{" to read the saved report without training. "}<code>{"python stroke_models.py --train"}</code>{" reproduces all six fits. The reported study used CPU PyTorch 2.14.0 and NumPy 2.3.5; no foundation-model weights or CUDA kernels were required. The raw data files, saved NPZ arrays and provenance notes are included so that this reproduction can be run."}</Prose>

<H3>{"Keep the measured results, including the reversals"}</H3>

<Prose>{"Did the hybrid actually win this comparison?"}</Prose>

<HybridTrainingHistoriesDrawing />

<Prose>{"The plots use all 480 measured validation-history rows with no smoothing. Hollow points mark the chosen epochs; the table lists every fit's error counts. MMM has the fewest validation classification errors, while AAA has the fewest assessment errors. MAM is not the overall winner. Its two seeds differ. MAM and AMM also differ despite equal parameter count, showing that arrangement can change fitted behavior."}</Prose>

<Prose>{"These measured runs support a limited conclusion: the learned sequence models can recognize these eight-point paths, and mixer arrangement affects this controlled study. They do not establish language-model retrieval capacity, long-context inference throughput or a universally superior hybrid ratio. Validation cross-entropy can improve through confidence changes without changing error count. A few confident mistakes can also increase it sharply; keep both measures."}</Prose>

<Prose>{"The complete inspection program uses the same saved weights and exposes the intermediate arrays, full logits, class probabilities and cache interventions. It explicitly maps raw data rows to the native trace instead of importing a ready-made hybrid network."}</Prose>

<HybridFlowProgram file="inspect_stroke.py" />

<Prose>{"For validation row 2452, run "}<code>{"python inspect_stroke.py --row 2452 --break-at 3 --mode carry"}</code>{", then use "}<code>{"--mode convolution-reset"}</code>{". This switches from row 2970 to validation row 2452, a digit 0. The uninterrupted probability for 0 is approximately 0.997078. Clearing its history changes intermediate logits by about 9.0302877 while its final class remains 0. We now use that difference to study request correctness rather than equating a correct label with an equivalent computation."}</Prose>

<H2>{"10. What must survive when a request resumes or branches?"}</H2>

<Prose>{"The complete model has now produced a real prefix. Which objects must accompany its next point?"}</Prose>

<Prose>{"Inspect the carried prefix of each layer before applying any intervention. Choose a layer and the boundary."}</Prose>

<HybridPrefixCacheFlow />

<Prose>{"At boundary 3, each M layer stores 16×4=64 H values and 16×2=32 previous projected inputs. The A layer stores three 16-coordinate keys and three 16-coordinate values, 96 values. MAM therefore carries 288 values in these tensors. This is the program's minimal previous-two history layout, different from the four reserved slots counted for Jamba-v0.1 in §5."}</Prose>

<Prose>{"A request state comprises every layer's required tensors and the next logical position. Those tensors depend on the prefix, model weights, layer and input basis. They are not a global scratch buffer interchangeable between users."}</Prose>

<Prose>{"Does a resumed run with the complete carried prefix reproduce the uninterrupted function? The investigation below stops row 2970 after a boundary, lets you damage what the cloned prefix carries, and resumes. For each digit, the violet bar is the uninterrupted probability and the white outline the branch's; a full bar is probability 1."}</Prose>

<HybridContinuationFlow />

<Prose>{"The full and current branch probability vectors are both drawn. Each point's maximum absolute logit difference is shown; comparing only the final winning class would miss numeric changes. An empty prefix before point 1 and an empty suffix after point 8 are true null boundaries: an intervention cannot affect already-produced outputs without recomputation."}</Prose>

<Prose>{"On the 300 validation sequences, the five neural models had a maximum full-versus-stream output discrepancy of approximately "}<InlineMath>{"1.26\\times10^{-5}"}</InlineMath>{" in float32. A two-sequence float64 MAM check gave output discrepancy "}<InlineMath>{"1.42\\times10^{-14}"}</InlineMath>{" and parameter-gradient discrepancy below "}<InlineMath>{"3.1\\times10^{-15}"}</InlineMath>{". These checks belong to this small model; they are not a precision promise for arbitrary release kernels."}</Prose>

<Prose>{"Which past object caused a changed computation? Tick one fault at a time in the investigation above."}</Prose>

<Prose>{"At boundary 3, clearing only the K/V of row 2970 changes MAM-37's uninterrupted class 1 to branch class 2. Clearing only the short history leaves H in place but changes the next transformed input. Clearing the recurrent pair removes both H and its history. Ticked faults apply together, so untick one before testing the next on its own."}</Prose>

<Prose>{"Can correct tensors still give a wrong continuation if the position index is restarted? Tick “Restart position at 0” on its own."}</Prose>

<Prose>{"The fourth point must use global index 3, producing tags 3/7 and 9/49. Restarting its index at 0 changes its embedding. The local input basis, not just tensor shape, belongs to the request contract."}</Prose>

<H3>{"Own a request, then fork its prefix"}</H3>

<Prose>{"What happens if two users arrive interleaved or a single prefix produces two continuations?"}</Prose>

<HybridRequestForkDrawing />

<Prose>{"Each branch owns independent H/history/K/V tensor storage while sharing frozen model weights. Appending to one branch must not mutate the other's starting point. Explicitly keeping a prefix snapshot also enables rewind. K/V appends can be reversed by truncating appended rows; recurrent updates can lose information through selective writes, decay and finite precision, so their rewind uses a saved state or prefix recomputation."}</Prose>

<Prose>{"What does a deliberately wrong request identity do to this same input? Tick “Borrow another prefix” in the investigation above."}</Prose>

<Prose>{"The donor is the other validation row's prefix at the same boundary. The current request keeps its own suffix. Compatible shapes do not make that donor the same prefix. This intervention is a diagnostic identity error, not a cache optimization."}</Prose>

<H3>{"Add an explicit request-state adapter"}</H3>

<Prose>{""}<code>{"StrokeModel.stream"}</code>{" updates the cache list it is given and assumes a nonempty chunk. A safe caller must own that list, validate inputs and avoid calling its stack operation with an empty suffix. The following program wraps that same model in request continuation, snapshot, fork and restore operations."}</Prose>

<HybridFlowProgram file="hybrid_cache_tools.py" />

<Prose>{""}<code>{"StrokeRequest"}</code>{" binds the architecture and parameter bytes, a nonempty request ID, batch size and the fixed eight-point feature basis. Before appending, it checks every batch row's finite normalized coordinates, dtype/device, shape and remaining global positions. It validates every cache pair against the current layer kind and offset. It then streams into deep-cloned state and commits only if both output and new state are finite. A failed input or failed computation leaves the original request untouched. An empty chunk returns a B×0×10 tensor and preserves its offset, instead of reaching "}<code>{"torch.stack([])"}</code>{"."}</Prose>

<Prose>{""}<code>{"snapshot"}</code>{" clones each tensor and records a prefix digest. Its public cache property returns another copy: frozen metadata alone would not make tensor storage immutable. "}<code>{"restore"}</code>{" validates request/​model/​basis/​batch/​offset, checks the actual prefix and clones the stored tensors before replacing the request's state. "}<code>{"fork"}</code>{" deep-copies state and prefix points into a distinct branch identity. Both branches share evaluated weights. Changing those weights or evaluation state mid-request is rejected."}</Prose>

<Prose>{"This is a validated sequential adapter for the taught small 8-point model, not a concurrent multi-user serving manager, an authentication scheme or a format for any released Jamba cache class. Its snapshots are trusted in-process objects; editing private storage or constructing forged snapshots is outside the public returned-copy contract. The identity fingerprint binds pattern and parameter bytes; backend/source revisions must be recorded separately when that distinction affects the serving contract."}</Prose>

<Prose>{"Running the program's no-training main demonstrates same-input full/chunk agreement, branch isolation, rewind and an empty suffix. Complementary checks cover all five saved causal models, two simultaneous rows, boundary 0/8, wrong identities/​shapes/​dtypes and atomic failures. For a production service, paging, allocation groups, scheduling, precision and prefix-reuse rules need their own implementation. The "}<a href={"https://docs.vllm.ai/en/latest/design/hybrid_kv_cache_manager/"}>{"vLLM design"}</a>{" explains those distinctions and marks some Mamba prefix support as work in progress; check actual installed support rather than assuming a design document means the optimization is available."}</Prose>

<Prose>{"Each investigation in §9 and §10 keeps its own settings and has its own reset, so changing one never alters another. Each loads its saved model only when you reach it, checks the model's identity and tensor shapes before running it, and keeps your settings if loading fails rather than substituting another model."}</Prose>

<H2>{"11. How do other hybrids change the information routes?"}</H2>

<Prose>{"We have now distinguished state updates, addressing, routing and request ownership. A different hybrid family can change one of these routes rather than merely changing Jamba's name. Jamba composes its routes serially: a later operation receives an earlier operation's output."}</Prose>

<HybridAlternativeRoutesDrawing part="serial" />

<H3>{"Reuse parameters at several depth positions: Zamba and Zamba2"}</H3>

<Prose>{"One shared module can be invoked at several depths, each time on a different current input."}</Prose>

<HybridAlternativeRoutesDrawing part="shared" />

<Prose>{""}<a href={"https://arxiv.org/html/2405.16712v1"}>{"Zamba"}</a>{" repeatedly invokes a shared attention/MLP module along a Mamba backbone. The module receives the current residual representation concatenated with the original input embedding. “Shared” describes reused parameters across depth; it does not mean attention sees only every sixth input token. Every invocation still performs its operation."}</Prose>

<Prose>{"Could shared projection weights alone justify sharing its computed keys?"}</Prose>

<HybridSharedWeightsDrawing />

<Prose>{"The drawn identity projection sends [1, 0] to [1, 0] and [0, 1] to [0, 1]. Those are different keys despite identical weights. Reusing one invocation's bank for the other changes the function unless the architecture explicitly defines that sharing during training and inference. The "}<a href={"https://huggingface.co/Zyphra/Zamba2-7B"}>{"Zamba2 card"}</a>{" adds Mamba-2, two alternating shared blocks, depth-specific low-rank adapters and RoPE in shared attention. Check which parameter and cache contracts are actually tied."}</Prose>

<H3>{"Bound direct reads with a window: Griffin and Samba"}</H3>

<Prose>{"With a window of three positions, a query reads only the three newest rows directly."}</Prose>

<HybridAlternativeRoutesDrawing part="window" />

<Prose>{"The fixed-window investigation in §5 shows why "}<a href={"/learn/path/full-curriculum/long-context-sequence-models-transformer-xl-griffin-perceiver?module=deep-learning-fundamentals"}>{"Griffin"}</a>{" and "}<a href={"https://arxiv.org/html/2406.07522v1"}>{"Samba"}</a>{" can limit direct attention storage. Griffin combines a gated linear recurrence with local attention; Samba combines Mamba, sliding-window attention and separate FFNs. Outside the window, information must be carried through state or later representations. “Can continue processing” differs from “can recover every arbitrary distant detail.” Their reported generalization/​passkey experiments have specific data and training conditions."}</Prose>

<H3>{"Fuse branches within a layer: Hymba"}</H3>

<Prose>{"In a parallel layer the same input feeds both branches."}</Prose>

<HybridAlternativeRoutesDrawing part="parallel" />

<Prose>{"Serial composition feeds a first operation's transformed representation into a later operation. "}<a href={"https://arxiv.org/html/2411.13676v1"}>{"Hymba"}</a>{" instead sends the same layer input to parallel attention and SSM branches, normalizes/rescales the results, then combines them. It also explicitly uses local/global attention, cross-layer K/V sharing and learned prefix meta tokens. Those tokens provide learned initialization, not newly retrieved external facts. Parallel fusion, weight tying and explicit cache sharing are three separate choices."}</Prose>

<H3>{"Deeper: a different memory update can change the hybrid itself"}</H3>

<Prose>{"Recent significant examples extend the information-route vocabulary. "}<a href={"https://research.nvidia.com/labs/adlr/nemotronh/"}>{"Nemotron-H"}</a>{" uses Mamba-2/attention/MLP layouts. The "}<a href={"https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct"}>{"Qwen3-Next-80B-A3B card"}</a>{" specifies Gated DeltaNet, gated attention and MoE; its linear/full-attention layout and active expert counts belong to that release, not the Jamba-v0.1 configuration. "}<a href={"https://arxiv.org/html/2510.26692v1"}>{"Kimi Linear"}</a>{" combines three KDA layers with an MLA layer in its described repeating layout. Our stored Mamba arrays are not numerical oracles for any of these different operators."}</Prose>

<Prose>{"Why does a fine-grained forgetting gate need a precise position in a matrix-memory update?"}</Prose>

<HybridDiagonalOrderDrawing />

<Prose>{"S has key-feature rows and value-coordinate columns. A unit key k reads kᵀS; a rank-one correction changes the state toward a message v. A diagonal forgetting gate scales feature rows unequally. In this example, k = [1/√2, 1/√2], v = [2, −1], β = 0.5 and gate coefficients [0.25, 0.75]. Applying the correction to the forgotten state gives a different old-state transition from forgetting after the correction. Both comparison paths add the exact same new write βkvᵀ; the maximum cell difference is 0.5."}</Prose>

<div className="neural-equation"><MathBlock>{"S_{\\mathrm{new}}=(I-\\beta kk^\\top)\\operatorname{diag}(\\alpha)S+\\beta kv^\\top."}</MathBlock></div>

<Prose>{"A scalar gate αI commutes with the correction, while a general unequal diagonal gate does not. Changing the order in code can therefore silently implement a different model. This is the specific old-state order in the inspected KDA treatment, not an instruction to replace every earlier DeltaNet implementation. The "}<a href={"/learn/path/full-curriculum/sparse-linear-attention-variants?module=deep-learning-fundamentals"}>{"linear-attention update lesson"}</a>{" teaches the underlying associative/delta memory; "}<a href={"/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals"}>{"MLA"}</a>{" covers the remaining attention branch."}</Prose>

<Prose>{""}<a href={"https://www.ibm.com/granite/docs/models/granite4-0"}>{"Granite 4.0 documentation"}</a>{" also distinguishes hybrid dense, hybrid MoE and traditional models. Organization/family names do not determine every member's mixer. The useful research question is which information update and read each concrete architecture defines, followed by matched actual evaluation conditions—not a family-name quality ranking."}</Prose>

<H2>{"12. How would you decide whether a hybrid helps your workload?"}</H2>

<Prose>{"The real classifier and differing architectures give us mechanisms, not a universal deployment winner. Which experiment would test the information your application needs?"}</Prose>

<HybridApplicationInterventionsDrawing />

<Prose>{"For incident reports, hold the symptom narrative fixed and change only a part number; ask for that component and its evidence location. Then keep identifiers fixed and change the order of a diagnosis and later correction; ask for the currently supported conclusion. Add near-matching distractors and absent-evidence questions. These isolate address-sensitive retrieval, evidence integration and an appropriate no-evidence response rather than treating all long-document questions as one task."}</Prose>

<Prose>{"For scientific notebooks, distinguish an early parameter setting from the later superseding value and cite the relevant record. Include unrelated experiments that reuse the same parameter name. For handwriting, compare changes to an early turn with changes to the closing stroke under fixed frozen weights. These are applications to investigate: the small digit study did not measure language-model notebook reasoning. Exact auditable identifiers and quantities may be better served by external structured retrieval or a database rather than unaided neural regeneration."}</Prose>

<Prose>{"Define answer correctness, citation accuracy, conflicts and absence before evaluating. Independently vary prompt length, evidence position, number of relevant records and distractor similarity. A verbatim passkey is one useful ability, not a complete document-reasoning evaluation. Compare with a simpler model or retrieval baseline under the resource constraint you actually care about."}</Prose>

<H3>{"Use the ordinary released-model library route deliberately"}</H3>

<Prose>{"The complete deployment program handles the checkpoint/model revision, tokenizer, prompt, generated-token accounting and CUDA resource assumptions separately from the scratch model."}</Prose>

<HybridFlowProgram file="deployment_example.py" />

<Prose>{"Its "}<code>{"AutoTokenizer"}</code>{" and model/generation calls select the release's implemented normalization, expert dispatch and cache classes. The scratch PenDigits network uses ordinary tensor tools to expose its own mechanism; it cannot validate arbitrary foundation-model outputs. The large-model program downloads released weights and has not been run here; it needs suitable model storage, CUDA and kernels. Verify a resolvable exact ID/revision, actual optional kernel path, chosen dtypes/quantization and backend support before interpreting it as a working deployment for your hardware."}</Prose>

<Prose>{"Record GPU model/count, software revisions, precision, batching, cold versus warm load, input/output lengths and sampling settings. Measure time to first token, per-token decoding time, total latency, peak memory and concurrent requests while meeting a latency limit. Equal total parameters, active parameters, training tokens and serving cost are different comparisons. No invented relative-compute curve replaces those measurements."}</Prose>

<Prose>{"For fine-tuning, inspect the actual module names before selecting adapter targets. Attention projections, recurrent input/timestep/output projections and FFNs offer different adaptation routes. Attention-only adaptation is a valid restricted experiment; broader targets cost more and need held-out comparisons, including long-context retention. There is no universal rule that a recurrent branch needs twice the learning rate or a special clipping threshold. The useful decision sequence is: what information must survive → which operation exposes its route → which allocation/work grows → whether the serving state is correct → whether task improvement justifies the total cost."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"13. Practice, independent reproduction and the next question"}</H2>

<Prose>{"Attempt the changed cases below before opening their hints or solutions. They test whether you can carry the mechanism to new inputs instead of memorizing the examples. Questions 1–6 practise the core computation; 7–11 extend the architectural and engineering decisions."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. An identical summary, a different answer"}</H3>

<Prose>{"With "}<InlineMath>{"\\lambda=1/3"}</InlineMath>{", do the value streams "}<InlineMath>{"[9,0,4]"}</InlineMath>{" and "}<InlineMath>{"[0,6,3]"}</InlineMath>{" end at the same summary state? The keys are A, B, C in that order. For query A, use attention weights proportional to "}<InlineMath>{"[3,1,1]"}</InlineMath>{". Compute both summaries and both attention reads, and explain what this proves."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Unroll the numerator to "}<InlineMath>{"\\tfrac19v_1+\\tfrac13v_2+v_3"}</InlineMath>{". The normalizer is the same for streams of equal length."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Both numerators are 5: "}<InlineMath>{"9/9+0+4=5"}</InlineMath>{" and "}<InlineMath>{"0+6/3+3=5"}</InlineMath>{". Both normalizers are "}<InlineMath>{"1/9+1/3+1=13/9"}</InlineMath>{", so both summaries are "}<InlineMath>{"45/13\\approx3.4615"}</InlineMath>{". The attention reads are "}<InlineMath>{"(27+0+4)/5=6.2"}</InlineMath>{" and "}<InlineMath>{"(0+6+3)/5=1.8"}</InlineMath>{". This summary cannot distinguish the two histories; separately keyed values can. Neither attention read equals its label-A value, and the example does not prove that every recurrent state has this collision."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A different cache budget"}</H3>

<Prose>{"A model has 40 layers, five of them full attention. It serves three concurrent requests, stores eight K/V heads of width 128 in one-byte FP8, and has processed 393,216 positions per request. Calculate the K/V storage in bytes and in GiB. Then double only the sequence length. Which other model information would be needed to calculate the total request state?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Multiply requests, attention layers, positions, the two banks, K/V heads, head width and bytes per scalar; divide by "}<InlineMath>{"2^{30}"}</InlineMath>{" for GiB."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The count is "}<InlineMath>{"3\\cdot5\\cdot393216\\cdot2\\cdot8\\cdot128\\cdot1=12{,}079{,}595{,}520"}</InlineMath>{" bytes, exactly 11.25 GiB. Doubling the length doubles K/V to 22.5 GiB. The 35 selective layers' expanded-channel and state dimensions, the history layout and their dtypes are needed for the remaining persistent state. Allocator overhead, weights and temporary memory are separate concerns."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Repair the residual"}</H3>

<Prose>{"An implementation computes "}<InlineMath>{"u=x+\\mathrm{Mix}(\\mathrm{Norm}(x))"}</InlineMath>{" correctly but returns "}<InlineMath>{"x_{\\mathrm{next}}=\\mathrm{Mix}(\\mathrm{Norm}(x))+\\mathrm{FFN}(\\mathrm{Norm}(u))"}</InlineMath>{". For a two-coordinate example with "}<InlineMath>{"x=[1,-2]"}</InlineMath>{", mixer output "}<InlineMath>{"[0.5,1]"}</InlineMath>{" and FFN output "}<InlineMath>{"[-1,3]"}</InlineMath>{", compare its result with the intended two-residual layer and name the missing path."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Write u first, then the intended second addition."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"First "}<InlineMath>{"u=[1.5,-1]"}</InlineMath>{". The intended output is "}<InlineMath>{"u+\\mathrm{FFN}=[0.5,2]"}</InlineMath>{". The implementation returns "}<InlineMath>{"[0.5,1]+[-1,3]=[-0.5,4]"}</InlineMath>{". The difference is exactly "}<InlineMath>{"x=[1,-2]"}</InlineMath>{": the first bypass no longer reaches the output directly, so x influences the result only through the mixer and the FFN's input."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Where did the missing probability mass go?"}</H3>

<Prose>{"Four router probabilities are "}<InlineMath>{"[0.45,0.35,0.15,0.05]"}</InlineMath>{". The two selected experts output "}<InlineMath>{"[4,0]"}</InlineMath>{" and "}<InlineMath>{"[0,-6]"}</InlineMath>{". Compute the full-probability mixture and the renormalized mixture. If only the third expert's output changes, which mixture changes?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The selected mass is 0.8. Selection and score computation are held fixed."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Full probabilities give "}<InlineMath>{"0.45[4,0]+0.35[0,-6]=[1.8,-2.1]"}</InlineMath>{". Renormalized weights are 0.5625 and 0.4375, giving "}<InlineMath>{"[2.25,-2.625]"}</InlineMath>{". Neither changes when only an unselected expert's output changes, since that output is not part of the mixture. Changing its router score is different and can change the full-probability weights even before the selection changes."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A correct final label hides a cache bug"}</H3>

<Prose>{"To save memory, a teammate keeps only the two most recent rows of an attention layer's K/V bank whenever a request is paused, then resumes. On their test input the final predicted class is unchanged, so they conclude the truncation is safe. Give a concrete verification strategy, and give one case in which this truncation genuinely changes nothing."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compare numeric outputs at every resumed position under the same weights and inputs. When does the bank hold no more than two rows?"}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Run the uninterrupted sequence and the truncated-then-resumed sequence on several inputs and pause points, and compare all logits at every position after the pause, not only the final class. Any logit or probability difference shows the two computations differ, even when the argmax agrees. The truncation is a genuine null when the pause comes after at most two positions: the bank then holds no more than two rows, so nothing is removed. That null case does not justify truncating a longer full-attention bank."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Choose without looking at the assessment answers"}</H3>

<Prose>{"Two candidate models have validation cross-entropies 0.12 and 0.15; their assessment error counts are 50 and 30. Your declared selection rule was lowest validation cross-entropy. Which candidate is selected, and what do you do with the second candidate's better assessment count?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Separate an honest report from a new selection decision."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Select the first candidate under the declared rule. Report both assessment results as part of the planned comparison, including the reversal. Do not relabel the second as the validation-selected winner. If the reversal motivates a new selection rule or training experiment, develop it using development evidence and evaluate the resulting decision with an independent assessment protocol."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Shared weights do not guarantee shared keys"}</H3>

<Prose>{"A shared key projection "}<InlineMath>{"W=\\begin{bmatrix}1&1\\\\0&2\\end{bmatrix}"}</InlineMath>{" has no bias. The same token reaches it at depth 3 with representation "}<InlineMath>{"[2,0]"}</InlineMath>{" and at depth 9 with "}<InlineMath>{"[1,1]"}</InlineMath>{". Compute both keys and their scores against the query "}<InlineMath>{"[0,1]"}</InlineMath>{". Can one invocation reuse the other's stored key without changing its computation? What extra design would make cache sharing legitimate?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Apply W to each representation before arguing from parameter identity."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The keys are "}<InlineMath>{"W[2,0]^\\top=[2,0]"}</InlineMath>{" and "}<InlineMath>{"W[1,1]^\\top=[2,2]"}</InlineMath>{". Against "}<InlineMath>{"[0,1]"}</InlineMath>{" they score 0 and 2, so substituting one key for the other changes that invocation's scores and weights. Sharing is legitimate only if the architecture defines both layers to read a key bank produced by one designated layer, and uses that rule in training and inference; tying the projection weights alone is a different contract."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Active weights and stored weights"}</H3>

<Prose>{"A toy network has eight FFN positions. Four are dense; four have four experts and select two. Each SwiGLU expert has model width 16 and intermediate width 32. Calculate total FFN parameters, active FFN parameters for one token, and the corresponding all-dense total."}</Prose>

<details><summary>Hint</summary>

<Prose>{"One expert has three matrices, each with "}<InlineMath>{"16\\cdot32"}</InlineMath>{" entries."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"One expert has 1,536 parameters. Stored FFN parameters are "}<InlineMath>{"(4+4\\cdot4)1536=30,720"}</InlineMath>{". Active FFN parameters are "}<InlineMath>{"(4+4\\cdot2)1536=18,432"}</InlineMath>{". Eight dense FFNs have 12,288. Sparse selection increases the parameter pool while limiting, rather than eliminating, extra work. Router and mixer parameters are excluded."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Window the attention"}</H3>

<Prose>{"Two attention layers are stacked, each with a sliding window of 512 positions that includes the current one, and the model has no recurrent layer. Can information from 900 positions before the current query reach it? What is the largest distance two such layers can relay, and how many rows does each layer keep per K/V head?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"In one layer a query reads itself and the 511 positions before it. A second layer can read a position that has already read further back."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Yes, in principle. In the first layer, position t − 400 can read position t − 900, a distance of 500, within 511. In the second layer, position t can read the first layer's output at t − 400. Two layers relay at most 2 × 511 = 1022 positions back, and L such layers at most 511L. Each layer keeps at most 512 rows per K/V head whatever the sequence length. A reachable route is not a guarantee: each relay must actually carry the needed detail, and the storage bound says nothing about accurate recall."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Design a useful hybrid experiment"}</H3>

<Prose>{"A team wants a model to answer questions about a long service configuration file. The key "}<code>{"timeout"}</code>{" is set to 30 in section 3 and overridden to 45 in section 31; a similar key "}<code>{"timeout_ms"}</code>{" is set to 500 in section 12; the key "}<code>{"retry_limit"}</code>{" is never set. Design three test items that separate exact retrieval, combining evidence across the file and recognising absence, and name the measurements needed to decide whether a hybrid helps."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Change one factor per item and keep everything else fixed. Decide in advance which answer each item expects."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Retrieval: change only the override in section 31, for example to 60, and ask for the effective timeout; the expected answer must follow the edit, and "}<code>{"timeout_ms"}</code>{" is a near-matching distractor that must not be returned. Combination: swap sections 3 and 31 under a stated last-setting-wins rule; the expected answer changes from 45 to 30, so a model that only finds a matching key cannot pass. Absence: ask for "}<code>{"retry_limit"}</code>{"; the expected answer is that it is not set, with no invented default. Score answer correctness and the cited section, then measure time to first token, decoding time, total latency, peak memory and concurrency on a recorded model, software and hardware configuration, and compare with a simpler model or a configuration parser under the same constraints."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. Branch a request without aliasing its state"}</H3>

<Prose>{"A three-layer hybrid has the pattern A, M, A with 32 model coordinates. Each A layer stores one K/V head of width 32; the M layer has 32 channels and state width 8 and keeps two previous projected inputs. After six points the request is forked into three branches. How many cached values must each branch own, which objects may the branches share, and how would you rewind one branch to four points?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Count K and V for each attention layer separately from H and history. Assigning a tensor reference is not a copy of its storage."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Each A layer holds 6 × 32 keys and 6 × 32 values, 384 values, so the two A layers hold 768. The M layer holds 32 × 8 = 256 state values and 32 × 2 = 64 history values, 320 in all. Each branch therefore owns 1088 cached values in its own storage, 3264 for the three branches, plus its own processed points and offset. The frozen model weights may be shared. To rewind a branch to four points, truncate both K/V banks to four rows, but restore H and the history from a snapshot taken after point four or recompute the prefix: deleting rows cannot undo a recurrent update. Before restoring, check the model identity, input basis, batch size, offset and prefix digest, and leave the branch unchanged if any check fails."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H3>{"Foundations: two complementary explanations"}</H3>

<ul><li>{""}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/queries-keys-values.html"}>{"Dive into Deep Learning: queries, keys and values"}</a>{". Read the record/query example, then map its weighted read to §1. It offers a second route to the intuition behind addressing before the matrix equation."}</li><li>{""}<a href={"https://ageron.github.io/homlp/HOMLP_Appendix_E.pdf"}>{"Aurélien Géron: state-space models appendix"}</a>{". The author-hosted appendix builds the linear state-space foundation and explains the selective Mamba components near pages 29–33. Pair it with §3's actual state cells and with the linked full SSM lesson. This free appendix complements the attention treatment; it does not validate the local handwriting experiment."}</li></ul></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H3>{"References and other ways to learn"}</H3>

<ul><li>{""}<strong>{"Architecture and evidence:"}</strong>{" "}<a href={"https://arxiv.org/html/2403.19887v1"}>{"Lieber et al., Jamba"}</a>{". Start with §2 and the actual release shape in §3; then read the ratio, format-following and normalization investigations in §6. The authors distinguish measured behavior from their induction-head hypothesis."}</li><li>{""}<strong>{"Scale and serving:"}</strong>{" "}<a href={"https://arxiv.org/html/2408.12570v1"}>{"Jamba-1.5 technical report"}</a>{". §§2–3 explain the larger configuration, ExpertsInt8 and activation-range issue; §§5–6 explain training stages and evaluation. Read the hardware and output-length conditions beside throughput figures."}</li><li>{""}<strong>{"Implementation reference:"}</strong>{" "}<a href={"https://huggingface.co/docs/transformers/model_doc/jamba"}>{"Hugging Face Jamba documentation"}</a>{" and "}<a href={"https://github.com/huggingface/transformers/blob/main/src/transformers/models/jamba/modeling_jamba.py"}>{"model source"}</a>{". Follow the two residual additions, normalized timestep/B/C features, selected router weights and distinct cache operations. Names and kernel APIs can change between revisions."}</li><li>{""}<strong>{"Data and independent reproduction:"}</strong>{" "}<a href={"https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits"}>{"UCI PenDigits"}</a>{", by E. Alpaydin and F. Alimoglu, "}<a href={"https://doi.org/10.24432/C5MG6K"}>{"DOI"}</a>{". The dataset's names file explains spatial resampling and the writer-disjoint official assessment set. The accompanying files keep the attribution and the CC BY 4.0 source license."}</li><li>{""}<strong>{"A guided video course:"}</strong>{" "}<a href={"https://www.deeplearning.ai/courses/build-long-context-ai-apps-with-jamba/"}>{"Build Long-Context AI Apps with Jamba"}</a>{", DeepLearning.AI with AI21, taught by Chen Wang and Chen Almagor. Its course listing describes nine video lessons on architecture, document prompting, tool calling and context/RAG applications; the videos and notebooks themselves were not reviewed. Use it for an application-oriented second explanation; access and hosted APIs may require an account."}</li><li>{""}<strong>{"Alternative design explanations:"}</strong>{" "}<a href={"https://www.zyphra.com/our-work/the-zyphra-training-cookbook"}>{"Zyphra's training cookbook"}</a>{" explains the rationale for shared blocks; pair it with "}<a href={"https://arxiv.org/html/2405.16712v1"}>{"Zamba"}</a>{" and the "}<a href={"https://huggingface.co/Zyphra/Zamba2-7B"}>{"Zamba2 card"}</a>{". "}<a href={"https://arxiv.org/html/2406.07522v1"}>{"Samba"}</a>{" and "}<a href={"https://arxiv.org/html/2411.13676v1"}>{"Hymba"}</a>{" expose different choices of locality and within-layer fusion."}</li><li>{""}<strong>{"Serving-state design:"}</strong>{" "}<a href={"https://docs.vllm.ai/en/latest/design/hybrid_kv_cache_manager/"}>{"vLLM hybrid KV cache manager"}</a>{". Useful after the cache investigation; it shows why allocator groups, padding and prefix-reuse rules cannot all be copied from a homogeneous attention stack."}</li><li>{""}<strong>{"Significant later architecture examples:"}</strong>{" "}<a href={"https://research.nvidia.com/labs/adlr/nemotronh/"}>{"Nemotron-H's official report"}</a>{" gives actual layout and evaluation conditions; "}<a href={"https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct"}>{"Qwen3-Next's official card"}</a>{" specifies its released Gated DeltaNet/gated-attention/MoE design; "}<a href={"https://arxiv.org/html/2510.26692v1"}>{"Kimi Linear"}</a>{", especially its architecture/update sections, gives the fine-grained KDA forgetting order. Read these after §11, keeping their operators and reported evidence separate from Jamba and the local arrays. "}<a href={"https://www.ibm.com/granite/docs/models/granite4-0"}>{"Granite 4.0's architecture table"}</a>{" illustrates why one family label is insufficient to infer every member's architecture."}</li></ul></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H3>{"Build and reproduce"}</H3>

<Prose>{"Keep the five complete programs together for the stated imports. "}<code>{"hybrid_mechanisms.py"}</code>{" runs the scalar memory/​storage/​router calculations without training. "}<code>{"stroke_models.py"}</code>{" defines the scratch model, data loader and optional training entry point; "}<code>{"inspect_stroke.py"}</code>{" reads its saved fits without refitting. "}<code>{"hybrid_cache_tools.py"}</code>{" imports that same model and validates same-input continuation, snapshot, fork and restore. "}<code>{"deployment_example.py"}</code>{" is the separate large-model library route; it downloads released weights and has not been run here."}</Prose>

<Prose>{"Use "}<code>{"pendigits.tra"}</code>{", "}<code>{"pendigits.tes"}</code>{" and "}<code>{"pendigits.names"}</code>{" with "}<code>{"data-provenance.md"}</code>{" for data attribution and selection details. "}<code>{"stroke-fits.npz"}</code>{" contains all six saved fits; "}<code>{"stroke-results.json"}</code>{" contains complete outcomes and histories, with the epochs and error counts of the reported runs. The "}<code>{"model-*.json"}</code>{" arrays used by the investigations are derived copies of the five neural fits, not replacements for the NPZ checkpoint. Read the files and measured-output claims before invoking a training entry point; training again is a new experiment."}</Prose>

<HybridFlowDownloads /></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>{"What to learn next"}</H3>

<Prose>{"The next topic in this module is "}<a href={"/learn/path/full-curriculum/titans-multi-memory-architecture?module=deep-learning-fundamentals"}>{"Titans: Multi-Memory Architecture"}</a>{". Carry forward the questions learned here: what each memory stores, what updates it, how a read is performed, and what must be preserved when processing the next part of a sequence."}</Prose></section>
  </div>,
};
