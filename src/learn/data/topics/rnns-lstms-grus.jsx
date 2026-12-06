import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { RecurrentDirectionProductFigure } from '../../components/lesson-labs/RecurrentIntuitionFigures.jsx';
import { PenRepresentationLab, RecurrentProgram, RecurrentTable } from '../../components/lesson-labs/RecurrentLabs.jsx';
import { RecurrentFlowProvider, RecurrentForwardLab, RecurrentParameterLab, RecurrentCreditLab, LstmRetainLab, LstmMemoryLab, LstmReadoutLab, LstmRetentionLab, LstmWriteRetentionLab, GruBlendLab, GruResetLab, GruMixingLab, RecurrentPenLab, RecurrentBoundaryLab, RecurrentPaddingLab, RecurrentMeasuredLab, RecurrentClippingLab } from '../../components/lesson-labs/RecurrentFlowLabs.jsx';
import { RecurrentSharedStateFigure, RecurrentAffineFigure, RecurrentGateFigure, RecurrentClassifierFigure, RecurrentBoundaryFigure, RecurrentDirectionsFigure, RecurrentStackFigure, LstmJacobianFigure, LstmPeepholeFigure, LstmProjectionFigure, RecurrentTruncationFigure, RecurrentCostFigure, LstmCellDrawing, RecurrentCreditPicture, GruCandidateFigure } from '../../components/lesson-labs/RecurrentDrawings.jsx';
export default {
  title: 'RNNs, LSTMs & GRUs',
  readTime: '~70 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <RecurrentFlowProvider><div className="neural-lesson recurrent-lesson lesson-flow recurrent-flow-lesson">
    <LessonIntro prerequisites="Vectors, affine transforms, activations and the chain rule. Sequence axes, gates and state ownership are introduced here." sections={[["1-keep-a-running-description","1. Keep a running description"],["2-build-and-train-the-simplest-recurrence","2. Build and train the simplest recurrence"],["3-lstm-retain-write-then-expose","3. LSTM: retain, write, then expose"],["4-gru-blend-old-state-with-a-new-proposal","4. GRU: blend old state with a new proposal"],["5-recognize-real-pen-trajectories","5. Recognize real pen trajectories"],["6-state-belongs-to-a-stream","6. State belongs to a stream"],["7-different-lengths-stacks-and-directions","7. Different lengths, stacks and directions"],["translate-gate-equations-into-a-reusable-recurrent-implementation","Translate gate equations into a reusable recurrent implementation"],["8-deeper-questions-and-practical-model-choices","8. Deeper questions and practical model choices"],["9-practice-change-the-problem-before-checking-the-answer","9. Practice: change the problem before checking the answer"],["10-continue-and-learn-another-way","10. Continue and learn another way"]]}>Trace a sequence into state, follow how it learns, and control what crosses a boundary.</LessonIntro>
<Prose opening="exploration">{""}<strong>{"Explore as you read."}</strong>{" Edit sequence entries, recurrent weights, LSTM gates, GRU reset placement and supported pen-trajectory coordinates. Update state trajectories, kept and written terms, shared-weight credit and exact learned outputs. Follow all recomputed states and compare carry, detach and reset at chunk boundaries; padding and stream identity remain visible. The labs show current results as you work; you do not enter or submit a guess. Use those comparisons to choose what must persist or reset, and diagnose saturation, reset-order differences and accidental cross-sequence leakage."}</Prose>

<Prose>{"A pen stroke is more than a collection of points. The order tells you how the pen travelled between them. A recurrent neural network processes that order by repeatedly updating a small collection of numbers: its current state. An LSTM or GRU changes the update rule so that the network can selectively retain, replace and expose information."}</Prose>

<Prose opening="route">{""}<strong>{"Your first pass:"}</strong>{" follow the pen trajectory and the three-step calculation in sections 1–2; learn the retain/write/read roles in sections 3–4; run or inspect the complete handwriting experiment in section 5; then work through state boundaries and padding in sections 6–7. Finish the core practice. Section 8 opens the deeper derivative and architecture questions when you are ready. You do not need its full Jacobian derivation to understand the next lesson."}</Prose>

<Prose>{"The previous "}<a href={"/learn/path/full-curriculum/capsule-networks?module=deep-learning-fundamentals"}>{"Capsule Networks lesson"}</a>{" organized parts inside one input. Here we follow observations across positions in a sequence. The distinction matters: routing iterations within a capsule model are not elapsed time, and the hidden state of an RNN is not a routing coefficient."}</Prose>

<H2>{"1. Keep a running description"}</H2>

<Prose>{"Imagine identifying a handwritten digit from eight successive pen coordinates. After point 1, you know where the trace starts. After point 4, you have evidence about a bend. By point 8, the model must produce one of ten digit labels."}</Prose>

<Prose>{"One approach is to concatenate all sixteen coordinates and use an ordinary classifier. That preserves their order: the first pair and last pair occupy different input columns. Another approach summarizes the points by their mean, spread and extremes; it loses the order. A recurrent model offers a third approach: apply the same update rule to each new point and a state summarizing the previous points."}</Prose>

<Prose>What travels from one point to the next? A vector of computed state values. Question marks below stand for values we have not calculated yet; the ellipsis stands for more coordinates of that same vector.</Prose>
<RecurrentSharedStateFigure />
<Prose>The blue cells are one observation. The purple cells are state: one collection before this observation and another after it. Both enter one update operation. Its output is carried to the next point. The second drawing opens that repeated operation into three positions, each with its own state. The amber shared-weight line is one set of learned parameters. Training changes those parameters; receiving the next point creates a new state, not new weights.</Prose>

<Prose>{"This distinction is useful beyond handwriting. A recurrent state can summarize successive machine measurements, maintain context during a conversation, or track what a controller has observed. The state is learned for the prediction objective. It is not a lossless recording of every past event, and it does not automatically represent a human-readable fact."}</Prose>

<Prose>Does the order of the points carry information that a summary of them loses? Reverse or swap positions below and compare the ordered slots with the orderless statistics.</Prose>
<PenRepresentationLab />

<Prose>{"Let "}<InlineMath>{"x_t"}</InlineMath>{" be the observation at position "}<InlineMath>{"t"}</InlineMath>{". A state "}<InlineMath>{"h_t"}</InlineMath>{" is a vector produced after observing that input:"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=F_\\theta(x_t,h_{t-1})."}</MathBlock></div>

<Prose>{"The same parameters "}<InlineMath>{"\\theta"}</InlineMath>{" appear at every position. During one prediction, these weights stay fixed while the state changes. Training changes the weights between optimizer updates. Mixing up these two changes makes recurrent models seem more mysterious than they are."}</Prose>

<Prose>A batch processes independent specimens together. We call the number of specimens B, also written N in tensor cost notation; both symbols mean the same batch size here. Different batch rows keep separate state histories.</Prose>

<Prose>{"For our pen example, each "}<InlineMath>{"x_t"}</InlineMath>{" has two coordinates and "}<InlineMath>{"h_t"}</InlineMath>{" will have 32 learned features. A batch of 64 complete traces has shape "}<InlineMath>{"[64,8,2]"}</InlineMath>{": specimen, position, coordinate. At one position the state has shape "}<InlineMath>{"[64,32]"}</InlineMath>{". Rows belong to different specimens and must not exchange their histories."}</Prose>

<Prose>{"There are several useful output arrangements:"}</Prose>

<RecurrentTable caption={"1. Keep a running description"} headers={[<>{"Input and output"}</>,<>{"Example"}</>,<>{"Which state is read?"}</>]} rows={[[<>{"Many observations → one label"}</>,<>{"A complete pen trace → digit"}</>,<>{"A summary after the valid final point"}</>],[<>{"One prediction per observation"}</>,<>{"A sensor prefix → current operating state"}</>,<>{"Each causal state "}<InlineMath>{"h_t"}</InlineMath>{""}</>],[<>{"Previous symbols → next symbol"}</>,<>{"A token prefix → a next-token distribution"}</>,<>{"State after the preceding symbols"}</>],[<>{"One sequence → another"}</>,<>{"A source sentence → a translation"}</>,<>{"An encoder and a separate decoder"}</>]]} />

<Prose>{"The first is our complete experiment. The last is the "}<a href={"/learn/path/full-curriculum/sequence-to-sequence-encoder-decoder?module=deep-learning-fundamentals"}>{"next lesson"}</a>{". A recurrent layer is a reusable component, not a complete specification of what a model predicts."}</Prose>

<H3>{"Position does not necessarily mean seconds"}</H3>

<Prose>{"The real data used below contains eight points resampled at approximately equal distances along each completed pen trace. Their positions preserve order but are not eight equally spaced timestamps. An input collected at irregular times may need elapsed-time features as well as its measurements. A recurrence knows which observation came first; it cannot infer an unrecorded time gap."}</Prose>

<H2>{"2. Build and train the simplest recurrence"}</H2>

<Prose>The shared update still needs a calculation. How can a new observation change the state while retaining a transformed contribution from the old one? First open a two-coordinate example so mixing is visible; then reduce it to one coordinate to calculate three positions by hand.</Prose>
<RecurrentAffineFigure />
<Prose>Follow the blue input (.4, −.2) into its amber matrix. Its row sums are .4 and −.04. The previous purple state (.1, .3) enters a different matrix, giving .09 and .12. Add matching row results and bias (.1, −.1): the preactivation is (.59, −.02). Tanh compresses those values into the next state, approximately (.529896, −.019997). Each row mixes source coordinates; it is not a gate that only scales the matching coordinate.</Prose>

<div className="neural-equation"><MathBlock>{"a_t=W_xx_t+W_hh_{t-1}+b,\\qquad h_t=\\tanh(a_t)."}</MathBlock></div>

<Prose>{""}<InlineMath>{"W_x"}</InlineMath>{" maps input features into state features. "}<InlineMath>{"W_h"}</InlineMath>{" mixes the previous state features with each other. "}<InlineMath>{"b"}</InlineMath>{" shifts the resulting values. The tanh function maps any real number into "}<InlineMath>{"(-1,1)"}</InlineMath>{"; near zero it is close to its input, but large positive or negative inputs produce values close to the endpoints."}</Prose>

<Prose>{"For "}<InlineMath>{"D"}</InlineMath>{" input features and "}<InlineMath>{"H"}</InlineMath>{" state features, "}<InlineMath>{"W_x"}</InlineMath>{" is "}<InlineMath>{"H\\times D"}</InlineMath>{", "}<InlineMath>{"W_h"}</InlineMath>{" is "}<InlineMath>{"H\\times H"}</InlineMath>{", and "}<InlineMath>{"b"}</InlineMath>{" has "}<InlineMath>{"H"}</InlineMath>{" entries. A classification head converts the final state into scores "}<InlineMath>{"Wh_T+b_{\\text{out}}"}</InlineMath>{", then softmax converts scores to class probabilities. The matrices have no time index because they are shared."}</Prose>

<Prose>{"The "}<a href={"https://d2l.ai/chapter_recurrent-neural-networks/rnn.html"}>{"D2L recurrent-network explanation"}</a>{" develops this distinction between a hidden layer and a hidden state. Here we can calculate the whole chain rather than relying on the diagram."}</Prose>

<H3>{"Three observations, one state number"}</H3>

<Prose>{"Use "}<InlineMath>{"x=[0.4,-0.2,0.7]"}</InlineMath>{", input weight "}<InlineMath>{"w_x=0.8"}</InlineMath>{", recurrent weight "}<InlineMath>{"w_h=0.6"}</InlineMath>{", bias "}<InlineMath>{"b=0.1"}</InlineMath>{", and "}<InlineMath>{"h_0=0"}</InlineMath>{". These are deliberately constructed numbers, not fitted handwriting features."}</Prose>

<Prose>What happens downstream when one observation changes? Pick an input position below, move its value, and follow which rows of the circuit change.</Prose>

<RecurrentForwardLab />
<Prose>Each circuit row is one use of the same rule. The first adds .8 × .4 + .6 × 0 + .1 = .42, then gives tanh(.42) = .396930. That output becomes the next row's old state. Editing the middle observation changes that row and its descendants while the first row stays fixed. The table below lists the default calculation, so you can compare it with your edits.</Prose>

<RecurrentTable caption={"Three observations, one state number"} headers={[<>{"Position"}</>,<>{"New input"}</>,<>{"Input contribution "}<InlineMath>{"0.8x_t"}</InlineMath>{""}</>,<>{"Previous-state contribution "}<InlineMath>{"0.6h_{t-1}"}</InlineMath>{""}</>,<>{""}<InlineMath>{"h_t"}</InlineMath>{" after adding bias and tanh"}</>]} rows={[[<>{"1"}</>,<>{"0.4"}</>,<>{"0.32"}</>,<>{"0"}</>,<>{"0.396930"}</>],[<>{"2"}</>,<>{"−0.2"}</>,<>{"−0.16"}</>,<>{"0.238158"}</>,<>{"0.176297"}</>],[<>{"3"}</>,<>{"0.7"}</>,<>{"0.56"}</>,<>{"0.105778"}</>,<>{"0.644468"}</>]]} />

<Prose>{"The second input is negative, yet the second state is positive. The state includes both the new observation and a transformed contribution from the past. It is not simply a copy of the current input."}</Prose>

<Prose>What if the update rule itself changes? Keep the same observations and edit its three shared parameters below. These controls share your input edits with the preceding circuit; each weight is one number even when drawn at several positions.</Prose>
<RecurrentParameterLab />

<H3>{"Learning assigns credit to repeated uses of the same weight"}</H3>

<Prose>{"Suppose the desired final state is "}<InlineMath>{"y=0.3"}</InlineMath>{" and the loss is"}</Prose>

<div className="neural-equation"><MathBlock>{"L=\\frac12(h_3-y)^2."}</MathBlock></div>

<Prose>{"The calculated loss is "}<InlineMath>{"0.059329"}</InlineMath>{". To reduce it, training needs to know how changing each weight would change the final output."}</Prose>

<Prose>{"Unroll the recurrence into three copies of the calculation. There are three state values, but still one shared input weight, one shared recurrent weight and one shared bias. "}<strong>{"Backpropagation through time (BPTT)"}</strong>{" is ordinary chain-rule backpropagation through this unrolled graph."}</Prose>

<Prose>How do several uses train one weight? A gradient measures how the loss changes when a parameter changes. The default hand circuit below has one row of local contributions per position. Orange dashed arrows add contributions for the same parameter; they do not create independent weights. Read the columns as input weight, recurrent weight and bias, then follow each backwards contribution in the derivation.</Prose>
<RecurrentCreditPicture />

<Prose>{"Start with "}<InlineMath>{"\\partial L/\\partial h_3=h_3-y=0.344468"}</InlineMath>{". Since the derivative of tanh at "}<InlineMath>{"a_t"}</InlineMath>{" is "}<InlineMath>{"1-h_t^2"}</InlineMath>{", the credit arriving at the preactivation is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\delta_t=\\frac{\\partial L}{\\partial h_t}(1-h_t^2)."}</MathBlock></div>

<Prose>{"Each use contributes "}<InlineMath>{"\\delta_tx_t"}</InlineMath>{" to the input-weight gradient, "}<InlineMath>{"\\delta_th_{t-1}"}</InlineMath>{" to the recurrent-weight gradient, and "}<InlineMath>{"\\delta_t"}</InlineMath>{" to the bias gradient. The previous state receives "}<InlineMath>{"w_h\\delta_t"}</InlineMath>{". Move backward and add the contributions from every use:"}</Prose>

<RecurrentTable caption={"Learning assigns credit to repeated uses of the same weight"} headers={[<>{"Shared parameter"}</>,<>{"Contribution at step 3"}</>,<>{"At step 2"}</>,<>{"At step 1"}</>,<>{"Total"}</>]} rows={[[<>{""}<InlineMath>{"w_x"}</InlineMath>{""}</>,<>{"0.140978"}</>,<>{"−0.023416"}</>,<>{"0.023673"}</>,<>{"0.141234"}</>],[<>{""}<InlineMath>{"w_h"}</InlineMath>{""}</>,<>{"0.035506"}</>,<>{"0.046474"}</>,<>{"0"}</>,<>{"0.081979"}</>],[<>{""}<InlineMath>{"b"}</InlineMath>{""}</>,<>{"0.201397"}</>,<>{"0.117082"}</>,<>{"0.059181"}</>,<>{"0.377661"}</>]]} />

<Prose>{"With learning rate "}<InlineMath>{"0.1"}</InlineMath>{", subtract "}<InlineMath>{"0.1"}</InlineMath>{" times each gradient. The updated parameters are approximately "}<InlineMath>{"(0.785877,0.591802,0.062234)"}</InlineMath>{"; recalculating the sequence gives loss "}<InlineMath>{"0.042839"}</InlineMath>{". Automatic differentiation gives the same gradient. This single successful step explains the mechanism; it does not establish that any learning rate will improve every step."}</Prose>

<Prose>Now inspect backward contributions for this same current forward circuit. The three rows are three uses of the input weight, recurrent weight and bias; orange dashed arrows add them into one gradient. Changing only the target changes error and credit while leaving forward states fixed. A zero learning rate leaves the parameters where they are. How do the target and the step size change the update?</Prose>
<RecurrentCreditLab />

<Prose>{"If there are losses at several positions, add each position's direct loss gradient to the gradient arriving from the future before propagating backward. The "}<a href={"/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals"}>{"Backpropagation & Automatic Differentiation lesson"}</a>{" gives the general graph perspective."}</Prose>

<H3>{"Why distant credit can become difficult"}</H3>

<Prose>{"For a vector state, the local derivative with respect to the previous state is"}</Prose>

<div className="neural-equation"><MathBlock>{"J_t=\\operatorname{diag}(1-h_t^2)W_h."}</MathBlock></div>

<Prose>{"Credit from a distant position involves a product of these matrices. Repeated contraction can make an earlier input's effect tiny; repeated expansion along relevant directions can make gradients very large. The actual activations and directions matter. A large recurrent matrix alone does not prove exploding gradients."}</Prose>

<Prose>{"For example, a scalar recurrent weight of 2 at preactivation 5 gives local derivative "}<InlineMath>{"2(1-\\tanh^2 5)\\approx0.000363"}</InlineMath>{", a strong contraction. The tanh saturation overwhelms the weight. Section 8 separates reliable norm bounds from misleading eigenvalue shortcuts. "}<a href={"https://proceedings.mlr.press/v28/pascanu13.pdf"}>{"Pascanu, Mikolov and Bengio"}</a>{" analyze temporal gradient products and motivate gradient-norm clipping."}</Prose>

<Prose>{"Clipping limits the size of a gradient that is already available. It cannot reconstruct a signal that has vanished. Gated recurrences instead change the pathways through which state and credit travel."}</Prose>

<H2>{"3. LSTM: retain, write, then expose"}</H2>

<Prose>{"An LSTM carries two vectors. The "}<strong>{"cell state"}</strong>{" "}<InlineMath>{"c_t"}</InlineMath>{" has an additive update path. The "}<strong>{"hidden state"}</strong>{" "}<InlineMath>{"h_t"}</InlineMath>{" is a transformed, gated view of that cell and is also used to compute the next update. Calling them “long-term” and “short-term” memory can be a starting analogy, but neither name guarantees a retention duration."}</Prose>

<Prose>{"Before looking at the learned gates, consider one coordinate of the cell update:"}</Prose>

<div className="neural-equation"><MathBlock>{"c_t=f_tc_{t-1}+i_tg_t,\\qquad h_t=o_t\\tanh(c_t)."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"f_t"}</InlineMath>{" controls retention, "}<InlineMath>{"i_t"}</InlineMath>{" controls writing, "}<InlineMath>{"g_t"}</InlineMath>{" proposes a signed value, and "}<InlineMath>{"o_t"}</InlineMath>{" controls how much of the transformed cell is exposed. Each symbol is one coordinate here; a real layer performs these operations component by component."}</Prose>

<Prose>First isolate retention: multiply the old cell by a factor f between zero and one. The ⊗ node means multiplication. These ideal gate controls may reach zero and one exactly; a sigmoid from a finite learned preactivation only approaches those endpoints. How much of a stored value, positive or negative, survives a given f?</Prose>
<LstmRetainLab />
<Prose>Keeping .9 of the old cell .8 gives .72. A negative old cell stays negative: retention does not turn a stored sign into a probability. Next add a second branch: multiply a signed candidate g by write factor i, then join the terms at ⊕, the addition node. Which term decides the new cell when both branches are open?</Prose>
<LstmMemoryLab />

<Prose>{"If the old cell is "}<InlineMath>{"0.8"}</InlineMath>{", retention "}<InlineMath>{"f=0.9"}</InlineMath>{", input gate "}<InlineMath>{"i=0.2"}</InlineMath>{", candidate "}<InlineMath>{"g=-0.5"}</InlineMath>{", and output gate "}<InlineMath>{"o=0.6"}</InlineMath>{", then:"}</Prose>

<ol start={1}><li>{"Keep "}<InlineMath>{"0.9\\times0.8=0.72"}</InlineMath>{" from the old cell."}</li><li>{"Write "}<InlineMath>{"0.2\\times(-0.5)=-0.10"}</InlineMath>{"."}</li><li>{"Add them to get "}<InlineMath>{"c=0.62"}</InlineMath>{"."}</li><li>{"Expose "}<InlineMath>{"h=0.6\\tanh(0.62)\\approx0.330677"}</InlineMath>{"."}</li></ol>
<Prose>The last item is a separate read operation. Hold the stored cell at .62 to isolate it: pass it through tanh, then multiply by output factor o. The continuing cell rail and the hidden-output branch are different paths. Which of the two moves when you change o?</Prose>
<LstmReadoutLab />
<Prose>At o = .6 the hidden value is .330677. Changing this factor cannot change this step's stored cell, but it changes the hidden state that will help generate later gates. Storing and reading are the two halves of the cell equation at the start of this section.</Prose>

<Prose>{"An output gate near zero can hide the cell from the current readout while leaving its stored value present. An input gate near zero can avoid writing a distracting candidate. The forget gate controls the old term; it does not itself decide what new value replaces it."}</Prose>



<H3>{"The gates are computed, not hand-selected during prediction"}</H3>

<Prose>The standard non-peephole LSTM used here computes four affine transforms of the current input and previous hidden state; the gate generator below draws them before the equations name them. It reuses the RNN's affine mixing. Its row groups produce four vectors. Sigmoid, shown as σ, maps a number into (0,1) for the three factors i, f and o; tanh gives candidate g its possible negative sign.</Prose>
<RecurrentGateFigure />
<Prose>This two-hidden-coordinate cutaway has eight matrix rows: two per i, f, g and o group. Each wide matrix has two source-coordinate columns; the separate thin column is its bias vector. The input and previous hidden state enter their own amber matrices and biases. Matching rows add; the result splits into i, f, g and o groups. Apply σ to the factor groups and tanh to the candidate group. The equations give each group's full calculation. Those same rows are reused at the next position.</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\ni_t&=\\sigma(W_{xi}x_t+W_{hi}h_{t-1}+b_i),\\\\\nf_t&=\\sigma(W_{xf}x_t+W_{hf}h_{t-1}+b_f),\\\\\ng_t&=\\tanh(W_{xg}x_t+W_{hg}h_{t-1}+b_g),\\\\\no_t&=\\sigma(W_{xo}x_t+W_{ho}h_{t-1}+b_o).\n\\end{aligned}"}</MathBlock></div>

<Prose>{"The sigmoid "}<InlineMath>{"\\sigma(a)=1/(1+e^{-a})"}</InlineMath>{" produces a number in "}<InlineMath>{"(0,1)"}</InlineMath>{", appropriate for a multiplicative gate. The candidate uses tanh because a proposed write may be positive or negative. There are three sigmoid gates and one candidate transform. Gate values vary across coordinates and positions, even though their learned matrices are shared. In vector equations, "}<InlineMath>{"\\odot"}</InlineMath>{" means multiply corresponding coordinates, not matrix multiplication."}</Prose>

<Prose>{"The "}<a href={"https://d2l.ai/chapter_recurrent-modern/lstm.html"}>{"D2L LSTM walkthrough"}</a>{" is a useful second account of these operations. Modern LSTM notation includes a forget gate; the "}<a href={"https://www.bioinf.jku.at/publications/older/2604.pdf"}>{"1997 LSTM paper"}</a>{" introduced an earlier architecture, and "}<a href={"https://pubmed.ncbi.nlm.nih.gov/11032042/"}>{"Gers, Schmidhuber and Cummins"}</a>{" introduced adaptive forgetting in 2000. Historical implementations and today's full automatic differentiation are not identical algorithms."}</Prose>

<H3>{"“Almost one” still compounds"}</H3>

<Prose>{"Hold the write contribution at zero and the forget factor constant. Starting at "}<InlineMath>{"c_0=1"}</InlineMath>{", the direct kept value after "}<InlineMath>{"T"}</InlineMath>{" steps is "}<InlineMath>{"f^T"}</InlineMath>{"."}</Prose>

<RecurrentTable caption={"“Almost one” still compounds"} headers={[<>{"Fixed forget factor"}</>,<>{"After 10 steps"}</>,<>{"After 100 steps"}</>,<>{"Steps to halve the kept value"}</>]} rows={[[<>{"0.5"}</>,<>{"0.000977"}</>,<>{""}<InlineMath>{"7.89\\times10^{-31}"}</InlineMath>{""}</>,<>{"1"}</>],[<>{""}<InlineMath>{"\\sigma(1)\\approx0.731059"}</InlineMath>{""}</>,<>{"0.043604"}</>,<>{""}<InlineMath>{"2.48\\times10^{-14}"}</InlineMath>{""}</>,<>{"2.21"}</>],[<>{"0.99"}</>,<>{"0.904382"}</>,<>{"0.366032"}</>,<>{"68.97"}</>],[<>{"0.999"}</>,<>{"0.990045"}</>,<>{"0.904792"}</>,<>{"692.80"}</>]]} />

<Prose>{"These are exact-formula illustrations, not measured gradients of trained networks. A positive forget bias can initially favor retention, but bias 1 does not by itself preserve a signal for hundreds of steps. To retain half over 100 fixed-factor steps requires "}<InlineMath>{"f=0.5^{1/100}\\approx0.993092"}</InlineMath>{", corresponding to sigmoid preactivation about 4.968. Real gates also depend on inputs and state."}</Prose>

<Prose>How close to one must a fixed factor be to keep a chosen fraction over a chosen number of positions? Set both below and read the required factor.</Prose>
<LstmRetentionLab />
<Prose>Retention affects a newly written value too. Switch deliberately to f = .99, a 100-position path and starting cell 1. A signed write at position k joins the cell once, then crosses 100 − k remaining retention multiplications. Its final contribution is write × .99<sup>100−k</sup>. A later write crosses fewer factors. The lab below starts with a write of .3 at position 25; move it later, or set it to zero to make both curves identical. How much of that write is left at position 100?</Prose>
<LstmWriteRetentionLab />

<Prose>{"This controllable additive route helps with learning long dependencies. It is not a promise that every LSTM gradient stays constant: gates can close, output tanh can saturate, and the complete state has additional derivative paths."}</Prose>

<H2>{"4. GRU: blend old state with a new proposal"}</H2>

<Prose>{"A GRU carries one state vector. Its update gate "}<InlineMath>{"z_t"}</InlineMath>{" sets the fraction of old state kept, and "}<InlineMath>{"1-z_t"}</InlineMath>{" the fraction replaced by a new proposal."}</Prose>

<Prose>How much of an old value should a proposal replace? Our constructed coordinate has old state .8 and candidate −.4. The branches use z for the old value and 1 − z for the proposal, so their fractions add to one.</Prose>
<GruBlendLab />
<Prose>At z = .75 the old branch contributes .6 and the proposal −.1, giving .5. At z = one the proposal branch is closed: candidate edits have no effect.</Prose>

<div className="neural-equation"><MathBlock>{"h_t=z_t\\odot h_{t-1}+(1-z_t)\\odot n_t."}</MathBlock></div>

<Prose>{"If an old coordinate is "}<InlineMath>{"0.8"}</InlineMath>{", its candidate is "}<InlineMath>{"-0.4"}</InlineMath>{", and "}<InlineMath>{"z=0.75"}</InlineMath>{", the new state is "}<InlineMath>{"0.75(0.8)+0.25(-0.4)=0.5"}</InlineMath>{". A large "}<InlineMath>{"z"}</InlineMath>{" means a small replacement in this convention. Some presentations use the complementary convention, so read the equation before interpreting the word “update.”"}</Prose>

<Prose>{"The reset gate "}<InlineMath>{"r_t"}</InlineMath>{" controls how the old state influences the candidate. The update gate decides how much candidate actually replaces the old state. Resetting the candidate's dependence on history is therefore not the same as clearing the entire carried state."}</Prose>

<Prose>{"There is also a useful range invariant. This GRU update is a coordinatewise convex blend: its old-state and candidate coefficients add to one. If both values lie in [−1,1], the new value stays in that interval; zero initialization and tanh candidates preserve it at every step. An LSTM's retain and write gates are independent, so they can both be nearly one. Repeated positive writes can accumulate a cell value much larger than one, even though its exposed hidden value is bounded by the output gate and tanh. The GRU's one-state design and the LSTM's cell/readout separation therefore impose different update constraints, not merely different parameter counts."}</Prose>

<Prose>In the PyTorch variant used in the program, the reset and retain factors come from sigmoid applied to summed input and hidden affine rows, just as the LSTM's factors did. Its candidate takes a different route: first form the hidden affine contribution, including its hidden bias, then multiply matching coordinates by reset r. The input affine contribution joins only after that multiplication.</Prose>
<GruCandidateFigure />
<Prose>Blue x enters the input candidate rows Wₓₙ and bias bₓₙ. Purple old h enters hidden rows Wₕₙ and bias bₕₙ. The reset vector is itself computed by a sigmoid gate. The ⊙ node scales matching hidden-affine coordinates, then ⊕ adds the untouched input-affine result and tanh forms candidate n. Candidate n goes into the z-controlled blend already taught above. Neither closing r nor changing n directly removes the kept z h branch.</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\nr_t&=\\sigma(W_{xr}x_t+b_{xr}+W_{hr}h_{t-1}+b_{hr}),\\\\\nz_t&=\\sigma(W_{xz}x_t+b_{xz}+W_{hz}h_{t-1}+b_{hz}),\\\\\nn_t&=\\tanh(W_{xn}x_t+b_{xn}+r_t\\odot(W_{hn}h_{t-1}+b_{hn})).\n\\end{aligned}"}</MathBlock></div>

<Prose>{"The "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.GRU.html"}>{"official GRU documentation"}</a>{" specifies this reset-after-recurrent-affine form. The "}<a href={"https://arxiv.org/abs/1406.1078"}>{"Cho et al. encoder–decoder paper"}</a>{" uses a reset-before-matrix form. They are not interchangeable when copying weights between implementations."}</Prose>

<Prose>{"To see the difference without an entire network, let "}<InlineMath>{"h=[1,2]^T"}</InlineMath>{", "}<InlineMath>{"r=[0.2,0.8]^T"}</InlineMath>{", "}<InlineMath>{"W=\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}"}</InlineMath>{", and recurrent bias "}<InlineMath>{"b=[0.5,-0.5]^T"}</InlineMath>{". Does reset scale the sources or the mixed rows? The two panels below compute both orders for these values; the sliders change the reset factors in both."}</Prose>

<GruResetLab />
<Prose>In the panel titled “reset before mixing”, reset scales the sources to (.2, 1.6) before they enter the amber matrix W. Row 1 adds 1 × .2 + 2 × 1.6 + .5 = 3.9. In the panel titled “reset after mixing + hidden bias”, the unscaled sources first give row 1: 1 × 1 + 2 × 2 + .5 = 5.5; then reset gives .2 × 5.5 = 1.1. Row 2 uses the second matrix row and bias. These are recurrent contributions before the input-side term and final candidate tanh.</Prose>

<div className="neural-equation"><MathBlock>{"W(r\\odot h)+b=[3.9,6.5]^T,\\qquad\nr\\odot(Wh+b)=[1.1,8.4]^T."}</MathBlock></div>

<Prose>{"Multiplying individual coordinates before mixing them is a different operation from scaling the mixed outputs. The recurrent candidate bias is also inside the reset multiplication in the PyTorch form."}</Prose>

<Prose>Which learned entry makes the operations differ? This editor changes one of the same matrix or hidden-bias entries and shares the reset factors above. Remove both off-diagonal weights and both biases to make the diagonal zero-bias comparison agree; then restore a bias or mixing entry to locate the changed path. The white outline marks the entry the slider edits.</Prose>
<GruMixingLab />

<Prose>{"Matched at the same hidden width, a GRU has three affine groups and a standard LSTM has four. That gives a smaller recurrent parameter count under the same bias convention. It does not establish a universal runtime or accuracy ranking, and a GRU is not literally an LSTM with one gate deleted."}</Prose>

<H2>{"5. Recognize real pen trajectories"}</H2>

<Prose>{"We now use actual handwriting coordinates instead of constructing a memory task whose answer is built into the setup."}</Prose>

<Prose>{"The "}<a href={"https://archive.ics.uci.edu/dataset/81/pen+based+recognition+of+handwritten+digits"}>{"UCI Pen-Based Recognition of Handwritten Digits dataset"}</a>{" was contributed by E. Alpaydin and F. Alimoglu. Each row contains eight ordered "}<InlineMath>{"(x,y)"}</InlineMath>{" pairs and a digit label. The source collection separates writers between its training and test files. Our extract takes the first 60 specimens per class from the source training file and the first 30 per class from the source test file: 600 training and 300 "}<strong>{"development"}</strong>{" specimens."}</Prose>

<Prose>{"We call the second set development because we inspect multiple architectures, seeds and input changes on it. It is no longer an untouched final test. Writer identifiers are absent from individual rows, so the inherited writer separation relies on the source's documented collection procedure. Exact coordinate-vector checks found no duplicates in either full source file and no duplicates across them."}</Prose>

<Prose>{"The coordinates were normalized and resampled using each completed trace. We scale their provided range "}<InlineMath>{"0\\ldots100"}</InlineMath>{" to "}<InlineMath>{"[-1,1]"}</InlineMath>{" with "}<InlineMath>{"x/50-1"}</InlineMath>{". This is fixed arithmetic, with no learned normalization statistics. Because the source preprocessing uses the completed specimen, these results evaluate "}<strong>{"completed-trace classification"}</strong>{", not a live system observing an unfinished pen stroke."}</Prose>

<Prose>{"The "}<a href={"/learn-assets/rnns-lstms-grus/pen-trajectories.csv"}>{"offline CSV"}</a>{", "}<a href={"/learn-assets/rnns-lstms-grus/data-provenance.md"}>{"provenance"}</a>{" and "}<a href={"/learn-assets/rnns-lstms-grus/data-extraction.json"}>{"exact extraction record"}</a>{" document the source rows, attribution and hashes. No pretrained model or new data download is needed to run the lesson experiment."}</Prose>

<H3>{"Fix the comparison before fitting"}</H3>
<Prose>How does a recurrent component become a digit classifier? Separate the observations, final state, classification head and training label. The symbol ℓ followed by a digit names that digit's raw score:</Prose>
<RecurrentClassifierFigure />
<Prose>Eight blue two-coordinate columns enter repeated uses of one rule. The final purple vector has 32 coordinates; its ellipsis hides middle coordinates, not extra positions. A learned linear head makes ten raw scores, one per digit. Softmax makes reported probabilities. The true digit takes a separate route into cross-entropy alongside raw scores. It never enters the recurrent update.</Prose>

<Prose>{"All three recurrent models use one unidirectional layer, input width 2, hidden width 32, and a linear ten-class head reading the final hidden output. They start at zero state for every specimen. Train each for 500 Adam updates at learning rate 0.005, batch size 64 sampled with replacement, and cross-entropy on the final digit. Clip the global gradient norm at 1 before each update. There is no dropout, augmentation, early stopping or best-seed selection."}</Prose>

<Prose>{"Seeds 1, 2 and 3 each determine a new initialization. For a given seed, the batch generator draws the same specimen indices across the three architectures. Their different parameter shapes prevent claiming identical initial weights. Native recurrent biases are set to zero, except for an effective LSTM forget bias of 1."}</Prose>

<Prose>{"There are also two fixed logistic-regression baselines, each with scaling fitted only on training rows: one sees orderless coordinate statistics; the other sees all sixteen ordered coordinates. Neither is recurrent. They make the contribution of information representation visible."}</Prose>

<H3>{"Complete program"}</H3>

<Prose>{"Create a Python environment with NumPy, PyTorch and scikit-learn, then save the CSV beside the following file. The results below come from Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1; a rerun with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2 reproduced every count and cross-entropy. Run the program with this command."}</Prose>

<CodeBlock language={"text"} filename={"run-pen-experiment.txt"}>{"python pen-sequence-learning.py"}</CodeBlock>

<Prose>{"The program writes every declared run, final probabilities, reversal and point-swap results, and the three seed-1 model weights in "}<code>{"calculated-inputs.json"}</code>{". It does not choose a winning model using development results."}</Prose>

<RecurrentProgram file="pen-sequence-learning.py" title="Read the complete real-data training and evaluation program" />

<Prose>{"The forward pass returns a sequence of hidden outputs and a final state. "}<code>{"outputs[:, -1]"}</code>{" is correct here because every specimen has exactly eight valid points. Section 7 explains why this expression becomes wrong for a padded batch. Cross-entropy receives raw scores; softmax is used when reporting probabilities."}</Prose>

<H3>{"What actually happened"}</H3>

<RecurrentTable caption={"What actually happened"} headers={[<>{"Model"}</>,<>{"Trainable parameters"}</>,<>{"Development correct, seed 1"}</>,<>{"Seed 2"}</>,<>{"Seed 3"}</>]} rows={[[<>{"Orderless statistics + logistic regression"}</>,<>{"Baseline feature model"}</>,<>{"152/300"}</>,<>{"Same fixed baseline"}</>,<>{"Same fixed baseline"}</>],[<>{"Ordered coordinates + logistic regression"}</>,<>{"Baseline feature model"}</>,<>{"262/300"}</>,<>{"Same fixed baseline"}</>,<>{"Same fixed baseline"}</>],[<>{"Tanh RNN, 32 state features"}</>,<>{"1,482"}</>,<>{"268/300"}</>,<>{"267/300"}</>,<>{"274/300"}</>],[<>{"LSTM, 32 cell/hidden features"}</>,<>{"4,938"}</>,<>{"273/300"}</>,<>{"276/300"}</>,<>{"271/300"}</>],[<>{"GRU, 32 state features"}</>,<>{"3,786"}</>,<>{"279/300"}</>,<>{"276/300"}</>,<>{"275/300"}</>]]} />

<Prose>{"The ordered baseline already gets many examples right. Recurrence is useful to investigate, but it is not necessary merely to make order available. These short traces also do not test whether a model can retain a cue over hundreds of steps."}</Prose>

<Prose>{"Seed-1 development cross-entropies are approximately 0.3904 for RNN, 0.2629 for LSTM and 0.2611 for GRU; lower is better. The corresponding training correct counts are 597, 595 and 594 out of 600. Accuracy and cross-entropy measure different aspects: changing a probability can change the loss without changing the most likely digit."}</Prose>

<Prose>{"All nine runs are in calculated-inputs.json. A few additional correct specimens in this small, inspected development set do not settle which architecture will work best on another task. No latency was measured, so these numbers support no hardware-speed claim."}</Prose>

<Prose>How did each run's loss evolve, and how much do the seeds differ? Choose an architecture and a seed below; the selectors open saved runs.</Prose>
<RecurrentMeasuredLab />

<H3>{"Reverse the trace while keeping the fitted weights"}</H3>

<Prose>{"The orderless model returns the same probabilities to floating-point precision when the eight points are reversed. The ordered baseline falls from 262 to 22 correct out of 300. The seed-1 RNN, LSTM and GRU fall from 268, 273 and 279 to 42, 39 and 37 respectively."}</Prose>

<Prose>{"Each specimen keeps its digit label under this constructed input transformation. The reversal uses the same set of points but changes traversal direction, including start and end. It is an explicit distribution-change probe, not a fresh natural handwriting benchmark. Reversing inputs at evaluation is also different from retraining on reversed inputs."}</Prose>

<Prose>{"Swapping only points 3 and 4 gives a milder but still meaningful change: seed-1 correct counts become 262, 239 and 259. The models depend on more than the unconnected point set."}</Prose>

<Prose>Can an edit to a completed trace flip the fitted classifier's decision? Move a point, reverse the trace or swap points 3 and 4 below while the seed-1 weights stay fixed.</Prose>
<RecurrentPenLab />

<Prose>{"The checked edit that adds 0.2 in normalized units to point 3's x-coordinate changes probabilities for both saved development specimens but does not need to change the predicted digit. That is a useful outcome: a visible input change is not evidence that the classifier must flip its decision."}</Prose>

<Prose>{"The hidden-state readout after each intermediate point is a view into the same fitted classifier. It was trained for the final point and receives coordinates preprocessed from the complete trace. Treat those intermediate readouts as a mechanism illustration, not validated early-recognition probabilities."}</Prose>

<H2>{"6. State belongs to a stream"}</H2>
<Prose>The classifier started each specimen at zero. What if successive chunks belong to one stream? A boundary can keep the state value, cut its backward path, or replace it with zero. Numbered cells below are positions; the amber vertical line marks the boundary. Orange dashed arrows carry credit from a suffix loss backward toward earlier inputs.</Prose>
<RecurrentBoundaryFigure />
<Prose>Carry connects both paths. Detach carries the same value but stops backward credit at the boundary. Reset substitutes zero for the incoming state and cuts its credit too. These operations differ even when code for them appears near the same boundary.</Prose>

<Prose>{"If five observations belong to one continuous sequence, processing the first two and carrying their final state into the next three should reproduce processing all five together, assuming the same weights and deterministic evaluation behavior. Splitting a file into chunks does not create a new phenomenon in the data."}</Prose>



<RecurrentTable caption={"6. State belongs to a stream"} headers={[<>{"Boundary operation"}</>,<>{"Forward state value"}</>,<>{"Credit to the earlier computation"}</>]} rows={[[<>{"Carry state"}</>,<>{"Same value"}</>,<>{"Flows back if the graph is kept"}</>],[<>{"Carry detached state"}</>,<>{"Same value"}</>,<>{"Cut at the boundary"}</>],[<>{"Reset state to zero"}</>,<>{"Replaced"}</>,<>{"Earlier state no longer used"}</>]]} />

<Prose>{"For a constructed five-observation GRU sequence, whole-sequence and carried-chunk outputs agree exactly in our calculation. Resetting changes the last hidden output by up to 0.046305. Detaching preserves the forward outputs exactly, but the later loss's gradients with respect to the first two inputs become zero."}</Prose>

<Prose>{"This is "}<strong>{"truncated BPTT"}</strong>{" when applied during training across chunk boundaries. It bounds how far the current loss directly backpropagates. It does not reset memory or prove that the model cannot learn any dependency longer than a chunk. The carried states and shared parameters can still support indirect learning; the truncated gradient differs from the full-sequence objective's gradient."}</Prose>

<Prose>What does each boundary operation do to the final state and to the credit that reaches the first input? Move the boundary below and compare carry, detach and reset.</Prose>
<RecurrentBoundaryLab />

<Prose>{"For real independent pen specimens, reset for every specimen. Carrying state from one random specimen into another would make its prediction depend on an unrelated writer's previous digit. For a service managing several ongoing sessions, store state by session identity and gather the corresponding states when forming a batch. Reordering batch rows requires reordering states with their owners."}</Prose>

<Prose>{"After correcting an earlier observation, recompute the affected suffix from a valid prior state. A state cached after the old observation no longer represents the corrected prefix. A model-weight update can also invalidate a stored state if exact agreement with a fresh run under the new model is required. Practical training often carries states across parameter updates as an approximation; it should not be described as the exact full-sequence computation."}</Prose>

<H3>{"Global gradient clipping"}</H3>
<Prose>We changed where credit travels. Clipping instead changes a calculated gradient's magnitude. Two gradient coordinates (3,4) have Euclidean length 5. Scaling both by one fraction keeps their direction; clipping them independently need not. What does a global threshold do to this vector? Move the threshold below.</Prose>
<RecurrentClippingLab />
<Prose>The purple vector is (3,4), the orange dashed vector is globally scaled, and the amber vector is the fixed coordinate-clipped contrast (2,2). Threshold 2 gives scale 2/5 and coordinates (1.2,1.6). The formula below expresses that shared scaling.</Prose>

<Prose>{"Treat all parameter gradients as one long vector "}<InlineMath>{"g"}</InlineMath>{". For threshold "}<InlineMath>{"\\tau>0"}</InlineMath>{","}</Prose>

<div className="neural-equation"><MathBlock>{"g_{\\text{clipped}}=g\\min\\left(1,\\frac{\\tau}{\\|g\\|_2}\\right)"}</MathBlock></div>

<Prose>Apply the formula to a nonzero finite gradient; leave the zero vector as it is. Its single scale multiplies every parameter gradient, rather than clipping each coordinate independently.</Prose>

<Prose>{"Log the norm before clipping so that persistent oversized updates are visible. Clipping does not fix nonfinite gradients or recover missing long-range credit. In the handwriting runs, clipping was activated 136, 245 and 10 times for seed-1 RNN, LSTM and GRU; those counts describe this optimization setup, not an intrinsic ranking of gate quality."}</Prose>

<Prose>{"The complete "}<a href={"/learn-assets/rnns-lstms-grus/recurrent-mechanics.py"}>{"recurrent-mechanics program"}</a>{" executes the chunk, detach, padding, gate and independent native-parity calculations without refitting the handwriting models."}</Prose>

<H2>{"7. Different lengths, stacks and directions"}</H2>

<Prose>{"Most real sequence collections do not give every example the same length. Padding is an arrangement for batching; a padded zero is not automatically “no observation.” Even a zero input can change a recurrent state through its recurrent matrix and bias."}</Prose>

<Prose>{"For a right-padded unidirectional recurrence, valid outputs before the padding are unaffected by later padding. But reading the final padded position gives the state after extra updates. A backward recurrence encounters right padding before it reaches valid observations, so even its valid outputs can be contaminated."}</Prose>

<Prose>{"The figure below reads the dependencies for a four-symbol sequence A B C D."}</Prose>

<RecurrentDirectionsFigure />
<Prose>The upper arrow reads A through D, ending with its full forward history at D. The lower arrow reads D through A, ending with its full backward history at A. Both enter the concatenated endpoint vector. Reading both halves at D would instead combine the whole forward summary with a backward summary that has only read D.</Prose>


<Prose>{"Packing tells the native recurrent module each sequence's actual length. What do padded updates change, and which states does packing protect? Set the number of valid positions and the padding value below; the note under the drawing also counts valid loss targets."}</Prose>

<RecurrentPaddingLab />

<Prose>{"Here is a complete API example with three constructed sequences of lengths 5, 3 and 1; they teach batching, not a dataset experiment."}</Prose>

<CodeBlock language={"python"} filename={"pack-bidirectional.py"}>{"import torch\nfrom torch import nn\nfrom torch.nn.utils.rnn import pack_padded_sequence\n\ntorch.manual_seed(8)\nsequences = [\n    torch.tensor([[.2, -.1], [.8, .3], [-.4, .9], [.7, -.2], [.1, .5]]),\n    torch.tensor([[.2, -.1], [.8, .3], [-.4, .9]]),\n    torch.tensor([[.2, -.1]]),\n]\nlengths = torch.tensor([len(sequence) for sequence in sequences])\npadded = nn.utils.rnn.pad_sequence(sequences, batch_first=True)\nmodel = nn.GRU(2, 3, batch_first=True, bidirectional=True)\nmodel.eval()\nwith torch.no_grad():\n    packed = pack_padded_sequence(\n        padded, lengths.cpu(), batch_first=True, enforce_sorted=False)\n    _, final = model(packed)\n    # One layer: direction, specimen, feature.\n    summary = torch.cat([final[0], final[1]], dim=1)\n    separate = torch.stack([model(sequence[None])[1][:, 0]\n                            for sequence in sequences], dim=1)\nprint(padded.shape)\nprint(final.shape)\nprint(summary.shape)\nprint(torch.allclose(final, separate, atol=1e-6))"}</CodeBlock>

<Prose>{"Running it with Python 3.12.8 and PyTorch 2.6.0 printed the following four lines."}</Prose>

<CodeBlock language={"text"} kind={"output"} filename={"pack-bidirectional-output.txt"}>{"torch.Size([3, 5, 2])\ntorch.Size([2, 3, 3])\ntorch.Size([3, 6])\nTrue"}</CodeBlock>

<Prose>{"The summary concatenates the final forward and final backward states. It does not take both halves of the output at the last valid index: at that index, the backward component has only just started reading from the end."}</Prose>

<RecurrentTable caption={"7. Different lengths, stacks and directions"} headers={[<>{"Output position"}</>,<>{"Forward component has read"}</>,<>{"Backward component has read"}</>]} rows={[[<>{"A"}</>,<>{"A"}</>,<>{"D C B A"}</>],[<>{"B"}</>,<>{"A B"}</>,<>{"D C B"}</>],[<>{"C"}</>,<>{"A B C"}</>,<>{"D C"}</>],[<>{"D"}</>,<>{"A B C D"}</>,<>{"D"}</>]]} />

<Prose>Native <code>h_n</code> gathers these directional endpoints in its layer/direction axis. The table describes dependencies; hidden states are learned summaries, not literal strings containing A, B, C and D.</Prose>

<Prose>{"The "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html"}>{"PyTorch LSTM API"}</a>{" documents the hidden/cell shapes, projections and bidirectional final-state distinction. With "}<code>{"batch_first=True"}</code>{", inputs and sequence outputs use batch first, but final hidden states still use "}<InlineMath>{"[\\text{layers}\\times\\text{directions},B,H]"}</InlineMath>{". An LSTM additionally returns a cell-state tensor. With a projection, hidden width and cell width can differ."}</Prose>

<Prose>Adding a layer creates a second direction of computation: depth, separate from sequence position.</Prose>
<RecurrentStackFigure />
<Prose>Each horizontal row is a recurrent layer sharing its own parameters across positions. A vertical edge sends layer 1's output into layer 2 at the same position. Native inter-layer dropout acts on vertical connections, excluding the last layer's outputs. A one-layer model has no intervening edge. A bidirectional lower layer sends two hidden vectors along each vertical connection, so the next input width is 2H.</Prose>

<Prose>Layer depth and bidirectionality change input widths. Recount the next layer's matrices instead of multiplying one layer's count by the stack depth; its input may have both directions' features.</Prose>

<Prose>{"Bidirectional models may use future observations within a completed input. That can be useful for offline labeling or an encoder that receives a whole source sequence. It is incompatible with claiming a causal output at position "}<InlineMath>{"t"}</InlineMath>{" before later observations exist. Separate the deployment question from a library flag."}</Prose>

<Prose>{"If there is a loss at every valid position, mask the padded targets too. For lengths 5, 3 and 1 there are nine valid targets, not fifteen. Dividing by fifteen dilutes the loss and changes its scale as padding changes. Packing inputs and masking output losses solve related but distinct problems."}</Prose>

<H2>{"Translate gate equations into a reusable recurrent implementation"}</H2>

<Prose>The native layer in the pen experiment hides the gate operations inside a module. How can we open those operations while retaining batching, gradients and reusable state? The following complete implementation builds the three cells from tensor affine operations and activations. It uses tensor autograd from the earlier <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation & Automatic Differentiation lesson</a>, rather than rebuilding reverse-mode differentiation.</Prose>
<Prose>Inputs have shape [batch, positions, input features]. A state has shape [batch, hidden features], with a second cell array for LSTM. The gate row groups have size H, where H is hidden width: one group for RNN, four in i/f/g/o order for LSTM and three in r/z/n order for GRU. Each group keeps separate input and hidden biases. The recurrent parameter names match a one-layer unidirectional native module so that matched weights can be copied exactly.</Prose>
<RecurrentProgram file="recurrent-cells.py" title="Explicit differentiable batched recurrent cells" />
<Prose>Read the computation in dependency order. First project the entire input tensor: observations do not depend on previous hidden states, so their input-side matrix work can run together. Then unbind the position axis and loop over that unavoidable state dependence. Each iteration computes the hidden affine result. RNN adds and applies tanh. LSTM splits the four row groups, retains and writes its cell, then exposes its hidden state. GRU applies reset to the hidden candidate affine—including its hidden bias—before adding the input candidate term. The new state is reused in the next iteration.</Prose>
<Prose>This route provides control over the equations and carries a differentiable state. It is an inspectable implementation, not a claim to beat native fused kernels. Preprojection allocates [batch, positions, groups × H] intermediate storage; for a genuinely incremental source, project only the arriving chunk. Setting return_sequence=False avoids collecting the hidden-output list, but it does not discard autograd history while gradients are enabled. Use no_grad() for inference that needs no reverse graph.</Prose>
<Prose>The runnable example deliberately switches to a tiny two-coordinate, three-position input with hidden width 3. It starts the LSTM cell at .2, adds an ordinary two-class affine head and computes cross-entropy. With the file's seed 7, our run under Python 3.12.8 and PyTorch 2.6.0 gives a final hidden vector of approximately (−.093299, −.142901, .234891), its final cell is (−.170366, −.273955, .549917), and the loss is .682833. The printed 12 × 2 input-weight gradient has one row per gate/hidden coordinate and one column per input coordinate.</Prose>
<CodeBlock language="text" filename="run-recurrent-cells.txt">{"python recurrent-cells.py"}</CodeBlock>
<Prose>To use the ordinary native route instead, create the corresponding nn.RNN, nn.LSTM or nn.GRU with batch_first=True, copy the same state dictionary, and add the native layer axis to the state. Native h has shape [1,batch,H] here, whereas the explicit cell accepts [batch,H]. With nonzero initial states and both biases, the explicit and native float64 calculations agree within numerical tolerance for every output, final state, input gradient, initial-state gradient and parameter gradient. Processing seven positions as chunks 3,3,1 gives the same forward results when the final state is carried.</Prose>

<Prose>An independent NumPy route makes the forward arithmetic inspectable without autograd: <a href="/learn-assets/rnns-lstms-grus/recurrent-mechanics.py">recurrent-mechanics.py</a> evaluates all three gate equations using native parameter tensors and opens the scalar temporal derivative. The complete <a href="/learn-assets/rnns-lstms-grus/pen-sequence-learning.py">pen-sequence-learning.py</a> provides ordinary native training, data preparation, loss, optimizer and evaluation. The routes implement the same stated conventions; their different roles let you check arithmetic, modify the cell or use the optimized library deliberately.</Prose>

<RecurrentProgram start="def manual_sequence" end="def scalar_credit" title="Read the explicit NumPy RNN, LSTM and GRU cell equations" />

<Prose>{"Read the gate ordering before copying state: LSTM uses input, forget, candidate and output slices; PyTorch GRU uses reset, update and candidate slices. There are separate input and hidden biases. In the native GRU candidate, reset multiplies the hidden affine result including its hidden bias. The earlier equation variant that resets the previous state before multiplication is not algebraically interchangeable. The manual trace in recurrent-mechanics.py follows the native convention exactly and preserves both h and c for LSTM. A same-seed training score is not a gate-parity check."}</Prose>

<RecurrentProgram start="def scalar_credit" end="def state_and_padding" title="Read the scratch temporal gradient and matched autograd check" />

<Prose>{"For T positions, batch B (also N), input width I and hidden width H, dense recurrence costs O(TBH(I+H)) up to the gate count. A streaming forward pass retains O(BH) hidden state (twice that for LSTM), whereas full backpropagation retains a history proportional to T. "}<code>{"manual_sequence"}</code>{" deliberately records histories for explanation; "}<code>{"nn.*"}</code>{" provides the usual batched kernels and packed-sequence route. Returned states belong to specific sequences, so reordering a batch without reordering its states is a semantic error."}</Prose>

<RecurrentProgram title="Read all native parity, chunk, padding and derivative checks" />

<Prose>{""}<strong>{"Changed-code task:"}</strong>{" process a saved trajectory in chunks of 5 instead of one whole tensor. Carry the native hidden state between chunks, collect every output and concatenate along time. Compare that with one full pass using the same weights, evaluation mode and no stochastic inter-layer dropout. For LSTM carry the pair "}<code>{"(h,c)"}</code>{". Then insert "}<code>{"detach()"}</code>{" at chunk boundaries during training and explain which equality should remain and which derivative comparison should stop holding."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Detaching preserves a value but cuts its earlier computation graph; replacing a state with zeros changes the value too."}</Prose>

</details>

<details>

<summary>Solution and success criteria</summary>

<Prose>{"Chunked forward outputs agree up to numerical kernel tolerance when the state is carried correctly, including a final short chunk. Detached-state forward outputs still agree, but a final loss cannot assign credit through the detached earlier chunks. Resetting at every boundary generally changes later outputs. Test a boundary at an interior time, not only an empty or whole-length chunk. This gives a usable streaming implementation pattern without reimplementing the cell a second time."}</Prose>

</details>

<H2>{"8. Deeper questions and practical model choices"}</H2>

<H3>{"How much does the model cost?"}</H3>

<Prose>The scratch loop separated one current state from a saved output history. What grows when the input gets longer? The upper grid below is one current batch's hidden state. The lower stack saves comparable intermediate arrays at successive positions for differentiation; it is a schematic of storage, not a measured memory benchmark.</Prose>
<RecurrentCostFigure />
<Prose>State width stays fixed during inference, regardless of prefix length. Full backpropagation needs intermediate operations from many positions, so training history grows with sequence length. An LSTM carries a second cell array as well. Parameter storage is a separate cost: matrices are shared across positions and are counted once.</Prose>

<Prose>{"For one layer, one direction, input width "}<InlineMath>{"D"}</InlineMath>{", hidden width "}<InlineMath>{"H"}</InlineMath>{", and two native bias vectors per affine group:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\n\\text{RNN parameters}&=H(D+H+2),\\\\\n\\text{GRU parameters}&=3H(D+H+2),\\\\\n\\text{LSTM parameters}&=4H(D+H+2).\n\\end{aligned}"}</MathBlock></div>

<Prose>{"Add "}<InlineMath>{"K(H+1)"}</InlineMath>{" for a "}<InlineMath>{"K"}</InlineMath>{"-class linear head. With "}<InlineMath>{"D=2,H=32,K=10"}</InlineMath>{", the recurrent counts are 1,152, 3,456 and 4,608, and the head adds 330. A textbook formula with one combined bias uses "}<InlineMath>{"+1"}</InlineMath>{" instead of "}<InlineMath>{"+2"}</InlineMath>{"; that convention is not a contradiction."}</Prose>

<Prose>{"The ordinary dense recurrent work scales with "}<InlineMath>{"T"}</InlineMath>{" times the per-step input/state matrix work. For a fixed-width unidirectional model, its carried inference state need not grow with prefix length. Full BPTT, however, retains intermediate computations for differentiation and its activation storage normally grows with sequence length. A native fused kernel can be much faster than a Python loop, but the actual runtime depends on shapes, backend and hardware."}</Prose>

<Prose>{"The standard tanh/LSTM/GRU hidden-state dependence imposes a sequential forward chain. Input projections and batch members can be processed in parallel. Later "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"State Space Models"}</a>{" use more structured state updates that admit other evaluation strategies. Their parallelism should not be attributed to every nonlinear recurrence."}</Prose>

<H3>{"The full LSTM derivative includes both state vectors"}</H3>

<Prose>{"If gate values and "}<InlineMath>{"h_{t-1}"}</InlineMath>{" are held fixed in a non-peephole cell, the derivative of "}<InlineMath>{"c_t"}</InlineMath>{" with respect to "}<InlineMath>{"c_{t-1}"}</InlineMath>{" is "}<InlineMath>{"\\operatorname{diag}(f_t)"}</InlineMath>{". That is the useful direct cell path."}</Prose>

<Prose>What route did a forget-factor plot leave out? A cell perturbation can also change the hidden readout, which changes the next gates.</Prose>
<LstmJacobianFigure />
<Prose>The upper grey route carries a cell perturbation through two direct retention steps. The diagonal route changes the intermediate hidden output, then the later cell through its gates. The labelled coefficients come from the constructed local derivative below. Only these two cell-to-final-cell routes are highlighted; h₀ and h₂ locate the other components of the complete state. Their routes remain in the full derivative matrix.</Prose>

<Prose>{"For the complete recurrence, the state is "}<InlineMath>{"(h,c)"}</InlineMath>{". A change in earlier cell state can also affect earlier hidden output and hence subsequent gates. The full local derivative is a block matrix:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial(h_t,c_t)}{\\partial(h_{t-1},c_{t-1})}\n=\n\\begin{bmatrix}\n\\partial h_t/\\partial h_{t-1}&\\partial h_t/\\partial c_{t-1}\\\\\n\\partial c_t/\\partial h_{t-1}&\\partial c_t/\\partial c_{t-1}\n\\end{bmatrix}."}</MathBlock></div>

<Prose>{"For the explicitly defined scalar cell in recurrent-mechanics.py, at "}<InlineMath>{"(h,c)=(0.2,0.8)"}</InlineMath>{" it is approximately"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{bmatrix}0.169441&0.318697\\\\0.458119&0.746494\\end{bmatrix}."}</MathBlock></div>

<Prose>{"The forget value 0.746494 appears in the lower-right entry. It is not the whole matrix. Products of these complete Jacobians describe total state sensitivities. A plot of "}<InlineMath>{"f^T"}</InlineMath>{" must therefore be labeled a direct-path, fixed-gate illustration rather than a measured full LSTM gradient."}</Prose>

<Prose>To derive rather than memorize those entries, let a prime mean differentiation with respect to the previous hidden coordinate h, holding the previous cell c fixed. The constructed cell uses i = σ(.2 + .3h), f = σ(1 + .4h), g = tanh(−.1 + .7h), and o = σ(.5 − .2h). Thus i′ = .3i(1−i), f′ = .4f(1−f), g′ = .7(1−g²), and o′ = −.2o(1−o). Differentiate the retain/write equation by the product rule: C<sub>h</sub> = f′c + i′g + ig′, while C<sub>c</sub> = f. Differentiate the readout next: H<sub>h</sub> = o′tanh(C) + o(1−tanh²(C))C<sub>h</sub>, and H<sub>c</sub> = o(1−tanh²(C))f. Here C and H name the newly computed cell and hidden output, and subscripts name which old coordinate is perturbed. Evaluate at h = .2 and c = .8 to obtain the displayed matrix. The mechanics program checks these derivatives with autograd.</Prose>

<Prose>{"Track a tiny cell perturbation through two steps to see the extra route. There is a direct path c→c→c and a second path c→h→c. If, as a constructed local linear illustration, both steps had exactly the displayed rounded Jacobian, the final cell multiplier would be "}<InlineMath>{"0.746494^2+0.458119\\times0.318697\\approx.703254"}</InlineMath>{". Retaining only the direct route gives approximately .557253. The added term is hidden-state feedback into the next cell. Actual gates change with the trajectory, so the complete calculation multiplies the successive actual Jacobians; it does not simply square this one example everywhere."}</Prose>

<H3>{"A matrix's eigenvalues are not the whole temporal story"}</H3>

<Prose>{"A Jacobian is the matrix that maps a small state perturbation to its next-step perturbation. Its operator norm measures the largest possible stretching of a unit perturbation. For tanh, "}<InlineMath>{"\\|J_t\\|_2\\leq\\|W_h\\|_2"}</InlineMath>{". If every local Jacobian norm is bounded by a common "}<InlineMath>{"q<1"}</InlineMath>{", the product norm is at most "}<InlineMath>{"q^{T-k}"}</InlineMath>{". This is a sufficient contraction condition, not a necessary diagnosis for every trajectory."}</Prose>

<Prose>An eigenvalue describes a direction that a matrix maps back onto that same direction, scaled. What if consecutive state transformations stretch different directions? In this constructed two-dimensional example, grey axes use an equal scale. A sends the upward unit vector rightward with length 2; B sends that rightward vector upward with length 4. These are example linear maps, not the fitted pen model's derivatives.</Prose>
<RecurrentDirectionProductFigure />
<Prose>{"Time-varying matrices can behave very differently from repeating one fixed matrix. Consider"}</Prose>

<div className="neural-equation"><MathBlock>{"A=\\begin{bmatrix}0&2\\\\0&0\\end{bmatrix},\\quad\nB=\\begin{bmatrix}0&0\\\\2&0\\end{bmatrix}."}</MathBlock></div>

<Prose>{"Each has only zero eigenvalues, but "}<InlineMath>{"BA=\\operatorname{diag}(0,4)"}</InlineMath>{" amplifies one direction. This constructed counterexample explains why inspecting each step's spectral radius is insufficient for a temporal product. It is not a claim that these are the Jacobians of our fitted pen model."}</Prose>

<Prose>Repeating A alone would destroy its horizontal output, but B turns it into an upward vector that A can stretch again. The sequence of compatible directions matters; each isolated matrix's eigenvalues omit that interaction.</Prose>



<H3>{"Initialization, regularization and variants"}</H3>

<Prose>Before changing the architecture, distinguish two ways to shorten the backward path. Ordinary truncated BPTT deterministically drops paths crossing a detach boundary, which changes the gradient estimate. Randomly choosing a boundary does not itself repair that bias. A path's survival probability also matters.</Prose>
<RecurrentTruncationFigure />
<Prose>Call one path's full derivative contribution g. If it survives with probability .5, doubling its surviving value gives 2g; a dropped path contributes zero. The mean is .5 × 2g + .5 × 0 = g. Without doubling, the mean would be .5g. This constructed one-path example teaches inverse-probability correction, not a complete training algorithm. <a href="https://arxiv.org/abs/1705.08209">Tallec and Ollivier's ARTBP</a> develops randomized truncation with correction. Random survival also increases variability, so unbiasedness alone is not a guarantee of efficient learning or convergence. The chunk task above implements ordinary detach-based truncation.</Prose>

<Prose>A gate variant changes the forward rule instead. Standard LSTM can retain and write independently. What if its write factor is tied to 1 − f? The two circuits below hold old cell .8, candidate −.5 and retention .9 fixed; only the write rule changes.</Prose>
<div className="flow-columns-2"><div><p className="flow-note">Independent write: i = .2</p><LstmCellDrawing read={false} /></div><div><p className="flow-note">Coupled write: i = 1 − f</p><LstmCellDrawing read={false} input={.1} /></div></div>
<Prose>In the independent write, i = .2 writes −.1 and gives cell .62. In the coupled write, i = 1 − f = .1 writes −.05 and gives .67. Coupling makes the old/candidate weights sum to one, limiting independent retention and writing decisions. This contrasts one constructed update; it does not settle which variant will train best. <a href="https://colah.github.io/posts/2015-08-Understanding-LSTMs/">Olah's variant discussion</a> connects the coupled rule to the basic cell diagram.</Prose>

<Prose>{"Orthogonal recurrent initialization can preserve norms for a linear transformation at initialization, but tanh derivatives and training updates still matter. The "}<a href={"/learn/path/full-curriculum/weight-initialization-xavier-kaiming-p?module=deep-learning-fundamentals"}>{"initialization lesson"}</a>{" explains the broader variance and singular-value picture."}</Prose>

<Prose>{"When setting a PyTorch LSTM forget bias, its two bias vectors add. Setting both forget slices to 1 creates effective bias 2. Our program sets the input-side slice to 1 and the recurrent-side slice to zero. The packed LSTM affine order is input, forget, candidate, output; GRU uses reset, update, candidate."}</Prose>

<Prose>{"Native recurrent-module dropout is applied between stacked layers, excluding the last layer. It is not an automatic recurrent-state dropout mechanism, and with one layer there is no intervening layer on which to apply it. A separate input/output mask or a specialized recurrent dropout method needs its own declared behavior. "}<code>{"eval()"}</code>{" changes training-dependent module behavior; "}<code>{"no_grad()"}</code>{" independently disables autograd recording."}</Prose>

<Prose>{"Peephole LSTMs let gates inspect cell state; projected LSTMs use a narrower hidden output than their cell width. These are concrete architectural choices, not synonyms for every LSTM. More specialized descendants appear later in the module."}</Prose>

<Prose>What if a gate needs to inspect a stored value hidden from the readout? A peephole adds a direct cell-to-gate connection.</Prose>
<LstmPeepholeFigure />
<Prose>This peephole-edge cutaway highlights the added cell connections. Every gate, including the output gate, still receives the ordinary current-input and previous-hidden affine terms from the earlier gate generator; those ordinary paths are omitted here. Previous c enters input and forget gates before writing; updated c enters the output gate after writing. Using the old cell everywhere would implement a different rule. <a href="https://jmlr.org/papers/volume3/gers02a/gers02a.pdf">Gers, Schraudolph and Schmidhuber</a> describe this architecture and its historical training method.</Prose>

<Prose>{"A peephole can let a gate react to a stored quantity even when the output gate has hidden it from h. For a constructed forget rule "}<InlineMath>{"f=\\sigma(c_{\\rm old})"}</InlineMath>{", cell values +2 and −2 produce factors about .881 and .119 despite an identical hidden output of zero. This is a direct cell-to-gate connection; the standard non-peephole equations above do not contain it. Changing that connection also changes the derivative paths."}</Prose>

<Prose>A peephole changes what gates can inspect. A projection addresses a different question: can a wide stored cell communicate through a narrower hidden vector?</Prose>
<LstmProjectionFigure />
<Prose>The 32 cell coordinates remain stored. Tanh and the output gate first expose 32 values, then an amber learned projection mixes them into 12 hidden coordinates. Those 12 enter the next gate generator and classifier. The drawing uses the same cell pitch, so the narrower communicated width is visible.</Prose>

<Prose>{"A projection instead controls the cost of communicating state. With cell width H=32 and projected hidden width P=12, the ordinary gated cell first produces a 32-vector, then a learned 12×32 matrix forms the hidden output used by the next step and readout. The cell still carries 32 values. For input width D=2 and the two-bias native convention, the single-layer recurrent parameter count is "}<InlineMath>{"4H(D+P+2)+PH=2,432"}</InlineMath>{", compared with 4,608 without projection; a ten-class head now adds 130 rather than 330. The 12-dimensional feedback is a bottleneck, so a smaller count does not imply equal accuracy. The linked native LSTM documentation gives the distinct hidden/cell shapes and projection parameter explicitly."}</Prose>

<Prose>{"Choose candidate architectures from the evidence and deployment constraints. Fixed-length ordered features can be a strong baseline; a causal recurrent state can serve streaming inputs; temporal convolutions provide local receptive fields; attention provides direct content-dependent access to other positions. No length threshold makes one architecture automatically correct. Measure quality, memory and latency under the actual input-availability contract."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: change the problem before checking the answer"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Advance the two-coordinate state"}</H3>

<Prose>{"Continue the two-coordinate RNN drawn at the start of section 2. Keep its matrices "}<InlineMath>{"W_x"}</InlineMath>{" and "}<InlineMath>{"W_h"}</InlineMath>{" and its bias (0.1, −0.1). Start from the state it produced, approximately (0.529896, −0.019997), and feed a second input (−0.5, 0.3). Calculate the new preactivation and state. Which single entry of "}<InlineMath>{"W_h"}</InlineMath>{" would you set to zero so that the old second coordinate no longer reaches the new first coordinate, and what would the new first coordinate become?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Work row by row: each row of "}<InlineMath>{"W_x"}</InlineMath>{" and "}<InlineMath>{"W_h"}</InlineMath>{" produces one new coordinate. Add the bias, then apply tanh to each coordinate separately."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{""}<InlineMath>{"W_xx=(-0.52,\\ 0.08)"}</InlineMath>{" and "}<InlineMath>{"W_hh\\approx(0.315938,\\ -0.168967)"}</InlineMath>{". Adding the bias gives the preactivation ≈ (−0.104062, −0.188967), so the new state is ≈ (−0.103688, −0.186750). The first row of "}<InlineMath>{"W_h"}</InlineMath>{" is (0.6, 0.1); its second entry, 0.1, carries the old second coordinate into the new first coordinate. Setting it to zero removes 0.1 × (−0.019997), so the first preactivation becomes ≈ −0.102062 and the new first coordinate ≈ −0.101710. The second coordinate stays the same because it uses the second row."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A gate that reads the cell"}</H3>

<Prose>{"A peephole LSTM coordinate computes its forget factor from the old cell: "}<InlineMath>{"f=\\sigma(0.5+1.5c_{\\text{old}})"}</InlineMath>{". Its other gates are "}<InlineMath>{"i=0.25"}</InlineMath>{", "}<InlineMath>{"g=0.4"}</InlineMath>{" and "}<InlineMath>{"o=0.5"}</InlineMath>{". For "}<InlineMath>{"c_{\\text{old}}=-0.6"}</InlineMath>{", calculate f, the kept term, the written term, the new cell and the hidden output. Repeat for "}<InlineMath>{"c_{\\text{old}}=+0.6"}</InlineMath>{". Why does the sign of the old cell change how much of it is kept?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Find f first, because it now depends on the stored value. Then keep the signs of the kept and written terms separate before adding them."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"For −0.6: f = σ(−0.4) ≈ 0.401312, kept ≈ −0.240787, written 0.25 × 0.4 = 0.1, new cell ≈ −0.140787 and h = 0.5 tanh(c) ≈ −0.069932. For +0.6: f = σ(1.4) ≈ 0.802184, kept ≈ 0.481310, new cell ≈ 0.581310 and h ≈ 0.261809. The peephole makes retention depend on the stored value itself: with this rule a positive cell is kept about twice as strongly as a negative one of the same size, and the positive write then adds to it rather than partly cancelling it."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A zero state that still remembers"}</H3>

<Prose>{"A GRU coordinate has old state −0.3 and update gate "}<InlineMath>{"z=0.4"}</InlineMath>{". With reset "}<InlineMath>{"r=1"}</InlineMath>{" its candidate is 0.6; with the reset gate closed, "}<InlineMath>{"r=0"}</InlineMath>{", the candidate keeps only its input-side term and becomes 0.2. Calculate the new state in both cases. When the result is zero, has the old state been removed? For "}<InlineMath>{"r=0"}</InlineMath>{", which z gives new state 0.1?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Compute the kept term "}<InlineMath>{"z\\,h_{\\text{old}}"}</InlineMath>{" first. The reset gate changes only the candidate, not that kept branch."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The kept term is 0.4 × (−0.3) = −0.12 in both cases. With r = 1 the new state is −0.12 + 0.6 × 0.6 = 0.24. With r = 0 it is −0.12 + 0.6 × 0.2 = 0. That zero is a kept −0.12 cancelling a written +0.12; the old state still contributes, and any other candidate would expose it. For r = 0, "}<InlineMath>{"z(-0.3)+(1-z)(0.2)=0.2-0.5z=0.1"}</InlineMath>{" gives z = 0.2."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A forget factor that changes"}</H3>

<Prose>{"A direct cell path uses f = 0.995 for its first 20 steps and a constant factor "}<InlineMath>{"f_2"}</InlineMath>{" for the next 30, with no writes. What "}<InlineMath>{"f_2"}</InlineMath>{" keeps 65% of the starting value after all 50 steps? Give the sigmoid preactivation that produces "}<InlineMath>{"f_2"}</InlineMath>{" in isolation, and explain why setting that bias does not guarantee 65% total gradient retention in a trained LSTM."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"The phases multiply: "}<InlineMath>{"0.995^{20}f_2^{30}=0.65"}</InlineMath>{". Then distinguish the controlled fixed-factor experiment from input-dependent gates and the full "}<InlineMath>{"(h,c)"}</InlineMath>{" state."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{""}<InlineMath>{"0.995^{20}\\approx0.904610"}</InlineMath>{", so "}<InlineMath>{"f_2^{30}\\approx0.718541"}</InlineMath>{" and "}<InlineMath>{"f_2\\approx0.989043"}</InlineMath>{". The preactivation "}<InlineMath>{"\\log(f_2/(1-f_2))\\approx4.5027"}</InlineMath>{" produces that factor on its own. Real preactivations also contain input and hidden-state terms, and full gradients include other paths, so the calculation describes only this specified direct-path experiment."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A session ends and its row is reused"}</H3>

<Prose>{"Sessions P, Q and R occupy batch rows 0, 1 and 2, each with a saved state. Session Q ends. A new session S starts, and the scheduler next returns rows in the order R, S, P. Which saved state, or which initial state, belongs in each row? What does each session receive if the code passes the old state tensor as it is?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Key every state by its session, not by its row. A session with no observations yet has no history to carry."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Row 0 (R) needs R's state from old row 2; row 1 (S) needs a fresh initial state, usually zeros; row 2 (P) needs P's state from old row 0. Passing the old tensor as it is gives R the history of P, gives the new session S the finished history of Q, and gives P the history of R. Retire Q's state when Q ends so that it cannot reach whichever session takes its row, and gather states by session identity whenever rows are reordered."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Padding at the front"}</H3>

<Prose>{"Some pipelines pad on the left: padding first, then the valid observations, so every sequence ends at the last storage position. You batch sequences of lengths 4 and 2 this way, run a bidirectional layer and do not pack. For the length-2 sequence, which direction's valid outputs can the padding values change? Which backward state is a clean summary of the two valid observations?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Number the storage positions 1–4 and list what each direction visits before it reaches the first valid position."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The valid observations sit at positions 3 and 4. The forward recurrence visits padded positions 1 and 2 first, so its valid outputs at 3 and 4, including its final state, can change with the padding values. The backward recurrence starts at position 4, which is valid, and reaches padding only after both valid observations, so its valid outputs at 4 and 3 are unaffected. Its final state, however, is read after it has also passed positions 2 and 1, so it includes padded updates; the backward output at position 3 is the clean backward summary. Packing this layout as it stands does not help: pack_padded_sequence keeps the first positions of each row, so for length 2 it would keep the padding at 1 and 2 and drop the observations at 3 and 4. Move each row's valid observations to the front, then pack with the true lengths; both directions then read only valid observations."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Credit across two chunk boundaries"}</H3>

<Prose>{"You train on a long stream in chunks of 4 positions (1–4, 5–8, 9–12, …), carrying the hidden state and detaching it at every boundary. A loss at position 11 depends on the input at position 2. Does the forward value at position 11 depend on that input? Does this loss's gradient reach the input, or the weights' use, at position 2? With chunks still starting at position 1, what is the smallest chunk length that lets this loss's gradient reach position 2?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Detaching keeps values and cuts derivative paths. Find the chunk that contains each of the two positions."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Yes: the state carried out of position 8 depends on position 2, so the forward value at 11 does too. No: position 11 lies in chunk 9–12, and the detach between positions 8 and 9 stops its credit, so no gradient from this loss reaches position 2 or the weight uses there. Positions 2 and 11 share a chunk only when the first chunk, 1 to L, reaches 11, so the smallest length is 11. Shorter chunks can still learn this dependence only indirectly through carried states and shared weights, not through this loss's direct gradient."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A claim about another population"}</H3>

<Prose>{"A colleague reads our seed-1 GRU result, 279 of 300 development specimens correct, and claims about 93% accuracy for digits written by children on a different tablet. Give an approximate 95% interval for the development accuracy itself. Then say what that interval does not cover, and design the evaluation the claim needs."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"A binomial standard error describes drawing more specimens like these. It says nothing about a change of writers, device, preprocessing or selection."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The accuracy is 279/300 = 0.93 with standard error "}<InlineMath>{"\\sqrt{0.93\\times0.07/300}\\approx0.0147"}</InlineMath>{", so roughly 0.93 ± 0.029, about 90.1% to 95.9%. That interval treats our 300 specimens as a random sample from one fixed source. It ignores that we inspected this development set for several choices, that our extract takes the first specimens per class rather than a random sample, and that children and another tablet change the writers, the sampling and possibly the coordinate preprocessing. Collect specimens from the new population on its own device, apply the same declared preprocessing, keep writers separate between training and evaluation, fix every model choice before scoring, and report accuracy on an untouched test set from that population, with its uncertainty and a baseline such as the ordered-coordinate logistic regression."}</Prose>

</details>

</div>
<Prose>{"You are ready for the next topic when you can distinguish weights from state, execute a gated update, explain a shared-weight gradient, and keep state ownership, sequence lengths and available inputs consistent with the task. The optional full-Jacobian analysis can be revisited as you study more specialized recurrent models."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. Continue and learn another way"}</H2>

<Prose>{"The next "}<a href={"/learn/path/full-curriculum/sequence-to-sequence-encoder-decoder?module=deep-learning-fundamentals"}>{"Sequence-to-Sequence Encoder–Decoder lesson"}</a>{" changes the output from one digit into a sequence. It introduces decoder inputs, teacher forcing, stopping and generated-prefix evaluation. The following "}<a href={"/learn/path/full-curriculum/attention-mechanism-bahdanau-luong?module=deep-learning-fundamentals"}>{"Bahdanau & Luong Attention lesson"}</a>{" lets a decoder consult source positions instead of relying only on one final summary."}</Prose>

<Prose>{"For a different explanation or a deeper reference:"}</Prose>

<ul><li>{""}<a href={"https://colah.github.io/posts/2015-08-Understanding-LSTMs/"}>{"Christopher Olah: Understanding LSTM Networks"}</a>{" is an approachable diagram-led walkthrough of cell, gate and output paths. Use it after section 3; read its strong long-memory intuition together with our fixed-gate and full-derivative qualifications."}</li><li>{""}<a href={"https://www.youtube.com/watch?v=6niqTuYFZLQ"}>{"Stanford CS231n Lecture 10: Recurrent Neural Networks"}</a>{", with "}<a href={"https://cs231n.stanford.edu/slides/2017/cs231n_2017_lecture10.pdf"}>{"official slides"}</a>{", offers a spoken route through recurrence, language modeling, image captioning and gated models. It is a 2017 conceptual lecture, not a current framework installation guide; its captioning/attention branches lead beyond this page."}</li><li>{""}<a href={"https://d2l.ai/chapter_recurrent-neural-networks/bptt.html"}>{"D2L: Backpropagation Through Time"}</a>{" develops the gradient chain and truncation more formally. Its surrounding chapters also provide text-model implementations; our real pen example offers a different applied route."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.GRU.html"}>{"PyTorch GRU"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html"}>{"LSTM"}</a>{" document the exact native gate conventions and tensor shapes used here. Check them when transferring weights or changing directions, layers or projections."}</li><li>{""}<a href={"https://proceedings.mlr.press/v28/pascanu13.pdf"}>{"Pascanu et al., On the Difficulty of Training Recurrent Neural Networks"}</a>{" is the mathematical route to temporal gradient products and clipping. "}<a href={"https://www.bioinf.jku.at/publications/older/2604.pdf"}>{"Hochreiter & Schmidhuber's LSTM paper"}</a>{" and "}<a href={"https://arxiv.org/abs/1406.1078"}>{"Cho et al.'s encoder–decoder paper"}</a>{" provide historical mechanisms; their algorithms and experimental claims should be read in their own settings."}</li></ul>

<Prose>{"The "}<a href={"/learn-assets/rnns-lstms-grus/calculated-inputs.json"}>{"saved numerical results"}</a>{" and "}<a href={"/learn-assets/rnns-lstms-grus/mechanics-results.json"}>{"mechanics calculations"}</a>{" separate fitted-model evidence from exact constructed examples. They let you inspect the numbers behind the lesson rather than treating an attractive plot as evidence by itself."}</Prose></section>
  </div></RecurrentFlowProvider>,
};
