// State Space Models: S4 and the Mamba family.
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import StateTable from '../../components/lesson-labs/StateSpaceTable.jsx';
import { StateSpaceProgram, StateSpaceExcerpt } from '../../components/lesson-labs/StateSpaceLabs.jsx';
import { RealTrajectoriesFigure } from '../../components/lesson-labs/StateSpaceFigures.jsx';
import { StateMemoryRatesDrawing, StatePolynomialDrawing } from '../../components/lesson-labs/StateSpaceMemoryFigures.jsx';
import { StateRetentionFlow, StatePathsFlow, StateHeldFlow, StateImpulseFlow, StateSystemInputFlow, StateSystemFlow, StateRotationFlow, StateSelectionEventFlow, StateSelectionGateFlow, StateSelectionFlow, StateSelectionInitialFlow, StateSSDStepFlow, StateSSDEditFlow, StateSSDChunkFlow, StateSSDBoundaryFlow, StateSSDMemoryFlow, StateSSDExtentFlow } from '../../components/lesson-labs/StateSpaceFlowLabs.jsx';
import { StateVectorDrawing, StateReachDrawing, StateIntegralDrawing, StateBlockExponentialDrawing, StateOutputRoutesDrawing, StateMatrixWriteDrawing } from '../../components/lesson-labs/StateSpaceDrawings.jsx';
import { StateFFTDrawings, StateTransientDrawing, StateConjugateDrawing, StateDPLRDrawing, StateWoodburyDrawing, StateFiniteKernelDrawing, StateVandermondeDrawing, StateShiftDrawing, StateGateInjectionDrawing } from '../../components/lesson-labs/StateSpaceStructureDrawings.jsx';
import { StateScanDrawing, StateCacheDrawing, StateLayerDrawing } from '../../components/lesson-labs/StateSpaceArchitectureDrawings.jsx';
import { StateMambaOneDrawing, StateMambaTwoDrawing } from '../../components/lesson-labs/StateSpaceBlockDrawings.jsx';
import { StateInjectionFlow, StateSSDInfluenceFlow } from '../../components/lesson-labs/StateSpaceFlowLabs.jsx';
import { StateTrajectoryFlow } from '../../components/lesson-labs/StateSpaceTrajectoryFlow.jsx';
import { StateDataRolesDrawing, StateClassifierDrawing, StateLossDrawing, StateLearnedModesDrawing } from '../../components/lesson-labs/StateSpaceLearningDrawings.jsx';
import { StateSharedMemoryDrawing, StateParityDrawing, StateMovingFrameDrawing, StateRankDrawing, StateMambaThreeDrawing, StateMambaThreeCacheDrawing, StateCacheSizeDrawing, StateQuadratureDrawing } from '../../components/lesson-labs/StateSpaceExtensionDrawings.jsx';
import { StateEndpointFlow, StateEulerFlow } from '../../components/lesson-labs/StateSpaceFlowLabs.jsx';
import { StateLearningCurves, StateLearningConfusionFlow } from '../../components/lesson-labs/StateSpaceLearningEvidence.jsx';
export default {
  title: 'State Space Models: S4 and the Mamba Family',
  readTime: '~95 min read + experiments and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neural-lesson state-space-lesson lesson-flow"><LessonIntro prerequisites="Basic recurrent updates and matrix products. Sampling, complex modes and the attention connection are explained locally." sections={[["1-give-the-next-reading-a-useful-memory", "1. Give the next reading a useful memory"], ["2-from-continuous-change-to-sampled-updates", "2. From continuous change to sampled updates"], ["3-one-operator-three-ways-to-compute-it", "3. One operator, three ways to compute it"], ["4-designing-a-memory-with-more-than-one-timescale", "4. Designing a memory with more than one timescale"], ["5-keep-the-event-ignore-the-distraction-mamba-s-selection", "5. Keep the event, ignore the distraction: Mamba’s selection"], ["6-mamba-2-and-state-space-duality", "6. Mamba-2 and state-space duality"], ["7-make-the-state-useful-by-learning-from-real-movement", "7. Make the state useful by learning from real movement"], ["8-practical-choices-resource-counts-and-failures-worth-diagnosing", "8. Practical choices, resource counts and failures worth diagnosing"], ["implementation-pass-from-scratch-to-the-maintained-scan-and-block", "Implementation pass: from scratch to the maintained scan and block"], ["9-optional-extensions-s5-and-mamba-3", "9. Optional extensions: S5 and Mamba-3"], ["10-practice-explain-and-transfer", "10. Practice, explain and transfer"], ["references-and-other-ways-to-learn", "References and other ways to learn"]]}>How can a few changing numbers preserve useful information from a long stream? Build the memory step by step, then train it on real movement.</LessonIntro>
<Prose>{"A temperature sensor reports a deviation of 5, then 0, then 0. At the third reading, the newest value is zero—but a disturbance happened only two readings ago. How could a system retain evidence of that disturbance without saving an ever-growing list?"}</Prose>

<Prose>{"A "}<strong>{"state-space model"}</strong>{" keeps a small set of numbers and updates them whenever new data arrives. We will begin with one number you can calculate by hand, then build toward S4's structured memories and Mamba's content-dependent updates. Later, the same ideas become a complete trainable classifier for measured hand movements."}</Prose>

<Prose>{"In "}<a href={"/learn/path/full-curriculum/long-context-sequence-models-transformer-xl-griffin-perceiver?module=deep-learning-fundamentals"}>{"Long-Context Sequence Models"}</a>{", we compared explicit caches, recurrent memories and latent summaries. This lesson opens the recurrent memory: what do its numbers represent, what changes them, and what gets lost? You need basic matrix products and the idea of a recurrent update. Sampling, complex numbers and the attention connection are introduced locally."}</Prose>

<Prose opening="route"><strong>Follow one memory from its anatomy to a trained system.</strong> Start with the three sensor readings in §1. Sampling in §2 explains how elapsed time changes the same update; §3 follows each input's contribution through recurrence and convolution. The fading and rotating coordinates in §4 lead into visible deeper S4 derivations. Selection in §5 and matrix memory in §6 change one design choice at a time. In §7, train and inspect real movement models. §9 connects the same operations to S5 and Mamba-3.</Prose>

<Prose>{"To build things yourself, run the mechanism program in §7, work through the implementation pass after §8, and try its coding task. Return to the deeper §2/§4 branches and §9 when you want to derive S4 or investigate newer family members. The practice section changes the examples so you can check whether you can transfer the ideas."}</Prose>

<Prose>{"The central question remains the same throughout: "}<strong>{"what should survive into the next step, and how can we compute that update well?"}</strong>{""}</Prose>

<H2>{"1. Give the next reading a useful memory"}</H2>

<Prose>{"For this teaching example, readings are deviations from a reference temperature in arbitrary units. A zero is an actual reading at the reference level; it does not mean “no observation.” We start with a memory value of zero."}</Prose>

<Prose>{"Several simple approaches are possible. Keeping only the latest reading uses little memory but immediately loses the disturbance. Keeping all readings preserves the history but its storage grows. Keeping a running sum and count is also compact and gives the average of the whole stream; however, a long early history can make that average slow to respond to a recent change. Different tasks can justify each choice."}</Prose>

<Prose>{"Here we want a summary that reacts to new readings while allowing older evidence to fade. Try this rule in words: "}<strong>{"keep 80% of the previous summary, then add 20% of the new reading"}</strong>{". These percentages are an illustrative design choice, not parameters fitted to a measured sensor."}</Prose>

<StateRetentionFlow />

<Prose>{"With 80% kept, the first update is 0×.8 + 5×.2 = 1. The next is 1×.8 + 0×.2 = .8; the third is .8×.8 + 0×.2 = .64. The disturbance's contribution persists even though each later reading is zero. Move retention toward zero to favor the latest measurement, or toward one to retain an existing summary longer. At exactly one, this particular rule stops accepting new information; starting at zero then stays zero."}</Prose>

<Prose>{"Now give the quantities names. Let uₜ mean the input at step t, hₜ the summary "}<strong>{"after"}</strong>{" processing it, and hₜ₋₁ the summary from the preceding step. The short subscript t is just an index in the ordered readings. Our rule becomes"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=0.8h_{t-1}+0.2u_t."}</MathBlock></div>

<Prose>{"The summary h is called the "}<strong>{"state"}</strong>{". A state is not necessarily a stored measurement: .64 mixes past observations according to the update rule. Reusing the previous state in the next update is a "}<strong>{"recurrence"}</strong>{". This is already a one-coordinate linear state-space model."}</Prose>

<H3>{"From one summary to several useful summaries"}</H3>

<Prose>{"One summary might track a fast change; another might retain a slower trend. A "}<strong>{"vector"}</strong>{" simply collects these summaries. A "}<strong>{"matrix"}</strong>{" specifies how the old summaries and current inputs contribute to the new ones. We will inspect fast/slow and rotating memories in §4. First, keep four jobs separate: advance the old state, write the input, read the new state, and optionally send some input directly to the output."}</Prose>

<Prose>How do the four jobs fit together? Keep the old state and current input separate as they enter the two sums.</Prose>
<StatePathsFlow />
<Prose>We deliberately change the numbers to expose every route: old state 1, new input 3. Advancing keeps .5×1=.5; writing adds 1×3=3. The first sum is the new state 3.5, which carries onward. Reading twice that state gives 7; the separate direct route adds .25×3=.75. The second sum gives output 7.75. Move either reporting multiplier: output changes while the state remains 3.5.</Prose>

<Prose>What changes when the state has two numbers? A table of multipliers is a matrix: the transition matrix A-bar advances old coordinates, the write matrix B-bar distributes the input, and the read row C combines the new coordinates. Follow each matrix as a separate operand into multiplication.</Prose>
<StateVectorDrawing />
<Prose>The old column is [1,2]. Its two-coordinate transition gives [.5,1.6]. Input 3 enters the separate write column [1,0], giving [3,0]. Add matching coordinates to get [3.5,1.6]. The read row [2,−1] returns 2×3.5−1×1.6=5.4. This example omits the direct route so the matrix products are easy to see; the scalar picture already showed where that route joins.</Prose>

<Prose>{"The same four jobs for vectors are"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=\\bar A h_{t-1}+\\bar B u_t,\\qquad y_t=Ch_t+Du_t."}</MathBlock></div>

<Prose>Here h has K state coordinates, u has H input channels and y has J output channels. A-bar is K×K, B-bar is K×H, C is J×K and D is J×H. In the two-coordinate drawing, K=2 and H=J=1. We reserve N for a batch's number of examples. Some linked papers and their programs use N for state size or B for batch: map those names to K and N respectively when reading their code.</Prose>

<Prose>{"Throughout this lesson, "}<strong>{"the state is updated before it is read"}</strong>{". The initial state is h₋₁. Other references use an output-before-update convention; their first kernel tap can differ by one index without the underlying idea being different."}</Prose>

<Prose>{"In the picture, the input contributes both to the new state and through the optional direct path. Those are distinct routes. Changing the readout C changes the reported output without changing the state update itself; changing Ā changes what the memory carries onward."}</Prose>

<Prose>{"A useful special case applies the same coefficients at every step. Doubling the input then doubles the zero-initial-state output, and adding two inputs adds their outputs. This is "}<strong>{"linearity"}</strong>{". Together with using the same rule at each position, it gives a "}<strong>{"linear time-invariant"}</strong>{" operator, abbreviated LTI. “Time-invariant” means the same input pattern is treated by the same rule wherever it appears, subject to the sequence boundary. Input-dependent matrices generally break linearity and prevent one fixed convolution kernel from representing the map. A nonlinear operator can still obey time-shift symmetry."}</Prose>

<Prose>{"State-space modeling is a broader term than this linear layer: nonlinear physical models and nonlinear state transitions also belong to the family. S4 and Mamba use particular structured linear-in-state updates inside learned nonlinear networks."}</Prose>

<H3>{"What this buys, and what it does not"}</H3>

<Prose>Can every coordinate receive input, and can every coordinate affect what we report? The zero connections in this picture remove both paths for the independent second coordinate.</Prose>
<StateReachDrawing />
<Prose>A zero write into an uncoupled coordinate makes it unreachable from the input: changing the input cannot create that part of memory. A zero read from an uncoupled coordinate makes it unobservable at the output: two states differing only there report the same value. Mixing through A-bar can open indirect paths, so a zero entry alone is not a general reachability or observability test. For a K-coordinate linear system, the columns of [B-bar,A-bar B-bar,…,A-bar<sup>K−1</sup>B-bar] describe reachable directions; the stacked rows C,C A-bar,…,C A-bar<sup>K−1</sup> describe what successive outputs can distinguish. Full rank K supplies the respective test.</Prose>

<Prose>{"A recurrent evaluation retains K state numbers, however long the preceding stream was. That does not mean it remembers every detail exactly. Distinct histories can yield the same finite representation. If a future task asks for an arbitrary old token verbatim, a compressed state can face a different tradeoff from an attention cache that explicitly retains token representations."}</Prose>

<Prose>{"The question is therefore: "}<strong>{"which information should the state preserve for the task?"}</strong>{" S4 supplies useful structured memory modes. Mamba allows the current content to affect what is written, retained and read."}</Prose>

<H2>{"2. From continuous change to sampled updates"}</H2>

<Prose>{"Suppose our memory moves gradually toward a reading held steady between observations. Waiting longer gives it more time to approach that reading. This raises a practical question: if measurements are a different time apart, should we still keep the same .8 of the previous state? A continuous-time construction gives a consistent way to answer."}</Prose>

<Prose>How far does the state move before the next reading? The curve follows a memory approaching a held input; the ring marks the chosen elapsed interval.</Prose>
<StateHeldFlow />
<Prose>The input stays at 1 while the state starts at zero and approaches it at rate 1 per time unit. One time unit gives .6321206. An old state would retain .3678794 of its initial value over the same interval. These two coefficients sum to one. “Continuous” means the state exists between readings; “discrete” means we keep only its values at the chosen sample times. The horizontal axis here is elapsed time, whereas §1's subscripts only counted readings.</Prose>

<H3>{"Name the continuous rule and its sampled version"}</H3>

<Prose>{"A continuous linear system writes"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{dh(t)}{dt}=Ah(t)+Bu(t),\\qquad y(t)=Ch(t)+Du(t)."}</MathBlock></div>

<Prose>{"A is now a rate-of-change matrix. If time is measured in seconds, its decay rates have inverse-second units. Ā instead describes one discrete step. Confusing these two matrices can silently change an entire model."}</Prose>

<Prose>Why does writing involve an integral rather than only the input at the endpoint? Each small piece of held input enters at its own time and then advances for the remaining part of the interval.</Prose>
<StateIntegralDrawing />
<Prose>Follow one contribution downward. An early write has nearly the whole interval left to evolve; a late write has little time. The drawing shows three representative pieces. The exact computation adds every infinitesimal piece, so constant input over an interval of length Δ gives</Prose>

<div className="neural-equation"><MathBlock>{"\\bar A=e^{\\Delta A},\\qquad \\bar B=\\int_0^\\Delta e^{sA}B\\,ds."}</MathBlock></div>

<Prose>{"Thus hₜ=Āhₜ₋₁+B̄uₜ describes the state at the end of that held-input interval. This is "}<strong>{"zero-order hold"}</strong>{", or ZOH: the input is held constant while the state evolves. Matrix exp is a matrix function, not elementwise exponentiation except for a diagonal matrix."}</Prose>

<Prose>{"For the scalar decay A=−1 and B=1,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\bar A=e^{-\\Delta},\\qquad \\bar B=1-e^{-\\Delta}."}</MathBlock></div>

<Prose>{"At Δ=ln 2, the old state and held input each receive weight .5. A longer interval permits more decay and more approach toward the held input. Changing Δ changes both terms, not just the forget factor. At this half-life interval, old state 2 and held input 10 give .5×2+.5×10=6: halfway from 2 toward 10. With A=−1, the .8/.2 rule from §1 corresponds to Δ=−ln(.8), about .2231 time units. The sensor example and the differential equation have now met at the same update."}</Prose>

<Prose>{""}<strong>{"Keep for the first pass:"}</strong>{" A is a rate, Ā is retention over a chosen interval, and B̄ accounts for what arrives during that interval. For sensors, Δ can be elapsed physical time. For token models, it is usually a learned internal parameter; tokens do not come with a physical clock implied by this notation."}</Prose>

<section data-lesson-teaching="" className="lesson-teaching-section">

<h3 className="lesson-teaching-section__title">Deeper implementation: singular systems and S4’s bilinear discretization</h3>

<Prose>{"This branch explains how to compute the coefficients robustly and why two legitimate discretizations produce different answers. You can continue to §3 once the rate-versus-step distinction is clear."}</Prose>

<H3>{"A singular matrix is a normal case"}</H3>

<Prose>{"One sometimes sees B̄=A⁻¹(exp(ΔA)−I)B. It is valid when A is invertible. An integrator has A=0, however, and is perfectly meaningful:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{dh}{dt}=u\\quad\\Longrightarrow\\quad h_t=h_{t-1}+\\Delta u_t."}</MathBlock></div>

<Prose>{"With Δ=.5, initial state 3 and inputs 2,−1, the states are 4 and 3.5. No inverse is needed."}</Prose>

<Prose>How do we compute both coefficients without dividing by a possibly singular rate matrix? Put the advance and write blocks into one larger matrix.</Prose>
<StateBlockExponentialDrawing />
<Prose>The upper left block advances state coordinates; the upper right block connects the held input. The extra input coordinates have zero rate, so they stay constant during integration. The exponential's upper blocks are A-bar and B-bar together:</Prose>

<div className="neural-equation"><MathBlock>{"\\exp\\left(\\Delta\\begin{bmatrix}A&B\\\\0&0\\end{bmatrix}\\right)=\\begin{bmatrix}\\bar A&\\bar B\\\\0&I\\end{bmatrix}."}</MathBlock></div>

<Prose>{"This works for the integrator and for coupled multidimensional systems. For very small scalar or diagonal arguments, expm1(z)=exp(z)−1 avoids subtracting two nearly equal floating-point numbers."}</Prose>

<H3>{"S4's original choice: the bilinear transform"}</H3>

<Prose>Where do two sampling rules sit for the same held input? The ring and solid curve follow the exact memory. The square and dashed curve follow the bilinear rule. Both start from zero with rate −1 and write coefficient 1.</Prose>
<StateHeldFlow comparison />

<Prose>{"The original S4 formulation uses the "}<strong>{"bilinear"}</strong>{", or trapezoidal, discretization:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\bar A=(I-\\Delta A/2)^{-1}(I+\\Delta A/2),\\quad \\bar B=(I-\\Delta A/2)^{-1}\\Delta B."}</MathBlock></div>

<Prose>{"In code, solve these linear systems instead of explicitly forming inverses. ZOH is exact for a held input; the bilinear rule is a different discretization with useful stability properties. For A=−1, B=1 and Δ=1, ZOH gives Ā≈.367879 and B̄≈.632121; bilinear gives 1/3 and 2/3. Both are legitimate choices. They are not numerically identical."}</Prose>


<Prose>At a short interval the square sits inside the ring; at a longer one they separate. Change the rate next: both curves move, because the rate belongs to the system, while the gap between them belongs to the sampling rule.</Prose>

<Prose>Implement the coefficient calculation before wrapping it in a neural layer. In <code>state-space-operators.py</code>, <code>held_discretize</code> forms the block exponential, while <code>bilinear_discretize</code> uses a linear solve. Both accept coupled matrices and preserve gradients through the coefficients. The state convention is column-vector mathematics, stored as batch rows in code.</Prose>
<StateSpaceExcerpt names={["held_discretize", "bilinear_discretize"]} filename="held-discretization-excerpt.py" title="The two explained coefficient calculations" />
<Prose>In the coefficient excerpt, the lower block holds input coordinates constant. The returned upper-left and upper-right slices are exactly the two blocks labelled in the preceding picture. A linear solve computes the bilinear coefficients without storing an inverse.</Prose>

<Prose>{"For continuous dynamics whose eigenvalues lie in the left half-plane, the bilinear map places the corresponding discrete eigenvalues inside the unit disk. It does not follow that every arbitrary learned parameterization or complete nonlinear network is automatically numerically well behaved."}</Prose>
<Prose>Can a simpler straight-line step preserve this decay? <strong>Forward Euler</strong> uses the slope at the start of the interval. Keep old state 1 and input zero to isolate its retained contribution.</Prose>
<StateEulerFlow />
<Prose>The advance multiplier is 1+ΔA. With A=−1 and Δ=3, Euler returns −2: it flips the sign and doubles the magnitude, while exact evolution retains exp(−3), about .049787. Repeating the Euler step amplifies this disturbance. Its rule is hₜ=hₜ₋₁+Δ(Ahₜ₋₁+Buₜ). For a negative scalar A, decay in magnitude requires |1+ΔA|&lt;1, or 0&lt;Δ&lt;−2/A. A stable continuous rate alone does not guarantee a stable numerical step.</Prose>

<Prose>{"The distinction matters for sensors with known sampling intervals. For token models, Δ is usually a learned internal quantity; there is no reason to call it elapsed physical time. Some modern sequence layers parameterize the discrete recurrence directly. Continuous-time language is one useful construction, not a requirement that every token model simulate a physical differential equation. "}<a href={"https://arxiv.org/pdf/2111.00396"}>{"S4, §2.2"}</a>{"."}</Prose>

</section>

<H2>{"3. One operator, three ways to compute it"}</H2>

<Prose>{"We can watch the state change one step at a time. Can we instead calculate the final answer by tracing what each input contributes? For a fixed linear rule, both views describe the same calculation."}</Prose>

<Prose>Can the same input travel through a column instead of through a stored state? Keep half of the old state, write the whole input, and read the state directly. The inputs are [2,0,1,0].</Prose>
<StateImpulseFlow />

<Prose>{"Starting from zero, these inputs produce [2,1,1.5,.75]. The first input leaves a trail [2,1,.5,.25]. The input 1, arriving at step 2, starts a new trail [1,.5] there. At step 2, .5 from the old input plus 1 from the new input gives 1.5."}</Prose>

<Prose>Follow one column downward: it is an input's fading trail. Add across a row: it is one output's total. The absent future cells have no legal path into that output. An isolated unit input is an <strong>impulse</strong>; its output trail is the <strong>impulse response</strong>, whose discrete weights are <strong>kernel taps</strong>. Summing overlapping trails is convolution. Nothing has been learned or approximated in changing this view.</Prose>

<H3>{"Derive the trail weights from the state rule"}</H3>

<Prose>{"Expand a fixed-matrix recurrence from zero initial state:"}</Prose>

<Prose>{"h₀=B̄u₀,   h₁=ĀB̄u₀+B̄u₁,   h₂=Ā²B̄u₀+ĀB̄u₁+B̄u₂."}</Prose>

<Prose>{"After applying C, the contribution of an input depends only on how many steps ago it arrived. Define the kernel taps"}</Prose>

<div className="neural-equation"><MathBlock>{"K_\\ell=C\\bar A^\\ell\\bar B,\\qquad \\ell=0,1,2,\\ldots"}</MathBlock></div>

<Prose>{"Then"}</Prose>

<div className="neural-equation"><MathBlock>{"y_t=\\sum_{j=0}^t K_{t-j}u_j+Du_t."}</MathBlock></div>

<Prose>{"This is a "}<strong>{"causal convolution"}</strong>{": “causal” means that output t uses only input t and earlier inputs, and a "}<strong>{"lag"}</strong>{" is how many steps have elapsed since an input arrived. In the little picture Ā=.5 and B̄=C=1, so the taps are exactly 1,.5,.25,.125. In a larger state, the product C Āˡ B̄ performs the same write → l advances → read journey."}</Prose>

<Prose>What if memory already existed before this sequence? The initial response and direct input must join the historical-input contribution as separate routes.</Prose>
<StateOutputRoutesDrawing />
<Prose>The stored initial state h₋₁ advances once before output zero, then once again before every following output. Its term is C A-bar<sup>t+1</sup> h₋₁. For initial state 8, retention .5 and no new inputs, outputs are 4,2,1. The strictly proper kernel describes writes from the new inputs, while D supplies current input directly; neither includes that initial response.</Prose>

<section data-lesson-teaching="" className="lesson-teaching-section">

<h3 className="lesson-teaching-section__title">Deeper connection: the continuous impulse response</h3>

<Prose>{"The discrete picture sums one contribution per input step. Its continuous counterpart integrates contributions over the times when they arrive. With initial state h(0), the output is"}</Prose>

<div className="neural-equation"><MathBlock>{"y(t)=Ce^{At}h(0)+\\int_0^t Ce^{A(t-s)}Bu(s)\\,ds+Du(t)."}</MathBlock></div>

<Prose>{"The strictly proper impulse response is g(t)=C exp(At)B. If you choose instead to include Dδ(t) in the impulse-response distribution, its convolution already supplies the direct path; do not add Du a second time."}</Prose>

</section>

<H3>{"A calculation you can reconcile by hand"}</H3>

<Prose>{"The next example keeps the input [2,0,1,0] but adds a second memory coordinate and a direct input path. The extra coordinate changes the kernel; it does not change what convolution means. Use two independent continuous modes with A=diag(−1,−2), B=[1,1]ᵀ, C=[1,−.5], D=.25 and Δ=ln 2. ZOH yields"}</Prose>

<Prose>{"Ā=diag(.5,.25), B̄=[.5,.375]ᵀ."}</Prose>

<Prose>Which inputs build output 2? Each row of the grid follows one input through time; the outlined column is the output.</Prose>
<StateSystemInputFlow />

<Prose>{"One input unit therefore adds, after 0, 1, 2 and 3 steps,"}</Prose>

<Prose>{"[.3125, .203125, .11328125, .0595703125]."}</Prose>

<Prose>{"For inputs [2,0,1,0] and zero initial state, the output is"}</Prose>

<Prose>{"[1.125, .40625, .7890625, .322265625]."}</Prose>

<Prose>{"Check the third output: 2×.11328125 + 1×.3125 + .25×1 = .7890625. Its three terms are the old input's remaining contribution, the current input's memory contribution and direct feedthrough."}</Prose>

<Prose>In the grid, read a row to follow one input through time; read a column to rebuild one output. Recurrence computes those same column sums from a stored state. So we can choose a convenient way to evaluate without choosing a different model.</Prose>

<Prose>{"The same result can be calculated in three ways:"}</Prose>

<StateTable caption="Three ways to evaluate one operator" headers={[<>{"Evaluation"}</>, <>{"Main operation"}</>, <>{"Useful setting"}</>]} rows={[[<>{"Recurrence"}</>, <>{"Update and retain state one step at a time"}</>, <>{"Streaming or autoregressive decoding"}</>], [<>{"Direct convolution"}</>, <>{"Sum lagged input contributions"}</>, <>{"Small transparent calculations"}</>], [<>{"FFT convolution"}</>, <>{"Transform input and kernel, multiply, inverse-transform"}</>, <>{"Full fixed-kernel sequences"}</>]]} />

<Prose>Can we add all the trails without visiting every input/output pair? The <strong>fast Fourier transform (FFT)</strong> converts a sequence into frequency coordinates, where convolution becomes multiplication. First see where its extra output tail must go.</Prose>
<StateFFTDrawings />
<Prose>The two padded rows enter separate transforms. Multiply matching frequency coordinates, then inverse-transform to the full linear output. Crop only after that operation. The dashed route shows the failure when a tail has no slot of its own. <a href="/learn/path/full-curriculum/complex-numbers-fourier-laplace-transforms?module=math-foundations">Fourier methods</a> derives the transform itself. With T inputs and L retained taps, choose a transform length at least T+L−1. Here K remains the state size; L is the kernel length.</Prose>

<Prose>{"The wraparound is easier to see with only three inputs. Let the input be [1,0,1] and the two kernel taps be [1,2]. Each input writes its own value now and twice that value one step later. Adding those trails gives the full linear convolution [1,2,1,2]."}</Prose>

<StateTable caption="Where each contribution lands" headers={[<>{"Time"}</>, <>{"Linear contribution"}</>, <>{"Slot in length-3 circle"}</>]} rows={[[<>{"0"}</>, <>{"1"}</>, <>{"0"}</>], [<>{"1"}</>, <>{"2"}</>, <>{"1"}</>], [<>{"2"}</>, <>{"1"}</>, <>{"2"}</>], [<>{"3"}</>, <>{"2"}</>, <>{"0"}</>]]} />

<Prose>{"On a three-slot circle, the final 2 lands back in slot 0. The result becomes [3,2,1], whereas the first three causal outputs should be [1,2,1]. The erroneous first output now includes a contribution from the last input: a causality error, not merely a small numerical discrepancy. Padding to length four gives the tail its own slot; truncate only "}<strong>{"after"}</strong>{" the convolution. This tiny construction explains the T+L−1 rule before the program applies it to a long learned kernel."}</Prose>

<Prose>A dense K×K transition costs O(K²) per recurrent step. A diagonal one costs O(K). Naively forming T diagonal-mode taps costs O(KT), followed by O(T log T) FFT work for a scalar channel. Channel projections add their own costs. S4's structured algorithm addresses kernel construction as well; “uses an FFT” does not account for every operation.</Prose>

<Prose>How does the recurrent view store these same quantities? The input array is N×T×H, state is N×K, and output is N×T×J. Each batch row stores a column state transposed; multiplying a matrix by its column view implements the equation. Initial memory and direct input remain explicit.</Prose>
<StateSpaceExcerpt names={["linear_recurrent"]} filename="linear-recurrence-excerpt.py" title="The explained update-before-read recurrence" />

<H3>{"Investigation: change a system, then compare its calculations"}</H3>

<Prose>Which parts of the system can reach which outputs? The drawing shows the inputs, both memory numbers, what one input unit adds at each delay, and the outputs. Position −1 is the memory before the first input.</Prose>
<StateSystemFlow id="ssm-system" label="Which parts of the system reach which outputs?" parts={['inputs', 'initial', 'read', 'direct', 'length']} />

<Prose>Change only the last input: earlier outputs stay fixed. Change the starting memory: now every output can move. Set both read coefficients to 0 and Direct D to 1: the outputs copy the inputs. Add a zero input under Length: earlier outputs stay put, and memory still advances.</Prose>

<Prose>A convolution must add the response to the starting memory. Leaving it out makes the calculations disagree, although the model is the same.</Prose>

<H2>{"4. Designing a memory with more than one timescale"}</H2>

<Prose>{"Our first memory mixed everything into one number. Suppose a signal contains a sudden disturbance on top of a slowly drifting background. A fast-changing summary can follow the disturbance; a slow-changing summary can keep the background. Keeping both gives a later readout more useful information than forcing one smoothing rate to do both jobs."}</Prose>

<Prose>{"Call one independently evolving pattern a "}<strong>{"mode"}</strong>{". For now, a mode is simply one state coordinate that repeatedly multiplies its retained contribution by the same number. Feed three such coordinates the same unit impulse and look at their trails before comparing formulas."}</Prose>

<StateMemoryRatesDrawing />

<Prose>{"Follow the .2 curve: almost nothing remains after a few updates. The .99 curve changes little over that same interval. These are different views of the same past event, available simultaneously to the readout. A learned readout can add or subtract them to respond to changes rather than only to a level."}</Prose>

<Prose>{"A mode with discrete decay .99 retains information much longer than one with decay .2. After k empty updates, a contribution is multiplied by aᵏ. For 0<a<1, its half-life is ln(.5)/ln(a) steps. Half-life describes one mode's attenuation, not the guaranteed recall span of an entire trained network."}</Prose>

<Prose>{"Several real decays provide several smoothing rates. But decay alone moves a positive contribution toward zero without changing its sign. Repeated back-and-forth motion calls for a different pattern: keep two coordinates that rotate together. As the direction changes, either coordinate can switch sign; shrinking the pair gradually forgets an old oscillation."}</Prose>

<StateRotationFlow />

<Prose>Start at the old point (1,0) and follow the turn to the new point, which is slightly closer to the centre. A <strong>phase</strong> is the position around the turn; a <strong>frequency</strong> says how quickly the angle advances. Such modes respond differently to patterns that repeat at different rates. One continuous rule that produces this pair is</Prose>

<div className="neural-equation"><MathBlock>{"A=\\begin{bmatrix}-.2&-2\\\\2&-.2\\end{bmatrix}."}</MathBlock></div>

<Prose>{"With no input, its state rotates at 2 radians per time unit while its radius decays as e"}<sup>{"−.2t"}</sup>{". At Δ=.25, each step rotates by .5 radians and shrinks the radius by e"}<sup>{"−.05"}</sup>{". The state does not merely get “older”; its direction changes."}</Prose>

<Prose>Does a stable-looking rate guarantee that every state shrinks at every step? Coupling can initially amplify a state even when both eigenvalues decay.</Prose>
<StateTransientDrawing />
<Prose>The old vector [0,1] becomes [4,.5], whose length is √16.25≈4.0311 instead of 1. Both eigenvalues are .5. They describe asymptotic mode decay, while the off-diagonal 4 temporarily mixes a large second-coordinate contribution into the first. This is <strong>transient growth</strong> in a nonnormal matrix: the matrix and its transpose do not commute. A stable spectral radius is therefore not a bound on every intermediate norm or gradient.</Prose>

<Prose>Compare fading modes next. Change one continuous rate and only that mode’s trail bends. Change the interval and both trails change, because both modes are sampled at the same times. A write coefficient changes what enters memory; a read coefficient only changes the report.</Prose>
<StateSystemFlow id="ssm-modes" label="Which part of a two-mode memory does each setting move?" parts={['rates', 'interval', 'write', 'read']} />
<Prose>Set one rate to 0: that mode becomes an integrator, which adds up its writes and never decays.</Prose>

<H3>{"A small diagonal state-space layer"}</H3>

<Prose>{"The rotating pair can be stored either as two real numbers or as one complex number x+iy. Multiplication by a complex coefficient rotates and scales that pair; it is compact notation for an operation we have already drawn. A "}<strong>{"diagonal"}</strong>{" collection evolves each mode separately, then combines their readouts. A diagonal model can use complex-valued modes aₙ=−exp(αₙ)+iωₙ. The negative real part provides decaying continuous modes; ω controls rotation. For a real input and a real output, include conjugate pairs. One stored half of each pair contributes"}</Prose>

<StateConjugateDrawing />
<Prose>Here one stored coordinate is 3−i and its read coefficient is 1+2i. Multiplication gives 5+5i; the conjugate partner gives 5−5i. Their imaginary parts cancel, leaving 10. Writing the pair as twice the real part of one product gives</Prose>
<div className="neural-equation"><MathBlock>{"2\\operatorname{Re}(c_nh_n)"}</MathBlock></div>

<Prose>{"to the readout. The factor 2 and real part are part of the model, not cosmetic plotting choices."}</Prose>

<Prose>Where does a diagonal mode appear in the kernel? Each coordinate generates its own sequence of powers, multiplied by its own write/read factor.</Prose>
<StateVandermondeDrawing />
<Prose>The first row retains half at every lag; the second retains a quarter. Multiply row n by CₙB-barₙ, then sum each column. This is the scalar formula Kₗ=ΣₙCₙaₙˡB-barₙ. The array of powers is a <strong>Vandermonde matrix</strong>. A diagonal simplification removes dense mixing, but choosing useful decays and frequencies still matters: a bank whose modes all disappear immediately cannot represent a long history.</Prose>

<Prose>{"Our small training program stores four complex modes per channel and their implicit conjugates. It learns decay, frequency, step size, complex readout and a direct skip; it fixes the continuous B to 1 and calculates its discrete B̄ exactly. It evaluates the temporal operation both recurrently and through a generated convolution kernel."}</Prose>

<Prose>{"This is an "}<strong>{"S4D-style teaching layer"}</strong>{" with an explicitly chosen linear-frequency initialization. It is not a full implementation of S4's diagonal-plus-low-rank kernel algorithm. "}<a href={"https://arxiv.org/pdf/2206.11893"}>{"S4D, §§3–4"}</a>{"."}</Prose>

<H3>{"Return visit: why S4 chooses structured memories"}</H3>

<Prose>{"The core takeaway is that a trainable bank of fading and rotating patterns can summarize different parts of a signal's history. You can now continue to §5, where the next input changes the memory rule itself. The branch below answers a harder design question: can the state coordinates be chosen to reconstruct the shape of the past, and can that structured system still be computed efficiently?"}</Prose>

<section data-lesson-teaching="" className="lesson-teaching-section">

<h3 className="lesson-teaching-section__title">Deeper derivation: polynomial memory, HiPPO and S4’s structured kernel</h3>

<H3>{"Give a memory coordinate a precise meaning"}</H3>

<Prose>{"Imagine retaining a level and a trend instead of retaining raw samples. Those two numbers reconstruct any straight-line history exactly, while more complicated histories need additional shapes. HiPPO turns this reconstruction question into an online update. The remaining derivation makes the approximation criterion explicit; it is not needed to operate the core labs."}</Prose>

<Prose>What does “level and trend” actually reconstruct? The curves show two basis shapes and their weighted sum on the same history interval.</Prose>
<StatePolynomialDrawing />
<Prose>In the basis plot, the constant basis is 1 and the tilted basis is √3(s−1), for the particular interval [0,2]. They are <strong>orthonormal</strong> under averaging ds/2: each has squared average 1 and their product averages to zero. In the history plot, level alone returns the flat line 1; adding the trend returns the line s. For a general observed interval [0,t], the corresponding two shapes are 1 and √3(2s/t−1), and averaging uses ds/t.</Prose>

<Prose>{"A coefficient is the weighted inner product cₙ=integral from 0 to t of f(s)pₙ(s) ds/t. Multiplying the history by a basis function and averaging extracts how strongly that shape is present. For f(s)=s, integrate s/t for the first coefficient and s√3(2s/t−1)/t for the second. The results are"}</Prose>

<Prose>{"c₀=t/2,  c₁=t√3/6."}</Prose>

<Prose>{"At t=2, the coefficients are 1 and √3/3. Reconstructing c₀+c₁√3(s−1) gives s exactly because a linear function lies in the span of these two basis functions."}</Prose>

<Prose>{"The first coefficient represents a level; the second represents a trend. Higher-degree coefficients retain more detailed shape. This is a concrete meaning of “memory basis.”"}</Prose>


<Prose>{"HiPPO derives online coefficient updates for particular history-weighting measures. For the scaled Legendre construction, the exact growing-interval dynamics have the form"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{dc}{dt}=-\\frac{A_+c}{t}+\\frac{B_+f(t)}{t},"}</MathBlock></div>

<Prose>{"where, with indices n,k starting at zero,"}</Prose>

<Prose>{"(A₊)ₙₖ = √((2n+1)(2k+1)) if n>k;   (A₊)ₙₙ = n+1;   (A₊)ₙₖ = 0 if n<k;   (B₊)ₙ = √(2n+1)."}</Prose>

<Prose>{"The 1/t factors matter. A fixed LTI S4 initialization inspired by this matrix is not literally the same as the time-varying projection over an ever-growing interval. “Optimal” in the projection result means optimal approximation in the specified basis and weighted squared-error criterion, not universally optimal memory for every task. "}<a href={"https://arxiv.org/pdf/2008.07669"}>{"HiPPO, §§2–3"}</a>{"."}</Prose>

<H3>{"Preserve that memory structure without expensive dense work"}</H3>

<Prose>{"The projection tells us what to remember. S4 also has to make its long kernel practical to compute. A completely dense state update would mix every coordinate with every other coordinate. The key is to represent the desired dynamics as an easy part plus a small correction, retaining both rather than discarding the correction."}</Prose>

<Prose>How can the triangular memory change coordinates without losing its coupling? Add one outer-product correction, diagonalize that corrected part, and retain the correction separately.</Prose>
<StateDPLRDrawing />
<Prose>The first grid is A=−A₊ at three coordinates; the second is p pᵀ with pₙ=√(n+.5). Add them entry by entry. The resulting <strong>normal matrix</strong> commutes with its conjugate transpose; its symmetric part here is −I/2. It has an orthonormal eigenbasis, unlike the potentially ill-conditioned eigenvectors of the original triangular matrix. A <strong>unitary</strong> coordinate change U preserves lengths; U* is its conjugate transpose. In the new coordinates, the normal part is diagonal Λ. The original dynamics are still Λ−(U*p)(U*p)*: changing coordinates did not delete the rank-one correction.</Prose>

<Prose>{"This is "}<strong>{"diagonal plus low rank"}</strong>{", or DPLR. It avoids treating a poorly conditioned eigenvector decomposition of the original nonnormal triangular matrix as numerically harmless."}</Prose>


<Prose>What turns a structured solve into a finite sequence of taps? Treat the tap list as coefficients of a polynomial, sample that polynomial around a circle, then transform back.</Prose>
<StateFiniteKernelDrawing />
<Prose>The coefficient row contains exactly L taps. Its <strong>generating polynomial</strong> is G<sub>L</sub>(z)=Σₗ₌₀<sup>L−1</sup>Kₗzˡ. At L equally spaced Fourier points, these evaluations are the discrete Fourier transform of that tap row, so an inverse transform recovers it. L is an integer sequence length; a superscript L below is a power, while a superscript ⊤ elsewhere denotes transpose. Summing the finite matrix geometric series gives</Prose>

<div className="neural-equation"><MathBlock>{"G_L(z)=C\\{I-(z\\bar A)^L\\}(I-z\\bar A)^{-1}\\bar B."}</MathBlock></div>

<Prose>This inverse expression applies where the inverse exists; the original finite polynomial still has a value at every z. At Fourier points zᴸ=1, define the <strong>length-adjusted read</strong> C-tilde=C(I−A-barᴸ). Then G<sub>L</sub>(z)=C-tilde (I−z A-bar)⁻¹ B-bar. Physical C reads the state; C-tilde constructs the finite kernel. A checkpoint that directly learns C-tilde needs the matching conversion for recurrent decoding. Treating it as physical C changes the model.</Prose>
<Prose>Under the bilinear sampling rule, set E=I−Δ A/2 and F=I+Δ A/2. Then A-bar=E⁻¹F, B-bar=E⁻¹ΔB. Substitute these into I−z A-bar: multiplying out cancels E and leaves (1−z)I−(Δ/2)(1+z)A. For z≠−1, this is a scaled continuous-system solve at s(z)=2(1−z)/(Δ(1+z)):</Prose>
<div className="neural-equation"><MathBlock>{"G_L(z)=\\frac{2}{1+z}\\widetilde C\\{s(z)I-A\\}^{-1}B,\\qquad s(z)=\\frac{2}{\\Delta}\\frac{1-z}{1+z}."}</MathBlock></div>
<Prose>An even L includes z=−1. The expression through s appears singular there, but the original denominator is 2I, so its finite value is G<sub>L</sub>(−1)=(Δ/2) C-tilde B. Compute that value directly rather than inserting an arbitrary small denominator or discarding the frequency.</Prose>

<Prose>How do we solve at each frequency while retaining the low-rank coupling? The small real example subtracts a rank-one correction from an easy diagonal inverse.</Prose>
<StateWoodburyDrawing />
<Prose>Take Λ=diag(−1,−2), p=q=[1,1] and s=0. The full solve matrix is [2,1;1,3]. The diagonal reciprocal R₀ is [1,0;0,.5]. Its scalar correction denominator is 1+1+.5=2.5. The correction grid is [.4,.2;.2,.1]; subtract it to obtain [.6,−.2;−.2,.4]. Applying that inverse to [1,0] gives [.6,−.2], whereas dropping the correction incorrectly gives [1,0]. For general complex coordinates, the star denotes conjugate transpose and R₀(s)=diag(1/(s−λₙ)). The same <strong>Woodbury identity</strong> gives</Prose>

<div className="neural-equation"><MathBlock>{"(sI-A)^{-1}=R_0-R_0p(1+q^*R_0p)^{-1}q^*R_0."}</MathBlock></div>

<Prose>The large inverse has become diagonal reciprocals and one scalar denominator. Each expression such as q*R₀p sums weighted reciprocals 1/(s−λₙ); this is the <strong>Cauchy structure</strong> used by S4's kernel algorithms. The diagonal resolvent, low-rank correction, bilinear substitution and finite-length read adjustment work together. A fast matrix exponential alone does not reproduce that algorithm.</Prose>

<Prose>The two-coordinate solve is a small made-up example; the triangular memory above supplies the actual HiPPO-inspired initialization. In either case, nonsingular denominators are required. Near poles, precision and conditioning matter even when the algebra is valid.</Prose>

<StateTable caption="The same solve, part by part" headers={[<>{"Part of the inverse calculation"}</>, <>{"Value"}</>]} rows={[[<>{"Easy diagonal inverse R₀"}</>, <>{"[1,0;0,0.5]"}</>], [<>{"Scalar denominator 1+qᵀR₀p"}</>, <>{"2.5"}</>], [<>{"Rank-one correction R₀p qᵀR₀ / 2.5"}</>, <>{"[0.4,0.2;0.2,0.1]"}</>], [<>{"Diagonal inverse minus correction"}</>, <>{"[0.6,−0.2;−0.2,0.4]"}</>]]} />

<Prose>Check the last table row by multiplying it by [2,1;1,3]: the result is the identity matrix. The same algebra applies at the needed frequency points when the inverses exist. <a href="https://arxiv.org/pdf/2111.00396">S4, Appendix C, Proposition 4 and Lemma C.3</a>.</Prose>

<Prose>{"An advanced implementation should follow the paper's finite-length correction, discretization and stability conventions together. Copying only its A matrix into a naïve dense recurrence does not reproduce the kernel algorithm. S4D investigates which benefits survive a diagonal simplification and carefully chosen initialization; its approximation results do not say that a small finite diagonal model equals the full HiPPO system exactly. "}<a href={"https://arxiv.org/pdf/2111.00396"}>{"S4, §§3.1–3.4"}</a>{"."}</Prose>

<Prose>Build those ingredients together in <code>state-space-structured.py</code>. <code>hippo_legs</code> constructs the triangular initializer; <code>normal_basis</code> changes the corrected normal part into unitary coordinates. <code>rank_one_solve</code> applies Woodbury to a right-hand side. <code>bilinear_step</code> performs the recurrent update without a dense inverse. <code>adjusted_read</code> calculates the finite C-tilde from physical C, and <code>structured_kernel</code> evaluates bounded groups of frequency points before the inverse transform.</Prose>
<StateSpaceProgram file="state-space-structured.py" title="Complete structured recurrence and finite S4-style kernel" />
<Prose>Run directly, it tries both odd and even lengths, compares every recovered tap with the recurrent impulse response, and checks that the paired complex coordinates return a real kernel. The reference uses O(LK) frequency work in bounded groups and O(K) rank-one solves. Gradients pass through all of it. Production S4 code uses a faster, specialized Cauchy kernel. Keep this file beside <code>state-space-operators.py</code>.</Prose>

</section>

<H2>{"5. Keep the event, ignore the distraction: Mamba’s selection"}</H2>

<Prose>{"A stream of device messages contains occasional calibration values mixed with routine status updates. Our teaching task is to retain the most recent marked calibration value. The marker is part of the available input. Averaging every message would let routine updates contaminate the retained value; retrieving whatever arrived two steps ago would work only when the gaps happened to match."}</Prose>

<StateSelectionEventFlow />

<Prose>{"Read across the middle two events. Their ages increase, but the identity of the last marked value stays 4. The requirement is about "}<strong>{"which content matters"}</strong>{", not just how old it is."}</Prose>

<H3>{"Why a delay and a selective memory solve different problems"}</H3>

<Prose>Can a fixed linear memory copy an old observation exactly? A shift register allocates one coordinate to each of three fixed ages.</Prose>
<StateShiftDrawing />
<Prose>Follow the old first cell into the new second cell, and the old second into the new third. The new input occupies the first cell. Reading the third coordinate returns input from exactly two steps earlier: [2,5,−1,7,0] becomes [0,0,2,5,−1]. The convolution kernel is one at lag 2 and zero elsewhere. This fixed-age copy is a perfectly valid LTI operator.</Prose>

<Prose>{"The harder task is to retain a marked item while an unpredictable number of irrelevant items arrive. A fixed temporal kernel applies the same lag weights regardless of which item was marked. A nonlinear deep S4 network is more than one LTI operator, but input-dependent selection gives the temporal update itself a direct way to respond."}</Prose>

<Prose>{"We can solve the marked-value toy task with a switch: on a marked event, replace memory; on a distraction, keep memory. A "}<strong>{"gate"}</strong>{" generalizes that switch to a value between zero and one. A gate near one emphasizes the new write; a gate near zero preserves the old state in this coupled rule."}</Prose>

<Prose>How does that switch enter the update? Its fraction g writes the current observation, while the complementary fraction 1−g retains the old memory.</Prose>
<StateSelectionGateFlow />
<Prose>The middle observation has a write gate of .01: almost all the old memory survives, and only one percent of that observation enters. Raise the gate and the two contributions trade places.</Prose>

<Prose>{"A simple selective update is"}</Prose>

<div className="neural-equation"><MathBlock>{"h_t=(1-g_t)h_{t-1}+g_tu_t,\\qquad 0\\le g_t\\le1."}</MathBlock></div>

<Prose>{"Use inputs [4,9,−7,6] with gates [.99,.01,.01,.99]. The states are"}</Prose>

<Prose>{"[3.96, 4.0104, 3.900296, 5.97900296]."}</Prose>

<Prose>{"The first and last items substantially replace the state; the middle items have little effect. With a constant gate .5, the states are [2,5.5,−.75,2.625]. We chose these gates by hand. A trained network must learn how to compute useful gates from available inputs."}</Prose>

<Prose>What would one fixed gate do to the same observations? Follow the dashed memory and compare it with the solid one.</Prose>
<StateSelectionFlow id="ssm-selection-comparison" label="One fixed gate or a gate per event?" parts={['constant', 'length']} />
<Prose>The fixed gate treats the distractions like the calibration values. Add distractions under Length: the marked value gets older, but the gated memory barely moves while the fixed-gate memory drifts toward the newest events.</Prose>

<Prose>Does closing the write always preserve memory? Only when retention is correspondingly one. So let retention a and write gate g vary independently, so that an observation can be rejected while old memory still decays.</Prose>
<StateSelectionGateFlow independent />
<Prose>With g=0 and a below 1, nothing new is written but the old summary still shrinks. With a=1 it is preserved. What about memory that existed before the stream began?</Prose>
<StateSelectionInitialFlow />
<Prose>If the memory starts at zero and every input is zero, this rule stays at zero whatever the gates do.</Prose>

<Prose>{"The scalar gate has an exact state-space connection. For A=−1, B=1 and Δₜ=softplus(zₜ), exact ZOH gives"}</Prose>

<div className="neural-equation"><MathBlock>{"e^{-\\Delta_t}=1-\\sigma(z_t),\\quad \\bar B_t=1-e^{-\\Delta_t}=\\sigma(z_t)."}</MathBlock></div>

<Prose>{"Thus gₜ=sigmoid(zₜ). Softplus is log(1+exp(z)); sigmoid is 1/(1+exp(−z)). Substitute these definitions to verify the identity. A large Δ both erases more old state and increases the new write in this scalar construction."}</Prose>


<H3>{"Turn the hand-chosen gate into learned coefficients"}</H3>

<Prose>{"Hand-chosen gates make the mechanism visible. A neural model must produce useful coefficients from the features it actually sees. In Mamba-1, learned projections of the current features control the write vector B, the read vector C and a positive step parameter Δ. The base decay rates A are learned parameters shared across positions. Thus the input can change both which information enters memory and which part is exposed as output."}</Prose>

<Prose>A <strong>channel</strong> is one feature coordinate, and a <strong>batch</strong> contains N independent sequences with separate memories. Let T be sequence length, H internal channels and K state coordinates per channel. This table deliberately uses the official scan's common names B(batch), D(width), N(state); translate them to N, H and K respectively. The coefficient named B remains the write projection, so shape labels distinguish it from a batch count.</Prose>

<StateTable caption="Arrays in the selective scan" headers={[<>{"Quantity"}</>, <>{"Shape"}</>, <>{"Role"}</>]} rows={[[<>{"Input u"}</>, <>{"B×T×D"}</>, <>{"Features being processed"}</>], [<>{"A"}</>, <>{"D×N, diagonal within each channel's state"}</>, <>{"Learned base decay rates"}</>], [<>{"Δ"}</>, <>{"B×T×D"}</>, <>{"Input-dependent step parameters"}</>], [<>{"Bₜ and Cₜ"}</>, <>{"B×T×N"}</>, <>{"Input-dependent write/read vectors, shared across channels in this organization"}</>], [<>{"State"}</>, <>{"B×D×N"}</>, <>{"Memory retained during recurrent evaluation"}</>]]} />

<Prose>{"The original gating derivation uses exact ZOH. The reference implementation's selective scan uses exp(ΔA) for decay and ΔB for input injection:"}</Prose>

<div className="neural-equation"><MathBlock>{"h_{t,d,n}=e^{\\Delta_{t,d}A_{d,n}}h_{t-1,d,n}+\\Delta_{t,d}B_{t,n}u_{t,d},\\qquad y_{t,d}=\\sum_n C_{t,n}h_{t,d,n}+D_du_{t,d}."}</MathBlock></div>

<Prose>{"That injection is a specific parameterization; it is not generally equal to exact ZOH B̄. For scalar A=−1, B=1 and Δ=1, exact ZOH injection is about .632121, while ΔB is 1. The difference is not necessarily small. Learn and implement the chosen operator consistently. "}<a href={"https://arxiv.org/pdf/2312.00752"}>{"Mamba, §3.5 and appendix C"}</a>{"; "}<a href={"https://raw.githubusercontent.com/state-spaces/mamba/main/mamba_ssm/ops/selective_scan_interface.py"}>{"official selective-scan reference"}</a>{"."}</Prose>

<Prose>How large can the difference be? Keep old state 2, rate −1 and B=1 while the two diagrams use the same Δ and input.</Prose>
<StateInjectionFlow />
<Prose>At Δ=ln 4 and input 10, exact ZOH gives .25×2+.75×10=8. The official ΔB rule gives .5+10 ln 4≈14.362944. As Δ approaches zero their write terms agree to first order, but a learned finite interval need not be small. This comparison explains why the exact sigmoid derivation and the official scan are related without being numerically interchangeable.</Prose>

<Prose>{"Input-dependent B controls what is written, Δ controls the dynamics, and C controls what is read. The state is linear in its previous value when the current input-dependent parameters are fixed, but the full input-to-output map is generally nonlinear."}</Prose>

<H3>{"The operator is not the entire block"}</H3>

<Prose>{"We have described the temporal memory operation. A usable neural block also prepares features, mixes nearby positions and routes the result back into the network. Keep that distinction in mind when comparing a short recurrence with a library class."}</Prose>

<Prose>Where do the temporal memory and the outside gate sit? Start with the layer that surrounds the block.</Prose>
<StateLayerDrawing />
<Prose>The representative two-feature input is saved in full. Normalization prepares a separate branch; expansion makes four temporal channels, and the final projection returns to two before adding the saved original input. Actual model widths can be much larger. The next drawings open the temporal block inside this layer. Its outside gate uses the activation SiLU(z)=z·sigmoid(z), taught in <a href="/learn/path/full-curriculum/perceptrons-neurons-activation-functions?module=deep-learning-fundamentals">Neurons and Activation Functions</a>. SiLU is not a probability and may be negative.</Prose>
<StateMambaOneDrawing />
<Prose>One projection makes two sets of features, x and z. The x features pass through a short <strong>causal depthwise convolution</strong>, which mixes earlier positions within each channel; the outlined column is one channel’s window, and it has no future positions. SiLU then prepares the current features u, and a learned projection selects Δ, B and C from them. The selected decay multiplies the old state, and the selected write adds the current input. Reading the new state and adding D×u gives the temporal output. The gate SiLU(z) multiplies that output, and a final projection restores the model width. The surrounding layer supplies the normalization and adds its saved input.</Prose>

<Prose>{"The local convolution mixes a short neighborhood; the selective recurrence carries information beyond it; the outside gate scales what the block returns. That gate z is not another name for Δ."}</Prose>

<H3>{"Compute a dependent chain without one long serial loop"}</H3>

<Prose>Because the coefficients vary with content, one fixed convolution kernel no longer describes every input. Can we still group the dependent updates? Combine their advance and write coefficients while keeping temporal order.</Prose>
<StateScanDrawing />
<Prose>The first map keeps .5 of incoming h and writes 1. The second keeps .2 of that result and writes 3. Substitution gives .2(.5h+1)+3=.1h+3.2. The combined pair can therefore be calculated before h is known. This is the same ordered affine composition used in <a href="/learn/path/full-curriculum/long-context-sequence-models-transformer-xl-griffin-perceiver?module=deep-learning-fundamentals">Long-Context Sequence Models</a>. In vector form, multiplication is coordinatewise:</Prose>

<div className="neural-equation"><MathBlock>{"(a_2,b_2)\\circ(a_1,b_1)=(a_2\\odot a_1,\\ a_2\\odot b_1+b_2)."}</MathBlock></div>

<Prose>Combining summaries in a tree gives a <strong>parallel prefix scan</strong>: each prefix includes exactly its earlier updates. Associativity permits regrouping, not reversing their order.</Prose>

<Prose>{"Their coefficients can be computed from the input before scanning. A parallel prefix scan can therefore evaluate the sequence with logarithmic dependency depth, while a work-efficient implementation keeps total arithmetic proportional to sequence length for fixed state dimensions. Parallel does not mean every state can ignore earlier inputs; it means the same dependencies can be grouped."}</Prose>

<Prose>{"The practical Mamba algorithm also fuses operations and recomputes selected intermediates in the backward pass to reduce memory traffic. It need not materialize the entire B×T×D×N state trajectory in device memory. Kernel details, precision and shapes determine the actual speed; a Python loop will not inherit fused-kernel throughput."}</Prose>

<H3>{"Investigation: build a selective memory challenge"}</H3>

<Prose>Build your own stream: change event values, choose which events are marked, and set a gate for each event. Which gate settings keep the latest marked value through the distractions?</Prose>
<StateSelectionFlow id="ssm-selection-builder" label="Build a stream and choose its gates" parts={['value', 'gates', 'constant', 'length']} />

<Prose>Mark a different event and the target moves at once, but the gates do not: they only follow if you change them. A trained model has to compute useful gates from the features it sees.</Prose>

<Prose>Build the full reference block in <code>state-space-blocks.py</code>. <code>ReferenceMamba1</code> owns the projections, left causal convolution, coefficient production, selected scan, D route, right gate and output projection. <code>ResidualStateLayer</code> applies layer normalization before the block and adds the saved full input afterward. It reuses only the explicit selective operator in <code>state-space-operators.py</code>, so no imported Mamba block conceals the mechanism.</Prose>
<Prose>The complete runnable block program appears after the Mamba-2 circuit in §6, so each of its branches has been explained before its code.</Prose>
<Prose>Trace the functional cache tuple through <code>forward</code> and <code>step</code>. It carries both the convolution history and recurrent state. Full-sequence, one-token and two-chunk executions agree from the same nonzero boundary state; starting a new example requires resetting both arrays. These blocks use ordinary tensor operations and a serial/selective or bounded-chunk scan. The fused GPU kernels in the Mamba package run the same mechanics faster.</Prose>

<H2>{"6. Mamba-2 and state-space duality"}</H2>

<Prose>{"Mamba-1 lets many state coordinates decay at different rates. Mamba-2's core operator shares one decay across a group of coordinates. Why accept that restriction? It exposes another way to calculate the same outputs, using matrix operations that modern hardware handles well. We first need to see exactly what is shared."}</Prose>

<Prose>How can one write preserve a whole value vector? In this two-row, two-column memory, the write column chooses how much of the value row enters each memory row.</Prose>
<StateMatrixWriteDrawing />
<Prose>The new value is [3,−1]. Write weights [0,1] add none of it to the first row and one copy to the second. Multiplying every entry of the column by every entry of the row produces [[0,0],[3,−1]]. This is an <strong>outer product</strong>. An ordinary inner product would multiply matching entries and add to one number; the outer product retains every pair in a matrix.</Prose>

<Prose>{"Suppose the old memory is [[2,1],[0,0]]. Keep half of "}<strong>{"every entry"}</strong>{", add that new write, and get [[1,.5],[3,−1]]. To read it, use weights [1,1]: add the two rows and obtain [4,−.5]. We have just computed an SSD step without needing the attention analogy."}</Prose>


<Prose>{"Follow the second row: it was zero, so it comes entirely from the new write. The first row comes entirely from carried memory. Changing the read weights would change the output while leaving this stored matrix unchanged."}</Prose>

<H3>{"Follow four concrete updates"}</H3>

<Prose>{"Call the memory matrix S and its output vector y. Now give that same two-by-two memory four updates. The table gives each decay a, write weights b, read weights c and two-number value v:"}</Prose>

<StateTable caption="Coefficients and values for four steps" headers={[<>{"Step"}</>, <>{"a"}</>, <>{"b"}</>, <>{"c"}</>, <>{"v"}</>]} rows={[[<>{"0"}</>, <>{".5"}</>, <>{"[1,0]"}</>, <>{"[1,0]"}</>, <>{"[2,1]"}</>], [<>{"1"}</>, <>{".5"}</>, <>{"[0,1]"}</>, <>{"[1,1]"}</>, <>{"[3,−1]"}</>], [<>{"2"}</>, <>{".25"}</>, <>{"[1,1]"}</>, <>{"[0,1]"}</>, <>{"[1,2]"}</>], [<>{"3"}</>, <>{".8"}</>, <>{"[1,−1]"}</>, <>{"[1,2]"}</>, <>{"[−2,1]"}</>]]} />

<Prose>Which memory row does each write reach? Step through the four updates.</Prose>
<StateSSDStepFlow />

<Prose>{"At step 0, S₀=[[2,1],[0,0]] and y₀=[2,1]. At step 1,"}</Prose>

<Prose>{"S₁=.5S₀ + [[0,0],[3,−1]] = [[1,.5],[3,−1]],"}</Prose>

<Prose>{"so y₁=[4,−.5]. Continuing gives y₂=[1.75,1.75] and y₃=[5.8,3.5]. Recurrence, the full matrix and the chunks all give these outputs."}</Prose>

<H3>{"Name the operator we just calculated"}</H3>

<Prose>Mamba-2 makes a specific restriction that enables a different computation. Within one <strong>head</strong>—a group of value channels sharing a memory rule—the transition is a scalar aₜ times the identity. The memory Sₜ has K rows and P value columns. Write/read weights bₜ,cₜ each have K coordinates; vₜ has P coordinates. N continues to denote batch size. The update we just drew is</Prose>

<div className="neural-equation"><MathBlock>{"S_t=a_tS_{t-1}+b_tv_t^\\top,\\qquad y_t=c_t^\\top S_t."}</MathBlock></div>

<Prose>The outer product bₜvₜᵀ writes a K×P matrix. Different heads can have different dynamics. Sharing scalar decay inside a head restricts the operator compared with independent decay for every state coordinate, but every retained cell then shares the same decay products. That common factor is the computational opportunity.</Prose>

<Prose>How much does an input at j contribute to an output at i? Match its write column with the later read column, then multiply by every decay after that input arrived.</Prose>
<StateSSDInfluenceFlow />
<Prose>The inner product cᵢᵀbⱼ decides which written directions the read uses. Subsequent decays contribute a separate scalar Lᵢⱼ. Output positions run down the grid and input arrival positions across it. The future half is zero. The diagonal has no later decay, so its empty product is one. Unrolling from S₋₁=0 gives</Prose>

<div className="neural-equation"><MathBlock>{"y_i=\\sum_{j\\le i}(c_i^\\top b_j)L_{ij}v_j,"}</MathBlock></div>

<Prose>{"where Lᵢⱼ is the product aⱼ₊₁aⱼ₊₂…aᵢ, and Lᵢᵢ=1. An empty product is 1 because the input written at i has not yet undergone a later decay."}</Prose>

<Prose>{"Stack the c and b vectors as rows of C and B. The sequence operator is"}</Prose>

<div className="neural-equation"><MathBlock>{"Y=((CB^\\top)\\odot L)V."}</MathBlock></div>

<Prose>{"The symbol ⊙ means elementwise multiplication. This is an exact equality with the recurrence just defined. It resembles attention: c is query-like, b key-like and v value-like, with a causal structured mask."}</Prose>

<Prose>{"It is "}<strong>{"not ordinary row-softmax attention"}</strong>{". The coefficients can be negative, need not sum to one, and contain no softmax normalization. The later "}<a href={"/learn/path/full-curriculum/self-attention-multi-head-attention?module=deep-learning-fundamentals"}>{"Self-Attention & Multi-Head Attention lesson"}</a>{" develops that different operator. The SSD connection is precise without saying every transformer block is the same recurrent model."}</Prose>


<H3>{"Why grouping into chunks helps"}</H3>

<Prose>{"A full influence matrix makes every input-to-output contribution visible, but it becomes large for a long sequence. A one-step recurrence avoids that matrix but has a sequential dependency. Chunking combines the two: do the detailed work inside short stretches and pass only the summary needed between them. This changes how we compute the answer, not which past inputs may affect it."}</Prose>

<Prose>{"Partition the sequence into chunks of q positions. An output has two sources: inputs inside its own chunk and memory arriving from earlier chunks. Pick a chunk size and a chunk to see both."}</Prose>

<StateSSDChunkFlow />
<Prose>The incoming grid is the memory from earlier chunks, advanced through this chunk and read once per position. The local grid comes from writes inside the chunk, as though nothing had arrived. Matching cells add into the outputs. The drawing shows at most two output rows; the table lists them all.</Prose>

<Prose>{"The SSD calculation makes that decomposition explicit:"}</Prose>

<ol start={1}><li>{"Compute each chunk's local outputs as if its incoming state were zero."}</li><li>{"Compute the final state each chunk's own inputs would write."}</li><li>{"Pass states between chunks using each chunk's total decay and own written state."}</li><li>{"Read the incoming state at every position within the chunk and add that contribution to its local outputs."}</li></ol>

<Prose>{"For the example with q=2, the second chunk's local outputs are [1,2] and [4.4,3.8]. Its incoming-memory contributions are [.75,−.25] and [1.4,−.3]. Their sums recover [1.75,1.75] and [5.8,3.5]."}</Prose>

<Prose>Changing q only changes how the same contributions are grouped; the outputs stay put. What does a chunk hand to the next one?</Prose>
<StateSSDBoundaryFlow />
<Prose>The incoming memory is multiplied by every decay in the chunk. The chunk’s own writes are added after they have decayed to its end. With q=1 each chunk is a single recurrent update.</Prose>

<Prose>{"Dense matrix operations within bounded chunks can use hardware designed for matrix multiplication. A work-efficient recurrence or scan carries information between chunks. The creator's short explanatory implementation materializes a dense matrix even between chunks; its simplicity should not be mistaken for the asymptotic behavior of the optimized scan. Our transparent reference passes the chunk states serially and supports a final short chunk. "}<a href={"https://arxiv.org/pdf/2405.21060"}>{"SSD/Mamba-2, §§5–7"}</a>{"; "}<a href={"https://tridao.me/blog/2024/mamba2-part3-algorithm/"}>{"creator's algorithm walkthrough"}</a>{"."}</Prose>

<Prose>Where does SSD sit in a complete block? This drawing follows the official <code>Mamba2Simple</code> configuration with one B/C group and its default gate ordering.</Prose>
<StateMambaTwoDrawing />
<Prose>One projection produces the outside gate z, the feature/write/read channels x/B/C and the step coefficients. A causal convolution and SiLU process x/B/C; Δ bypasses that convolution. Reshape x into heads of P value channels, use the selected a=exp(ΔA) and ΔB write in SSD, then add the D skip. The default multiplies by SiLU(z) <strong>before</strong> RMS normalization and the output projection. RMSNorm scales by root mean square rather than subtracting a mean, as in <a href="/learn/path/full-curriculum/batch-layer-group-rms-normalization?module=deep-learning-fundamentals">Normalization</a>. An option reverses that order, so check the configuration you use.</Prose>
<Prose>The <code>ReferenceMamba2</code> class in the following complete block program implements this supported configuration with the explained bounded-chunk SSD. Its cache contains convolution history plus the matrix state. Grouping conventions, learned head skips and fused implementation options can vary in larger official classes, so compare exact shapes and flags rather than only model names.</Prose>
<StateSpaceProgram file="state-space-blocks.py" title="Complete differentiable Mamba-1 and Mamba-2 reference blocks" />


<H3>{"Investigation: what does each operand change?"}</H3>

<Prose>Which outputs move when you edit a write, a read or a value? The row of outputs under the drawing shows all four steps.</Prose>

<StateSSDEditFlow />

<Prose>Change the value at step 3: outputs 0 to 2 stay fixed, because they happened earlier. Change a read: only that step’s output moves. Change a write at an early step: every later output that reads that row can move.</Prose>
<Prose>Can old memory be erased while the new write survives? Set the decay to zero. Then choose different starting entries.</Prose>
<StateSSDMemoryFlow />
<Prose>At a=0 the old memory contributes nothing and the outer-product write remains. This is also why the programs multiply decays directly: dividing one running product by another would divide by zero. Memory that exists before the first write is read separately from the influence matrix, which only covers new writes.</Prose>
<Prose>What happens when the sequence length is not a multiple of the chunk size? Add or remove positions while the chunk size stays 3.</Prose>
<StateSSDExtentFlow />

<Prose>In <code>state-space-operators.py</code>, <code>ssd_dense</code> builds the whole influence matrix, which only suits short sequences. <code>ssd_chunked</code> builds bounded local triangles, computes each chunk's own final write, reads incoming carry and advances the boundary state. With q fixed, its local matrix work scales with Tq rather than T²; it retains O(KP) carried state per head. Run directly, the file checks that the two agree from a nonzero starting memory.</Prose>

<H2>{"7. Make the state useful by learning from real movement"}</H2>

<Prose>{"So far, the numbers in the examples were chosen to expose a mechanism. We now ask the system to learn a useful summary from data. This closes the loop with the opening question: can a fixed collection of changing numbers retain enough of a movement's history to recognize its category?"}</Prose>

<Prose>{"A clever recurrence is not yet a classifier. We need an input representation, a prediction target, a loss, trainable parameters and an evaluation procedure."}</Prose>

<Prose>{"We will classify "}<strong>{"Libras movement trajectories"}</strong>{". The UCI dataset contains 360 recordings in 15 movement categories. Each record has 45 two-dimensional hand coordinates and a category. Examples include curved swing, circle, horizontal straight line and vertical zigzag. These are normalized trajectory coordinates derived from videos, not calibrated physical positions or complete sign-language conversations. "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{"."}</Prose>

<RealTrajectoriesFigure />

<Prose>{"Look at the start and end markers before judging the shape. The y coordinate is measured from the top, so a larger y is lower in the drawing. Two recordings can visit similar positions in different orders. Our input therefore keeps all 45 positions in their recorded sequence; it is not just an unordered cloud of dots."}</Prose>

<Prose>Which recordings can fairly be kept apart for evaluation? Deduplicate a whole trajectory before it can enter one of the three data roles.</Prose>
<StateDataRolesDrawing />
<Prose>The two coordinate arrays stand for copies of the same entire 45-pair path. Their labels agree. The source has 30 such repeated feature rows; retaining the first occurrence leaves 330 unique paths from 360 rows. Only then shuffle within each class and assign disjoint roles. Otherwise an identical input could occur in both fitting and evaluation. The bars count trajectories on one shared scale; they do not show model accuracy.</Prose>

<Prose>{"A fixed classwise shuffle produces 220 fitting, 50 validation and 60 assessment trajectories. Every assessment class has four rows. The results file lists the row numbers, counted from 1. Performer and recording-session identifiers are absent, so this row-level protocol cannot establish performance on new performers or sessions."}</Prose>

<H3>{"The complete prediction pipeline"}</H3>

<Prose>{"The classifier must turn an ordered path into one category. It first represents each position with more features, updates those features using temporal memory, summarizes the resulting sequence, and reads a category score. Keep the data shape beside each operation so that “the model learns a memory” becomes an inspectable computation."}</Prose>

<Prose>Where is the learned memory in the complete classifier? A time row contains one position's features; the cutaway shows the first three of 45 positions and four of the 16 feature coordinates. The final class scores are named ℓ₁ through ℓ₁₅.</Prose>
<StateClassifierDrawing />
<Prose>Begin at the 45×2 coordinate array. The fixed transform 2x−1 centers values in [−1,1] without estimating corpus statistics. An affine projection expands each coordinate pair to 16 features. Each residual block normalizes one time row, passes the sequence through its temporal mixer, applies GELU and an affine projection, then adds the saved full feature input. That bypass keeps the block's input available as taught in <a href="/learn/path/full-curriculum/residual-connections-skip-connections?module=deep-learning-fundamentals">Residual Connections</a>. Two blocks use this same scaffold. Averaging all 45 resulting feature vectors produces one 16-vector; a classifier turns it into the fifteen named scores.</Prose>

<Prose>{"Two residual blocks each perform"}</Prose>

<div className="neural-equation"><MathBlock>{"z\\leftarrow z+\\operatorname{Affine}_{out}\\left(\\operatorname{GELU}\\left(\\operatorname{Mixer}(\\operatorname{LayerNorm}(z))\\right)\\right)."}</MathBlock></div>

<Prose>{"Here the outer affine map is the learned projection, including its bias. GELU is the smooth activation xΦ(x), where Φ is the standard-normal cumulative distribution function. Layer normalization and the output projection operate within each time step. The temporal mixer is what carries information across time. Average the resulting 45 feature vectors, then apply a 16-to-15 linear classifier."}</Prose>

<Prose>The final fifteen scores are <strong>logits</strong>; softmax converts them to probabilities. How does a recorded category teach the memory? It enters only the objective, where k identifies the true class and pₖ is the probability assigned to it.</Prose>
<StateLossDrawing />
<Prose>The label selects its probability; taking −log pₖ gives the cross-entropy loss. A high probability for the wrong class incurs a large loss, and a correct top class may still have nonzero loss. The dashed orange arrows are backward loss credit, as in <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation</a>: gradients reach the classifier and projections, then the temporal writes, reads and rates. There is no label-to-encoder edge. Future assessment labels therefore cannot secretly guide the fitted memory.</Prose>

<Prose>{"The recurrence parameters learn through the same computational graph as the projections. For an elementary readout example, hold state h=[1,2], target r=3 and C=[.5,.5]. The output is 1.5. With loss .5(Ch−r)², the gradient with respect to C is (Ch−r)h=[−1.5,−3]. A gradient step of .1 changes C to [.65,.8], output to 2.25 and loss from 1.125 to .28125. Backpropagation through an entire sequence extends this chain to writes, decays and earlier inputs."}</Prose>


<Prose>The complete classifier applies this same chain to category cross-entropy through all 45 updates. Its classification weights, temporal writes, reads and decay parameters receive gradients through their actual paths in the loss diagram.</Prose>

<H3>{"The two temporal mixers we actually train"}</H3>

<Prose>Do both fitted models keep the same kind of state? Count the stored coordinates before comparing their parameter counts.</Prose>
<StateLearnedModesDrawing />
<Prose>The upper row stores four complex coordinates per channel and represents their conjugates implicitly. The lower real-state array contains eight independent real coordinates. Both use the same 16-feature residual scaffold, but the diagonal model fixes its temporal coefficients across positions while the selective model computes write/read/step coefficients from current features.</Prose>

<Prose>{"The first is the diagonal complex-mode layer from §4: four stored complex modes per channel, exact held-input discretization, real output from conjugate pairs, and fixed parameters across the sequence. It has 1,487 trainable parameters in the complete classifier."}</Prose>

<Prose>{"The second is a simplified selective mixer with eight real state coordinates per channel. It projects the current normalized features into B,C and Δ, uses negative learned A, exp(ΔA) decay and ΔB injection, and evaluates a serial reference recurrence. Its complete classifier has 2,287 parameters."}</Prose>

<Prose>{"The selective experiment omits the full Mamba block's local convolution and separate multiplicative gate. It tests the selective memory on its own, so it is not a full Mamba model."}</Prose>

<Prose>{"An ordered linear baseline flattens all 45 coordinate pairs into 90 features and fits regularized multinomial logistic regression with C=1. It has 1,365 fitted coefficients and intercepts. Unlike a mean-coordinate baseline, it can use the trajectory's order directly."}</Prose>

<Prose>{"Each neural mixer is trained with seeds 17 and 41, for 100 full-batch epochs with Adam at learning rate .003. The epoch with the lowest validation cross-entropy is kept. Assessment labels are not used to choose epochs."}</Prose>

<H3>{"Run the small study"}</H3>

<Prose>{"Keep these files together: "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/trajectory_state_models.py"}><>{"trajectory_"}<wbr />{"state_"}<wbr />{"models.py"}</></a>{", "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/movement_libras.data"}><>{"movement_"}<wbr />{"libras.data"}</></a>{", and "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/movement_libras.names"}><>{"movement_"}<wbr />{"libras.names"}</></a>{". The "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/data-provenance.md"}>{"data notes"}</a>{" give the source, the license and the preparation steps. The program reads only these local files."}</Prose>

<Prose>{"In a Python environment with NumPy, PyTorch and scikit-learn:"}</Prose>

<CodeBlock language={"text"} filename="train-the-classifiers.txt">{"python -m pip install numpy torch scikit-learn\npython trajectory_state_models.py"}</CodeBlock>

<Prose>The results below were produced with Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1, two CPU threads and deterministic algorithms. No GPU is needed. Training writes <code>trajectory-results.json</code> and <code>trajectory-state-fits.npz</code> beside the program.</Prose>

<Prose>{"Read the program in three passes. First follow data roles and the model's forward path to locate the state update. Next find the loss, backward call, optimizer step and validation-based checkpoint selection. Finally inspect the recurrent/FFT check and saved row IDs. This makes the code an experiment you can modify, not a long block to copy without knowing its boundaries."}</Prose>

<StateSpaceProgram file="trajectory_state_models.py" title="Read the complete trainable diagonal and selective classifiers" />
<Prose>{"The core selective step in that complete file is:"}</Prose>

<CodeBlock language={"python"} filename="selective-step.py">{"# u: batch × time × width\n# B and C: batch × time × state_size\n# delta: batch × time × width; A: width × state_size\nstate = torch.zeros(\n    (len(u), self.width, self.state_size),\n    device=u.device, dtype=u.dtype,\n)\noutputs = []\nfor t in range(u.shape[1]):\n    decay = torch.exp(delta[:, t, :, None] * A)\n    write = (\n        delta[:, t, :, None]\n        * B[:, t, None, :]\n        * u[:, t, :, None]\n    )\n    state = decay * state + write\n    outputs.append(\n        (state * C[:, t, None, :]).sum(-1)\n        + self.skip * u[:, t]\n    )\ny = torch.stack(outputs, dim=1)"}</CodeBlock>

<Prose>{"Read the loop from top to bottom: "}<code>{"decay"}</code>{" computes what fraction of each old coordinate survives; "}<code>{"write"}</code>{" computes what the current input adds; "}<code>{"state"}</code>{" combines those two terms; the last multiplication by C reads the new state and the skip term adds the direct path. It is the write/retain/read diagram from §1 with learned, input-dependent coefficients."}</Prose>

<Prose>{"The singleton dimensions make the broadcasts explicit. Every batch member has its own state; B and C share their state vectors across width in this chosen parameterization. A fresh forward call starts a fresh sequence. The full file computes the coefficient projections, trains all parameters, selects validation checkpoints and records confusion matrices."}</Prose>

<Prose>{"To reproduce the mathematical checks separately, place "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/state_space_mechanisms.py"}><>{"state_"}<wbr />{"space_"}<wbr />{"mechanisms.py"}</></a>{" beside the lesson files, install NumPy and SciPy, and run:"}</Prose>

<CodeBlock language={"text"} filename="run-the-mechanisms.txt">{"python state_space_mechanisms.py"}</CodeBlock>

<Prose>{"It writes mechanism-results.json with recurrence/direct/FFT agreement, the singular and initial-state cases, structured-memory calculations, the SSD chunks and the Mamba-3 examples."}</Prose>

<StateSpaceProgram file="state_space_mechanisms.py" title="Read the complete recurrence, discretization, convolution and SSD program" />

<H3>{"What the models learned"}</H3>

<Prose>Did lower fitting loss translate into better held-out classification? Compare the four learning curves before interpreting the error counts.</Prose>
<StateLearningCurves />
<Prose>Each curve joins one hundred epochs. Fitting loss is recorded before each optimizer update; validation loss is recorded after it. The amber dot marks the epoch with the lowest validation loss. The assessment set has no per-epoch curve because it was not used for this choice. The table below reports errors at those epochs, alongside the ordered linear baseline.</Prose>

<StateTable caption="Errors of every model" headers={[<>{"Model"}</>, <>{"Seed"}</>, <>{"Chosen epoch"}</>, <>{"Fitting errors / 220"}</>, <>{"Validation errors / 50"}</>, <>{"Assessment errors / 60"}</>]} rows={[[<>{"Ordered logistic baseline"}</>, <>{"—"}</>, <>{"—"}</>, <>{"35"}</>, <>{"17"}</>, <>{"22"}</>], [<>{"Diagonal mixer"}</>, <>{"17"}</>, <>{"100"}</>, <>{"59"}</>, <>{"25"}</>, <>{"30"}</>], [<>{"Diagonal mixer"}</>, <>{"41"}</>, <>{"100"}</>, <>{"44"}</>, <>{"19"}</>, <>{"28"}</>], [<>{"Selective mixer"}</>, <>{"17"}</>, <>{"58"}</>, <>{"65"}</>, <>{"25"}</>, <>{"30"}</>], [<>{"Selective mixer"}</>, <>{"41"}</>, <>{"68"}</>, <>{"74"}</>, <>{"31"}</>, <>{"28"}</>]]} />

<Prose>{"The ordered baseline made fewer assessment errors than either small neural model here. Both temporal mixers learned useful information, but neither outcome establishes an advantage from selectivity in this small protocol. The two kinds have different parameter counts and inductive biases; this is not a matched large-scale architecture comparison."}</Prose>

<Prose>{"Validation cross-entropy and classification error need not choose the same epoch. For the diagonal runs, the best validation epoch was the final allowed epoch; that invites a future training-budget study, but does not justify silently extending this one after seeing assessment results."}</Prose>

<Prose>{"The saved result file includes all epoch losses and 15×15 confusion matrices. With only four assessment rows per class, small per-class differences mean little."}</Prose>

<Prose>Which movements do the models confuse? Rows are the true class and columns the predicted class.</Prose>
<StateLearningConfusionFlow />
<Prose>Each class has four assessment recordings, so one changed prediction moves its share by a quarter.</Prose>


<Prose>The diagonal classifier's FFT and recurrent evaluations differed by at most about 4.8×10⁻⁶ in logits, so both evaluations describe the same fitted model.</Prose>

<H3>{"Investigation: which part of a path matters to this fitted model?"}</H3>

<Prose>Which part of a path matters to a fitted model? The drawing shows a recorded curved swing and the probability the seed-17 diagonal model gives each class. As above, y is measured from the top. Drag the ringed point or use the sliders. Your browser runs the fitted model after every change.</Prose>
<StateTrajectoryFlow />

<H2>{"8. Practical choices, resource counts and failures worth diagnosing"}</H2>

<Prose>{"We have now seen three different questions: what memory rule represents the task, how to compute that rule, and whether a trained system works on held-out data. Keep them separate when choosing an architecture. A compact state alone does not answer all three."}</Prose>

<Prose>{"For real work, decide what information is available when the output is required. Complete-record classification can use an entire record; online anomaly detection or next-token prediction cannot use future observations. Bidirectional processing is a task decision, not an automatic property of the word “SSM.”"}</Prose>

<Prose>{"Several applications become clearer through the mechanism:"}</Prose>

<ul><li>{""}<strong>{"Continuous signals:"}</strong>{" a bank of decaying and oscillating modes can represent temporal patterns in audio or instrument recordings. Sampling interval, resampling and frequency units matter; a learned discrete step is not a substitute for recording the sensor's actual clock."}</li><li>{""}<strong>{"Event streams:"}</strong>{" content-dependent writes can react differently to an event and a redundant update. The event representation must make the relevant distinction observable; selectivity cannot infer an unavailable marker by magic."}</li><li>{""}<strong>{"Autoregressive generation:"}</strong>{" each layer can carry its own bounded state between new tokens. Prompt processing and one-token decoding use different computational regimes."}</li><li>{""}<strong>{"Irregular observations:"}</strong>{" a model with a justified continuous construction can change its transition according to the time gap. Once gaps vary, a single lag-only convolution kernel generally no longer applies."}</li><li>{""}<strong>{"Mixed retrieval and compression:"}</strong>{" a hybrid can retain selective recurrent summaries and occasional explicit attention. The later "}<a href={"/learn/path/full-curriculum/hybrid-ssm-transformer-architectures-jamba?module=deep-learning-fundamentals"}>{"hybrid SSM–Transformer lesson"}</a>{" examines that choice."}</li></ul>

<H3>{"Count what is actually retained"}</H3>

<Prose>How does retained memory grow with sequence length? Compare two precisely specified arrays on one area scale.</Prose>
<StateCacheSizeDrawing />
<Prose>For a bank of real recurrent states, one sequence needs QHKs bytes: Q layers, H channels, K state coordinates and s bytes per coordinate. With Q=12, H=64, K=16 and float32 (four bytes), that is 49,152 bytes, or 48 KiB. Q avoids confusing layer count with the finite kernel length L.</Prose>

<Prose>A full multi-head attention cache with total key width H and total value width H uses 2QTHs bytes. With Q=12, T=4096, H=64 and float16 (two bytes), that is 12,582,912 bytes, or 12 MiB. These specified arrays differ by a factor of 256; they do not by themselves establish equal task quality.</Prose>

<Prose>{"These counts describe specified state arrays. They exclude parameters, batch multiplication, training activations, temporary buffers and a Mamba block's short-convolution cache. Grouped-query attention changes the cache widths; complex states change the bytes per stored coordinate. The equations should be adjusted to the actual architecture."}</Prose>

<Prose>A smaller retained state is not a measured end-to-end speedup. Benchmark prompt processing and decode separately, report hardware, dtype, batch, dimensions, lengths, warm-up and synchronization, and compare implementations under the same task and quality target.</Prose>

<Prose>Which memory arrays must survive an actual token boundary? A complete Mamba-1 or Mamba-2 block needs both its local convolution history and its recurrent state.</Prose>
<StateCacheDrawing />
<Prose>The upper array supplies the short causal window for the next token; the lower array supplies the long memory. Carry both from prompt processing into decoding. Reset both when a new independent sequence starts. Detaching carried state is a training decision that preserves its values but cuts gradient credit into earlier chunks; it does not change these forward dependencies.</Prose>

<H3>{"A compact diagnostic guide"}</H3>

<StateTable caption="Symptoms and first checks" headers={[<>{"Symptom"}</>, <>{"First question or check"}</>]} rows={[[<>{"Convolution and recurrence disagree at the beginning"}</>, <>{"Same output index, initial state, direct path and kernel taps?"}</>], [<>{"Changing the final input changes earlier causal outputs"}</>, <>{"Circular FFT wraparound, incorrect mask, or whole-record preprocessing?"}</>], [<>{"Padding changes a recurrent answer"}</>, <>{"Did padded steps still decay or write to the state? A zero input is not automatically a no-op."}</>], [<>{"A new record depends on the previous record"}</>, <>{"Were all layer states and local convolution buffers reset?"}</>], [<>{"Forward values become nonfinite"}</>, <>{"Inspect step parameterization, state magnitudes, dtype and kernel arithmetic before attributing it to “long memory.”"}</>], [<>{"Good fitting accuracy, weak held-out results"}</>, <>{"Recheck role boundaries, duplicates, task size and inductive bias before making the model larger."}</>], [<>{"A model forgets despite the write gate being closed"}</>, <>{"Is old-state decay still active?"}</>], [<>{"Results change with the evaluation algorithm"}</>, <>{"Compare a high-precision tiny reference, then isolate numerical order or implementation errors."}</>]]} />

<Prose>{"Negative continuous decay rates and positive Δ give discrete magnitudes below one for these diagonal modes. Finite precision can still round a decay to 1 or underflow a very small contribution. Input writes, readout weights and nonlinear blocks can also amplify values. There is no universal “safe sequence length” for a dtype."}</Prose>

<Prose>{"For products of many decays, dividing two cumulative products can create 0/0 after underflow. Working with log decays helps, but subtracting two large cumulative log sums can lose a small local difference. Stable segment-sum implementations accumulate the relevant local sums directly. The creator's SSD walkthrough explains why the form of an equivalent formula can matter numerically."}</Prose>

<Prose>{"A recurrent deployment also needs a decision about gradients across chunk boundaries. Carrying a detached state preserves its forward value but stops gradient flow into earlier chunks. It is truncated training, not full backpropagation through the entire past."}</Prose>

<Prose>The <a href="https://github.com/state-spaces/mamba">official Mamba repository</a> distinguishes core package installation from accelerator/kernel support. Match the documented environment and selected revision when reproducing a kernel. The CPU programs here run anywhere; the two GPU programs below need an NVIDIA GPU and the Mamba package. A base language-model checkpoint is also a different artifact from an instruction-tuned assistant.</Prose>

<H2>{"Implementation pass: from scratch to the maintained scan and block"}</H2>

<Prose>How much control does each implementation give you? The NumPy/SciPy mechanisms provide independent small calculations. The differentiable reference modules build the general operators and complete supported Mamba-1/2 blocks from ordinary tensor primitives. The fitted classifiers supply the training/evaluation protocol. Finally, the official library supplies accelerator kernels and architecture options. Replace a reference piece only after matching its numerical convention, state boundary and gradients.</Prose>

<Prose>Keep the reference files together. <code>state-space-operators.py</code> supplies sampling, batched fixed/selective recurrence, linear FFT, bounded-chunk SSD and the endpoint coefficient core. <code>state-space-structured.py</code> builds the normal-plus-rank coordinates and finite structured kernel. <code>state-space-blocks.py</code> imports the explicit operator file to compose complete supported blocks. These use matrix exponential and solve as numerical primitives, developed further in <a href="/learn/path/full-curriculum/ordinary-differential-equations-linear-systems">ODEs</a> and <a href="/learn/path/full-curriculum/matrix-decompositions-svd-qr-cholesky-lu">Matrix Decompositions</a>; they do not import a ready-made state-space layer. Run their worked mains in an environment with PyTorch, NumPy and SciPy:</Prose>
<CodeBlock language="text" filename="run-the-reference-files.txt">{"python state-space-operators.py\npython state-space-structured.py\npython state-space-blocks.py"}</CodeBlock>
<Prose>The block program checks full-sequence against token continuation. The operator program reconciles recurrence, dense-reference and chunked SSD. The structured program checks the recovered odd/even-length kernels against recurrence. The separately linked <code>state_<wbr />space_<wbr />mechanisms.py</code> and <code>trajectory_<wbr />state_<wbr />models.py</code> hold the NumPy/SciPy calculations and the complete real-data fitting program.</Prose>

<Prose>{"The "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/state_space_library_bridge.py"}><>{"state_"}<wbr />{"space_"}<wbr />{"library_"}<wbr />{"bridge.py"}</></a>{" shows the ordinary Mamba package route. First it reuses the exact local "}<code>{"SelectiveMixer"}</code>{" weights and inputs, computes B,C,Δ and A once, and calls "}<code>{"selective_scan_fn"}</code>{". The local model uses "}<code>{"[batch,time,width]"}</code>{"; the scan API uses "}<code>{"[batch,width,time]"}</code>{". Variable B/C become "}<code>{"[batch,state,time]"}</code>{". Both implement "}<code>{"exp(ΔA)"}</code>{" retention and the stated "}<code>{"ΔBu"}</code>{" injection, and share D's direct path. Since Δ has already passed softplus, "}<code>{"delta_softplus=False"}</code>{" avoids applying it twice. There is no output gate in this comparison, so z is omitted. It compares output and input/parameter gradients under one fixed upstream tensor."}</Prose>

<Prose>Feeding §2's exact held-input integral into this scan would define a different operator. Also, the <a href="https://raw.githubusercontent.com/state-spaces/mamba/main/mamba_ssm/ops/selective_scan_interface.py">official scan API</a>'s optional last-state output does not propagate its gradient through the fused backward. A loss on output positions and a loss on only that returned cache are therefore different training contracts. The explicit CPU reference keeps the returned cache differentiable, so choose the interface according to the actual objective.</Prose>

<Prose>{"The second part of the program constructs both ordinary "}<code>{"Mamba"}</code>{" and "}<code>{"Mamba2"}</code>{" blocks, uses a complete loss→backward→clip→AdamW step, then runs evaluation. These include projections and other block operations absent from our isolated recurrence. Accordingly, the example shows normal package use; its randomly initialized blocks do not match the small classifier. Read "}<a href={"https://github.com/state-spaces/mamba"}>{"the official installation and usage contract"}</a>{" before choosing a build: supported accelerator, compiler and kernel combinations matter. The program needs a compatible CUDA installation and stops with an error without one. "}<strong>{"It has not been run for this page"}</strong>{", so no output is shown."}</Prose>

<StateSpaceProgram file="state_space_library_bridge.py" title="Read the ordinary Mamba scan and complete-block training route" />

<Prose>The per-channel recurrent form carries O(NHK) state for batch N, width H and state K; matrix SSD adds P value columns per head. Training histories and full-block convolution caches add storage. Dense influence matrices serve as small independent references, while the chunked path avoids a sequence-wide T×T allocation and handles a short tail. The finite structured reference includes DPLR, Woodbury and the adjusted read, but specialized Cauchy kernels remain an additional engineering optimization. Evaluate memory traffic and throughput on the actual hardware rather than inheriting a paper's timing for a Python reference.</Prose>

<Prose><strong>Coding task:</strong> the SSD functions already accept an initial matrix state. Extend its contract to a batch with padded positions and independent sequence starts. Let <code>valid[n,t]</code> say whether a position exists and <code>reset[n,t]</code> say whether an existing position begins a new sequence. An invalid position must hold old state and report zero; an active reset must erase incoming memory while retaining the current write. Compare length 7, nonzero initial states and chunk sizes 1, 3 and 8.</Prose>

<details>

<summary>Hint</summary>

<Prose>On padding, use decay one and write/read zero. On an active reset, use decay zero. Apply validity first, so a reset flag on padding does not clear the carried state.</Prose>

</details>

<details>

<summary>Solution and success criteria</summary>

<Prose>For a shaped N×T validity mask and coefficients a:N×T×H, B/C:N×T×H×K, apply the following before calling either reference. Every coefficient must still be finite: zero times NaN is not a safe masking operation.</Prose>
<CodeBlock language="python" filename="padding-and-resets.py">{"keep = valid[..., None]  # N × T × 1, broadcast over heads\na_eff = torch.where(\n    keep,\n    torch.where(reset[..., None], torch.zeros_like(a), a),\n    torch.ones_like(a),\n)\nb_eff = torch.where(keep[..., None], b, torch.zeros_like(b))\nc_eff = torch.where(keep[..., None], c, torch.zeros_like(c))\ny, final = ssd_chunked(a_eff, b_eff, c_eff, v, chunk_size=3, initial=initial)"}</CodeBlock>
<Prose>The padding step becomes identity on state and zero on readout. An active reset severs credit into earlier memory without deleting the current write. Compare outputs and final states with <code>ssd_recurrent</code>, including an entirely padded row and a reset at the first position of a short final chunk. Padding coefficients should receive zero gradient; earlier valid state can still receive credit from a later valid read across padding.</Prose>

</details>

<H2>{"9. Optional extensions: S5 and Mamba-3"}</H2>

<Prose>{"This return visit changes one design choice at a time. S5 changes which input channels share a state. Mamba-3 changes the write approximation, the allowed rotation and the number of independent writes. Relate each change to the earlier picture before comparing model names."}</Prose>

<H3>{"S5: one multi-input, multi-output state"}</H3>

<Prose>Must every input channel have its own bank? Compare three independent two-coordinate memories with one shared three-coordinate memory.</Prose>
<StateSharedMemoryDrawing />
<Prose>The independent banks store six numbers in this drawing. The shared system projects all three inputs into one three-coordinate state, which can represent mixtures across channels before reading them out. In general, H independent K-coordinate banks store HK coordinates. S5 develops a <strong>multi-input, multi-output</strong> system with one shared K-coordinate state. It chooses K as a model capacity, which need not equal the independent bank's total.</Prose>

<Prose>{"hₜ=Āhₜ₋₁+B̄uₜ,  yₜ=Chₜ+Duₜ,"}</Prose>

<Prose>Here B-bar is K×H and C is H×K. The input-channel width H, shared state size K and batch size N retain their earlier meanings. A suitable diagonal parameterization and associative scan provide computation; <code>linear_recurrent</code> above already implements the general shared-state MIMO forward operation.</Prose>

<Prose>{"This distinction is about the shape and sharing of memory, not the invention of recurrence or parallel scan. S5 also connects initialization to the normal HiPPO representation. When intervals vary, discretization can account for them step by step; the scan can still compose the resulting affine maps. "}<a href={"https://arxiv.org/pdf/2208.04933"}>{"S5, §§3.1–3.4"}</a>{"."}</Prose>

<H3>{"Mamba-3: three changes to inspect separately"}</H3>

<Prose>{"Mamba-3, described in a March 2026 paper, extends this family through discretization, rotating state dynamics and richer input/output writes. Look at its three changes one at a time. "}<a href={"https://arxiv.org/pdf/2603.15569"}>{"Mamba-3, §3"}</a>{"."}</Prose>

<Prose>What changes if input evolves during the interval instead of staying fixed? Keep both endpoints in the write, with λ controlling how much comes from the current endpoint.</Prose>
<StateEndpointFlow />
<Prose>There are three branches. The first carries old state. The second propagates the previous endpoint write across the interval and weights it by 1−λ. The third weights the current endpoint by λ. This is a different construction from exact held input in §2; an <strong>exponential-trapezoidal</strong> rule can combine them as</Prose>

<div className="neural-equation"><MathBlock>{"h_t=\\alpha_t h_{t-1}+\\beta_tB_{t-1}x_{t-1}+\\gamma_tB_tx_t,"}</MathBlock></div>

<Prose>{"with αₜ=exp(ΔₜAₜ), βₜ=(1−λₜ)Δₜαₜ and γₜ=λₜΔₜ. In the scalar demonstration, previous state 1, previous input 2, current input 6, B=1, α=.5, Δ=1 and λ=.5 give .5+.5+3=4. Setting λ=1 gives .5+6=6.5. "}</Prose>

<Prose>Why can both endpoints approximate a changing write more accurately? First remove decay and integrate a line rising from 0 to 1.</Prose>
<StateQuadratureDrawing />
<Prose>The exact write is the triangular area 1/2. The endpoint average (0+1)/2 times the interval 1 also gives 1/2; the right-endpoint-only approximation gives 1. This example shows what the second endpoint restores. It does not imply that every learned write varies linearly.</Prose>
<Prose>For the error argument, hold A fixed on one interval and name the transformed forcing g(s)=exp(A(Δ−s))f(s), where f(s)=B(s)x(s). Variation of constants integrates g from 0 to Δ. If g has a bounded continuous second derivative, averaging its endpoint heights has one-step integral error O(Δ³): the remaining curvature term is integrated over an interval of width Δ. Under the stated stability assumptions, the accumulated error over a fixed time horizon is O(Δ²).</Prose>
<Prose>Changing λ away from 1/2 adds Δ(λ−1/2)[f(Δ)−exp(ΔA)f(0)]. For smooth forcing, the bracket is O(Δ), so λ=1/2+O(Δ) keeps this perturbation O(Δ³). A freely learned λ need not satisfy that condition. Nor does this forcing-integral argument automatically prove second-order accuracy for a continuously changing A that was simply frozen over the interval: the operator approximation has its own error. See <a href="https://arxiv.org/html/2603.15569v1">Mamba-3's discretization derivation and assumptions</a>. At a fresh sequence boundary, initialize the previous endpoint write explicitly rather than inventing an earlier observation.</Prose>

<Prose>What can rotation preserve that scalar forgetting cannot? Give each input bit a concrete operation on a two-coordinate state.</Prose>
<StateParityDrawing />
<Prose>Start at [1,0]. Input 1 turns the vector by π; input 0 leaves it alone. The four equal-scale planes show bits [1,0,1,1] producing odd/even parity [1,1,0,1]. The vector's sign carries one piece of discrete history without any new write or radius decay. Positive scalar forgetting times the identity cannot change that direction. A real two-dimensional rotation is</Prose>

<div className="neural-equation"><MathBlock>{"R(\\theta)=\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}."}</MathBlock></div>


<Prose>{"Complex modes are a compact representation of pairs of real coordinates with rotation and decay. This does not say every system with real-valued matrices lacks rotation: the earlier 2×2 oscillator is a real matrix too. The relevant distinction is the permitted transition structure."}</Prose>

<Prose>Must we repeatedly rotate every stored value column? Change to a running coordinate frame, and rotate write/read coordinates together instead.</Prose>
<StateMovingFrameDrawing />
<Prose>The upper planes show a direct geometric turn. For an explicit convention, let φₜ be an angle increment, θₜ=θₜ₋₁+φₜ its accumulated value, and Gₜ=R(θₜ). Choose R(−φₜ) as the direct-frame transition. Then GₜR(−φₜ)=Gₜ₋₁, so expressing the stored state as GₜSₜ cancels its separate turn. Rotate both write and read into the same coordinates: GₜBₜ and GₜCₜ. Orthogonality preserves the read, (GₜCₜ)ᵀ(GₜSₜ)=CₜᵀSₜ. The opposite sign convention works if all three routes change consistently. Mamba-3 uses data-dependent accumulated angles, connecting to <a href="/learn/path/full-curriculum/positional-encodings-sinusoidal-learned-rope-alibi?module=deep-learning-fundamentals">Positional Encodings</a>; ordinary fixed-frequency RoPE instead chooses its angle progression from position.</Prose>

<Prose>Can one time step write several independent directions into the same memory? Add two outer products before increasing the retained state shape.</Prose>
<StateRankDrawing />
<Prose>The first write makes the first diagonal entry; the second makes the other. Their sum is the identity, with rank two, while the state still has two rows and two columns. <strong>Rank</strong> counts independent directions. A single b vᵀ has rank at most one. For a K×P head state, B∈R<sup>K×R</sup> and X∈R<sup>P×R</sup> give BXᵀ of rank at most R. A C∈R<sup>K×R</sup> read produces CᵀS with R×P entries before those read branches are combined.</Prose>

<Prose>For small R relative to K and P, extra arithmetic can reuse the same K×P retained state. Actual latency depends on memory traffic, shapes and kernels. The paper shares parameters to control projection growth; multiplying every projection width by R does not reproduce its complete architecture.</Prose>

<Prose>How are these mechanisms assembled in the official block? The default has no output normalization; the optional output normalization, when enabled, precedes the outside gate.</Prose>
<StateMambaThreeDrawing />
<Prose>The initial projections produce value features, write/read coordinates, gate features and the step, decay, endpoint and angle parameters in parallel. B and C receive their own RMS normalization before learned biases and rotations. This <strong>B/C normalization</strong> is distinct from normalizing the temporal output. The two-endpoint core returns features; optional output RMS normalization comes before multiplying by SiLU(z), then the output projection restores model width. The official Mamba-3 block replaces Mamba-1's short convolution arrangement, so its continuation cannot be described by the old convolution/state tuple.</Prose>
<StateMambaThreeCacheDrawing />
<Prose>Carry cumulative angles, recurrent state and the previous key/value across token boundaries. The key/value recover the previous endpoint write; the angle offsets the next coordinate frame. A fresh independent sequence resets all four. In the explicit coefficient reference, previous outer-product write is cached directly; the complete official block caches the factors separately.</Prose>
<Prose>The <code>endpoint_recurrent</code> function in <code>state-space-operators.py</code> implements the explained running-frame coefficient core, including rank-R writes and the two endpoints. <code>accumulate_angles</code> adds increments to the previous chunk's last angles; <code>endpoint_recurrent</code> receives those already-absolute angles. It must not accumulate them a second time. Its returned state, previous write and last angles are explicit continuation values. The reference compares a separately evolved physical rotating state, complex-pair multiplication and chunked continuation, including gradients; it covers the coefficient core, not every Mamba-3 projection.</Prose>
<StateSpaceProgram file="state-space-operators.py" title="Complete differentiable operators, including the running-frame endpoint core" />
<Prose>For complete library use, <code>state-space-library-extensions.py</code> builds a Mamba-3 residual classifier, performs a loss/backward/AdamW update, then compares full-sequence evaluation with prompt-plus-token continuation using <code>InferenceParams</code>. Use a fresh inference object to restart: resetting an offset is not equivalent to clearing a populated state dictionary. After prefill, it retrieves all four cached arrays and calls the official <code>step</code> method with a two-dimensional [N,D] token, then carries the returned caches forward. This explicit call avoids the current forward-wrapper dispatch mismatch: its continuation branch forwards a [N,1,D] tensor to a step method whose preprocessing expects [N,D]. The program needs CUDA and the Mamba package. It has not been run for this page, so no output is shown.</Prose>
<StateSpaceProgram file="state-space-library-extensions.py" title="Mamba-3 training and token-by-token continuation" />

<Prose>{"The complete architecture also adjusts normalization, learned B/C biases and the local convolution arrangement. Its experiments report particular language-model and state-tracking settings; they do not establish that these mechanisms beat every alternative on all continuous signals, hardware or deployment tasks."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice, explain and transfer"}</H2>

<Prose>These exercises use fresh cases. Work through the arithmetic or the design decision first, then use the hint and the solution to find the step you missed.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Recover both output paths"}</H3>

<Prose>{"A tank controller keeps one memory number. Ā=.4, B̄=2, C=−1, D=.5, the memory starts at h₋₁=−9, and the inputs are [1,−2]. Find both states and both outputs. Then keep the states and change only D: which value of D makes the first output exactly zero, and what is the second output then?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Update the state first. Compute Ch and Du separately before adding them."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"h₀ = .4 × (−9) + 2 × 1 = −1.6, so y₀ = 1.6 + .5 = 2.1. Next h₁ = .4 × (−1.6) + 2 × (−2) = −4.64, so y₁ = 4.64 − 1 = 3.64. For the first output to vanish, 1.6 + D × 1 = 0, so D = −1.6. The second output is then 4.64 + (−1.6) × (−2) = 7.84. The states never changed, because D does not feed them."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Find the stored start from two logs"}</H3>

<Prose>{"Two programs run the same one-number system with C=4 on the same three inputs. The recurrent program logs [17, −10.2, 6.12]. The convolution program, which assumes an empty memory, logs [5, −3, 1.8]. Recover the retention Ā and the memory value the recurrent program started with. What would the two programs’ logs differ by at the next step?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Subtract the logs position by position, then look at the ratio between neighbours."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"The differences are [12, −7.2, 4.32]. Each is −.6 times the one before, so Ā = −.6. The first difference has been retained once and read once: 4 × (−.6) × h₋₁ = 12, so h₋₁ = −5. The next difference is −.6 × 4.32 = −2.592. Retention may be negative; the leftover then flips sign at every step while it shrinks."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Build a memory for a moving cart"}</H3>

<Prose>{"A cart on a frictionless track starts at rest at position 0. At each step the input u changes its velocity by u, and the cart then moves by its new velocity. Write Ā, B̄ and C for a two-number state [position, velocity] that reports the position. Apply it to the pushes [2,0,−2,0]. What are the kernel taps, and what do they say about forgetting?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"The new velocity is v+u. The new position is p plus that new velocity, so u appears in both rows."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Ā = [[1,1], [0,1]], B̄ = [1,1]ᵀ and C = [1,0]. The states are [2,2], [4,2], [4,0] and [4,0], so the reported positions are 2, 4, 4, 4. A single push of 1 leaves the taps 1, 2, 3, 4, …: its effect grows instead of fading. Ā’s eigenvalues are both 1, so this linear memory never forgets a push. Cutting the kernel off at any fixed length would lose real motion."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Match one write rule with the other"}</H3>

<Prose>{"A mode has A=−2, B=3 and Δ=½ ln 5. Its old state is −15 and the held input is 4. Find the new state under the exact held-input update. A program instead uses exp(ΔA) retention with the write ΔBu. What does it return, and which value should replace B so that it returns the exact answer at this Δ?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"exp(−2Δ)=1/5. The exact write coefficient is B(1−1/5)/2."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"Both rules keep −15 / 5 = −3. The exact write coefficient is 3 × .8 / 2 = 1.2, so the exact state is −3 + 1.2 × 4 = 1.8. The program’s write is ΔBu = .804719 × 3 × 4 = 9.656627, which gives 6.656627. To match, B must satisfy ΔB = 1.2, so B = 1.2 / .804719 ≈ 1.491204. A learned B can absorb the difference at one Δ, but not at every Δ at once."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Read a three-row SSD memory"}</H3>

<Prose>{"A head has three memory rows and one value column. It starts empty. Let a₀=.3 and a₁=.6; b₀=[1,0,2] and b₁=[0,−1,1]; c₀=[2,1,0] and c₁=[1,2,1]; v₀=4 and v₁=5. Compute both outputs by recurrence, then check the second one with the influence coefficients."}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"The old input’s coefficient at the second output is a₁ times c₁ᵀb₀. The current input’s is c₁ᵀb₁."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"S₀ = [4, 0, 8]ᵀ, so y₀ = 2 × 4 = 8. Then S₁ = .6 × [4, 0, 8]ᵀ + 5 × [0, −1, 1]ᵀ = [2.4, −5, 9.8]ᵀ and y₁ = 2.4 − 10 + 9.8 = 2.2. With influence coefficients: .6 × 3 × 4 + (−1) × 5 = 7.2 − 5 = 2.2. The value a₀ never mattered, because there was nothing to decay yet."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Does the classifier use the order of the path?"}</H3>

<Prose>Design an experiment on the movement recordings that tests whether the trained models use the order of the 45 positions. Compare three versions of the data: the true order, one fixed shuffle applied to every recording, and a separate random shuffle for each recording. Before running anything, say what should happen to the ordered logistic baseline under the fixed shuffle, and why.</Prose>

<details>

<summary>Hint</summary>

<Prose>The logistic baseline sees 90 numbered inputs. What does a fixed shuffle do to those numbers?</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>Train every model from the beginning on each version, with the same split, several seeds and the epoch chosen on validation data. A fixed shuffle only renames the baseline’s 90 inputs, so its fitted probabilities should stay the same apart from solver tolerance. A temporal mixer, however, loses the neighbourhoods that make a path smooth, so a worse result would show that it uses local order. A separate shuffle per recording removes order for every model; whatever accuracy remains comes from which positions were visited. Choose the comparison before looking at the assessment set, and open that set once.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Count a deployment state"}</H3>

<Prose>{"A model has 20 layers, width 128, state size 32 and two-byte real state coordinates, and it processes a batch of 3. How many bytes does its recurrent state use, and how many MiB is that? How large would it be if every coordinate were stored as complex64? After how many tokens does a full attention cache of the same layers, width, batch and two-byte numbers reach the size of the two-byte state?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Multiply batch, layers, width, state size and bytes. One MiB is 1,048,576 bytes. The attention cache keeps a key and a value for every token."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"3 × 20 × 128 × 32 × 2 = 491,520 bytes, which is .46875 MiB. Complex64 takes eight bytes per coordinate, four times as much: 1.875 MiB. The attention cache grows by 3 × 2 × 20 × 128 × 2 = 30,720 bytes per token, so it reaches 491,520 bytes after 16 tokens and keeps growing."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Follow a decaying clock hand"}</H3>

<Prose>{"A two-number state starts at [2,0]. Each empty step turns it by 60° counterclockwise and keeps 80% of its length. Where is it after three steps? When does it first point along the positive horizontal axis again, and how long is it then? Which retention per step would leave exactly 10% of the length after one full turn?"}</Prose>

<details>

<summary>Hint</summary>

<Prose>{"Keep the angle and the length as two separate numbers."}</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>{"After three steps the angle is 180° and the length is 2 × .8³ = 1.024, so the state is [−1.024, 0]. The full turn takes six steps, and the length is then 2 × .8⁶ = .524288. To keep 10% over six steps, the retention r must satisfy r⁶ = .1, so r = .1"}<sup>{"1/6"}</sup>{" ≈ .681."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Name the movement before it ends"}</H3>

<Prose>An app must announce the movement after it has seen only the first 20 of the 45 positions. Can it use the classifier from §7 unchanged, and does its assessment error describe this use? The dataset chose the 45 positions by spreading them evenly over each whole video. Why does that matter here?</Prose>

<details>

<summary>Hint</summary>

<Prose>List everything that was computed with knowledge of the whole recording.</Prose>

</details>

<details>

<summary>Solution</summary>

<Prose>No to both. The classifier averages 45 feature vectors, and the reported error was measured with all of them. Train on prefixes instead, average only the positions seen so far, and report the error at 20 positions. There is a second problem: spreading 45 positions evenly over a video requires knowing when the video ends. A live app does not know that, so even its first 20 positions would be spaced differently. Record positions at a fixed rate, then build the fitting, validation and assessment data from such recordings.</Prose>

</details></div>

<Prose>{"You are ready to continue when you can explain the write, retain and read paths, derive a kernel with the right starting memory, recognize when content dependence rules out a fixed convolution, and add up one SSD chunk boundary. Continue to "}<a href={"/learn/path/full-curriculum/rwkv-linear-attention-models?module=deep-learning-fundamentals"}>{"RWKV & Linear Attention Models"}</a>{", which builds a recurrent state through another weighted-memory construction."}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and other ways to learn"}</H2>

<Prose>{"Choose a route based on the part you want to understand more deeply. These deepen the explanations; none is required to follow the worked examples on this page."}</Prose>

<ul><li>{""}<strong>{"A literate S4 implementation:"}</strong>{" "}<a href={"https://srush.github.io/annotated-s4/"}>{"Rush and Karamcheti, The Annotated S4"}</a>{". Its match between recurrence and convolution and separate advanced implementation branch are useful after §3. Its JAX/Flax code develops the recurrent and structured frequency routes in one literate program. Compare its finite-length read coefficient with §4 rather than treating it as the physical C without adjustment."}</li></ul>

<ul><li>{""}<strong>{"Continuous systems and the full structured kernel:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2111.00396"}>{"Gu, Goel and Ré, S4"}</a>{". Read §2 for conventions and discretization, then §3 for the computational reason behind normal-plus-low-rank structure. Follow our two-mode example first; the kernel proof is a deeper branch."}</li><li>{""}<strong>{"What memory coefficients mean:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2008.07669"}>{"Gu and colleagues, HiPPO"}</a>{". §§2–3 start from approximation under a measure and derive online updates. Read with the polynomial-reconstruction figure beside you; keep the 1/t factors in the scaled Legendre equation."}</li><li>{""}<strong>{"A more accessible diagonal implementation route:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2206.11893"}>{"Gu and colleagues, S4D"}</a>{". §3 separates discretization, kernel computation and real/complex choices; §4 explains why initialization is more than merely choosing stable eigenvalues."}</li><li>{""}<strong>{"Shared-state MIMO and scans:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2208.04933"}>{"Smith, Warrington and Linderman, S5"}</a>{", §3. Compare the P-dimensional shared state with a bank of independent channel states."}</li><li>{""}<strong>{"Selection and the actual block:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2312.00752"}>{"Gu and Dao, Mamba"}</a>{", §§3.1–3.6 and appendix C. The fixed-spacing versus selective-copy distinction is especially useful; compare the mathematical gate derivation with the separately linked reference scan."}</li><li>{""}<strong>{"Duality from two directions:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2405.21060"}>{"Dao and Gu, SSD/Mamba-2"}</a>{", §§5–7, and the creator's "}<a href={"https://tridao.me/blog/2024/mamba2-part1-model/"}>{"model article"}</a>{" and "}<a href={"https://tridao.me/blog/2024/mamba2-part3-algorithm/"}>{"algorithm article"}</a>{". The articles explain state shape and the four chunk steps with code. The algorithm article also discusses why its shortest pedagogical interchunk implementation is not the optimized work-efficient scan."}</li><li>{""}<strong>{"A spoken alternative with a transcript:"}</strong>{" "}<a href={"https://www.cognitiverevolution.ai/the-state-space-model-revolution-with-albert-gu/"}>{"Albert Gu's conversation on state-space models"}</a>{" includes an embedded video, chapter list and transcript. The state discussion around 30:59 and training-versus-inference discussion around 39:05–49:20 complement §§1,3 and 8; the Mamba-2 comparison follows. Treat its 2024 outlook as historical context."}</li><li>{""}<strong>{"The current family extension:"}</strong>{" "}<a href={"https://arxiv.org/pdf/2603.15569"}>{"Mamba-3"}</a>{", §§3.1–3.4. Read each new recurrence ingredient separately, then inspect the experimental conditions before interpreting the paper's reported gains."}</li><li>{""}<strong>{"Implementation source:"}</strong>{" "}<a href={"https://github.com/state-spaces/mamba"}>{"state-spaces/mamba"}</a>{" and its "}<a href={"https://raw.githubusercontent.com/state-spaces/mamba/main/mamba_ssm/ops/selective_scan_interface.py"}>{"selective scan reference"}</a>{". Use the current environment instructions for full kernels; the CPU programs on this page are separate."}</li><li>{""}<strong>{"Data and reproducible results:"}</strong>{" "}<a href={"https://archive.ics.uci.edu/dataset/181/libras%2Bmovement"}>{"UCI Libras Movement"}</a>{", our "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/data-provenance.md"}>{"data notes"}</a>{", "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/trajectory-results.json"}>{"training results"}</a>{", "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/mechanism-results.json"}>{"mechanism calculations"}</a>{" and "}<a href={"/learn-code/state-space-models-s4-mamba-mamba-2/trajectory_state_models.py"}>{"complete training program"}</a>{". They hold the row roles, errors and calculations behind the examples here."}</li></ul></section>
  </div>
};
