import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { AttentionTable, Equation } from '../../components/lesson-labs/SelfAttentionShared.jsx';
import { SelfAttentionFigure, SelfAttentionMessageLab, SelfAttentionMaskLab, SelfAttentionCachedLab, SelfAttentionOffsetLab, SelfAttentionTrajectoryLab, SelfAttentionSensitivityLab, SelfAttentionMixtureLab, SelfAttentionProgram } from '../../components/lesson-labs/SelfAttentionLabs.jsx';
export default {
 title: 'Self-Attention & Multi-Head Attention',
 readTime: '~100 min read + experiments and practice',
 hasIntegratedGuide: true,
 content: () => <div className="self-attention-lesson lesson-flow"><LessonIntro prerequisites="Vectors, weighted sums and learned linear maps. The lesson traces each new score, mask, shape and derivative locally." sections={[["1-give-each-position-a-way-to-ask-match-and-contribute","1. Give each position a way to ask, match and contribute"],["2-compute-one-complete-attention-head","2. Compute one complete attention head"],["3-decide-which-information-is-allowed-to-travel","3. Decide which information is allowed to travel"],["4-let-several-heads-form-different-mixtures","4. Let several heads form different mixtures"],["5-implement-the-operation-you-just-traced","5. Implement the operation you just traced"],["6-inspect-attention-on-real-recorded-movement","6. Inspect attention on real recorded movement"],["7-deeper-branch-why-the-scores-and-gradients-behave-this-way","7. Deeper branch: why the scores and gradients behave this way"],["8-deeper-branch-inspect-attention-without-inventing-a-story","8. Deeper branch: inspect attention without inventing a story"],["9-deeper-branch-computation-memory-and-choosing-an-implementation","9. Deeper branch: computation, memory and choosing an implementation"],["10-practice-investigate-and-explain","10. Practice, investigate and explain"],["continue-from-the-mechanism-to-a-complete-model","Continue from the mechanism to a complete model"],["references-and-another-way-to-learn","References and another way to learn"]]}>Separate who can communicate, how well a query matches a key, and what value actually travels.</LessonIntro>
<Prose opening="exploration">{"Move one part of the mechanism at a time and watch what changes. The first investigation separates matching a donor from mixing its information; later ones isolate legal access, head splitting, order and numerical scale."}</Prose>

<Prose>{"A point on a recorded hand movement tells you where the hand was at one moment. A word tells you something about a sentence. Neither necessarily tells you enough on its own. We need a way for each part of an input to gather useful information from other parts."}</Prose>

<Prose><strong>{"Self-attention lets each input position build a different mixture of information from the same input."}</strong>{" It learns how to choose that mixture. Multi-head attention runs several such mixing operations side by side, then combines their results."}</Prose>

<Prose>{"This is useful for contextual word representations, relationships between image patches, and interactions within a set of measurements. It also has a revealing limitation: if we give it points without their order, it cannot recover order merely by making the network larger. We will compute attention by hand, implement it, and inspect that limitation in an actual classifier of recorded hand trajectories."}</Prose>

<Prose opening="route">{"Follow sections 1–6 to understand the mechanism, build it and inspect a real classifier. Sections 7–9 develop gradients, interpretation and efficient exact computation without changing that foundation. Practice 1–4 exercises the core route; practice 5–8 extends it."}</Prose>

<Prose>{"You need to recognize a vector as a list of numbers, a matrix multiplication as weighted sums, and a learned linear layer as "}<code>{"x @ W + b"}</code>{". A batch is several examples processed together. If gradients are new, the first route only needs this idea: training adjusts parameters to reduce a loss; §7 shows the detailed derivatives. The earlier recurrent and attention lessons explain other ways to move information through a sequence. Here we make pairwise self-attention explicit."}</Prose>

<H2>{"1. Give each position a way to ask, match and contribute"}</H2>

<Prose>{"How can position A gather useful information from positions A, B and C? It needs a description of what it is looking for (a query), a description to match at each donor (a key), and the information that donor will contribute (a value). All three are numerical vectors produced by learned linear maps. A donor can be the receiver itself."}</Prose>

<Prose>{"Start with three short feature vectors: A=[1, 0, 0], B=[0, 1, 0], C=[0, 0, 1]. They only tell the three positions apart; they are not trained word embeddings. Each learned map below has three input coordinates and two output coordinates. Outline colours mark roles: cyan for inputs, amber for learned maps, violet for computed values. Inside the grids, pale amber fill means positive, pale blue means negative, and no fill means zero."}</Prose>

<SelfAttentionFigure kind="roles" />

<Prose>{"Follow one row: multiplying A=[1,0,0] by a map selects its first row. The query map returns [1,0], the key map returns [1,0], and the value map returns [2,0]. B selects the second row; C selects the third. The same input feeds three distinct learned routes, which is why matching features and contributed information can differ."}</Prose>

<AttentionTable caption={"The three roles of one position"} headers={[<>{"Role"}</>,<>{"Plain meaning"}</>,<>{"Used by"}</>]} rows={[[<>{"Query, "}<M>{"q"}</M></>,<>{"A description of what a receiving position is looking for"}</>,<>{"The receiver"}</>],[<>{"Key, "}<M>{"k"}</M></>,<>{"A description used to decide whether a donor matches that query"}</>,<>{"Each potential donor"}</>],[<>{"Value, "}<M>{"v"}</M></>,<>{"The information a donor contributes if it receives weight"}</>,<>{"Each potential donor"}</>]]} />

<Prose>{"A query is not a text question, and a key is not an identifier looked up in a dictionary. They are learned numerical representations. The query–key comparison produces a score. The values are the vectors that actually get mixed."}</Prose>

<Prose>{"The projection arrows create the vectors; they do not yet transfer information between positions. Next A will compare its query with all three keys, turn those matches into weights and mix the corresponding values. B and C repeat that process with their own queries."}</Prose>

<Prose>{"For a sequence of "}<M>{"L"}</M>{" positions, stack the input vectors as rows of a matrix "}<M>{"X"}</M>{". If each vector has "}<M>{"d"}</M>{" features, "}<M>{"X"}</M>{" has shape "}<M>{"L\\times d"}</M>{". Three linear maps produce"}</Prose>

<Equation>{"Q=XW_Q,\\qquad K=XW_K,\\qquad V=XW_V."}</Equation>

<Prose>{"For one head, "}<M>{"W_Q"}</M>{" and "}<M>{"W_K"}</M>{" each have shape "}<M>{"d\\times d_k"}</M>{"; "}<M>{"W_V"}</M>{" has shape "}<M>{"d\\times d_v"}</M>{". Consequently, query and key vectors have the same length "}<M>{"d_k"}</M>{", because we will take their dot product. Values may have a different length "}<M>{"d_v"}</M>{"."}</Prose>

<Prose>{"The word "}<strong>{"self"}</strong>{" says that the query, key and value maps all act on the same source "}<M>{"X"}</M>{". It does "}<strong>{"not"}</strong>{" say that "}<M>{"Q"}</M>{", "}<M>{"K"}</M>{" and "}<M>{"V"}</M>{" are equal. Their learned matrices are usually different. In "}<strong>{"cross-attention"}</strong>{", the receiving queries come from one source while the donor keys and values come from another. For example, a translation decoder can query representations of the input sentence. The earlier "}<a href={"/learn/path/full-curriculum/attention-mechanism-bahdanau-luong?module=deep-learning-fundamentals"}>{"Bahdanau/Luong attention lesson"}</a>{" develops that arrangement; the matching-and-mixing idea carries over."}</Prose>

<Prose>{"These numerical features do not automatically correspond to human labels such as “adjective head” or “motion-direction head.” Training may produce useful structure, but the name of a head is not a built-in fact about its parameters. We will examine what its weights can tell us in §8."}</Prose>

<H2>{"2. Compute one complete attention head"}</H2>

<Prose>{"The three learned routes gave us queries, keys and values. How do they become a contextual output? Keep the same A, B and C and trace four operations: compare, scale, normalize and mix."}</Prose>

<AttentionTable caption={"The vectors of the worked example"} headers={[<>{"Position"}</>,<>{"Query"}</>,<>{"Key"}</>,<>{"Value"}</>]} rows={[[<>{"A"}</>,<><M>{"[1,\\,0]"}</M></>,<><M>{"[1,\\,0]"}</M></>,<><M>{"[2,\\,0]"}</M></>],[<>{"B"}</>,<><M>{"[0,\\,1]"}</M></>,<><M>{"[0,\\,1]"}</M></>,<><M>{"[0,\\,2]"}</M></>],[<>{"C"}</>,<><M>{"[1,\\,1]"}</M></>,<><M>{"[1,\\,1]"}</M></>,<><M>{"[1,\\,1]"}</M></>]]} />

<Prose>{"Here each query happens to equal its own key. In a trained model they usually differ."}</Prose>

<H3>{"Compare: each receiver gets a row of scores"}</H3>

<Prose>{"Which keys match A’s query? Read each row from left to right: multiply matching coordinates, then add them into one score. The values wait on the right."}</Prose>

<SelfAttentionFigure kind="compare" />

<Prose>{"For receiver A, the dot products with keys A, B and C are "}<M>{"1, 0, 1"}</M>{". A dot product multiplies corresponding coordinates and adds them: "}<M>{"[1,0]\\cdot[1,1]=1\\cdot1+0\\cdot1=1"}</M>{"."}</Prose>

<Prose>{"Doing this for every receiver gives "}<M>{"QK^\\top"}</M>{":"}</Prose>

<Equation>{"QK^T=\n\\begin{bmatrix}\n1&0&1\\\\\n0&1&1\\\\\n1&1&2\n\\end{bmatrix}."}</Equation>

<Prose>{"Rows are "}<strong>{"receivers / queries"}</strong>{". Columns are "}<strong>{"donors / keys"}</strong>{". Cell "}<M>{"(A,C)"}</M>{" answers “how strongly does A's query match C's key?” It does not yet contain a probability. Scores may be negative, and a large vector norm can increase a dot product even without better angular alignment. This is why dot-product attention is not simply cosine similarity."}</Prose>

<H3>{"Scale: keep the score range manageable"}</H3>

<Prose>{"Divide by "}<M>{"\\sqrt{d_k}"}</M>{". Here "}<M>{"d_k=2"}</M>{", so A's scaled scores are approximately "}<M>{"[0.7071,\\,0,\\,0.7071]"}</M>{". We will derive the usual initialization argument in §7. For now, the scaling controls how sharply the next operation distinguishes the scores."}</Prose>

<H3>{"Normalize: turn one row into a distribution over donors"}</H3>

<Prose>{"How can three arbitrary scores share one unit of influence? Softmax exponentiates them into positive masses and divides each by their common total. The drawing uses A’s scaled scores from the preceding step."}</Prose>

<SelfAttentionFigure kind="normalize" />

<Prose>{"The bars are the positive masses 2.0281, 1 and 2.0281. Dividing each by their total, 5.0562, gives the weights 0.4011, 0.1978 and 0.4011. This shared denominator makes the weights compete: increasing one score also changes the other weights."}</Prose>

<Prose>{"For scores "}<M>{"s_1,\\ldots,s_L"}</M>{", softmax computes"}</Prose>

<Equation>{"a_j=\\frac{e^{s_j}}{\\sum_r e^{s_r}}."}</Equation>

<Prose>{"The weights are never negative and sum to one, as A's three weights do."}</Prose>

<Prose>{"Apply softmax separately to "}<strong>{"each row"}</strong>{":"}</Prose>

<Equation>{"A=\\operatorname{softmax}_{\\text{donors}}(QK^T/\\sqrt{d_k})\n\\approx\n\\begin{bmatrix}\n.4011&.1978&.4011\\\\\n.1978&.4011&.4011\\\\\n.2483&.2483&.5035\n\\end{bmatrix}."}</Equation>

<Prose>{"Every receiving position has one unit of weight to distribute. The whole matrix does not sum to one, and its columns need not sum to one. A source can receive high weight from many different queries."}</Prose>

<H3>{"Mix: use the weights on values"}</H3>

<Prose>{"Where does the weighted information land? The violet points are the three donor values, each listed with the weight A gives it. The white ring is the mixture. The violet line shows every place a weighted average of these values could land."}</Prose>

<SelfAttentionFigure kind="values" />

<Prose>{"Value A lies at [2,0], B at [0,2] and C at [1,1]. A’s mixture lies between them. The same weights multiply both coordinates of each value, so the result is one complete vector rather than a separate donor choice for each coordinate."}</Prose>

<Prose>{"The output at A is"}</Prose>

<Equation>{"z_A=.4011[2,0]+.1978[0,2]+.4011[1,1]\n\\approx[1.2033,.7967]."}</Equation>

<Prose>{"Perform all these weighted sums together with the matrix product "}<M>{"AV"}</M>{":"}</Prose>

<Equation>{"Z=AV\\approx\n\\begin{bmatrix}\n1.2033&.7967\\\\\n.7967&1.2033\\\\\n1&1\n\\end{bmatrix}."}</Equation>

<Prose>{"Now read the whole computation from top to bottom for all three receivers. Each row has its own scores, its own weights and its own mixture. The white outlines follow receiver A, which we just traced."}</Prose>

<SelfAttentionFigure kind="worked" />

<Prose>{"That is a full scaled dot-product attention head:"}</Prose>

<Equation>{"\\boxed{\\operatorname{Attention}(Q,K,V)\n=\\operatorname{softmax}(QK^T/\\sqrt{d_k})V.}"}</Equation>

<Prose>{"The output has one row per query and "}<M>{"d_v"}</M>{" columns. It has the same number of positions as the input in self-attention, but its feature width need not be the input width. "}<a href={"https://arxiv.org/pdf/1706.03762"}>{"Vaswani et al., §3.2"}</a>{" introduces this formula for the Transformer."}</Prose>

<Prose>{"There is a geometric interpretation worth keeping. Before any output projection, residual addition or attention dropout, each row of "}<M>{"AV"}</M>{" lies in the "}<strong>{"convex hull"}</strong>{" of its allowed value vectors: the line segment, triangle or higher-dimensional region reachable by nonnegative weights summing to one. Here all three values lie on the line "}<M>{"x+y=2"}</M>{", so every output stays on that segment. The C output is "}<M>{"[1,\\,1]"}</M>{" even though C gives itself more than half the weight: the symmetric contributions from A and B balance exactly. A distinctive heatmap need not imply a distinctive output vector."}</Prose>

<Prose>Can you change the match without changing what a donor sends, and change what it sends without changing the match? The first two sliders change the second coordinate of A’s query and of A’s key, and the weights react. The last slider changes the second coordinate of C’s value, in the drawing just above it. A’s query starts with a zero in its second coordinate, so at first the key slider has no effect: move the query slider first.</Prose>

<SelfAttentionMessageLab />

<H2>{"3. Decide which information is allowed to travel"}</H2>

<Prose>{"A high match score is irrelevant if that donor is illegal for the task. A "}<strong>{"mask"}</strong>{" records allowed query–key connections before normalization."}</Prose>

<H3>{"Causal attention: only the available prefix"}</H3>

<Prose>{"Suppose input positions are ordered A, B, C and each position will predict what comes next. A may use A; B may use A and B; C may use all three. The allowed-edge pattern is lower triangular, including its diagonal."}</Prose>

<Prose>{"Which donor information exists when B predicts the next position? Solid arrows are open edges into B. Crossed dashed arrows are blocked, so their donors get weight zero."}</Prose>

<SelfAttentionFigure kind="causal" />

<AttentionTable caption={"Which donors each receiver may read"} headers={[<>{"Receiver"}</>,<>{"Donor A"}</>,<>{"Donor B"}</>,<>{"Donor C"}</>]} rows={[[<>{"A"}</>,<>{"Allowed"}</>,<>{"Blocked"}</>,<>{"Blocked"}</>],[<>{"B"}</>,<>{"Allowed"}</>,<>{"Allowed"}</>,<>{"Blocked"}</>],[<>{"C"}</>,<>{"Allowed"}</>,<>{"Allowed"}</>,<>{"Allowed"}</>]]} />

<Prose>{"Set blocked scores to negative infinity, then normalize the remaining scores. For the worked example, the attention matrix becomes"}</Prose>

<Equation>{"A_{\\rm causal}\\approx\n\\begin{bmatrix}\n1&0&0\\\\\n.3302&.6698&0\\\\\n.2483&.2483&.5035\n\\end{bmatrix}."}</Equation>

<Prose>{"The outputs become "}<M>{"[2,\\,0]"}</M>{", "}<M>{"[0.6605,\\,1.3395]"}</M>{" and "}<M>{"[1,\\,1]"}</M>{". The second row is "}<strong>{"renormalized"}</strong>{" over two legal donors. Multiplying the old full-attention weights by zero at blocked positions would leave its weights summing to less than one and would compute a different operation."}</Prose>

<Prose>{"The diagonal is normally allowed because the current input token is already known. For next-token learning, the input and target arrays are shifted:"}</Prose>

<AttentionTable caption={"Inputs and targets, shifted by one position"} headers={[<>{"Query position"}</>,<>{"Input available at this position"}</>,<>{"Target scored here"}</>]} rows={[[<>{"0"}</>,<><code>{"we"}</code></>,<><code>{"study"}</code></>],[<>{"1"}</>,<><code>{"study"}</code></>,<><code>{"attention"}</code></>],[<>{"2"}</>,<><code>{"attention"}</code></>,<><code>{"<end>"}</code></>]]} />

<Prose>{"If the input at position 1 were allowed to read position 2, it would receive the very token it is asked to predict. A training loss could look excellent while measuring information leakage. The loss target, the allowed-key relation and the query's absolute position must agree."}</Prose>

<Prose>{"All query rows can be computed in parallel during full-sequence training because the correct prefix tokens are already in the batch and the mask blocks the future. Autoregressive generation still has a dependency between "}<strong>{"generated"}</strong>{" tokens: the next token must be chosen before it can become an input for the following step."}</Prose>

<Prose>To make a leak visible, use four positions A to D and keep B as the receiver. Its query is [0, 1]; the keys are [1, 0], [0, 1], [1, 1] and [0.5, −1]. A and B may send to B, and C stays blocked. Change D’s value: does B notice? Then open D’s edge and change the value again.</Prose>

<SelfAttentionMaskLab />

<H3>{"Padding: exclude dummy donors and dummy outputs"}</H3>

<Prose>{"Different-length examples are often padded to share a rectangular batch. A dummy position should not contribute as a key/value. Masking its key column removes it from other positions' mixtures."}</Prose>

<Prose>{"That does not automatically remove the dummy position as a "}<strong>{"query"}</strong>{". Its output may still be computed, but it must not enter a sequence average or a per-token loss. These are separate decisions:"}</Prose>

<AttentionTable caption={"Two decisions, two masks"} headers={[<>{"Decision"}</>,<>{"What it prevents"}</>]} rows={[[<>{"Key mask inside attention"}</>,<>{"Real receivers taking information from dummy donors"}</>],[<>{"Valid-query mask in pooling or loss"}</>,<>{"Dummy receiver outputs contributing to the task"}</>]]} />

<SelfAttentionFigure kind="padding" />

<Prose>{"Read the two exclusions separately. The crossed column keeps every receiver from reading the dummy input. The crossed output keeps the dummy receiver out of the mean. One mask cannot do both jobs."}</Prose>

<Prose>{"The classifier in §6 averages with "}<code>{"sum(valid * features) / sum(valid)"}</code>{". A plain mean would change the denominator when extra padding is added, even if padded key columns were correctly masked."}</Prose>

<Prose>{"Do not ask softmax to normalize a row with no legal keys: mathematically its denominator is zero. For nonempty examples, a simple implementation can allow padded queries to read the real keys, then discard those query outputs. Packed documents, empty records and combined causal/padding masks need a declared policy ensuring every computed query has a legal donor. A huge negative finite sentinel is not a general remedy: it can overflow in low precision, and an entirely masked row can accidentally turn into a uniform distribution. The program in §5 stops with an error when a query has no legal key."}</Prose>

<H3>{"Cached decoding: a rectangular mask needs positions"}</H3>

<Prose>{"While generating, a model can keep earlier keys and values in a "}<strong>{"KV cache"}</strong>{". Suppose the only new query is at absolute position 2 and cached keys correspond to positions "}<M>{"0,1,2"}</M>{". All three keys are legal. The one-row mask should be "}<code>{"[True, True, True]"}</code>{"."}</Prose>

<Prose>Use the three keys and values of the worked example as the cache, and keep the query vector [1, 1] fixed. Change only its position: which cached keys may it read?</Prose>

<SelfAttentionCachedLab />

<Prose>{"A top-left triangular mask of shape "}<M>{"1\\times3"}</M>{" is "}<code>{"[True, False, False]"}</code>{"; that belongs to a query at position 0, not position 2. With the values above, the correct result is "}<M>{"[1,\\,1]"}</M>{", while the top-left mask returns "}<M>{"[2,\\,0]"}</M>{"."}</Prose>

<Prose>{"The robust idea is explicit: "}<code>{"allowed[i,j] = key_position[j] <= query_position[i]"}</code>{", combined with padding or document boundaries as needed. Full-prefix and cached computations must use matching positions, the same parameters and evaluation behavior. The later GQA/MQA and MLA lessons change what is stored; the legality rule remains."}</Prose>

<H2>{"4. Let several heads form different mixtures"}</H2>

<Prose>{"One head creates one distribution over donors for each query. That same distribution mixes all value coordinates within the head. Sometimes it is useful to give different feature groups different distributions."}</Prose>

<Prose>Can two feature groups choose different donors? Take two positions, A=[1, 0] and B=[0, 1], and let the query and key maps copy their input. Read the drawing from top to bottom. The value map turns inputs into values. One head uses a single pair of weights for both value coordinates. Two heads each see one coordinate and form their own weights; their two results are joined, and the output map <M>{"W_O"}</M> combines them. Here that map copies the pair. Change A’s first coordinate, or switch the value map to zeros.</Prose>

<SelfAttentionFigure kind="heads" />

<Prose>{"For "}<M>{"H"}</M>{" heads, learn separate maps and compute"}</Prose>

<Equation>{"Z_h=\\operatorname{Attention}(XW_Q^{(h)},XW_K^{(h)},XW_V^{(h)}),\n\\qquad\nY=\\operatorname{Concat}(Z_1,\\ldots,Z_H)W_O."}</Equation>

<Prose>{"Concatenation places the head outputs beside each other along the feature axis. The output matrix "}<M>{"W_O"}</M>{" learns how to combine those features. It does not choose new donor weights. Equivalently, divide "}<M>{"W_O"}</M>{" into one block per head, project each head's result to the output space, and add those projected results."}</Prose>

<H3>{"Same parameter count does not mean the same operation"}</H3>

<Prose>{"At the first setting of the drawing, the single head has width two. Its first query gives scores [1/√2,0] and returns approximately [.6698,.3302]. Follow that row’s two numbers before comparing it with the split route."}</Prose>

<Prose>{"Split the same two coordinates into two heads of width one. Head 1 sees first-coordinate values "}<M>{"[1,\\,0]"}</M>{"; its first query gives scores "}<M>{"[1,\\,0]"}</M>{" and returns "}<M>{"0.7311"}</M>{". Head 2 sees second-coordinate values "}<M>{"[0,\\,1]"}</M>{"; its first query is zero, so both scores are zero and it returns "}<M>{"0.5"}</M>{". Concatenate to obtain "}<M>{"[0.7311,\\,0.5]"}</M>{"."}</Prose>

<Prose>{"The learned matrices can have the same total dimensions, yet changing where softmax is applied changes the computation. Multiple heads are not produced by slicing an already-computed single-head attention matrix. And their different outputs do not guarantee they will learn useful, distinct roles; that is an empirical question."}</Prose>

<H3>{"Follow the axes rather than memorizing a reshape"}</H3>

<Prose>{"For a common arrangement, choose "}<M>{"d_k=d_v=d/H"}</M>{" and return output width "}<M>{"d"}</M>{"."}</Prose>

<Prose>{"Use N for the number of examples in a batch, L for positions, d for model features and H for heads. The drawing shows one example with L=3, d=8 and H=2. Each entry names its position and feature, so you can follow where it goes."}</Prose>

<SelfAttentionFigure kind="split" />

<Prose>Cutting adds a head axis. It mixes neither examples nor positions: A1 to A4 go to head 1 and A5 to A8 to head 2. Each head mixes its own table, and joining puts every result back at its position, in the same feature order. The table lists the axes after each step, with the batch axis N in front.</Prose>

<AttentionTable caption={"Shapes from input to output"} headers={[<>{"Tensor"}</>,<>{"Shape"}</>,<>{"Interpretation"}</>]} rows={[[<><M>{"X"}</M></>,<><M>{"N\\times L\\times d"}</M></>,<>{"Batch, positions, input features"}</>],[<>{"Projected "}<M>{"Q"}</M>{", "}<M>{"K"}</M>{", "}<M>{"V"}</M></>,<><M>{"N\\times L\\times d"}</M></>,<>{"All heads' features beside each other"}</>],[<>{"After splitting heads"}</>,<><M>{"N\\times H\\times L\\times(d/H)"}</M></>,<>{"Separate position-by-feature table per head"}</>],[<>{"Scores and weights"}</>,<><M>{"N\\times H\\times L\\times L"}</M></>,<>{"Receiver–donor table per head"}</>],[<>{"Mixed values"}</>,<><M>{"N\\times H\\times L\\times(d/H)"}</M></>,<>{"Head output at each receiver"}</>],[<>{"Merged values"}</>,<><M>{"N\\times L\\times d"}</M></>,<>{"Heads concatenated in feature order"}</>],[<>{"After output map"}</>,<><M>{"N\\times L\\times d"}</M></>,<>{"Combined contextual representation"}</>]]} />

<Prose>{"For "}<M>{"N=2"}</M>{", "}<M>{"L=3"}</M>{", "}<M>{"d=8"}</M>{", "}<M>{"H=2"}</M>{", the score tensor is "}<M>{"2\\times2\\times3\\times3"}</M>{". A dot product contracts the final feature axis; it must not contract the batch or head axis. Transposing before flattening back is necessary to put each head's features at the correct position."}</Prose>

<Prose>{"With these equal-width choices and no biases, the four learned matrices contain "}<M>{"4d^2"}</M>{" parameters. At "}<M>{"d=24"}</M>{", that is "}<M>{"2304"}</M>{", whether we use one, two or another divisor of 24 heads. Increasing the number of heads holds the total width fixed and makes each head narrower. Keeping each head's width fixed while adding heads is a different experiment and increases parameters."}</Prose>

<Prose>{"More generally, with input width "}<M>{"d"}</M>{", output width "}<M>{"d_{\\rm out}"}</M>{", "}<M>{"H"}</M>{" heads, key width "}<M>{"d_k"}</M>{" and value width "}<M>{"d_v"}</M>{", the bias-free count is"}</Prose>

<Equation>{"dH(2d_k+d_v)+Hd_vd_{\\rm out}."}</Equation>

<Prose>{"Biases, if present, add their own output-coordinate counts. There is no rule that every architecture must use "}<M>{"d_k=d_v=d/H"}</M>{"; the familiar count follows from those specific choices."}</Prose>

<H2>{"5. Implement the operation you just traced"}</H2>

<Prose>{"The following program runs on a CPU with PyTorch. It deliberately materializes the attention matrix so that we can inspect it. The final comparison copies the same parameters into PyTorch's "}<code>{"MultiheadAttention"}</code>{"; it does not compare independently initialized models."}</Prose>

<Prose><code>{"nn.Linear"}</code>{" stores weights as "}<code>{"out_features × in_features"}</code>{" and applies their transpose internally. Our mathematical "}<M>{"W_Q"}</M>{" uses the opposite storage orientation. That difference explains the API layout; it does not change the map. We concatenate the stored query/key/value weights in the order PyTorch expects. We request per-head weights because averaging them would erase the distinction we are trying to inspect."}</Prose>

<Prose>{"Read the program in the same order as the drawing. "}<code>{"attention"}</code>{" forms receiver–donor scores, excludes forbidden edges, normalizes each row and multiplies the weights by values. "}<code>{"SelfAttention"}</code>{" holds the four learned maps. "}<code>{"split_heads"}</code>{" reshapes features into head groups, then swaps the position and head axes. After mixing, the reverse swap reunites the head features at their original position. The final tests use copied parameters so they compare the same operation."}</Prose>

<CodeBlock language={"python"} filename="multi_head_attention.py">{"import math\nimport torch\nfrom torch import nn\n\n\ndef attention(query, key, value, allowed=None):\n    # Last two axes: positions, features. True denotes an allowed edge.\n    scores = query @ key.transpose(-2, -1) / math.sqrt(query.shape[-1])\n    if allowed is not None:\n        if not allowed.any(dim=-1).all():\n            raise ValueError(\"Every query needs at least one allowed key\")\n        scores = scores.masked_fill(~allowed, -torch.inf)\n    weights = scores.softmax(dim=-1)\n    return weights @ value, weights\n\n\nclass SelfAttention(nn.Module):\n    def __init__(self, width, heads):\n        super().__init__()\n        if width % heads:\n            raise ValueError(\"width must be divisible by heads\")\n        self.width = width\n        self.heads = heads\n        self.head_width = width // heads\n        self.query = nn.Linear(width, width, bias=False)\n        self.key = nn.Linear(width, width, bias=False)\n        self.value = nn.Linear(width, width, bias=False)\n        self.output = nn.Linear(width, width, bias=False)\n\n    def split_heads(self, tensor):\n        batch, length, _ = tensor.shape\n        return tensor.reshape(\n            batch, length, self.heads, self.head_width\n        ).transpose(1, 2)\n\n    def forward(self, inputs, allowed=None):\n        query = self.split_heads(self.query(inputs))\n        key = self.split_heads(self.key(inputs))\n        value = self.split_heads(self.value(inputs))\n        values, weights = attention(query, key, value, allowed)\n        merged = values.transpose(1, 2).contiguous().reshape(inputs.shape)\n        return self.output(merged), weights\n\n\ntorch.manual_seed(19)\nmanual = SelfAttention(width=8, heads=2).double().eval()\nreference = nn.MultiheadAttention(\n    embed_dim=8, num_heads=2, bias=False,\n    dropout=0.0, batch_first=True\n).double().eval()\n\nwith torch.no_grad():\n    reference.in_proj_weight.copy_(torch.cat([\n        manual.query.weight, manual.key.weight, manual.value.weight\n    ]))\n    reference.out_proj.weight.copy_(manual.output.weight)\n\ninputs = torch.randn(2, 4, 8, dtype=torch.float64)\nallowed = torch.ones(4, 4, dtype=torch.bool).tril()\nours, our_weights = manual(inputs, allowed)\ntheirs, their_weights = reference(\n    inputs, inputs, inputs,\n    attn_mask=~allowed,  # MHA's True means blocked.\n    need_weights=True,\n    average_attn_weights=False\n)\nprint(ours.shape, our_weights.shape)\nprint(\"maximum output difference:\", (ours - theirs).abs().max().item())\nprint(torch.allclose(ours, theirs, atol=1e-12, rtol=1e-12))\nprint(torch.allclose(our_weights, their_weights, atol=1e-12, rtol=1e-12))\n\n# Equal outputs should also teach the same local learning direction.\nmanual.zero_grad(set_to_none=True)\nreference.zero_grad(set_to_none=True)\nleft = inputs.clone().requires_grad_()\nright = inputs.clone().requires_grad_()\nout_left, _ = manual(left, allowed)\nout_right, _ = reference(right, right, right, attn_mask=~allowed,\n                         need_weights=False)\nprobe = torch.linspace(-1., 1., out_left.numel(), dtype=left.dtype).reshape_as(out_left)\n(out_left * probe).sum().backward()\n(out_right * probe).sum().backward()\ntorch.testing.assert_close(left.grad, right.grad, atol=1e-11, rtol=1e-11)\npacked_gradient = torch.cat([manual.query.weight.grad,\n                             manual.key.weight.grad, manual.value.weight.grad])\ntorch.testing.assert_close(packed_gradient, reference.in_proj_weight.grad,\n                           atol=1e-11, rtol=1e-11)\ntorch.testing.assert_close(manual.output.weight.grad, reference.out_proj.weight.grad,\n                           atol=1e-11, rtol=1e-11)\nfor module in (manual, reference):\n    with torch.no_grad():\n        for parameter in module.parameters():\n            parameter.add_(parameter.grad, alpha=-.02)\nupdated, _ = reference(inputs, inputs, inputs, attn_mask=~allowed, need_weights=False)\ntorch.testing.assert_close(manual(inputs, allowed)[0], updated, atol=1e-11, rtol=1e-11)\nprint(\"input/parameter gradients and one equal update: True\")"}</CodeBlock>

<CodeBlock kind="output" filename="multi_head_attention-output.txt">{"torch.Size([2, 4, 8]) torch.Size([2, 2, 4, 4])\nmaximum output difference: 5.551115123125783e-17\nTrue\nTrue\ninput/parameter gradients and one equal update: True"}</CodeBlock>

<Prose>This output comes from Python 3.12.8 and PyTorch 2.6.0 on a CPU. The first line gives the output shape and the shape of the weights. The second says that the two implementations differ by rounding only. The two <code>True</code> lines compare the outputs and the weights of every head. Other backends may round differently.</Prose>

<Prose>The last line reports a check of learning. The program gives every output number a different importance, sends derivatives back through both implementations, and compares them for the inputs and for all four maps. It then takes one equal step of size 0.02 in both and compares the outputs again. The line is printed only if all of these agree.</Prose>

<Prose><strong>{"Take control:"}</strong>{" replace the triangle with a two-document block mask from practice 2 and change the probe. Keep at least one allowed key per query. "}<strong>{"Hint:"}</strong>{" a mask changes the derivative paths as well as the output. "}<strong>{"Solution:"}</strong>{" the same mapping must still pass; a value used only through forbidden edges receives no contribution from those queries. Do not treat equality of final class labels as a substitute for these operator checks."}</Prose>

<H3>{"Use a fused primitive when you need outputs rather than a full heatmap"}</H3>

<Prose>{"PyTorch's "}<code>{"scaled_dot_product_attention"}</code>{" computes the core operation from already-projected, already-split Q/K/V. It does not supply the learned projection matrices or merge heads for you."}</Prose>

<CodeBlock language={"python"} filename="cached_query_attention.py">{"import torch\nfrom torch import nn\nfrom torch.nn import functional as F\n\n\nclass AttentionCore(nn.Module):\n    def __init__(self, dropout_probability=0.1):\n        super().__init__()\n        self.dropout_probability = dropout_probability\n\n    def forward(self, query, key, value, allowed):\n        return F.scaled_dot_product_attention(\n            query, key, value,\n            attn_mask=allowed,  # Here True means allowed.\n            dropout_p=self.dropout_probability if self.training else 0.0,\n            is_causal=False    # The explicit mask defines the relation.\n        )\n\n\ncore = AttentionCore().eval()\nq = torch.tensor([[[[1.0, 1.0]]]])       # N=1, H=1, one query\nk = torch.tensor([[[[1., 0.], [0., 1.], [1., 1.]]]])\nv = torch.tensor([[[[2., 0.], [0., 2.], [1., 1.]]]])\nquery_positions = torch.tensor([2])\nkey_positions = torch.arange(3)\nallowed = key_positions[None, :] <= query_positions[:, None]\nwith torch.no_grad():\n    print(core(q, k, v, allowed))  # approximately [[[[1., 1.]]]]"}</CodeBlock>

<Prose>{"There are three distinct switches here. "}<code>{".eval()"}</code>{" changes module training behavior. "}<code>{"no_grad()"}</code>{" avoids building the gradient graph. Passing "}<code>{"dropout_p=0.0"}</code>{" disables dropout inside this functional attention call. The functional call applies the probability you pass even when a surrounding module is in evaluation mode. Causality also does not disappear during evaluation: we continue to enforce the task's legal-edge relation."}</Prose>

<Prose>{"The current SDPA API treats non-square "}<code>{"is_causal=True"}</code>{" as a top-left causal alignment. This is why the explicit-position example is safer to reason about than guessing what a rectangular triangle means. A boolean mask for this primitive means "}<strong>{"allowed"}</strong>{", whereas a boolean attention or key-padding mask for "}<code>{"MultiheadAttention"}</code>{" means "}<strong>{"blocked"}</strong>{". Consult the specific API rather than transferring a mask unchanged. "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html"}>{"PyTorch SDPA reference"}</a>{", "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html"}>{"MultiheadAttention reference"}</a>{"."}</Prose>

<H2>{"6. Inspect attention on real recorded movement"}</H2>

<Prose>{"Can a small model recognize the type of a hand movement from its measured points? Real data also shows us weights that nobody arranged to look sensible."}</Prose>

<Prose>{"The "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement dataset"}</a>{" contains 360 trajectories, each represented by 45 two-dimensional points sampled from a movement video. The 15 labels describe movement types such as horizontal swing, anticlockwise arc and clockwise arc. The coordinate pairs are normalized, and the points are ordered samples rather than exact timestamps. These are motion descriptors, not complete signs or sentences. The source metadata describes four performers and two sessions; it does not supply their identifiers with each row, so our split cannot test generalization to unseen performers or sessions."}</Prose>

<H3>{"Inspect the input before training"}</H3>

<Prose>{"One source row contains 90 coordinate values followed by a class. Reshape the first 90 as "}<M>{"45\\times2"}</M>{": "}<M>{"(x_1,y_1),\\ldots,(x_{45},y_{45})"}</M>{". Do not reshape them as 45 x-values followed by 45 y-values."}</Prose>

<Prose>The file holds <strong>330 different trajectories</strong>; 30 of its 360 rows are exact copies. We keep the first copy of each, after checking that copies carry the same label. Whole trajectories are then divided into 220 for training, 50 for validation and 60 for testing, with four test trajectories per class. The results file lists every row of each part. Removing copies stops one trajectory from appearing on both sides of the split, but rows from the same performer may still do so.</Prose>

<Prose>{"The only coordinate conversion is "}<M>{"2x-1"}</M>{", which maps the source's unit interval to "}<M>{"[-1,\\,1]"}</M>{". It does not estimate a statistic from the test data. We deliberately omit position information to isolate a limitation of the attention mechanism."}</Prose>

<H3>{"Build three set models and one order-sensitive reference"}</H3>

<Prose>How does a head become a movement classifier? Read the drawing from top to bottom. Every point passes through the same learned 2-to-24 map and tanh. Two attention heads mix the point features, and the side arrow adds the features from before the mixing back in. Averaging over points leaves 24 numbers, which a last learned map turns into fifteen class scores, called logits.</Prose>

<SelfAttentionFigure kind="pipeline" />

<Prose>{"Our first model applies the same "}<M>{"2\\to24"}</M>{" linear map and "}<M>{"\\tanh"}</M>{" to every point, averages the 45 feature vectors, and predicts one of 15 classes. This is a learned "}<strong>{"mean-pooling baseline"}</strong>{"."}</Prose>

<Prose>{"The attention versions use the same structure but insert either one or two attention heads. After attention, they add the mixed features to the original point features. This "}<strong>{"residual addition"}</strong>{" gives the classifier access to the original representation as well as the contextual change:"}</Prose>

<Equation>{"H=\\tanh(XW_{\\rm stem}+b_{\\rm stem}),\\quad\nU=H+\\operatorname{MHA}(H),\\quad\n\\text{logits}=\\operatorname{mean}_{\\text{rows}}(U)W_{\\rm cls}+b_{\\rm cls}."}</Equation>

<Prose>{"Here "}<M>{"X"}</M>{" contains the transformed coordinate pairs, and the biases are added to each applicable row. A "}<strong>{"logit"}</strong>{" is an unconstrained class score. A final softmax converts the 15 logits to class probabilities, and cross entropy penalizes low probability assigned to the true label."}</Prose>

<Prose>{"The last reference is an ordinary linear classifier on all 90 coordinates in their original order. It can attach a different weight to frame 1 and frame 45. It is useful precisely because it retains information our pooled set models discard. Transformer Block Architecture assembles a full block; this small attention classifier has no normalization layers, Transformer feed-forward sublayers or positional encodings."}</Prose>

<H3>{"Reproduce the complete run"}</H3>

<Prose>Download <a href="/learn-code/self-attention-multi-head-attention/trajectory_attention.py">the complete Python program</a>, <a href="/learn-code/self-attention-multi-head-attention/movement_libras.data">the data file</a> and <a href="/learn-code/self-attention-multi-head-attention/movement_libras.names">its description</a> into one folder. The program splits the data, trains all four models, chooses each checkpoint, reports every result and checks the worked examples of this lesson. It uses NumPy, PyTorch and scikit-learn. The output below comes from Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on a CPU and scikit-learn 1.7.2.</Prose>

<SelfAttentionProgram />

<CodeBlock language={"bash"} filename="run.sh">{"python trajectory_attention.py"}</CodeBlock>

<CodeBlock kind="output" filename="trajectory_attention-output.txt">{"mean-pooling 101 epoch 200 test 22 /60\nmean-pooling 102 epoch 81 test 10 /60\nmean-pooling 103 epoch 96 test 11 /60\nattention-1 101 epoch 198 test 27 /60\nattention-1 102 epoch 110 test 29 /60\nattention-1 103 epoch 191 test 30 /60\nattention-2 101 epoch 110 test 36 /60\nattention-2 102 epoch 59 test 28 /60\nattention-2 103 epoch 196 test 35 /60\nordered-linear 101 epoch 139 test 41 /60\nordered-linear 102 epoch 99 test 41 /60\nordered-linear 103 epoch 135 test 41 /60\nSaved movement-results.json and attention-model.json"}</CodeBlock>

<Prose>{"The training is deliberately small: full-batch Adam, learning rate "}<M>{".01"}</M>{", 200 epochs, and three seeds per model. An "}<strong>{"epoch"}</strong>{" here is one update using all 220 training trajectories. Each fit selects its checkpoint by validation macro F1, then lower validation cross entropy on a tie. Macro F1 computes a separate precision/recall balance for each class and averages those 15 class scores. The test is evaluated after that selection. All 12 runs are reported. The interactive drawings use the two-head model with seed 101, the first of the three seeds."}</Prose>

<Prose>{"In the program, the core training sequence is "}<code>{"zero_grad → forward → cross_entropy → backward → optimizer.step"}</code>{". Zeroing prevents the previous update's gradients from accumulating unintentionally. The validation calculation uses evaluation mode and no gradient graph, then saves a copy of the best parameter state. Evaluation does not train on validation or test examples. The program saves its results and the learned weights of one model. The drawings below use those weights to classify movements in your browser, without training."}</Prose>

<AttentionTable caption={"Twelve training runs on the same split"} headers={[<>{"Model"}</>,<>{"Parameters"}</>,<>{"Test correct for seeds 101 / 102 / 103, each out of 60"}</>,<>{"Test macro F1 for those seeds"}</>]} rows={[[<>{"Pointwise features + mean"}</>,<>{"447"}</>,<>{"22 / 10 / 11"}</>,<>{".361 / .145 / .138"}</>],[<>{"One attention head + residual + mean"}</>,<>{"2,751"}</>,<>{"27 / 29 / 30"}</>,<>{".424 / .471 / .486"}</>],[<>{"Two attention heads + residual + mean"}</>,<>{"2,751"}</>,<>{"36 / 28 / 35"}</>,<>{".556 / .442 / .577"}</>],[<>{"Ordered linear classifier"}</>,<>{"1,365"}</>,<>{"41 / 41 / 41"}</>,<>{".664 / .662 / .664"}</>]]} />

<Prose>{"The two-head model with seed 101 did best on validation after epoch 110. It classified 152 of 220 training, 30 of 50 validation and 36 of 60 test trajectories correctly. The saved results also hold every loss and learning curve."}</Prose>

<Prose>{"Attention helped relative to the smaller mean-pooling baseline in these runs, but adding a second head did not improve every seed. The order-sensitive linear model did best on this test. The comparison changes both inductive bias and, for some models, parameter count; it does not isolate a universal causal advantage of any architecture. Three seeds reflect initialization sensitivity on this fixed split, not three independent datasets. A larger search tuned against these displayed test results would need a new appropriate evaluation."}</Prose>

<H3>{"A wrong prediction that teaches something"}</H3>

<Prose>The drawing shows row 77 of the data file, labeled class 4, <strong>anticlockwise arc</strong>. The two-head model gives that class only 9.95% and gives class 5, <strong>clockwise arc</strong>, 81.11%. The mistake raises a question about the structure: can this model even tell in which direction the points were visited?</Prose>

<Prose>First look at what its heads read. As in a video picture, x is measured from the left and y from the top, so a larger y is lower. The hand rests near the start for more than 20 points. Then it rises, moves left and comes back down, which is an anticlockwise arc. Each donor disc grows with the weight it receives from the point inside the white ring. The bars below repeat the same weights in visit order, and a white triangle marks the reading point. Each head has its own scale, printed above its path. Move a point and watch both the weights and the class.</Prose>

<SelfAttentionTrajectoryLab />

<Prose>For point 23, head 1 gives 60% of its weight to the last point and almost nothing to the resting points. Head 2 spreads its weight over the rest and the first half of the sweep. A large weight is a large share of one mixture. Its effect also depends on the value vector and on the output map, so this is not yet an explanation of the class.</Prose>

<Prose>Does visit order change the answer when the model gets no position information? Keep every coordinate and reverse only the order. The white ring stays on the same place in the movement: point 41 of the recorded order is point 5 of the reversed order.</Prose>

<SelfAttentionTrajectoryLab kind="order" />

<Prose>The discs stay where they are and the bars appear in mirrored order: each weight travels with its point. The class probabilities do not move. The largest change in any class score is about <M>{"2.6\\times10^{-6}"}</M>, which is rounding.</Prose>

<Prose>Go back to the first drawing and press <strong>Recorded path</strong>, which undoes every point you moved. Set the point number to 23 and move its x from 0.642 to 0.36, leaving its y alone. That changes the set of points, not only their order. The clockwise-arc probability drops from 81.11% to 51.06%, and the anticlockwise-arc probability rises to 18.09%. The class stays the same, but the distribution changes a lot. Nobody recorded this edited movement, so it has no true class. The two experiments separate “the model ignores order” from “the model ignores its input.”</Prose>

<Prose>Does a dummy point really disappear from the calculation? Add up to five dummy points at (0.75, 0.75) to the recorded movement. One control keeps them out of the keys, the other keeps their outputs out of the mean, as the two masks in §3 require. The bars are the class probabilities with the dummies, and the white marks show the recorded movement alone. Find the settings that bring every bar back to its mark.</Prose>

<SelfAttentionTrajectoryLab kind="padding" />

<Prose>With five dummy points and neither mask, one class score moves by 2.2352. With both masks, every score returns to its value up to rounding. A point that we merely call padding is still a real input unless the calculation excludes it.</Prose>

<H3>{"Why the reversal result is guaranteed by the architecture"}</H3>

<Prose>{"The reversal experiment suggests a general rule. Here is the weight matrix from §2 before and after its three positions are reversed. Rows are receivers and columns are donors. Every weight moves with the two positions it connects; the outline follows one of them."}</Prose>

<SelfAttentionFigure kind="permutation" />

<Prose>{"A "}<strong>{"permutation"}</strong>{" reorders rows. Let "}<M>{"P"}</M>{" be the matrix that performs that reordering. Shared linear maps give "}<M>{"Q'=PQ"}</M>{", "}<M>{"K'=PK"}</M>{", "}<M>{"V'=PV"}</M>{". The score matrix becomes"}</Prose>

<Equation>{"Q'K'^T=PQK^TP^T."}</Equation>

<Prose>{"Row softmax reorders in the same way, so "}<M>{"A'=PAP^\\top"}</M>{". Therefore"}</Prose>

<Equation>{"Z'=A'V'=PAP^TPV=PAV=PZ."}</Equation>

<Prose>{"The output rows move with the input rows. This property is "}<strong>{"permutation equivariance"}</strong>{". Shared pointwise nonlinearities, head merging and residual addition preserve it. Taking the mean removes the row order entirely, giving "}<strong>{"permutation invariance"}</strong>{" of the final class scores."}</Prose>

<Prose>{"This proof assumes there is no position-dependent feature, fixed positional bias or unpermuted mask. A fixed causal mask changes the argument because it encodes an order-dependent relation. Our trajectory model has none of these, so the property holds exactly, up to rounding."}</Prose>

<Prose>{"Permutation invariance is desirable when the input truly is an unordered collection, such as a set of detected objects whose list order is arbitrary. It is a limitation when different visit orders carry different meanings. To represent motion direction, we can supply time/position information or another order-sensitive mechanism. We cannot repair missing information by interpreting a prettier heatmap. Positional Encodings, two lessons ahead, develops several ways to supply that information."}</Prose>

<H2>{"7. Deeper branch: why the scores and gradients behave this way"}</H2>

<Prose>{"The classifier showed what attention can represent. Now ask why its scores train reliably and how its gradients distribute credit. Return to the small worked example, where we can inspect those mechanisms without the classifier’s other layers."}</Prose>

<H3>{"The square-root scaling is an initialization argument"}</H3>

<Prose>{"Suppose each coordinate of "}<M>{"q"}</M>{" and "}<M>{"k"}</M>{" is independent, has mean zero and variance one. A product "}<M>{"q_rk_r"}</M>{" then has mean zero and variance one. If these products are independent across coordinates,"}</Prose>

<Equation>{"\\operatorname{Var}(q\\cdot k)\n=\\operatorname{Var}\\left(\\sum_{r=1}^{d_k}q_rk_r\\right)=d_k."}</Equation>

<Prose>{"Its typical magnitude therefore grows with "}<M>{"\\sqrt{d_k}"}</M>{". Dividing by that factor gives variance one under these assumptions. Without the division, merely increasing feature width tends to spread the initial scores further apart, making softmax more concentrated."}</Prose>

<Prose>{"This is a useful design argument, not a law about learned representations. Trained coordinates may be correlated or have different scales; normalization layers and projection weights also matter. The scale uses the "}<strong>{"per-head key width"}</strong>{", not the model width before splitting heads. Other designs can deliberately normalize queries and keys or learn a temperature, but they define a modified scoring function whose behavior should be tested. "}<a href="/learn/topic/early-fusion-multimodality-llama-4#4-when-scores-grow">{"Early Fusion Multimodality"}</a>{" shows why some models that mix pictures and text do this."}</Prose>

<Prose>{"For a distribution concentrated almost entirely on one donor, the softmax derivatives become small:"}</Prose>

<Equation>{"\\frac{\\partial a_j}{\\partial s_r}=a_j(\\mathbf1[j=r]-a_r)."}</Equation>

<Prose>{"As one probability tends to one and the rest tend to zero, all entries of this Jacobian tend to zero. The dominant probability's derivative does not stay large. At the other extreme, uniform attention can dilute a useful donor among many candidates. Neither sharp nor broad attention is automatically healthy; the task determines what needs to be distinguished."}</Prose>

<Prose>{"A two-donor row makes saturation easy to see. Its first probability is the sigmoid of the scaled score gap. Temperature T divides that gap once more: a larger T makes weights less concentrated, while a smaller positive T makes them sharper. The first slider sets the raw score gap, the second the key width whose square root divides it, and the third T. The second curve is the slope of the first. What happens to the slope when the gap is large?"}</Prose>

<SelfAttentionSensitivityLab />

<H3>{"Stable softmax changes the arithmetic, not the distribution"}</H3>

<Prose>{"Subtract the largest allowed score "}<M>{"m"}</M>{" before taking exponentials. The slider adds the same number to every score of receiver A. Which rows change?"}</Prose>

<SelfAttentionOffsetLab />

<Prose>{"Read each column downwards: the score, the score minus the largest one, the exponential of that difference, and the weight. A common offset changes only the first row."}</Prose>

<Equation>{"\\frac{e^{s_j-m}}{\\sum_r e^{s_r-m}}\n=\\frac{e^{s_j}}{\\sum_r e^{s_r}}."}</Equation>

<Prose>The common factor cancels. Every exponent is now zero or negative, so large finite scores no longer overflow. Adding 1000 to every score in A’s row changes its weights by about <M>{"1.4\\times10^{-15}"}</M> in double precision, which is rounding.</Prose>

<Prose>{"This stabilizes exponentiation. It cannot repair a dot product that already overflowed to infinity, invalid input values, or a row with no legal keys. The masking policy in §3 handles the last case. Standard softmax implementations normally perform stable normalization internally."}</Prose>

<H3>{"Differentiate the complete mixing operation"}</H3>

<Prose>{"How does an error at the mixture reach its donors? Switch temporarily to two scalar values 0 and 4, weights [.25,.75], and an incoming loss derivative of 1. The upper part of the drawing adds the weighted values. The lower part shares out the derivative: each donor gets one derivative for its value and one for its score."}</Prose>

<SelfAttentionFigure kind="gradient" />

<Prose>{"Focus on one receiver. Write "}<M>{"z=\\sum_j a_jv_j"}</M>{" and let "}<M>{"g=\\partial L/\\partial z"}</M>{" be the gradient arriving from later layers. If the weights were fixed, each value would receive the simple gradient"}</Prose>

<Equation>{"\\frac{\\partial L}{\\partial v_j}=a_jg."}</Equation>

<Prose>{"But the weights are learned too. Applying the softmax derivative gives"}</Prose>

<Equation>{"\\frac{\\partial L}{\\partial s_j}\n=a_j\\,g^T(v_j-z)."}</Equation>

<Prose>{"The term "}<M>{"v_j-z"}</M>{" compares a donor's value with the current mixture. Increasing that donor's score moves the mixture toward its value; the upstream gradient says whether that movement increases the loss."}</Prose>

<Prose>{"For receiver A of the worked example and an incoming gradient "}<M>{"g=[1,\\,-0.5]"}</M>{", the three score gradients are approximately"}</Prose>

<Equation>{"[.47933,-.35699,-.12234]."}</Equation>

<Prose>{"They sum to zero, as they must: adding a constant to all scores has no effect. Since "}<M>{"s_j=q^\\top k_j/\\sqrt{d_k}"}</M>{","}</Prose>

<Equation>{"\\frac{\\partial L}{\\partial q}\n=\\frac{1}{\\sqrt{d_k}}\\sum_j\n\\frac{\\partial L}{\\partial s_j}k_j,\n\\qquad\n\\frac{\\partial L}{\\partial k_j}\n=\\frac{1}{\\sqrt{d_k}}\n\\frac{\\partial L}{\\partial s_j}q."}</Equation>

<Prose>{"The query gradient in this example is approximately "}<M>{"[0.25243,\\,-0.33894]"}</M>{". The downloadable program in §6 compares this with automatic differentiation. For a whole attention matrix, donor keys and values accumulate gradients from "}<strong>{"all"}</strong>{" receivers that use them. Finally, because the same input feeds the query, key and value maps, the input gradient includes all three paths. Treating attention weights as fixed would omit two of those routes through the scores."}</Prose>

<Prose>{"A useful special case connects this to geometry. Hold the key collection fixed. If keys and values are identical and there is no score scaling, "}<M>{"z(q)=\\sum_j a_j(q)k_j"}</M>{" has Jacobian"}</Prose>

<Equation>{"\\frac{\\partial z}{\\partial q}\n=\\sum_j a_j k_jk_j^T-zz^T\n=\\operatorname{Cov}_{a}(k)."}</Equation>

<Prose>{"With score division by "}<M>{"\\sqrt{d_k}"}</M>{", multiply this covariance by "}<M>{"1/\\sqrt{d_k}"}</M>{". The formula follows by substituting "}<M>{"v_j=k_j"}</M>{" in the derivative above. Directions in which all keys have the same coordinate have zero weighted variance and cannot move the output along that direction by changing the query. This is a precise statement for this special case; independently learned value maps do not generally give the same covariance Jacobian. "}<a href={"https://www.d2l.ai/chapter_attention-mechanisms-and-transformers/queries-keys-values.html"}>{"D2L's Q/K/V chapter"}</a>{" develops attention pooling and poses this connection as a deeper exercise."}</Prose>

<H3>{"Low-rank scores do not imply low-rank attention weights"}</H3>

<Prose>{"Can a narrow score map guarantee a narrow weight matrix? Use a separate two-position matrix with score rows [0,0] and [0,1]. Its one nonzero column gives rank one. Softmax on each row gives the second matrix; compare its columns."}</Prose>

<SelfAttentionFigure kind="rank" />

<Prose><M>{"QK^\\top"}</M>{" has rank at most "}<M>{"d_k"}</M>{", which constrains the score matrix. Row softmax is nonlinear, so its output can have a higher rank. For example,"}</Prose>

<Equation>{"S=\\begin{bmatrix}0&0\\\\0&1\\end{bmatrix}\n\\quad\\text{has rank 1, but}\\quad\n\\operatorname{softmax}(S)=\n\\begin{bmatrix}.5&.5\\\\.26894&.73106\\end{bmatrix}"}</Equation>

<Prose>{"has nonzero determinant, about "}<M>{".23106"}</M>{", and rank 2. This matters when reading claims about low-rank attention approximations: a narrow query/key representation is not by itself a proof that the normalized attention matrix has that same rank."}</Prose>

<Prose>{"There is also a kernel-regression connection. A Gaussian distance score expands as"}</Prose>

<Equation>{"-\\tfrac12\\|q-k_j\\|^2\n=q^Tk_j-\\tfrac12\\|k_j\\|^2-\\tfrac12\\|q\\|^2."}</Equation>

<Prose>{"The final term is constant across one query's donors and disappears under softmax. The key-norm term disappears only if all the relevant key norms are equal. Thus distance-based weighting and dot-product weighting are related, but they are not generally interchangeable. A normalization layer followed by an arbitrary learned projection does not guarantee equal projected key norms. "}<a href={"https://www.d2l.ai/chapter_attention-mechanisms-and-transformers/attention-scoring-functions.html"}>{"D2L's scoring-functions chapter"}</a>{" is a useful route into this connection."}</Prose>

<H2>{"8. Deeper branch: inspect attention without inventing a story"}</H2>

<Prose>{"The gradient depends on a donor’s value relative to the mixture. That already warns us against interpreting a weight alone. This section separates three questions: how concentrated the weights are, whether different weights change the mixture, and which targets a reported loss actually scores."}</Prose>

<H3>{"Entropy measures concentration, not understanding"}</H3>

<Prose>{"How concentrated is a row compared with the number of donors it may read? Entropy measures spread: zero for all weight on one donor, and a higher value for a uniform distribution over more donors. Natural-log units are called nats. The curve shows the largest entropy possible for each number of legal donors, reached when all weights are equal."}</Prose>

<SelfAttentionFigure kind="entropy" />

<Prose>{"For one legal attention row, define entropy in "}<strong>{"nats"}</strong>{" using natural logarithms:"}</Prose>

<Equation>{"H(a)=-\\sum_{j\\in\\text{allowed}} a_j\\log a_j."}</Equation>

<Prose>{"Use "}<M>{"0\\log 0=0"}</M>{" by continuity. If a query has "}<M>{"m"}</M>{" legal keys, entropy is at most "}<M>{"\\log m"}</M>{", achieved by uniform weights. It approaches zero when weight concentrates on one key."}</Prose>

<Prose>{"In a causal sequence, "}<M>{"m"}</M>{" changes with the row. With zero-based query index "}<M>{"i"}</M>{", an unpadded full prefix has "}<M>{"m=i+1"}</M>{". Its uniform-entropy ceiling is "}<M>{"\\log(i+1)"}</M>{". For 17 such rows, the mean uniform ceiling is"}</Prose>

<Equation>{"\\frac1{17}\\sum_{m=1}^{17}\\log m\n=\\frac{\\log(17!)}{17}\\approx1.97089,"}</Equation>

<Prose>{"not "}<M>{"\\log 17\\approx2.83321"}</M>{". The first row has only one legal key and entropy zero, regardless of how well trained the model is. Comparing a causal head's mean entropy with the last row's ceiling creates a misleading “concentration” effect."}</Prose>

<Prose>{"A per-row normalized quantity "}<M>{"H(a)/\\log m"}</M>{" can compare concentration across rows with different "}<M>{"m>1"}</M>{"; the "}<M>{"m=1"}</M>{" case has an undefined ratio and should be reported separately. Even after normalization, "}<M>{"[.9,\\,.1]"}</M>{" and "}<M>{"[.1,\\,.9]"}</M>{" have identical entropy while favoring opposite donors. Head entropy alone does not establish specialization, usefulness or redundancy."}</Prose>

<H3>{"Same output, different attention"}</H3>

<Prose>{"Let two donors both have value "}<M>{"[3,\\,-2]"}</M>{". Weights "}<M>{"[.9,\\,.1]"}</M>{" produce "}<M>{"[3,\\,-2]"}</M>{"; weights "}<M>{"[.1,\\,.9]"}</M>{" also produce "}<M>{"[3,\\,-2]"}</M>{". The heatmaps differ strongly, yet the head output is exactly the same."}</Prose>

<Prose>{"More generally, a change "}<M>{"\\delta"}</M>{" in a row's weights preserves its value mixture when "}<M>{"\\delta V=0"}</M>{". It must also satisfy "}<M>{"\\sum_j\\delta_j=0"}</M>{" and keep the new weights nonnegative. Output projections and downstream layers can create further directions of insensitivity. A large attention weight is a fact about one mixing operation; it is not automatically a measure of the effect of deleting the original input, whose removal can change the keys, values and all other attention rows too."}</Prose>

<Prose>{"This does not make attention maps useless. They can reveal a broken mask, repeated donors, broad or concentrated matching, or a hypothesis worth testing. The interpretability debate distinguishes those uses from an unsupported causal explanation. "}<a href={"https://aclanthology.org/N19-1357.pdf"}>{"Jain and Wallace"}</a>{" study mismatches between attention and other importance measures; "}<a href={"https://aclanthology.org/D19-1002.pdf"}>{"Wiegreffe and Pinter"}</a>{" examine what different explanatory tests and model-consistent interventions actually establish. Their experiments concern particular models and tasks, not a theorem declaring every attention plot meaningless."}</Prose>

<Prose>{"For our trajectory, a defensible statement is “this head assigns these weights to these donor frames.” To investigate importance, specify an intervention and measure the resulting change: edit one coordinate, mask a donor while renormalizing, or compare a trained model with a declared baseline. State what was held fixed. Removing a head only at inference is a different question from retraining a model with fewer heads. Neither becomes a general explanation just because the chart is colorful."}</Prose>

<Prose>Take three donors with single numbers as values, and two fixed rows of weights: row A = [0.6, 0.3, 0.1] and row B = [0.2, 0.3, 0.5]. The violet bars are weight times value, and the white outlines are their sums. With values 0, 2 and 4 the sums are 1 and 2.6. What happens to the difference between the sums when donors 1 and 3 have the same value?</Prose>

<SelfAttentionMixtureLab />

<Prose>When both values are 4, both rows output 3.4: moving weight between two equal values changes nothing. No later map can bring back a difference that is already gone.</Prose>

<H3>{"A low loss can answer the wrong question"}</H3>

<Prose>Consider a copying task. Each sequence starts with eight fresh random symbols, every one drawn independently and uniformly from 31 possible symbols. A separator SEP follows, and then the same eight symbols again.</Prose>

<Prose>A next-token predictor is scored on every symbol except the first, which it is given. The drawing sorts these targets by kind.</Prose>

<SelfAttentionFigure kind="copy" />

<Prose>{"There are 16 targets. Seven targets are new random source symbols; one is the separator; eight are copied symbols. Conditional on the available prefix, each new random symbol still has entropy "}<M>{"\\log 31"}</M>{". Even an ideal predictor of the separator and copies therefore has expected all-position cross entropy at least"}</Prose>

<Equation>{"\\frac{7}{16}\\log(31)\\approx1.50237\\text{ nats per scored target}."}</Equation>

<Prose>{"This is a statement about the fresh random data distribution. Memorizing a finite training set could produce a lower training loss without predicting fresh random symbols. If instead you score only the eight copied targets, the irreducible random-source terms are excluded and the copy-only loss can approach zero. These are different metrics."}</Prose>

<Prose>{"The query at "}<code>{"SEP"}</code>{", position 8, predicts the first copied symbol at position 9. It does not wait until the first copied symbol is already present as its own input. Writing this alignment before training helps detect accidental target leakage and off-by-one visualizations. Whenever you report a loss or accuracy, name which positions enter its denominator."}</Prose>

<H2>{"9. Deeper branch: computation, memory and choosing an implementation"}</H2>

<Prose>{"Dense self-attention connects every query with every legal donor. This gives a short information path, but full pairwise comparison grows with the square of sequence length."}</Prose>

<Prose>Which arrays grow when a sequence gets longer? Attention weights have one cell for every pair of positions in every head. A KV cache keeps one row of key and value features per position; at a fixed total width, more heads do not add features. The grids are sketches with eight positions. The numbers below them are for one sequence, width 1024, twelve cached layers and two bytes per number.</Prose>

<SelfAttentionFigure kind="storage" />

<Prose>{"For ordinary equal-width multi-head attention with model width "}<M>{"d"}</M>{", batch size "}<M>{"N"}</M>{" and length "}<M>{"L"}</M>{", the major forward matrix products require approximately"}</Prose>

<Equation>{"\\underbrace{4NLd^2}_{Q,K,V,\\text{ output projections}}\n+\\underbrace{2NL^2d}_{QK^T\\text{ and }AV}"}</Equation>

<Prose><strong>{"multiply-accumulate operations"}</strong>{". Counting a multiplication and an addition as two FLOPs roughly doubles those matrix-product counts. Softmax, masks and elementwise operations add work. A triangular mask reduces the number of legal pairs, but an implementation that computes the whole square before masking may still execute square-sized products."}</Prose>

<Prose>{"If a materialized attention matrix uses "}<M>{"b"}</M>{" bytes per element, it occupies "}<M>{"NHL^2b"}</M>{" bytes. At "}<M>{"N=1"}</M>{", "}<M>{"H=16"}</M>{", "}<M>{"L=2048"}</M>{", "}<M>{"b=2"}</M>{", one such matrix uses "}<strong>{"128 MiB"}</strong>{". That is one tensor, not a full training-memory estimate: scores, saved activations, parameters, gradients, optimizer states and temporary buffers can add more."}</Prose>

<Prose>{"During cached generation, old keys and values avoid recomputing their projections for each newly generated token. For "}<M>{"N_{\\rm layers}"}</M>{" layers with equal query/key/value head counts and width "}<M>{"d/H"}</M>{", a full KV cache contains"}</Prose>

<Equation>{"2\\,N\\,N_{\\rm layers}\\,L\\,d\\,b"}</Equation>

<Prose>{"bytes for keys plus values. For "}<M>{"N=1"}</M>{", "}<M>{"N_{\\rm layers}=12"}</M>{", "}<M>{"L=2048"}</M>{", "}<M>{"d=1024"}</M>{", "}<M>{"b=2"}</M>{", that is "}<strong>{"96 MiB"}</strong>{". Real caches can also have metadata, padding, allocation granularity or different data types. The attention matrix and KV cache solve different storage problems; their formulas should not be conflated."}</Prose>

<Prose>{"For one new query, scoring cached keys and mixing cached values still visits the prefix: approximately "}<M>{"2NLd"}</M>{" multiply-accumulates per layer for those two products. The cache avoids rebuilding old K/V, but it does not make dense attention independent of prefix length. There is usually no need to retain every old query for this ordinary forward-decoding calculation."}</Prose>

<H3>{"Exact attention does not require storing the whole square"}</H3>

<Prose>{"Can we mix donors in blocks without changing their final relative weights? Take three donors with values 1, 3 and 6 whose scores have the exponentials 1, 2 and 4, the masses in the drawing. Follow each mass and its weighted value downwards: donors 1 and 2 form one block, donor 3 the other, and the two block totals are added before dividing once."}</Prose>

<SelfAttentionFigure kind="blocks" />

<Prose>{"Softmax appears to need all scores at once, but it is possible to combine correctly normalized partial calculations. For one query and a block of keys, keep the largest score "}<M>{"m"}</M>{", the shifted exponential sum "}<M>{"l=\\sum_j e^{s_j-m}"}</M>{", and the shifted weighted-value sum "}<M>{"u=\\sum_j e^{s_j-m}v_j"}</M>{"."}</Prose>

<Prose>{"For two blocks, choose "}<M>{"m=\\max(m_1,m_2)"}</M>{" and combine"}</Prose>

<Equation>{"l=e^{m_1-m}l_1+e^{m_2-m}l_2,\\qquad\nu=e^{m_1-m}u_1+e^{m_2-m}u_2."}</Equation>

<Prose>{"Then "}<M>{"z=u/l"}</M>{". Averaging each block's already-normalized output with equal weights would generally be wrong because the blocks can have different total exponential mass. The rescaling preserves the same global softmax denominator."}</Prose>

<Prose>{"FlashAttention uses tiling and such normalization machinery to reduce memory traffic and avoid storing the entire pairwise matrix. It computes the same intended attention operator, subject to floating-point differences. Backward recomputation can even increase arithmetic while reducing costly memory transfers; “faster” is not synonymous with “fewer multiply-adds.” Actual speed depends on shapes, dtype, hardware and kernel support. "}<a href={"https://arxiv.org/pdf/2205.14135"}>{"Dao et al., §§2–3"}</a>{" explains the algorithm and its memory analysis. The later Ring Attention lesson extends the coordination question across devices."}</Prose>

<Prose>{"In practice, use the supported framework primitive when it fits your mask, dimensions and hardware. Requesting every head's full weight matrix for visualization has an unavoidable output-size cost. Inspect selected rows or small examples when that answers the question; keep dense heatmaps out of a long-sequence production path. The reference implementation in §5 remains useful for understanding and checking the operator on small inputs."}</Prose>

<H3>{"Identify what an alternative actually changes"}</H3>

<AttentionTable caption={"Six alternatives to plain dense attention"} headers={[<>{"Approach"}</>,<>{"What changes"}</>,<>{"What you must still establish"}</>]} rows={[[<>{"Exact tiled attention"}</>,<>{"How the same computation is scheduled and stored"}</>,<>{"Compatible masks, numerical agreement and actual runtime behavior"}</>],[<>{"Sparse attention"}</>,<>{"Which query–key edges exist"}</>,<>{"Whether useful information can travel through the chosen pattern"}</>],[<>{"Feature-map linear attention"}</>,<>{"A kernel or approximation enabling a different factorization"}</>,<>{"The operator being computed, normalization and approximation limits"}</>],[<>{"GQA/MQA"}</>,<>{"Sharing key/value heads across several query heads"}</>,<>{"Cache reduction and the model's learned quality under sharing"}</>],[<>{"MLA"}</>,<>{"Compressed latent K/V representation and a compatible attention computation"}</>,<>{"Cache reconstruction/"}<wbr />{"absorption and positional components"}</>],[<>{"Recurrent/SSM alternatives"}</>,<>{"How the prefix is summarized in a state"}</>,<>{"What the state keeps, how it is updated, and the cost of training and generating"}</>]]} />

<Prose>{"You cannot move the ordinary row softmax through a matrix product and simply rewrite exact attention as "}<M>{"Q(K^\\top V)"}</M>{". The nonlinear normalization couples each query to all its legal key scores. Earlier RWKV and SSM lessons use particular recurrent operators; they should not be read as algebraic rearrangements of every softmax attention matrix. Sparse & Linear Attention Variants will make those distinctions concrete."}</Prose>

<Prose>{"For a short sequence, projections can be a substantial share of the work; for a long sequence, the pairwise term grows more quickly. For generation, bandwidth and cache layout can dominate a small query's arithmetic. Decide which constraint you actually have before replacing the architecture. Operation counts explain scaling; measured timing on a stated workload answers a different question."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice, investigate and explain"}</H2>

<Prose>Work from the question before opening a hint or solution. The first four tasks use sections 1–6. The later tasks use the deeper sections.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Find the message that gives a wanted mixture"}</H3>

<Prose>A forecast for a harbour reads three weather stations with one attention head. Its query is <M>{"[1,0,2,1]"}</M>. The keys are North <M>{"[2,1,1,0]"}</M>, River <M>{"[0,3,0,2]"}</M> and Hill <M>{"[2,0,0,0]"}</M>. Each value is one temperature: North sends 3° and River sends −1°.</Prose>

<Prose>Which temperature must Hill send so that the mixture is exactly 2°? Then Hill’s key changes to <M>{"[2,0,1,0]"}</M> while it keeps sending that temperature. What is the mixture now?</Prose>

<details>
<summary>Hint</summary>
<Prose>The key width is 4, so divide every dot product by 2. Find the three weights first. The unknown temperature appears in only one term of the mixture.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>The dot products are 4, 2 and 2, so the scaled scores are 2, 1 and 1. The weights are 0.5761, 0.2119 and 0.2119. The mixture is <M>{"0.5761\\cdot3-0.2119+0.2119\\,v"}</M>. It equals 2 when <M>{"v\\approx2.2817"}</M> degrees. Choosing a value never disturbs the weights, so one linear equation is enough.</Prose>
<Prose>The changed key gives Hill the dot product 4 and the scaled score 2. All three weights change, to 0.4223, 0.1554 and 0.4223, because they share one total. The mixture becomes about 2.0752°, although no temperature changed.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Prevent information leaking across packed documents"}</H3>

<Prose>Five positions contain two short documents. Their document names are A, A, A, B, B, and their positions inside the documents are 0, 1, 2, 0, 1. Each query predicts the next token in its own document. Write the legal donor indices for every row, and explain why one lower-triangular mask over all five positions is not enough.</Prose>

<details>
<summary>Hint</summary>
<Prose>A donor is legal when it belongs to the same document and is not later than the query.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>Counting rows from 0, the legal sets are <M>{"\\{0\\}"}</M>, <M>{"\\{0,1\\}"}</M>, <M>{"\\{0,1,2\\}"}</M>, <M>{"\\{3\\}"}</M> and <M>{"\\{3,4\\}"}</M>. A plain lower triangle would let rows 3 and 4 read document A. The last token of A also needs a decision about its target: the first token of B is not its continuation. If a sixth slot is padding, exclude it as a donor and from the scored targets.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Account for axes, parameters and one stored tensor"}</H3>

<Prose>Use <M>{"N=3"}</M>, <M>{"L=5"}</M>, <M>{"d=12"}</M>, <M>{"H=3"}</M> and equal query, key and value widths per head. Give the shapes of the split queries, of the attention weights and of the merged output. Count the attention parameters without biases. How many bytes does one float32 tensor of attention weights occupy?</Prose>

<details>
<summary>Hint</summary>
<Prose>Keep the head axis separate from the position axes. A float32 number takes four bytes.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>Each head has width 4. The split queries have shape <M>{"3\\times3\\times5\\times4"}</M>, the weights <M>{"3\\times3\\times5\\times5"}</M> and the merged output <M>{"3\\times5\\times12"}</M>. The four maps contain <M>{"4\\cdot12^2=576"}</M> weights. The attention weights are 225 numbers and occupy 900 bytes. Biases in all four maps would add 48 parameters. Neither count estimates the memory of a whole training run.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Duplicate points: a second invariance to test"}</H3>

<Prose>Take one trajectory in the mean-pooled attention classifier of §6, which gets no position information. Build a longer input by repeating <strong>every</strong> point exactly twice. How does the output change, and why? Does the same argument hold if you repeat only one point? Predict which matters more for row 77: repeating its first point or its last.</Prose>

<Prose>Then test your predictions. Run the training program first, and put this file in the same folder. It prints the probabilities of classes 4 and 5.</Prose>

<CodeBlock language="python" filename="load_saved_model.py">{"import json\nimport torch\nfrom trajectory_attention import TrajectoryClassifier\n\nsaved = json.load(open(\"attention-model.json\"))\nmodel = TrajectoryClassifier(\"attention-2\").eval()\nmodel.load_state_dict({name: torch.tensor(values)\n                       for name, values in saved[\"state_dict\"].items()})\npoints = torch.tensor(saved[\"probes\"][\"points\"])[None]   # 1 x 45 x 2\nwith torch.no_grad():\n    print(model(points).softmax(-1)[0, 3:5])             # classes 4 and 5"}</CodeBlock>

<Prose>Use <code>points.repeat_interleave(2, dim=1)</code> to repeat every point and <code>torch.cat([points, points[:, :1]], dim=1)</code> to repeat only the first.</Prose>

<details>
<summary>Hint</summary>
<Prose>When every donor is doubled, the softmax total doubles too. Follow the combined weight of both copies of one value. Then follow the mean over queries.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>Doubling every donor halves the weight of each single copy. Its two equal values together contribute as much as before. The query outputs are repeated as well, so their mean stays the same. The shared maps and the added features do not disturb the argument. On row 77 the largest change of a class score is below <M>{"10^{-5}"}</M>, which is rounding.</Prose>
<Prose>Repeating one point changes its share among the donors and in the final mean, so nothing protects the output. Repeating the first point of row 77 moves a class score by at most 0.116; the hand rests there, so 20 near copies already exist. Repeating the last point moves a score by up to 1.022, because head 1 reads mostly that end. (Python 3.12.8, PyTorch 2.6.0, CPU.) A model that summed instead of averaging would double its result when every point is doubled.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Decide which head is more concentrated"}</H3>

<Prose>Two heads process the same eight positions. Head P may read the whole prefix of each position, including the position itself; its mean entropy is 1.10 nats. Head Q may read only the latest three positions, again including itself; its mean entropy is 0.80 nats. A report says that Q is the more selective head. Check the claim against what each head could reach.</Prose>

<details>
<summary>Hint</summary>
<Prose>Write down the number of legal donors for each of the eight rows, once per head. The first two rows of Q have fewer than three.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>P has 1, 2, …, 8 legal donors, so its mean entropy can be at most <M>{"\\log(8!)/8\\approx1.3256"}</M>. Q has 1, 2, 3, 3, 3, 3, 3, 3, so its limit is <M>{"(\\log2+6\\log3)/8\\approx0.9106"}</M>. P uses 83% of its limit and Q uses 88%. Relative to the choice each head has, P is slightly more concentrated; Q has a lower entropy because its window is short. Neither number says which donors the heads chose, or whether the choice helps the task.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Follow a loss back through a value mixture"}</H3>

<Prose>A receiver mixes three speed estimates, <M>{"v=(2,5,-1)"}</M>, with weights <M>{"a=(0.42,0.35,0.23)"}</M>. The true speed is 3 and the loss is <M>{"L=\\tfrac12(z-3)^2"}</M>, where <M>{"z"}</M> is the mixture. One gradient-descent step changes the three scores. Which scores go up, and which go down?</Prose>

<details>
<summary>Hint</summary>
<Prose>Find <M>{"z"}</M> and then <M>{"g=z-3"}</M>. The derivative for score <M>{"j"}</M> is <M>{"a_jg(v_j-z)"}</M>. Gradient descent moves against its sign.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>The mixture is 2.36, so <M>{"g=-0.64"}</M>: the output should rise. The score derivatives are 0.0968, −0.5914 and 0.4946, and they sum to zero. The step lowers the first and third scores and raises only the second. Donor 2 gains because its value, 5, lies above the mixture. Donor 1 loses weight although its value is only a little too low, because it too lies below the mixture.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Merge the results of two machines"}</H3>

<Prose>Two machines each process half of the donors for one query. Each returns its largest score <M>{"m"}</M>, its sum <M>{"l"}</M> of exponentials after subtracting <M>{"m"}</M>, and its sum <M>{"u"}</M> of those exponentials times the values. Machine 1 returns <M>{"(900,\\;1.5,\\;4.5)"}</M> and machine 2 returns <M>{"(902,\\;1.25,\\;2)"}</M>. Compute the attention output. A colleague divides on each machine and averages the two results. How far off is that?</Prose>

<details>
<summary>Hint</summary>
<Prose>Never compute <M>{"e^{900}"}</M>. Only the difference of the two largest scores matters, and it rescales the sums of machine 1.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>The overall largest score is 902, so the sums of machine 1 are multiplied by <M>{"e^{-2}\\approx0.1353"}</M>. That gives <M>{"l\\approx1.4530"}</M> and <M>{"u\\approx2.6090"}</M>, and the output is about 1.7956. Dividing first gives 3 and 1.6, whose average is 2.3. The colleague’s answer is about 0.50 too high, because machine 1 holds only 14% of the total weight and not half of it.</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Judge a loss that looks too good"}</H3>

<Prose>A model reads sequences of six bits. The first two are fair coin flips, and the third is 1 exactly when they differ. The fourth and fifth are new fair flips, and the sixth checks them in the same way. The model is scored on all five next-bit predictions. On fresh sequences it reports a mean loss of 0.21 nats per prediction. Is that good news? Say which predictions can reach zero loss.</Prose>

<details>
<summary>Hint</summary>
<Prose>List the five targets and mark those that follow from the bits before them. A fair bit that nothing determines costs <M>{"\\log2\\approx0.6931"}</M> nats on average.</Prose>
</details>

<details>
<summary>Solution and reasoning</summary>
<Prose>Bits 2, 4 and 5 are fresh flips; bits 3 and 6 follow from the two before them. Only the predictions of bits 3 and 6 can reach zero loss. No honest model can average less than <M>{"\\tfrac35\\log2\\approx0.4159"}</M> nats on fresh sequences. A loss of 0.21 means that answers reach the model, for example through a causal mask that is one position too wide, or that the sequences were not fresh. To find out, change only a later bit and check whether an earlier prediction moves.</Prose>
</details></div></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Continue from the mechanism to a complete model"}</H2>

<Prose>{"You can now explain what information a head mixes, how the mask defines legal communication, why heads need separate normalizations, and why an order-blind pooled model cannot infer visit order. A good lesson to read after this one is "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"Transformer Block Architecture"}</a>{". It combines this operation with a positionwise feed-forward network, residual paths and normalization, and shows what must remain consistent when blocks are stacked."}</Prose>

<Prose>{"After that, "}<strong>{"Positional Encodings"}</strong>{" explains how to represent order and distance. "}<strong>{"GQA/MQA"}</strong>{" and "}<strong>{"MLA"}</strong>{" then focus on how attention stores and reuses the prefix. "}<strong>{"Sparse & Linear Attention Variants"}</strong>{" changes the communication pattern or operator. "}<strong>{"Vision Transformers"}</strong>{" applies the same core ideas to image patches, where two-dimensional layout creates new design choices. These are connected questions about what information is available, how it moves and what it costs."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and another way to learn"}</H2>

<ul><li><a href="https://web.stanford.edu/class/cs224n/slides/cs224n-spr2024-lecture08-transformers.pdf">Stanford CS224N, Lecture 8: Transformers</a>. Follow the query–key lookup and weighted-value drawings, then the four-step scalar-to-matrix recipe. Compare the labelled input/target alignment when translating its causal-mask convention to this lesson’s diagonal-inclusive next-token convention. Its later block diagrams connect the operation to the Transformer block.</li><li><a href={"https://www.3blue1brown.com/lessons/attention/"}>{"Attention in transformers, step-by-step — 3Blue1Brown, Deep Learning Chapter 6"}</a>{". A visual video with creator-hosted explanatory notes. Use the query/key/value and multi-head portions after §2. Its diagrams place query distributions in columns, the transpose of this lesson's row convention; follow the labeled axes. Its "}<code>{"Value_down"}</code>{"/"}<code>{"Value_up"}</code>{" explanation factors the value and output maps. The creator explicitly treats the adjective/noun example as an illustration rather than a measured head role. "}</li><li><a href={"https://www.d2l.ai/chapter_attention-mechanisms-and-transformers/index.html"}>{"Dive into Deep Learning: Attention Mechanisms and Transformers"}</a>{". Work through §§11.1, 11.3 and 11.5 for pooling, scoring and executable multi-head code; §11.6 connects self-attention with order. The surrounding chapter provides the broader section map. Use the mask and gradient qualifications in this lesson when translating simplified examples to another API."}</li><li><a href={"https://arxiv.org/pdf/1706.03762"}>{"Attention Is All You Need — Vaswani et al."}</a>{". Read §3.2 for scaled dot-product and multi-head attention, then §4 for the comparison with recurrent and convolutional computation. The paper's architecture dimensions and historical measurements describe its experiment, not universal defaults."}</li><li><a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html"}>{"PyTorch scaled dot-product attention"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html"}>{"MultiheadAttention"}</a>{". Use these as implementation references for shapes, masks, dropout and supported execution paths."}</li><li><a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement dataset"}</a>{", by Daniel Dias, Sarajane Peres and Helton Bíscaro, DOI "}<a href={"https://doi.org/10.24432/C5GC82"}>{"10.24432/C5GC82"}</a>{". The recorded movements of §6, under CC BY 4.0. On this site: "}<a href={"/learn-code/self-attention-multi-head-attention/data-provenance.md"}>{"source, license and split"}</a>{", "}<a href={"/learn-code/self-attention-multi-head-attention/trajectory_attention.py"}>{"training program"}</a>{", "}<a href={"/learn-code/self-attention-multi-head-attention/movement-results.json"}>{"all results"}</a>{"."}</li><li><a href={"https://aclanthology.org/N19-1357.pdf"}>{"Attention is not Explanation — Jain and Wallace"}</a>{", paired with "}<a href={"https://aclanthology.org/D19-1002.pdf"}>{"Attention is not not Explanation — Wiegreffe and Pinter"}</a>{". Read the experimental questions and model/intervention assumptions together after §8. They give a more useful framework than assigning semantic labels to arbitrary heatmap patterns."}</li><li><a href={"https://arxiv.org/pdf/2205.14135"}>{"FlashAttention — Dao et al."}</a>{". For the systems branch, §§2–3 explain why tiled exact attention can reduce memory traffic; Appendix B supplies the detailed backward algorithm. GPU kernel implementation is beyond this lesson's small CPU experiment."}</li></ul></section>
 </div>,
};
