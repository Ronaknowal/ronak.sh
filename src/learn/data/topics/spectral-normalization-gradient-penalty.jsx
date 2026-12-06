import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { Table } from '../../components/lesson-labs/spectral-regularization-reading-flow/SpectralShared.jsx';
import { CriticRouteFigure, DirectionFigure, TwoJobsFigure, SensitivityFigure, CompositionFigure, BypassFigure, CircleFigure, OneRoundFigure, QuotientFigure, ProbeFigure, ObjectivesFigure, BatchFigure, SavedStateFigure, NetworksFigure, DistanceFigure } from '../../components/lesson-labs/spectral-regularization-reading-flow/SpectralFigures.jsx';
import { TransportLab, EnvelopeLab, DirectionLab, RecipesLab, TurningLab, SearchLab, QuotientLab, KernelLab, WindowsLab, PenaltyStepLab, LocationsLab, ProbesLab, AccessLab, MarginLab, SortLab, FlowRateLab } from '../../components/lesson-labs/spectral-regularization-reading-flow/SpectralLabs.jsx';
import { MeasurementLab, ProgressLab, CloudLab, SlopesLab, SurfaceLab, GeneratorLab, Program } from '../../components/lesson-labs/spectral-regularization-reading-flow/SpectralStudyLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';
export default {title:"Spectral Normalization & Gradient Penalty",readTime:"~80 min read + labs and practice",hasIntegratedGuide:true,content:()=> <div className="sn-lesson lesson-flow neural-lesson neural-lesson-neutral"><LessonIntro prerequisites="Matrix multiplication, vector lengths and derivatives; the loss and derivative routes are developed here." sections={[["1-a-critic-that-gives-directions","1. A critic that gives directions"],["2-what-a-sensitivity-limit-says","2. What a sensitivity limit says"],["3-spectral-normalization-control-the-strongest-stretch","3. Spectral normalization: control the strongest stretch"],["4-a-convolution-is-larger-than-its-stored-kernel","4. A convolution is larger than its stored kernel"],["5-gradient-penalty-measure-the-function-where-it-is-sampled","5. Gradient penalty: measure the function where it is sampled"],["6-implement-the-mechanism-without-losing-its-derivatives","6. Implement the mechanism without losing its derivatives"],["7-a-complete-experiment-on-recorded-digit-measurements","7. A complete experiment on recorded digit measurements"],["8-useful-connections-beyond-this-gan","8. Useful connections beyond this GAN"],["9-practice-and-transfer","9. Practice and transfer"],["references-and-another-way-to-learn","References and another way to learn"]]}>Shape a learning signal by controlling what can stretch and by measuring where it changes.</LessonIntro>


<Prose>{"A useful learning signal must respond to a meaningful change in the input. If it reacts enormously to an almost invisible change, optimization can become erratic. If it barely reacts to anything, it cannot tell another model how to improve. This lesson studies two ways to shape that sensitivity: rescale the transformations inside a network, or penalize its measured input gradients."}</Prose>

<Prose>{"The preceding "}<a href={"/learn/path/full-curriculum/boltzmann-machines-restricted-boltzmann-machines-rbm?module=deep-learning-fundamentals"}>{"Boltzmann Machines & Restricted Boltzmann Machines"}</a>{" lesson assigned probability through energy and a normalizing constant. Here a generator produces samples directly, and a second network supplies a learning signal by comparing generated and recorded examples. That second network makes sensitivity a practical concern."}</Prose>

<Prose opening="route">{""}<strong>{"First pass:"}</strong>{" read §§1–6 and the experiment interpretation, then attempt practice 1–6. You need vector lengths, matrix multiplication and the idea that a derivative measures change; these are refreshed below. The normalization derivative, robustness certificate, GroupSort and continuous-time connection are deeper branches. You can read the results of the experiment in §7 before you run its program."}</Prose>

<Prose>{"By the end, you should be able to explain what each method controls, implement the two training updates without reversing their signs, recognize a misleading “1-Lipschitz” claim, and assess generated samples separately from critic regularization."}</Prose>

<H2>{"1. A critic that gives directions"}</H2>

<Prose>How can a model learn to make useful samples when there is no correct answer for each random input? Give it another model that scores its samples, then use the score's derivative to find a direction of improvement.</Prose>

<CriticRouteFigure />

<Prose>Start at the cyan circle and go down. A <strong>generator</strong> G turns a random input z into a generated sample x. Its amber weights θ determine that transformation. A <strong>critic</strong> f turns the sample into one score s. Its amber weights φ are separate from the generator's. A score is an unrestricted number: larger means more favorable under this critic; it is not a probability. Grey arrows carry values forward. The orange dashed arrows carry the derivative of the score back through the sample to the generator's weights.</Prose>

<Prose>Which way should the sample move? The next line shows one small move in each direction.</Prose>

<DirectionFigure />

<Prose>To work the sign by hand, begin with just one coordinate. Recorded samples sit at zero. The generator emits its parameter θ=2; the fixed critic subtracts the sample from zero, so f(x)=−x. The score is −2. Minimize the negative of that score: the generator loss is θ, with derivative +1. Subtracting .1 times that derivative moves the sample to 1.9, toward zero. Reversing the loss sign moves it to 2.1. Later we will return to two real ink measurements, so the score surface can be drawn in two dimensions.</Prose>

<Prose>Which weights should change? Alternate the two jobs: teach the critic to favor recorded samples over generated samples; then hold that critic fixed while teaching the generator to raise its own samples' scores.</Prose>

<TwoJobsFigure />

<Prose>In job 1, recorded and generated samples use the same critic, and only its weights φ are updated. The white bar marked “stop” keeps this update from also training the generator. In job 2, only the generator's weights θ change. The critic's weights are frozen, but the derivative must still pass through the critic to its input. The box with the minus sign gives the generated score minus the recorded score in job 1, and the negative generated score in job 2. R in the equations below adds a regularizer to job 1.</Prose>

<Prose>Two models learning through opposing objectives form a <strong>generative adversarial network (GAN)</strong>. A binary discriminator models a real-versus-generated probability; this Wasserstein critic instead supplies an unrestricted score with a controlled scale.</Prose>

<Prose>{"For the Wasserstein form used here, gradient-descent software minimizes"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}L_D={}&\\mathbb E[f_\\phi(G_\\theta(z))]\\\\&-\\mathbb E[f_\\phi(x)]+R(\\phi),\\\\[4pt]L_G={}&-\\mathbb E[f_\\phi(G_\\theta(z))].\\end{aligned}"}</MathBlock></div>

<Prose>{""}<InlineMath>{"R"}</InlineMath>{" is a critic regularizer when one is used. The minus sign in "}<InlineMath>{"L_G"}</InlineMath>{" matters: minimizing a negative score raises the score. During a critic update, generated inputs are detached from the generator's derivative graph. During a generator update, freeze the critic's parameters but keep derivatives with respect to its input. Detaching the critic's output would remove the generator's learning signal."}</Prose>


<Prose>The stop and fixed-weight routes use the distinction taught in <a href="/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals">Backpropagation &amp; Automatic Differentiation</a>: deciding which parameters can change is separate from deciding whether a derivative can pass through an operation.</Prose>

<Prose>{"Why constrain the critic at all? If any score difference is useful, multiplying all scores by a million appears better to its maximization objective. A limit on sensitivity gives score differences a meaningful scale."}</Prose>

<H3>{"Transport distance supplies that scale"}</H3>

<Prose>Why does a distance between distributions help? Imagine moving one unit of probability mass from the generated square to the recorded circle. The distance has a length even when the two do not overlap. Move the square.</Prose>

<TransportLab />

<Prose>{"The "}<strong>{"Wasserstein-1 distance"}</strong>{" asks for the least cost of moving probability mass from one distribution to another. Moving mass "}<InlineMath>{"a"}</InlineMath>{" through distance "}<InlineMath>{"d"}</InlineMath>{" costs "}<InlineMath>{"ad"}</InlineMath>{". For point masses at zero and "}<InlineMath>{"\\theta"}</InlineMath>{", the answer is "}<InlineMath>{"|\\theta|"}</InlineMath>{": the distance decreases continuously as the generated point approaches the recorded point."}</Prose>

<Prose>{"Under the appropriate transport assumptions, the same quantity can be written as the largest recorded-minus-generated score difference over all 1-Lipschitz critics: critics whose score changes by at most the distance the input moves. On Euclidean space, finite first moments ensure the usual distance is finite. Continuity with respect to generator parameters needs corresponding regularity; it is not a statement about every arbitrary parameterized distribution. A finite trained network searches a restricted family for a limited number of updates, so its observed score difference is not automatically the exact transport distance. "}<a href={"https://proceedings.mlr.press/v70/arjovsky17a/arjovsky17a.pdf"}>{"WGAN, §2–3"}</a>{""}</Prose>

<Prose>{"For comparison, the ideal Jensen–Shannon divergence between two different point masses stays at "}<InlineMath>{"\\log 2"}</InlineMath>{", then becomes zero when they coincide. That explains one difficulty with a particular idealized objective. It does not prove that every practical GAN has zero generator gradient: finite critics and the widely used non-saturating generator loss change the argument. "}<a href={"https://proceedings.neurips.cc/paper_files/paper/2017/file/892c3b1c6dccd52936e27cbd0ff683d6-Paper.pdf"}>{"WGAN-GP, §2.1–2.2"}</a>{""}</Prose>

<H2>{"2. What a sensitivity limit says"}</H2>

<Prose>The transport critic needs a controlled rate of change. What does that mean for an ordinary graph? Compare one input movement with the output movement it causes.</Prose>

<SensitivityFigure />

<Prose>The horizontal cyan move is .02, and the vertical violet move is .06. This straight graph multiplies every input difference by three. A bound of three allows at most .06 of output movement for this .02 input move. Other functions may change by less; a bound is a ceiling, not a required slope.</Prose>
<Prose>{"A function is "}<strong>{""}<InlineMath>{"L"}</InlineMath>{"-Lipschitz"}</strong>{", for specified input and output norms on a specified domain, when"}</Prose>

<div className="neural-equation"><MathBlock>{"\\|f(x)-f(y)\\|\\le L\\|x-y\\|\\quad\\text{for every allowed }x,y."}</MathBlock></div>

<Prose>{"If the input moves .02 units and "}<InlineMath>{"L=3"}</InlineMath>{", the output moves at most .06 units. The bound need not be attained. A constant function is 1-Lipschitz as well as 0-Lipschitz: “1-Lipschitz” means an upper bound of one, not that every slope is exactly one."}</Prose>

<Prose>{"For a continuously differentiable scalar function on a convex region, a gradient norm bounded by "}<InlineMath>{"L"}</InlineMath>{" everywhere gives the corresponding Lipschitz bound. Integrate the directional derivative along the segment from "}<InlineMath>{"x"}</InlineMath>{" to "}<InlineMath>{"y"}</InlineMath>{". Each small output change is bounded by "}<InlineMath>{"L"}</InlineMath>{" times the small input movement, so the accumulated change has the same bound. The same reasoning applies to ordinary continuous piecewise-linear networks by integrating along their pieces, including across corners. Checking a few sample gradients, however, does not establish the premise everywhere."}</Prose>

<Prose>{"Corners are allowed. "}<InlineMath>{"|x|"}</InlineMath>{" and ReLU are 1-Lipschitz even though their ordinary derivative does not exist at zero. The concern is bounded change, not whether a graph has a sharp-looking corner."}</Prose>

<Prose>Can one pair of inputs disprove a claimed bound? The violet graph f(x) = x + ReLU(x − 1) has slope one before its corner at one, and slope two after it. From input a, a limit L allows an output change of at most L times the distance to b. The dashed lines mark the edges of that zone. Find a pair that breaks the limit 1.</Prose>

<EnvelopeLab />

<H3>{"From layers to a whole network"}</H3>

<Prose>How does a limit for one operation become a limit for an entire network? Follow the amber and the pink direction through two matrices: A = diag(3, ⅓) and then B = diag(⅓, 3).</Prose>

<CompositionFigure />

<Prose>A stretches the amber direction to three times its length and shrinks the pink one. B does the opposite, so the circle returns. Real networks also have routes that skip an operation. What does such a bypass add?</Prose>

<BypassFigure />

<Prose>The branch alone changes its output by half of an input move. The bypass adds the whole move, so the block has slope 1.5.</Prose>

<Prose>{"For Euclidean norms, an affine layer "}<InlineMath>{"Wx+b"}</InlineMath>{" has Lipschitz constant "}<InlineMath>{"\\|W\\|_2"}</InlineMath>{", the matrix's maximum stretch of any unit-length direction, called its largest singular value. The bias cancels in differences. For composition, multiply valid layer bounds. ReLU and tanh have bounds one; sigmoid has bound one-quarter; leaky ReLU with negative slope "}<InlineMath>{"\\alpha"}</InlineMath>{" has bound "}<InlineMath>{"\\max(1,|\\alpha|)"}</InlineMath>{". GELU does not have a global bound of one."}</Prose>

<Prose>{"This gives a useful ledger for a computation graph:"}</Prose>

<Table caption="Limits of combined operations" headings={[<>{"Construction"}</>,<>{"Valid bound when the component bounds apply"}</>]} rows={[[<>{"Composition "}<InlineMath>{"g(f(x))"}</InlineMath>{""}</>,<>{""}<InlineMath>{"L_gL_f"}</InlineMath>{""}</>],[<>{"Sum "}<InlineMath>{"f(x)+g(x)"}</InlineMath>{""}</>,<>{""}<InlineMath>{"L_f+L_g"}</InlineMath>{""}</>],[<>{"Residual block "}<InlineMath>{"x+g(x)"}</InlineMath>{""}</>,<>{""}<InlineMath>{"1+L_g"}</InlineMath>{""}</>],[<>{"Concatenation "}<InlineMath>{"(f(x),g(x))"}</InlineMath>{", Euclidean output"}</>,<>{""}<InlineMath>{"\\sqrt{L_f^2+L_g^2}"}</InlineMath>{""}</>],[<>{"Scalar multiplication "}<InlineMath>{"af(x)"}</InlineMath>{""}</>,<>{""}<InlineMath>{"|a|L_f"}</InlineMath>{""}</>]]} />

<Prose>{"A residual branch with bound .5 can produce a block with bound 1.5; the example "}<InlineMath>{"g(x)=.5x"}</InlineMath>{" attains it. LayerNorm, learned gains, pooling and attention also belong in this accounting. Normalizing only dense weights does not certify every other operation in the graph."}</Prose>

<Prose>{"Bounds can be loose. Compose "}<InlineMath>{"A=\\operatorname{diag}(3,1/3)"}</InlineMath>{" with "}<InlineMath>{"B=\\operatorname{diag}(1/3,3)"}</InlineMath>{". The product-of-norms bound is nine, while "}<InlineMath>{"BA=I"}</InlineMath>{" has norm one. The direction stretched by the first map is contracted by the second. A small sampled derivative and a large valid upper bound therefore need not contradict each other."}</Prose>


<Prose>The bypass is the identity route from <a href="/learn/path/full-curriculum/residual-connections-skip-connections?module=deep-learning-fundamentals">Residual Connections &amp; Skip Connections</a>. Adding it helps gradients flow, but also contributes its own forward sensitivity. That is why the whole block needs a bound, rather than only its learned branch.</Prose>

<H2>{"3. Spectral normalization: control the strongest stretch"}</H2>

<Prose>The last drawings showed that direction matters. Now take one map, W = diag(3, 1), and feed it every input of length one. Compare the dashed cyan circle of inputs with the violet shape of their outputs.</Prose>

<CircleFigure />

<Prose>{"Feed every unit-length vector in two dimensions through "}<InlineMath>{"W=\\operatorname{diag}(3,1)"}</InlineMath>{". The unit circle becomes an ellipse with semi-axes three and one. A vector along the first axis is stretched threefold; one along the second is unchanged. The "}<strong>{"spectral norm"}</strong>{" is the largest stretch:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\sigma_1(W)=\\max_{\\|v\\|_2=1}\\|Wv\\|_2."}</MathBlock></div>

<Prose>Which direction is stretched most? A matrix that is not diagonal does not say so at a glance. Here <InlineMath>{"W=\\begin{bmatrix}2&1\\\\0&1\\end{bmatrix}"}</InlineMath>. Turn the cyan input until its violet output is as long as possible. Then add a bias: the outputs move, but every arrow keeps its length.</Prose>

<DirectionLab />

<Prose>{"For nonzero "}<InlineMath>{"W"}</InlineMath>{", exact unit spectral normalization uses"}</Prose>

<div className="neural-equation"><MathBlock>{"\\overline W=W/\\sigma_1(W)."}</MathBlock></div>

<Prose>{"The ellipse of diag(3, 1) now has semi-axes one and one-third. All singular values are divided by the same number. This does not make the map orthogonal, force every singular value to one, or change its rank. A target scale "}<InlineMath>{"c>0"}</InlineMath>{" instead uses "}<InlineMath>{"cW/\\sigma_1(W)"}</InlineMath>{"."}</Prose>


<Prose>{"Normalizing to norm one can enlarge a matrix whose norm is already below one. If the intended operation is only to cap the norm, use "}<InlineMath>{"W/\\max(1,\\sigma_1(W))"}</InlineMath>{". Singular-value clipping is another operation: decompose "}<InlineMath>{"W=U\\Sigma V^T"}</InlineMath>{", cap individual singular values, then reconstruct. Entrywise weight clipping changes matrix coefficients directly and has yet another effect. Its threshold does not set a network's Lipschitz constant to that same threshold."}</Prose>

<Prose>{"The original spectral-normalization method uses a cheaper estimate of the strongest stretch during training. Its paper also studies other GAN losses, so spectral normalization is not tied exclusively to the Wasserstein objective. "}<a href={"https://arxiv.org/pdf/1802.05957"}>{"Miyato et al., §2 and Appendix A"}</a>{""}</Prose>

<Prose>What changes when we normalize, cap or clip? The next lab applies five recipes to the same matrix, <InlineMath>{"W=\\begin{bmatrix}2&1\\\\0&1\\end{bmatrix}"}</InlineMath>. Spectral rescaling divides every coefficient by the largest stretch and multiplies by the target. Cap-only does that only when the stretch exceeds the target. Frobenius rescaling divides by the square-root sum of squared coefficients. Entry clipping caps each coefficient's magnitude; singular clipping caps each singular stretch separately. Make W small: spectral rescaling returns the same shape every time, while “cap only” leaves a small W alone.</Prose>

<RecipesLab />

<H3>{"Power iteration finds a direction as well as a number"}</H3>

<Prose>How can we find the longest direction without a full decomposition? Guess an output direction, then send it back and forth through the map. This is one complete round for diag(3, 1), from left to right.</Prose>

<OneRoundFigure />

<Prose>The vector u lives in output space (violet), and v lives in input space (cyan). Multiply u by Wᵀ to enter input space. Divide by the length to get v. Multiply v by W to return, and divide by the length again. That last length, 2.86, is the estimate of the largest stretch.</Prose>

<Prose>Why does this find the longest direction? Watch Wv over several rounds. This map, diag(3, 2), has two closer stretches, so the turn is slow enough to see. Every arrow ends on the ellipse, so its length is the estimate of that round.</Prose>

<TurningLab />

<Prose>Each round multiplies the part along the longest axis by more than the other part. The arrow therefore turns towards that axis, and its length grows towards 3.</Prose>

<Prose>{"For a nonzero left-side vector "}<InlineMath>{"u"}</InlineMath>{", repeat"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}v\\leftarrow\\frac{W^Tu}{\\|W^Tu\\|_2},\\quad u\\leftarrow\\frac{Wv}{\\|Wv\\|_2},\\\\[4pt]\\widehat\\sigma=u^TWv.\\end{gathered}"}</MathBlock></div>

<Prose>{"Multiplication amplifies components associated with larger singular values. Repeated normalization prevents the vector itself from growing without bound. With a suitable starting component, the process approaches a leading singular direction. Convergence depends on the spectral gap; a starting vector exactly orthogonal to the leading subspace can miss it."}</Prose>

<Prose>{"For "}<InlineMath>{"\\operatorname{diag}(3,1)"}</InlineMath>{", start with "}<InlineMath>{"u=(1,1)/\\sqrt2"}</InlineMath>{". One round produces "}<InlineMath>{"\\widehat\\sigma=2.863564"}</InlineMath>{". Dividing by that estimate leaves a true norm of "}<InlineMath>{"3/2.863564=1.047645"}</InlineMath>{", slightly above one. Starting with "}<InlineMath>{"u=(0,1)"}</InlineMath>{" instead yields an estimate of one forever in exact arithmetic, leaving true normalized norm three. A zero starting vector, or one that "}<InlineMath>{"W^T"}</InlineMath>{" sends to zero, gives no estimate at all."}</Prose>

<Prose>When is the search slow, and when does it fail? Set the first direction, and how strongly the second axis is stretched. The first axis always has stretch 3.</Prose>

<SearchLab />

<Prose>{"Training usually keeps the previous vectors because weights often move incrementally. A kept vector can help, but it does not guarantee accuracy. Near-equal leading singular values slow convergence, and a changed matrix can invalidate a previously good direction. For a dense "}<InlineMath>{"m\\times n"}</InlineMath>{" matrix, one round costs "}<InlineMath>{"O(mn)"}</InlineMath>{" arithmetic with "}<InlineMath>{"O(m+n)"}</InlineMath>{" vector storage beyond the weights. Calling the arithmetic "}<InlineMath>{"O(m+n)"}</InlineMath>{" confuses storage with work."}</Prose>


<H3>{"Deeper: why the normalization stays in the derivative graph"}</H3>

<Prose>The normalized map has two routes from its weights: the numerator and the measured scale. How should a loss derivative follow both?</Prose>

<QuotientFigure />

<Prose>The weights reach the division directly, and again through their largest stretch σ₁. The orange dashed arrows return along both routes. What is lost if we ignore the second one? In the next lab, H is the derivative that arrives at the divided weights. Below it are three versions of the derivative for W: with σ₁ treated as a fixed number, in full, and with the estimate of one power round instead of the exact σ₁.</Prose>

<QuotientLab />

<Prose>{"Let "}<InlineMath>{"H=\\partial L/\\partial\\overline W"}</InlineMath>{", and assume a unique positive leading singular value with unit singular vectors "}<InlineMath>{"u,v"}</InlineMath>{". Since "}<InlineMath>{"d\\sigma_1=\\langle uv^T,dW\\rangle"}</InlineMath>{", differentiating the quotient gives"}</Prose>

<div className="neural-equation"><MathBlock>{"\\frac{\\partial L}{\\partial W}=\\frac{H-\\langle H,\\overline W\\rangle uv^T}{\\sigma_1}."}</MathBlock></div>

<Prose>{"The second term accounts for how changing "}<InlineMath>{"W"}</InlineMath>{" also changes its scale. Treating the entire denominator as a detached constant loses that term. A practical approximation estimates "}<InlineMath>{"u,v"}</InlineMath>{" without differentiating through their iterative search, but computes "}<InlineMath>{"u^TWv"}</InlineMath>{" with "}<InlineMath>{"W"}</InlineMath>{" still in the graph. At a repeated leading singular value, the usual unique-vector derivative needs nonsmooth treatment; the displayed formula assumes uniqueness."}</Prose>

<Prose>The next program checks this formula for <InlineMath>{"W=\\begin{bmatrix}2&1\\\\0&1\\end{bmatrix}"}</InlineMath> against small numerical changes of each weight. The largest difference is below <InlineMath>{"7\\times10^{-12}"}</InlineMath>. Such a check can find a programming error; it is not a proof for all matrices. The program also computes the other small examples of this lesson, and it reads the <a href="/learn-code/spectral-normalization-gradient-penalty/calculated-inputs.json">saved results of §7</a>.</Prose>

<Program file="sensitivity-calculations.py" title="The small sensitivity examples" />

<H2>{"4. A convolution is larger than its stored kernel"}</H2>

<Prose>The sliding operation is the same one developed in <a href="/learn/path/full-curriculum/convolution-pooling-receptive-fields?module=deep-learning-fundamentals">Convolution, Pooling &amp; Receptive Fields</a>. Here we ask a new question: how strongly can that entire reused operation stretch an input difference?</Prose>

<Prose>{"A kernel is reused at many spatial locations. Flattening its stored coefficients into a matrix does not generally produce the matrix that maps an entire image to its entire output."}</Prose>

<Prose>Which cells does one reused kernel connect? The kernel below has two numbers, both 1. Each output multiplies two neighbouring inputs by them and adds the products. Follow the thick lines: the middle input reaches both outputs. Then change the kernel.</Prose>

<KernelLab />

<Prose>{"For input "}<InlineMath>{"(x_1,x_2,x_3)"}</InlineMath>{" and valid stride-one kernel "}<InlineMath>{"[1,1]"}</InlineMath>{","}</Prose>

<div className="neural-equation"><MathBlock>{"y=\\begin{bmatrix}x_1+x_2\\\\x_2+x_3\\end{bmatrix},\\quad A=\\begin{bmatrix}1&1&0\\\\0&1&1\\end{bmatrix}."}</MathBlock></div>

<Prose>{"The stored row kernel has norm "}<InlineMath>{"\\sqrt2"}</InlineMath>{". The full operator has norm "}<InlineMath>{"\\sqrt3"}</InlineMath>{", because the shared middle input contributes to both outputs. Dividing the kernel by "}<InlineMath>{"\\sqrt2"}</InlineMath>{" therefore leaves a full-operator norm of "}<InlineMath>{"\\sqrt{3/2}\\approx1.224745"}</InlineMath>{"."}</Prose>

<Prose>{"Now use four inputs and stride two: the two windows do not overlap. The full operator consists of two disjoint copies of that row kernel; dividing by "}<InlineMath>{"\\sqrt2"}</InlineMath>{" gives norm one. A four-position circular stride-one convolution has full norm two before normalization, leaving "}<InlineMath>{"\\sqrt2"}</InlineMath>{" after the same kernel rescaling. Padding, stride, spatial size and overlap are part of the operator definition."}</Prose>

<Prose>Which of these settings let the windows act together? Change them for the kernel [1, 1], and compare the stretch of the whole map with the kernel's own length.</Prose>

<WindowsLab />


<Prose>{"This does not make kernel spectral normalization useless. It changes how strongly weights can act and is widely studied as a regularizer. It does mean that a certificate about the whole convolution requires an appropriate operator bound or computation. Fourier-based exact results for circular convolutions have their own boundary assumptions; they cannot silently be applied to every zero-padded convolution. "}<a href={"https://arxiv.org/pdf/1805.10408"}>{"Sedghi et al., operator analysis"}</a>{""}</Prose>

<H2>{"5. Gradient penalty: measure the function where it is sampled"}</H2>


<Prose>Choose the place to measure before defining the penalty. The probe lies between a recorded and a generated sample. A random share ε, between zero and one, says how close it is to the recorded one; here ε is one half. The critic is 3x₁ + 4x₂.</Prose>

<ProbeFigure />

<Prose>The white diamond is the probe, called <InlineMath>{"\\widehat x"}</InlineMath> in the equation below. The orange arrow is the derivative of the score there. Its two parts are 3 and 4, so its length is five. A target-one penalty squares the distance between that length and one, then multiplies by a chosen nonnegative strength λ. Average that result across newly sampled inputs.</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{gathered}\\widehat x=\\epsilon x+(1-\\epsilon)\\widetilde x,\\\\[4pt]R_{GP}=\\lambda\\,\\mathbb E\\left[(\\|\\nabla f(\\widehat x)\\|_2-1)^2\\right].\\end{gathered}"}</MathBlock></div>

<Prose>{"It asks a direct question about the complete critic: how sensitive is its score at this interpolated input? The derivative is with respect to input coordinates, not the critic's parameters. Training then differentiates the penalty with respect to parameters, which requires a derivative graph through that first derivative."}</Prose>

<Prose>{"Why target one? Under the transport theorem's conditions, an optimal critic has unit directional slope along relevant transport segments. Actual WGAN-GP samples random recorded/generated pairs, not a solved optimal transport coupling. The method uses that theory as motivation for a practical sampled regularizer. Its finite samples and soft penalty do not impose a global hard constraint. "}<a href={"https://proceedings.neurips.cc/paper_files/paper/2017/file/892c3b1c6dccd52936e27cbd0ff683d6-Paper.pdf"}>{"Gulrajani et al., Proposition 1 and §4"}</a>{""}</Prose>

<H3>{"Work through a penalty update"}</H3>

<Prose>Follow a penalty through a linear critic. Its score is w₁x₁+w₂x₂, so the input-gradient vector is the parameter pair w. Begin with w = (3, 4), penalty strength λ = 2 and a preferred length of one, the dashed circle. One step subtracts the penalty's derivative times the step size. Where does it land?</Prose>

<PenaltyStepLab />

<Prose>{"For "}<InlineMath>{"f_w(x)=w^Tx"}</InlineMath>{", the input gradient is simply "}<InlineMath>{"w"}</InlineMath>{". Let "}<InlineMath>{"w=(3,4)"}</InlineMath>{", whose Euclidean norm is five, and let "}<InlineMath>{"\\lambda=2"}</InlineMath>{". The penalty is "}<InlineMath>{"2(5-1)^2=32"}</InlineMath>{". For nonzero "}<InlineMath>{"w"}</InlineMath>{", its parameter derivative is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\\nabla_wR&=2\\lambda(\\|w\\|_2-1)\\frac{w}{\\|w\\|_2}\\\\&=(9.6,\\,12.8).\\end{aligned}"}</MathBlock></div>

<Prose>{"A penalty-only descent step of size .1 gives "}<InlineMath>{"w'=(2.04,2.72)"}</InlineMath>{", norm 3.4 and penalty 11.52. It moved toward norm one without jumping directly there. In GAN training, the adversarial-loss gradient is added to this gradient; the result need not decrease the penalty every step."}</Prose>


<Prose>Is a gradient length of one always the goal? Three penalties prefer different functions: one has target one, one only limits steep slopes, and one is centered on zero.</Prose>

<ObjectivesFigure />

<Table caption="The same three penalties at four gradient lengths" headings={[<>{"Gradient norm "}<InlineMath>{"r"}</InlineMath>{""}</>,<>{""}<InlineMath>{"(r-1)^2"}</InlineMath>{""}</>,<>{""}<InlineMath>{"\\max(0,r-1)^2"}</InlineMath>{""}</>,<>{""}<InlineMath>{"r^2"}</InlineMath>{""}</>]} rows={[[<>{"0"}</>,<>{"1"}</>,<>{"0"}</>,<>{"0"}</>],[<>{".5"}</>,<>{".25"}</>,<>{"0"}</>,<>{".25"}</>],[<>{"1"}</>,<>{"0"}</>,<>{"0"}</>,<>{"1"}</>],[<>{"2"}</>,<>{"1"}</>,<>{"1"}</>,<>{"4"}</>]]} />

<Prose>{"The target-one penalty (amber) punishes a constant function, even though that function satisfies the 1-Lipschitz upper bound. The upper-limit penalty (dashed cyan) does not punish slopes below one. The zero-centered penalty (violet) favors a zero gradient at the sampled locations. Those are different objectives, not alternative spellings of the same constraint."}</Prose>

<H3>{"R1 and R2 change both the target and sampling location"}</H3>

<Prose>What if we prefer zero sensitivity, and choose only one of the two data sources? R1 measures the squared length of the input gradient at recorded inputs; R2 measures it at generated inputs. WGAN-GP instead targets norm one between them. Use one critic for all three: f(x) = x + 4 ReLU(x − 2), with slope one before two and slope five after it. The recorded input is zero and the generated input is three. Move the diamond between them.</Prose>

<LocationsLab />

<Prose>{"R1 uses "}<InlineMath>{"\\frac\\gamma2\\mathbb E_{x\\sim p_{data}}\\|\\nabla_x f(x)\\|^2"}</InlineMath>{"; R2 uses the corresponding expectation on generated inputs. They are zero-centered penalties at different distributions. Moving WGAN-GP's target-one penalty onto real inputs alone does not turn it into R1. Their convergence analysis establishes local results under explicit assumptions near an appropriate equilibrium, not unconditional convergence of every large GAN. "}<a href={"https://proceedings.mlr.press/v80/mescheder18a/mescheder18a.pdf"}>{"Mescheder et al., §4"}</a>{""}</Prose>


<Prose>{"Lazy application every "}<InlineMath>{"k"}</InlineMath>{" updates can multiply the regularizer by "}<InlineMath>{"k"}</InlineMath>{" to preserve its expected contribution under that sampling schedule. This does not make the finite optimizer trajectory identical, and optimizer adjustments may be needed. Choose and document the procedure rather than treating a popular interval as a theorem."}</Prose>

<H3>{"A penalty can miss a steep region completely"}</H3>

<Prose>Does a good result at a few probes tell us about every other input? This critic is the one from the last lab, steeper after its corner at two. Its slope is measured at three probes only. Move the third probe across the corner.</Prose>

<ProbesLab />

<Prose>{"For a separate hand calculation, move that kink to one and use "}<InlineMath>{"f(x)=x+4\\operatorname{ReLU}(x-1)"}</InlineMath>{". At sampled points −.5, 0 and .5, the derivative is one and the target-one penalty is zero. At "}<InlineMath>{"x=2"}</InlineMath>{", the derivative is five and the unweighted penalty is sixteen. The global Lipschitz constant is five."}</Prose>


<H3>{"Per-example gradients need per-example functions"}</H3>

<Prose>{"The usual code obtains gradients of the sum of batch scores. If each score depends only on its own input, this yields each example's input gradient. Batch-dependent operations can break that interpretation."}</Prose>

<Prose>What goes wrong when examples influence each other? This small circuit centers a batch of two numbers. Each score takes half of its own input and subtracts half of the other, so both inputs reach both scores.</Prose>

<BatchFigure />

<Table caption="Derivative of each score, and of their sum" headings={['Output', 'for x₁', 'for x₂']} rows={[['f₁', '½', '−½'], ['f₂', '−½', '½'], ['f₁ + f₂', '0', '0']]} />

<Prose>{"For two scalar inputs, define "}<InlineMath>{"f_1=(x_1-x_2)/2"}</InlineMath>{", "}<InlineMath>{"f_2=(x_2-x_1)/2"}</InlineMath>{". Each score has self-derivative .5, but the gradient of "}<InlineMath>{"f_1+f_2"}</InlineMath>{" is zero. Batch centering has coupled the examples, and summing scores cancels their derivatives. This small Jacobian explains why ordinary training-mode BatchNorm is problematic in the standard WGAN-GP calculation. Per-example LayerNorm avoids that specific batch coupling, but its own sensitivity still depends on its formula, gain and epsilon."}</Prose>


<H2>{"6. Implement the mechanism without losing its derivatives"}</H2>

<Prose>What does a layer have to store? Three things: the weights that the optimizer trains, the two search directions, and the divided weights that the layer really uses.</Prose>

<SavedStateFigure />

<Prose>The amber W is trained. The directions u and v are saved with the model but not trained; such saved state is called a <strong>buffer</strong>. Together with W they give the estimate uᵀWv, and the division gives the matrix that the layer uses.</Prose>

<Prose>In training mode, every read of the weight also updates u and v. In evaluation mode they stay as they are. What does that do to the divisor? Both modes below start from the same saved directions for diag(3, 2).</Prose>

<AccessLab />

<Prose>Training mode moves the divisor towards the true stretch 3. Evaluation mode repeats the same estimate, so the layer keeps more stretch than intended.</Prose>

<Prose>{"For dense layers, PyTorch's parametrization API attaches spectral normalization to the weight. Training-mode weight access updates estimated singular vectors; evaluation mode freezes those iterations. Thus the number of accesses is part of the procedure, not simply the number of optimizer steps. A shared forward for recorded and generated inputs is easy to reason about. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.utils.parametrizations.spectral_norm.html"}>{"PyTorch 2.14 spectral normalization"}</a>{""}</Prose>

<Prose>{"The complete experiment below uses the maintained API instead of a custom wrapper. A custom implementation must correctly handle device/dtype buffers and multiple forwards before backward; mutating cached vectors that autograd still needs can invalidate the graph. Do not replace the standard implementation with a shorter wrapper merely to reduce displayed lines."}</Prose>

<Prose>{"For gradient penalty, keep the returned tensor until "}<InlineMath>{"L_D"}</InlineMath>{" is differentiated. Converting it to a Python number with "}<code>{".item()"}</code>{" is appropriate for logging after detaching, but not for the optimized loss. Use "}<code>{"create_graph=True"}</code>{" for the input derivative, detach generator-produced samples in the critic phase, and flatten all non-batch input dimensions when taking each gradient norm. Interpolation needs one scalar per example broadcast over that example's coordinates."}</Prose>

<Prose>{"There are numerical choices too. A zero matrix has no nonzero singular direction and cannot be divided by its norm; a tiny estimate requires an explicit policy. The training program uses ordinary nonzero initialization and checks actual finite outputs. Reduced precision can affect both norm estimation and the higher-order derivative calculation; first get a reference result in 32-bit precision, then check the mixed-precision version against it."}</Prose>

<Prose>{"At export, evaluation mode plus "}<code>{"remove_parametrizations(layer, \"weight\", leave_parametrized=True)"}</code>{" keeps the current effective weight. Removing the parametrization need not restore the raw unnormalized weight. The sensitivity program above checks that a small dense layer gives identical outputs before and after this step. A frozen approximate norm remains approximate; exporting it does not upgrade it into a certificate. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.utils.parametrize.remove_parametrizations.html"}>{"PyTorch removal contract"}</a>{""}</Prose>


<H2>{"7. A complete experiment on recorded digit measurements"}</H2>

<Prose>{"The question is modest: "}<strong>{"how do three ways of controlling the critic behave while a generator learns the distribution of two real ink measurements?"}</strong>{" This is small enough to plot every recorded point and inspect a learned score surface."}</Prose>

<Prose>How does an image become two numbers? Add up the ink in its left half and in its right half. Choose any of the 400 digits.</Prose>

<MeasurementLab />

<Prose>{"The "}<a href={"/learn-code/spectral-normalization-gradient-penalty/digits-400.csv"}>{"CSV file"}</a>{" contains 400 real 8×8 optical digit images, selected as the first 40 examples of each digit from the scikit-learn copy of the UCI dataset. Each integer pixel is between zero and sixteen. For each half-image, sum its 32 pixels and divide by "}<InlineMath>{"32\\times16=512"}</InlineMath>{". The two resulting coordinates are average normalized ink on the left and right. Class labels are not used for training or splitting. "}<a href={"https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits"}>{"Dataset source and attribution"}</a>{""}</Prose>

<Prose>{"Different images sometimes give the same pair. Such images always stay in the same part of the data, and all of them are kept. A seeded random split of the 394 different pairs gives "}<strong>{"241 fitting images, 79 development images and 80 assessment images"}</strong>{". The "}<a href={"/learn-code/spectral-normalization-gradient-penalty/data-provenance.md"}>{"notes about the data"}</a>{" describe the split and the software versions. The images do not say who wrote them, so one writer can occur in more than one part."}</Prose>

<Prose>What do the two learned functions contain? Every dot is one number, every line is one weight, and the numbers flow from left to right.</Prose>

<NetworksFigure />

<Prose>{"The generator has widths 2→24→24→2, ReLU hidden activations and sigmoid outputs, with 722 parameters. The critic has widths 2→24→24→1, leaky-ReLU slope .2 and an unrestricted scalar output, with 697 parameters. There is no BatchNorm. Compare entrywise clipping at .1, target-one gradient penalty with "}<InlineMath>{"\\lambda=10"}</InlineMath>{", and one-iteration spectral normalization on each dense critic weight. All three use the same Wasserstein-style losses."}</Prose>

<Prose>{"For each method, seeds 11, 29 and 47 give paired raw initializations and data/latent draws. Train for 600 generator updates with three critic updates per generator update, batch size 64 and Adam rate .001, betas "}<InlineMath>{"(0,.9)"}</InlineMath>{". Gradient-penalty interpolation has a separate random stream so it does not alter the common data draws. These choices were fixed before the run. The distance to the development images was recorded after 1, 100, 300 and 600 updates, but it did not select a model. All nine final models are reported, including the poor ones."}</Prose>

<H3>{"Measure a distributional discrepancy independently of critic loss"}</H3>

<Prose>How can we compare distributions without calling critic loss sample quality? Project all points onto one direction, so that every point becomes one number. Then pair the recorded and the generated numbers in sorted order. This small example has two of each.</Prose>

<DistanceFigure />

<Prose>The first pair does not move. The second moves .25 and carries half of the mass, so the distance is ½ × 0 + ½ × .25 = .125.</Prose>

<Prose>{"Draw the same 256 latent vectors for every final generator. Project generated and recorded pairs onto 64 equally spaced unit directions with angles "}<InlineMath>{"j\\pi/64"}</InlineMath>{". In each one-dimensional projection, compute the empirical Wasserstein-1 distance, then average. Sorting and integrating the empirical cumulative-distribution difference gives each one-dimensional value, including when sample counts differ."}</Prose>

<Prose>{"This is a "}<strong>{"finite directional average of empirical W1"}</strong>{", not exact two-dimensional W1, FID or a log likelihood. Its units are normalized ink coordinates. It can miss differences between the chosen projections and is subject to finite-sample variation. A simple baseline samples 256 fitting pairs with replacement using a fixed seed; it needs no neural training. Its assessment discrepancy is "}<strong>{".010039"}</strong>{"."}</Prose>

<Table caption="Distance to the assessment images after training; lower is closer" headings={[<>{"Method"}</>,<>{"Seed 11"}</>,<>{"Seed 29"}</>,<>{"Seed 47"}</>]} rows={[[<>{"Entrywise clipping"}</>,<>{".047078"}</>,<>{".031269"}</>,<>{".035174"}</>],[<>{"Gradient penalty"}</>,<>{".150081"}</>,<>{".277581"}</>,<>{".318414"}</>],[<>{"Spectral normalization"}</>,<>{".018989"}</>,<>{".013203"}</>,<>{".016699"}</>]]} />

<Prose>{"Spectral normalization is best among these nine neural runs, but the resampling baseline is better still. The experiment therefore does not show that a neural generator is necessary for this task. Nor does one fixed budget settle which regularizer is best after suitable tuning on a different problem."}</Prose>

<Prose>These scores come from PyTorch 2.14.0. Another PyTorch version gives different GAN scores. With PyTorch 2.6.0, for example, gradient penalty with seed 47 gives .149657 instead of .318414. Spectral normalization stays the best of the three, and resampling stays better still.</Prose>

<Prose>Does longer training always help? Compare the three methods for each seed. Only the marked updates were measured; the lines between them only guide the eye.</Prose>

<ProgressLab />

<Prose>The gradient-penalty runs get worse at the end of training. To see what a generator really produces, look at its pairs among the recorded ones.</Prose>

<CloudLab />

<Prose>{"A second question is how steep the critics became:"}</Prose>

<Table caption="Slopes of the three critics with seed 11" headings={[<>{"Seed 11 critic"}</>,<>{"Maximum gradient on 80 assessment points"}</>,<>{"Maximum on a 41×41 input grid"}</>,<>{"Product of exact effective matrix norms"}</>]} rows={[[<>{"Clipping"}</>,<>{".008889"}</>,<>{".018682"}</>,<>{".193269"}</>],[<>{"Gradient penalty"}</>,<>{"1.006960"}</>,<>{"1.088335"}</>,<>{"3.471948"}</>],[<>{"Spectral normalization"}</>,<>{".007496"}</>,<>{".237637"}</>,<>{"1.000043"}</>]]} />

<Prose>{"The spectral product is slightly above one because training used an estimate. Its much smaller observed gradients illustrate a loose product bound. The gradient-penalty model's individual assessment gradient norms range from .737725 to 1.006960: their maximum is near the target, while its generated pairs remain poor. Better local sensitivity behavior is not equivalent to better generated data."}</Prose>

<Prose>How far apart are the measured slopes and the upper bound for the other runs? Each short line is the slope at one assessment image.</Prose>

<SlopesLab />

<Prose>A slope also has a direction. The next plane is colored by the critic's score, and the arrows point to higher scores. A generated pair at the white dot would be moved along the thick white arrow.</Prose>

<SurfaceLab />

<Prose>The generator is a fixed function as well. Give it any two random numbers and see where they land. Then compare two changes. Swapping the two inputs moves the output. Swapping the inputs and also the two columns of the first weight matrix only renames them, so the output stays.</Prose>

<GeneratorLab />

<H3>Run the experiment</H3>

<Prose>{"Save the CSV file beside the program. The results on this page come from Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and PyTorch 2.14.0+cpu with one CPU thread. Install compatible packages in an isolated environment, then run "}<code>{"python critic-regularization-study.py"}</code>{". The program reads the digits, splits them, trains all nine models, measures them, and writes the weights and results. It does not download anything."}</Prose>

<Prose>{"The "}<a href={"/learn-code/spectral-normalization-gradient-penalty/critic-regularization-study.py"}>{"complete program"}</a>{" is printed below. It uses small explicit training steps and saves every number that this section shows."}</Prose>

<Program file="critic-regularization-study.py" title="The complete training program" />

<H3>{"Implement and deliberately change the training"}</H3>

<Prose>{"The two programs expose different mechanisms. In "}<a href={"/learn-code/spectral-normalization-gradient-penalty/sensitivity-calculations.py"}>{"sensitivity-calculations.py"}</a>{", "}<code>{"power_trace"}</code>{" constructs repeated matrix/vector products and normalization, and the normalization-gradient calculation differentiates through the weight-dependent scale. In "}<a href={"/learn-code/spectral-normalization-gradient-penalty/critic-regularization-study.py"}>{"critic-regularization-study.py"}</a>{", "}<code>{"gradient_penalty"}</code>{" constructs interpolation points, input derivatives and the differentiable norm penalty; "}<code>{"main"}</code>{" composes that operation with a complete critic/generator training loop. Nothing in the penalty is delegated to an unexplained “WGAN loss” call."}</Prose>

<Prose>{"The ordinary spectral-normalization route is the same program's "}<code>{"torch.nn.utils.parametrizations.spectral_norm(layer, n_power_iterations=1)"}</code>{". Its trainable original weight, computed normalized weight and power-vector buffers are distinct state. Calling a layer twice in training mode can perform two power-vector updates; the joined real/fake forward intentionally gives both groups one common effective weight. Critic evaluation mode freezes power-vector iteration during the generator step, while "}<code>{"requires_grad_(False)"}</code>{" freezes critic parameters: input derivatives still connect the generator to its objective. The export calculation in "}<code>{"sensitivity-calculations.py"}</code>{" checks that removing the parametrization with "}<code>{"leave_parametrized=True"}</code>{" preserves the current function. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.utils.parametrizations.spectral_norm.html"}>{"Maintained API and mode semantics"}</a>{"."}</Prose>

<Prose>{"This is the useful division of control: own the desired penalty, sample distribution and update schedule; delegate module registration, persistent buffers and serialization to the maintained parametrization. One power iteration is an estimator, not an exact largest singular value. Comparing it with an SVD on a tiny matrix diagnoses estimation error; it does not make the SVD algorithm the usual per-training-step choice. Dense power iteration costs O(mn) per iteration with O(m+n) vector state beyond the weight; an exact SVD has a different cost. Input-gradient penalties retain an extra derivative graph and require per-example critic independence for the sum trick used here."}</Prose>

<Prose>{""}<strong>{"Change the penalty."}</strong>{" Replace the interpolated unit-target penalty by an R1 penalty on real inputs, keeping the critic objective's other terms fixed. Which lines of the program change?"}</Prose>

<details><summary>Hint and reasoned solution</summary>

<Prose>{"Use "}<code>{"points = real.detach().requires_grad_(True)"}</code>{", evaluate the critic, and obtain "}<code>{"gradients = torch.autograd.grad(values.sum(), points, create_graph=True)[0]"}</code>{". With a coefficient λ, the zero-centered term is "}<code>{"λ * gradients.flatten(1).square().sum(1).mean()"}</code>{". There is no subtraction of one and no fake/interpolation sampling. Some conventions write γ/2 instead of λ; map the coefficient explicitly. Preserve "}<code>{"create_graph=True"}</code>{" when updating critic parameters through this derivative. To check the code, use the linear critic D(x) = wᵀx: the added objective is λ‖w‖² and its weight derivative is 2λw. It does not depend on where the inputs are. It is not a global Lipschitz certificate."}</Prose>

</details>

<H2>{"8. Useful connections beyond this GAN"}</H2>

<H3>{"A robustness margin needs the right output difference"}</H3>

<Prose>Can the same sensitivity geometry tell us how far an input can move before a decision changes? Switch from a GAN critic to a two-output linear classifier. Its weight matrix is the identity, so its two logits are simply the two input coordinates. Class 0 uses the first component (F₁ in the equation below); class 1 uses the second (F₂). A logit is an unnormalized score; the larger score wins. On the white line the two scores tie. Every move that stays inside the violet circle keeps class 0 ahead.</Prose>

<MarginLab />

<Prose>{"A classifier chooses the largest logit. Suppose its two logits at "}<InlineMath>{"x=(2,0)"}</InlineMath>{" are produced by "}<InlineMath>{"F(x)=(x_1,x_2)"}</InlineMath>{". The winning gap is two. The vector-valued map has Euclidean Lipschitz constant one, but the "}<strong>{"difference"}</strong>{" "}<InlineMath>{"F_1-F_2"}</InlineMath>{" has constant "}<InlineMath>{"\\sqrt2"}</InlineMath>{". Any perturbation of norm strictly below "}<InlineMath>{"2/\\sqrt2=\\sqrt2"}</InlineMath>{" preserves the positive gap. Perturbation "}<InlineMath>{"(-1,1)"}</InlineMath>{", whose norm is exactly "}<InlineMath>{"\\sqrt2"}</InlineMath>{", reaches a tie."}</Prose>

<Prose>{"More generally, if a joint logit vector has bound "}<InlineMath>{"L"}</InlineMath>{", a pairwise logit difference has bound at most "}<InlineMath>{"\\sqrt2L"}</InlineMath>{". A positive gap "}<InlineMath>{"m"}</InlineMath>{" therefore gives the sufficient radius "}<InlineMath>{"m/(\\sqrt2L)"}</InlineMath>{" for that competitor. If each logit separately has bound "}<InlineMath>{"L"}</InlineMath>{", the direct sum bound is "}<InlineMath>{"2L"}</InlineMath>{". For multiple competitors, take the smallest valid radius. Include input preprocessing and the domain in the bound. A power-iteration estimate or a sampled gradient maximum alone is insufficient evidence for this certificate."}</Prose>

<Prose>{"This is a useful application of the same geometry: the matrix stretch becomes a bound on a decision change. It is not a claim that adding spectral normalization alone makes a classifier robust to every perturbation."}</Prose>


<H3>{"Bounded slope can still limit expressive power"}</H3>

<Prose>A tight layer bound is useful only if later operations do not throw away the direction we need. Send two numbers through both operations: GroupSort puts them in order and keeps both, while ReLU replaces a negative number by zero. Compare the lengths.</Prose>

<SortLab />

<Prose>{"ReLU can remove a component's derivative entirely on its inactive side. A network constrained at every layer may lose useful gradient magnitude through repeated such operations. "}<strong>{"GroupSort"}</strong>{" instead sorts small groups of activations; within a region where their order is fixed, it permutes components and preserves their Euclidean length. Sorting supplies nonlinearity without discarding that local derivative magnitude."}</Prose>

<Prose>{"For two values "}<InlineMath>{"(a,b)"}</InlineMath>{", GroupSort returns "}<InlineMath>{"(\\min(a,b),\\max(a,b))"}</InlineMath>{". Their order can change as inputs change, producing a nonlinear piecewise-defined function. This helps explain why the activation and the norm constraint must be designed together. The original universal-approximation theorem uses specified mixed norms: a first-layer "}<InlineMath>{"p\\to\\infty"}</InlineMath>{" bound and subsequent infinity-norm bounds. It does not establish that any spectrally normalized ReLU network, or every Euclidean GroupSort construction, approximates every Lipschitz function. "}<a href={"https://proceedings.mlr.press/v97/anil19a/anil19a.pdf"}>{"Anil et al., architecture and Theorem 3"}</a>{""}</Prose>


<H3>{"Continuous-time sensitivity is about trajectories too"}</H3>

<Prose>What if depth is a continuous evolution rather than a stack of discrete layers? A trajectory is the state traced over time. Begin with the simple rule h′ = a·h: the state changes at a rate of a times its current value. Two states start at 1 and 1.1 and follow the same rule. The first plot shows both; the second shows the distance between them and the largest distance that the bound allows. Try a negative rate: the states approach each other, while the bound still grows.</Prose>

<FlowRateLab />

<Prose>{"In an ODE "}<InlineMath>{"dh/dt=f(h,t)"}</InlineMath>{", a Lipschitz bound in "}<InlineMath>{"h"}</InlineMath>{", together with appropriate continuity conditions, helps establish uniqueness and bound how two trajectories separate. A typical bound is "}<InlineMath>{"\\|h(t)-\\widetilde h(t)\\|\\le e^{Lt}\\|h(0)-\\widetilde h(0)\\|"}</InlineMath>{". An upper bound on growth is not a promise of contraction. The simple field "}<InlineMath>{"f(h)=Lh"}</InlineMath>{" has bounded slope but unbounded values as "}<InlineMath>{"|h|"}</InlineMath>{" grows and exponentially separating trajectories when "}<InlineMath>{"L>0"}</InlineMath>{"."}</Prose>

<Prose>{"The later "}<a href={"/learn/path/full-curriculum/neural-ode-continuous-depth-models?module=deep-learning-fundamentals"}>{"Neural ODE & Continuous-Depth Models"}</a>{" lesson develops that connection and the separate numerical-solver questions. A layer norm bound alone does not prescribe a safe solver step size."}</Prose>


<H3>{"Diagnose the observed failure before changing methods"}</H3>

<Prose>{"If a critic has non-finite values, first inspect input scales, actual norms and derivative paths. If a penalty stays near its target but samples remain poor, inspect the generated distribution, capacity, update balance and training trajectory. If a tight product bound removes too much sensitivity, consider whether the architecture and desired constraint fit the task. Combining spectral normalization and a sampled penalty can be meaningful because they act through different mechanisms."}</Prose>

<Prose>{"Compare equal objectives and report changed choices. Critic-loss signs and offsets, penalty terms and output scales make raw losses across different setups difficult to compare. For a binary discriminator, a summed real/fake BCE near "}<InlineMath>{"2\\log2"}</InlineMath>{" is the value obtained by .5 predictions, not proof of perfect separation. A near-zero Wasserstein-style critic difference can indicate indistinguishable distributions or an uninformative critic. Use independent data-space or task-appropriate evaluation to tell these possibilities apart."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice and transfer"}</H2>

<Prose>{"Attempt each question before opening its help. The early questions check mechanisms; later ones ask you to diagnose a system."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>1. Two ways to rescale</H3>

<Prose>A layer uses <InlineMath>{"W=\\begin{bmatrix}0&7\\\\-3&0\\end{bmatrix}"}</InlineMath>. Find its two stretches and its Frobenius norm. A colleague divides W by the Frobenius norm instead of the spectral norm. How strong is the strongest stretch now? Answer the same question for a matrix that rotates three numbers.</Prose>

<details><summary>Hint</summary>

<Prose>Send the inputs [1, 0] and [0, 1] through W. Their outputs are perpendicular, so their lengths are the two stretches.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The stretches are 7 and 3, and the Frobenius norm is √58 ≈ 7.616. After the colleague's division, the strongest stretch is 7/√58 ≈ .919. A rotation of three numbers has three stretches equal to one and Frobenius norm √3, so it ends at 1/√3 ≈ .577. The Frobenius recipe never exceeds one, but it weakens a matrix more when its stretches are alike.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>2. How many rounds are enough?</H3>

<Prose>Power iteration runs on diag(10, 5) and on diag(10, 9). Both start with u = (1, 1)/√2. After how many rounds is the second part of u below one hundredth of the first part? For diag(10, 5), repeat the count for a bad start whose second part is 100 times the first.</Prose>

<details><summary>Hint</summary>

<Prose>One round multiplies u by W twice. Follow only the ratio of the two parts.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>One round multiplies the ratio by (5/10)² = .25, or by (9/10)² = .81. The first map needs 4 rounds, because .25³ ≈ .016 and .25⁴ ≈ .004. The second needs 22. From the bad start, the first map needs 7 rounds: 100 × .25⁷ ≈ .006. A bad start costs a few rounds; two close stretches cost many.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A valid bound through a residual path"}</H3>

<Prose>{"Two consecutive linear layers have bounds .8 and .6, with ReLU between them. They form a residual branch added to the input. Give a valid block bound. Does a learned multiplier of 2 outside the block preserve it?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"First compose the branch, then account for addition, then the multiplier."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The branch bound is .48; the residual block bound is 1.48; the scaled block bound is 2.96. These are upper bounds, not assertions that some input pair must attain them. A claim of .48 for the whole residual block omitted the identity path."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>4. A critic with two regions</H3>

<Prose>A critic of two inputs returns f(x) = max(x₁, 4x₂). Its gradient is measured at (2, 0), (1, −1), (5, 1) and (3, .5). What is the mean target-one penalty? What is it if the last point moves to (1, 1)? Which Lipschitz constant does f have? Would a ten times larger penalty strength have helped with the first four points?</Prose>

<details><summary>Hint</summary>

<Prose>At each point, decide which of the two terms is larger. The gradient belongs to that term.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>At all four points x₁ is larger, so the gradient is (1, 0), its length is 1 and the penalty is 0. At (1, 1) the term 4x₂ wins. The gradient is (0, 4), that point adds 3² = 9, and the mean is 9/4 = 2.25. The Lipschitz constant is 4. A larger strength would not have helped: ten times zero is zero.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>5. A penalty with the wrong shape</H3>

<Prose>An image critic receives a batch of shape (8, 3, 4, 4). A programmer measures the gradient of the same shape with <code>gradients.norm(dim=1)</code>, then averages (norm − 1)² over everything that comes out. Suppose that every entry of the gradient is .25. Compare this penalty with the correct one. If training drives the wrong penalty to zero, how long is the gradient of one whole image?</Prose>

<details><summary>Hint</summary>

<Prose>Which shape does the norm return? Count how many numbers go into each length.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The norm returns shape (8, 4, 4): one length per pixel position, from 3 numbers. Each length is .25√3 ≈ .433, so the penalty is about .322. The correct length uses all 48 numbers of an image: .25√48 ≈ 1.732, with penalty about .536. The program even pushes in the wrong direction: it wants to make this gradient longer. At its minimum, 16 positions have length 1, so the gradient of the whole image has length √16 = 4.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>6. Which method won?</H3>

<Prose>On another task, two methods were trained with three seeds each. Their distances to held-out data are .041, .043 and .090 for method P, and .050, .052 and .055 for method Q. Resampling the training data gives .048. Compare the means, the medians and the number of runs that beat resampling. What would you report?</Prose>

<details><summary>Hint</summary>

<Prose>One poor run changes the mean much more than it changes the median.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>P has the larger mean (.058 against about .0523) but the smaller median (.043 against .052). Two runs of P beat resampling, and no run of Q does. P is often better here but sometimes fails; Q is steady but never useful against the simple baseline. Report all six numbers and the baseline. Three seeds cannot say how often P fails, so decide on a larger number of seeds before running more.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>7. A kernel with a gap</H3>

<Prose>The kernel [3, 0, 2] slides over a row with stride one and stops at the edge. Divide it by its own length. How much does the whole map still stretch for 4 inputs, and how much for 7 inputs? Why does the overlap of the windows cost nothing in the first case?</Prose>

<details><summary>Hint</summary>

<Prose>Multiply the map by its transpose: each entry compares two outputs. The largest eigenvalue of <InlineMath>{"\\begin{bmatrix}a&b&0\\\\b&a&b\\\\0&b&a\\end{bmatrix}"}</InlineMath> is a + b√2.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The kernel has length √13. With 4 inputs there are two outputs. They use inputs 1 and 3, and inputs 2 and 4. The windows overlap, but no input reaches both outputs, so the whole map has stretch √13 and exactly 1 remains. With 7 inputs, outputs 1, 3 and 5 form a chain in which neighbours share one input; their products are a = 13 and b = 6. The stretch is √(13 + 6√2) ≈ 4.635, and about 1.286 remains.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>8. A safe distance in sensor units</H3>

<Prose>A network with three scores sees a sensor value divided by 5. On these divided inputs, the three scores together have the verified Lipschitz bound 1.32. The winning score leads the others by 1.5 and by .7. Which change of the raw sensor values is certainly safe?</Prose>

<details><summary>Hint</summary>

<Prose>Find the safe distance for each competitor first, in the units that the network sees.</Prose>

</details>

<details><summary>Solution</summary>

<Prose>The difference of two scores has bound 1.32√2 ≈ 1.867. The closer competitor decides: .7/1.867 ≈ .375 in divided units. One divided unit is 5 raw units, so every raw change shorter than about 1.87 is safe. This holds only where the bound of 1.32 was verified.</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Plan a useful follow-up"}</H3>

<Prose>{"Your generated pairs form a narrow curve while the recorded pairs occupy a broader region. Propose a next experiment that distinguishes limited generator capacity, insufficient training and an evaluation artifact without choosing settings using assessment results."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Separate interventions and keep the observation unit, roles and metric definitions fixed."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Keep the existing split and select a bounded development-only comparison: first longer training at fixed architecture, then a changed generator width or latent dimension with an explicit compute budget. Use paired seeds where possible and retain all outcomes. Look at the point clouds, and add a second measure that was chosen in advance; do not rename critic loss as quality. Choose using development evidence, then evaluate the selected procedure on untouched assessment data. Existing assessment results have already been inspected, so a strong new confirmatory claim would need fresh assessment data rather than pretending this set is unseen again."}</Prose>

</details></div>

<Prose>{""}<strong>{"Ready to continue:"}</strong>{" you can trace critic versus generator derivatives, distinguish exact norms from estimates and sampled measurements, calculate one normalization and one penalty update, and explain an unfavorable result without changing the question after seeing it. The next topic in the module is "}<a href={"/learn/path/full-curriculum/modern-hopfield-networks?module=deep-learning-fundamentals"}>{"Modern Hopfield Networks"}</a>{", which returns to energy-based retrieval and connects it to attention. "}</Prose></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"References and another way to learn"}</H2>

<ul><li><a href="https://d2l.ai/chapter_generative-adversarial-networks/gan.html">Dive into Deep Learning: GANs</a>. Start with the two-network drawing and alternate parameter updates; compare its binary-discriminator objective with this lesson's unrestricted critic score.</li><li>{""}<a href={"https://arxiv.org/pdf/1802.05957"}>{"Spectral Normalization for Generative Adversarial Networks"}</a>{", Miyato et al. Start with §2 and Appendix A for the method; Appendix F develops its derivative. Original 2018 experiments describe their own settings, not current hardware rankings."}</li><li>{""}<a href={"https://proceedings.neurips.cc/paper_files/paper/2017/file/892c3b1c6dccd52936e27cbd0ff683d6-Paper.pdf"}>{"Improved Training of Wasserstein GANs"}</a>{", Gulrajani et al. Read the sampling rule, Algorithm 1 and no-BatchNorm explanation in §4 after working the penalty example."}</li><li>{""}<a href={"https://proceedings.mlr.press/v70/arjovsky17a/arjovsky17a.pdf"}>{"Wasserstein GAN"}</a>{", Arjovsky et al. The point-mass example and §2–3 connect distance, continuity, critic constraints and the generator sign."}</li><li>{""}<a href={"https://proceedings.mlr.press/v80/mescheder18a/mescheder18a.pdf"}>{"Which Training Methods for GANs Do Actually Converge?"}</a>{", Mescheder et al. Advanced reading for zero-centered penalties and the assumptions behind local convergence results."}</li><li>{""}<a href={"https://arxiv.org/pdf/1805.10408"}>{"The Singular Values of Convolutional Layers"}</a>{", Sedghi et al. Follow the full-operator viewpoint and check circular-boundary assumptions before reusing a formula."}</li><li>{""}<a href={"https://proceedings.mlr.press/v97/anil19a/anil19a.pdf"}>{"Sorting Out Lipschitz Function Approximation"}</a>{", Anil et al. Explains gradient-norm preservation and a precisely stated approximation theorem; compare its norm choices with the Euclidean examples here."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.utils.parametrizations.spectral_norm.html"}>{"PyTorch spectral-normalization API"}</a>{" and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.nn.utils.parametrize.remove_parametrizations.html"}>{"parametrization removal"}</a>{". Versioned implementation references for the executed code; inspect train/eval behavior when changing versions."}</li><li>{""}<a href={"https://deepgenerativemodels.github.io/notes/gan/"}>{"Stanford CS236 GAN notes"}</a>{". A shorter alternate introduction to the generator and discriminator game and sample-based evaluation. Its broad introductory simplifications should be read alongside the explicit assumptions in this lesson."}</li><li>{""}<a href={"https://www.coursera.org/learn/build-basic-generative-adversarial-networks-gans"}>{"Build Basic GANs, DeepLearning.AI"}</a>{". An alternate video-and-exercise route with introductory GANs and Wasserstein/gradient-penalty material; suitable after basic PyTorch. Access to graded material may require enrollment; this lesson is self-contained. The course is also linked from "}<a href={"https://cs236g.stanford.edu/"}>{"Stanford CS236G's schedule"}</a>{"."}</li><li>{""}<a href={"/learn-code/spectral-normalization-gradient-penalty/data-provenance.md"}>{"Notes about the data and the programs"}</a>{". Read where the digits come from and how to repeat the measurements; these are not published benchmark results."}</li></ul></section>
</div>};
