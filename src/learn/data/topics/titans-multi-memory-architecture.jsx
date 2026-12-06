// Titans lesson: three memories, a learned write rule, and their training, data and cost questions.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import { PlacesDrawing, WriteDirectionDrawing, ZeroKeyDrawing, SensitivityDrawing, UpdateLedger, ResetDrawing, FixedFactorsDrawing, XorDrawing, NonlinearForwardDrawing, MacDrawing, MagDrawing, MalDrawing, CausalDrawing, InnerOuterTimeDrawing, ScanDrawing, BudgetDrawing, WindowObjectiveDrawing, FrequencyDrawing, DistillationDrawing, VisionDrawing } from '../../components/lesson-labs/TitansDrawings.jsx';
import { TitansFlowProvider, Table, FirstWriteLab, InterferenceLab, UpdateHistoryLab, StabilityLab, NonlinearLab, ProjectionLab, GatedPositionLab, ContinuationLab, OuterScalarLab, NonlinearOuterLab, ChunkLab, ObjectiveLab } from '../../components/lesson-labs/TitansFlowLabs.jsx';
import { RentalKeyDrawing, RentalNetworkLab, RentalEditLab, RentalInspectLab, RentalTimelineDrawing, RentalMetricsDrawing, ScoreTimingDrawing, TitansFlowProgram, TitansFlowDownloads } from '../../components/lesson-labs/TitansFlowStudy.jsx';
import '../../components/lesson-labs/neural-lesson-neutral.css';
import '../../components/lesson-labs/lesson-flow.css';
export default {
  title: 'Titans: a memory that learns while a sequence arrives',
  readTime: '~90 min read + investigations and practice', hasIntegratedGuide: true,
  content: () => <TitansFlowProvider><div className="neural-lesson neural-lesson-neutral">
<Prose opening="exploration">{"Write a new association and watch how it changes a later query. Then follow the same tokens through attention and neural memory, compare two update schedules, and inspect when real rental observations become available for adaptation."}</Prose>

<Prose>{"Imagine reading a long maintenance log. You need the last few entries to understand what is happening now, an impression of older recurring faults, and general knowledge about how maintenance reports are written. Keeping every entry immediately accessible costs space. Compressing everything into one small summary risks losing a detail you will need later."}</Prose>

<Prose>{"Titans explores a combination: attention over recent context, a small neural network whose weights change as it processes the sequence, and learned vectors that carry information shared across sequences. The unusual part is the second one. Reading this memory means running a neural network. Writing to it means taking a gradient step on that network."}</Prose>

<Prose opening="summary">{"Follow one arrival through the recent rows, an addressed neural read and a parameter write. Then trace the same state through attention, an outer derivative, a real forecast and a chunk boundary. The first four sections build the mechanism; the later sections explain its training, resource costs and research alternatives."}</Prose>

<Prose opening="prerequisites">{"Know how a weighted sum, a gradient and attention’s query/key/value roles work. The worked arrays below make their shapes explicit. For a refresher, revisit "}<a href={"/learn/path/full-curriculum/backpropagation?module=deep-learning-fundamentals"}>{"Backpropagation"}</a>{" and "}<a href={"/learn/path/full-curriculum/attention-mechanisms?module=deep-learning-fundamentals"}>{"Attention"}</a>{"; the preceding Jamba lesson provides the shared-state versus addressable-row comparison."}</Prose>

<Prose>{"This is an architecture lesson, so a little neural-network background helps. A "}<strong>{"weight"}</strong>{" is a number used by a model; a "}<strong>{"loss"}</strong>{" measures an error; a "}<strong>{"gradient"}</strong>{" tells us how changing the weights changes that loss. A "}<strong>{"query"}</strong>{" asks for a representation, a "}<strong>{"key"}</strong>{" identifies an association, and a "}<strong>{"value"}</strong>{" is the representation associated with that key. We will make those roles concrete before using large tensors. The previous "}<a href={"/learn/path/full-curriculum/hybrid-ssm-transformer-architectures-jamba?module=deep-learning-fundamentals"}>{"Jamba lesson"}</a>{" combines attention and recurrence. Here, the recurrent state becomes the parameters of a learner."}</Prose>

<H2>{"1. Three places information can live"}</H2>

<Prose>{"Where is an earlier observation available when a new one arrives? The drawing shows the same sequence twice, at position 7 and at position 8. Cyan cells are sequence entries; amber marks parameters, here the fast weights φ and the prefix P; violet marks computed state such as the momentum S, and computations throughout this lesson."}</Prose>

<PlacesDrawing />

<Prose>{"Read the first panel from left to right. The strip x₁ … x₇ is the sequence so far, with the newest entry x₇ outlined. The cyan bracket under x₅ and x₆ is the recent window: those two rows stay individually addressable and feed attention. Grey arrows lead from the older entries x₁ … x₄ into the fast weights φ, which compress earlier associations into shared numbers; their matching update state is S. The prefix P enters attention from above with no incoming arrow from this request."}</Prose>

<Prose>{"Think of a workbench, an adjustable prediction rule, and a shared instruction card. The workbench keeps recent items available; the rule changes with experience; the instruction card begins the same for each new job. The analogy describes roles. It does not establish that these components implement human memory or keep reliable copies of arbitrary facts."}</Prose>

<Table caption={"1. Three places information can live"} headings={["Component","What is stored?","What changes during one sequence?","How is it used?"]} rows={[[<>{"Recent attention context"}</>,<>{"Representations of recent positions, often cached as projected keys and values"}</>,<>{"Positions enter and leave the permitted window"}</>,<>{"A query forms a weighted combination of accessible values"}</>],[<>{"Contextual neural memory"}</>,<>{"Fast weights and their update state"}</>,<>{"Gradient-based writes change the weights and momentum"}</>,<>{"A query passes through the current memory network"}</>],[<>{"Persistent memory"}</>,<>{"Learned input-independent vectors"}</>,<>{"Their shared parameter values stay fixed at inference"}</>,<>{"The core can attend to these prefix representations"}</>]]} />

<Prose>{"In the second panel x₈ has arrived. The bracket has moved to x₆ and x₇, x₅ has joined the entries written into φ, so the grid has changed, and the prefix is the same as before. These are three storage objects with different lifetimes, rather than three names for the same cache."}</Prose>

<Prose>{"An attention cache also stores transformed representations, not a literal database of original text. Its advantage is that separate positions remain addressable inside its permitted context. Neural memory compresses associations into shared parameters: a later write can alter more than one earlier answer. Its storage can stay bounded while sequence length grows; its information capacity remains finite."}</Prose>

<Prose>{"Persistent vectors are not the same as the initial fast weights. A memory can start from nonzero, learned or otherwise specified initial weights even when no persistent prefix is present. Removing the prefix therefore does not logically imply that the model starts with no useful prior. What a trained prefix learns must be assessed through the task, not inferred from its name."}</Prose>

<H2>{"2. Write a rule instead of appending a record"}</H2>

<Prose>{"How can two weights remember an association? The drawing below is the whole read and write for key (1, 0), read from top to bottom: each key coordinate multiplies its weight, the products add to the read M(k), the target v is subtracted to give the residual r, and r flows back (orange, dashed) through each key coordinate into a gradient and a new weight. Change the target and the write rate under it."}</Prose>

<FirstWriteLab />

<Prose>{"With key (1, 0), only the first weight receives a nonzero gradient. The rate .5 moves its output halfway toward target 2. A read evaluates the current rule; a write changes that rule. The equations below name the operations already drawn."}</Prose>

<Prose>{"Start with a memory that accepts a two-number key and returns one number:"}</Prose>

<div className="neural-equation"><MathBlock>{"M_w(k)=w_1 k_1+w_2 k_2."}</MathBlock></div>

<Prose>{"The key might represent two features of an event. For the arithmetic example, the numbers are deliberately constructed. Our first desired association is key "}<InlineMath>{"(1,0)"}</InlineMath>{" → value 2. Starting from "}<InlineMath>{"w=(0,0)"}</InlineMath>{", the memory answers 0. Define the residual as prediction minus desired value, so it is −2."}</Prose>

<Prose>{"We use "}<strong>{"half-squared error"}</strong>{" throughout the calculations:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\ell(w;k,v)=\\tfrac12(M_w(k)-v)^2,\\\\ g=\\nabla_w\\ell=(M_w(k)-v)k.\\end{gathered}"}</MathBlock></div>

<Prose>{"The one-half cancels the factor 2 when differentiating a square. The main Titans objective writes squared error without the half; its appendix uses the half convention. To obtain the same step when switching to the unhalved loss, halve the learning rate. Loss reduction and learning rate belong together."}</Prose>

<Prose>{"Here "}<InlineMath>{"g=(-2,0)"}</InlineMath>{". A gradient step with rate "}<InlineMath>{"\\theta=0.5"}</InlineMath>{" gives"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}w_{\\mathrm{new}}&=w-\\theta g\\\\&=(0,0)-0.5(-2,0)\\\\&=(1,0).\\end{aligned}"}</MathBlock></div>

<Prose>{"Querying "}<InlineMath>{"(1,0)"}</InlineMath>{" again now returns 1. One update moved the answer toward 2. It did not create a perfect database entry."}</Prose>

<WriteDirectionDrawing />

<Prose>{"The same write seen as geometry. The key arrow points along the first coordinate axis. Each key coordinate connects to the weight it changes: k₁ = 1 sends the step into w₁, which goes from 0 to 1, while k₂ = 0 sends nothing to w₂. On the ruler below, the answer to the query (1, 0) moves from 0 to 1, halfway to the target 2."}</Prose>

<H3>{"The second write reveals interference"}</H3>

<Prose>{"Will a second association alter an old answer? Start from the weights (1, 0) left by the first write and write a second association with rate 0.5. The upper part of the drawing places the second key k and a separate query q on fixed axes from −2 to 2; the lower part shows the weights before and after the write and the read at q. Change the key, the target and the query under the drawing."}</Prose>


<InterferenceLab />

<Prose>{"With the default key (0, 1) the old read at q = (1, 0) stays 1. Set the second key to (1, 1) to compare a shared direction with the perpendicular one. Query edits never write to the memory."}</Prose>


<Prose>{"Keep the same weights "}<InlineMath>{"(1,0)"}</InlineMath>{", rate 0.5 and a new target 4. First use the key "}<InlineMath>{"(0,1)"}</InlineMath>{". The prediction is 0, residual −4, gradient "}<InlineMath>{"(0,-4)"}</InlineMath>{", and new weights "}<InlineMath>{"(1,2)"}</InlineMath>{". The first query "}<InlineMath>{"(1,0)"}</InlineMath>{" still returns 1."}</Prose>

<Prose>{"Now restart from "}<InlineMath>{"(1,0)"}</InlineMath>{" and use "}<InlineMath>{"(1,1)"}</InlineMath>{" as the second key. The prediction is 1, residual −3, gradient "}<InlineMath>{"(-3,-3)"}</InlineMath>{", and new weights "}<InlineMath>{"(2.5,1.5)"}</InlineMath>{". The first query now returns 2.5. The new association changed an old answer because the keys share a direction in parameter space."}</Prose>

<Table caption={"The second write reveals interference"} headings={["Second key","New weights","Answer to first key","Interpretation"]} rows={[[<>{""}<InlineMath>{"(0,1)"}</InlineMath>{""}</>,<>{""}<InlineMath>{"(1,2)"}</InlineMath>{""}</>,<>{"1"}</>,<>{"Orthogonal direction leaves this old read unchanged"}</>],[<>{""}<InlineMath>{"(1,1)"}</InlineMath>{""}</>,<>{""}<InlineMath>{"(2.5,1.5)"}</InlineMath>{""}</>,<>{"2.5"}</>,<>{"Correlated direction changes the old read"}</>]]} />

<Prose>{"You can predict this without recalculating every weight. Let "}<InlineMath>{"q"}</InlineMath>{" be the old query and "}<InlineMath>{"r=M_w(k)-v"}</InlineMath>{" the new residual. For one linear update without decay or momentum,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\Delta M(q)=-\\theta r\\,k^\\top q."}</MathBlock></div>

<Prose>{"The change is governed by the overlap "}<InlineMath>{"k^\\top q"}</InlineMath>{". This is the same old-read difference seen in the table, reached by an algebraic route. Orthogonal keys give zero overlap; other keys may reinforce or disrupt an old answer. In a nonlinear memory, local parameter sensitivities replace this simple key-overlap calculation."}</Prose>

<Prose>{""}<strong>{"Investigation — which answer does the write disturb?"}</strong>{" In the lab above, change the second key’s coordinates and target and watch the old query’s answer and its signed change. Try a key perpendicular to your chosen query as a control case. Explain the sign using the residual and the dot product, then choose a different query that gives the opposite direction of change."}</Prose>





<Prose>{"The next question is whether a large error necessarily makes a large parameter change."}</Prose>

<H2>{"3. Error, gradient, momentum and forgetting are different quantities"}</H2>

<Prose>{"Which wires carry an error into a parameter? A zero key blocks both backward products, even with a residual of −10. A Jacobian records the corresponding output-to-parameter sensitivities in a more general memory."}</Prose>

<ZeroKeyDrawing />

<SensitivityDrawing />

<Prose>{"In the second drawing, Jᵀ multiplies the residual column. The first output depends on a parameter and the second does not. Residual (1, 0) produces gradient (1, 0). Residual (0, 2) has four times the half-loss yet produces zero gradient. The matrix cells determine where the residual can travel; its magnitude alone does not."}</Prose>

<Prose>{"With many output coordinates, write "}<InlineMath>{"M_\\phi(k)\\in\\mathbb R^{d_v}"}</InlineMath>{", where "}<InlineMath>{"\\phi"}</InlineMath>{" contains all memory weights. The residual is "}<InlineMath>{"r=M_\\phi(k)-v"}</InlineMath>{". If "}<InlineMath>{"J"}</InlineMath>{" is the matrix of derivatives of the memory output with respect to its parameters, the half-squared-loss gradient is"}</Prose>

<div className="neural-equation"><MathBlock>{"g=J^\\top r."}</MathBlock></div>

<Prose>{"A large residual can produce a large gradient, but the parameter sensitivity matters. In our bias-free linear memory, the key "}<InlineMath>{"(0,0)"}</InlineMath>{" gives zero gradient even if the target is 10 and the loss is 50: multiplying any weights by that key still gives 0. Changing those weights cannot fix this example. A bias or different key representation changes the situation."}</Prose>

<Prose>{"The Titans paper motivates writes through “surprise.” For implementation, keep the following measurements separate: loss, parameter-gradient norm, momentum, actual parameter change and later task performance. None is a direct measurement of a fact's semantic importance. In particular, a factor 4 difference in squared loss implies a factor 2 difference in residual norm; it does not generally imply a factor 2 gradient norm, even for a fixed Jacobian, because residual directions can differ."}</Prose>

<H3>{"Add a memory of recent updates"}</H3>

<Prose>{"What should survive from the previous write? Keep old weight 1, old momentum .2 and today’s gradient −2 separate. Each row of the drawing is one signed contribution on a common axis with zero at the vertical line: retaining half the momentum contributes +.1, today’s rate .1 contributes +.2, and shrinking the old weight by .1 contributes −.1."}</Prose>

<UpdateLedger weight={[1]} momentum={[.2]} gradient={[-2]} rate={.1} retention={.5} decay={.1} title="One weight: ηS = 0.1, −θg = 0.2 and −αw = −0.1 add to Δw = 0.2" />

<Prose>{"The carried and fresh increments give S′ = .3; shrinkage plus S′ gives Δw = .2 and w′ = 1.2. The arrows share a zero and a unit scale, so adding their signed lengths agrees with adding their numbers."}</Prose>

<Prose>{"Let "}<InlineMath>{"S"}</InlineMath>{" have the same shapes as the memory weights. One update is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}g_t=\\nabla_{\\phi}\\ell(\\phi_{t-1};k_t,v_t),\\\\ S_t=\\eta_t S_{t-1}-\\theta_t g_t,\\end{gathered}"}</MathBlock></div>

<div className="neural-equation"><MathBlock>{"\\phi_t=(1-\\alpha_t)\\phi_{t-1}+S_t."}</MathBlock></div>

<Prose>{"Read the equations in this order: compute today's gradient at the old weights; retain a fraction of the previous update; add today's gradient step; shrink the old weights; add the resulting update. "}<InlineMath>{"\\theta_t"}</InlineMath>{" controls the new gradient, "}<InlineMath>{"\\eta_t"}</InlineMath>{" retains momentum, and "}<InlineMath>{"\\alpha_t"}</InlineMath>{" controls direct shrinkage. Titans makes these quantities data-dependent through learned mappings. Fixed values in our calculations let us isolate the mechanism."}</Prose>

<Prose>{"For one weight, take "}<InlineMath>{"w=1"}</InlineMath>{", old "}<InlineMath>{"S=0.2"}</InlineMath>{", "}<InlineMath>{"g=-2"}</InlineMath>{", rate 0.1, momentum retention 0.5 and decay 0.1. Then "}<InlineMath>{"S'=0.5(0.2)-0.1(-2)=0.3"}</InlineMath>{", and "}<InlineMath>{"w'=0.9(1)+0.3=1.2"}</InlineMath>{". The weight changed by 0.2, while the momentum is 0.3. Decay accounts for the difference."}</Prose>

<Prose>{""}<strong>{"Add the actual vectors."}</strong>{" In the lab below, each weight coordinate gets its own group of arrows: retained momentum, the new gradient step and weight shrinkage. Their signed sum is the change in that weight. Inspect the components separately before interpreting the combined change."}</Prose>

<Prose>{"If the new gradient is zero, existing momentum can still move the weights. If "}<InlineMath>{"\\alpha=1"}</InlineMath>{", the retained old-weight term vanishes, but "}<InlineMath>{"S_t"}</InlineMath>{" can remain nonzero. A full sequence reset therefore restores the specified initial weights and clears momentum, recent context, convolution history and position/chunk state. Setting one forget gate to 1 is not a complete reset."}</Prose>

<Prose>{"With no writes and no momentum, repeated constant decay gives "}<InlineMath>{"\\phi_t=(1-\\alpha)^t\\phi_0"}</InlineMath>{". For "}<InlineMath>{"\\alpha=0.01"}</InlineMath>{", half the initial amplitude remains after about 68.97 steps. This is a decay calculation, not a measured lifetime for stored facts: continued writes and nonlinear readouts change actual recall."}</Prose>

<Prose>{"Apply those operations to the two associations from §2: association 1 writes key (1, 0) → 2 and association 2 writes key (0, 1) → a target you choose, both at rate 0.5 from zero weights. The drawing shows the next write; its new gradient comes from that association and the current weights. Change the retention η and the decay α, choose which association comes next, and make or undo writes."}</Prose>


<UpdateHistoryLab />

<Prose>{"Try association 2 with target 0 after the default association 1 write: with retention .5 the new gradient is zero, but S′ = (.5, 0) and w′ = (1.5, 0). Setting decay 1 leaves w′ = (.5, 0), because carried momentum still enters."}</Prose>


<Prose>{"η and α apply to the whole history: changing them replays every write from zero with the new values. They do not preserve past states produced under different settings."}</Prose>

<Prose>{"A gate is one number acting on the weights. A new request touches every part of the state. The drawing compares the two after a gate set to α = 1 and after a full reset."}</Prose>

<ResetDrawing />
<Prose>{"A full new request restores its configured initial parameters and clears the matching velocity, recent rows, convolution history, position and chunk anchor. This is a different operation from one shrinkage gate."}</Prose>

<H3>{"When can a simple write diverge?"}</H3>

<Prose>{"What happens when we repeatedly fit one fixed association? Start with residual 1. The four panels isolate a shrinking residual, alternating shrinkage, the exact alternating boundary and growth; the growth panel uses a vertical extent of ±12 instead of ±1."}</Prose>

<FixedFactorsDrawing />

<Prose>{"Use the rate in the next lab to reach the unchanged, exact-fit, boundary and growing cases. The vertical axis resizes to the largest residual shown, and its extent is printed under the drawing. The live sentence lists the signed residuals."}</Prose>

<StabilityLab />

<Prose>{""}<strong>{"Deeper branch."}</strong>{" For one fixed key in linear memory, with no momentum or decay, the residual after a step is"}</Prose>

<div className="neural-equation"><MathBlock>{"r'=r(1-\\theta\\|k\\|^2)."}</MathBlock></div>

<Prose>{"Thus repeated updates reduce the residual magnitude when "}<InlineMath>{"0<\\theta\\|k\\|^2<2"}</InlineMath>{". At 1, this particular association is fitted in one step. At 2, the residual alternates sign without shrinking. Above 2, its magnitude grows. This explains why key scale and learning rate must be considered together. It also explains why the zero-key example cannot improve."}</Prose>

<Prose>{"A nonlinear network, changing keys and momentum add further dependencies. Decay is neither necessary for every stable sequence nor sufficient to rescue every unstable one. Monitor finite values, gradients and updates; inspect their cause before changing a rate. Clipping is an explicit modification to the update rule, with a specified norm and threshold, rather than a universal default implied by the architecture's name."}</Prose>

<H2>{"4. Make the memory nonlinear"}</H2>

<Prose>{"What if the desired key/value relationship cannot be represented by one weighted sum? The next memory contains every weight and bias of a two-input, three-hidden-unit, one-output network. Zero-weight connections are still part of its topology. Read its forward pass at key (1, 1) as one matrix equation, then the activation, then the output row."}</Prose>

<NonlinearForwardDrawing />

<Prose>{"At key (1, 1), the first preactivation is 1 − 1 = 0. SiLU(0) = 0 and its derivative is .5, so every hidden activation is 0 and the read is 0. Now the write. The next drawing runs the backward pass from top to bottom: the residual, the output-layer gradients, the credit reaching each hidden unit and the first-layer gradients, then every array after the write. Change the target and rate under it."}</Prose>

<NonlinearLab />

<Prose>{"With target 1, the residual −1 gives output-bias gradient −1. The first hidden unit receives credit 2 × (−1), then the SiLU derivative produces −1. Multiplying by each input gives the first W₁ row gradient (−1, −1); its bias gradient is −1. The other units receive zero credit and W₂’s gradients are zero because the hidden activations were zero."}</Prose>
<Prose>{"Rate .1 gives first W₁ row (1.1, −.9), first bias .1 and output bias .1. The new preactivation is .3, hidden activation .3 sigmoid(.3), and read .1 + .6 sigmoid(.3) ≈ .44466551. The separate query (1, −1) reads 3.523188 before and 3.841793 after the same write. Target 0 or rate 0 gives no change here; a zero key alone would not necessarily block bias updates."}</Prose>

<Prose>{"A two-layer memory can map a key through hidden features:"}</Prose>

<div className="neural-equation"><MathBlock>{"M_\\phi(k)=W_2\\,\\operatorname{SiLU}(W_1k+b_1)+b_2."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"W_1"}</InlineMath>{" has shape "}<InlineMath>{"H\\times d_k"}</InlineMath>{", "}<InlineMath>{"b_1"}</InlineMath>{" has "}<InlineMath>{"H"}</InlineMath>{" entries, "}<InlineMath>{"W_2"}</InlineMath>{" has shape "}<InlineMath>{"d_v\\times H"}</InlineMath>{", and "}<InlineMath>{"b_2"}</InlineMath>{" has "}<InlineMath>{"d_v"}</InlineMath>{" entries. SiLU maps a scalar "}<InlineMath>{"a"}</InlineMath>{" to "}<InlineMath>{"a\\sigma(a)"}</InlineMath>{", where "}<InlineMath>{"\\sigma"}</InlineMath>{" is the logistic sigmoid. The intermediate "}<InlineMath>{"H"}</InlineMath>{"-vector contains nonlinear combinations of the key coordinates. We can still compute a residual, backpropagate it and update every parameter."}</Prose>

<Prose>{"One straight affine rule faces a concrete contradiction at four corners."}</Prose>

<XorDrawing />

<Prose>{"Equal-sign corners require a positive bias and different-sign corners a negative one, because each pair’s sum cancels the weighted key term."}</Prose>

<Prose>{"The diagram shows desired signs, not a fitted decision boundary. A nonlinear hidden map can bend the boundary; one write has not trained a full XOR solver."}</Prose>

<Prose>{"Why add depth? A linear rule cannot express every relationship between keys and values. For example, a single affine function cannot map both "}<InlineMath>{"(1,1)"}</InlineMath>{" and "}<InlineMath>{"(-1,-1)"}</InlineMath>{" to 1 while mapping "}<InlineMath>{"(1,-1)"}</InlineMath>{" and "}<InlineMath>{"(-1,1)"}</InlineMath>{" to −1. Adding the two positive-case equations fixes twice the bias at 2; adding the negative-case equations fixes it at −2, a contradiction. Nonlinear hidden features can distinguish these patterns."}</Prose>

<Prose>{"More expressive functions are useful, but there is no general law saying “H hidden units store H independent facts.” Capacity also depends on precision, key geometry, objectives, training and the tolerated retrieval error. Repeatedly rehearsing the same examples and processing each example once are different experiments."}</Prose>

<H3>{"From the circuit to manual gradients"}</H3>

<Prose>{"The scratch route keeps parameters ordered as (W₁, b₁, W₂, b₂). Its forward pass forms z, uses a stable sigmoid to form SiLU, and forms the output weighted sum. Its reverse pass multiplies the residual by W₂, then the SiLU derivative, and uses an outer product for W₁. Bias gradients sum over their contributing examples. For multiple output elements, the half-mean loss divides the residual by the output count; the scalar examples need no extra division."}</Prose>

<Prose>{"The write computes matching S arrays and new parameters out of place, so another request’s arrays cannot be changed by an in-place write. The program below is the hand calculation above, including the separate query (1, −1)."}</Prose>

<H3>{"Read and run memory_"}<wbr />{"write_"}<wbr />{"walkthrough.py"}</H3>

<Prose>{"The following is the complete downloadable program. Run it beside its named imports; its displayed file and download contain the same source."}</Prose>

<TitansFlowProgram file="memory_write_walkthrough.py" />

<H3>{"The same write with ordinary modules"}</H3>

<Prose>{"The library route uses ordinary nn.Linear and nn.SiLU modules, then passes fast parameter dictionaries through torch.func.functional_call. The module parameters "}<code>{"0.weight"}</code>{", "}<code>{"0.bias"}</code>{", "}<code>{"2.weight"}</code>{" and "}<code>{"2.bias"}</code>{" map directly to the four manual arrays. autograd.grad returns their derivatives; the explicit update produces the fast state. An ordinary optimizer can train slow shared parameters, while replacing a module’s global weights in place would mix up the state of different requests."}</Prose>

<Prose>{"The program compares manual and library gradients at identical initial values, and actually takes one outer step on a scalar rate. Detaching produces identical forward values with an absent derivative. The scalar rate result at .25 is prediction 1.5 and loss .125; slow step .01 raises the rate to .28 and lowers the loss to .0512."}</Prose>

<H3>{"Read and run titans_"}<wbr />{"learning_"}<wbr />{"routes.py"}</H3>

<Prose>{"The following is the complete downloadable program. Run it beside its named imports; its displayed file and download contain the same source."}</Prose>

<TitansFlowProgram file="titans_learning_routes.py" />

<H3>{"A complete memory cell you can inspect"}</H3>

<Prose>{"The program "}<a href={"/learn-assets/titans-multi-memory-architecture/neural_memory.py"}>{"neural_memory.py"}</a>{" contains the forward function, initialization, parameter copying and this update. It uses a scalar value per key; a batch averages the half-squared scalar losses. Each request keeps its own parameter and momentum tuples. The update returns new tensors instead of silently changing a shared global model."}</Prose>

<CodeBlock language={"python"} filename={"use_neural_memory.py"}>{"import torch\nfrom neural_memory import initialize_memory, read_memory, write_memory\n\nparameters = initialize_memory(seed=3, input_size=2, hidden_size=3)\nmomentum = tuple(torch.zeros_like(weight) for weight in parameters)\nkey = torch.tensor([1.0, -0.5], dtype=torch.float64)\nvalue = torch.tensor(0.8, dtype=torch.float64)\n\nparameters, momentum, loss, gradients = write_memory(\n    parameters, momentum, key, value,\n    rate=0.1, retention=0.0, decay=0.0,\n    differentiable=True,\n)\nquery = torch.tensor([-0.25, 0.75], dtype=torch.float64)\nretrieved = read_memory(parameters, query)"}</CodeBlock>

<Prose>{"The query differs from the write key. This matters: making the training association easier does not mean every possible query becomes more useful. The next section gives attention another path to the information it needs; § 6 explains why the outer task trains the system to make the paths useful together."}</Prose>

<Prose>{"The functional tuple route below defines the format of the saved rental models in §7. It is a complete ordinary PyTorch implementation, alongside the manual and module routes above."}</Prose>

<H3>{"Read and run neural_"}<wbr />{"memory.py"}</H3>

<Prose>{"The following is the complete downloadable program. Run it beside its named imports; its displayed file and download contain the same source."}</Prose>

<TitansFlowProgram file="neural_memory.py" />

<Prose>{"We can now ask where the write key, value and later query come from."}</Prose>

<H2>{"5. Connect memory to attention"}</H2>

<Prose>{"Which features does each branch receive, and in what order? Choose the query, key or value branch under the drawing and follow it from top to bottom: the projected history XWᵀ, each row multiplied by its own causal-filter tap, the sum over time, and for q and k the division by the length. Each branch has its own kernel; the kernels here are equal so that only the order differs. These operations are linear with identity activation in this illustration."}</Prose>

<ProjectionLab />

<Prose>{"Rows are time positions, oldest first; columns are projected channels. At the newest row, the query products sum to (.75, 1), with length 1.25; dividing both coordinates gives (.6, .8). The key sums to (2, 0), giving unit key (1, 0). The value sums to (1.5, .5) and does not receive q/k unit normalization. With local (out, in) matrices, projecting row vectors is XWᵀ."}</Prose>

<Prose>{"The mixing Wₖ and unequal channel taps expose why order matters: filtering the raw channels first gives (.75, .5), then Wₖ gives (1.25, .25), a different result from the projection-first (2, 0). If every channel uses equal scalar taps (.25, .25, .5), these linear operations commute; that special case does not establish equivalence for learned unequal channel filters. Paper §4.4 also specifies SiLU, residual and output gates. This small projection example and the identity-projection gated block below are separate from a reproduced trained paper block."}</Prose>

<Prose>{"Titans describes three wiring choices. The three drawings below put them in the same vocabulary: cyan input rows, the amber prefix P, memory and attention as operation boxes, violet computed rows. Data flows from top to bottom."}</Prose>

<MacDrawing />

<MagDrawing />

<MalDrawing />

<Prose>{"In MAC, the segment first queries the old memory; the retrieved rows h join the prefix and the segment as extra context, and causal attention reads all of them. Its output y then writes the memory and reads it again, and the gate ⊗ combines that read with y. In MAG, the prefix and the input together feed both lanes: window attention and the neural memory run in parallel and meet only at the coordinate-wise product. In MAL, the memory is a layer: its output rows feed window attention, two blocks in series. The receiver mask and exact state version belong to each route."}</Prose>

<Prose>{"The distinction is where a memory read enters the computation, not a fixed mapping from task names to a universally best variant. The paper's equations omit some residual and normalization detail, so these diagrams describe their main data paths."}</Prose>

<Prose>{"In a full model, the input representation "}<InlineMath>{"x_t\\in\\mathbb R^{d_{in}}"}</InlineMath>{" supplies learned views. With our column-vector convention, "}<InlineMath>{"k_t=W_Kx_t"}</InlineMath>{", "}<InlineMath>{"v_t=W_Vx_t"}</InlineMath>{", and "}<InlineMath>{"q_t=W_Qx_t"}</InlineMath>{". The projection shapes are "}<InlineMath>{"d_k\\times d_{in}"}</InlineMath>{", "}<InlineMath>{"d_v\\times d_{in}"}</InlineMath>{", and "}<InlineMath>{"d_k\\times d_{in}"}</InlineMath>{", respectively. The write learns to associate the key view with the value view; the query view chooses what to read. The projection weights belong to the outer training loop, while the contextual memory changes within a sequence. Input-conditioned rate and retention mappings can also learn which updates are useful."}</Prose>

<Prose>{"The paper's fuller blocks use residual connections, normalized queries/keys, nonlinear projections and short depthwise convolutions. A causal convolution mixes a channel's recent positions with learned coefficients, giving a key some local history before the memory sees it. That history is another piece of sequence state to carry across a boundary. Normalizing a nonzero key controls its length, which connects directly to the key-scale effect derived in § 3. Our unnormalized linear investigation keeps the zero key valid so you can inspect that boundary explicitly."}</Prose>

<Table caption={"5. Connect memory to attention"} headings={["Variant","Main path","What attention receives"]} rows={[[<>{"Memory as Context, MAC"}</>,<>{"Read historical memory for a segment → append retrieved context and persistent prefix → attention → update memory from the resulting representation → gated output"}</>,<>{"The segment plus retrieved historical representations and persistent prefix"}</>],[<>{"Memory as Gate, MAG"}</>,<>{"Persistent prefix and sequence feed a local attention branch and a neural-memory branch → combine their outputs through a nonlinear gate"}</>,<>{"Prefix and accessible recent input representations"}</>],[<>{"Memory as Layer, MAL"}</>,<>{"Prefix and input → memory layer → attention layer"}</>,<>{"The memory layer's transformed sequence"}</>]]} />

<Prose>{""}<strong>{"Three different junctions."}</strong>{" MAC supplies extra rows to attention. MAG has two parallel lanes meeting at a gate. MAL has two blocks in series, memory first. In each, the memory state continues to the next segment or position. Follow where the read enters: attention input, a parallel output junction, or an earlier layer."}</Prose>

<Prose>{"In MAC, current input queries the historical state before the segment update. The attention result then supplies information for writing. In the paper's schematic, the final output also uses a read from the updated memory. A write followed by a read is consequently not automatically a causality error. The question is which observations were available to produce that write."}</Prose>

<Prose>{"For autoregressive prediction at position t, every dependency must originate in tokens already observed at that position. A retrieved vector depends on its query as well as on the old memory. Moving vectors queried by future tokens into an apparently “historical” prefix does not make them safe. Similarly, masking attention cannot repair a memory read that already includes a future write. A faithful implementation must spell out segment retrieval, token availability and prefix masks, then verify that changing a future token leaves earlier outputs unchanged. Treat the paper's segment-level notation as a design description, not a complete indexing specification."}</Prose>

<Prose>{"An old parameter bank does not make a future query available. In the following invalid retrieval-prefix construction, the dashed orange row was retrieved by a future query; changing only that future query changes an earlier answer, and a token mask cannot repair that path."}</Prose>

<CausalDrawing />

<Prose>{"For receiver q₁ = 1, the old memory M(q) = q and values/scores [1, 3, 1] give 2.573972. Changing only the future query to −3 gives .963701. A proper prefix must restrict retrieved query rows as well as token rows."}</Prose>

<H3>{"Walk a small gated block all the way through"}</H3>

<Prose>{"How do the two computations meet at one output? Pick a stream position and change its input coordinates. Read the drawing from top to bottom: the permitted rows with their scores and softmax weights, the attention result a, the written memory W times the input, and the coordinate-wise product of a with tanh(m). The prefix and the write rate can be switched under the drawing too."}</Prose>

<GatedPositionLab />

<Prose>{"Our executable example specializes the MAG topology so every number is inspectable. Inputs are two-vectors. Query, key and value projections are identities. Local attention includes the current token and one previous token, plus an optional persistent vector "}<InlineMath>{"p=(1,0)"}</InlineMath>{"; in this small example the prefix enters attention only, not the memory write. The fast memory is a two-by-two linear matrix, initially zero, with rate 0.5, momentum retention 0.5 and no decay. It writes the observed association "}<InlineMath>{"x_t\\to x_t"}</InlineMath>{", then reads at query "}<InlineMath>{"x_t"}</InlineMath>{". Finally,"}</Prose>

<div className="neural-equation"><MathBlock>{"o_t=a_t\\odot\\tanh(m_t),"}</MathBlock></div>

<Prose>{"where "}<InlineMath>{"a_t"}</InlineMath>{" is the attention result, "}<InlineMath>{"m_t"}</InlineMath>{" the memory read, and "}<InlineMath>{"\\odot"}</InlineMath>{" multiplies corresponding coordinates. This gate can attenuate or reverse a coordinate; it is not a convex probability mixture. These are declared teaching choices, not claimed trained-model defaults. We omit residuals, learned projections, convolution and additional normalization here so the three paths remain visible."}</Prose>

<Prose>{"At the first token "}<InlineMath>{"(1,0)"}</InlineMath>{", the prefix and current token are identical. Attention returns "}<InlineMath>{"(1,0)"}</InlineMath>{". The write sets the first diagonal memory weight to 0.5, so the read is "}<InlineMath>{"(0.5,0)"}</InlineMath>{". Output: "}<InlineMath>{"(\\tanh(0.5),0)\\approx(0.462117,0)"}</InlineMath>{"."}</Prose>

<Prose>{"At the second token "}<InlineMath>{"(0,1)"}</InlineMath>{", attention sees "}<InlineMath>{"(1,0),(1,0),(0,1)"}</InlineMath>{". Dot each row with the query and divide by the square root of its dimension, giving scores "}<InlineMath>{"(0,0,1/\\sqrt2)"}</InlineMath>{". Softmax exponentiates the scores and divides by their sum: the resulting weights are approximately "}<InlineMath>{"(0.248255,0.248255,0.503490)"}</InlineMath>{". Their weighted sum of the three rows gives "}<InlineMath>{"a=(0.496510,0.503490)"}</InlineMath>{". The memory becomes"}</Prose>

<div className="neural-equation"><MathBlock>{"W=\\begin{bmatrix}0.75&0\\\\0&0.5\\end{bmatrix}."}</MathBlock></div>

<Prose>{"The first diagonal changed from 0.5 to 0.75 because of retained momentum, even though the new key points along the second axis. The new memory read is "}<InlineMath>{"(0,0.5)"}</InlineMath>{", and the output is approximately "}<InlineMath>{"(0,0.232671)"}</InlineMath>{"."}</Prose>

<Prose>{"Remove the prefix, replaying from the same initial state. At the second token the memory is unchanged, but attention has only two rows. Its second coordinate is now 0.669762, and the gated output's second coordinate becomes 0.309508. This intervention reveals the prefix's route through attention. At the first token, removing that duplicate prefix leaves the output unchanged: a useful control case."}</Prose>

<Prose>{"Switch the prefix off or the writes to rate 0 while keeping any edited tokens. With the zero initial memory and zero rate, the memory read and tanh gate are zero, so the product output is zero; removing the prefix alone changes attention without changing the fast write."}</Prose>


<Prose>{"What must cross a saved boundary? Split the same stream after any position and run the suffix as a second call. The drawing marks each position whose output matches one whole call, and shows what the suffix starts from. You can also extend the stream to eight positions or reverse only its final token: earlier outputs stay unchanged by the latter edit because they did not receive it."}</Prose>


<Prose>{"The boundary must carry W, S and the actual recent rows. In the carried mode, every split reproduces the whole call; a fresh suffix changes the state available to its first query. Request B keeps a separate tuple."}</Prose>

<ContinuationLab />

<Prose>{""}<strong>{"Investigation — what belongs to one request?"}</strong>{" Edit a token, record which earlier outputs should stay fixed, and replay the two lanes. Continue a sequence across a saved boundary, then compare with a fresh sequence that starts at the same suffix. Finally, run a separate request and verify that it cannot change the fresh request’s result. Track fast weights, momentum and the two-token window together. "}<a href={"/learn-assets/titans-multi-memory-architecture/memory_mechanisms.py"}>{"memory_mechanisms.py"}</a>{" implements the complete gated block, and "}<a href={"/learn-assets/titans-multi-memory-architecture/mechanism-results.json"}>{"mechanism-results.json"}</a>{" holds the arrays it produced."}</Prose>

<Prose>{"The complete native program uses these same residuals, matrices, masks and state tuples, then separately compares nonlinear rate derivatives and chunk schedules. Follow each function’s named operands rather than treating its final arrays as an unexplained result."}</Prose>

<H3>{"Read and run memory_"}<wbr />{"mechanisms.py"}</H3>

<Prose>{"The following is the complete downloadable program. Run it beside its named imports; its displayed file and download contain the same source."}</Prose>

<TitansFlowProgram file="memory_mechanisms.py" />

<H2>{"6. Two learning loops, with two different jobs"}</H2>

<Prose>{"Can the final task teach the model how strongly to write? Read the left column downward: the amber rate θ controls a fast weight update, which changes a later prediction and its outer task loss. The orange dashed column on the right is the reverse path; it must traverse that dependency to reach θ. Change the rate, or detach the write, under the drawing."}</Prose>

<OuterScalarLab />

<Prose>{"The inner association has k = 2 and v = 1; the later query is q = 3 with task target 2. Keeping the differentiable write makes its rate path available. Detaching makes the same fast value a new leaf, so no reverse path reaches θ through it. These are different graph contracts with identical forward values."}</Prose>

<Prose>{""}<strong>{"Deeper branch."}</strong>{" The inner loop writes associations into fast weights for the current sequence. The outer loop learns the projections, gates, initial conditions and other model parameters that make those writes useful for the final task. A language-model outer objective can still be next-token cross-entropy. The inner target is a learned representation derived from available input, not the withheld answer token that the model is supposed to predict."}</Prose>

<InnerOuterTimeDrawing />

<Prose>{""}<strong>{"A gradient through a gradient."}</strong>{" In the training panel, time runs from left to right: old fast weights φ₀ → inner gradient at x₁ → new fast weights φ₁ → read ŷ₁, and so on for three positions. The slow row above feeds the key, value and rate of every inner write. All the reads meet in the task loss, and the orange dashed outer gradient runs back from it through every φ to the slow row. In the inference panel the slow row is frozen while new fast-weight states continue to be created."}</Prose>

<Prose>{"You can understand this with one scalar. Let the initial weight be 0. Write key 2 → value 1 with a learnable rate "}<InlineMath>{"\\theta"}</InlineMath>{". The inner gradient is −2, so "}<InlineMath>{"w'=2\\theta"}</InlineMath>{". Query at 3 and compare to outer target 2:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\hat y=6\\theta,\\\\ L_{\\text{outer}}=\\tfrac12(6\\theta-2)^2,\\\\ \\frac{dL_{\\text{outer}}}{d\\theta}=6(6\\theta-2).\\end{gathered}"}</MathBlock></div>

<Prose>{"At "}<InlineMath>{"\\theta=0.25"}</InlineMath>{", the new weight is 0.5, prediction 1.5, outer loss 0.125 and outer derivative −3. Gradient descent on the rate would increase it locally, making this subsequent query more accurate. The outer objective has taught something about how to write."}</Prose>

<Prose>{"For a general parameter "}<InlineMath>{"\\psi"}</InlineMath>{", differentiation through "}<InlineMath>{"\\phi'=\\phi-\\theta\\nabla_\\phi\\ell(\\phi;\\psi)"}</InlineMath>{" involves how the inner gradient changes with "}<InlineMath>{"\\psi"}</InlineMath>{". With many steps it also includes how previous fast weights affect later writes. Automatic differentiation can evaluate these paths without materializing a dense Hessian. The "}<a href={"https://arxiv.org/html/2407.04620v1#S2.SS2"}>{"TTT paper's inner/outer discussion"}</a>{" is a useful companion."}</Prose>

<Prose>{"In PyTorch, "}<code>{"autograd.grad(..., create_graph=True)"}</code>{" retains a graph for differentiating the computed gradient. For the nonlinear example in § 4, use outer target −0.3 at its query and half-squared outer loss. The resulting outer rate derivative agrees with a centered finite difference: −0.00249327930752 versus −0.00249327930749 at rate 0.1. That is the same differentiation idea as the hand scalar calculation, now through a SiLU network with a different query."}</Prose>

<Prose>{"The next lab uses the seed 3 nonlinear memory from neural_memory.py: inner association (1, −.5) → .8, later query (−.25, .75) and outer target −.3. The upper drawing shows the starting tuple φ, its write gradient g and the written tuple φ′ = φ − θg; the lower drawing shows the later read and the thirteen terms whose sum is the rate derivative. Small values are printed in e-notation: 3.48e−5 means 3.48 × 10⁻⁵, or 0.0000348. Change the rate or detach the write between them."}</Prose>

<NonlinearOuterLab />

<Prose>{"A centered finite difference rebuilds the starting parameter tuple at each rate; it measures function sensitivity even when a particular detached graph has no rate path. Each bar in the lower drawing is one parameter coordinate: the outer residual times the later read’s sensitivity to that coordinate, times −gᵢ, the coordinate’s sensitivity to the rate. The derivative agreement belongs to this small example, not to training quality."}</Prose>

<Prose>{"At inference we only need the current inner write, not an outer derivative through the entire session. The memory cell's ordinary mode detaches the new weights and momentum after each write, then enables gradients on the new weights for the next local write. Detachment at this point bounds retained autograd history. Using that mode during purported full outer training would remove paths from the objective and change what is being optimized."}</Prose>

<Prose>{""}<code>{"eval()"}</code>{" concerns module behavior such as dropout; it is separate from disabling automatic differentiation. A surrounding "}<code>{"no_grad()"}</code>{" would prevent the inner loss from recording the reverse-mode computation required for a write. Keep gradient recording active for that computation, even while avoiding a session-long outer graph. The "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.autograd.grad.html"}>{"PyTorch gradient API"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.no_grad.html"}>{"no_grad semantics"}</a>{" document the distinction."}</Prose>

<H2>{"7. A real stream: forecasting daily bike rentals"}</H2>

<Prose>{"Which numbers actually reach this memory? Begin at the first 2012 forecast. Read the drawing row by row: the seven cyan arrived counts are standardized with the mean and population standard deviation fitted only to 2011 counts, the known weekday adds its sine and cosine, and all nine coordinates of u are divided by the length of u."}</Prose>

<RentalKeyDrawing />

<Prose>{"Statistical standardization and unit-vector normalization are distinct operations. Weekday sine and cosine contribute squared length 1, so the whole-vector length is nonzero. This nine-vector is the saved network's input; it is separate from the query/key branch normalization in §5. Next, a saved network reads it: choose one of the three saved fits under the drawing."}</Prose>

<RentalNetworkLab />

<Prose>{"Each of the eight hidden rows of W₁ multiplies all nine coordinates; the heat map shows those 72 weights, hatched where negative. Each row adds its bias and applies SiLU. The output row W₂ combines the eight activations and adds b₂, and the result returns to rental units by "}<InlineMath>{"\\hat y_z\\,\\sigma_{2011}+\\mu_{2011}"}</InlineMath>{". For seed 3’s first 2012 key, the saved starting network forecasts 2609.616401 rentals. The later observed count 2294 has not yet entered that forecast."}</Prose>

<Prose>{"The logbook question becomes concrete with "}<a href={"https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset"}>{"UCI's Bike Sharing dataset"}</a>{": 731 daily totals from Washington, DC's Capital Bikeshare system in 2011–2012. Hadi Fanaee-T published this dataset for studying rentals and their relation to conditions and events. We use the daily observations, not the larger hourly file. The downloadable "}<a href={"/learn-assets/titans-multi-memory-architecture/bike-sharing-daily.csv"}>{"CSV"}</a>{", "}<a href={"/learn-assets/titans-multi-memory-architecture/source-description.txt"}>{"provider description"}</a>{" and "}<a href={"/learn-assets/titans-multi-memory-architecture/data-provenance.md"}>{"provenance"}</a>{" make the exercise usable offline; UCI licenses the data under CC BY 4.0."}</Prose>

<Prose>{"Our question is: "}<strong>{"after training a small prediction rule on 2011, does allowing it to update after each newly observed day improve its 2012 forecasts?"}</strong>{" This isolates online neural adaptation on a real stream. The experiment uses observed count targets after they arrive, rather than Titans' learned latent self-supervised targets. It trains an ordinary initial predictor rather than a complete end-to-end Titans language model. The three-branch computation and outer-learning mechanism were exposed separately above so you can identify exactly which part this study exercises."}</Prose>


<Prose>{"A target count receives statistical standardization only after it arrives, for the write loss. It is not included in its own nine-coordinate key. Changing an arrival affects later input histories and fast parameters."}</Prose>

<Prose>{"Which later forecasts does one changed arrival reach? The next lab replays seed 3 through 2012. Choose a date and type a hypothetical count for it. The plot above the controls shows the arrived counts and the forecasts around that day; the plot below them shows how far the edited adaptive forecast moved from the real-history one."}</Prose>

<RentalEditLab />



<H3>{"Specify when a number becomes available"}</H3>

<Prose>{"Assume a day's total is available at that day's end. Before tomorrow arrives, use the preceding seven totals and the weekday of the day being forecast. No future weather observations or components of tomorrow's total enter the input."}</Prose>

<RentalTimelineDrawing />

<Prose>{""}<strong>{"Predict, observe, write."}</strong>{" Read the drawing from top to bottom. Seven already observed counts enter a key, and the forecast is recorded before the target is revealed. When day t ends, its count arrives and a separate arrow leads into the loss and weight update. The updated state feeds the following date. A reporting-window boundary changes the chart label, not the information-availability rule."}</Prose>

<Prose>{"The count mean and population standard deviation are fitted on 2011 only: approximately 3405.762 and 1376.864. Standardize counts using those constants. A key contains seven past standardized counts, followed by sine and cosine of the target weekday; normalize the resulting nine-vector to unit length. The memory has shape 9→8→1 with SiLU and biases. Its output is a standardized count, transformed back to rentals for scoring. This preprocessing is a declared compact teaching representation, not a claim that it is an optimal forecasting feature set."}</Prose>

<Prose>{"Fit 358 examples from 2011: the first seven days supply history and targets begin on day 8. Use full-batch Adam with rate 0.01 for 1000 updates. Repeat seeds 3, 7, 19 to show initialization variation. Make two copies of each fitted model: one stays frozen, while the other uses rate 0.005, momentum retention 0.5 and decay 0.0001 after each observed 2012 target. Those choices, the seeds and the simple baselines were fixed in the "}<a href={"/learn-assets/titans-multi-memory-architecture/experiment-protocol.md"}>{"experiment protocol"}</a>{" before running this comparison."}</Prose>

<Prose>{"Record a forecast first. Observe the day's target second. Update the adaptive model third. Report the first 183 forecasts as a development window and the following 183 as assessment. No settings were selected from either report, and the adaptive state carries forward across their boundary. The first window ends on 1 July 2012 because 2012 is a leap year; the assessment begins on 2 July."}</Prose>

<H3>{"One actual forecast and write"}</H3>

<Prose>{"For seed 3, both copies forecast 2609.616 rentals for 1 January 2012. They agree because adaptation has not yet made a write. The observed total is 2294, so the count error is 315.616. Dividing by the fitted scale gives the standardized residual; its half-square is 0.02627285. The gradient norm is 0.67017273 and the parameter-change norm is 0.00352720. Those last two are measured in parameter space, not rentals."}</Prose>

<Prose>{"For 2 July 2012, the frozen copy forecasts 4707.926 and the adaptive copy 5944.152. The actual count is 6227. The adaptive model has incorporated earlier 2012 outcomes. This is the same state-carrying principle as the continued gated sequence in § 5, now applied to dated observations and measured forecast error."}</Prose>

<H3>{"Run and inspect the full experiment"}</H3>

<Prose>{"Save the downloadable files together. Python, NumPy and PyTorch are required. These results were produced with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu, float64 with one CPU thread. These are tested versions, not a requirement to install the latest release."}</Prose>

<CodeBlock language={"sh"} filename={"run_programs.sh"}>{"python -B memory_mechanisms.py\npython -B rental_memory_study.py\npython -B check_results.py"}</CodeBlock>

<Prose>{"The complete "}<a href={"/learn-assets/titans-multi-memory-architecture/rental_memory_study.py"}>{"study program"}</a>{" includes data loading, feature construction, fitting, replay, scoring and result export. Its central replay operation follows the three moments above:"}</Prose>

<CodeBlock language={"python"} filename={"replay_step.py"}>{"prediction = float(read_memory(weights, key).detach())\nnext_weights, next_momentum, loss, gradients = write_memory(\n    weights, momentum, key, observed_value,\n    rate=0.005, retention=0.5, decay=0.0001,\n)\nweights, momentum = next_weights, next_momentum"}</CodeBlock>

<Prose>{"Here "}<code>{"observed_value"}</code>{" is passed in only after saving "}<code>{"prediction"}</code>{". The complete program stores every date, forecast, residual, gradient norm and update norm in "}<a href={"/learn-assets/titans-multi-memory-architecture/rental-results.json"}>{"rental-results.json"}</a>{", along with initial/final weights and environment identity. The short excerpt shows the timing; use the full linked program to run it."}</Prose>

<Prose>{"Mean absolute error, or "}<strong>{"MAE"}</strong>{", averages the absolute difference between forecast and observation. Its units here are rentals per day. "}<strong>{"RMSE"}</strong>{" is the square root of the mean squared error; squaring gives large misses more influence. The complete result table below the bar chart shows both. For a readable first comparison, here is MAE, rounded to two decimals:"}</Prose>

<Table caption={"Run and inspect the full experiment"} headings={["Procedure","Development: 1 Jan–1 Jul","Assessment: 2 Jul–31 Dec"]} rows={[[<>{"Previous day's count"}</>,<>{"896.54"}</>,<>{"843.81"}</>],[<>{"Count seven days earlier"}</>,<>{"1092.26"}</>,<>{"1128.53"}</>],[<>{"Frozen network, seed 3"}</>,<>{"1334.04"}</>,<>{"1767.05"}</>],[<>{"Adaptive network, seed 3"}</>,<>{"925.34"}</>,<>{"823.54"}</>],[<>{"Frozen network, seed 7"}</>,<>{"1342.21"}</>,<>{"1781.81"}</>],[<>{"Adaptive network, seed 7"}</>,<>{"1007.78"}</>,<>{"867.34"}</>],[<>{"Frozen network, seed 19"}</>,<>{"1392.46"}</>,<>{"1813.87"}</>],[<>{"Adaptive network, seed 19"}</>,<>{"875.92"}</>,<>{"805.50"}</>]]} />

<Prose>{"All three adaptive copies improve over their matched frozen networks by a wide margin. Whether they also beat the simple previous-day count is a separate comparison: it depends on the seed, the window and the error measure, and the practice section asks you to make it. The practical conclusion is to keep that baseline in the comparison. The extra computation provides an observed benefit over freezing this predictor, but initialization and the comparator affect whether the added complexity is useful."}</Prose>

<Prose>{"The bars put every assessment error, for each frozen and adaptive seed and both baselines, on one axis from 0 to 2000 rentals. The complete MAE and RMSE values follow the drawing."}</Prose>

<RentalMetricsDrawing />

<Prose>{"Seed variation is initialization sensitivity, not a confidence interval over new samples. The hypothetical arrival edit above changes a causal sensitivity trace; it does not change these benchmark scores."}</Prose>

<Prose>{"What does the adaptive memory see and do on one day of the real history? The next lab shows the key for any 2012 day, the adaptive forecast made from it, and the size of the write that follows the arrival."}</Prose>

<RentalInspectLab />

<Prose>{"Try inspecting a date with a large error and its following write. A high error could reflect a poor representation, a real change, or an unusual event. The count alone cannot tell you which explanation caused it. State an additional measurement you would need before declaring that the model has detected a particular event."}</Prose>

<H3>{"A one-line timing error can manufacture perfect performance"}</H3>

<Prose>{"What exactly are we scoring? The two reads below lie on opposite sides of the target’s arrival and write."}</Prose>

<ScoreTimingDrawing />

<Prose>{"For a constructed scalar memory, let "}<InlineMath>{"w=0"}</InlineMath>{", key 1, observed target 4 and rate 1, with no momentum or decay. The forecast before observing the target is 0, an error of −4. After writing, the weight becomes 4. Evaluating against the same target at that point gives zero error. That measures fitting an already revealed target, not forecasting it."}</Prose>

<Prose>{"Perturbing a later daily count leaves earlier forecasts unchanged under the dependency rule. The first affected forecast comes after the changed count becomes available. This is a direct check of the dependency rule, rather than trusting a label such as “causal” or “test set.”"}</Prose>

<H3>{"Build the write rule, then choose what stays differentiable"}</H3>

<Prose>{""}<a href={"/learn-assets/titans-multi-memory-architecture/memory_mechanisms.py"}>{"memory_mechanisms.py"}</a>{" implements the explicit linear residual/outer-product gradient, momentum and decay in "}<code>{"linear_write"}</code>{", plus the small complete gated memory/attention composition in "}<code>{"gated_sequence"}</code>{". "}<a href={"/learn-assets/titans-multi-memory-architecture/neural_memory.py"}>{"neural_memory.py"}</a>{" is the ordinary research implementation for a nonlinear memory: "}<code>{"read_memory"}</code>{" evaluates its two-layer network from explicit parameter tensors and "}<code>{"write_memory"}</code>{" obtains the write-loss derivatives with "}<code>{"torch.autograd.grad"}</code>{". It returns new parameter and momentum tuples rather than silently mutating a globally shared model. Autograd is the reused derivative engine; the new mechanism is the loss-driven persistent memory update."}</Prose>

<Prose>{"The "}<code>{"differentiable"}</code>{" switch is a learning decision. With "}<code>{"True"}</code>{", "}<code>{"create_graph=True"}</code>{" retains the derivative graph through a write so an outer objective can learn a write rate or initializer. With "}<code>{"False"}</code>{", the newly returned state is detached and made a new leaf for the next write; this bounds the retained history during ordinary online replay but removes earlier-write meta-gradients. "}<code>{"rental_memory_study.py::replay"}</code>{" chooses that causal online path, preserving the forecast-before-observation timeline. Both paths implement complete writes; they optimize different derivative contracts."}</Prose>

<Prose>{"No one-call Titans package is necessary for this route. Standard tensors, functional layer evaluation, autograd and the explicit state tuple are ordinary tools for research on changing fast weights. The linear update’s outer product costs "}<InlineMath>{"O(d_{\\text{key}}\\,d_{\\text{value}})"}</InlineMath>{", and a nonlinear write costs a memory-network forward/backward plus parameter-sized momentum and state. Differentiating through many writes also retains their graphs; constant-sized "}<em>{"carried values"}</em>{" do not imply constant training-memory cost."}</Prose>

<Prose>{""}<strong>{"Take control."}</strong>{" In "}<code>{"memory_mechanisms.py::nonlinear_outer"}</code>{", compare the derivative of the outer loss with respect to the write rate using central differences and "}<code>{"write_memory(..., differentiable=True)"}</code>{". Then detach the new state and inspect which derivative disappears. Keep the initial weights, key, target and query fixed."}</Prose>

<details><summary>Hint and reasoned solution</summary>

<Prose>{"Central differences must rebuild the same initial state for rates η+ε and η−ε. The differentiable path includes how changing η changes the written weights and the later query output. Detaching makes that written value an independent leaf, so the outer loss has no graph path to η through the write; asking for it may return unused/None or raise unless unused inputs are explicitly permitted. That does not mean the numerical function is insensitive to η. It means the chosen differentiation contract discarded that dependence. Restore "}<code>{"differentiable=True"}</code>{" for the meta-learning question, and use the detached mode for the intentionally bounded replay question. Compare a smaller ε to diagnose cancellation rather than assuming the smallest possible ε is best."}</Prose>

</details>

<Prose>{"The full study program keeps the data split, the fixed 2011 fit, the forecast-before-observation loop and the saved outputs together. Its fit function trains only on 2011; its replay detaches each new fast tuple for bounded online history. The two smaller programs above explain the same manual and autograd operations on the small inspectable cell."}</Prose>

<H3>{"Read and run rental_"}<wbr />{"memory_"}<wbr />{"study.py"}</H3>

<Prose>{"The following is the complete downloadable program. Run it beside its named imports; its displayed file and download contain the same source."}</Prose>

<TitansFlowProgram file="rental_memory_study.py" />

<Prose>{"Run the study to reproduce the experiment, rather than assuming a web edit is a new trained model. The web lab replays saved fits; a hypothetical arrival changes that replay rather than training a new initial model."}</Prose>

<H2>{"8. Parallelize a declared update rule"}</H2>

<Prose>{"If two writes are evaluated together, which weight creates each gradient? The drawing runs the same two target arrivals twice. In the upper panel each gradient is evaluated at the current weight; in the lower panel both are evaluated at a declared anchor, outlined. Change the starting weight, the targets, the rate and the chunk length under it."}</Prose>

<ChunkLab />



<Prose>{"Length 1 refreshes the anchor at every arrival, so the lower panel then matches the upper one."}</Prose>


<Prose>{""}<strong>{"Deeper branch."}</strong>{" Each online step can depend on the previous fast weights twice: directly in the weight recurrence and inside the gradient calculation. The second dependency is expensive for a nonlinear memory. Calculating a chunk's gradients at one shared starting state removes that dependency inside the chunk. Prefix sums or scans can then combine the precomputed updates."}</Prose>

<Prose>{"This changes the update convention. Take a scalar memory "}<InlineMath>{"M_w(1)=w"}</InlineMath>{", initial weight 0, target sequence 1 then 2, rate 0.5, and no momentum or decay:"}</Prose>

<Table caption={"8. Parallelize a declared update rule"} headings={["Method","First gradient → weight","Second gradient → weight"]} rows={[[<>{"Recompute at the current weights"}</>,<>{"−1 → 0.5"}</>,<>{""}<InlineMath>{"0.5-2=-1.5"}</InlineMath>{" → 1.25"}</>],[<>{"Both gradients at the chunk anchor 0"}</>,<>{"−1 → 0.5"}</>,<>{""}<InlineMath>{"0-2=-2"}</InlineMath>{" → 1.5"}</>]]} />

<Prose>{"The difference is where the second gradient is evaluated. Both calculations use a running weight state; one uses a stale anchor when determining the descent direction. Chunk size 1 recovers the sequential rule, and a zero rate makes both leave the weight unchanged."}</Prose>

<Prose>{""}<strong>{"Investigation — move the gradient anchor."}</strong>{" Edit the two targets and learning rate, inspect the ordering of the final weights, then compare the two dependency diagrams. Change chunk size from 2 to 1 and explain which edge is restored. Equal outputs on a special example do not make the update rules identical: create a target pair that exposes their difference."}</Prose>

<Prose>{"Once the gradients are declared, known affine updates can be composed. The concrete scalar operands below give −.5 along either route; the coupled two-state example also exposes the carried momentum’s contribution to the new weight."}</Prose>

<ScanDrawing />

<Prose>{"With fixed gradient inputs "}<InlineMath>{"u_t"}</InlineMath>{", momentum obeys an affine recurrence "}<InlineMath>{"S_t=\\eta_t S_{t-1}-\\theta_t u_t"}</InlineMath>{". Two transformations "}<InlineMath>{"F_1(s)=a_1s+b_1"}</InlineMath>{" and "}<InlineMath>{"F_2(s)=a_2s+b_2"}</InlineMath>{" compose as"}</Prose>

<div className="neural-equation"><MathBlock>{"F_2(F_1(s))=(a_2a_1)s+(a_2b_1+b_2)."}</MathBlock></div>

<Prose>{"Function composition is associative, which permits a scan organized as a tree rather than a strictly serial chain. That identity explains the parallel opportunity. It does not make the underlying nonlinear gradient evaluations independent. The "}<a href={"https://arxiv.org/html/2501.00663v1#S3.SS2"}>{"Titans parallelization section"}</a>{" and "}<a href={"https://arxiv.org/html/2407.04620v1#S2.SS4"}>{"TTT mini-batch derivation"}</a>{" discuss this distinction."}</Prose>

<Prose>{"Likewise, accumulating gradients over examples at fixed ordinary model weights is not the same operation as repeatedly changing those weights between examples. The next lesson makes that distinction operational in a conventional training loop, including uneven batch sizes and the last partial update."}</Prose>

<H2>{"9. Count the state you actually retain"}</H2>

<Prose>{"What does each request physically retain? Count the two parameter matrices and matching momentum copies before multiplying by layers and requests. Attention’s K/V history has different axes and dtype."}</Prose>

<BudgetDrawing />

<Prose>{"The partial sum below counts these named terms only. Parameter slabs stay bounded as the stream grows; they still replicate per request. Neither bytes nor a fixed state shape establishes recall quality or latency."}</Prose>

<Prose>{""}<strong>{"Deeper branch."}</strong>{" Separate shared model parameters, state for each active sequence, temporary workspaces and the graph retained for outer training. Their scaling can differ."}</Prose>

<Prose>{"Let a bias-free memory have dimensions "}<InlineMath>{"d\\to H\\to d"}</InlineMath>{". It contains "}<InlineMath>{"2dH"}</InlineMath>{" fast weights. If both weights and momentum use four-byte float32, their combined storage is "}<InlineMath>{"2(2dH)4"}</InlineMath>{" bytes per memory instance. With "}<InlineMath>{"d=2048"}</InlineMath>{" and "}<InlineMath>{"H=512"}</InlineMath>{", that is 16 MiB per layer. With 24 such layers and 4 independent sequences, it becomes 1.5 GiB."}</Prose>

<Prose>{"For an attention cache with batch "}<InlineMath>{"B"}</InlineMath>{", attention layers "}<InlineMath>{"L_a"}</InlineMath>{", retained positions "}<InlineMath>{"T_r"}</InlineMath>{", KV heads "}<InlineMath>{"h_{kv}"}</InlineMath>{", head dimension "}<InlineMath>{"d_h"}</InlineMath>{" and "}<InlineMath>{"b"}</InlineMath>{" bytes per value,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\text{KV bytes}=2B L_a T_r h_{kv}d_h b."}</MathBlock></div>

<Prose>{"The leading 2 accounts for keys and values. Use the number of KV heads, not automatically the number of query heads. A 2048-position window with batch 4, 24 attention layers, 8 KV heads, head dimension 128 and two-byte elements uses 0.75 GiB. Retaining 131072 positions under the same assumptions instead uses 48 GiB. These are exact payload calculations for a hypothetical configuration, not the memory footprint of a named released model."}</Prose>

<Prose>{""}<strong>{"Separate storage bands."}</strong>{" The 1.5 GiB fast-weight/momentum band sits beside the 0.75 GiB local-KV band. Shared base weights, persistent parameters and workspace are separate categories with unspecified sizes. Increasing batch duplicates sequence state; increasing the window changes only the KV term in this calculation. The two calculated bands total 2.25 GiB; a complete device requirement also includes those other categories."}</Prose>

<Prose>{"For fixed dimensions and a fixed window, a forward read and local write cost a bounded amount per position; total work grows with sequence length. A two-layer memory read has work proportional to "}<InlineMath>{"dH"}</InlineMath>{", and its gradient adds work on the same dimensions. Local attention adds a window-dependent term. Projection, feedforward, normalization and other architecture costs still exist. An outer training pass can retain activations or reconstruct them, so its peak memory does not follow solely from the inference-state formula."}</Prose>

<Prose>{"Wall-clock latency also depends on chunking, tensor layout, batch size, precision, kernels, transfers and synchronization. Multiplying FLOPs by a peak hardware specification is not a measured runtime. Benchmark the actual causal update convention, context distribution and serving workload, including quality at the required retrieval distances."}</Prose>

<H2>{"10. Read the research without turning it into a promise"}</H2>

<Prose>{""}<strong>{"Deeper branch."}</strong>{" The canonical source is "}<a href={"https://arxiv.org/html/2501.00663v1"}>{"Behrouz, Zhong and Mirrokni, "}<em>{"Titans: Learning to Memorize at Test Time"}</em></a>{". Its arXiv submission is 31 December 2024; Google's publication entry labels it 2025. The paper studies memory design, integration, language modeling, retrieval/reasoning, forecasting, DNA modeling, efficiency and ablations. It is useful to read those as separate questions."}</Prose>

<Prose>{"For example, the paper's Table 2 reports single-needle retrieval at 2K, 4K, 8K and 16K. Its longer-context BABILong results concern a different benchmark and include different fine-tuning/few-shot settings. Combining them into a smooth invented “accuracy up to 2M” curve would conceal those distinctions. A model that processes a long input has not thereby demonstrated that every fact in it remains recoverable."}</Prose>

<Prose>{"Depth and component ablations ask whether changes help under the reported setup. They can motivate a new experiment, while the nonlinear-memory proof above explains a representational possibility independently of those scores. The paper also makes a theoretical expressivity claim about state tracking; this lesson does not supply its complexity-theory proof. It should not be recast as a guarantee that a trained model solves every difficult reasoning task."}</Prose>

<Prose>{"The authors' "}<a href={"https://research.google/blog/titans-miras-helping-ai-have-long-term-memory/"}>{"December 2025 Titans/MIRAS overview"}</a>{" introduces a useful research lens: choose a memory structure, its learning objective, its retention rule and its update algorithm. This gives you a way to classify an experiment. Replacing squared loss with a robust loss changes what errors drive writes; changing retention alters what survives; changing the memory network alters the functions it can represent. Those are distinct interventions. The overview is a conceptual companion; the precise equations and experimental conditions should be checked in the underlying papers."}</Prose>

<H3>{"Change one memory-design choice at a time"}</H3>

<Prose>{"The MIRAS framework separates the memory architecture, association objective, retention and update algorithm. We have already drawn the parameter bank, arrived target and loss, carried velocity and explicit step. Changing squared loss to Huber changes the residual derivative before it reaches those parameter wires. The drawing compares the two gradients for one write, with both derivative curves plotted against the residual; change the target under it."}</Prose>

<ObjectiveLab />

<Prose>{"At w = 0, key 1, target 4 and rate .1, half-square gives gradient −4 and new weight .4. Huber threshold 1 clips that derivative to −1 and gives .1. Target .5 gives .05 in both. This clipping is an objective choice, not a reset of momentum. The "}<a href={"https://arxiv.org/html/2504.13173v1"}>{"MIRAS paper"}</a>{" also develops retention constraints and Yaad/Moneta/Memora variants; probability-domain, p-norm and KL details need their stated domain constraints and are primary-paper extensions, not an API promised here."}</Prose>

<H3>{"Let an available window define the objective"}</H3>

<Prose>{"ATLAS asks a different question: should a write fit only the newest association or a permitted local set? In the drawing, two arrived targets contribute their own residuals to a mean node."}</Prose>

<WindowObjectiveDrawing />

<Prose>{"For w = 0 and two keys both equal to 1, targets 1 and 3 give mean half-loss gradient (−1 − 3)/2 = −2; rate .25 gives .5. Latest-only gives .75. Duplicating target 3 gives .75 in both. The "}<a href={"https://arxiv.org/html/2505.23735v1"}>{"ATLAS paper"}</a>{" also changes feature maps and optimizer choices. This directly derived scalar example isolates the objective and its reduction, whereas §8 isolated the gradient anchor. It follows the stated gradient-descent convention rather than reproducing an ATLAS training run. Keeping the permitted window also adds storage and work."}</Prose>

<H3>{"Give different parameter banks different clocks"}</H3>

<Prose>{"Which updates belong to which timescale? In the drawing, each arrival is a column: the fast bank receives a loss-driven write at every arrival and the slow bank only at the fourth."}</Prose>

<FrequencyDrawing />

<Prose>{"The "}<a href={"https://arxiv.org/html/2512.24695v1"}>{"Nested Learning/HOPE paper"}</a>{" develops multiple update frequencies, a continuum memory system and self-modifying learned views. Our four-position schedule teaches the frequency choice; it is not a HOPE checkpoint or a claim that every level reduces to this two-bank specialization. Declaring each bank’s objective, optimizer and reset policy matters as much as naming its frequency."}</Prose>

<H3>{"Distill a longer permitted context into a shorter one"}</H3>

<Prose>{"Where can an inner target come from without revealing a future answer? In context distillation, a teacher and student answer the same causal position with different amounts of already available context. Position 5 is not yet available to either."}</Prose>

<DistillationDrawing />

<Prose>{"Teacher output 2 is held fixed as the target for student w = 0 with key 1. Half-loss gives gradient −2; rate .1 gives w′ = .2. If both outputs are 0, the update is zero. "}<a href={"https://arxiv.org/html/2608.01672v1"}>{"Test-Time Context Distillation"}</a>{" adapts fast projections from a longer-context teacher; the context and stop-gradient contracts are part of its method. Reducing this auxiliary loss is separate from later retrieval or generation quality. The scoped "}<a href={"https://arxiv.org/html/2607.00368v1"}>{"Beyond Perplexity"}</a>{" study is a useful reminder that improving an adaptation loss can coexist with weak generated recall under its particular LoRA support-task setup. It does not show that every Titans/TTT model fails to recall. Full trained-model reproduction and benchmark comparisons remain outside these local arithmetic examples."}</Prose>

<H3>{"A less obvious application: a changing visual stream"}</H3>

<Prose>{"The next transformation gives a visible target without giving the class answer. Follow the asymmetric glyph through a known 90° rotation, then the two separate heads. This is a constructed illustration of the mechanism; no vision model was fitted for this lesson."}</Prose>

<VisionDrawing />

<Prose>{"The TTT research line also explores adaptation for vision. In "}<a href={"https://yueatsprograms.github.io/ttt/home.html"}>{"Sun and colleagues' 2020 project"}</a>{", the visible test input supplies a self-supervised task such as predicting an applied image rotation. Shared features are updated using that auxiliary task before the main prediction, without revealing the main class label. It demonstrates why “learning at test time” need not mean looking at a test answer."}</Prose>

<Prose>{"Map the roles carefully: the observed image provides the auxiliary target; feature weights adapt; the classification head then predicts the withheld class. For an online stream, carrying state forward additionally assumes that consecutive inputs have a relationship worth exploiting. A sudden camera change could make that assumption less helpful. The natural investigation is to compare reset and carry-forward policies under a declared sequence of shifts, with the same starting model and without using class labels for adaptation."}</Prose>

<Prose>{"That application differs from our supervised rental replay and from a Titans key/value memory. Putting them next to each other helps isolate a general design question: "}<strong>{"what target is available under the task protocol at the moment a model updates, and how does improving that target help the task we care about?"}</strong>{""}</Prose>

<H3>{"Choose an approach by the work it must do"}</H3>

<Prose>{"For exact document provenance, an external retrieval system can retain text, source identifiers and dates. A fast-weight memory instead returns a learned compressed representation. For ordered streaming patterns, an adaptive state can incorporate each observation as it arrives. Recent attention helps address individual accessible positions. These approaches can be combined; “ordered input” is not a reason that retrieval is inherently impossible."}</Prose>

<Prose>{"Before choosing a design, define the question, target availability, necessary evidence, tolerated error, reset boundary, expected sequence lengths and resource budget. Then compare an existing simple baseline with the proposed method. An architecture diagram alone cannot determine which released system satisfies those requirements. This lesson does not infer unpublished product internals or make current checkpoint-availability claims from a research paper."}</Prose>

<H2>{"11. Diagnose the mechanism you actually ran"}</H2>

<Table caption={"11. Diagnose the mechanism you actually ran"} headings={["Observation","Useful next comparison","What it can distinguish"]} rows={[[<>{"High loss, tiny gradient"}</>,<>{"Inspect keys and parameter sensitivities; try the zero-key control"}</>,<>{"A mismatch can be large in output space yet hard to affect through the chosen parameters"}</>],[<>{"Weights change despite zero new gradient"}</>,<>{"Log old/new momentum and decay separately"}</>,<>{"Carrying an earlier update versus a new gradient-driven write"}</>],[<>{"Inner loss improves, task score worsens"}</>,<>{"Hold the sequence fixed and compare query/task outputs before and after writes"}</>,<>{"Fitting associations versus improving the outer task"}</>],[<>{"Reading in chunks changes outputs"}</>,<>{"Compare complete state carry and the gradient-anchor convention"}</>,<>{"Lost state versus a different algorithm"}</>],[<>{"A new request depends on an earlier one"}</>,<>{"Compare isolated initial states with deliberately shared state"}</>,<>{"An unintended cross-request dependency"}</>],[<>{"Larger magnitudes or nonfinite values"}</>,<>{"Inspect the first offending input, residual, gradient and update"}</>,<>{"Scale, update, data or arithmetic problems that deserve different repairs"}</>],[<>{"A forecast becomes perfect after adaptation"}</>,<>{"Check when the target first entered the computation"}</>,<>{"Forecasting versus scoring a fitted target"}</>]]} />

<Prose>{"Do not jump from a symptom to a unique cause. For example, reducing a rate may prevent an immediate numerical failure while leaving a target-leakage bug intact. A useful debugging record names the hypothesis, one controlled change, what was held fixed and the observation that would distinguish explanations."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"12. Practice: carry the idea to a changed case"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. An old association moves"}</H3>

<Prose>{"Start from "}<InlineMath>{"w=(2,-1)"}</InlineMath>{", write key "}<InlineMath>{"(1,2)"}</InlineMath>{" → value 3 using half-squared loss, rate 0.1 and no momentum/decay. Compute the new weights and the change in the answer to query "}<InlineMath>{"(2,1)"}</InlineMath>{". Verify the change once by direct readout and once by the overlap identity."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compute the prediction at the write key first. The query is a separate vector; use it only when calculating the old and new reads or the overlap."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The write prediction is "}<InlineMath>{"2-2=0"}</InlineMath>{", residual −3 and gradient "}<InlineMath>{"(-3,-6)"}</InlineMath>{". New weights are "}<InlineMath>{"(2.3,-0.4)"}</InlineMath>{". The query read changes from "}<InlineMath>{"4-1=3"}</InlineMath>{" to "}<InlineMath>{"4.6-0.4=4.2"}</InlineMath>{", an increase of 1.2. The overlap is "}<InlineMath>{"(1,2)^\\top(2,1)=4"}</InlineMath>{", so "}<InlineMath>{"-0.1(-3)(4)=1.2"}</InlineMath>{" gives the same change. The key tells the memory what to fit; the query exposes a consequence elsewhere."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Is decay a reset?"}</H3>

<Prose>{"A colleague ends a document by setting momentum retention "}<InlineMath>{"\\eta=0"}</InlineMath>{" and decay "}<InlineMath>{"\\alpha=1"}</InlineMath>{" for one step, while that step still applies its new gradient. A three-weight memory has "}<InlineMath>{"w=(-1.5,0.4,2)"}</InlineMath>{", old momentum "}<InlineMath>{"S=(0.6,0,-0.2)"}</InlineMath>{", new gradient "}<InlineMath>{"g=(0.8,0,-0.4)"}</InlineMath>{" and rate 0.25. Compute the new momentum and weights. Does anything from the old document survive the step? Specify a true reset when the configured initial weights are (0.3, 0.3, 0.3)."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Calculate the momentum first, then the weight recurrence. Ask where the new gradient was evaluated."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"New momentum is "}<InlineMath>{"S'=0\\cdot S-0.25\\,g=(-0.2,0,0.1)"}</InlineMath>{" and the new weights are "}<InlineMath>{"w'=0\\cdot w+S'=(-0.2,0,0.1)"}</InlineMath>{". The old weights and old momentum are gone, but the gradient was computed at the old weights on the document’s last association, so the new weights are still shaped by the old document; its recent rows, convolution history and position also remain. A true reset sets the weights to (0.3, 0.3, 0.3), the momentum to zero, empties the recent rows, clears the convolution history and resets the position and chunk anchor, with no write from the old document."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Change the chunk rule"}</H3>

<Prose>{"Use a scalar memory with read M(k) = wk, initial weight 0.5, both keys equal to 2, targets 3 then −1, rate 0.1 and no momentum or decay. Calculate the final weight with current-state gradients and with both gradients at the starting anchor. What happens if the chunk size is 1?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The first step agrees. The gradient is the residual times the key, not the residual alone. For the second gradient, write down the weight at which the residual is evaluated."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The first read is 1, residual −2 and gradient "}<InlineMath>{"-2\\cdot2=-4"}</InlineMath>{", giving 0.9. Sequentially the second read is 1.8, residual 2.8 and gradient 5.6, giving "}<InlineMath>{"0.9-0.1(5.6)=0.34"}</InlineMath>{". With the anchor 0.5, the second read is 1, residual 2 and gradient 4, giving "}<InlineMath>{"0.9-0.1(4)=0.5"}</InlineMath>{". Chunk size 1 refreshes the anchor before each gradient and yields 0.34. Both methods received the same observations; their descent directions differed."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Judge the rental result"}</H3>

<Prose>{"On the assessment window, compare seed 7’s adaptive network with the previous-day baseline twice: once by MAE and once by RMSE, using the complete result table in §7. Do the two measures agree? Explain what the difference says about the errors, and design a new comparison that could justify a more expensive predictor without reusing the same assessment interval for unlimited model selection."}</Prose>

<details><summary>Hint</summary>

<Prose>{"RMSE squares each error before averaging. Decide the criterion before looking for a winner."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"By MAE, the adaptive network’s 867.34 is above the previous-day baseline’s 843.81, so the baseline wins. By RMSE, the adaptive 1220.14 is just below the baseline’s 1222.25. RMSE gives large misses more weight: the adaptive network makes larger typical errors but fewer very large ones. A difference of about 2 rentals in RMSE is small next to the spread between seeds (adaptive RMSE 1152.38 to 1220.14), so neither measure gives a decisive win. Choose the criterion first. A follow-up could predeclare a later dated holdout, choose features and rates on earlier rolling development intervals, and compare the locked procedure’s MAE, RMSE, large-error behavior and compute cost on the later interval. The data end in 2012, so a genuinely later real holdout would require additional data or an explicitly redesigned study; it cannot be invented by relabeling the already inspected results."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Learn the write rate"}</H3>

<Prose>{"Start with scalar weight 0. Write key 1 → value 2 with rate "}<InlineMath>{"\\theta"}</InlineMath>{", then query at 2 with outer target 3. Derive the outer loss and its rate derivative. Evaluate them at "}<InlineMath>{"\\theta=0.5"}</InlineMath>{"."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Express the new weight as a function of the rate before substituting the number. Otherwise you can accidentally discard the dependency you need to differentiate."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Inner gradient −2 gives "}<InlineMath>{"w'=2\\theta"}</InlineMath>{"; query output is "}<InlineMath>{"4\\theta"}</InlineMath>{". Outer loss is "}<InlineMath>{"\\tfrac12(4\\theta-3)^2"}</InlineMath>{", derivative "}<InlineMath>{"4(4\\theta-3)"}</InlineMath>{". At 0.5, prediction 2, loss 0.5 and derivative −4. A small increase in the write rate decreases this outer loss locally. A program that detaches the updated weight before computing the outer objective would lose this rate path."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A serving-state calculation"}</H3>

<Prose>{"A hypothetical bias-free memory has dimensions 512→128→512. Its weights and momentum are float32. There are 12 memory layers and 8 independent requests. Calculate their combined payload, then name at least three missing categories before declaring whether the system fits on a device."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Count two weight matrices, a momentum copy, bytes per entry, layers and requests. Divide by "}<InlineMath>{"2^{20}"}</InlineMath>{" for MiB."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Each layer/request has "}<InlineMath>{"2(512)(128)=131072"}</InlineMath>{" weights. Weights plus momentum take "}<InlineMath>{"131072\\times2\\times4=1048576"}</InlineMath>{" bytes, exactly 1 MiB. Across 12 layers and 8 requests this is 96 MiB. Missing categories include shared base-model weights, attention K/V, convolution and position/chunk state, temporary workspace, and training activations if doing an outer training pass. Dtypes can differ between categories, so use the actual ones in a complete calculation."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Explain a delayed reversal"}</H3>

<Prose>{"Momentum is at its steady state −1 under constant gradient 4, rate 0.05 and retention 0.8. The gradient becomes −1. After how many steps does momentum first become positive? Why is that different from reaching its new steady state?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Find the new steady state first. Then solve the recurrence for the distance from that value."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The new steady state solves "}<InlineMath>{"S=0.8S+0.05"}</InlineMath>{", so it is 0.25. After n new steps, "}<InlineMath>{"S_n=0.25-1.25\\cdot0.8^n"}</InlineMath>{". It becomes positive when "}<InlineMath>{"0.8^n<0.2"}</InlineMath>{", first at n = 8 ("}<InlineMath>{"0.8^7\\approx0.210"}</InlineMath>{", "}<InlineMath>{"0.8^8\\approx0.168"}</InlineMath>{"). The distance to the new steady state is "}<InlineMath>{"1.25\\cdot0.8^n"}</InlineMath>{"; it approaches zero asymptotically and requires a declared tolerance for an approximate stopping time. A timescale such as "}<InlineMath>{"1/(1-0.8)=5"}</InlineMath>{" is not the exact sign-reversal answer."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Repair a plausible architecture explanation"}</H3>

<Prose>{"A six-token stream is processed in two chunks of three, positions 1–3 and 4–6, with a memory that writes after each chunk. An engineer reports that the output at position 3 changes when only token 5 changes, and concludes that the attention mask is wrong. Name at least three other implementation choices that could produce this dependency, and design one check that tells them apart."}</Prose>

<details><summary>Hint</summary>

<Prose>{"List every path by which token 5 could reach a computation at position 3: through the memory, through rows added to the context, through features computed before the memory, and through statistics."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Position 3 must not depend on any token after it, whatever the chunking. Possible causes besides the mask: the reads for chunk 1 were taken from the memory after the chunk-2 write (the final state) instead of the state prescribed for position 3; a MAC-style retrieval prefix for chunk 1 was queried with tokens from chunk 2; a short convolution in the q/k/v branch is centred or padded on the right instead of causal, so position 3’s key mixes in later tokens; or a normalization uses statistics over the whole sequence. A check that separates them: perturb token 5 and record, for position 3, the first intermediate quantity that changes — the convolution output, the memory version used for the read, the retrieved rows, or the normalized key. Fixing the mask cannot repair any of the other paths."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Reverse the nonlinear target"}</H3>

<Prose>{"Use §4’s fixed parameter tuple with the key (2, 1), target −1 and rate .1. Compute the read, every nonzero gradient and parameter update, then read that key again. Explain why setting the key to zero would not generally eliminate the output-bias update. Verify the same calculation through the manual and functional-module routes."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Start with the forward read: unlike the key in §4, this key gives the first hidden unit a nonzero preactivation, so SiLU′ is not .5 and W₂ now receives a gradient."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The preactivation is "}<InlineMath>{"z_1=2-1=1"}</InlineMath>{", so "}<InlineMath>{"h_1=\\sigma(1)\\approx0.731059"}</InlineMath>{" and the read is "}<InlineMath>{"2h_1\\approx1.462117"}</InlineMath>{"; the residual is about 2.462117. Output-bias gradient 2.462117; W₂ gradient "}<InlineMath>{"r\\,h\\approx(1.799952,0,0)"}</InlineMath>{". Hidden credit "}<InlineMath>{"2r\\approx4.924234"}</InlineMath>{" times "}<InlineMath>{"\\operatorname{SiLU}'(1)\\approx0.927671"}</InlineMath>{" gives first-unit bias gradient about 4.568067 and first W₁ row gradient about (9.136134, 4.568067); units 2 and 3 receive zero credit because their W₂ entries are 0. Rate .1 gives first W₁ row (0.086387, −1.456807), first b₁ −0.456807, W₂ (1.820005, 0, 0) and b₂ −0.246212. Then "}<InlineMath>{"z_1\\approx-1.740840"}</InlineMath>{", "}<InlineMath>{"h_1\\approx-0.259744"}</InlineMath>{" and the read is about −0.718947: one write moves it most of the way from 1.462 toward −1. The output-bias sensitivity is 1 at any key, so a nonzero residual updates that bias even at a zero key. Both routes must use the same half-loss and arrays before comparing."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Transfer the window objective"}</H3>

<Prose>{"Use scalar w = 0, two already available keys both equal to 1, targets 3 and 7, and rate .12. Compare the mean half-loss window step with latest-only. What additional state and evaluation would you need before claiming better recall?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Average gradients, not final weights from two independent runs. Keep the loss reduction and rate together."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The window gradient is "}<InlineMath>{"(-3-7)/2=-5"}</InlineMath>{", giving new weight .6. Latest-only gradient −7 gives .84. The window requires keeping its permitted associations or an equivalent sufficient computation; its cost depends on the chosen memory, features and optimizer. A later queried-task comparison needs a fixed causal protocol, held-out cases, a suitable retrieval or generation metric and the same resource accounting. Neither this final scalar nor its smaller association loss demonstrates better future recall."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Ready to move on?"}</H2>

<Prose>{"Explain where the three memories store information; perform a write and predict a changed query; distinguish loss, gradient and actual update; identify the inner and outer targets; and justify when a target becomes available. Then reproduce one controlled state comparison and interpret a real result against its simple baseline. These are stronger signs of understanding than remembering the three architecture abbreviations."}</Prose>

<Prose>{"Continue to "}<a href={"/learn/path/full-curriculum/mini-batches-training-loops-gradient-accumulation?module=deep-learning-fundamentals"}>{"Mini-Batches, Training Loops & Gradient Accumulation"}</a>{". It follows this topic in the module and turns the distinction between computing gradients and applying updates into a complete practical loop. The following diagnostics lesson then teaches how to test that loop's behavior."}</Prose></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"References and another way to learn it"}</H2>

<H3>{"Two foundations and a runnable bridge"}</H3>

<Prose>{""}<a href={"https://www.deeplearningbook.org/contents/optimization.html"}>{"Deep Learning, chapters 4 and 8"}</a>{", Goodfellow, Bengio and Courville, explains numerical sensitivity and gradient-based optimization. Use it to separate the residual, local derivative and step length from the memory interpretation. "}<a href={"https://d2l.ai/chapter_optimization/momentum.html"}>{"Dive into Deep Learning: momentum"}</a>{" expands velocity as a decaying sum of earlier gradients; translate its velocity convention into our signed increment S before comparing. Its "}<a href={"https://d2l.ai/chapter_attention-mechanisms-and-transformers/queries-keys-values.html"}>{"query/key/value treatment"}</a>{" explains the addressable weighted-value route alongside the compressed parameter route here."}</Prose>

<Prose>{"The "}<a href={"https://github.com/test-time-training/ttt-lm-pytorch"}>{"official TTT PyTorch implementation"}</a>{", especially ttt.py’s TTTCache and TTTMLP, is a concrete next implementation to read. It carries fast state, convolution history, sequence offset and mini-batch state; its LN/GELU objectives and cache/update policy differ from this SiLU half-loss cell. The runnable bridge here is the official TTT implementation; third-party Titans implementations have their own provenance and are not treated as official Titans checkpoints. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.func.functional_call.html"}>{"functional_call’s versioned API"}</a>{" explains how parameter mappings are passed in and its mutation caveats used by the ordinary module route."}</Prose>

<H3>{"Download the exact programs, data and protocol"}</H3>

<TitansFlowDownloads />

<Prose>{"The complete instructional programs are shown in the sections where their mechanisms are taught. The file list also includes check_results.py, which re-checks the saved results and the arithmetic of the constructed examples. The rental CSV is UCI Bike Sharing, CC BY 4.0; keep its source description, provenance and hash when reproducing. The saved fits and results record the date and software environment of the experiment."}</Prose>

<H3>{"Primary papers and further formats"}</H3>

<ul><li>{""}<a href={"https://arxiv.org/html/2501.00663v1"}>{"Behrouz, Zhong and Mirrokni: Titans"}</a>{". Primary paper; begin with §§ 3.1 and 4 after the hand example, then read § 3.2 and Appendix C for update conventions. Continue to the experiment sections to see how the mechanisms were evaluated. Mathematical notation sometimes compresses implementation details; use the timing distinctions in this lesson when translating it to code."}</li><li>{""}<a href={"https://arxiv.org/html/2407.04620v1"}>{"Sun and colleagues: Learning to (Learn at Test Time)"}</a>{". Primary paper with a helpful alternative inner/outer-loop explanation and mini-batch derivation. Read §§ 2.1–2.4 after § 6 here. Its mechanism, training-view and chunk sections extend the local examples here; the full language-model experiments require their separate reproduction setup."}</li><li>{""}<a href={"https://research.google/blog/titans-miras-helping-ai-have-long-term-memory/"}>{"Google Research: Titans + MIRAS"}</a>{". An illustrated article by the researchers, dated 4 December 2025, for revisiting the high-level design choices. Use its illustrations to reconnect the design choices to the memory components. Read the precise paper equations for the update rather than interpreting every everyday “surprise” example literally."}</li><li>{""}<a href={"https://yueatsprograms.github.io/ttt/home.html"}>{"Sun and colleagues' 2020 TTT project and companion explanation"}</a>{", with its "}<a href={"https://www.youtube.com/watch?v=NbuWxmMco30"}>{"ICML talk"}</a>{". A video alternative about test-time self-supervision and distribution shifts, not a Titans tutorial. Use the project introduction and method for the equations; the linked talk provides a separate video route without a timestamp guide. Useful after the target-availability discussion in § 7."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.autograd.grad.html"}>{"PyTorch autograd.grad"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.no_grad.html"}>{"no_grad"}</a>{". Versioned API references for implementing the two graph-lifetime modes in § 6. Compare the create_graph and no_grad semantics with the programs here and the versions they were run with."}</li><li>{""}<a href={"https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset"}>{"UCI Bike Sharing"}</a>{", Hadi Fanaee-T, 2013, "}<a href={"https://doi.org/10.24432/C5W894"}>{"DOI 10.24432/C5W894"}</a>{". Dataset and descriptive context for the real application. Use the downloadable daily CSV and provenance to reproduce this lesson's exact data input."}</li></ul>

<Prose>{"The rental experiment was run on 13 September 2026. The programs contain the complete experiment and write its result files; the labs on this page use the same update equations and replay the saved fits."}</Prose></section>
  </div></TitansFlowProvider>,
};
