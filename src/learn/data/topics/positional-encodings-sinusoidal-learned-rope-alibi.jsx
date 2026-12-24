// Positional encodings lesson.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/position-reading-flow/PositionShared.jsx';
import { CacheSizeFigure, CosineScoreFigure, EntryPointsFigure, EntryStrip, JourneyFigure, LinearReadFigure, LlamaBandsFigure, LongRopeFactorsFigure, ModelShapeFigure, PaddingFigure, PairLayoutFigure, PatchFigure, PermutationFigure, PrefixFigure, ProjectionTermsFigure, QuarterTurnFigure, RowGradientFigure, SearchObjectiveFigure, ShiftFigure, StemFigure, SymmetricBiasFigure, TimeFigure, VideoFigure, WavelengthFigure, YarnRampFigure } from '../../components/lesson-labs/position-reading-flow/PositionFigures.jsx';
import { AdditiveLab, AlibiLab, AmplitudeLab, BucketLab, CacheLab, ClockLab, CodeMapLab, ExtensionLab, InterpolationLab, PartialLab, RelationVectorLab, RotaryLab, ScoreMatrixLab, SlopeLab } from '../../components/lesson-labs/position-reading-flow/PositionLabs.jsx';
import { AttentionLab, MovementLab } from '../../components/lesson-labs/position-reading-flow/MovementLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';
export default {
  title: 'Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi',
  readTime: '~90 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="positional-encoding-lesson lesson-flow"><LessonIntro prerequisites="Query/key/value attention and Transformer blocks. Rotations, relative distances and cached attention are explained here." sections={[["1-what-information-is-missing","1. What information is missing?"],["2-add-a-position-vector-learned-and-sinusoidal-encodings","2. Add a position vector: learned and sinusoidal encodings"],["3-rope-let-relative-position-change-the-comparison","3. RoPE: let relative position change the comparison"],["4-alibi-express-a-preference-in-logit-space","4. ALiBi: express a preference in logit space"],["5-other-relative-encodings-explain-the-design-space","5. Other relative encodings explain the design space"],["6-a-real-investigation-can-the-model-see-movement-direction","6. A real investigation: can the model see movement direction?"],["7-implement-positions-and-verify-cached-attention","7. Implement positions and verify cached attention"],["8-deeper-route-extending-the-context-without-confusing-the-claims","8. Deeper route: extending the context without confusing the claims"],["9-choose-the-position-system-for-the-actual-task","9. Choose the position system for the actual task"],["10-practice-change-the-situation-then-explain-the-result","10. Practice: change the situation, then explain the result"],["what-comes-next","What comes next?"],["references-and-another-way-to-learn","References and another way to learn"]]}>An ordered array is useful only when the model can use its order. Follow where position enters the actual computation.</LessonIntro>

<Prose>{"Imagine recording a hand moving around an arc. The same collection of points can describe clockwise or anticlockwise movement. To tell them apart, a model needs to know how the points are ordered—not just where the hand visited."}</Prose>

<JourneyFigure />

<Prose>{"Both panels show the same four visited points. A starts the first journey and D starts the second. Each record keeps two things together: the point, and a "}<strong>{"position ID"}</strong>{" saying when it belongs in the journey. Rearranging whole records keeps those pairs. Giving the points other IDs changes the journey."}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/transformer-block-architecture?module=deep-learning-fundamentals"}>{"previous Transformer Block lesson"}</a>{" gave that information by attaching a numerical time-slot tag to every point. This lesson studies more structured ways to supply position. Some add a position vector to the input. Some turn query and key vectors before comparing them. Some change the attention score according to distance. These choices affect what the model can represent, how cached generation works and what happens when a sequence becomes longer."}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" follow §§1–6, run the small program in §7 and try exercises 1–4. You will be able to explain and implement the four main methods and diagnose a position-offset bug. The deeper route in §§8–9 develops context extension, geometric variants and engineering choices; exercises 5–8 use that material. Derivations sit beside the mechanism they explain, so you can return to them after trying the visual investigation."}</Prose>

<H2>{"1. What information is missing?"}</H2>

<H3>{"Rows store order; the computation must use it"}</H3>

<Prose>{"What happens when we rearrange whole records? Below, three rows go through the same learned maps, first stored as A, B, C and then as C, A, B."}</Prose>

<PermutationFigure />

<Prose>{"Read each square matrix by its query row and key column. Its entries are dot products of Q=K=[[1,0],[0,1],[1,1]], and the values being mixed are 2, 6 and 10. To keep the numbers simple, this drawing leaves out the division by √2 that the formula below applies before the softmax. Storing C first moves its row, its column and its output. No number changes, so the mean of the outputs is the same."}</Prose>

<Prose>{"An array preserves its row order. That does not mean every function applied to the array uses that order. Adding all the rows gives the same sum after any rearrangement."}</Prose>

<Prose>{"Recall one head from "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention"}</a>{". A query describes what a row seeks, a key describes how a row can be matched, and a value is the information mixed into the result:"}</Prose>

<div className="neural-equation"><MathBlock>{"A=\\operatorname{softmax}_{\\text{keys}}(QK^\\top/\\sqrt{d_k}),\\qquad Y=AV."}</MathBlock></div>

<Prose>{"Here rows of Q correspond to queries, columns of the score matrix to keys, and each softmax row sums to 1. "}<InlineMath>{"d_k"}</InlineMath>{" is the width of "}<strong>{"one query/key head"}</strong>{", not the whole model. Dividing by its square root controls score scale."}</Prose>

<Prose>{"A permutation matrix is a row-reordering map: each row and column contains one 1 and otherwise zeros. For the picture’s C, A, B order, its rows are [0,0,1], [1,0,0], [0,1,0]. Multiplying an array on the left selects its rows in that order. Suppose we reorder every input row using that same matrix "}<InlineMath>{"\\Pi"}</InlineMath>{". Shared rowwise projections produce "}<InlineMath>{"\\Pi Q,\\Pi K,\\Pi V"}</InlineMath>{". The score matrix becomes "}<InlineMath>{"\\Pi(QK^\\top)\\Pi^\\top"}</InlineMath>{": its rows and columns are merely rearranged. Rowwise softmax respects that rearrangement, so"}</Prose>

<div className="neural-equation"><MathBlock>{"\\operatorname{Attention}(\\Pi X)=\\Pi \\operatorname{Attention}(X)."}</MathBlock></div>

<Prose>{"This is "}<strong>{"permutation equivariance"}</strong>{". Output rows move with their inputs. It is different from invariance: an invariant output stays unchanged. Mean pooling the equivariant output gives an invariant whole-sequence representation. Shared feedforward networks, per-row LayerNorm and residual additions preserve the same symmetry when no other positional signal is present."}</Prose>

<Prose>{"For a set of measurements whose order is irrelevant, this is useful. For a movement whose direction matters, it is a limitation. An attention-based set classifier cannot distinguish a sequence from its reversal if the two differ only in row order."}</Prose>

<H3>{"A causal mask already supplies some structure"}</H3>

<Prose>{"Why does a decoder behave differently? It may read only its own row and earlier rows. Keep that rule and reverse the values."}</Prose>

<PrefixFigure />

<Prose>{"Each row averages the values it may read: one, then two, then three. The values 2, 6, 10 give averages 2, 4, 6; the same values reversed give 10, 8, 6. In the last line of the drawing a beginning marker has value 1 and the other rows have value 0, so row 2 returns 1/3. That share reveals how long the prefix is, without any position vector."}</Prose>

<Prose>{"The proof above assumed the permitted query–key pairs were also unchanged or consistently permuted. A fixed causal mask permits a query to read only itself and preceding slots. Arbitrarily shuffling content while leaving this triangle fixed changes who can read whom. The earlier equivariance proof no longer applies."}</Prose>

<Prose>{"At row t the marker’s share is "}<InlineMath>{"1/(t+1)"}</InlineMath>{", so it shrinks as the prefix grows. Additional layers can use such structure. This is why decoder-only Transformers without explicit position embeddings, often called "}<strong>{"NoPE"}</strong>{", are a meaningful research design. It does not imply that every such model automatically learns robust counting or long-context reasoning. The "}<a href={"https://arxiv.org/pdf/2305.19466"}>{"NoPE/length-generalization study"}</a>{" distinguishes the causal setting and evaluates actual tasks rather than equating computability with generalization."}</Prose>

<Prose>{"Position can therefore arrive through several routes: explicit coordinates, position vectors, score terms, causal or local connections, recurrent state, or a mix. An explicit position signal can enter an attention head in three places. The drawing follows one head from top to bottom and numbers them."}</Prose>

<EntryPointsFigure />

<Prose><strong>{"1"}</strong>{" adds a vector to the input row: learned tables and sinusoidal codes (§2). "}<strong>{"2"}</strong>{" turns the query and the key before they are compared: RoPE (§3). "}<strong>{"3"}</strong>{" adds a term to the finished score: ALiBi (§4) and T5 buckets (§5). In all three the values are only mixed at the end."}</Prose>

<H2>{"2. Add a position vector: learned and sinusoidal encodings"}</H2>

<Prose>{"This section uses entry point 1: the input row."}</Prose>

<EntryStrip at={0} note="a position vector is added here" />

<H3>{"A label the model can learn"}</H3>

<Prose>{"Can a record carry its position into the Transformer block? Below, three records A, B and C have two content numbers each, and every position ID owns a row of two more numbers. Compare what happens when a record is stored elsewhere with what happens when two records swap IDs."}</Prose>

<AdditiveLab />

<Prose>{"Read each row across. A at ID 0 becomes [1,2]+[0.2,0]=[1.2,2]. Storing A last moves its row and changes none of its numbers, because the ID travels with it. Swapping the IDs changes the sums of both A and B. The sliders edit position row 0, so they change whichever record has ID 0. These numbers were chosen for easy arithmetic; training finds a model’s own rows."}</Prose>

<Prose>{"Let a token or measurement have a content vector "}<InlineMath>{"x_t\\in\\mathbb R^d"}</InlineMath>{". The simplest construction is"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=x_t+p_t."}</MathBlock></div>

<Prose>{"Both vectors have the same width. Addition keeps the shape "}<InlineMath>{"L\\times d"}</InlineMath>{", so the existing Transformer block can consume it."}</Prose>

<Prose>{"A "}<strong>{"learned absolute embedding"}</strong>{" stores a table "}<InlineMath>{"P\\in\\mathbb R^{L_{\\max}\\times d}"}</InlineMath>{", and chooses "}<InlineMath>{"p_t=P[t]"}</InlineMath>{". Its rows begin as ordinary trainable parameters. During training, a prediction error updates the rows used by that example, together with the rest of the network. If several examples use slot 7, their gradients contribute to the same position row 7."}</Prose>

<Prose>{"The drawing starts with this position table:"}</Prose>

<Table caption={"Three learned position rows"} headings={["Slot","Position vector"]} rows={[["0","[0.2, 0.0]"],["1","[0.0, 0.3]"],["2","[−0.1, 0.1]"]]} />

<Prose>{"If the content vector "}<code>{"[1,2]"}</code>{" occurs in slot 0, its combined vector is "}<code>{"[1.2,2]"}</code>{". The same content in slot 1 becomes "}<code>{"[1,2.3]"}</code>{". The table tells the model which slot a row occupies; training decides what to do with that signal."}</Prose>

<Prose>{"The table has "}<InlineMath>{"L_{\\max}d"}</InlineMath>{" parameters. A 512 × 768 table has 393,216. A table with 512 rows supports indices 0–511. Index 512 has no row. Enlarging the table solves the storage problem but leaves a learning problem: new rows need a considered initialization, interpolation or further training strategy. Full retraining from scratch is not mathematically required, and a larger table alone does not establish useful longer-context behavior."}</Prose>

<Prose>{"Do not silently replace an out-of-range index with "}<code>{"index % max_length"}</code>{". That makes different absolute positions share an embedding without having trained the model for this periodic rule."}</Prose>

<Prose>{"Editing the content works the same way. Raising A’s first content number by 1 raises its first combined number by 1 and leaves B and C alone."}</Prose>

<H3>{"Smooth clocks instead of a table"}</H3>

<Prose>{"Could the position vector be computed instead of learned? Each clock hand below turns at its own rate, its frequency ω, in radians per position; 2π radians is one full turn. The height of the hand is its sine and its horizontal reach is its cosine. Move the position, then change the base, which sets how quickly the rates fall from one pair to the next."}</Prose>

<ClockLab />

<Prose>{"All four hands describe the same position. Pair 0 turns quickly and the later pairs turn more slowly. The dashed lines mark the sine and the cosine, and those eight numbers, stored pair by pair as [sin, cos], are the position vector."}</Prose>

<Prose>{"We can compute the position vector from a fixed formula. The original Transformer used sine/cosine pairs at different frequencies:"}</Prose>

<div className="neural-equation"><MathBlock>{"p_{t,2r}=\\sin(t\\omega_r),\\quad\np_{t,2r+1}=\\cos(t\\omega_r),\\quad\n\\omega_r=b^{-2r/d},\\quad r=0,\\ldots,d/2-1."}</MathBlock></div>

<Prose>{"This definition assumes even "}<InlineMath>{"d"}</InlineMath>{", uses radians and commonly starts from "}<InlineMath>{"b=10000"}</InlineMath>{". Frequency means radians of phase change per position. The wavelength is "}<InlineMath>{"2\\pi/\\omega_r"}</InlineMath>{" positions for a complete turn."}</Prose>

<Prose>{"Think of several clock hands turning at different rates. One fast hand is ambiguous after it comes around again, but the other hands are at different phases. Together they supply a rich position signature. This analogy concerns multiple scales; it does not make a floating-point vector an infinitely precise position identifier."}</Prose>

<Prose>{"For "}<InlineMath>{"d=8,b=10000"}</InlineMath>{", the four frequencies are "}<code>{"[1,0.1,0.01,0.001]"}</code>{". Evaluating the formula gives:"}</Prose>

<Table caption={"Width-8 code at positions 0 to 3"} headings={["Stored number","position 0","position 1","position 2","position 3"]} rows={[["sin, pair 0","0","0.841","0.909","0.141"],["cos, pair 0","1","0.540","−0.416","−0.990"],["sin, pair 1","0","0.100","0.199","0.296"],["cos, pair 1","1","0.995","0.980","0.955"],["sin, pair 2","0","0.010","0.020","0.030"],["cos, pair 2","1","1.000","1.000","1.000"],["sin, pair 3","0","0.001","0.002","0.003"],["cos, pair 3","1","1.000","1.000","1.000"]]} />

<Prose>{"Slow pairs appear constant at three decimal places even when their exact values differ. Conversely, the fastest hand turns nearly half a revolution from position 0 to 3. Adjacent positions need not look similar in every pair."}</Prose>

<Prose>The same idea helps networks that read a place in a room instead of a place in a sentence. <a href="/learn/topic/3d-vision-nerf-3d-gaussian-splatting#6-the-network-and-why-it-blurs">3D Vision (NeRF &amp; 3D Gaussian Splatting)</a> shows how a network without such waves loses the sharp edges.</Prose>

<Prose>{"The width sets every frequency, not only how many numbers are stored. At width 32, pair 1 turns "}<InlineMath>{"10000^{-1/16}\\approx0.562"}</InlineMath>{" radians per position instead of 0.1. What does such a code look like across many positions? Below, position runs left to right. The waves are the sines of four pairs. The map under them holds all 32 stored numbers: warm is positive, blue is negative, and the white column is one position."}</Prose>

<CodeMapLab />

<Prose>{"Follow the white column up into the waves: each dot is the sine stored in the labelled row. The top rows change within a few positions. The bottom rows barely change across all 64. No single row identifies a position, but the whole column does."}</Prose>

<H3>{"Why pairs make relative shifts expressible"}</H3>

<Prose>{"Can one fixed operation move this code by the same offset from any start? The next drawing moves position 3 to position 5 at frequency 0.1."}</Prose>

<ShiftFigure />

<Prose>{"The four numbers of the map depend only on the shift of two positions. Multiplying the map by the code at 3 gives the code at 5. The pair is written as a column here, although sequence arrays store positions as rows."}</Prose>

<Prose>{"The addition identities for sine and cosine give"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{bmatrix}\\sin((t+\\delta)\\omega)\\\\\\cos((t+\\delta)\\omega)\\end{bmatrix}\n=\n\\begin{bmatrix}\\cos(\\delta\\omega)&\\sin(\\delta\\omega)\\\\-\\sin(\\delta\\omega)&\\cos(\\delta\\omega)\\end{bmatrix}\n\\begin{bmatrix}\\sin(t\\omega)\\\\\\cos(t\\omega)\\end{bmatrix}."}</MathBlock></div>

<Prose>{"The matrix depends on the shift "}<InlineMath>{"\\delta"}</InlineMath>{", not on the starting slot "}<InlineMath>{"t"}</InlineMath>{". It is a rotation with a sign/order convention appropriate to the "}<code>{"[sin,cos]"}</code>{" column. This means a shared linear transformation can relate the code of a position to the code of a fixed offset. It does not mean that a learned attention head automatically selects “exactly three positions earlier.”"}</Prose>

<Prose>{"Another useful identity is"}</Prose>

<div className="neural-equation"><MathBlock>{"p_m^\\top p_n=\\sum_r\\cos((m-n)\\omega_r)."}</MathBlock></div>

<Prose>{"Where does that simple identity stop applying? Attention compares learned projections of the content plus the code. The next drawing multiplies both out for one small map M."}</Prose>

<ProjectionTermsFigure />

<Prose>{"The 2 × 2 grid has one product for each pairing of a query-side part with a key-side part. Their sum is the full comparison. The code–code product, where the cosine identity lives, is only one of the four."}</Prose>

<Prose>{"For the unprojected position vectors alone, the inner product depends on relative offset. But attention compares projected "}<strong>{"content-plus-position"}</strong>{" vectors. Let "}<InlineMath>{"M=W_Q^\\top W_K"}</InlineMath>{" under a column-vector convention. Then"}</Prose>

<div className="neural-equation"><MathBlock>{"(x_m+p_m)^\\top M(x_n+p_n)\n=x_m^\\top Mx_n+x_m^\\top Mp_n+p_m^\\top Mx_n+p_m^\\top Mp_n."}</MathBlock></div>

<Prose>{"An arbitrary learned "}<InlineMath>{"M"}</InlineMath>{" need not preserve the simple cosine identity. Those interactions are part of the representation, not inherently wasted capacity. They allow position to affect values and residual features as well as attention scores."}</Prose>

<Prose>{"The "}<a href={"https://arxiv.org/pdf/1706.03762"}>{"original Transformer §3.5"}</a>{" compares learned and fixed input encodings and motivates the shift identity. The "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/self-attention-and-positional-encoding.html#positional-encoding"}>{"D2L explanation and runnable notebook"}</a>{" supplies another route through the multiscale picture. Neither the existence of a sine formula at position 100,000 nor a successful table lookup establishes that a trained model will use that position well."}</Prose>

<H2>{"3. RoPE: let relative position change the comparison"}</H2>

<H3>{"Rotate the features after the projections"}</H3>

<Prose>{"The additive code changes the input rows. Can position instead change which rows match, and leave the value messages alone? This section uses entry point 2."}</Prose>

<EntryStrip at={1} note="query and key turn here" />

<Prose>{"The receiving row supplies the query. Each donor row supplies a key and a value. A turn set by position acts on the query and the key after their learned projections, and their dot product sets the attention shares. The values skip the turn."}</Prose>

<Prose>{""}<strong>{"Rotary position embedding"}</strong>{", RoPE, applies a deterministic rotation to each query and key. Standard RoPE leaves the values unrotated. Position enters the query–key comparison in each attention layer."}</Prose>

<Prose>{"What does “turn a pair” mean? A quarter turn counterclockwise moves a horizontal unit arrow to a vertical one."}</Prose>

<QuarterTurnFigure />

<Prose>{"The [1, 0] arrow and the turned [0, 1] arrow have the same length. The dashed arc marks π/2 radians. The same operation works on any two coordinates, which leads to this matrix."}</Prose>

<Prose>{"Start with two-dimensional vectors. A counterclockwise rotation through angle "}<InlineMath>{"\\phi"}</InlineMath>{" is"}</Prose>

<div className="neural-equation"><MathBlock>{"R(\\phi)=\\begin{bmatrix}\\cos\\phi&-\\sin\\phi\\\\\\sin\\phi&\\cos\\phi\\end{bmatrix}."}</MathBlock></div>

<Prose>{"The point "}<code>{"[1,0]"}</code>{" becomes "}<code>{"[0,1]"}</code>{" at "}<InlineMath>{"\\phi=\\pi/2"}</InlineMath>{". Its length stays 1. A general vector turns through the same angle without changing length."}</Prose>

<Prose>{"For a head of even width "}<InlineMath>{"d_k"}</InlineMath>{", divide the coordinates into pairs. Pair "}<InlineMath>{"r"}</InlineMath>{" gets frequency "}<InlineMath>{"\\theta_r=b^{-2r/d_k}"}</InlineMath>{". At query position "}<InlineMath>{"m"}</InlineMath>{", rotate each pair through "}<InlineMath>{"m\\theta_r"}</InlineMath>{"; at key position "}<InlineMath>{"n"}</InlineMath>{", rotate its corresponding pair through "}<InlineMath>{"n\\theta_r"}</InlineMath>{". Write the block-diagonal collection of rotations as "}<InlineMath>{"R_m"}</InlineMath>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"q'_m=R_mq_m,\\qquad k'_n=R_nk_n."}</MathBlock></div>

<Prose>{"The coordinate pairs are fixed by the implementation's basis. The projections that produce their content are learned. The rotation planes themselves are not separately learned in this standard construction."}</Prose>

<H3>{"The relative-offset identity, step by step"}</H3>

<Prose>{"Now turn a whole query and key. Take q=[0.8, −0.5, 0.3, 1.2] at position 3 and k=[1, 0.25, −0.5, 0.75] at position 7, with base 10000. Four coordinates make two pairs. Light blue arrows are the vectors before the turn; violet arrows are after it, and key arrows are dashed. Add the same number to both positions, then move only the key."}</Prose>

<RotaryLab />

<Prose>{"Adding to both positions swings both violet arrows by the same angle, so their dot product stays the same. Moving one of them changes the angle between them. To see why, turn the whole comparison back by the query’s angle: the query returns to its raw coordinates and the key keeps only the difference n−m."}</Prose>

<Prose>{"Transpose reverses a rotation, and successive rotations add their angles. Therefore"}</Prose>

<div className="neural-equation"><MathBlock>{"(R_mq_m)^\\top(R_nk_n)\n=q_m^\\top R_m^\\top R_nk_n\n=q_m^\\top R_{n-m}k_n."}</MathBlock></div>

<Prose>{"Turn both vectors by 100 extra position units, using the same frequencies, and their dot product stays unchanged. Turn only the key, and the relative angle changes. That is the useful built-in structure."}</Prose>

<Prose>{"Notice what the identity holds fixed: the "}<strong>{"content vectors"}</strong>{" "}<InlineMath>{"q_m,k_n"}</InlineMath>{". Different words or hidden states still produce different vectors. RoPE has not replaced content similarity with a distance-only score. The vectors in a later layer may already reflect boundaries, masks and earlier context, so a statement about this local operation must not be mistaken for universal translation invariance of an entire language model."}</Prose>

<Prose>{"One pair contributes"}</Prose>

<div className="neural-equation"><MathBlock>{"(q_0k_0+q_1k_1)\\cos(\\Delta\\theta)\n +(q_1k_0-q_0k_1)\\sin(\\Delta\\theta),\\quad \\Delta=n-m."}</MathBlock></div>

<Prose>{"The sine term can distinguish the direction of the offset. With suitable content vectors, “three before” and “three after” can receive different scores. The denominator "}<InlineMath>{"\\sqrt{d_k}"}</InlineMath>{" and rowwise softmax follow this calculation as usual."}</Prose>

<H3>{"A complete four-coordinate example"}</H3>

<Prose>{"Here is every coordinate of the starting case."}</Prose>

<Prose>{"With "}<InlineMath>{"d_k=4"}</InlineMath>{" and base 10000 the two frequencies are 1 and 0.01."}</Prose>

<ol><li>{"Query pair 0 turns through 3 radians; query pair 1 through 0.03."}</li><li>{"Key pair 0 turns through 7 radians; key pair 1 through 0.07."}</li><li>{"The turned query is about [−0.7214, 0.6079, 0.2639, 1.2085] and the turned key about [0.5897, 0.8455, −0.5512, 0.7132]."}</li><li>{"Their dot product is 0.804961. Dividing by "}<InlineMath>{"\\sqrt4=2"}</InlineMath>{" gives the attention score 0.402481."}</li><li>{"Computing "}<InlineMath>{"q^\\top R_4k"}</InlineMath>{" gives the same 0.804961. Positions 103 and 107 also give that value."}</li></ol>

<Prose>{"The query's norm remains 1.555635. Moving the key to position 8 changes the dot product to 1.570549; bringing it to the same position as the query gives the raw dot product 1.425. A farther key can receive a "}<strong>{"larger"}</strong>{" score. Position modulates a content-dependent comparison; it is not a mandatory recency penalty."}</Prose>

<Prose>{"Content matters as much as position. Doubling the first number of q, from 0.8 to 1.6, with both positions unchanged moves the dot product from 0.804961 to 0.433407."}</Prose>

<H3>{"A diagonal pattern requires a controlled example"}</H3>

<Prose>{"Does a relative rule make every diagonal of the score matrix constant? Give all four positions the same content, then scale the content at position 1 alone."}</Prose>

<ScoreMatrixLab />

<Prose>{"A matrix is "}<strong>{"Toeplitz"}</strong>{" when each diagonal is constant. If the same content query appears at every position and the same content key appears at every position, RoPE scores depend only on their offsets, producing such a matrix. With q from the last drawing repeated four times for both Q and K, the diagonal entries are all 2.42 and first off-diagonal entries are 2.010793."}</Prose>

<Prose>{"Now set the slider to 2, which doubles the content vector at position 1. Its self-score becomes 9.68; neighboring scores involving it double. Other scores remain unchanged. The matrix is no longer Toeplitz, although every comparison still satisfies the RoPE identity. Other edits to a single row usually break the diagonals too."}</Prose>

<Prose>{"Must a score fall as distance grows? Take q=k=[1, 0] and move only the key."}</Prose>

<CosineScoreFigure />

<Prose>{"It need not. The score here is "}<InlineMath>{"\\cos\\Delta"}</InlineMath>{": it falls toward −1 near distance 3 and is back to 0.960 at distance 6. Frequency mixtures can create useful distance structure, but they do not remove this counterexample. The "}<a href={"https://arxiv.org/html/2104.09864v5#S3"}>{"RoFormer construction"}</a>{" and "}<a href={"https://arxiv.org/html/2306.15595v2#S2"}>{"Position Interpolation analysis"}</a>{" help distinguish the exact rotation identity from assumptions about longer-distance behavior."}</Prose>

<H3>{"Coordinate layout and partial rotation"}</H3>

<Prose>{"The last examples paired neighbouring coordinates. Could another implementation pair different entries without changing the geometry? Follow the four numbers of q into the other layout; a pair keeps its colour."}</Prose>

<PairLayoutFigure />

<Prose>{"The order [0, 2, 1, 3] puts the two members of each pair into opposite halves. The turned output must return through the reverse mapping. Loading the same projection weights but pairing their outputs differently computes a different comparison."}</Prose>

<Prose>{"Our implementation pairs adjacent entries "}<code>{"(0,1),(2,3),…"}</code>{". Another valid convention pairs the first half with the second half: "}<InlineMath>{"(0,d_k/2),(1,d_k/2+1),\\ldots"}</InlineMath>{". For four coordinates, the permutation "}<code>{"[0,2,1,3]"}</code>{" converts the adjacent representation into the half-split representation. Permute the projection outputs, frequencies and inverse mapping consistently, and these are two coordinate descriptions of the same operation. The word “RoPE” in a checkpoint’s description does not say which layout it uses."}</Prose>

<Prose>{"Must every coordinate turn? Choose how many of the two pairs turn, for the same query at position 3 and key at position 7."}</Prose>

<PartialLab />

<Prose>{"Some architectures rotate only an even number "}<InlineMath>{"d_r\\leq d_k"}</InlineMath>{" of coordinates. Split q and k into rotary and unrotated portions:"}</Prose>

<div className="neural-equation"><MathBlock>{"(q_m^R)^\\top R_{n-m}k_n^R+(q_m^C)^\\top k_n^C."}</MathBlock></div>

<Prose>{"The content-only term and the relative positional term coexist. State whether frequencies use "}<InlineMath>{"d_r"}</InlineMath>{" or a checkpoint-specific rule; the model width is not a substitute. We will use this split again in "}<a href={"/learn/path/full-curriculum/multi-head-latent-attention-mla?module=deep-learning-fundamentals"}>{"Multi-Head Latent Attention"}</a>{"."}</Prose>

<Prose>{"Values are unrotated in the standard mechanism taught here, because the weights already determine how their content is mixed. Rotating values would define a different architecture and requires explaining how its output coordinates transform. It is not an impossible mathematical operation or proof that every such variant trains poorly."}</Prose>

<H3>Deeper: a rotated linear read is a different operator</H3>

<Prose>Does rotary geometry require softmax? We now change the attention operator and keep the two-coordinate turn. A feature map is a function applied to each projected Q/K vector. One strictly positive map is ELU(x)+1: it returns x+1 when x≥0 and exp(x) otherwise, coordinate by coordinate. Positive mapped vectors have positive ordinary dot products. For this worked case its outputs are already [1,1]. Two donors carry values 2 and 6 at coordinates 0 and π, with query coordinate 0 and frequency 1 radian per coordinate unit. The noninteger coordinate π makes a half-turn exact, although no token sits there.</Prose>

<Prose>Write φ for the query feature map, ψ for the key feature map, and Aₘ for the allowed key indices of query m. Here φ names a function on content, rather than the rotation angle used earlier; the turn remains R. The first line of the drawing builds the numerator and the second divides it.</Prose>

<LinearReadFigure />

<Prose>The half turn sends the second key feature to [−1,−1], so its dot product with the query is −2; multiplied by value 6 this contributes −12. The first dot is +2 and contributes +4. The denominator uses the unturned positive features, whose masses are 2 and 2. The result is (4−12)/(2+2)=−2. It lies outside the values’ interval [2,6]: signed coefficients 0.5 and −0.5 neither sum to one nor form probabilities. With no rotations, the ordinary positive-feature read would instead return 4.</Prose>

<Prose>Using those two feature maps and the allowed-key set, the RoFormer paper’s linear variant is</Prose>

<MathBlock>{"y_m=\\frac{\\sum_{n\\in\\mathcal A_m}(R_m\\phi(q_m))^\\top(R_n\\psi(k_n))v_n}{\\sum_{n\\in\\mathcal A_m}\\phi(q_m)^\\top\\psi(k_n)}."}</MathBlock>

<Prose>This is the paper’s separate rotated-numerator, unrotated-denominator choice. Strictly positive maps with at least one legal key give a positive denominator; a map that can output all zeros needs a boundary policy. Rotating the denominator as well can cause cancellation to zero. Keeping it positive prevents that particular cancellation, but does not turn the signed numerator into softmax attention. A causal read includes only the permitted prefix in both sums.</Prose>

<Prose>Why can this avoid a query×key matrix? First collect S=Σ(Rₙψ(kₙ))vₙᵀ, a feature-width×value-width array, and z=Σψ(kₙ), a feature-width vector. A query then uses (Rₘφ(qₘ))ᵀS divided by φ(qₘ)ᵀz. Updating these two summaries per new key gives a causal prefix implementation; recomputing each prefix independently would lose that benefit. For fixed feature widths the cost grows with L instead of L²; large feature widths, cancellation and floating-point conditioning still matter. This reassociation changes neither the chosen operator nor its signed nature. It does not exactly reproduce the exponential softmax kernel in §3.</Prose>

<Prose>The program computes the summary in NumPy, compares it with explicit pair sums, and repeats the function with ordinary PyTorch operations. It rejects a zero mass and checks the gradients of the features and values. It accepts already-mapped features; add the map and its derivative in a complete model. The later <a href="/learn/path/full-curriculum/sparse-linear-attention-variants?module=deep-learning-fundamentals">Linear Attention lesson</a> develops feature approximations, recurrent summaries and their model-level evaluation. Read <a href="https://arxiv.org/html/2104.09864v5#S3.SS3">RoFormer §3.3</a> for this particular integration.</Prose>

<CodeBlock language="python" filename="rotary-linear-read.py" downloadUrl="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/rotary-linear-read.py">{"\"\"\"RoFormer's rotated-numerator / unrotated-denominator linear read.\n\nRequires NumPy and PyTorch. No training or downloaded model.\nRun: python rotary-linear-read.py\nInputs are ALREADY nonnegative feature-map outputs, not raw Q/K.\nThis operator does not compute softmax attention or probability weights.\n\"\"\"\nimport numpy as np\nimport torch\n\n\ndef turn(rows, ids, theta):\n    paired = rows.reshape(len(rows), -1, 2)\n    a = ids[:, None] * theta[None, :]\n    c, s = np.cos(a), np.sin(a)\n    x, y = paired[..., 0], paired[..., 1]\n    return np.stack((x*c-y*s, x*s+y*c), -1).reshape(rows.shape)\n\n\ndef linear_rotary_read(query_features, key_features, values, query_ids, key_ids, theta):\n    q, k, v, m, n, frequency = [np.asarray(a, dtype=np.float64) for a in\n                               (query_features, key_features, values, query_ids, key_ids, theta)]\n    if q.ndim != 2 or k.ndim != 2 or v.ndim != 2 or q.shape[1] != k.shape[1]:\n        raise ValueError('Q/K must be row arrays with the same positive even width; V is a row array.')\n    width = q.shape[1]\n    if not len(q) or not len(k) or width < 2 or width % 2 or not v.shape[1]:\n        raise ValueError('Nonempty rows, values and positive even feature width required.')\n    if len(k) != len(v) or m.shape != (len(q),) or n.shape != (len(k),) or frequency.shape != (width//2,):\n        raise ValueError('Query/key IDs and rotary frequencies must match their arrays.')\n    if not all(np.isfinite(a).all() for a in (q,k,v,m,n,frequency)) or (q<0).any() or (k<0).any():\n        raise ValueError('Finite inputs and nonnegative feature-map outputs required.')\n    rq, rk = turn(q,m,frequency), turn(k,n,frequency)\n    # Key/value summary is width x value-width, rather than query-count x key-count.\n    summary = rk.T @ v\n    key_mass = k.sum(axis=0)\n    denominator = q @ key_mass\n    if (denominator <= 0).any():\n        raise ValueError('Each query needs a strictly positive unrotated normalization mass.')\n    return (rq @ summary) / denominator[:,None]\n\n\ndef ordinary_read(q,k,v,m,n,theta):\n    def rotation(x,ids):\n        pair=x.reshape(len(x),-1,2)\n        a=ids[:,None]*theta[None,:]\n        c,s=a.cos(),a.sin()\n        return torch.stack((pair[...,0]*c-pair[...,1]*s,\n                            pair[...,0]*s+pair[...,1]*c),-1).reshape_as(x)\n    # Ordinary differentiable tensor operations use the same reordering of sums.\n    summary=rotation(k,n).transpose(0,1) @ v\n    numerator=rotation(q,m) @ summary\n    denominator=q @ k.sum(dim=0)\n    return numerator/denominator[:,None]\n\n\ndef main():\n    q=np.array([[1.,1.]])\n    k=np.array([[1.,1.],[1.,1.]])\n    v=np.array([[2.],[6.]])\n    m=np.array([0.]); n=np.array([0.,np.pi]); theta=np.array([1.])\n    output=linear_rotary_read(q,k,v,m,n,theta)\n    np.testing.assert_allclose(output,[[-2.]],atol=1e-12)\n    explicit=(turn(q,m,theta) @ turn(k,n,theta).T) @ v/(q @ k.T).sum(axis=1,keepdims=True)\n    np.testing.assert_allclose(output,explicit,atol=1e-12)\n    args=[torch.tensor(a,dtype=torch.float64,requires_grad=i<3) for i,a in enumerate((q,k,v,m,n,theta))]\n    native=ordinary_read(*args)\n    np.testing.assert_allclose(native.detach().numpy(),output,atol=1e-12)\n    native.sum().backward()\n    largest=0.\n    for index in range(3):\n        for cell in np.ndindex(args[index].shape):\n            plus=[a.copy() for a in (q,k,v,m,n,theta)]\n            minus=[a.copy() for a in (q,k,v,m,n,theta)]\n            plus[index][cell]+=1e-5; minus[index][cell]-=1e-5\n            difference=(linear_rotary_read(*plus).sum()-linear_rotary_read(*minus).sum())/2e-5\n            error=abs(difference-args[index].grad[cell].item())\n            largest=max(largest,error)\n            assert error<1e-9\n    # Shift all coordinates together: both numerator rotations cancel their common turn.\n    np.testing.assert_allclose(linear_rotary_read(q,k,v,m+20,n+20,theta),output,atol=1e-12)\n    try:\n        linear_rotary_read(np.zeros_like(q),k,v,m,n,theta)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('A zero denominator must be rejected.')\n    print('Signed coefficients [0.5, -0.5]; result:',output.ravel().tolist())\n    print('Explicit pairs, ordinary tensor route, common shift and zero-mass boundary passed.')\n    print('All Q/K-feature/V gradients: max central-difference error',largest)\n\n\nif __name__=='__main__':\n    main()\n"}</CodeBlock>

<CodeBlock language="text" kind="output" filename="rotary-linear-read-output.txt">{"Signed coefficients [0.5, -0.5]; result: [-2.0]\nExplicit pairs, ordinary tensor route, common shift and zero-mass boundary passed.\nAll Q/K-feature/V gradients: max central-difference error 2.875588656081618e-11"}</CodeBlock>

<H2>{"4. ALiBi: express a preference in logit space"}</H2>

<H3>{"A score penalty has a precise probabilistic effect"}</H3>

<Prose>{"RoPE changes the geometry. Can distance instead act directly on the score? This section uses entry point 3."}</Prose>

<EntryStrip at={2} note="a distance penalty is added here" />

<Prose>{"Each key below starts at its content score (the dot) and drops by a penalty for every position between it and the query. The white bar is its final score. Find a penalty at which the distant but well-matching key 0 stops winning, then move the query back."}</Prose>

<AlibiLab />

<Prose>{"Read each column down: content, penalty, their sum, then the share after softmax. At the starting settings key 0 wins although it has the largest penalty. Moving the query back forbids the later keys outright, which no penalty can do. The last sentence compares two shares; such a ratio is called an "}<strong>{"odds ratio"}</strong>{"."}</Prose>

<Prose>{"In causal attention, query position "}<InlineMath>{"i"}</InlineMath>{" may read key positions "}<InlineMath>{"j\\leq i"}</InlineMath>{". "}<strong>{"Attention with Linear Biases"}</strong>{", ALiBi, uses"}</Prose>

<div className="neural-equation"><MathBlock>{"s_{ij}=q_i^\\top k_j/\\sqrt{d_k}-a_h(i-j),\\qquad a_h>0."}</MathBlock></div>

<Prose>{"The positive slope "}<InlineMath>{"a_h"}</InlineMath>{" is fixed per head in the original scheme. Future positions remain masked. This finite penalty does not replace a causal or padding mask: it discourages a distant legal key; a mask prohibits a key."}</Prose>

<Prose>{"For two legal keys j and r, softmax gives the exact odds ratio"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{A_{ij}}{A_{ir}}\n=\\exp(c_{ij}-c_{ir})\\exp[-a_h((i-j)-(i-r))],"}</MathBlock></div>

<Prose>{"where "}<InlineMath>{"c"}</InlineMath>{" denotes scaled content scores. If content scores tie, an extra distance "}<InlineMath>{"D"}</InlineMath>{" multiplies the odds by "}<InlineMath>{"e^{-a_hD}"}</InlineMath>{". With "}<InlineMath>{"a_h=0.5,D=10"}</InlineMath>{", the factor is 0.006738, not one-half. The distance that halves these equal-content odds is "}<InlineMath>{"\\ln2/a_h\\approx1.3863"}</InlineMath>{". These are odds between keys; an individual normalized probability also depends on all other keys."}</Prose>

<Prose>{"The logit penalty grows linearly. The induced multiplicative factor in unnormalized attention grows or decays exponentially. That connection makes the name and effect easier to remember."}</Prose>

<H3>{"Content can overcome the preference"}</H3>

<Prose>{"Consider a query in slot 3 and keys in slots 0–3. Suppose their scaled content scores are "}<code>{"[2,0,0,0]"}</code>{". With slope 0.5:"}</Prose>

<Table caption={"Four keys with slope 0.5"} headings={["Key position","Distance","Content score","Bias","Final score","Attention share"]} rows={[["0","3","2","−1.5","0.5","0.455054"],["1","2","0","−1.0","−1.0","0.101536"],["2","1","0","−0.5","−0.5","0.167405"],["3","0","0","0","0","0.276004"]]} />

<Prose>{"Without the bias, key 0 receives 0.711235. The distance penalty weakens its advantage, but it still gets the largest weight. The model can learn content scores that counteract a fixed penalty; the penalty itself does not learn. There is no hard finite attention window in this formula."}</Prose>

<Prose>{"Now let the query move to a new slot 4 whose key also has content score 0. Every old key is one position farther away, so all their penalties grow by the same 0.5. Key 0’s share falls from 0.455 to 0.313 because there is another competitor. Its odds against key 1 stay at 4.48."}</Prose>

<H3>{"Different slopes, different preferences"}</H3>

<Prose>{"One distance can matter more in one head than in another. Choose the number of heads and compare how quickly each head’s odds fall for a key with equal content."}</Prose>

<SlopeLab />

<Prose>{"For a power-of-two head count H, the original schedule gives"}</Prose>

<div className="neural-equation"><MathBlock>{"a_h=2^{-8h/H},\\quad h=1,\\ldots,H."}</MathBlock></div>

<Prose>{"With eight heads the slopes are 1/2, 1/4,…, 1/256. With two heads they are 1/16 and 1/256, not 1/2 and 1/256. With sixteen heads the first is "}<InlineMath>{"1/\\sqrt2"}</InlineMath>{". Steeper slopes prefer shorter distances more strongly when content scores are comparable. Head behavior still depends on its learned Q/K features."}</Prose>

<Prose>{"The "}<a href={"https://github.com/ofirpress/attention_with_linear_biases/blob/master/fairseq/models/transformer.py#L693"}>{"author's implementation"}</a>{" extends the schedule to a non-power-of-two count by keeping a lower power-of-two schedule and inserting selected slopes from the doubled schedule. Its three-head result is "}<code>{"[1/16,1/256,1/4]"}</code>{". Match that order when you load such a checkpoint."}</Prose>

<Prose>{"There is also a useful implementation identity. For one causal row,"}</Prose>

<div className="neural-equation"><MathBlock>{"-a_h(i-j)=a_hj-a_hi."}</MathBlock></div>

<Prose>{"The last term is constant across that row. Softmax ignores a common additive constant, so adding "}<InlineMath>{"a_hj"}</InlineMath>{" alone gives the same probabilities if the legal key set is the same. This permits compact bias construction. It does not mean you can omit the causal mask or forget which entries belong to a packed sequence."}</Prose>

<Prose>{"The "}<a href={"https://arxiv.org/html/2108.12409v2#S3"}>{"ALiBi paper"}</a>{" reports length-extrapolation results in specified language-model experiments. It does not prove that this bias solves every long-range task, that all distant facts remain retrievable or that runtime overhead is identical across kernels."}</Prose>

<H3>{"Bidirectional distance needs a direction decision"}</H3>

<Prose>{"The rule so far looks only backwards. In an encoder that reads both directions, what survives if the penalty uses absolute distance? Reverse the order of four records."}</Prose>

<SymmetricBiasFigure />

<Prose>{"The two matrices are identical because |i−j| is unchanged by the reversal. The matrix knows which records are close, but not which end is the beginning."}</Prose>

<Prose>{"This encoder version adds "}<InlineMath>{"-a_h|i-j|"}</InlineMath>{". It favors proximity on either side. But absolute distance cannot tell left from right. Reverse a sequence of length "}<InlineMath>{"L"}</InlineMath>{": slots i, j become "}<InlineMath>{"L-1-i,L-1-j"}</InlineMath>{", and their absolute distance is unchanged."}</Prose>

<Prose>{"If all other operations are shared per row and the final readout is mean pooling, this symmetric adaptation produces the same prediction for a trajectory and its reversal. The real investigation below demonstrates it. The original causal ALiBi model already has a directed mask, so this particular reversal argument does not apply to it."}</Prose>

<H2>{"5. Other relative encodings explain the design space"}</H2>

<H3>{"A learned relation vector: Shaw-style attention"}</H3>

<Prose>{"A fixed turn and a fixed penalty decide in advance what a distance means. Could training decide instead? Below, the signed offset, key position minus query position, selects one of five learned rows. Offsets beyond ±2 share the end rows. One table acts on the score and the other on the message."}</Prose>

<RelationVectorLab />

<Prose>{"The key relation joins the projected key inside the dot product, so the same offset can matter differently to different queries. The value relation joins the message before mixing, so the output can carry the relation itself."}</Prose>

<Prose>{"An offset can be represented by a trainable vector instead of a fixed rotation or scalar penalty. For query i, key j, set "}<InlineMath>{"r=\\operatorname{clip}(j-i,-k,k)"}</InlineMath>{". A Shaw-style head uses"}</Prose>

<div className="neural-equation"><MathBlock>{"s_{ij}=\\frac{q_i^\\top(k_j+a_r^K)}{\\sqrt{d_k}},\\qquad\ny_i=\\sum_j A_{ij}(v_j+a_r^V)."}</MathBlock></div>

<Prose>{"The score contribution "}<InlineMath>{"q_i^\\top a_r^K"}</InlineMath>{" depends on what the query seeks. With "}<InlineMath>{"q=[2,0]"}</InlineMath>{", relation vector "}<code>{"[0.5,1]"}</code>{" adds 1 to the unscaled dot product. Another query "}<code>{"[0,2]"}</code>{" gets 2 from that same relation. A learned scalar bias cannot express this particular query-dependent distinction on its own."}</Prose>

<Prose>{"Clipping at "}<InlineMath>{"k=2"}</InlineMath>{" assigns offsets −9 and −2 to the same relation category. This saves parameters but deliberately loses their exact distance at this component. There are "}<InlineMath>{"2k+1"}</InlineMath>{" relation vectors per table; the value relation can convey which relation supplied information, beyond just changing the weight. The "}<a href={"https://aclanthology.org/N18-2074.pdf"}>{"original relation-aware attention paper §§3.1–3.3"}</a>{" develops this construction and its efficient decomposition."}</Prose>

<H3>{"A learned scalar by distance bucket: T5-style bias"}</H3>

<Prose>{"What if a single learned number per distance is enough? T5 sorts distances into buckets and looks up one learned number per bucket. Try small offsets, then large ones, then negative ones."}</Prose>

<BucketLab />

<Prose>{"The first eight buckets hold one distance each. Later buckets cover wider ranges, and the last one holds everything from 91 on. Earlier and later keys use separate halves of the table. A bucket chooses a bias; it never permits reading a future key."}</Prose>

<Prose>{"The model learns one such number per head and bucket and adds it to the content score. Unlike ALiBi, it need not be monotone in distance."}</Prose>

<Prose>{"For the common bidirectional 32-bucket, maximum-distance 128 configuration, divide the buckets by direction. Within one direction, distances 0–7 have exact bins and larger distances enter logarithmically widening bins. Under the "}<a href={"https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/models/t5/modeling_t5.py#L198"}>{"T5 implementation's key-minus-query convention"}</a>{":"}</Prose>

<Table caption={"Offset to bucket"} headings={[<>{"Offset "}<InlineMath>{"j-i"}</InlineMath></>,"Bucket"]} rows={[["−129","15"],["−128","15"],["−16","10"],["−8","8"],["−7","7"],["−1","1"],["0","0"],["1","17"],["7","23"],["8","24"],["16","26"],["128","31"],["129","31"]]} />

<Prose>{"The bucket number is an index, not a magnitude. Bucket 31's learned value might be positive or negative. Positions 128 and 129 sharing a bin means this bias component cannot distinguish those two distances; content and other layers may still distinguish their tokens."}</Prose>

<Prose>{"For distance "}<InlineMath>{"D"}</InlineMath>{" in one direction, with "}<InlineMath>{"B"}</InlineMath>{" available buckets and exact range "}<InlineMath>{"E=B/2"}</InlineMath>{", the large-distance index is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\min\\left(B-1,\\;E+\\left\\lfloor\n\\frac{\\ln(D/E)}{\\ln(D_{\\max}/E)}(B-E)\n\\right\\rfloor\\right)."}</MathBlock></div>

<Prose>{"Use the exact index "}<InlineMath>{"D"}</InlineMath>{" for "}<InlineMath>{"D<E"}</InlineMath>{", and add the direction offset afterward. A causal variant allocates buckets differently because future keys are prohibited. It still needs the causal mask; mapping an illegal future offset to a bucket does not authorize attention to it."}</Prose>

<Prose>{"T5's original attention parameterization also omits the usual explicit "}<InlineMath>{"1/\\sqrt{d_k}"}</InlineMath>{" score scale. Loading a T5 checkpoint therefore means matching its whole attention rule, not only its buckets."}</Prose>

<Prose>{"These methods are alternatives with different expressive choices. There is no historical rule that every later method strictly replaces every earlier one."}</Prose>

<H3>{"Implement both learned relative routes"}</H3>

<Prose>{"How do the lookup, matching and message routes translate into code? In the program below, q and k store positions as rows. The offset array has one query×key entry per comparison. Clipping or bucketing makes integer lookup indices; every repeated index contributes to that same parameter row. The independent allowed array decides which keys enter the normalization."}</Prose>

<Prose>{"The NumPy Shaw operator explicitly computes q·aᴷ and the weighted aⱽ messages. Its temporary relation arrays need space proportional to queries × keys × width; this transparent route is suited to small experiments, while a fused or grouped implementation is needed at large lengths. The PyTorch version uses nn.Embedding for both relation tables and SDPA for the ordinary value mixture, then adds the relation-value mixture. A float SDPA bias is already in logit units, so the relative key dot is scaled exactly once. Native T5 uses scale=1."}</Prose>

<CodeBlock language="python" filename="relative-position-operators.py" downloadUrl="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/relative-position-operators.py">{"\"\"\"Transparent Shaw/T5 attention and ordinary PyTorch composition.\n\nRun: python relative-position-operators.py\nRequires NumPy and PyTorch. One head, float64, no dropout.\nRows are sequence positions; relation offset is key ID minus query ID.\nThese small operators teach relative lookup and both gradient routes. They are\nnot optimized kernels: Shaw explicitly materializes Lq x Lk x d relations.\n\"\"\"\nimport math\nimport numpy as np\nimport torch\nfrom torch import nn\nfrom torch.nn import functional as F\n\n\ndef validate_rows(q, k, v, q_ids, k_ids, allowed):\n    q, k, v = (np.asarray(a, dtype=np.float64) for a in (q, k, v))\n    q_ids, k_ids = (np.asarray(a) for a in (q_ids, k_ids))\n    if not all(np.issubdtype(a.dtype, np.integer) for a in (q_ids, k_ids)):\n        raise ValueError('Position IDs must be integers.')\n    allowed = np.asarray(allowed, dtype=bool)\n    if (q.ndim != 2 or k.ndim != 2 or v.ndim != 2\n            or not len(q) or not len(k) or not q.shape[1] or not v.shape[1]\n            or q.shape[1] != k.shape[1] or k.shape[0] != v.shape[0]\n            or q_ids.shape != (q.shape[0],) or k_ids.shape != (k.shape[0],)\n            or allowed.shape != (q.shape[0], k.shape[0])\n            or not allowed.any(axis=-1).all()\n            or not all(np.isfinite(a).all() for a in (q, k, v))):\n        raise ValueError('Finite compatible rows, IDs and one legal key per query required.')\n    return q, k, v, q_ids, k_ids, allowed\n\n\ndef stable_weights(scores, allowed):\n    masked = np.where(allowed, scores, -np.inf)\n    exponent = np.exp(masked - masked.max(axis=-1, keepdims=True))\n    return exponent / exponent.sum(axis=-1, keepdims=True)\n\n\ndef shaw_attention(q, k, v, q_ids, k_ids, allowed, key_table, value_table):\n    q, k, v, q_ids, k_ids, allowed = validate_rows(q, k, v, q_ids, k_ids, allowed)\n    key_table, value_table = map(np.asarray, (key_table, value_table))\n    if (key_table.ndim != 2 or key_table.shape[0] % 2 != 1\n            or value_table.shape != (key_table.shape[0], v.shape[1])\n            or key_table.shape[1] != q.shape[1]\n            or not np.isfinite(key_table).all() or not np.isfinite(value_table).all()):\n        raise ValueError('Use matching finite odd-row key/value relation tables.')\n    radius = (key_table.shape[0] - 1) // 2\n    offsets = k_ids[None, :] - q_ids[:, None]\n    indices = np.clip(offsets, -radius, radius) + radius\n    relation_keys, relation_values = key_table[indices], value_table[indices]\n    scores = (q @ k.T + np.einsum('id,ijd->ij', q, relation_keys)) / math.sqrt(q.shape[1])\n    weights = stable_weights(scores, allowed)\n    output = weights @ v + np.einsum('ij,ijv->iv', weights, relation_values)\n    return output, weights, indices\n\n\ndef t5_buckets(offsets, bidirectional=True, buckets=32, max_distance=128):\n    offsets = np.asarray(offsets)\n    if not np.issubdtype(offsets.dtype, np.integer):\n        raise ValueError('T5 bucket offsets must be integers.')\n    if buckets < 4 or buckets % 2 or max_distance <= buckets // 2:\n        raise ValueError('Even bucket count and a larger saturation distance required.')\n    per_direction = buckets // 2 if bidirectional else buckets\n    direction = (offsets > 0).astype(np.int64) * per_direction if bidirectional else 0\n    distance = np.abs(offsets) if bidirectional else np.maximum(-offsets, 0)\n    exact = per_direction // 2\n    # Clamp only the logarithm input: near distances still use their exact bins.\n    large = exact + np.floor(np.log(np.maximum(distance, exact) / exact)\n                             / math.log(max_distance / exact)\n                             * (per_direction - exact)).astype(np.int64)\n    return direction + np.where(distance < exact, distance, np.minimum(large, per_direction - 1))\n\n\ndef t5_attention(q, k, v, q_ids, k_ids, allowed, bias_table, bidirectional=True):\n    q, k, v, q_ids, k_ids, allowed = validate_rows(q, k, v, q_ids, k_ids, allowed)\n    bias_table = np.asarray(bias_table, dtype=np.float64)\n    if bias_table.shape != (32,) or not np.isfinite(bias_table).all():\n        raise ValueError('Use a finite 32-entry scalar bias table.')\n    indices = t5_buckets(k_ids[None, :] - q_ids[:, None], bidirectional)\n    # Native T5's score scale is 1; it does not divide by sqrt(d).\n    weights = stable_weights(q @ k.T + bias_table[indices], allowed)\n    return weights @ v, weights, indices\n\n\ndef ordinary_shaw(q, k, v, q_ids, k_ids, allowed, key_embedding, value_embedding):\n    radius = (key_embedding.num_embeddings - 1) // 2\n    index = (k_ids[None, :] - q_ids[:, None]).clamp(-radius, radius) + radius\n    a_key, a_value = key_embedding(index), value_embedding(index)\n    scale = 1 / math.sqrt(q.shape[-1])\n    scores = (q @ k.T + torch.einsum('id,ijd->ij', q, a_key)) * scale\n    weights = scores.masked_fill(~allowed, -torch.inf).softmax(-1)\n    # SDPA handles the ordinary V mixture. Its float mask is already a logit bias,\n    # so the relative dot must be scaled once before being placed in the mask.\n    bias = (torch.einsum('id,ijd->ij', q, a_key) * scale).masked_fill(~allowed, -torch.inf)\n    content_output = F.scaled_dot_product_attention(q, k, v, attn_mask=bias,\n                                                   dropout_p=0.0, scale=scale)\n    return content_output + torch.einsum('ij,ijv->iv', weights, a_value), weights, index\n\n\ndef ordinary_t5(q, k, v, q_ids, k_ids, allowed, bias_embedding):\n    indices = torch.as_tensor(t5_buckets((k_ids[None, :] - q_ids[:, None]).numpy()))\n    bias = bias_embedding(indices).squeeze(-1).masked_fill(~allowed, -torch.inf)\n    return F.scaled_dot_product_attention(q, k, v, attn_mask=bias, dropout_p=0.0, scale=1.0)\n\n\ndef central_gradient(fn, array, step=1e-5):\n    result = np.zeros_like(array)\n    for index in np.ndindex(array.shape):\n        original = array[index]\n        array[index] = original + step\n        positive = fn()\n        array[index] = original - step\n        negative = fn()\n        array[index] = original\n        result[index] = (positive - negative) / (2 * step)\n    return result\n\n\ndef main():\n    torch.set_num_threads(1)\n    q = np.array([[2., 0.], [0., 2.]])\n    k = np.array([[1., .5], [-.5, 1.], [.25, -.5]])\n    v = np.array([[2., 0.], [0., 3.], [1., -1.]])\n    q_ids, k_ids = np.array([1, 2]), np.array([0, 1, 3])\n    allowed = k_ids[None, :] <= q_ids[:, None]\n    a_key = np.array([[-.2, .1], [.5, 1.], [0., 0.], [.25, -.5], [.1, .2]])\n    a_value = np.array([[.1, 0.], [0., .2], [0., 0.], [-.1, .3], [.2, -.1]])\n    probe = np.array([[.3, -.7], [1., .2]])\n    tq, tk, tv = [torch.tensor(a, dtype=torch.float64, requires_grad=True) for a in (q, k, v)]\n    key_embedding, value_embedding = [nn.Embedding(5, 2, dtype=torch.float64) for _ in range(2)]\n    with torch.no_grad():\n        key_embedding.weight.copy_(torch.from_numpy(a_key))\n        value_embedding.weight.copy_(torch.from_numpy(a_value))\n    torch_ids = [torch.from_numpy(a) for a in (q_ids, k_ids, allowed)]\n    output, weights, indices = ordinary_shaw(tq, tk, tv, *torch_ids, key_embedding, value_embedding)\n    scratch, scratch_weights, _ = shaw_attention(q, k, v, q_ids, k_ids, allowed, a_key, a_value)\n    np.testing.assert_allclose(output.detach().numpy(), scratch, atol=1e-12, rtol=1e-12)\n    np.testing.assert_allclose(weights.detach().numpy(), scratch_weights, atol=1e-12, rtol=1e-12)\n    (output * torch.from_numpy(probe)).sum().backward()\n    objective = lambda: float((shaw_attention(q, k, v, q_ids, k_ids, allowed, a_key, a_value)[0] * probe).sum())\n    errors = [np.max(np.abs(central_gradient(objective, array) - gradient.detach().numpy()))\n              for array, gradient in ((q, tq.grad), (k, tk.grad), (v, tv.grad),\n                                      (a_key, key_embedding.weight.grad),\n                                      (a_value, value_embedding.weight.grad))]\n    assert max(errors) < 1e-8\n    # Offset -1 repeats: the shared relation row receives both uses' gradients.\n    assert (indices == 1).sum().item() == 2\n    bias = np.linspace(-.4, .4, 32)\n    bias_embedding = nn.Embedding(32, 1, dtype=torch.float64)\n    with torch.no_grad():\n        bias_embedding.weight.copy_(torch.from_numpy(bias[:, None]))\n    for tensor in (tq, tk, tv):\n        tensor.grad = None\n    ordinary = ordinary_t5(tq, tk, tv, *torch_ids, bias_embedding)\n    transparent = t5_attention(q, k, v, q_ids, k_ids, allowed, bias)[0]\n    np.testing.assert_allclose(ordinary.detach().numpy(), transparent, atol=1e-12, rtol=1e-12)\n    (ordinary * torch.from_numpy(probe)).sum().backward()\n    objective = lambda: float((t5_attention(q, k, v, q_ids, k_ids, allowed, bias)[0] * probe).sum())\n    t5_errors = [np.max(np.abs(central_gradient(objective, array) - gradient.detach().numpy()))\n                 for array, gradient in ((q, tq.grad), (k, tk.grad), (v, tv.grad),\n                                         (bias, bias_embedding.weight.grad[:, 0]))]\n    assert max(t5_errors) < 1e-8\n    np.set_printoptions(precision=6)\n    print('Shaw outputs:', scratch)\n    print('T5 outputs:', transparent)\n    print('Maximum Shaw input/table gradient difference:', max(errors))\n    print('Maximum T5 input/table gradient difference:', max(t5_errors))\n    print('Causal future buckets do not replace the independent permission mask.')\n\n\nif __name__ == '__main__':\n    main()\n"}</CodeBlock>

<CodeBlock language="text" kind="output" filename="relative-position-operators-output.txt">{"Shaw outputs: [[1.888386 0.35626 ]\n [0.254792 2.811745]]\nT5 outputs: [[1.907453 0.138821]\n [0.548091 2.177864]]\nMaximum Shaw input/table gradient difference: 1.2526490261732803e-11\nMaximum T5 input/table gradient difference: 1.4577630769174732e-11\nCausal future buckets do not replace the independent permission mask."}</CodeBlock>

<Prose>{"The program checks every Q, K, V and table gradient against central differences. Two allowed uses of offset −1 add their gradients into the same relation row. Leaving out the value relation would define a different Shaw operator, even with the same shares."}</Prose>

<H2>{"6. A real investigation: can the model see movement direction?"}</H2>

<H3>{"The data and the question"}</H3>

<Prose>{"Return to the real "}<strong>{"Libras Movement"}</strong>{" trajectories used in the preceding lessons. Each record contains 45 ordered x/y hand-centroid samples and one of 15 movement-type labels. Class 4 is an anticlockwise arc; class 5 is a clockwise arc. These are simplified movement measurements, not complete signed-language sentences or a deployed recognition system."}</Prose>

<Prose>{"The "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI source and original metadata"}</a>{" are available under CC BY 4.0, credited to Daniel Baptista Dias, Sarajane Marques Peres and Helton Hideraldo Bíscaro. The "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/movement_libras.data"}>{"offline input"}</a>{", "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/movement_libras.names"}>{"original metadata"}</a>{" and "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/data-provenance.md"}>{"notes on the data"}</a>{" accompany this lesson. Coordinates lie in 0–1; our model uses the fixed transformation "}<InlineMath>{"2x-1"}</InlineMath>{". Position indices 0–44 describe sample order, not exact elapsed seconds."}</Prose>

<Prose>{"The practical question is: "}<strong>{"does changing direction become visible to the classifier, and how does that depend on the encoding?"}</strong>{" Accuracy on the whole dataset and sensitivity to this particular intervention are different measurements."}</Prose>

<Prose>{"The raw 360 rows contain 30 additional exact duplicates. We keep the first occurrence of each unique 90-coordinate trajectory after checking that duplicate labels agree. A fixed classwise split assigns 220 unique records to training, 50 to validation and 60 to test, with four test records per class. Whole trajectories stay together. The collection describes four performers and two sessions but does not provide reliable per-row identities, so this is a row-level study; it cannot establish performance on a new performer or session. The program’s results file lists the exact split and the duplicate groups."}</Prose>

<H3>{"Five controlled models"}</H3>

<Prose>{"Where does each position method enter this classifier? First follow one recorded point of the trajectory through the first layer, then follow all 45 through the model. Widths in the second drawing are to scale."}</Prose>

<StemFigure />

<ModelShapeFigure />

<Prose>{"The weights shown are the first three learned rows of the trained RoPE model; the other 21 features are computed the same way. In the second drawing, the amber labels repeat the entry points of §1: learned and sinusoidal vectors enter at 1, RoPE at 2 and the distance bias at 3. The side lines carry earlier features around a step and add them back."}</Prose>

<Prose>{"Each model has a 2-to-24 coordinate projection, one pre-normalized Transformer block with two heads of width 12 and a 48-wide GELU feedforward layer, final LayerNorm, mean pooling and a 24-to-15 classifier. Q/K/V and output maps have biases. LayerNorm uses epsilon "}<InlineMath>{"10^{-5}"}</InlineMath>{". There is no dropout."}</Prose>

<Table caption={"The five models"} headings={["Model","Where position enters"]} rows={[["No position","Nowhere; every row gets the same operations"],["Sinusoidal","Adds the width-24 code to the coordinate features"],["Learned","Adds a row of a learned 45 × 24 table"],["RoPE","Turns the 12-number queries and keys before they are compared"],["Symmetric ALiBi",<>{"Adds "}<InlineMath>{"-a_h|i-j|"}</InlineMath>{" in two heads, with no causal mask"}</>]]} />

<Prose>{"All shared weights start from the same values (seed 101). The learned table uses its own generator 303, initialized with standard deviation 0.02, so creating it does not change the shared weights. The table adds 1,080 parameters: 6,447 versus 5,367 in each other model. Fixed sinusoidal and RoPE frequencies use base 10000. The ALiBi slopes are 1/16 and 1/256."}</Prose>

<Prose>{"Every model gets 180 full-batch Adam updates with learning rate 0.003 and no weight decay. Select its checkpoint by validation macro-F1, then lower validation cross entropy, then the earliest exact tie. Macro-F1 averages the 15 classwise F1 scores equally. The test records are scored only after this selection. This is one seed with one training recipe for all five models, not a tuning study."}</Prose>

<Prose>{"One run on a CPU, with Python 3.12.8, PyTorch 2.6.0 and NumPy 2.4.4, gave:"}</Prose>

<Table caption={"One run of each model"} headings={["Encoding","Selected epoch","Train correct /220","Validation correct /50","Test correct /60","Test macro-F1","Test loss, nats/record"]} rows={[["None","161","210","35","37","0.610","1.293"],["Sinusoidal","154","217","38","42","0.689","1.039"],["Learned","108","220","40","40","0.656","1.017"],["RoPE","106","203","35","40","0.632","1.120"],["Symmetric ALiBi","180","218","29","39","0.624","1.288"]]} />

<Prose>{"Sinusoidal happens to have the highest test-correct count in this run. That does not establish a universal ranking. The models have different inductive biases, only one seed was run, the learned table changes parameter count, and the common hyperparameters need not suit all methods equally. The sharper result comes from the following symmetry test."}</Prose>

<H3>{"Reverse the path and inspect what changes"}</H3>

<Prose>{"The displayed example is source row 77, chosen beforehand as the first held-out class 4 record in the fixed split. All five models classify it incorrectly, which does not matter here: we only ask which edits each model notices."}</Prose>

<Prose>{"Compare two edits:"}</Prose>

<ol start={1}><li>{""}<strong>{"Move records together."}</strong>{" Reverse the storage/display order of the point records and move each original position ID with its point. The sequence meaning has not changed. Every model's pooled logits stay the same within float32 rounding, with maximum changes below "}<InlineMath>{"5\\times10^{-6}"}</InlineMath>{"."}</li><li>{""}<strong>{"Reverse the movement."}</strong>{" Reverse the points but keep slot IDs 0–44. A point formerly attached to the beginning is now attached to the end. This changes the ordered trajectory."}</li></ol>

<Prose>{"For the second edit, the largest change among the 15 class scores was:"}</Prose>

<Table caption={"The same path, reversed"} headings={["Model","Largest score change","Predicted class, before → after"]} rows={[["None","0.000005","5 → 5"],["Sinusoidal","3.652462","9 → 9"],["Learned","6.880570","7 → 5"],["RoPE","6.110607","3 → 5"],["Symmetric ALiBi","0.000001","9 → 9"]]} />

<Prose>{"The two tiny changes are rounding noise; in exact arithmetic they are zero. ALiBi’s distance matrix is unchanged by reversal after the corresponding row/column rearrangement, so the same proof as in §1 propagates through the block and mean pool. No amount of ordinary parameter training can break this architectural symmetry while its assumptions remain in place."}</Prose>

<Prose>{"The sinusoidal classifier's predicted class stays 9, but its logits change substantially. Looking only at the largest-probability class would conceal its directional sensitivity. The RoPE model's class 5 probability changes from 0.0845 to 0.9696. The reversed path has no label of its own, so this shows sensitivity, not a correct answer."}</Prose>

<H3>{"A visual workspace that exposes the mechanism"}</H3>

<Prose>{"Make those edits yourself. The drawing shows the recorded path (dashed) and the path the models read. The data measure y from the top, so small y is at the top. The hand starts on the right, passes over the top and ends on the left, which is the anticlockwise arc of class 4. Each bar is the largest change among one model’s 15 scores, next to its predicted class before and after. Try both reversals, then undo them and move one sample away."}</Prose>

<MovementLab />

<Prose>{"Storing the samples backwards changes nothing. Reversing the movement changes only the three models with a sense of direction. Moving a sample changes all five."}</Prose>

<Prose>{"The hand rests for the first half of the recording, so the early samples sit on top of each other. A model that ignores direction does not ignore the points. Mirroring sample 23, from "}<InlineMath>{"x"}</InlineMath>{" to "}<InlineMath>{"1-x"}</InlineMath>{", changes the largest score by 3.611 in the no-position model and by 3.262 in symmetric ALiBi, where the predicted class even moves from 9 to 4."}</Prose>

<Prose>{"Padding needs the same care. Append five padded points at coordinates "}<InlineMath>{"[0.75,0.75]"}</InlineMath>{", assign harmless position IDs 0, and exclude them from attention "}<strong>{"and pooling"}</strong>{". Original valid positions remain 0–44. All five models then return their unpadded scores, within rounding. Leaving the pads unmasked changes the computation; for the sinusoidal model the largest score change is 8.816. Masking keys alone is not sufficient if the final mean still includes padded query rows."}</Prose>

<Prose>{"What does attention look like inside one of these models? In the trained RoPE model, choose the sample that reads and one of the two heads. Each violet disk’s area is the share given to that sample."}</Prose>

<AttentionLab />

<Prose>{"The shares are one step inside the classifier. They do not by themselves explain its decision."}</Prose>

<H3>{"Reproduce and investigate further"}</H3>

<Prose>{"Download "}<a href="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/movement-position-study.py">{"the training program"}</a>{" and the two original data files into one folder. With Python, NumPy, PyTorch and scikit-learn installed, run:"}</Prose>

<CodeBlock language="bash" filename="train-the-models.sh">{"python movement-position-study.py"}</CodeBlock>

<Prose>{"It prints:"}</Prose>

<CodeBlock language="text" kind="output" filename="movement-position-study-output.txt">{"model       epoch  train/220  validation/50  test/60  macro-F1  test loss\nnone          161        210             35       37     0.610      1.293\nsinusoidal    154        217             38       42     0.689      1.039\nlearned       108        220             40       40     0.656      1.017\nrope          106        203             35       40     0.632      1.120\nalibi         180        218             29       39     0.624      1.288\n\nLargest change in any of the 15 scores for test record 77\nmodel       records+IDs moved  path reversed  sample 23 mirrored  5 pads masked  5 pads unmasked\nnone                0.0000048       0.000005            3.610666      0.0000014         0.975529\nsinusoidal          0.0000007       3.652462            2.787743      0.0000005         8.815833\nlearned             0.0000006       6.880570           11.566907      0.0000010         0.267308\nrope                0.0000005       6.110607            1.776613      0.0000005         0.455100\nalibi               0.0000014       0.000001            3.262474      0.0000005         9.585368\n\nPredicted class before and after reversing the path\nnone         5 -> 5\nsinusoidal   9 -> 9\nlearned      7 -> 5\nrope         3 -> 5\nalibi        9 -> 9\n\nEnvironment: python 3.12.8, numpy 2.4.4, torch 2.6.0+cu124, sklearn 1.7.2, device cpu, threads 1"}</CodeBlock>

<Prose>{"The program trains all five models from scratch in a few minutes on one CPU thread and needs no downloads."}</Prose>

<Prose>{"Repeating it elsewhere can change more than the last digits. With Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0 and scikit-learn 1.9.1, the no-position model selected epoch 107 instead of 161 and classified 33 test records instead of 37. The other four models gave the same counts in both environments. Tiny rounding differences grow over 180 updates, so the training path, the selected epoch and the counts can all move."}</Prose>

<Prose>{"Read "}<code>{"PositionClassifier.forward"}</code>{" in this order: construct the content rows; add an input position signal when selected; normalize; project Q/K/V; apply RoPE or ALiBi at its own location; mask; mix values; perform the residual/feedforward block; normalize and valid-pool; classify. Only the position step differs between the five models."}</Prose>

<Prose>{"The program also saves "}<a href="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/movement-position-results.json">{"the training history"}</a>{" and "}<a href="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/position-models.json">{"the trained weights"}</a>{". The drawings above load those weights and compute the scores in your browser; nothing is trained there."}</Prose>

<H2>{"7. Implement positions and verify cached attention"}</H2>

<H3>{"The cache needs a coordinate system"}</H3>

<Prose>{"The classifier reads a whole record at once. Text generation instead reads one new query against stored records. Below, three stored records sit at positions 7, 8 and 9, in storage slots 0, 1 and 2. The new query belongs at position 9. Turn it for another position and watch the shares; then limit which keys it may read."}</Prose>

<CacheLab />

<Prose>{"Each block shows one slot: its position, its key already turned for that position, its unturned value and its share. Turning the query for the wrong position gives no error message, only a different output. The reading limit is a separate rule: it decides which keys are allowed at all."}</Prose>

<Prose>{"A "}<strong>{"KV cache"}</strong>{" stores past keys and values so an autoregressive decoder does not project the same past tokens again at every new step. Standard RoPE implementations often cache the already-rotated keys "}<InlineMath>{"R_nk_n"}</InlineMath>{", with unrotated values. A new query at position "}<InlineMath>{"t"}</InlineMath>{" must use "}<InlineMath>{"R_tq_t"}</InlineMath>{"."}</Prose>

<Prose>{"Imagine a chunk whose real positions are 7, 8, 9. When processing its last token separately, the local query tensor has length 1. Calling "}<code>{"arange(1)"}</code>{" gives position 0, not 9. Its shape is valid, but its relative angles to the cached keys are wrong."}</Prose>

<Prose>{"Track three notions separately:"}</Prose>

<Table caption={"Three numbers to keep apart"} headings={["Quantity","Meaning","Example"]} rows={[["Logical position ID","The position used by the encoding","9"],["Cache slot","Where this key and value are stored","Slot 2 of this three-entry cache"],["Permission","Which stored entries this query may read","Positions 7, 8 and 9"]]} />

<Prose>{"In a contiguous cache these may have simple relationships. With left padding, packed documents, sliding windows, evictions or reused prefixes, they can differ. RoPE does not remove the need to maintain those relationships. Learned absolute embeddings also do not intrinsically require a separate position field in every cached vector; implementations track enough metadata for their chosen layout and next position."}</Prose>

<H3>{"A runnable, transparent reference"}</H3>

<Prose>{"This program uses NumPy and one head so that every step is visible. It computes sinusoidal codes, a strict learned lookup, adjacent-pair RoPE and the ALiBi slopes, applies a causal mask based on positions, and checks that cached attention matches a full pass. It is written to be read, not to be fast."}</Prose>

<CodeBlock language="python" filename="positions-and-cache.py" downloadUrl="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/positions-and-cache.py">{"\"\"\"Position vectors, rotary turns, ALiBi slopes and a checked cache in NumPy.\n\nRun: python positions-and-cache.py\n\"\"\"\nimport math\nimport numpy as np\n\n\ndef sinusoidal(positions, width, base=10000.0):\n    if width < 2 or width % 2:\n        raise ValueError(\"Use an even encoding width of at least two.\")\n    positions = np.asarray(positions, dtype=np.float64)\n    frequencies = base ** (-np.arange(0, width, 2) / width)\n    angles = positions[..., None] * frequencies\n    return np.stack((np.sin(angles), np.cos(angles)), -1).reshape(\n        *positions.shape, width)\n\n\ndef learned_positions(table, positions):\n    positions = np.asarray(positions)\n    if not np.issubdtype(positions.dtype, np.integer):\n        raise ValueError(\"Table positions must be integers.\")\n    if np.any(positions < 0) or np.any(positions >= len(table)):\n        raise ValueError(\"Position is outside the learned table.\")\n    return table[positions]\n\n\ndef rotate(values, positions, base=10000.0):\n    values = np.asarray(values, dtype=np.float64)\n    width = values.shape[-1]\n    if width < 2 or width % 2:\n        raise ValueError(\"Use an even rotary width of at least two.\")\n    angles = np.asarray(positions)[..., None] * base ** (\n        -np.arange(0, width, 2) / width)\n    even, odd = values[..., 0::2], values[..., 1::2]\n    return np.stack((even * np.cos(angles) - odd * np.sin(angles),\n                     even * np.sin(angles) + odd * np.cos(angles)),\n                    -1).reshape(values.shape)\n\n\ndef slopes(head_count):\n    if head_count < 1:\n        raise ValueError(\"A head count must be positive.\")\n    def powers(count):\n        start = 2 ** (-2 ** -(math.log2(count) - 3))\n        return [start ** (index + 1) for index in range(count)]\n    lower = 2 ** int(math.floor(math.log2(head_count)))\n    if lower == head_count:\n        return np.array(powers(lower))\n    return np.array(powers(lower) + powers(2 * lower)[::2][:head_count-lower])\n\n\ndef mix(query, keys, values, query_ids, key_ids, mode, slope=.5):\n    query_ids, key_ids = np.asarray(query_ids), np.asarray(key_ids)\n    scores = query @ keys.T / math.sqrt(query.shape[-1])\n    if mode == \"alibi\":\n        scores -= slope * (query_ids[:, None] - key_ids[None, :])\n    legal = key_ids[None, :] <= query_ids[:, None]\n    if np.any(~legal.any(axis=-1)):\n        raise ValueError(\"Every query needs at least one legal key.\")\n    scores = np.where(legal, scores, -np.inf)\n    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))\n    weights /= weights.sum(axis=-1, keepdims=True)\n    return weights @ values\n\n\nq = np.array([[1, 0, .5, -1], [.5, 1, -1, .25], [2, -.5, .25, 1]])\nk = np.array([[.5, 1, 1, 0], [1, -.5, .5, 1], [-.5, .75, 1, -1]])\nv = np.array([[2, 0], [0, 3], [1, -1]])\npositions = np.array([7, 8, 9])\n\nprint(\"position 1:\", np.round(sinusoidal([1], 8)[0], 3))\nprint(\"three-head slopes:\", slopes(3))\ntable = np.array([[.2, 0], [0, .3], [-.1, .1]])\nprint(\"learned slots 2,0:\", learned_positions(table, [2, 0]))\n\nfor mode in (\"rope\", \"alibi\"):\n    q_used = rotate(q, positions) if mode == \"rope\" else q\n    k_used = rotate(k, positions) if mode == \"rope\" else k\n    full = mix(q_used, k_used, v, positions, positions, mode)\n\n    # Prefill positions 7 and 8, then append a correctly positioned new key.\n    cached_keys, cached_values = k_used[:2].copy(), v[:2].copy()\n    cached_keys = np.concatenate((cached_keys, k_used[2:]), axis=0)\n    cached_values = np.concatenate((cached_values, v[2:]), axis=0)\n    last = mix(q_used[2:], cached_keys, cached_values,\n               positions[2:], positions, mode)\n    print(mode, \"last:\", np.round(last[0], 6),\n          \"matches full:\", np.allclose(last, full[2:], atol=1e-12))\n\n# Keep the legal cache entries fixed, but give the query the wrong RoPE angle.\nwrong = mix(rotate(q[2:], [0]), rotate(k, positions), v,\n            [9], positions, \"rope\")\nprint(\"wrong query angle:\", np.round(wrong[0], 6))\n"}</CodeBlock>

<Prose>{"Running it prints:"}</Prose>

<CodeBlock language="text" kind="output" filename="positions-and-cache-output.txt">{"position 1: [0.841 0.54  0.1   0.995 0.01  1.    0.001 1.   ]\nthree-head slopes: [0.0625     0.00390625 0.25      ]\nlearned slots 2,0: [[-0.1  0.1]\n [ 0.2  0. ]]\nrope last: [1.035332 1.29716 ] matches full: True\nalibi last: [0.340434 2.281648] matches full: True\nwrong query angle: [0.65852  1.291697]"}</CodeBlock>

<Prose>{"For the RoPE last query, the actual weights over positions 7, 8, 9 are approximately "}<code>{"[0.487697,0.452366,0.059937]"}</code>{". With the wrong query angle they become "}<code>{"[0.185156,0.526635,0.288209]"}</code>{". Comparing the actual output with a full causal reference catches the bug."}</Prose>

<Prose>{"Three more edits are worth knowing. Changing a stored value changes the output but not the shares. Storing the three records in another order, each with its key, value and position, changes neither the output nor any record’s share. Changing one record’s position turns its key differently and can also change whether it may be read."}</Prose>

<H3>{"Match position geometry to the ordinary attention API"}</H3>

<Prose>{"One detail of learned tables matters when you use the library. If a batch asks for row 7 twice and row 9 once, how much gradient does each table row receive?"}</Prose>

<RowGradientFigure />

<Prose>{"The "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/position_library_bridge.py"}>{"library version"}</a>{" composes standard adjacent-pair RoPE and ALiBi with PyTorch SDPA. The first transforms Q/K before matching; the second supplies a floating additive score mask containing both distance penalties and negative infinity on illegal entries. A boolean mask would express legality alone. The program compares direct and API values and gradients for two offset queries reading four cached keys, with explicit positions 7–10 and zero dropout. Run "}<code>{"python position_library_bridge.py"}</code>{" with PyTorch."}</Prose>

<Prose>{"Learned absolute positions take the ordinary "}<code>{"nn.Embedding"}</code>{" route. The same program checks its output against direct table indexing and shows why position ID 7 appearing twice accumulates two gradient contributions into row 7, while unused rows remain unchanged. Fixed sinusoids and prescribed ALiBi slopes have no trainable table unless we deliberately introduce one. "}</Prose>

<Prose>{"This mapping is for the exact conventions taught here, not blanket parity with every checkpoint's RoPE. Half-split pairing, partial rotation, changed bases and context scaling are explicit different transformations in §§3/8. For a checkpoint, follow its own configuration and code."}</Prose>

<Prose>{""}<strong>{"Change the constraint:"}</strong>{" add 100 to both query and key IDs, preserving their legal relation, then add 100 only to queries. "}<strong>{"Hint:"}</strong>{" standard RoPE and ALiBi depend on relative position within this fixed-input operator. "}<strong>{"Solution:"}</strong>{" the common shift leaves scores/outputs unchanged up to rounding; a query-only shift changes offsets and can change outputs. Compare the actual values, not merely whether the final argmax stays the same."}</Prose>

<H3>{"Padding, packed records and numerical precision"}</H3>

<Prose>{"Positions and storage also differ when sequences are padded or packed together. The first drawing numbers only the real records of a padded sequence. The second says which record may read which when two documents share one sequence."}</Prose>

<PaddingFigure />

<Prose>{"Counting only the real records gives IDs 0, 1, 2 after two pads, and a × entry must never be read. In the packed sequence each document numbers its records from 0, and the two blocks keep the documents apart. Restarting the numbers alone would not."}</Prose>

<Prose>{"For a left-padded batch, a common logical-position construction is "}<code>{"valid.cumsum(-1)-1"}</code>{", assigning the first valid token position 0. Replace padding indices with a safe value before table lookup, then exclude those entries with the mask. Whether this convention matches a specific checkpoint depends on its training and generation implementation. A uniform position shift cancels locally in standard RoPE when all relevant content and masks are held fixed; arbitrary per-token renumbering does not. Additive learned/sinusoidal vectors generally change under even a common shift."}</Prose>

<Prose>{"When independent documents are packed into one tensor, resetting their position IDs is not enough. A document/block mask must prevent an example from attending to another example. Otherwise equal position IDs do not stop information leakage. Likewise, a key-padding mask often suppresses padded keys but does not automatically erase padded query outputs; exclude those outputs from losses or pooling as appropriate."}</Prose>

<Prose>{"Compute phases at adequate precision. Adjacent large integers can become the same number if converted too early to a low-precision format. For example, BF16 cannot represent every integer beyond 256. Constructing all positions directly in BF16 can therefore give neighboring tokens identical phases before sine/cosine is evaluated. A common implementation calculates phases in float32 and casts the resulting sine/cosine values as needed; our small reference uses float64. Neither floating-point choice provides arbitrary precision at unlimited positions. Validate the actual target range, checkpoint convention and kernel."}</Prose>

<Prose>{"Standard PyTorch Transformer layers do not automatically choose a positional scheme. Use the model's actual embedding/attention implementation and versioned documentation rather than assuming "}<code>{"nn.TransformerEncoder"}</code>{" inserts RoPE or sinusoidal features for you. The real program above makes the injection site explicit; production implementations may fuse the same operation without materializing the intermediate arrays."}</Prose>

<H2>{"8. Deeper route: extending the context without confusing the claims"}</H2>

<H3>{"Three different length questions"}</H3>

<Prose>{"“This model supports a longer context” can mean several things:"}</Prose>

<ol start={1}><li>{""}<strong>{"The operation is defined."}</strong>{" The position lookup/rotation, mask and cache accept that length."}</li><li>{""}<strong>{"The model remains useful."}</strong>{" Loss and downstream quality stay acceptable on the new distribution."}</li><li>{""}<strong>{"The model uses the additional information."}</strong>{" It can retrieve or combine evidence far away, rather than ignoring most of the added context."}</li></ol>

<Prose>{"An ALiBi penalty is defined at arbitrarily large finite distances in real arithmetic, but grows without a finite bound as distance increases. A sine/rotation formula is also defined beyond training indices. Neither is a theorem about the model's behavior on a longer task. The softmax denominator sees more competitors, content distributions change, and long-range computations may require skills the training examples never demanded."}</Prose>

<Prose>{"Even good average language-model loss can hide a failure on an instruction that needs one distant fact. A long-context evaluation should vary both total length and evidence location, include distractors and multiple pieces of evidence, inspect short-context retention, and measure the task that matters. A single successful “needle in a haystack” example does not establish long-document reasoning. The "}<a href={"https://arxiv.org/pdf/2305.19466"}>{"NoPE study"}</a>{" is useful here because it evaluates several algorithmic tasks and separates them from perplexity claims."}</Prose>

<H3>{"Frequency, wavelength and the base"}</H3>

<Prose>{"The cache used one fixed set of frequencies. Before changing it for longer inputs, what does the base stretch? Compare the fastest and slowest of 32 pairs."}</Prose>

<WavelengthFigure />

<Prose>{"The fastest pair is identical under both bases. The slowest pair’s full turn becomes about 44 times longer. Each half of the drawing has its own scale."}</Prose>

<Prose>{"For "}<InlineMath>{"d_k=64"}</InlineMath>{", base 10000 gives first frequency 1 and last frequency "}<InlineMath>{"10000^{-31/32}\\approx0.00013335"}</InlineMath>{". The first wavelength is "}<InlineMath>{"2\\pi\\approx6.2832"}</InlineMath>{" positions; the last is 47,117.243."}</Prose>

<Prose>{"Changing the base to 500000 leaves the first frequency exactly 1. For pair "}<InlineMath>{"r"}</InlineMath>{" it multiplies the wavelength by"}</Prose>

<div className="neural-equation"><MathBlock>{"\\left(\\frac{500000}{10000}\\right)^{2r/64}=50^{r/32}."}</MathBlock></div>

<Prose>{"The last wavelength becomes 2,084,764.773, about 44.25 times as long. It is not 50 times for every pair, and the first pair does not change at all. At position 128,000, a 47,117-position wavelength has completed about 2.72 turns, not 20. One channel wrapping is not the same as the entire multiscale code becoming identical, nor must every channel remain monotone over the whole context."}</Prose>

<Prose>{"The base and rotary dimension are choices made with the checkpoint. There is no universal formula such as “base equals 60 times the target length.” A suitable choice depends on learned Q/K features, training lengths, positional scaling and task. The "}<a href={"https://arxiv.org/html/2407.21783v3#S3.S2"}>{"Llama 3 report"}</a>{" records a 500000 base; its "}<a href={"https://arxiv.org/html/2407.21783v3#S3.S4.SS2"}>{"long-context training section"}</a>{" also describes staged long-sequence training. The resulting capability was not created by editing a configuration field after an otherwise unchanged short-context training run."}</Prose>

<H3>{"Position Interpolation"}</H3>

<Prose>{"Instead of changing the base, can more positions fit inside the trained range? Choose how many times longer the text becomes. Both lines use the same scale."}</Prose>

<InterpolationLab />

<Prose>{"At factor 4 the last position, 255, is fed in as 63.75. The trained positions were the whole numbers 0 to 63, so the fractions and the tighter spacing are new to the model."}</Prose>

<Prose>{"Let a model be trained with nominal context "}<InlineMath>{"L"}</InlineMath>{", and choose a target "}<InlineMath>{"L'=sL"}</InlineMath>{". "}<strong>{"Position Interpolation"}</strong>{", PI, feeds "}<InlineMath>{"t/s"}</InlineMath>{" into the same rotation formula:"}</Prose>

<div className="neural-equation"><MathBlock>{"R_t\\quad\\longrightarrow\\quad R_{t/s}."}</MathBlock></div>

<Prose>{"Equivalently, divide all angular frequencies by "}<InlineMath>{"s"}</InlineMath>{". Distances are compressed too: two new positions 8 slots apart have the old phase difference of 1 slot when "}<InlineMath>{"s=8"}</InlineMath>{". This moves a large range of offsets into a smaller phase range, but also changes local distinctions."}</Prose>

<Prose>{"A second rule sends the last position exactly to 63: "}<InlineMath>{"t(63/255)"}</InlineMath>{". Its spacing is slightly different, so say which rule you use."}</Prose>

<Prose>{"The "}<a href={"https://arxiv.org/html/2306.15595v2#S2.SS3"}>{"PI paper §2.3"}</a>{" gives the rescaling and a bounded interpolation analysis for a fixed trigonometric score function. Its model experiments include further training. A bound on a fixed score function is not an end-to-end guarantee about hidden states, all softmax competitors or task correctness. Uniform rescaling can work well in a particular protocol, but it is not free of a short-distance tradeoff."}</Prose>

<H3>{"Base scaling, often called NTK-aware scaling"}</H3>

<Prose>{"Uniform compression changes every pair. What if the fastest pair stays as it is and slower pairs are stretched progressively?"}</Prose>

<Prose>{"One proposed alternative for rotary width "}<InlineMath>{"d"}</InlineMath>{" greater than 2 changes the base to"}</Prose>

<div className="neural-equation"><MathBlock>{"b'=b\\,s^{d/(d-2)}."}</MathBlock></div>

<Prose>{"Pair "}<InlineMath>{"r"}</InlineMath>{" then has"}</Prose>

<div className="neural-equation"><MathBlock>{"\\theta'_r=\\theta_r\\,s^{-2r/(d-2)}."}</MathBlock></div>

<Prose>{"At "}<InlineMath>{"r=0"}</InlineMath>{" there is no change. At the last pair "}<InlineMath>{"r=d/2-1"}</InlineMath>{", the frequency is divided by "}<InlineMath>{"s"}</InlineMath>{". Intermediate pairs receive intermediate scaling. This preserves the fastest phase changes while stretching the slowest wavelengths. The "}<InlineMath>{"d=2"}</InlineMath>{" formula is undefined and must not be applied blindly."}</Prose>

<Prose>{"The name refers to the reasoning that motivated the heuristic; it does not constitute a proof that any pretrained network behaves like its infinite-width neural tangent kernel or that this base change is optimal. The "}<a href={"https://arxiv.org/html/2309.00071v3#S3"}>{"YaRN paper's methodology and appendices"}</a>{" explain the relationship among PI, base changes and later interpolation schemes."}</Prose>

<H3>{"YaRN: select frequencies and adjust score sharpness"}</H3>

<Prose>{"Base scaling spreads the change over all pairs. Could we instead leave the well-cycled pairs alone and compress only those that saw few turns? Each curve shows how much of a pair’s original frequency is kept."}</Prose>

<YarnRampFigure />

<Prose>{"At height 1 the frequency is kept; at height 0 it is divided by the factor, here 8. The two published versions agree on the fast and slow ends. Between pairs 10 and 23 the paper ramps over the number of turns and the Transformers library ramps over the pair index, so they differ."}</Prose>

<Prose>{"Uniform interpolation changes every frequency; a base change changes most frequencies by different amounts. A "}<strong>{"by-parts"}</strong>{" construction instead asks how many turns each pair made within the original context:"}</Prose>

<div className="neural-equation"><MathBlock>{"r_i=\\frac{L\\theta_i}{2\\pi}=\\frac{L}{\\lambda_i}."}</MathBlock></div>

<Prose>{"Under the paper's linear ramp in this rotation count, let"}</Prose>

<div className="neural-equation"><MathBlock>{"\\gamma(r)=\\operatorname{clip}\\left(\\frac{r-\\alpha}{\\beta-\\alpha},0,1\\right),\n\\qquad\n\\widetilde\\theta_i=(1-\\gamma(r_i))\\frac{\\theta_i}{s}+\\gamma(r_i)\\theta_i."}</MathBlock></div>

<Prose>{"Pairs with few turns are fully interpolated; pairs with many turns remain unchanged; the middle blends the two. The paper uses "}<InlineMath>{"\\alpha=1,\\beta=32"}</InlineMath>{" in its Llama experiments. These are thresholds in "}<strong>{"rotations during the original context"}</strong>{", not raw feature indices or universal constants."}</Prose>

<Prose>{"Compare all four rules on the same pair over the same distance: no change, PI, base scaling and the paper’s YaRN. Start with pair 14, then try pairs 0 and 31."}</Prose>

<ExtensionLab />

<Prose>{"For pair 0 only PI changes the hand. For pair 31, the slowest, all three rules divide by the same factor. They differ in the middle pairs. These hands show geometry, not how well a model performs."}</Prose>

<Prose>{"YaRN combines this frequency treatment with an empirical attention-temperature adjustment. If softmax originally sees "}<InlineMath>{"q'^\\top k'/\\sqrt d"}</InlineMath>{", dividing this logit by temperature "}<InlineMath>{"T"}</InlineMath>{" makes it sharper when "}<InlineMath>{"T<1"}</InlineMath>{". Scaling "}<strong>{"both"}</strong>{" q and k by "}<InlineMath>{"c=\\sqrt{1/T}"}</InlineMath>{" has the same effect because the dot product scales by "}<InlineMath>{"c^2"}</InlineMath>{". The paper's suggested fit is"}</Prose>

<div className="neural-equation"><MathBlock>{"c=1+0.1\\ln s,\\qquad\\text{logit multiplier}=c^2."}</MathBlock></div>

<Prose>{"At "}<InlineMath>{"s=8"}</InlineMath>{", "}<InlineMath>{"c\\approx1.207944"}</InlineMath>{", so logits are multiplied by about 1.459129. Multiplying them by "}<InlineMath>{"\\sqrt{1+0.1\\ln s}"}</InlineMath>{" is a different rule. The temperature fit is an empirical recipe, not a conservation law that exactly compensates every longer softmax."}</Prose>

<Prose>{"The full mechanism therefore changes both relative phases and attention sharpness. In partial-rotation implementations, scaling only the rotary subset does not multiply the entire dot product uniformly. Check whether the attention scale is applied separately and how unrotated channels are treated."}</Prose>

<Prose>{"The four hands above use the "}<strong>{"paper's ramp in rotation count"}</strong>{". Practical checkpoint libraries can discretize the boundary indices and use a ramp over pair indices, giving a different intermediate curve. A label such as “YaRN” is not enough to reproduce a checkpoint; use the exact library version and its settings. "}<a href={"https://huggingface.co/docs/transformers/main/en/internal/rope_utils"}>{"Current Transformers RoPE documentation"}</a>{" distinguishes several schemes and per-layer configurations; it changes over time, so note the version you use."}</Prose>

<Prose>{"What does the sharpness change do? Take the scores [2, 0, −1], which give shares 0.844, 0.114 and 0.042. At factor 8 they are multiplied by 1.459, and the shares become 0.938, 0.051 and 0.012."}</Prose>

<H3>{"Dynamic scaling and cached representations"}</H3>

<Prose>{"So far every vector used one set of frequencies. What breaks if a new query uses a new base while the stored keys keep the old one?"}</Prose>

<Prose>{"A dynamic rule can change frequencies as the current length grows. That raises a consistency problem: old keys might have been rotated with yesterday's frequency vector while the new query uses today's."}</Prose>

<Prose>{"For fixed content keys in one attention layer, you can store unrotated keys or rephase existing keys from the old rotation into the new one. For the three stored records of §7, changing the base from 10000 to 100 and rotating only the new query gives last output "}<code>{"[0.973912,1.389528]"}</code>{"; recomputing all Q/K rotations consistently at the new base gives "}<code>{"[0.998788,1.344242]"}</code>{"."}</Prose>

<Prose>{"There is a further model-level distinction. In a multilayer decoder, cached hidden states and values may themselves have been computed under the old frequencies. Rephasing keys alone does not generally reproduce a fresh full-prefix pass through "}<strong>{"every layer"}</strong>{" at the new fixed frequency rule. Define the intended dynamic algorithm, maintain internally consistent cache metadata and compare against the appropriate reference. If exact equivalence to a fresh pass under a new global configuration is required, earlier states may need recomputation. A “cache fix” must state what equivalence it promises."}</Prose>

<H3>{"XPos: a relative amplitude factor as well as a rotation"}</H3>

<Prose>{"A turn keeps a vector’s length. Could lengths change too, so that old keys fade? Below, the query shrinks as its position grows, while the key lengthens as its own position grows. The vertical line means no change, and each bar’s length shows the change on a multiplicative scale. Widen the gap, then add the same number to both positions."}</Prose>

<AmplitudeLab />

<Prose>{"Adding to both positions shrinks the query and lengthens the key by matching factors, so their product does not move. Only the gap changes the product. At a gap of 512 it is 2/7."}</Prose>

<Prose>{"XPos extends the geometry using reciprocal query/key scaling. In a real-coordinate form, for each pair "}<InlineMath>{"i"}</InlineMath>{" choose "}<InlineMath>{"0<\\zeta_i<1"}</InlineMath>{" and a positive scale "}<InlineMath>{"S"}</InlineMath>{":"}</Prose>

<div className="neural-equation"><MathBlock>{"q'_m=\\zeta_i^{m/S}R_mq_m,\\qquad\nk'_n=\\zeta_i^{-n/S}R_nk_n."}</MathBlock></div>

<Prose>{"The pair's score becomes"}</Prose>

<div className="neural-equation"><MathBlock>{"\\zeta_i^{(m-n)/S}\\,q_m^\\top R_{n-m}k_n."}</MathBlock></div>

<Prose>{"For a causal key "}<InlineMath>{"n\\le m"}</InlineMath>{", the amplitude factor attenuates older contributions. The query/key norms individually are no longer preserved. Scaling both vectors in the same direction would produce an unwanted absolute-position factor instead of this relative factor."}</Prose>

<Prose>{"The "}<a href={"https://github.com/microsoft/torchscale/blob/main/torchscale/component/xpos_relative_position.py"}>{"TorchScale XPos implementation"}</a>{" uses a pair scale equivalent to "}<InlineMath>{"\\zeta_i=(2i/d+0.4)/1.4"}</InlineMath>{", default "}<InlineMath>{"S=512"}</InlineMath>{", a centered exponent and reciprocal scaling for keys. For the first pair, "}<InlineMath>{"\\zeta_0=2/7"}</InlineMath>{", so a 512-position causal separation multiplies that pair's score amplitude by 2/7. Higher-frequency pairs have smaller "}<InlineMath>{"\\zeta"}</InlineMath>{" under this rule. Omitting the division by "}<InlineMath>{"S"}</InlineMath>{" would instead apply "}<InlineMath>{"(2/7)^{512}"}</InlineMath>{", an entirely different and numerically extreme factor."}</Prose>

<Prose>{"The centering choice can improve numerical range while preserving a common relative factor when handled consistently. It also belongs in the cache convention. The "}<a href={"https://arxiv.org/pdf/2212.10554"}>{"XPos/LEX paper"}</a>{" separately studies its encoding and blockwise masking; partial rotary dimensions alone are not “XPos.” A fixed amplitude decay also does not establish monotonicity of every content-dependent signed score."}</Prose>

<H3>{"Current frequency rules and what their search actually learns"}</H3>

<Prose>{"How do particular models choose the amount of change? Llama 3.1 sorts its pairs by wavelength into three bands. The curve shows what each pair’s frequency is multiplied by."}</Prose>

<LlamaBandsFigure />

<Prose>{"For the original Llama 3.1 settings, factor s=8 and original length 8192, wavelengths below 2048 remain unchanged, those above 8192 use θ/8, and the middle interpolates. Its blend is u=(8192/λ−1)/3 and θ′=(1−u)θ/8+uθ."}</Prose>

<LongRopeFactorsFigure />

<Prose>{"LongRoPE applies θᵢ/fᵢ using a selected factor vector f; these factors are distinct from wavelengths λ; its paper search may keep an initial unscaled prefix. The library function applies such factors; it does not run the search or the further training."}</Prose>

<Prose>{"The program below calculates each rule and compares it with the functions of Transformers 5.17.0 for linear scaling, YaRN, LongRoPE and Llama 3.1. It then turns real arrays with PyTorch and checks the results and their gradients. It needs exactly that Transformers version and stops with a message on any other. It downloads no model."}</Prose>

<CodeBlock language="python" filename="rotary-frequency-rules.py" downloadUrl="/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/rotary-frequency-rules.py">{"\"\"\"Small frequency operators and version-pinned Transformers comparisons.\n\nRequires numpy, torch, transformers==5.17.0. No model download or training.\nRun: python rotary-frequency-rules.py\nFrequency is radians per position; a rotary pair has two real coordinates.\n\"\"\"\nimport math\nimport numpy as np\nimport torch\nimport transformers\nfrom transformers import LlamaConfig\nfrom transformers.modeling_rope_utils import ROPE_INIT_FUNCTIONS\n\n\ndef original_frequencies(width, base):\n    if not isinstance(width, int) or width < 2 or width % 2 or not math.isfinite(base) or base <= 1:\n        raise ValueError('A finite base >1 and positive even rotary width are required.')\n    return base ** (-np.arange(width // 2, dtype=np.float64) * 2 / width)\n\n\ndef extension_rules(width=64, base=10000., original_length=4096, factor=8.):\n    if width <= 2 or original_length < 2 or not math.isfinite(factor) or factor < 1:\n        raise ValueError('Base scaling needs width>2, length>=2 and a finite factor>=1.')\n    theta = original_frequencies(width, base)\n    turns = original_length * theta / (2 * math.pi)\n    paper_weight = np.clip((turns - 1) / 31, 0, 1)\n    # The pinned library finds pair-index boundaries using the chosen turn counts.\n    correction = lambda rotations: width * math.log(original_length / (rotations * 2 * math.pi)) / (2 * math.log(base))\n    low = max(math.floor(correction(32)), 0)\n    high = min(math.ceil(correction(1)), width - 1)\n    library_weight = 1 - np.clip((np.arange(width // 2) - low) / max(high - low, .001), 0, 1)\n    return {\n        'original': theta,\n        'linear': theta / factor,\n        'base-scaled': original_frequencies(width, base * factor ** (width / (width - 2))),\n        'paper-yarn': theta * (paper_weight + (1 - paper_weight) / factor),\n        'yarn': theta * (library_weight + (1 - library_weight) / factor),\n    }, 1 + .1 * math.log(factor)\n\n\ndef llama31_frequencies(width=64, base=500000., original_length=8192, factor=8., low=1., high=4.):\n    if not (0 < low < high) or factor < 1 or original_length < 2:\n        raise ValueError('Positive ordered band thresholds, factor>=1 and length>=2 required.')\n    theta = original_frequencies(width, base)\n    wavelength = 2 * math.pi / theta\n    smooth = (original_length / wavelength - low) / (high - low)\n    blended = (1 - smooth) * theta / factor + smooth * theta\n    return np.where(wavelength < original_length / high, theta,\n                    np.where(wavelength > original_length / low, theta / factor, blended))\n\n\ndef longrope_frequencies(width, base, factors):\n    theta = original_frequencies(width, base)\n    factors = np.asarray(factors, dtype=np.float64)\n    if factors.shape != theta.shape or not np.isfinite(factors).all() or (factors <= 0).any():\n        raise ValueError('One finite positive factor per rotary pair is required.')\n    return theta / factors\n\n\ndef rotate_adjacent(values, positions, theta):\n    values = np.asarray(values, dtype=np.float64)\n    positions = np.asarray(positions, dtype=np.float64)\n    theta = np.asarray(theta, dtype=np.float64)\n    if values.ndim < 1 or values.shape[-1] != 2 * len(theta):\n        raise ValueError('The final vector axis must contain exactly two coordinates per frequency.')\n    if not all(np.isfinite(a).all() for a in (values, positions, theta)):\n        raise ValueError('Finite vectors, coordinates and frequencies required.')\n    angle = positions[..., None] * theta\n    even, odd = values[..., 0::2], values[..., 1::2]\n    return np.stack((even * np.cos(angle) - odd * np.sin(angle),\n                     even * np.sin(angle) + odd * np.cos(angle)), -1).reshape(values.shape)\n\n\ndef ordinary_rotation(values, positions, theta):\n    # Complex multiplication represents the very same two-coordinate rotation.\n    # float64 storage is viewed as complex128; contiguous is needed by view_as_complex.\n    paired = values.reshape(*values.shape[:-1], -1, 2).contiguous()\n    complex_values = torch.view_as_complex(paired)\n    angle = positions[..., None] * theta\n    phase = torch.polar(torch.ones_like(angle), angle)\n    return torch.view_as_real(complex_values * phase).reshape_as(values)\n\n\ndef native_frequencies(kind, width, base, original_length, factor, **extra):\n    # This program pins an actual API contract, not a mutable main-branch example.\n    parameters = dict(rope_type=kind, rope_theta=base, factor=factor, **extra)\n    if kind != 'linear':\n        parameters['original_max_position_embeddings'] = original_length\n    # Llama's band validation requires an original context smaller than the target.\n    target_length = int(original_length * factor)\n    if kind == 'llama3' and target_length == original_length:\n        target_length += 1\n    config = LlamaConfig(hidden_size=width * 2, num_attention_heads=2,\n                         max_position_embeddings=target_length,\n                         rope_parameters=parameters)\n    return ROPE_INIT_FUNCTIONS[kind](config, device=torch.device('cpu'),\n                                    seq_len=int(original_length * factor))\n\n\ndef main():\n    if transformers.__version__ != '5.17.0':\n        raise RuntimeError('Use transformers==5.17.0 for these pinned utility comparisons.')\n    torch.set_num_threads(1)\n    reports = []\n    for width, base, length, factor in [(8, 10000., 64, 4.),\n                                        (64, 10000., 4096, 8.),\n                                        (64, 500000., 8192, 1.),\n                                        (128, 500000., 8192, 8.)]:\n        rules, multiplier = extension_rules(width, base, length, factor)\n        for kind in ('linear', 'yarn'):\n            native, scale = native_frequencies(kind, width, base, length, factor)\n            error = float(np.max(np.abs(native.double().numpy() - rules[kind])))\n            # The official utility uses float32 powers; our reference uses float64.\n            np.testing.assert_allclose(native.double().numpy(), rules[kind], rtol=2e-6, atol=1e-8)\n            assert math.isclose(scale, multiplier if kind == 'yarn' else 1., rel_tol=1e-12)\n            reports.append((width, kind, error))\n        local = llama31_frequencies(width, base, length, factor)\n        native, _ = native_frequencies('llama3', width, base, length, factor,\n                                      low_freq_factor=1., high_freq_factor=4.)\n        np.testing.assert_allclose(native.double().numpy(), local, rtol=2e-6, atol=1e-8)\n        reports.append((width, 'llama3', float(np.max(np.abs(native.double().numpy() - local)))))\n        long = np.linspace(1., factor, width // 2)\n        native, _ = native_frequencies('longrope', width, base, length, factor,\n                                      short_factor=np.ones(width // 2).tolist(), long_factor=long.tolist())\n        expected = longrope_frequencies(width, base, long if factor > 1 else np.ones(width // 2))\n        np.testing.assert_allclose(native.double().numpy(), expected, rtol=2e-6, atol=1e-8)\n        reports.append((width, 'longrope', float(np.max(np.abs(native.double().numpy() - expected)))))\n        positions = np.array([0., 3., 255.])\n        vectors = np.arange(3 * width, dtype=np.float64).reshape(3, width) / 19 - 1\n        tensor = torch.tensor(vectors, dtype=torch.float64, requires_grad=True)\n        result = ordinary_rotation(tensor, torch.from_numpy(positions), torch.from_numpy(local))\n        transparent = rotate_adjacent(vectors, positions, local)\n        np.testing.assert_allclose(result.detach().numpy(), transparent, atol=1e-12, rtol=1e-12)\n        # For a fixed angle, inverse rotation maps an output derivative to the input.\n        probe = torch.linspace(-.5, .5, 3 * width, dtype=torch.float64).reshape(3, width)\n        (result * probe).sum().backward()\n        reference_grad = rotate_adjacent(probe.numpy(), -positions, local)\n        np.testing.assert_allclose(tensor.grad.numpy(), reference_grad, atol=1e-12, rtol=1e-12)\n    print('Transformers version:', transformers.__version__)\n    print('16 frequency comparisons; max absolute float32/float64 difference:', max(r[2] for r in reports))\n    print('Four complete rotation/output/input-gradient comparisons passed.')\n    print('These checks exercise frequency operators; no model quality or full LongRoPE search is measured.')\n\n\nif __name__ == '__main__':\n    main()\n"}</CodeBlock>

<H3>{"A better objective can change a frequency search"}</H3>

<Prose>Read <a href="https://arxiv.org/abs/2402.13753">LongRoPE</a> for the nonuniform factor search and progressive adaptation, and <a href="https://arxiv.org/html/2502.20082v1">LongRoPE2</a> for retrieval-targeted search and mixed short/long training. The next picture shows the idea behind their search objective.</Prose>

<Prose>{"A correct frequency operator is not a chosen model configuration. What should a search measure? LongRoPE2 contrasts ordinary all-token average loss with loss on answer tokens that require retrieving distant evidence, then trains short and long segments with different frequency policies."}</Prose>

<SearchObjectiveFigure />

<Prose>{"The six losses are invented for this example. Their mean is 3.2/6≈0.533, while the answer-only mean is 2.4: easy surrounding text can hide the hard dependency. Needle perplexity exponentiates the selected answer-token mean cross entropy. The method searches a critical pair-index split, applying base scaling to lower-index pairs and monotonically constrained factors to the higher-index group. It ranks candidates by needle-target loss on a fixed retrieval set. This targeted objective can still miss broader reasoning, so evaluate other long-context tasks and short-context retention too."}</Prose>

<Prose>{"The authors propose undertraining of slower pairs as a hypothesis about model behaviour; it does not change the mathematical sine period 2π/θ. After search, short documents use original frequencies with document-isolated attention, while long segments use searched frequencies and adaptation of the same model weights. That whole recipe of search, training and evaluation is larger than applying a factor vector. The original papers and the later Long Context lesson describe it."}</Prose>

<H2>{"9. Choose the position system for the actual task"}</H2>

<H3>{"What changes, and what stays expensive?"}</H3>

<Prose>{"Does supplying position shrink the stored keys and values? Draw what the cache of one layer holds."}</Prose>

<CacheSizeFigure />

<Table caption={"Comparing the mechanisms"} headings={["Mechanism","Position parameters","Where it enters","A question to ask first"]} rows={[["Learned absolute",<><InlineMath>{"L_{\\max}d"}</InlineMath></>,"Input rows","Are all needed positions in the table and in the training data?"],["Sinusoidal absolute","None","Input rows","Does the model learn to use this signal at the lengths you need?"],["Shaw-style relative vectors","Depends on clipped range, width and sharing","Scores and optionally values","Which offsets can share a row without losing a needed distinction?"],["T5-style buckets","Buckets × heads per shared table","Scores","How precisely must distance and direction be kept?"],["Standard RoPE","None for fixed frequencies","Queries and keys","Which layout, width, frequencies and positions does the model expect?"],["ALiBi","None for fixed slopes","Scores","Does a preference for nearby keys suit the task and its mask?"]]} />

<Prose>{"For a new small model, a simple learned or sinusoidal baseline is useful if its position semantics match the problem. For a pretrained model, preserve its specified scheme first. A frequency change, table extension or bias replacement changes the function the checkpoint computes; it is not a cosmetic implementation substitution."}</Prose>

<Prose>{"RoPE adds work linear in the number of rotated coordinates. Full attention still computes pairwise scores, with "}<InlineMath>{"O(NHL^2d_k)"}</InlineMath>{" attention arithmetic and an "}<InlineMath>{"L^2"}</InlineMath>{" score/probability array if implemented eagerly. A tiled attention kernel can avoid storing the full matrix while calculating the same attention function, within floating-point differences. Positional encoding itself does not make full attention linear in sequence length."}</Prose>

<Prose>{"ALiBi can be generated from position vectors and head slopes. A naive implementation materializes an H × L × L bias; a compatible kernel can compute needed entries or use the causal row-constant identity. Thus “ALiBi requires an extra dense matrix” and “ALiBi is free everywhere” are both implementation-dependent claims. Report actual shapes and measured performance if making a speed comparison."}</Prose>

<Prose>{"With full rotary width and matching query/key widths, standard RoPE does not reduce KV-cache dimensions. For "}<InlineMath>{"N"}</InlineMath>{" batch items, "}<InlineMath>{"D_{\\mathrm{blk}}"}</InlineMath>{" layers, "}<InlineMath>{"H_{kv}"}</InlineMath>{" cached heads, length "}<InlineMath>{"L"}</InlineMath>{" and head widths "}<InlineMath>{"d_k,d_v"}</InlineMath>{", unquantized cache storage is"}</Prose>

<div className="neural-equation"><MathBlock>{"ND_{\\mathrm{blk}}H_{kv}L(d_k+d_v)\\times\\text{bytes per stored element}."}</MathBlock></div>

<Prose>{"The drawn cache has one batch item, 32 layers, 8 heads, 4096 positions and widths of 128. With two bytes per number it needs 536,870,912 bytes, or 512 MiB, for those K/V tensors. Rotating keys changes their values, not this count. Quantization scales/metadata, padding allocation and other runtime state add their own storage. The "}<strong>{"next"}</strong>{" lesson, "}<a href={"/learn/path/full-curriculum/grouped-query-attention-gqa-multi-query-attention-mqa?module=deep-learning-fundamentals"}>{"Grouped-Query and Multi-Query Attention"}</a>{", changes "}<InlineMath>{"H_{kv}"}</InlineMath>{" and explains the actual sharing computation. RoPE can apply once to each stored key head and separately to each query head, provided corresponding frequency/basis conventions match. Reducing stored heads is a different mechanism from supplying position."}</Prose>

<H3>{"Useful applications beyond words in a sentence"}</H3>

<Prose>{"The movement data used sample numbers as positions. What should another task use? Compare the order of three events with the times at which they happened."}</Prose>

<TimeFigure />

<Prose>{"In the array the events are evenly spaced. In time, the first two are close together and the third comes much later. Images raise a similar question: which patches are neighbours?"}</Prose>

<PatchFigure />

<Prose>{"Patches 2 and 3, outlined in white, are next to each other in storage. On the image they sit at opposite ends of different rows: x falls by 2 and y grows by 1."}</Prose>

<Prose>{""}<strong>{"Movement, irregular time and event streams."}</strong>{" An ordinal sample index measures order. An actual timestamp measures elapsed time. If one sensor records events at 0, 1 and 20 seconds, assigning positions 0, 1, 2 hides the nineteen-second gap. A continuous position formula can accept "}<code>{"[0,1,20]"}</code>{", but its frequency units are now radians per second and must suit that scale. A measurement system may need both event order and elapsed time; an additive learned lookup can instead encode a finite time-bin category. In our Libras example, only the order of the samples is known, so slot differences are not seconds."}</Prose>

<Prose>{""}<strong>{"Images and video."}</strong>{" Rasterizing a patch grid into one long list creates accidental one-dimensional neighbors: the last patch of one row and first patch of the next have consecutive flattened indices. A two-dimensional encoding can represent row and column separately. One construction allocates coordinate pairs to x and y, applying phases "}<InlineMath>{"x\\theta_i"}</InlineMath>{" in one subset and "}<InlineMath>{"y\\theta_j"}</InlineMath>{" in another. Their score contributions depend on "}<InlineMath>{"\\Delta x"}</InlineMath>{" and "}<InlineMath>{"\\Delta y"}</InlineMath>{", not just a flattened offset. A video can add temporal coordinates. A position design must decide how special tokens, different resolutions and multiple frames share these coordinates. The later "}<a href={"/learn/path/full-curriculum/vision-transformers-vit-deit-swin-dinov2?module=deep-learning-fundamentals"}>{"Vision Transformers lesson"}</a>{" develops patch grids, learned-grid interpolation and relative window geometry."}</Prose>

<Prose>{"How do separate image axes become rotary coordinates? Keep the patch grid and add a second frame. A small head with six numbers gives one pair to time, one to the row and one to the column."}</Prose>

<VideoFigure />

<Prose>The outlined patch is (t,h,w) = (1,1,0). In general the head assigns tθ₀ to the temporal pair, hθ₁ to the height pair and wθ₂ to the width pair. Only Q/K are turned. Their complete dot product adds the three pair contributions, with relative differences Δt, Δh and Δw. Patches at the same spatial position in two frames share spatial phases while their temporal phase differs. A row-boundary neighbour changes height and width, even if its flattened storage ID changes by only one.</Prose>

<Prose><a href="https://arxiv.org/html/2409.12191v2">Qwen2-VL’s MRoPE</a> uses this coordinate-band idea at checkpoint scale. Its <a href="https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/models/qwen2_vl/modeling_qwen2_vl.py">version 5.17.0 implementation</a> chooses temporal/height/width frequency bands of sizes 16/24/24, recomposes the cosine/sine arrays, and repeats them for a 128-feature half-split rotary basis. Those sizes count frequencies, not complete two-coordinate widths. Text gives equal IDs on all three axes, reducing to ordinary one-dimensional RoPE; an image holds its temporal ID constant; video varies it by frame. A new modality begins after the preceding maximum position ID. Special-token alignment, spatial merging and how different resolutions allocate IDs are additional model rules. Correct pair rotations alone do not implement its visual encoder or training pipeline.</Prose>

<Prose>{""}<strong>{"Coordinates versus identities."}</strong>{" In a set of physical objects, rearranging the storage order should not change a prediction if each object's actual coordinates move with it. In a sentence, swapping words while keeping their slots should change the represented sentence. The two reversals of the movement in §6 differ in the same way. Choosing position IDs deliberately can preserve the symmetry you want and break the symmetry the task must distinguish."}</Prose>

<Prose>{"These examples explain why there is no universal “best position vector.” Start with the relation the learner or application needs—absolute slot, signed distance, elapsed time, two-dimensional displacement—and trace where that relation enters the function."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice: change the situation, then explain the result"}</H2>

<Prose>{"Try the questions before opening hints or solutions. Exercises 1–4 check the core route; 5–8 extend it. Pen, paper and a calculator are enough."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. The playlist bug"}</H3>

<Prose>{"A playlist classifier uses a learned position table, shared blocks and mean pooling. A bug computes each song’s position as "}<code>{"t // 2"}</code>{", so six songs get positions 0, 0, 1, 1, 2, 2. The correct playlist is A B C D E F. Which of these playlists are certain to get exactly the same score: (a) B A C D E F, (b) A C B D E F, (c) C D A B E F, (d) B A D C F E?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Write down the set of song–position pairs for each playlist. Order within that set does not matter."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Playlists (a) and (d). The original pairs are A0 B0 C1 D1 E2 F2. In (a) and (d) songs only trade places inside one of the groups that share a position, so the set of pairs is the same and the pooled score must be equal. In (b), C gets position 0 and B gets position 1. In (c), the first two groups trade positions. Both give other pairs, so an equal score would be an accident."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Reversing the roles"}</H3>

<Prose>{"A rotary pair turns 0.5 radians per position. The query is q=[2, 1] at position 4 and the key is k=[−1, 3] at position 10. Find the dot product after the turns. Then exchange the two positions, so that q is at 10 and k at 4. For which keys would the exchange make no difference, whatever the distance?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Use the one-pair formula of §3. Work out its two content sums first; exchanging the positions only changes the sign of the angle."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The content sums are 1 and −7. The angle is "}<InlineMath>{"0.5\\times6=3"}</InlineMath>{" radians, so the first score is "}<InlineMath>{"\\cos3-7\\sin3\\approx-1.9778"}</InlineMath>{". Exchanging the positions makes the angle −3, and the score becomes "}<InlineMath>{"\\cos3+7\\sin3\\approx-0.0022"}</InlineMath>{". Only the second content sum changes sign with the direction. The exchange makes no difference when "}<InlineMath>{"k_0-2k_1=0"}</InlineMath>{", which means that k points along q or exactly against it, such as [4, 2]."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. How far can a good match be?"}</H3>

<Prose>{"A causal ALiBi head has slope 1/64. Key A has a scaled content score 0.8 higher than key B, but lies farther back. Up to how many extra positions does A still receive the larger share? What is the ratio of A’s share to B’s when A lies 90 positions farther back?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"A’s advantage shrinks by 1/64 for every extra position. A ratio of two shares depends only on the difference of their final scores."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The advantage reaches zero at "}<InlineMath>{"0.8\\times64=51.2"}</InlineMath>{", so A still wins at 51 extra positions and loses from 52. At 90 positions the final difference is "}<InlineMath>{"0.8-90/64=-0.60625"}</InlineMath>{", and the ratio is "}<InlineMath>{"e^{-0.60625}\\approx0.545"}</InlineMath>{"."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A chat window that slides"}</H3>

<Prose>{"A chat server keeps only recent keys. Two rotated keys remain, from positions 41 and 43, and the next query belongs at position 44. The programmer sets its position to 2, the number of stored keys. The only rotary pair turns 0.2 radians per position, the raw query is [1, 0] and both raw keys are [2, −1]."}</Prose>

<Prose>{"Find both dot products with the correct position and with the programmer’s. Which key wins each time? The programmer then proposes to relabel the stored keys as positions 0 and 1. Does that repair the cache?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"If φ is the key’s angle minus the query’s angle, each dot product is "}<InlineMath>{"2\\cos\\phi+\\sin\\phi"}</InlineMath>{". Ask which angle each stored key already contains."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"At position 44 the angles are −0.6 and −0.2, and the scores are about 1.086 and 1.761, so the newer key wins. At position 2 the angles are 7.8 and 8.2, the scores are about 1.106 and 0.262, and the older key wins. New labels do not repair it: the stored keys were already turned for 41 and 43. Either turn the query for 44, or turn both stored keys back by 41 positions and use 0, 2 and 3."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Beads on a ring"}</H3>

<Prose>{"A jeweller’s model reads a ring of L beads, starting from any bead. Its prediction should not depend on that starting bead. The model uses shared blocks, mean pooling and the bias "}<InlineMath>{"-a|i-j|"}</InlineMath>{". Show with L = 6 that the goal fails, and repair the bias. Does your repaired model tell a ring from its mirror image?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Look at the beads in slots 0 and 5. Then start reading one bead earlier on the ring."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The beads in slots 0 and 5 touch on the ring, but their distance in the bias is 5. Start one bead earlier and they sit in slots 1 and 0, at distance 1, so the prediction can change. Use the ring distance "}<InlineMath>{"\\min(|i-j|,\\,L-|i-j|)"}</InlineMath>{", which is 1 in both cases and never depends on the start. A mirror image keeps every ring distance, so the repaired model cannot tell it apart. To do so, learn one number for each clockwise step count "}<InlineMath>{"(j-i)\\bmod L"}</InlineMath>{"."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Stretching a head"}</H3>

<Prose>{"A RoPE head of width 12 uses base 4096 and was trained on 512 positions. Position Interpolation extends it to 1536. Find its six original frequencies, the value fed in for position 1535, and the original wavelength of the slowest pair. How much of a turn did that pair make during training?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The exponent "}<InlineMath>{"-2r/12"}</InlineMath>{" turns 4096 into a power of 4."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Because "}<InlineMath>{"4096=4^6"}</InlineMath>{", the frequencies are "}<InlineMath>{"4^{-r}"}</InlineMath>{": 1, 1/4, 1/16, 1/64, 1/256 and 1/1024. The factor is 3, so position 1535 is fed in as "}<InlineMath>{"1535/3\\approx511.67"}</InlineMath>{". The slowest wavelength is "}<InlineMath>{"2048\\pi\\approx6434"}</InlineMath>{" positions. In 512 positions the pair made about 0.08 of a turn."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Three bands for another model"}</H3>

<Prose>{"A model trained on 6000 positions is extended 4 times with a rule shaped like Llama 3.1’s. Wavelengths below 1500 are kept, those above 6000 have their frequency divided by 4, and between them "}<InlineMath>{"u=(6000/\\lambda-1)/3"}</InlineMath>{" and "}<InlineMath>{"\\theta'=(1-u)\\theta/4+u\\theta"}</InlineMath>{". Find the new wavelengths of pairs with wavelengths 1200, 2400 and 9000. What changes for two facts 2400 positions apart, as seen by the second pair?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"A wavelength grows by the factor by which its frequency shrinks."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The first pair keeps 1200. For the second, "}<InlineMath>{"u=0.5"}</InlineMath>{" and the frequency is multiplied by "}<InlineMath>{"0.125+0.5=0.625"}</InlineMath>{", so its wavelength becomes 3840. The third grows to 36000. Before the change, 2400 positions were one full turn of the second pair, which therefore saw the two facts at the same angle. Now they are 0.625 of a turn apart."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Hours and days"}</H3>

<Prose>{"A weather station stores its readings with a time in hours. Choose one frequency that gives the same hour the same angle every day, and a second one that makes a single turn in 30 days. What is the first angle at hour 50, with full turns removed? What must the frequencies be if the logger switches to minutes?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"A full turn is "}<InlineMath>{"2\\pi"}</InlineMath>{" radians. Divide it by the time one turn should take."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The daily frequency is "}<InlineMath>{"2\\pi/24\\approx0.2618"}</InlineMath>{" radians per hour. The monthly one is "}<InlineMath>{"2\\pi/720\\approx0.00873"}</InlineMath>{". Hour 50 is two full days plus 2 hours, so the remaining angle is "}<InlineMath>{"2\\times0.2618\\approx0.524"}</InlineMath>{". In minutes both frequencies are 60 times smaller: about 0.00436 and 0.000145."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"What comes next?"}</H2>

<Prose>{"You can now locate position at the input, in Q/K geometry or in score biases; distinguish invariance from sensitivity; and verify that a cached computation uses the intended offsets. Continue in the planned sequence to "}<a href={"/learn/path/full-curriculum/grouped-query-attention-gqa-multi-query-attention-mqa?module=deep-learning-fundamentals"}>{"Grouped-Query Attention and Multi-Query Attention"}</a>{". That lesson asks how several query heads can share keys and values, and what this changes in cache storage and computation. Its position operations build directly on the conventions here."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and another way to learn"}</H2>

<Prose>{"Choose the ones that match what you want to understand better."}</Prose>

<ul><li><strong>A second course treatment:</strong> <a href="https://web.stanford.edu/class/cs224n/slides/cs224n-spr2024-lecture08-transformers.pdf">Stanford CS224N 2024, Lecture 8</a> connects positional representations to the complete Transformer. Compare its notation with the row-based arrays here.</li><li><strong>Current extension operators and search:</strong> <a href="https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/modeling_rope_utils.py">Transformers 5.17.0 frequency utilities</a> contains the linear, YaRN, Llama 3.1 and LongRoPE functions used in the §8 program. <a href="https://arxiv.org/abs/2402.13753">LongRoPE</a> and <a href="https://arxiv.org/html/2502.20082v1">LongRoPE2</a> explain the search, further training and evaluation.</li><li>{""}<strong>{"A visual refresher before the positional details:"}</strong>{" "}<a href={"https://www.3blue1brown.com/lessons/attention/"}>{"3Blue1Brown, Attention in transformers, step-by-step"}</a>{" includes its video and illustrated written adaptation. Its Q/K, dot-product, softmax and masking explanations help reconnect geometry to value mixing. Its diagrams use query columns rather than this lesson's query rows, which the notes explain. The adjective/noun behavior is explicitly hypothetical; this is a background attention resource, not a RoPE implementation tutorial. The written adaptation offers the same illustrated route alongside the video."}</li><li>{""}<strong>{"A compact comparison with diagrams:"}</strong>{" "}<a href={"https://sebastianraschka.com/faq/docs/rope-vs-absolute-positional-embeddings.html"}>{"Sebastian Raschka, RoPE versus absolute positional embeddings"}</a>{". The article traces the input-table versus Q/K-rotation distinction, partial RoPE and cache offsets. Use it after §3 for another concise explanation; follow this lesson's examples for the detailed calculations."}</li><li>{""}<strong>{"A book/notebook route:"}</strong>{" "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/self-attention-and-positional-encoding.html"}>{"Dive into Deep Learning §11.6"}</a>{", especially 11.6.3–11.6.5. Its code, frequency visuals, absolute/relative subsections and exercises provide a second path through sinusoidal encodings. Its CNN/RNN comparison connects to earlier architecture lessons. A binary-counter analogy is about scales, not a claim that floating-point encodings always use fewer physical bits."}</li><li>{""}<strong>{"Learned position tables inside a complete GPT:"}</strong>{" "}<a href={"https://www.youtube.com/watch?v=kCc8FmEb1nY"}>{"Andrej Karpathy's Let's build GPT video"}</a>{", linked from the "}<a href={"https://karpathy.ai/zero-to-hero.html"}>{"creator's Zero to Hero course"}</a>{", is a longer code-first learning option. The "}<a href={"https://github.com/karpathy/nanoGPT/blob/master/model.py"}>{"nanoGPT implementation"}</a>{" shows "}<code>{"wpe"}</code>{", strict context checks and addition to token embeddings inside a real decoder. The same author’s code is a useful companion to the video. This option teaches the learned-input mechanism and surrounding model, not the RoPE/ALiBi extensions."}</li><li>{""}<strong>{"Original fixed encoding:"}</strong>{" "}<a href={"https://arxiv.org/pdf/1706.03762"}>{"Vaswani et al., Attention Is All You Need, §3.5"}</a>{". Read for the position formula, original comparison and the motivation behind its relative-shift identity."}</li><li>{""}<strong>{"Learned relations and buckets:"}</strong>{" "}<a href={"https://aclanthology.org/N18-2074.pdf"}>{"Shaw et al., §§3.1–3.3"}</a>{" defines relation vectors and their score/value roles; "}<a href={"https://github.com/huggingface/transformers/blob/v5.17.0/src/transformers/models/t5/modeling_t5.py"}>{"T5's maintained attention source"}</a>{" makes signed bucket conventions and cache offsets concrete. "}</li><li>{""}<strong>{"Rotary geometry:"}</strong>{" "}<a href={"https://arxiv.org/html/2104.09864v5"}>{"Su et al., RoFormer §§2–3"}</a>{" derives the rotation construction. Read its claims about distance behavior together with the explicit counterexample here and the "}<a href={"https://arxiv.org/html/2306.15595v2"}>{"PI analysis §2"}</a>{". A geometric identity and a broad empirical tendency are different statements."}</li><li>{""}<strong>{"Linear bias:"}</strong>{" "}<a href={"https://arxiv.org/html/2108.12409v2"}>{"Press et al., ALiBi §§2–3"}</a>{" supplies the causal mechanism and comparison context; the "}<a href={"https://github.com/ofirpress/attention_with_linear_biases/blob/master/fairseq/models/transformer.py"}>{"author's implementation"}</a>{" supplies the non-power-of-two schedule and row-constant optimization."}</li><li>{""}<strong>{"Extending a trained model:"}</strong>{" "}<a href={"https://arxiv.org/html/2306.15595v2"}>{"Position Interpolation"}</a>{", "}<a href={"https://arxiv.org/html/2309.00071v3"}>{"YaRN §§3–4 and appendices"}</a>{", and "}<a href={"https://arxiv.org/html/2407.21783v3#S3.S4.SS2"}>{"the Llama 3 training report §3.4.2"}</a>{". Use their methods, training and evaluation sections to separate frequency changes from the complete adaptation recipe. The reported results apply to their stated training and evaluation protocols."}</li><li>{""}<strong>{"Further geometric and evaluation depth:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2212.10554"}>{"XPos/LEX"}</a>{" and its "}<a href={"https://github.com/microsoft/torchscale/blob/main/torchscale/component/xpos_relative_position.py"}>{"TorchScale code"}</a>{" explain reciprocal amplitude factors; "}<a href={"https://arxiv.org/pdf/2305.19466"}>{"Kazemnejad et al."}</a>{" tests length generalization in decoder-only models and motivates the causal NoPE distinction. "}</li><li>{""}<strong>{"Implementation reference:"}</strong>{" "}<a href={"https://huggingface.co/docs/transformers/main/en/internal/rope_utils"}>{"Transformers RoPE utilities"}</a>{" documents named variants and layer-specific configuration. Consult the version matching your model; changing a field is not proof of extended-context quality."}</li><li>{""}<strong>{"Real data and reproduction:"}</strong>{" "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{", "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/data-provenance.md"}>{"notes on the data"}</a>{", "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/movement-position-study.py"}>{"the training program"}</a>{", "}<a href={"/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/position-formula-checks.py"}>{"a NumPy check of the lesson’s formulas"}</a>{"."}</li></ul></section>
  </div>,
};
