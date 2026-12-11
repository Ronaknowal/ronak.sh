import {Prose,H2,H3,CodeBlock} from '../../components/content';
import {Math as InlineMath,MathBlock} from '../../components/content/Math.jsx';
import {LessonIntro} from '../../components/lesson-labs/LessonElements.jsx';
import {AdamCorrectionDrawing,AdamHistoriesDrawing,AdamImpulseDrawing,AdamUpdateDrawing,CurvatureBowlsDrawing,DecoupledDecayDrawing,GGNChainDrawing,GGNScalarDrawing,HessianAutogradDrawing,HessianProbeDrawing,MuonPolarDrawing,OptimizerFactorDrawing,OptimizerMemoryDrawing,OptimizerObjectiveDrawing,OptimizerProbabilityDrawing,OptimizerScoresDrawing,OptimizerTable,OptimizerWorkDrawing,ProdigyDisplacementDrawing,ProdigyStateDrawing,SampledBatchDrawing,SampledLabelDrawing,ScheduleFreeAdamDrawing,ScheduleFreeConvexDrawing,ScheduleFreeHistoryDrawing,ScheduleFreeStorageDrawing,SophiaRefreshDrawing} from '../../components/lesson-labs/AdvancedOptimizerFlowFigures.jsx';
import {HessianProbeFlowLab,LionFlowLab,LionSequenceFlowLab,LionWeightFlowLab,LionWorkedFlowFigure,OptimizerFactorFlowLab,OptimizerOpeningFlowLab,OptimizerOwnershipFlowLab,OptimizerPayloadFlowLab,ProdigyFlowLab,ProdigyGlobalFlowLab,ProdigyWorkedFlowFigure,SampledCurvatureFlowLab,ScheduleFreeFlowLab,ScheduleFreeSequenceFlowLab,ScheduleFreeWarmupFlowLab,ScheduleFreeWorkedFlowFigure,SophiaClipFlowLab} from '../../components/lesson-labs/AdvancedOptimizerFlowLabs.jsx';
import {OptimizerDataRolesDrawing,OptimizerDigitFlowLab,OptimizerFlowProgram,OptimizerFlowSupportingFiles,OptimizerHistoryFlow,OptimizerHistoryStateFlow,OptimizerStateFlowLab,OptimizerWorkedStudyFlow} from '../../components/lesson-labs/AdvancedOptimizerFlowStudy.jsx';
import '../../components/lesson-labs/neural-lesson-neutral.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/advanced-optimizer-flow.css';

const tex = String.raw;
const M = ({children}) => <InlineMath>{children}</InlineMath>;
const Eq = ({children}) => <div className="optimizer-equation"><MathBlock>{children}</MathBlock></div>;
const asset = file => `/learn-assets/advanced-optimizers-lion-sophia-prodigy-schedule-free/${file}`;

export default {title:'Advanced Optimizers: Lion, Sophia, Prodigy and Schedule-Free',readTime:'~90 min read + investigations and practice',hasIntegratedGuide:true,content:()=> <div className="neural-lesson neural-lesson-neutral lesson-flow advanced-optimizer-flow">
<LessonIntro prerequisites="Weighted sums and gradients; the small classifier and its update are rebuilt here before optimizer state is introduced." sections={[["1-what-lies-between-an-input-and-the-next-learned-prediction","1. What lies between an input and the next learned prediction?"],["2-adamw-smooth-direction-and-magnitude-separately","2. AdamW: smooth direction and magnitude separately"],["3-lion-keep-a-directional-memory-then-take-its-sign","3. Lion: keep a directional memory, then take its sign"],["4-sophia-distinguish-a-large-slope-from-rapidly-changing-slope","4. Sophia: distinguish a large slope from rapidly changing slope"],["5-prodigy-use-observed-movement-to-adapt-a-shared-scale","5. Prodigy: use observed movement to adapt a shared scale"],["6-schedule-free-take-a-gradient-here-update-there-evaluate-the-average","6. Schedule-Free: take a gradient here, update there, evaluate the average"],["7-train-the-same-real-classifier-with-different-update-rules","7. Train the same real classifier with different update rules"],["8-count-the-resources-you-actually-need","8. Count the resources you actually need"],["9-choose-a-method-by-a-question-you-can-test","9. Choose a method by a question you can test"],["10-practice-and-transfer","10. Practice and transfer"],["11-reproduce-the-calculations","11. Reproduce the calculations"],["12-references-and-other-ways-to-learn","12. References and other ways to learn"],["13-what-to-learn-next","13. What to learn next"]]}>Understand how an optimizer turns a gradient and its stored state into a parameter change, then test each mechanism on a real classifier.</LessonIntro>
<Prose>{"The "}<a href={"/learn/path/full-curriculum/ring-attention-sequence-parallelism?module=deep-learning-fundamentals"}>{"Ring Attention lesson"}</a>{" moved a model's calculation between devices while keeping its answer the same. Here the question is different: "}<strong>{"how should the model's numbers change when it learns?"}</strong>{" That choice can change the whole course of training, even when the data, model and loss stay fixed."}</Prose>

<Prose>{"An "}<strong>{"optimizer"}</strong>{" is the rule that turns a gradient and stored history into the next parameter values. We first draw exactly where that rule sits, then follow AdamW, Lion, Sophia, Prodigy and Schedule-Free through their actual calculations. Their different kinds of memory, curvature estimates, scale adaptation and averaging solve different problems. None is a universal winner."}</Prose>

<Prose>{"The first example is small enough to calculate by hand. Later we move to quadratic objectives to isolate state transitions, and finally to a real handwritten-digit classifier with all its saved parameters and optimizer state. The real study, complete programs written from scratch, ordinary library implementations, deeper theory and independent practice are all part of the route."}</Prose>

<H2>{"1. What lies between an input and the next learned prediction?"}</H2>

<H3>{"First locate the numbers that will change"}</H3>

<Prose>{"Before discussing an update, what does this small classifier actually compute? Two given features meet four learned weights and produce two class scores."}</Prose>

<OptimizerScoresDrawing/>

<Prose>{"Read the cyan input cells from top to bottom: their values are 1 and 2. A "}<strong>{"feature"}</strong>{" is one given measurement; these simple numbers stand in for a real image in this first cutaway. The amber grid contains the "}<strong>{"weights"}</strong>{", the numbers learning will change. Each column belongs to one possible class. Class 0 uses weights .4 and .1; class 1 uses −.2 and .3. The connecting lines show that each input takes part in both scores. The gray multiplication and addition marks are operations; the violet output cells hold their results."}</Prose>

<Prose>{"Class 0's score is "}<M>{tex`1(.4)+2(.1)=.6`}</M>{". Class 1's score is "}<M>{tex`1(-.2)+2(.3)=.4`}</M>{". A "}<strong>{"score"}</strong>{", also called a "}<strong>{"logit"}</strong>{", is a model's unrestricted numerical evidence for a class. A score is not yet a probability: scores can be negative and need not sum to one. This two-feature cutaway has no bias or hidden layer. The digit classifier later in the lesson includes a separately drawn bias feature."}</Prose>

<Prose>{"Write the feature row as "}<M>{tex`x=[1,2]`}</M>{" and the weight matrix as"}</Prose>

<Eq>{tex`W=\begin{bmatrix}.4&-.2\\.1&.3\end{bmatrix}.`}</Eq>

<Prose>{"Then the score row is "}<M>{tex`z=xW=[.6,.4]`}</M>{". Its two entries always follow the same class order, 0 then 1. This is the weighted-sum operation introduced in "}<a href={"/learn/path/full-curriculum/perceptrons-neurons-activation-functions?module=deep-learning-fundamentals"}>{"Perceptrons, Neurons & Activation Functions"}</a>{"; it is drawn here so the name does not have to stand in for the mechanism."}</Prose>

<H3>{"Turn the scores into a comparable probability allocation"}</H3>

<Prose>{"How much probability should each score receive? Make positive masses from the scores, then divide each mass by their shared total."}</Prose>

<OptimizerProbabilityDrawing/>

<Prose>{"Both score wires first subtract the same largest score, .6. They become 0 and −.2. Subtracting a common number does not change the probability allocation; it keeps the exponentials from overflowing when scores are large. The gray exp operation turns these adjusted scores into positive masses: "}<M>{tex`e^{0}=1`}</M>{" and "}<M>{tex`e^{-.2}\approx.818731`}</M>{". The addition node makes the shared total, 1.818731. Both division paths use that same total. Their violet outputs are approximately .549834 and .450166, which sum to one."}</Prose>

<Prose>{"This transformation is "}<strong>{"softmax"}</strong>{":"}</Prose>

<Eq>{tex`p_j=\frac{e^{\,z_j-\max(z)}}{\sum_k e^{\,z_k-\max(z)}}.`}</Eq>

<Prose>{"Here "}<M>{tex`j`}</M>{" identifies the class whose probability we want, while "}<M>{tex`k`}</M>{" visits every class in the denominator. The model prefers class 0, but the allocation is close. Larger score differences create more uneven allocations. Increasing both scores by the same number leaves the probabilities as they were. "}<a href={"/learn/path/full-curriculum/loss-functions-ce-mse-focal-contrastive-triplet?module=deep-learning-fundamentals"}>{"Loss Functions"}</a>{" explains this normalization and its gradient in more depth."}</Prose>

<H3>{"A target makes the learning question precise"}</H3>

<Prose>{"What should improve on this example? The target is class 0, so the loss penalizes assigning too little probability to that class."}</Prose>

<OptimizerObjectiveDrawing/>

<Prose>{"The target enters on its own cyan path. It is information for learning; it did not help compute the model's scores or probabilities. Its one-hot form "}<M>{tex`y=[1,0]`}</M>{" means “class 0 is the desired answer.” Select "}<M>{tex`p_0=.549834`}</M>{" and apply the negative natural logarithm. The resulting "}<strong>{"cross-entropy loss"}</strong>{" is "}<M>{tex`L=-\ln p_0\approx.598139`}</M>{". Loss is a number to minimize, not a parameter that the optimizer can overwrite."}</Prose>

<Prose>{"The dashed orange return paths represent derivatives: how sensitively this loss responds to each upstream number. For this softmax and cross-entropy combination, the derivatives with respect to the scores are "}<M>{tex`p-y=[-.450166,\;.450166]`}</M>{". The negative first entry says that increasing class 0's score slightly would lower the loss. The positive second entry says that increasing class 1's score would raise it. This is the "}<a href={"/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals"}>{"Backpropagation & Automatic Differentiation"}</a>{" chain rule applied to the route just drawn."}</Prose>

<Prose>{"Each weight multiplies its input, so its derivative is that input times its score derivative. The complete weight "}<strong>{"gradient"}</strong>{", a matrix with the same shape as "}<M>{tex`W`}</M>{", is"}</Prose>

<Eq>{tex`g=\frac{\partial L}{\partial W}=\begin{bmatrix}-.450166&.450166\\-.900332&.900332\end{bmatrix}.`}</Eq>

<Prose>{"The second row has twice the magnitude because its input was 2, not because the optimizer has already chosen a larger step. A gradient component describes a local sensitivity. It is not an instruction about a safe distance to travel. The exact relation is "}<M>{tex`g_{ij}=x_i(p_j-y_j)`}</M>{", with "}<M>{tex`i`}</M>{" naming the input feature and "}<M>{tex`j`}</M>{" the output class."}</Prose>

<H3>{"Now the optimizer has a job"}</H3>

<Prose>{"Where can learning act? A descent update subtracts a scaled gradient from the weight grid, and the next forward pass uses the changed grid."}</Prose>

<OptimizerOpeningFlowLab/>

<Prose>{"The old amber grid enters one side of the subtraction. The gradient enters the other side after multiplication by a "}<strong>{"learning rate"}</strong>{", "}<M>{tex`\eta`}</M>{". This is the chosen scale of the update. With "}<M>{tex`\eta=.1`}</M>{", subtracting the negative class-0 gradients increases its two weights; subtracting the positive class-1 gradients decreases theirs. The complete next matrix is approximately [[.445017, −.245017], [.190033, .209967]]. Send the same input through it: the scores become [.825083, .174917], and the class-0 probability becomes .657048."}</Prose>

<Prose>{"The rule just used is ordinary gradient descent, "}<M>{tex`W_{\text{next}}=W-\eta g`}</M>{". The slider changes "}<M>{tex`\eta`}</M>{" while keeping this example and its gradient fixed. At "}<M>{tex`\eta=0`}</M>{" the grid and prediction stay where they were. Try a larger value and compare the changed weights and probability. An improvement on this one example is not evidence that this rate improves a whole dataset. A large step can cross a minimum; a minibatch gradient also contains information from only the examples in that batch."}</Prose>

<Prose>{"In the rest of the lesson, "}<M>{tex`\theta`}</M>{" means all model parameters arranged as one vector, "}<M>{tex`g`}</M>{" their gradient and "}<M>{tex`\eta`}</M>{" the step scale. Our small "}<M>{tex`W`}</M>{" could be flattened into "}<M>{tex`\theta`}</M>{" without changing the rule. A subscript "}<M>{tex`t`}</M>{" counts optimizer updates, not examples or epochs. Arrays of equal shape multiply, divide and square element by element unless a dot product or matrix multiplication is written explicitly."}</Prose>

<H3>{"Why transform the gradient at all?"}</H3>

<Prose>{"The gradient gives the local slope; history and curvature can help decide how to use it. Compare what each method remembers before following its calculation."}</Prose>

<OptimizerTable caption={"What each method remembers between updates"} headers={["Method","Question it addresses","Persistent information"]} rows={[["AdamW","How large is a recent signed gradient compared with recent squared magnitudes?","Signed and squared-gradient averages"],["Lion","Which direction wins when old history meets the current gradient?","One signed momentum average"],["Sophia","Is a coordinate's large slope accompanied by high curvature?","Momentum and an estimated curvature diagonal"],["Prodigy","Can observed movement help adapt a shared step scale?","Scaled moments, displacement histories and the initial parameters"],["Schedule-Free","Where should gradients be taken, and which parameters should be evaluated?","Fast and averaged trajectories, plus the base method's scaling state"]]} />

<Prose>{"“Adaptive,” “second-order,” “parameter-free” and “schedule-free” describe different properties. They do not remove the need for data choices, validation or a precisely identified implementation. A faster update kernel and fewer updates to useful quality are also different advantages. We begin with AdamW because its two histories make a concrete reference for the other choices."}</Prose>

<H2>{"2. AdamW: smooth direction and magnitude separately"}</H2>

<H3>{"Why do two histories carry different information?"}</H3>

<Prose>{"Our gradient matrix contained signs and sizes. AdamW keeps those two kinds of information in separate moving averages."}</Prose>

<AdamHistoriesDrawing/>

<Prose>{"The signed gradient feeds the signed-history path. Its old history, "}<M>{tex`m`}</M>{", keeps a fraction "}<M>{tex`\beta_1`}</M>{"; the current gradient contributes the remaining fraction, "}<M>{tex`1-\beta_1`}</M>{". This is an "}<strong>{"exponential moving average"}</strong>{": older values keep influencing later states, with successively smaller weights. The squared-history path squares the gradient before averaging it into "}<M>{tex`v`}</M>{", with its own fraction "}<M>{tex`\beta_2`}</M>{". Squares are nonnegative, so opposite signs cannot cancel in "}<M>{tex`v`}</M>{" as they can in "}<M>{tex`m`}</M>{"."}</Prose>

<Prose>{"The two recurrences are"}</Prose>

<Eq>{tex`\begin{aligned}m_t&=\beta_1 m_{t-1}\\&\quad+(1-\beta_1)\,g_t,\\v_t&=\beta_2 v_{t-1}\\&\quad+(1-\beta_2)\,g_t^2.\end{aligned}`}</Eq>

<Prose>{"Both buffers start at zero. A "}<strong>{"buffer"}</strong>{" here is a persistent array of computed state, not another learned weight. The gradient, "}<M>{tex`m`}</M>{" and "}<M>{tex`v`}</M>{" all have the parameter array's shape. "}<a href={"/learn/path/full-curriculum/gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars?module=math-foundations"}>{"Gradient Descent Variants"}</a>{" covers the wider family of optimizers; both averaging paths are rebuilt here."}</Prose>

<Prose>{"For a two-coordinate example, let "}<M>{tex`g=[2,-4]`}</M>{", "}<M>{tex`\beta_1=.9`}</M>{" and "}<M>{tex`\beta_2=.999`}</M>{". The first history becomes [.2, −.4]; the second becomes [.004, .016]. This example isolates the optimizer, so it replaces the classifier gradient from Section 1. The computed "}<M>{tex`v`}</M>{" is a "}<strong>{"raw second moment"}</strong>{", an average of squared gradients. It is not a variance. A variance would subtract a squared mean, and different weighting schemes require care even with that subtraction."}</Prose>

<H3>{"Why divide away the initial zero?"}</H3>

<Prose>{"If a constant gradient keeps arriving, why does its moving average start too small? Some of the average's total weight still belongs to the initial zero."}</Prose>

<AdamCorrectionDrawing/>

<Prose>{"The strip tracks those contributions. Its example is "}<M>{tex`t=3`}</M>{" and "}<M>{tex`\beta_1=.9`}</M>{": the initial zero keeps .729, while the three gradient contributions have weights .081, .09 and .1, totaling .271. After one update, "}<M>{tex`m=(1-\beta_1)g`}</M>{". After two, "}<M>{tex`m=(1-\beta_1)(1+\beta_1)g`}</M>{". After "}<M>{tex`t`}</M>{" updates the gradient weights sum to "}<M>{tex`1-\beta_1^{\,t}`}</M>{", leaving "}<M>{tex`\beta_1^{\,t}`}</M>{" on the initial zero. Dividing by "}<M>{tex`1-\beta_1^{\,t}`}</M>{" removes that initialization effect. It does not remove minibatch noise or make the gradient an unbiased estimate of every future slope."}</Prose>

<Prose>{"Thus"}</Prose>

<Eq>{tex`\hat m_t=\frac{m_t}{1-\beta_1^{\,t}},\qquad \hat v_t=\frac{v_t}{1-\beta_2^{\,t}}.`}</Eq>

<Prose>{"At our first update they equal [2, −4] and [4, 16]. Adam's direction divides "}<M>{tex`\hat m`}</M>{" by "}<M>{tex`\sqrt{\hat v}+\epsilon`}</M>{", where "}<M>{tex`\epsilon`}</M>{" is a small positive stabilizer. Ignoring only that tiny "}<M>{tex`\epsilon`}</M>{" for hand arithmetic, the direction is [1, −1]. The raw gradient's second coordinate was twice as large, but its first normalized update is not."}</Prose>

<H3>{"Two changes reach the parameter"}</H3>

<Prose>{"How does this normalized direction meet the model? AdamW applies decoupled shrinkage and the gradient-driven subtraction as separate changes, drawn here as separate lanes."}</Prose>

<AdamUpdateDrawing/>

<Prose>{"Each lane has its own axis, spanning only the change it shows, so the small shrinkage is as visible as the larger step. The old values [.5, −.7] first multiply by "}<M>{tex`1-\eta\lambda`}</M>{", with "}<M>{tex`\eta=.03`}</M>{" and a "}<strong>{"weight-decay coefficient"}</strong>{" "}<M>{tex`\lambda=.1`}</M>{". They become [.4985, −.6979]. Subtracting "}<M>{tex`\eta[1,-1]`}</M>{" gives approximately [.4685, −.6679]. Neither change touches the input or the target."}</Prose>

<Prose>{"The complete rule is"}</Prose>

<Eq>{tex`\begin{aligned}\theta_{t+1}&=(1-\eta_t\lambda)\,\theta_t\\&\quad-\eta_t\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}.\end{aligned}`}</Eq>

<Prose>{"The position of "}<M>{tex`\epsilon`}</M>{" outside the square root is part of this rule. The "}<a href={"https://arxiv.org/abs/1711.05101"}>{"AdamW paper"}</a>{" explains the decoupling, and "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.AdamW.html"}>{"PyTorch's versioned AdamW rule"}</a>{" states the ordinary implementation contract. The float64 implementation written from scratch in this lesson matches native PyTorch AdamW over four unequal gradients, including a zero gradient: the largest parameter difference in that run was zero. The complete code and its scope appear in Section 7."}</Prose>

<Prose>{"Why not add "}<M>{tex`\lambda\theta`}</M>{" to "}<M>{tex`g`}</M>{" instead? That sum is the gradient of an L2 penalty, and an adaptive optimizer would feed it into "}<M>{tex`m`}</M>{" and "}<M>{tex`v`}</M>{" before normalizing. Follow both routes for coordinate 1 of the same example."}</Prose>

<DecoupledDecayDrawing/>

<Prose>{"On the L2 route, "}<M>{tex`\lambda\theta=.05`}</M>{" joins the gradient, so 2.05 enters both histories, and the normalization divides it away: the first step is "}<M>{tex`-\eta\times1`}</M>{", exactly as if there were no penalty, and "}<M>{tex`\theta`}</M>{" ends at .47. On the AdamW route the multiplication by "}<M>{tex`1-\eta\lambda`}</M>{" acts on its own wire after the histories, so the shrinkage survives and "}<M>{tex`\theta`}</M>{" ends at .4685. Later updates differ in other ways too, because the penalty keeps entering the averages. The two operations coincide only in special cases, such as plain gradient descent without adaptive scaling."}</Prose>

<H3>{"A zero gradient and a bounded direction are different claims"}</H3>

<Prose>{"Our first normalized direction had magnitude one. Does Adam always keep that bound? A delayed impulse shows why its two histories cannot be treated as one common average."}</Prose>

<AdamImpulseDrawing/>

<Prose>{"After 999 zero gradients, a nonzero gradient arrives at update 1000. The signed history responds with retention .9, while the squared history responds with retention .999. With the same bias corrections, the absolute normalized direction is approximately 2.51457 before "}<M>{tex`\epsilon`}</M>{". This is a calculation of that history, not a measured training speed or a universal worst case. The first-step result [1, −1] did not establish a bound."}</Prose>

<Prose>{"A zero current gradient can also leave a nonzero "}<M>{tex`m`}</M>{", so the gradient-driven update can continue. Separately, if the gradient contribution is absent and "}<M>{tex`\eta\lambda=.01`}</M>{", ten decay steps multiply a parameter by "}<M>{tex`.99^{10}\approx.904382`}</M>{". With varying rates, the cumulative factor is "}<M>{tex`\prod_t(1-\eta_t\lambda)`}</M>{". A different rate schedule therefore changes cumulative shrinkage even when "}<M>{tex`\lambda`}</M>{" stays fixed. With both histories and decay at zero, a zero gradient gives the true stationary case. Keep these cases distinct when debugging."}</Prose>

<H2>{"3. Lion: keep a directional memory, then take its sign"}</H2>

<H3>{"Can old evidence outweigh the present gradient?"}</H3>

<Prose>{"Adam used two histories and a denominator. Lion asks a smaller question first: does the blend of history and this gradient point left or right?"}</Prose>

<LionWorkedFlowFigure/>

<Prose>{"The worked rulers place "}<M>{tex`.9(.2)=.18`}</M>{" and "}<M>{tex`.1(-1)=-.10`}</M>{" on the same signed scale. Their sum is .08. The "}<strong>{"sign"}</strong>{" operation returns +1 for a positive sum, −1 for a negative sum, and 0 for an exactly zero sum. It discards the final magnitude .08, but only after the two magnitudes have competed. A negative present gradient did not win this time."}</Prose>

<Prose>{"Use "}<M>{tex`\theta=.5`}</M>{", old momentum "}<M>{tex`m=.2`}</M>{", current gradient "}<M>{tex`g=-1`}</M>{", learning rate "}<M>{tex`\eta=.01`}</M>{" and decay "}<M>{tex`\lambda=.2`}</M>{". Decay changes .5 to .499; subtracting "}<M>{tex`\eta(+1)`}</M>{" gives .489. The second ruler is the separate memory route: "}<M>{tex`.99(.2)+.01(-1)=.188`}</M>{". The direction used the old memory .2, not the newly written .188. A momentum buffer is the stored signed average, not a history of one-bit directions."}</Prose>

<Prose>{"The two roles are explicit in the rule:"}</Prose>

<Eq>{tex`\begin{aligned}u_t&=\operatorname{sign}\!\big(\beta_1 m_{t-1}\\&\qquad+(1-\beta_1)g_t\big),\\\theta_{t+1}&=(1-\eta_t\lambda)\theta_t\\&\quad-\eta_t u_t,\\m_t&=\beta_2 m_{t-1}\\&\quad+(1-\beta_2)g_t.\end{aligned}`}</Eq>

<Prose>{"Lion's published defaults are "}<M>{tex`\beta_1=.9`}</M>{" and "}<M>{tex`\beta_2=.99`}</M>{". The rule has no second-moment denominator and no Adam-style bias correction. Using one coefficient for both blends, or calculating the direction from the updated memory, would define a different algorithm. "}<a href={"https://github.com/google/automl/blob/master/lion/lion_pytorch.py"}>{"Google's official Lion source"}</a>{" makes the order inspectable."}</Prose>

<H3>{"Try the same calculation with conflicting evidence"}</H3>

<Prose>{"What changes when a negative history meets a positive gradient? The lab starts from "}<M>{tex`\theta=-.4`}</M>{", "}<M>{tex`m=-.3`}</M>{" and a current gradient of 2, with "}<M>{tex`\eta=.02`}</M>{" and "}<M>{tex`\lambda=.1`}</M>{". The gradient, old memory and "}<M>{tex`\beta_1`}</M>{" sit under the direction blend, and "}<M>{tex`\beta_2`}</M>{" under the memory blend."}</Prose>

<LionFlowLab/>

<Prose>{"The old-history contribution is −.27 and the gradient's contribution is +.20. Their sum, −.07, is still negative, so the direction is −1 although the gradient is positive. Raise the gradient to 4: its contribution becomes .40, the sum becomes .13, and the signed step reverses. Both gradients were positive; their magnitude mattered before the sign was taken."}</Prose>

<Prose>{"The memory blend gives "}<M>{tex`.99(-.3)+.01(2)=-.277`}</M>{", which is stored for the next update, while "}<M>{tex`\beta_1=.9`}</M>{" chose the current direction. Changing "}<M>{tex`\beta_1`}</M>{" changes the present balance; changing "}<M>{tex`\beta_2`}</M>{" changes what later balances inherit."}</Prose>

<Prose>{"Where does that direction move the weight? The next lab starts from the same weight −.4, rate .02, decay .1 and direction −1; a choice under the lanes sets the direction directly."}</Prose>

<LionWeightFlowLab/>

<Prose>{"The lanes show the two changes separately. The old weight −.4 shrinks to −.3992; the negative direction then subtracts −.02, giving −.3792. Set "}<M>{tex`\eta`}</M>{" to zero and both lanes show no change, although the memory blend of a real update would still run. Decay can make the total change larger or smaller than "}<M>{tex`\eta`}</M>{"; the bounded sign step is only one part of it."}</Prose>

<H3>{"Follow several updates from one initial state"}</H3>

<Prose>{"How do several decisions connect? This second lab starts every sequence from the same state as above ("}<M>{tex`\theta=-.4`}</M>{", "}<M>{tex`m=-.3`}</M>{", "}<M>{tex`\eta=.02`}</M>{", "}<M>{tex`\lambda=.1`}</M>{") and lets you edit, append or remove the gradient of any update."}</Prose>

<LionSequenceFlowLab/>

<Prose>{"Every edit recomputes the whole chronology from the initial state rather than continuing from the previous ending. Compare the sequences [2, 2, 2] and [4, 4, 4]: they share signs but leave different memories, so replacing the buffer by a sign bit cannot reproduce the algorithm. The table separates old weight, old memory, gradient, blend, sign, decay result, next weight and next memory."}</Prose>

<Prose>{"For a stationary check, set the old memory and the gradient to zero in the first Lion lab: the blend is exactly zero and its sign is 0; with direction 0 and decay 0 in the weight lab, the weight stays where it is. In this sequence lab the initial memory is −.3, so even zero gradients keep moving the weight. An exactly zero blend has sign zero; a decimal cancellation near zero can instead expose floating-point rounding. The sign threshold can make small numerical differences matter, so precision, gradient accumulation and loss scaling belong in a real implementation's assessment."}</Prose>

<H3>{"Why this method exists, and when it helps"}</H3>

<Prose>{"The "}<a href={"https://arxiv.org/html/2302.06675v4"}>{"Lion paper"}</a>{" describes an unusual discovery route: optimizer programs were mutated, screened on cheaper tasks, tested on harder tasks and simplified. The two blend coefficients survived that search. The result is an inspectable program, not a neural network choosing each update. Proxy tasks can still select behavior that transfers poorly; wider evaluations and ablations matter."}</Prose>

<Prose>{"The paper suggests beginning with a learning rate roughly three to ten times smaller than its AdamW comparator and a correspondingly larger "}<M>{tex`\lambda`}</M>{" to keep a similar product "}<M>{tex`\eta\lambda`}</M>{". This is empirical tuning guidance, not an equivalence theorem or a rule to multiply every decay by 100. A smaller persistent state can help when optimizer storage limits training. It does not halve model weights, activations or gradient communication. Section 8 counts those arrays by name rather than equating fewer buffers with a universal memory or speed improvement."}</Prose>

<H2>{"4. Sophia: distinguish a large slope from rapidly changing slope"}</H2>

<H3>{"Why can the same-sized gradient require a different step?"}</H3>

<Prose>{"Lion simplified the final direction, while Adam scaled it using squared-gradient history. Neither history directly measures how quickly the slope changes as a weight moves. That change in slope is "}<strong>{"curvature"}</strong>{"."}</Prose>

<CurvatureBowlsDrawing/>

<Prose>{"We have switched from the two-class classifier to a quadratic objective so that the geometry can be inspected without data noise. Both contour panels use the same two parameter axes and start at [2, −1]. A contour joins locations with equal loss. In the axis-aligned panel the bowl's shallow and sharp directions align with the axes. In the rotated panel the whole bowl rotates by "}<M>{tex`\pi/6`}</M>{", so moving either parameter also changes the slope in the other. The destination [0, 0] minimizes both bowls. The three arrows compare a gradient step with rate .08, a diagonal-curvature step and a full Newton step."}</Prose>

<Prose>{"First inspect one dimension. For "}<M>{tex`L(\theta)=\tfrac12 h(\theta-a)^2`}</M>{", "}<M>{tex`a`}</M>{" is the minimizing location and positive "}<M>{tex`h`}</M>{" is its curvature. Its gradient is "}<M>{tex`h(\theta-a)`}</M>{": the same large gradient could mean a large displacement from "}<M>{tex`a`}</M>{", a sharp bowl, or both. The slope changes by "}<M>{tex`h`}</M>{" times the parameter change. Dividing the gradient by "}<M>{tex`h`}</M>{" recovers the displacement "}<M>{tex`\theta-a`}</M>{". Subtracting that displacement reaches "}<M>{tex`a`}</M>{" in one update on this exact quadratic. This is the simplest "}<strong>{"Newton step"}</strong>{"; it is a geometry example, not Sophia's complete rule."}</Prose>

<Prose>{"For several parameters, the "}<strong>{"Hessian"}</strong>{" "}<M>{tex`H`}</M>{" is the matrix of second derivatives. Entry "}<M>{tex`H_{ij}`}</M>{" says how the gradient in coordinate "}<M>{tex`i`}</M>{" changes when coordinate "}<M>{tex`j`}</M>{" moves. The off-diagonal entries describe coupling. On the axis-aligned bowl, "}<M>{tex`H=\operatorname{diag}(1,20)`}</M>{"; its diagonal captures every coupling because the other entries are zero. On the rotated bowl, those entries are nonzero. The diagonal step therefore differs from the full Newton result, even though every diagonal entry it uses is exact. Keeping only the diagonal saves space but discards information."}</Prose>

<Prose>{"In notation, a quadratic is "}<M>{tex`L(\theta)=\tfrac12\theta^{\top}H\theta`}</M>{", its gradient is "}<M>{tex`H\theta`}</M>{", and the full Newton step subtracts "}<M>{tex`H^{-1}g`}</M>{" when that inverse exists. A diagonal approximation instead subtracts "}<M>{tex`g_i/H_{ii}`}</M>{" coordinate by coordinate. A general neural loss need not be quadratic or convex, and an estimated Hessian need not be positive. The "}<a href={"/learn/path/full-curriculum/second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient?module=math-foundations"}>{"Second-Order Methods"}</a>{" lesson develops those conditions and alternative approximations. Here the drawing shows exactly what a diagonal loses."}</Prose>

<H3>{"How does Sophia limit a curvature-scaled update?"}</H3>

<Prose>{"An estimated denominator can be tiny or negative. How does Sophia keep the division safe, and how far can one coordinate then move? The lab starts from a worked state with three coordinates; the fields under the first drawing change the momentum, curvature and scale, and the fields under the weight lanes change the rate and decay."}</Prose>

<SophiaClipFlowLab/>

<Prose>{"The three lanes begin with momentum "}<M>{tex`m=[.2,-.3,0]`}</M>{" and a smoothed diagonal estimate "}<M>{tex`h=[5,.1,0]`}</M>{". These are given states for a worked update, not Hessians taken from the bowls above. A positive scale "}<M>{tex`\rho=.5`}</M>{" multiplies "}<M>{tex`h`}</M>{". The denominator takes the larger of "}<M>{tex`\rho h`}</M>{" and a small positive "}<M>{tex`\epsilon`}</M>{"; this is a "}<strong>{"floor"}</strong>{" that prevents nonpositive denominators. Divide momentum by the denominator. The first two ratios are .08 and −6, while zero momentum makes the third zero. The next operation "}<strong>{"clips"}</strong>{" each ratio to the interval [−1, 1]: anything above 1 becomes 1, and anything below −1 becomes −1. The resulting direction is [.08, −1, 0]."}</Prose>

<Prose>{"Only the middle lane reaches the clipping limit. The other two are not enlarged to a full step. This keeps the gradient-driven change of every coordinate within "}<M>{tex`\eta`}</M>{" in absolute value, but it does not bound the complete change when decay also acts, nor guarantee a lower loss. A floor makes a bad curvature estimate numerically usable; it does not make the estimate true."}</Prose>

<H3>{"Follow the direction all the way into the weight"}</H3>

<Prose>{"What changes in the parameter vector? The weight lanes in the lab apply shrinkage and then subtract the clipped direction, just as AdamW separated both paths. With old "}<M>{tex`\theta=[1,2,3]`}</M>{", rate "}<M>{tex`\eta=.1`}</M>{" and decay "}<M>{tex`\lambda=.2`}</M>{", shrinkage gives [.98, 1.96, 2.94]. Subtracting "}<M>{tex`.1\,[.08,-1,0]`}</M>{" gives [.972, 2.06, 2.94]. The third parameter moves only because of decay: its step lane shows no change."}</Prose>

<Prose>{"The complete rule used in this lesson averages gradients and, on refresh updates only, curvature estimates:"}</Prose>

<Eq>{tex`\begin{aligned}m_t&=\beta_1 m_{t-1}\\&\quad+(1-\beta_1)g_t,\\h_t&=\beta_2 h_{t-1}\\&\quad+(1-\beta_2)\hat h_t,\\u_t&=\frac{m_t}{\max(\rho h_t,\epsilon)},\\\theta_{t+1}&=(1-\eta\lambda)\theta_t\\&\quad-\eta\,\operatorname{clip}(u_t,-1,1).\end{aligned}`}</Eq>

<Prose>{"Here "}<M>{tex`u_t`}</M>{" is the curvature-scaled ratio before clipping. Between refreshes "}<M>{tex`h`}</M>{" stays fixed. Maximum, division and clipping act elementwise. Curvature refreshes can be less frequent than gradient updates, so the current gradient and its denominator need not be equally recent. The "}<a href={"https://arxiv.org/html/2305.14342v4"}>{"Sophia paper"}</a>{" specifies both the rule and the two estimators examined next."}</Prose>

<H3>{"A Hessian-vector product exposes coupling without storing the Hessian"}</H3>

<Prose>{"How could we estimate the diagonal of "}<M>{tex`H`}</M>{" without constructing a huge square matrix? Multiply it by a random probe and then multiply that result elementwise by the same probe."}</Prose>

<HessianProbeDrawing/>

<Prose>{"The probe is "}<M>{tex`u=[1,1]`}</M>{", and the drawn Hessian is "}<M>{tex`H=\left[\begin{smallmatrix}2&3\\3&1\end{smallmatrix}\right]`}</M>{". Matrix multiplication gives "}<M>{tex`Hu=[5,4]`}</M>{". The elementwise multiplication "}<M>{tex`u\odot Hu`}</M>{" leaves [5, 4]. With "}<M>{tex`u=[1,-1]`}</M>{", "}<M>{tex`Hu=[-1,2]`}</M>{" and "}<M>{tex`u\odot Hu=[-1,-2]`}</M>{". These are estimates of the diagonal [2, 1], not two alternative true diagonals. The arrow between the two multiplications matters: multiplying matching entries of "}<M>{tex`H`}</M>{" and "}<M>{tex`u`}</M>{" is not a Hessian-vector product."}</Prose>

<Prose>{"For independent random signs, each "}<M>{tex`u_i`}</M>{" is ±1 with equal probability. Its square is always 1, and different signs have "}<M>{tex`\mathbb E[u_iu_j]=0`}</M>{". Coordinate "}<M>{tex`i`}</M>{" of the estimate is "}<M>{tex`H_{ii}u_i^2+\sum_{j\ne i}H_{ij}u_iu_j`}</M>{". Taking the expectation keeps "}<M>{tex`H_{ii}`}</M>{" and removes the other terms. This is the "}<strong>{"Hutchinson diagonal estimator"}</strong>{", "}<M>{tex`\mathbb E[u\odot Hu]=\operatorname{diag}(H)`}</M>{". The paper uses Gaussian probes, which also satisfy "}<M>{tex`\mathbb E[uu^{\top}]=I`}</M>{"; sign probes make this small example exhaustive. An unbiased estimator has the right average over repeated draws, not necessarily the correct value on one draw."}</Prose>

<H3>{"One negative estimate is not a negative-curvature certificate"}</H3>

<Prose>{"Can a positive-semidefinite Hessian still give a negative sampled entry? The lab starts from "}<M>{tex`H=\left[\begin{smallmatrix}4&-2\\-2&1\end{smallmatrix}\right]`}</M>{"; edit its three independent entries, then choose a probe under the second drawing."}</Prose>

<HessianProbeFlowLab/>

<Prose>{"The eigenvalues of the starting matrix, 0 and 5, are nonnegative, so it is "}<strong>{"positive semidefinite"}</strong>{": every direction has "}<M>{tex`u^{\top}Hu\ge0`}</M>{". Symmetry means that changing "}<M>{tex`H_{12}`}</M>{" also changes "}<M>{tex`H_{21}`}</M>{"; the drawing shows the full matrix, so those coupled entries cannot drift apart."}</Prose>

<Prose>{"For "}<M>{tex`u=[1,1]`}</M>{" the elementwise estimate is [2, −1]; for "}<M>{tex`u=[1,-1]`}</M>{" it is [6, 3]. The other two sign probes repeat those outcomes. Their equal-weight average is [4, 1], exactly the diagonal, even though one sampled entry was negative. This is different from the directional curvature "}<M>{tex`u^{\top}Hu`}</M>{"; do not infer its sign from one coordinate of "}<M>{tex`u\odot Hu`}</M>{". Set the off-diagonal entry to zero and every sign probe gives the same diagonal. Set the whole matrix to zero for a genuine null."}</Prose>

<H3>{"Deeper: obtain Hu by differentiating the actual loss"}</H3>

<Prose>{"Does computing "}<M>{tex`Hu`}</M>{" require writing "}<M>{tex`H`}</M>{" first? Differentiate a scalar inner product instead, keeping the probe fixed."}</Prose>

<HessianAutogradDrawing/>

<Prose>{"The first return path differentiates the loss "}<M>{tex`L`}</M>{" into its gradient vector "}<M>{tex`g`}</M>{". The dot-product node multiplies each "}<M>{tex`g_i`}</M>{" by "}<M>{tex`u_i`}</M>{" and sums into one scalar, "}<M>{tex`g^{\top}u`}</M>{". The second return path differentiates that scalar with respect to the same parameters. For a twice-differentiable scalar loss it gives "}<M>{tex`H^{\top}u=Hu`}</M>{". Automatic differentiation must keep the first gradient's computation graph; otherwise the second derivative has no route back. The probe is treated as a constant, and each loss evaluation builds its own graph."}</Prose>

<Prose>{"The complete program "}<a href={asset("optimizer-curvature-instruments.py")}>{"optimizer-curvature-instruments.py"}</a>{" implements this operation with ordinary PyTorch differentiable primitives. Its finite-difference check evaluates gradients at "}<M>{tex`\theta+\delta u`}</M>{" and "}<M>{tex`\theta-\delta u`}</M>{", subtracts them and divides by "}<M>{tex`2\delta`}</M>{". That checks the product without assembling "}<M>{tex`H`}</M>{" or using the same second-derivative route. The program handles a linear loss's zero Hessian, rejects incompatible or nonfinite probes, and checks nonlinear classifiers as well as separate quadratic matrices. It is a CPU float64 operator study; it neither implements a GPU training kernel nor runs a Sophia-H training campaign."}</Prose>

<H3>{"Model-sampled labels measure a different object"}</H3>

<Prose>{"Sophia-H used second derivatives directly. Sophia-G instead draws labels from the model's current probabilities and differentiates their loss; those sampled labels must stay separate from the labels used to train."}</Prose>

<SampledLabelDrawing/>

<Prose>{"We switch to a one-feature binary classifier to isolate the estimator. Its feature is "}<M>{tex`x=2`}</M>{", its current probability for class 1 is "}<M>{tex`p=.8`}</M>{", and its real training label is 1. Its real-label derivative in the scalar weight is "}<M>{tex`x(p-1)=-.4`}</M>{", with square .16. That branch describes the observed residual. It does not measure the curvature. The other branch draws a label: 1 with probability .8, or 0 with probability .2. Those possibilities produce derivatives −.4 and 1.6. Weight their squares by their sampling probabilities: "}<M>{tex`.8(.16)+.2(2.56)=.64`}</M>{"."}</Prose>

<Prose>{"The scalar logistic-loss curvature is "}<M>{tex`x^2p(1-p)=4(.8)(.2)=.64`}</M>{". The agreement comes from the "}<strong>{"model-sampled"}</strong>{" residual, whose expectation is zero at these fixed parameters. Squaring the ordinary true-label derivative gave .16 instead. True labels are never discarded from the training-gradient path; sampled labels are an additional curvature instrument."}</Prose>

<H3>{"Why does a batch need its size multiplier?"}</H3>

<Prose>{"What happens when the loss is averaged across examples? Square the sampled mean gradient, then multiply by the number of independent examples. The tree draws example 1's label first and example 2's second, so each of its four leaves is one possible pair."}</Prose>

<SampledBatchDrawing/>

<Prose>{"For two examples with "}<M>{tex`x=[2,1]`}</M>{" and "}<M>{tex`p=[.8,.3]`}</M>{", a pair's probability multiplies its two independent sampling probabilities. Each leaf first averages its two derivatives, then computes 2 times the square of that mean. The weighted sum across the four leaves is .425, which is also the mean of the two exact curvature diagonals. Omitting the factor 2 gives .2125, half the desired result."}</Prose>

<Prose>{"Write "}<M>{tex`N`}</M>{" for the batch size and "}<M>{tex`\hat g=\frac1N\sum_b g_b`}</M>{" for the gradient of the mean sampled-label loss. At fixed parameters, independent model-sampled labels make each "}<M>{tex`g_b`}</M>{" have expectation zero, so the cross terms in "}<M>{tex`\mathbb E[(\sum_b g_b)^2]`}</M>{" vanish. Then"}</Prose>

<Eq>{tex`\mathbb E\big[N\hat g^{\,2}\big]=\frac1N\sum_b\mathbb E\big[g_b^2\big].`}</Eq>

<Prose>{"The Sophia paper and its code use "}<M>{tex`B`}</M>{" for this same example count; here "}<M>{tex`B=N`}</M>{". It counts examples, not classes or parameter coordinates. The independence, current model probabilities and mean-loss convention are part of the claim. A correlated label draw or an out-of-date probability vector needs a different argument."}</Prose>

<H3>{"Change the examples without changing the instrument's meaning"}</H3>

<Prose>{"Will real-label squares and model-sampled squares coincide on every dataset? The lab starts from "}<M>{tex`x=[3,1]`}</M>{", "}<M>{tex`p=[.25,.6]`}</M>{" and real labels [1, 0]; the fields under the tree edit one example at a time."}</Prose>

<SampledCurvatureFlowLab/>

<Prose>{"The expected batch-scaled estimate starts at .96375. Squaring the real-label mean gradient gives .680625, while omitting "}<M>{tex`N`}</M>{" gives .481875. These are three different calculations, each labelled as such. A feature and probability affect every leaf and the analytic diagonal; choosing which example to edit changes nothing by itself."}</Prose>

<Prose>{"Change only a real label: its derivative in the lower drawing changes, while the model-sampled expectation stays fixed at the same "}<M>{tex`x`}</M>{" and "}<M>{tex`p`}</M>{". Set both features to zero and both calculations give zero. The tree shows every one of the four outcomes with its probability, so no finite random sample is presented as an exact expectation."}</Prose>

<H3>{"Deeper: why this is Gauss–Newton curvature, not always the full Hessian"}</H3>

<Prose>{"Where does the model's nonlinearity enter? Separate how parameters change the logits from how logits change the loss."}</Prose>

<GGNChainDrawing/>

<Prose>{"The model produces a logit vector "}<M>{tex`f(\theta)`}</M>{". Its "}<strong>{"Jacobian"}</strong>{" "}<M>{tex`J`}</M>{" contains first derivatives of those logits: one row per class and one column per parameter. At the logit level, softmax cross-entropy has curvature "}<M>{tex`C=\operatorname{diag}(p)-pp^{\top}`}</M>{", where "}<M>{tex`\operatorname{diag}(p)`}</M>{" places probabilities on a matrix's diagonal and "}<M>{tex`pp^{\top}`}</M>{" contains every pairwise probability product. The central branch sends parameter changes through "}<M>{tex`J`}</M>{", through "}<M>{tex`C`}</M>{", and back through "}<M>{tex`J^{\top}`}</M>{". Its result "}<M>{tex`G=J^{\top}CJ`}</M>{" is the "}<strong>{"generalized Gauss–Newton matrix"}</strong>{". Sophia-G's sampling construction estimates its diagonal."}</Prose>

<Prose>{"The lower branch has another contribution. A nonlinear model's logits can themselves curve with "}<M>{tex`\theta`}</M>{". Applying the chain rule twice gives"}</Prose>

<Eq>{tex`H=G+\sum_j(p_j-y_j)\,\nabla^2 f_j(\theta).`}</Eq>

<Prose>{"The residual "}<M>{tex`p_j-y_j`}</M>{" multiplies each logit's own Hessian. In a linear softmax classifier those second derivatives are zero, so "}<M>{tex`G=H`}</M>{". In a nonlinear network they need not be zero. Sophia-G is consequently not generally an unbiased estimator of the full loss-Hessian diagonal, even with infinitely many sampled labels."}</Prose>

<H3>{"A one-parameter counterexample keeps every term visible"}</H3>

<Prose>{"How large can the missing term be? Use "}<M>{tex`f_1(\theta)=\theta^2`}</M>{" as the logit of class 1, a constant zero logit for class 0, and a real class-1 target."}</Prose>

<GGNScalarDrawing/>

<Prose>{"At "}<M>{tex`\theta=1`}</M>{", "}<M>{tex`p_1=\sigma(1)\approx.731059`}</M>{". The first derivative of the changing logit is "}<M>{tex`2\theta=2`}</M>{", so "}<M>{tex`G=(2\theta)^2p_1(1-p_1)\approx.786448`}</M>{". Its second derivative is 2. The true-label residual is "}<M>{tex`p_1-1\approx-.268941`}</M>{", so the additional curvature is "}<M>{tex`2(p_1-1)\approx-.537883`}</M>{". Adding both gives the full loss Hessian .248565. All three are values at the same parameter and target; the positive-semidefinite form of "}<M>{tex`G`}</M>{" did not make it equal to "}<M>{tex`H`}</M>{"."}</Prose>

<Prose>{"The curvature-instrument program checks this identity with a separate three-logit nonlinear example, using autograd and finite differences. Across 18 quadratic and 27 nonlinear comparisons, the largest finite-difference error is "}<M>{tex`4.8344\times10^{-10}`}</M>{" and the largest chain-rule reconstruction error is "}<M>{tex`4.4409\times10^{-16}`}</M>{" (CPU, float64). Those checks support the operator and the example, not Sophia's universal training effectiveness."}</Prose>

<H3>{"Refresh at a coherent state and identify the stored convention"}</H3>

<Prose>{"When should both gradient paths read the model? They must use the same current parameters, with separate, cleared gradient buffers."}</Prose>

<SophiaRefreshDrawing/>

<Prose>{"The true-label mean loss gives the training gradient. On a refresh update, model-sampled labels give a separate gradient at those same parameters. Clear gradient buffers between the paths so they do not add together accidentally. Multiply the sampled mean-gradient square by the batch size once, average it into "}<M>{tex`h`}</M>{", then update using the saved true-label gradient. Never step the parameters between the two reads while claiming this same-state estimator."}</Prose>

<Prose>{"Storage conventions differ in ordinary implementations. The rule in this lesson stores the batch-scaled estimate in "}<M>{tex`h`}</M>{" and floors "}<M>{tex`\max(\rho h,\epsilon)`}</M>{". The pinned official Sophia source stores an unscaled square and includes the batch size in its denominator; its small additive epsilon is also a different denominator convention. Passing an already scaled estimate and applying the multiplier again would double-count "}<M>{tex`N`}</M>{". The library bridge in Section 7 shows its explicit mapping, batch size and separate gradient paths. Larger steps, infrequent refreshes and clipping can work on some tasks and fail on others; inspect the measured loss, clipping fraction, refresh frequency and extra gradient cost rather than treating “second-order” as a guarantee."}</Prose>

<H2>{"5. Prodigy: use observed movement to adapt a shared scale"}</H2>

<H3>{"Can progress tell us something about the size of a step?"}</H3>

<Prose>{"Sophia asked how sharply the slope changes. Prodigy addresses another difficulty: a useful step scale can be unknown before training begins. It keeps evidence about gradients and movement away from the initial parameters, then adapts a shared positive scalar "}<M>{tex`d`}</M>{"."}</Prose>

<ProdigyDisplacementDrawing/>

<Prose>{"We continue with a scalar quadratic, "}<M>{tex`L(\theta)=\tfrac12(\theta-3)^2`}</M>{", to make the trajectory visible. The target location 3 defines the objective, so the gradient is "}<M>{tex`\theta-3`}</M>{". The initial parameter is "}<M>{tex`\theta_0=0`}</M>{". The upper panel shows the whole objective, where the current point is still close to "}<M>{tex`\theta_0`}</M>{"; the lower panel zooms in on the small move made by update 3. The algorithm can compare its current parameter with the known initialization. The displacement "}<M>{tex`\theta_0-\theta`}</M>{" is an observed difference; it is not the unknown distance to the optimum. The dot-product instrument receives "}<M>{tex`g`}</M>{" and this displacement, never the target location."}</Prose>

<Prose>{"For many parameters, both "}<M>{tex`g`}</M>{" and the displacement are vectors. Multiply corresponding entries, then sum to one scalar "}<M>{tex`\langle g,\theta_0-\theta\rangle`}</M>{". This "}<strong>{"dot product"}</strong>{" can be positive, negative or zero. It is global: one coordinate's favorable contribution can cancel another's unfavorable contribution. The scalar "}<M>{tex`d`}</M>{" is shared by the whole parameter array, not estimated separately for each cell."}</Prose>

<H3>{"Why are two weighted histories needed?"}</H3>

<Prose>{"How does Prodigy keep that evidence? The displacement dot product feeds a scalar numerator, while the gradient feeds a vector history used to normalize it. First, a small two-coordinate lab isolates the dot product itself."}</Prose>

<ProdigyGlobalFlowLab/>

<Prose>{"With "}<M>{tex`g=[-1,2]`}</M>{" and displacement [−.5, −.25], the coordinate products are [.5, −.5] and the dot product is zero. Looking only at the first coordinate would falsely report positive global progress. This vector instrument explains the scale evidence; it is not a trained model."}</Prose>

<Prose>{"The signed dot product feeds the numerator history "}<M>{tex`r`}</M>{". A second history "}<M>{tex`s`}</M>{" accumulates weighted gradient coordinates; both appear in the state diagram below. Take the absolute value of each current coordinate of "}<M>{tex`s`}</M>{" and sum them: "}<M>{tex`\lVert s\rVert_1`}</M>{" is its "}<strong>{"L1 norm"}</strong>{". Dividing "}<M>{tex`r`}</M>{" by that norm produces a candidate scale. The max operation keeps whichever is larger: the current "}<M>{tex`d`}</M>{" or that candidate. A zero denominator keeps the current "}<M>{tex`d`}</M>{". A negative candidate cannot force this positive, nondecreasing "}<M>{tex`d`}</M>{" downward."}</Prose>

<H3>{"Current d and next d must take different paths"}</H3>

<Prose>{"Which scale changes the present parameter? The current "}<M>{tex`d`}</M>{" belongs to this update's moments and subtraction; the newly estimated "}<M>{tex`d`}</M>{" is stored for a later update."}</Prose>

<ProdigyStateDrawing/>

<Prose>{"We use the Adam-style "}<strong>{"Algorithm 4 from the Prodigy paper"}</strong>{", not an unnamed mixture of its practical package options. At each update, let "}<M>{tex`b=\sqrt{\beta_2}`}</M>{". The diagram's current-"}<M>{tex`d`}</M>{" wire enters both moment paths and the current subtraction. Its other wire enters the two progress histories. The next-"}<M>{tex`d`}</M>{" wire leaves the max operation into stored state for the following update. These distinct destinations prevent an off-by-one scale change."}</Prose>

<Prose>{"The complete recurrences, with old states on the right, are"}</Prose>

<Eq>{tex`\begin{aligned}m&\leftarrow\beta_1 m\\&\quad+(1-\beta_1)\,d\,g,\\v&\leftarrow\beta_2 v\\&\quad+(1-\beta_2)\,d^2g^2,\\r&\leftarrow b\,r\\&\quad+(1-b)\,\gamma d^2\\&\qquad\times\langle g,\theta_0-\theta\rangle,\\s&\leftarrow b\,s\\&\quad+(1-b)\,\gamma d^2 g,\\d_{\text{next}}&=\max\!\big(d,\\&\qquad r/\lVert s\rVert_1\big),\\\theta&\leftarrow\theta-\frac{\gamma d\,m}{\sqrt v+d\,\epsilon}.\end{aligned}`}</Eq>

<Prose>{"When "}<M>{tex`\lVert s\rVert_1=0`}</M>{", "}<M>{tex`d_{\text{next}}=d`}</M>{". The symbol "}<M>{tex`\gamma`}</M>{" is the given rate "}<strong>{"multiplier"}</strong>{", distinct from the adapting scale "}<M>{tex`d`}</M>{". Here "}<M>{tex`\beta_1=.9`}</M>{", "}<M>{tex`\beta_2=.999`}</M>{" and "}<M>{tex`\epsilon=10^{-8}`}</M>{". All histories start at zero, and "}<M>{tex`\theta_0`}</M>{" is kept as its own fixed array. This paper rule has no bias correction or weight decay. The numerator may be signed; replacing it by its absolute value changes the rule. Plain Adam moments do not match these scaled moments: "}<M>{tex`d`}</M>{" is accumulated into "}<M>{tex`m`}</M>{" and "}<M>{tex`d^2`}</M>{" into "}<M>{tex`v`}</M>{", not merely multiplied onto an ordinary Adam update at the end."}</Prose>

<H3>{"Follow the scale before celebrating its adaptation"}</H3>

<Prose>{"Does a growing scale imply steadily better loss? The whole scalar trace shows both movement and overshoot."}</Prose>

<ProdigyWorkedFlowFigure/>

<Prose>{"On the worked objective with initial "}<M>{tex`\theta=0`}</M>{", "}<M>{tex`d=.01`}</M>{" and "}<M>{tex`\gamma=1`}</M>{", the first three parameters are approximately .0316228, .0741064 and .1514404. The scale used on those updates is .01, .01 and .0157316. A scale estimated at one update acts from the following update, as in the diagram. By update 7, "}<M>{tex`\theta\approx7.11008`}</M>{", well past the minimizing location 3, and the loss rises. Adapting the scale on a convex objective did not guarantee monotone progress for this practical Adam-style recurrence."}</Prose>

<H3>{"Change the objective and starting scale"}</H3>

<Prose>{"What happens on a different case? The lab starts at "}<M>{tex`\theta=1`}</M>{" with target −2, "}<M>{tex`d_0=.01`}</M>{" and "}<M>{tex`\gamma=.3`}</M>{"; its fields change the objective, the initial scale, the multiplier and the number of updates."}</Prose>

<ProdigyFlowLab/>

<Prose>{"The algorithm is the same; only the objective changed, which makes the direction change visible. The first three parameters are .990513168, .977765462 and .962918671. Its "}<M>{tex`d`}</M>{" first increases after update 3, so that increase is used at update 4. After 12 updates it has overshot to −3.41631850. Every plotted point is computed from the current quadratic, not drawn as an idealized convergence curve."}</Prose>

<Prose>{"Increase "}<M>{tex`\gamma`}</M>{" to 1 at the same start and target. The first increase of "}<M>{tex`d`}</M>{" now occurs after update 2, and the parameter reaches approximately −6.11008139 at update 7. The fields keep the initial scale and the multiplier distinct: a higher multiplier can alter the evidence history as well as the size of the current step."}</Prose>

<Prose>{"The table lists each update's weight, gradient, "}<M>{tex`r`}</M>{", "}<M>{tex`\lVert s\rVert_1`}</M>{", the scale used and the scale stored for next time. Changing any field recomputes the whole chronology from zero histories; it does not continue an old trace under a new objective. If a calculation becomes nonfinite, the lab keeps the last finite states and reports the first failed update rather than hiding the divergence behind a cap. Start at the target with zero history and every gradient is zero: "}<M>{tex`\theta`}</M>{" and "}<M>{tex`d`}</M>{" stay where they are."}</Prose>

<H3>{"What “parameter-free” leaves for the practitioner"}</H3>

<Prose>{"Prodigy aims to reduce the need for a carefully tuned problem-scale rate. It still has an initial "}<M>{tex`d`}</M>{", coefficients, "}<M>{tex`\epsilon`}</M>{", a multiplier and implementation choices. The paper's proofs concern the stated convex algorithms and assumptions; they do not establish that this Adam-style variant solves every nonconvex model without tuning. Our overshoot is consistent with that boundary."}</Prose>

<Prose>{"The "}<a href={"https://github.com/konstmish/prodigy"}>{"official package"}</a>{" recommends starting at "}<code>{"lr=1"}</code>{" and provides "}<code>{"d_coef"}</code>{", optional bias correction, sliced adaptation statistics and constant or cosine schedules. Its warmup safeguard changes the estimator's normalization; it is not just a fixed waiting period before growth. Numerical rescaling and update details can also differ from compact paper arithmetic. State the exact version and variant before comparing trajectories. The library bridge in Section 7 checks practical API and checkpoint behavior without claiming that its path is identical to paper Algorithm 4."}</Prose>

<Prose>{"This can be useful when many small models or objectives have different scales, as in architecture search. Reducing a per-model rate sweep could save work. A fair experiment must still count tuning and reruns, record failures and compare validation quality; one favorable run cannot establish that a sweep was unnecessary. The digit study in Section 7 keeps both candidate multipliers and both seeds."}</Prose>

<H2>{"6. Schedule-Free: take a gradient here, update there, evaluate the average"}</H2>

<H3>{"Why keep more than one parameter location?"}</H3>

<Prose>{"Prodigy adapted a shared scale; Schedule-Free changes where the training gradient and evaluation occur. Rather than prescribing a decay endpoint for a known run length, it maintains a fast trajectory and an averaged trajectory, then reads the gradient between them. Where do the three points sit before and after one update?"}</Prose>

<ScheduleFreeWorkedFlowFigure/>

<Prose>{"The first drawing shows three named parameter arrays as points, each on its own track. Each panel's axis spans only its three values, so their order is visible even when they are close. The "}<strong>{"fast point z"}</strong>{" is updated directly by the gradient. The "}<strong>{"average x"}</strong>{" combines past fast points and is the model used for evaluation. The "}<strong>{"training point y"}</strong>{" lies between them: "}<M>{tex`y=\beta x+(1-\beta)z`}</M>{". With "}<M>{tex`\beta=.9`}</M>{" it lies closer to "}<M>{tex`x`}</M>{": in the upper panel, "}<M>{tex`y=1.356`}</M>{" sits nine tenths of the way from "}<M>{tex`z=1.32`}</M>{" to "}<M>{tex`x=1.36`}</M>{". This is parameter interpolation, not averaging the two models' output probabilities; in a nonlinear model those operations need not agree."}</Prose>

<Prose>{"The second drawing traces the simplest SGD form of the recurrence, so every arrow can be followed without a second-moment denominator. Its coefficients and update indexing are explicit; the AdamW and library forms in this section have more state. Our one-based update "}<M>{tex`t`}</M>{" averages "}<strong>{"post-update"}</strong>{" fast points: form "}<M>{tex`y`}</M>{" from the old "}<M>{tex`x`}</M>{" and "}<M>{tex`z`}</M>{"; calculate "}<M>{tex`g=\nabla L(y)`}</M>{"; set "}<M>{tex`z\leftarrow z-\eta g`}</M>{"; then set "}<M>{tex`x\leftarrow(1-\tfrac1t)x+\tfrac1t z`}</M>{". The paper can index the same recurrence differently, so compare arrays rather than shifting a formula by name."}</Prose>

<H3>{"Follow a gradient from its read location to its destination"}</H3>

<Prose>{"Where does the gradient arrow start, and which point does it move? In the circuit above it starts at "}<M>{tex`y`}</M>{", but its scaled value is subtracted from "}<M>{tex`z`}</M>{"."}</Prose>

<Prose>{"Use the quadratic "}<M>{tex`\tfrac12\theta^2`}</M>{", initial "}<M>{tex`x=z=2`}</M>{", "}<M>{tex`\beta=.9`}</M>{" and "}<M>{tex`\eta=.2`}</M>{". To make variation explicit, add the gradient perturbations [1, −1, .5, −.5]; these are arithmetic inputs, not measured noise. At update 1, "}<M>{tex`y=2`}</M>{" and "}<M>{tex`g=3`}</M>{", so "}<M>{tex`z`}</M>{" becomes 1.4. Since the first averaging coefficient is 1, "}<M>{tex`x`}</M>{" also becomes 1.4."}</Prose>

<Prose>{"At update 2, "}<M>{tex`y=1.4`}</M>{", "}<M>{tex`g=.4`}</M>{" and "}<M>{tex`z`}</M>{" becomes 1.32. The coefficient 1/2 averages the first two post-update fast points into "}<M>{tex`x=1.36`}</M>{". At update 3, the gradient is read at "}<M>{tex`.9(1.36)+.1(1.32)=1.356`}</M>{", which is neither the old "}<M>{tex`z`}</M>{" nor the old "}<M>{tex`x`}</M>{". Adding .5 gives "}<M>{tex`g=1.856`}</M>{"; subtracting "}<M>{tex`.2g`}</M>{" from "}<M>{tex`z`}</M>{" gives .9488, then averaging gives "}<M>{tex`x=1.222933`}</M>{". This distinction affects all later states."}</Prose>

<OptimizerTable caption={"The worked recurrence, update by update"} headers={["Update","Training point y","Perturbed gradient","Next fast point z","Next average x"]} rows={[["1","2","3","1.4","1.4"],["2","1.4",".4","1.32","1.36"],["3","1.356","1.856",".9488","1.222933"],["4","1.19552",".69552",".809696","1.119624"]]} />

<Prose>{"The final reported loss belongs at "}<M>{tex`x=1.119624`}</M>{", not at whichever point looks best. A default framework validation loop can quietly inspect the wrong representation if it never performs the optimizer's mode conversion."}</Prose>

<H3>{"Which past points still contribute?"}</H3>

<Prose>{"Is an insertion coefficient the same as its final influence? The drawing shows the weights inside the average after each of three equal-rate updates."}</Prose>

<ScheduleFreeHistoryDrawing/>

<Prose>{"After "}<M>{tex`t`}</M>{" updates, each of the "}<M>{tex`t`}</M>{" post-update fast points has final coefficient "}<M>{tex`1/t`}</M>{" in the equal-weight average. The newest point enters with coefficient "}<M>{tex`1/t`}</M>{", and every older weight is multiplied by "}<M>{tex`1-1/t`}</M>{", so later averages dilute it too. The insertion coefficients 1, 1/2 and 1/3 are therefore not the final weights of the first three points: after three updates those three final weights are all 1/3."}</Prose>

<Prose>{"This is different from the momentum average used by Lion and Adam, whose past weights decay geometrically. It is also different from setting the gradient's learning rate to "}<M>{tex`1/t`}</M>{": each past gradient can influence many later fast points before averaging. The recurrence itself defines those effects; there is no universal “effective schedule” that makes all three procedures identical."}</Prose>

<H3>{"Change the problem without confusing its three points"}</H3>

<Prose>{"What if the target, the interpolation and the rate change? The lab uses the perturbations [−.5, .5, 1, −1], which a choice under the fields can switch off, and starts at "}<M>{tex`x=z=-1`}</M>{" with target 1, "}<M>{tex`\beta=.9`}</M>{" and rate .2; its tracks show the three points around the fourth update."}</Prose>

<ScheduleFreeFlowLab/>

<Prose>{"The geometry now follows the quadratic "}<M>{tex`\tfrac12(\theta-1)^2`}</M>{". After update 2, "}<M>{tex`z=-.3`}</M>{" and "}<M>{tex`x=-.4`}</M>{"; the next training point is "}<M>{tex`.9(-.4)+.1(-.3)=-.39`}</M>{". The third perturbation is +1, so its gradient is "}<M>{tex`-.39-1+1=-.39`}</M>{". The table under the fields reruns the same objective with "}<M>{tex`\beta=0`}</M>{", your current "}<M>{tex`\beta`}</M>{" and "}<M>{tex`\beta=1`}</M>{": at the start values the final "}<M>{tex`x`}</M>{" is about −.208, −.19456 and −.193. The recurrence permits both endpoints: at "}<M>{tex`\beta=0`}</M>{" gradients are read at "}<M>{tex`z`}</M>{"; at "}<M>{tex`\beta=1`}</M>{" they are read at "}<M>{tex`x`}</M>{". That does not imply that an optimized library's parameter-reconstruction formula supports both endpoints."}</Prose>

<Prose>{"How does one perturbation change the rest of the chronology? The second lab fixes the start −1, target 1, "}<M>{tex`\beta=.9`}</M>{" and rate .2, and lets you edit, append or remove the perturbation of any update."}</Prose>

<ScheduleFreeSequenceFlowLab/>

<Prose>{"A perturbation adds to the current objective gradient before the fast update; it does not move a parameter point directly. The table keeps every state, and the averaging coefficient of the last update is always one over the number of updates. For the stationary null, return to the first Schedule-Free lab, set the start equal to the target and switch the perturbations off: all three points stay there. With rate zero the fast point cannot move at all. These null cases are worth checking rather than assuming."}</Prose>

<H3>{"The AdamW form changes scaling and averaging weights"}</H3>

<Prose>{"How does the same placement idea use adaptive scaling? Schedule-Free AdamW keeps a second-moment history but, in the base form used here, no ordinary first-moment average."}</Prose>

<ScheduleFreeAdamDrawing/>

<Prose>{"For the pictured first update, take "}<M>{tex`x=y=z=2`}</M>{", target 0, no perturbation, rate .1 and no decay. Its gradient 2 squares to 4; "}<M>{tex`v=.004`}</M>{" becomes the corrected "}<M>{tex`\hat v=4`}</M>{", so the scaled direction is approximately 1 and the fast point moves to approximately 1.9. The first averaging coefficient, 1, makes "}<M>{tex`x`}</M>{" equal that "}<M>{tex`z`}</M>{". In the general rule the gradient is still evaluated at "}<M>{tex`y`}</M>{". Squared gradients update "}<M>{tex`v`}</M>{"; its bias-corrected square root plus "}<M>{tex`\epsilon`}</M>{" scales "}<M>{tex`g`}</M>{" before "}<M>{tex`z`}</M>{" moves. Decay can also be evaluated at "}<M>{tex`y`}</M>{", as in the paper's algorithm. Interpolation provides the momentum-like behavior instead of the usual Adam first-moment average. These differences are algorithmic, not just names for three copies of ordinary Adam."}</Prose>

<Prose>{"Warmup remains possible. Under the paper's weighting, assign "}<M>{tex`w_t=\eta_t^2`}</M>{" and insert the newest fast point with "}<M>{tex`c_t=w_t/\sum_{i\le t}w_i`}</M>{". The average now weights fast points by their squared rates rather than always equally. How do those insertion coefficients and final weights compare?"}</Prose>

<ScheduleFreeWarmupFlowLab/>

<Prose>{"Rates [.1, .2, .3] have squared weights [.01, .04, .09]. After three updates their final normalized weights are [1, 4, 9]/14, while their insertion coefficients were 1, 4/5 and 9/14. Each update in the drawing labels those different quantities explicitly; confusing them would misstate which model is evaluated. The digit study's increasing warmup followed by a constant rate agrees with the current library's maximum-rate weighting for this schedule. Arbitrary nonmonotone schedules require identifying which weighting rule an implementation actually uses."}</Prose>

<H3>{"A mode change swaps the parameter representation"}</H3>

<Prose>{"What does "}<code>{"optimizer.eval()"}</code>{" mean here? It makes the parameter buffer represent "}<M>{tex`x`}</M>{", while "}<code>{"optimizer.train()"}</code>{" restores "}<M>{tex`y`}</M>{" for gradients."}</Prose>

<ScheduleFreeStorageDrawing/>

<Prose>{"The upper part of the drawing shows separate arrays. Our readable class written from scratch stores average "}<M>{tex`x`}</M>{" and fast "}<M>{tex`z`}</M>{", keeps the training representation in its parameter array, and has a second-moment array. These are physical arrays to count, not a theorem that three mathematical points require three extra buffers. The efficient library keeps the needed fast state and second moment and reconstructs each representation in the main parameter buffer. Its conversion divides by "}<M>{tex`\beta`}</M>{"; the endpoint examples above do not waive that implementation restriction."}</Prose>

<Prose>{"Optimizer mode is separate from "}<code>{"model.eval()"}</code>{" and "}<code>{"model.train()"}</code>{", which affect layers such as Dropout and BatchNorm. Use both sets of calls deliberately. For a BatchNorm model, running statistics gathered at "}<M>{tex`y`}</M>{" may not match evaluation at "}<M>{tex`x`}</M>{". The method's guidance recomputes the statistics from training inputs at the evaluation weights, without fitting on validation inputs or labels. Save the documented representation together with optimizer state and RNG state if training will resume. The library bridge in Section 7 checks uninterrupted against resumed next steps, not just that a checkpoint file can be opened."}</Prose>

<Prose>{"The digit study records validation measurements at both "}<M>{tex`x`}</M>{" and "}<M>{tex`y`}</M>{". In seed 29, "}<M>{tex`y`}</M>{" happens to score lower. Evaluation at "}<M>{tex`x`}</M>{" remains the method's stated choice, not a claim that "}<M>{tex`x`}</M>{" wins every minibatch. Do not choose whichever representation looks better only after inspecting assessment outcomes."}</Prose>

<H3>{"Deeper: a theorem needs its assumptions and its rate choice"}</H3>

<Prose>{"Does having an evaluation iterate at every step prove optimal convergence at any stopping time? The bound's assumptions and its chosen rate matter."}</Prose>

<ScheduleFreeConvexDrawing/>

<Prose>{"The drawing first shows convexity on the constructed objective "}<M>{tex`f(\theta)=\tfrac12\theta^2`}</M>{" restricted to [−1, 1]: the mean of the points −1 and 1 is 0, whose loss 0 lies below their mean loss .5. This local example does not prove a training theorem. The Schedule-Free paper's introductory SGD bound assumes convex, Lipschitz stochastic losses with independent samples. Here convex means that a line between parameter points lies above the objective graph; Lipschitz means a finite bound "}<M>{tex`G`}</M>{" controls loss change per distance. The quantity "}<M>{tex`D`}</M>{" bounds the relevant distance to a comparator, and "}<M>{tex`T`}</M>{" is the number of updates in that bound. Its rate "}<M>{tex`\eta=D/(G\sqrt T)`}</M>{" contains the horizon "}<M>{tex`T`}</M>{". The update can use a constant chosen rate, but that introductory choice is not a proof that every constant rate is optimal at every stopping time for a nonlinear neural loss."}</Prose>

<Prose>{"The broader online-to-batch result and the paper's larger-rate discussion explain more of the practical connection. "}<a href={"https://arxiv.org/html/2405.15682v2"}>{"The Road Less Scheduled"}</a>{" and its "}<a href={"https://github.com/facebookresearch/schedule_free"}>{"official implementation"}</a>{" distinguish those claims. Constant-rate SGD, other schedules and restarts also exist; Schedule-Free is not the only way to extend a run. Its useful practical property is an evaluation average without a prescribed decay endpoint. If the data distribution changes, averaging the full history may be inappropriate. That is a different learning problem whose answer stationary convex analysis does not give."}</Prose>

<H2>{"7. Train the same real classifier with different update rules"}</H2>

<H3>{"What does a real example contain?"}</H3>

<Prose>{"The cases so far isolated updates with constructed objectives. We now switch to real handwritten-digit images, keeping one small classifier so optimizer effects are not confused with architecture changes."}</Prose>

<OptimizerWorkedStudyFlow view="image"/>

<Prose>{"Each example is an 8×8 grid of block-count intensities from the UCI Optical Digits data distributed through scikit-learn. These are not MNIST images. The raw values range from 0 to 16; darker and lighter cells show those intensities, with row and column labels and each cell's raw value printed directly. The extract used here contains 400 images, forty per digit. A source identifier connects an image to its role and saved state. The labelled class of an image is separate from any temporary diagnostic target used later."}</Prose>

<H3>{"How does the image enter all ten score columns?"}</H3>

<Prose>{"Where is the full model, rather than only a selected pixel? Flatten all 64 pixels, divide them by 16, append a constant 1 and multiply by the complete learned map."}</Prose>

<OptimizerWorkedStudyFlow view="model"/>

<Prose>{"The cyan feature row now has 65 entries: 64 normalized intensities followed by the separate constant-one "}<strong>{"bias feature"}</strong>{". Its learned parameter matrix "}<M>{tex`\Theta`}</M>{" has 65 rows and 10 columns, so it contains 650 parameters. Each class's score sums all 65 feature–weight products. The bias row contributes its learned weight even when every pixel is zero. This is a larger version of the opening two-feature classifier, with an explicit bias and ten classes rather than two. There is no hidden activation layer in this model."}</Prose>

<Prose>{"The ten scores go through the same stable softmax traced in Section 1: subtract the row maximum, exponentiate, sum and divide every mass by that total. Every class probability stays visible, not just the largest one. Selecting a particular weight is a cutaway into this full computation; it never replaces the model with one pixel times one weight."}</Prose>

<H3>{"What learning signal belongs to a selected pixel?"}</H3>

<Prose>{"The model's complete probability row meets a target, and its class residuals return through the feature multiplications."}</Prose>

<OptimizerWorkedStudyFlow view="gradient"/>

<Prose>{"For a chosen diagnostic class, the one-hot target "}<M>{tex`Y`}</M>{" has a 1 in that column and zero elsewhere. Subtract it from the full probability row "}<M>{tex`P`}</M>{". The selected normalized pixel multiplies each residual, producing ten derivatives in that parameter row. If the pixel is zero, all ten of its weight derivatives are zero for this example. The bias derivative uses feature value 1, so it need not vanish. Changing a target does not change the scores or probabilities before the update; it changes the residuals and hence the gradient."}</Prose>

<Prose>{"For a batch, stack the feature rows into "}<M>{tex`X`}</M>{" of shape "}<M>{tex`N\times65`}</M>{" and the probabilities and targets into "}<M>{tex`P`}</M>{" and "}<M>{tex`Y`}</M>{" of shape "}<M>{tex`N\times10`}</M>{". The complete mean-loss gradient is"}</Prose>

<Eq>{tex`\nabla_\Theta L=\tfrac1N X^{\top}(P-Y).`}</Eq>

<Prose>{"The transpose and matrix product sum each input's residual contributions across all "}<M>{tex`N`}</M>{" examples; division by "}<M>{tex`N`}</M>{" matches the mean loss. The programs use "}<M>{tex`B`}</M>{" for this same batch count, so "}<M>{tex`B=N`}</M>{" here. The fitted batches have 64 examples; the diagnostic lab below uses one. Nonlinear networks obtain corresponding parameter arrays through backpropagation, after which the optimizer still consumes gradients in the parameter shapes."}</Prose>

<H3>{"Which data may change parameters, choose a setting or assess it?"}</H3>

<Prose>{"Before reading results, follow the experiment's three separate roles. Only fitting examples give update gradients; validation chooses a scale; assessment reports the chosen setting."}</Prose>

<OptimizerDataRolesDrawing/>

<Prose>{"The split contains 240 fitting images, 80 validation images and 80 assessment images. Source identifiers and complete pixel signatures are distinct across these roles. The arrows from fitting reach parameter updates; the arrows from validation reach scale selection; assessment produces a report without returning a tuning arrow. The subset came from UCI's historical test file, so this partition is not the official UCI train/test benchmark. Writer identities are unavailable, and related data have appeared in other lessons. These boundaries make it useful mechanism evidence, not an untouched recognition benchmark."}</Prose>

<Prose>{"The grid has two scales and two seeds for each of six recipes: constant AdamW, warmup and cosine AdamW, Lion, Sophia-G, paper Prodigy and Schedule-Free AdamW. Six recipes × two scales × two seeds give 24 fits. A given seed uses the same initial parameters and minibatch sequence across recipes. Every candidate runs 400 updates, with batches of 64 fitting examples sampled with replacement, and no early stopping, augmentation or decay. The seeds are 11 and 29."}</Prose>

<OptimizerTable caption={"The two candidate scales of each recipe"} headers={["Recipe","Two candidate scales","Other settings"]} rows={[["Constant AdamW",".01, .03","Constant rate"],["Warmup and cosine AdamW",".01, .03","20-update warmup; cosine reaches zero at 400"],["Lion",".003, .01","Constant rate; published blend coefficients"],["Sophia-G",".01, .03","Batch-scaled sampled estimator refreshed at updates 1, 11, …, 391"],["Paper Prodigy",".3, 1","Rate multiplier γ; complete adapting-scale state"],["Schedule-Free AdamW",".01, .03","20-update warmup; evaluated at the average x"]]} />

<Prose>{"Sophia performs forty additional model-sampled gradient evaluations per fit, at the same parameters as each corresponding true-label gradient. Equal updates therefore do not mean equal gradient work. There are no CPU or GPU timing measurements in this experiment. Two candidate values per recipe are equally numerous, but not necessarily equally effective tuning grids."}</Prose>

<Prose>{"Select one scale per recipe by its "}<strong>{"mean final validation cross-entropy across the two seeds"}</strong>{", then report both selected runs on assessment. All candidate curves and all twelve selected states stay available, including unfavorable outcomes. Do not choose a different scale after looking at assessment or drop a difficult seed."}</Prose>

<H3>{"What did the recorded curves show?"}</H3>

<Prose>{"Which differences belong to loss, and which to decisions? Choose any of the 24 recorded candidates under the first plot; the second plot compares the selected recipe of every method on one axis."}</Prose>

<OptimizerHistoryFlow/>

<Prose>{"The curve joins connect recorded loss values at their actual optimizer updates. They are not extra measurements or a smoothed claim of continuous improvement. The axis field states whether the loss axis is linear or logarithmic. Choosing a different curve changes the evidence being inspected, not any training state. The table below records assessment loss and correct decisions for the twelve chosen runs."}</Prose>

<OptimizerTable caption={"Assessment results of the twelve selected runs"} headers={["Selected method","Scale","Assessment cross-entropy, seeds 11 / 29","Correct out of 80, seeds 11 / 29"]} rows={[["AdamW, constant",".03",".06075 / .05581","80 / 80"],["AdamW, warmup and cosine",".03",".09489 / .09190","79 / 80"],["Lion",".003",".09008 / .08580","78 / 78"],["Sophia-G, paper-scaled estimator",".01",".02786 / .02523","79 / 79"],["Prodigy, paper Algorithm 4","1",".03591 / .04906","79 / 79"],["Schedule-Free AdamW, evaluated at x",".03",".07985 / .08085","79 / 80"]]} />

<Prose>{"A constant-class decision gives 8/80 correct, and a uniform probability allocation gives loss "}<M>{tex`\ln10\approx2.30259`}</M>{". All chosen models learned useful structure on this partition. Constant AdamW gets all these labels right, while Sophia's probabilities produce lower mean cross-entropy despite one wrong decision per seed. Accuracy counts which decisions crossed a boundary; cross-entropy also cares about the probability allocation. A practice exercise asks you to calculate that distinction on different numbers."}</Prose>

<Prose>{"The eighty assessment images cannot establish a universal optimizer winner. The validation partition also exposes different cases: Prodigy's final validation losses are .41470 and .49441, while Schedule-Free's are .19111 and .19220. Good assessment values do not authorize returning to tune on that partition."}</Prose>

<H3>{"Inspect the state quantity that each method actually controls"}</H3>

<Prose>{"Do all curves called “scale” mean the same thing? This lab has its own candidate field, limited to the three methods whose state has a recorded curve: Prodigy's stored "}<M>{tex`d`}</M>{", Sophia's clipping fraction and Schedule-Free's two representations."}</Prose>

<OptimizerHistoryStateFlow/>

<Prose>{"Prodigy's final selected "}<M>{tex`d`}</M>{" values are .07640 and .09739. These are not ordinary AdamW learning rates; they enter the scaled histories and update traced in Section 5. Sophia's final clipped fractions are about .03385 and .06, measuring how many transformed coordinate ratios reached the clipping limit, not how many examples were classified correctly. Schedule-Free's validation loss at "}<M>{tex`x`}</M>{" versus "}<M>{tex`y`}</M>{" is .19111 versus .19281 for seed 11 and .19220 versus .18660 for seed 29. The training representation "}<M>{tex`y`}</M>{" happens to win the second comparison; "}<M>{tex`x`}</M>{" is still the reported model."}</Prose>

<Prose>{"As a separate calculation on source 277, setting pixel 28 (row 3, column 4) from raw 0 to 16 and keeping its class-0 target gives the AdamW class-0 probability approximately .97019 before one diagnostic update and .97777 afterward. Every other pixel and all saved parameters still contribute. The lab below uses source 312 instead; one diagnostic update alone is not evidence of improved generalization."}</Prose>

<H3>{"What happens when one input changes?"}</H3>

<Prose>{"Can the saved model expose a learning decision without another fit? The lab starts with source 312, its pixel 28 changed from its dataset value, raw 0, to 16, the saved AdamW state of seed 11 and the diagnostic target class 0; all other pixels keep their dataset values. The pixel field sits between the image and the gradient row of the selected pixel; the intensity, saved-state and target fields sit under that gradient row, and the probabilities follow. Pin keeps the current class-0 result for comparison under the probabilities."}</Prose>

<OptimizerDigitFlowLab/>

<Prose>{"At pixel 28 = 16, the AdamW class-0 probability changes from .9959764253640799 to .9961295551626631. The change is small, so the bars keep the full 0-to-1 scale and the dots on the right show every class's change on a separately labelled enlarged axis. Choose any of the twelve saved states or any of the 64 pixels; each calculation uses the complete saved map, never an invented confidence formula."}</Prose>

<H3>{"The diagnostic target changes the objective, not the recorded class"}</H3>

<Prose>{"What changes if we learn toward another class? Change only the target field in the lab: the probabilities before the update stay fixed because the forward route does not read the target. The ten residuals in the gradient row change, and the optimizer's stored history can affect which probabilities rise or fall after the update. No rule forces the target probability to increase for every saved state and rate. The source's labelled class stays separate; a temporary diagnostic target is not a relabelled dataset or another reported fit."}</Prose>

<Prose>{"For Schedule-Free, the gradient is evaluated at "}<M>{tex`y`}</M>{", and the lab's extra field chooses whether the probabilities shown are read at "}<M>{tex`x`}</M>{" or at "}<M>{tex`y`}</M>{". Changing what is displayed must not silently change the method's gradient route. Cosine AdamW has reached its horizon at 400, so its next rate is zero: at update 401 the parameters and predictions stay the same even though internal moments can still update. That null is informative; restarting the schedule to make something move would hide it."}</Prose>

<H3>{"The copied optimizer state matters as much as its name"}</H3>

<Prose>{"Which histories enter the next update? This lab applies the same diagnostic input and target to any saved state and follows one parameter cell, chosen by feature row and class column, through its stored arrays."}</Prose>

<OptimizerStateFlowLab/>

<Prose>{"Adam uses its current "}<M>{tex`m`}</M>{", "}<M>{tex`v`}</M>{" and update count. Lion uses its stored signed memory. Sophia reads a smoothed curvature estimate; this one-example "}<strong>{"linear"}</strong>{" diagnostic refresh uses the exact expected-label diagonal, which differs from the sampled refresh used in the fits. Prodigy keeps "}<M>{tex`d`}</M>{", "}<M>{tex`\theta_0`}</M>{", "}<M>{tex`m`}</M>{", "}<M>{tex`v`}</M>{", "}<M>{tex`s`}</M>{", "}<M>{tex`r`}</M>{" and the update count; attaching a newly created optimizer to the saved parameters would change its algorithmic state. Each cell is a cutaway into the same complete 65×10 update. These calculations operate on a temporary copy and never alter the saved fit, validation or assessment evidence. If a saved file fails to load, your edits are kept and a retry button appears; a later successful load computes your latest inputs."}</Prose>

<H3>{"Build the same mechanism from complete code"}</H3>

<Prose>{"How do the equations become an experiment you can reproduce? The NumPy update-rule file owns the state transitions; the study file provides the model, data roles and training loop."}</Prose>

<OptimizerFlowProgram file="optimizer_rules.py" title="Complete runnable optimizer_rules.py"/>

<Prose>{"The "}<code>{"Optimizer"}</code>{" class copies the initial float64 parameter array and allocates only the histories required by the chosen rule. Its "}<code>{"step"}</code>{" method accepts a parameter-shaped gradient and, for Sophia refreshes, a separately computed curvature estimate. The method returns diagnostics while keeping its persistent state. "}<code>{"evaluation_parameters()"}</code>{" returns "}<M>{tex`x`}</M>{" for Schedule-Free and the parameter array otherwise. The vectorized arithmetic is "}<M>{tex`O(P)`}</M>{" per ordinary update for "}<M>{tex`P`}</M>{" parameters; it never constructs a full "}<M>{tex`P\times P`}</M>{" Hessian. The explicit class favors inspectability over fused GPU kernels or framework parameter-group features."}</Prose>

<Prose>{"The same file's stable softmax, gradient and metric functions implement the full linear classifier. The metrics compute cross-entropy from log-sum-exp instead of taking the logarithm of a probability that might underflow to zero. The mean-gradient reduction matches the mean loss. Keep those conventions when replacing the model or increasing its batch size."}</Prose>

<OptimizerFlowProgram file="optimizer_study.py" title="Complete runnable optimizer_study.py"/>

<Prose>{"The study imports those exact update rules. It reads "}<code>{"digits-400.csv"}</code>{", separates the data roles, generates common initial arrays and minibatches by seed, performs all 24 fits and selects scales only from validation. Its JSON snapshots keep full parameters and histories, rather than a method name plus an accuracy. This is the reusable boundary: change the experiment around a documented optimizer interface; do not copy subtly different recurrences into each training loop."}</Prose>

<Prose>{"To reproduce it in a separate local working directory, download the data and complete programs from the file index. Create and activate an environment using your platform's normal activation command, install NumPy, then run the study:"}</Prose>

<CodeBlock language={"text"}>{"python -m venv .venv\npython -m pip install numpy==2.3.5\npython optimizer_study.py"}</CodeBlock>

<Prose>{"The study ran on Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu. The study prints twelve selected assessment records and writes all candidate histories to "}<code>{"study-results.json"}</code>{" plus the complete selected states to "}<code>{"fitted-optimizer-states.json"}</code>{". The data provenance file documents attribution, source identifiers and transformations. Those output files are generated in your own working directory; they do not replace the files this page loads."}</Prose>

<OptimizerFlowProgram file="optimizer_calculations.py" title="Complete runnable optimizer_calculations.py"/>

<Prose>{"The calculation program checks the worked and lab trajectories, the curvature enumeration, the digit edits and the native AdamW comparison. It needs the saved study files and PyTorch as well as NumPy. The curvature-instrument program gives a separate operator route for the Gauss–Newton branch of Section 4:"}</Prose>

<OptimizerFlowProgram file="optimizer-curvature-instruments.py" title="Complete runnable optimizer-curvature-instruments.py"/>

<Prose>{"Its "}<code>{"hessian_vector"}</code>{" function returns a numerical product from a newly built differentiable loss; "}<code>{"finite_difference_product"}</code>{" obtains a separate gradient-difference estimate. The nonlinear classifier function returns the analytic Gauss–Newton and residual contributions. Run the complete file to inspect the labelled comparisons. Its checks include arbitrary non-sign probes and an exactly zero Hessian, not just the same hand case written into two functions. The program uses autograd as a differentiable primitive while implementing the Hessian-vector construction and the analytic decomposition explicitly; no optimizer is imported to do that work."}</Prose>

<H3>{"Use all four optimizer APIs, then resume the same process"}</H3>

<Prose><a href={asset("optimizer_rules.py")}>{"optimizer_rules.py"}</a>{" owns the complete update for each named method, including its persistent arrays, and the digit experiment uses those rules. The next program adds a second skill: controlling the ordinary optimizer objects people put into a PyTorch loop. It keeps the objective and initial weight matrix fixed across methods, but it is an eight-update API study, not a ranking of optimizer quality."}</Prose>

<Prose>{"Use "}<a href={asset("optimizer_library_bridge.py")}>{"optimizer_"}<wbr/>{"library_"}<wbr/>{"bridge.py"}</a>{" beside "}<code>{"optimizer_rules.py"}</code>{". Its version targets are PyTorch 2.14.0, "}<code>{"prodigyopt==1.1.2"}</code>{" and "}<code>{"schedulefree==1.4.1"}</code>{". Install those packages in your environment. For the other two methods, the authors' licensed source files are provided as "}<a href={asset("lion_pytorch.py")}>{"lion_pytorch.py"}</a>{" and "}<a href={asset("sophia.py")}>{"sophia.py"}</a>{", with their "}<a href={asset("LICENSE-lion.txt")}>{"Apache license"}</a>{" and "}<a href={asset("LICENSE-sophia.txt")}>{"MIT license"}</a>{". Place them beside the bridge. Their pinned upstream sources are "}<a href={"https://raw.githubusercontent.com/google/automl/b21d6ced9bc9b748e1c8ab9fdebf2c44c57e63ae/lion/lion_pytorch.py"}>{"Google's pinned Lion source"}</a>{" and "}<a href={"https://raw.githubusercontent.com/Liuhong99/Sophia/2fc52f24d4bc008658111b0237a70953ada22398/sophia.py"}>{"the pinned Sophia source"}</a>{". Keep their license notices. Run the program with "}<code>{"--method lion"}</code>{", "}<code>{"--method sophia"}</code>{", "}<code>{"--method prodigy"}</code>{" or "}<code>{"--method schedule_free"}</code>{"."}</Prose>

<Prose>{"The state map shows which equivalence can legitimately be claimed:"}</Prose>

<OptimizerTable caption={"How the lesson's quantities map to each package"} headers={["Quantity in this lesson","Package quantity or control","Comparison boundary"]} rows={[["Lion m and its two β values",<><code>{"exp_avg"}</code>{", "}<code>{"betas=(.9,.99)"}</code></>,"The same gradient, initialization, decay and rate give matching parameters and momentum; the program checks every update"],["Sophia's sampled curvature average of B times the squared mean gradient",<><code>{"hessian"}</code>{" stores the unscaled squared-gradient average; "}<code>{"step(bs=B)"}</code>{" passes B"}</>,<>{"Multiply once. "}<code>{"bs"}</code>{" counts terms in this mean cross-entropy, not loader batches"}</>],["Prodigy d, initial weights, displacement history and moments",<>{"Group "}<code>{"d"}</code>{", "}<code>{"d0"}</code>{", "}<code>{"d_numerator"}</code>{"; parameter "}<code>{"p0"}</code>{", "}<code>{"s"}</code>{", "}<code>{"exp_avg"}</code>{", "}<code>{"exp_avg_sq"}</code></>,"The package has conventions beyond paper Algorithm 4; matching names does not imply identical trajectories"],["Schedule-Free training y, evaluation x and fast z",<>{"The parameter buffer changes under "}<code>{"optimizer.train()"}</code>{" and "}<code>{".eval()"}</code>{"; z and the second moment persist"}</>,<><code>{"model.eval()"}</code>{" alone does not select x. Evaluate and save the intended iterate"}</>]]} />

<Prose>{"For Sophia the bridge refreshes the estimate at the current parameters every second update, clears those sampled-label gradients, and calculates a separate real-label gradient before "}<code>{"step"}</code>{". Curvature-probe gradients are never reused as the training gradient. The package denominator adds an epsilon; the rule in this lesson uses a denominator floor. The difference matters near zero and is another reason not to promise bitwise identity. The scaling and method calls come from "}<a href={"https://github.com/Liuhong99/Sophia"}>{"the official Sophia implementation"}</a>{"."}</Prose>

<Prose>{"Prodigy's settings expose bias correction, safeguard behavior, the initial distance and statistic subsampling. This route uses full statistics ("}<code>{"slice_p=1"}</code>{") and turns the first two options off, but still labels its output as package behavior rather than paper Algorithm 4. See the "}<a href={"https://github.com/konstmish/prodigy"}>{"official Prodigy implementation"}</a>{". Schedule-Free 1.4.1 includes the warmup and decay behavior introduced after version 1.3; the paper variant is a distinct class. Weight decay is zero in this small comparison. See the "}<a href={"https://github.com/facebookresearch/schedule_free"}>{"authors' usage and release notes"}</a>{"."}</Prose>

<OptimizerFlowProgram file="optimizer_library_bridge.py" title="Complete runnable optimizer_library_bridge.py"/><OptimizerFlowProgram file="lion_pytorch.py" title="Pinned Lion library implementation"/><OptimizerFlowProgram file="sophia.py" title="Pinned Sophia library implementation"/>

<Prose>{"Each run saves model state, optimizer state, the next update index and CPU random state after update four, in the evaluation representation. It resumes from those states and checks the eighth evaluation against uninterrupted execution. The call to "}<code>{"optimizer.train()"}</code>{" then restores the training representation before computing a gradient. Sophia's sampled labels make the random state part of the process. The code uses an in-memory checkpoint to keep the mechanism visible; the final diagnostics lesson covers real serialization and more complex data-order and scheduler restoration."}</Prose>

<Prose>{"In our run (CPU, PyTorch 2.14.0, Prodigy 1.1.2 and Schedule-Free 1.4.1, with the pinned Lion and Sophia sources), every uninterrupted and resumed pair had maximum final-logit difference 0. The final evaluation losses were .8761122277 (Lion), .8761122277 (Sophia), .9517085309 (Prodigy) and .9106840650 (Schedule-Free). Lion and Sophia agree exactly because in this small case every Sophia coordinate reaches the clip limit, so each Sophia step equals a sign step; a case with smaller momentum or larger curvature would separate them. These are the eight-update outputs of the small bridge problem, separate from the digit study; they establish API and state behavior, not an optimizer ranking."}</Prose>

<Prose>{"Updates for these dense single-model examples take "}<M>{tex`O(P)`}</M>{" optimizer arithmetic per update and method-specific "}<M>{tex`O(P)`}</M>{" persistent state for "}<M>{tex`P`}</M>{" parameters, as counted in Section 8. Sophia adds a forward and backward curvature pass on refresh updates. Prodigy's adaptation adds reductions, so an equivalent distributed implementation needs globally coherent statistics. This small program establishes neither GPU throughput nor distributed equivalence."}</Prose>

<Prose><strong>{"Take control."}</strong>{" Change the constructed objective to a class-weighted mean cross-entropy. Explain why passing the row count as Sophia's "}<code>{"bs"}</code>{" is no longer automatically a valid estimator correction. Separately remove only Schedule-Free's optimizer mode switch, and locate the first semantic error even if accuracy stays the same."}</Prose>

<details><summary>Hint and reasoned solution</summary>

<Prose>{"The correction by "}<M>{tex`B`}</M>{" assumed "}<M>{tex`B`}</M>{" equally weighted independent sampled-label contributions averaged by "}<M>{tex`B`}</M>{". Class weights alter both the contributions and the denominator; reproducing the intended curvature requires deriving the estimator for that weighted objective, not substituting an arbitrary count. Keep the unweighted route as the checked baseline until that derivation is implemented. Without "}<code>{"optimizer.eval()"}</code>{", reported logits come from "}<M>{tex`y`}</M>{" rather than "}<M>{tex`x`}</M>{"; model dropout mode is a separate switch. A checkpoint saved in the wrong representation may also resume with inconsistent optimizer metadata. Compare logits, parameter buffers and optimizer state, not only rounded accuracy. For a further implementation exercise, add a flag that removes only the RNG restoration in the Sophia route; the expected failure is a changed later sampled-label curvature history, not an obligatory accuracy decrease."}</Prose>

</details>

<H2>{"8. Count the resources you actually need"}</H2>

<Prose>{"The fitted models showed different update histories, but their loss curves did not measure memory or time. Now follow the arrays that must stay available between updates. This is a separate resource calculation, with a hypothetical model size and explicit storage assumptions."}</Prose>

<H3>{"Which arrays persist after the gradient has been consumed?"}</H3>

<Prose>{"Can a smaller history make a model fit? Count complete parameter-sized arrays first, then identify who stores each one."}</Prose>

<OptimizerMemoryDrawing global ranks={1} allocations={[{name:'weights',total:140e9},{name:'gradients',total:280e9},{name:'optimizer buffers',total:560e9}]}/>

<Prose>{"Amber denotes the model's weights, orange its gradients and violet its optimizer buffers in this allocation drawing. These are distinct payloads. The hypothetical weights use BF16, two bytes per entry; the gradients use FP32, four bytes per entry. The bar's segments are calculated byte counts, not measured GPU memory or a guessed activation size."}</Prose>

<Prose>{"For "}<M>{tex`P`}</M>{" parameters and "}<M>{tex`b`}</M>{" bytes per entry, one full buffer contains "}<M>{tex`Pb`}</M>{" payload bytes. Two FP32 AdamW moments for 70 billion parameters therefore contain "}<M>{tex`70\times10^{9}\times2\times4`}</M>{" = "}<M>{tex`560\times10^{9}`}</M>{" bytes, or 560 decimal GB. One FP32 Lion moment contains 280 GB. BF16 weights separately contain 140 GB. Decimal GB divides bytes by "}<M>{tex`10^{9}`}</M>{"; GiB divides by "}<M>{tex`2^{30}`}</M>{". Neither unit changes the number of saved entries."}</Prose>

<OptimizerTable caption={"Arrays that persist beyond the current parameter buffer"} headers={["Method and implementation","Additional parameter-sized arrays"]} rows={[["AdamW without AMSGrad","Signed history m and second moment v: 2"],["Lion","Signed history m: 1"],["Sophia","Signed history m and curvature history h: 2"],["Paper Prodigy, as implemented here","m, v, displacement history s and initial parameters θ₀: 4"],["Readable Schedule-Free code in this lesson","Average x, fast point z and second moment v: 3; the current y is the main buffer"],["Efficient Schedule-Free base implementation","z and v: 2; the main buffer changes between x and y"]]} />

<Prose>{"The three mathematical Schedule-Free locations are not three "}<em>{"additional"}</em>{" arrays in every implementation. The readable code keeps their roles inspectable; the compact implementation reconstructs one representation in the main parameter buffer. Scalar counters are excluded from this table. AMSGrad, optional inner momentum, sliced Prodigy statistics, master weights or a redundant reference copy need their own accounting. The saved NumPy arrays in this lesson are float64: calling a method “AdamW” does not change their dtype to FP32."}</Prose>

<Prose>{"How does the buffer payload grow with the parameter count, the number of buffers and the entry width? The lab below changes those three inputs; weights and gradients keep their BF16 and FP32 widths, and no activation memory is included."}</Prose>

<OptimizerPayloadFlowLab/>

<H3>{"Who owns the payload on one device?"}</H3>

<Prose>{"Does doubling the device count halve every allocation? A rank is one participant that owns arrays in the distributed calculation. An array is replicated when every rank keeps it whole, and sharded when ranks keep different portions. The lab fixes the 70-billion-parameter payload above and changes only the rank count and which arrays are sharded."}</Prose>

<OptimizerOwnershipFlowLab/>

<Prose>{"Read each allocation's ownership label. With eight ranks and only optimizer buffers sharded, a rank holds the full 140 GB weight payload and 280 GB gradient payload, plus "}<M>{tex`560/8=70`}</M>{" GB of moment payload: 490 GB of these listed arrays. If all three allocations are evenly sharded, the sum is "}<M>{tex`980/8=122.5`}</M>{" GB. If all are replicated, each rank owns 980 GB. These simple counts omit padding, alignment and other allocations; they are not claims that a particular training strategy can use those exact per-rank totals."}</Prose>

<Prose>{"Activations, temporary workspaces, allocator behavior and possible master copies remain unspecified. Real peak memory requires measuring their lifetimes together. Optimizer arithmetic is usually "}<M>{tex`O(P)`}</M>{" for these elementwise rules, but Sophia's refresh adds a forward and backward pass and Prodigy's adaptation adds global reductions. A count of saved arrays alone cannot establish throughput."}</Prose>

<H3>{"Which detail does a factored history discard?"}</H3>

<Prose>{"Can two vectors stand in for a whole matrix? Inspect the matrix cells and the reconstruction before counting the saving."}</Prose>

<OptimizerFactorDrawing/>

<Prose>{"Switch from the 650-parameter classifier to this constructed 2×2 second-moment matrix "}<M>{tex`V=\left[\begin{smallmatrix}1&3\\5&7\end{smallmatrix}\right]`}</M>{". Its row means are [2, 6], its column means [3, 5] and its global mean 4. A separable reconstruction uses"}</Prose>

<Eq>{tex`\tilde V_{ij}=\frac{\text{row}_i\times\text{column}_j}{\text{global mean}}.`}</Eq>

<Prose>{"The four reconstructed cells are [[1.5, 2.5], [4.5, 7.5]]. Their row and column means match those of "}<M>{tex`V`}</M>{"; individual cells do not. This is a rank-one approximation to the stored second moment, not an exact factorization of every matrix."}</Prose>

<Prose>{"The equivalent sum notation is "}<M>{tex`\tilde V_{ij}=R_iC_j/\sum_i R_i`}</M>{", with row sums "}<M>{tex`R`}</M>{" and column sums "}<M>{tex`C`}</M>{". Do not combine a row-"}<em>{"mean"}</em>{" formula with a column-"}<em>{"sum"}</em>{" formula: the normalizing factor belongs to the convention. For an all-zero nonnegative matrix the zero reconstruction is well defined by continuity, while practical optimizer implementations use their documented floors. This local reconstruction is only Adafactor's factorization branch; it does not implement its update clipping, changing decay or parameter-relative step size."}</Prose>

<Prose>{"How much does factoring save for a real weight shape? The lab draws an "}<M>{tex`n\times m`}</M>{" matrix with its exact aspect ratio."}</Prose>

<OptimizerFactorFlowLab/>

<Prose>{"The violet rectangle keeps the exact "}<M>{tex`n{:}m`}</M>{" aspect ratio; its separators are schematic, and its labels give the full count. The violet row and column strips each store one statistic per row or column; their orientation distinguishes the factors from the full matrix. A dense FP32 second moment uses "}<M>{tex`4nm`}</M>{" bytes; the two factors use "}<M>{tex`4(n+m)`}</M>{". At "}<M>{tex`n=m=4096`}</M>{" the counts are 67,108,864 and 32,768 bytes. A one-row matrix does not automatically benefit: its two factors would store "}<M>{tex`m+1`}</M>{" values against "}<M>{tex`m`}</M>{" dense values. Vector and scalar parameters and optional first moments require separate decisions in the full method."}</Prose>

<Prose>{"The "}<a href={"https://proceedings.mlr.press/v80/shazeer18a.html"}>{"Adafactor paper"}</a>{" teaches the rest of that algorithm. Count the actual implementation's state and verify quality when using it; the factor formula establishes neither a universal accuracy cost nor a universal speed advantage."}</Prose>

<H3>{"Updates, work, traffic and elapsed time answer different questions"}</H3>

<Prose>{"What does “fewer steps” buy? Multiply steps by measured work or time before deciding."}</Prose>

<OptimizerWorkDrawing/>

<Prose>{"This constructed comparison has one method taking 600 updates at 1.1 time units each: 660 in total. Another takes 1000 at 1 unit: 1000 in total. Their total-time ratio is "}<M>{tex`1000/660\approx1.515`}</M>{", although the first method's individual updates are slower. The numbers are a stated arithmetic example, not recorded optimizer timing. Tuning trials, failures, preprocessing and quality targets belong in a real project-cost comparison too."}</Prose>

<Prose>{"Smaller optimizer state also does not automatically mean proportionally less communication. Data-parallel gradient reduction moves gradients; parameter all-gathers move parameter shards. Moments can stay local to their owner. Prodigy's shared adaptation statistics may themselves need reductions. Return to "}<a href={"/learn/path/full-curriculum/ring-attention-sequence-parallelism?module=deep-learning-fundamentals"}>{"Ring Attention & Sequence Parallelism"}</a>{" for the distinction between buffer size, ownership, transfers and overlap. For real timing, use a representative workload, warmup, device-appropriate synchronization, repeated measurements and recorded hardware and software versions."}</Prose>

<H2>{"9. Choose a method by a question you can test"}</H2>

<Prose>{"You now know both the update mechanisms and the evidence the digit experiment provides. Choose a candidate by a diagnosed limitation, then collect evidence that could show the choice was wrong."}</Prose>

<OptimizerTable caption={"From an observation to an experiment"} headers={["Observation","Candidate experiment","Evidence to collect"]} rows={[["Persistent moment arrays dominate","Lion or a factored-state method","Measured steady and peak memory, matched quality, total tuning budget"],["Coordinates require very different scales","Sophia or a suitable preconditioner","Curvature and clipping diagnostics, and quality against total work"],["Repeated model scales make rate searches expensive","Prodigy with its exact implementation stated","All trials, d traces, failures and validation"],["Useful stopping time is uncertain","Schedule-Free with explicit evaluation modes","Quality at predefined horizons, x/y handling, normalization statistics"],["The baseline already trains well","Keep it as the paired reference","Same task and batches, useful comparisons and honest tradeoffs"]]} />

<H3>{"Deeper: a matrix has directions that its entries alone conceal"}</H3>

<Prose>{"Why isn't an entrywise sign the only way to flatten scale? Compare how two matrix transformations act on the same vectors."}</Prose>

<MuonPolarDrawing/>

<Prose>{"Switch to the constructed matrix "}<M>{tex`M=\left[\begin{smallmatrix}2&1\\1&2\end{smallmatrix}\right]`}</M>{". Its two singular directions are proportional to [1, 1] and [1, −1], with singular values 3 and 1. In a singular-value decomposition "}<M>{tex`M=U\Sigma V^{\top}`}</M>{", "}<M>{tex`\Sigma`}</M>{" lists these magnitudes; "}<M>{tex`U`}</M>{" and "}<M>{tex`V`}</M>{" give the associated output and input directions. The ideal polar factor "}<M>{tex`UV^{\top}`}</M>{" keeps those directions while flattening the nonzero singular values to 1. Here "}<M>{tex`M`}</M>{" is symmetric positive definite, so that polar factor is the identity."}</Prose>

<Prose>{"The other transformation takes each entry's sign. All entries of "}<M>{tex`M`}</M>{" are positive, so it becomes [[1, 1], [1, 1]]. It sends [1, 1] to [2, 2] and [1, −1] to [0, 0], erasing the second direction entirely. The identity returns both vectors as they were. The two plots use the same axes; concentric origin marks keep the zero vector visible. This comparison concerns matrix geometry; no Hessian is involved."}</Prose>

<Prose><strong>{"Muon"}</strong>{" applies a matrix-valued momentum transformation using finite approximate orthogonalization, commonly implemented through Newton–Schulz iterations. The exact SVD polar factor drawn here is an intuition for that branch, not the output of a particular finite iteration or a complete Muon implementation. "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.Muon.html"}>{"PyTorch 2.14's Muon API"}</a>{" specifies iteration coefficients, matrix-shape requirements and rate adjustment. A suitable companion update handles other parameter groups. Being two-dimensional does not by itself mean that a recipe treats embeddings like hidden weight matrices. Study the exact recipe, shapes, scaling and grouping before substituting the optimizer."}</Prose>

<H3>{"Diagnose the first changed operation, then design the comparison"}</H3>

<Prose>{"If loss jumps after switching optimizers, which observation narrows the cause? Begin with the objective and the parameter change, not an optimizer's reputation."}</Prose>

<Prose>{"Keep the batch and loss reduction visible. Record gradient norm, update norm, parameter norm, rate, decay and current state at the first problematic update. A familiar rate may be inappropriate for the new transformation; a failure at one update alone does not identify why. For Lion, inspect the signed blend and "}<M>{tex`\eta\lambda`}</M>{". For Sophia, inspect refresh coherence and batch scaling before blaming curvature. For Prodigy, inspect "}<M>{tex`r`}</M>{", "}<M>{tex`s`}</M>{", "}<M>{tex`d`}</M>{" and overshoot before calling a slow start convergence. For Schedule-Free, identify which parameter representation produced the reported metric. The exercises below transfer these diagnoses to different examples."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice and transfer"}</H2>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. AdamW against an L2 penalty on a first step"}</H3>

<Prose>{"A two-weight layer has "}<M>{tex`\theta=[.8,\,1.5]`}</M>{" and gradient "}<M>{tex`g=[.6,\,-.2]`}</M>{", with "}<M>{tex`\eta=.05`}</M>{", "}<M>{tex`\lambda=.4`}</M>{", "}<M>{tex`\beta_1=.9`}</M>{", "}<M>{tex`\beta_2=.999`}</M>{" and zero histories. Ignore "}<M>{tex`\epsilon`}</M>{" for this hand calculation. Find the corrected moments and the AdamW parameters after one update. Then compute the first update of plain Adam with an L2 penalty, where "}<M>{tex`g+\lambda\theta`}</M>{" enters the histories and there is no separate decay. Which coordinate moves in a different direction?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"On the first update the corrected moments recover the gradient and its square, so the normalized direction is the sign of whatever entered the histories."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"AdamW: "}<M>{tex`\hat m=[.6,-.2]`}</M>{", "}<M>{tex`\hat v=[.36,.04]`}</M>{", so the direction is [1, −1]. Shrinking by "}<M>{tex`1-.05(.4)=.98`}</M>{" gives [.784, 1.47]; the step then gives [.734, 1.52]. L2 route: "}<M>{tex`g+\lambda\theta=[.92,\,.4]`}</M>{", so the direction is [1, 1] and the parameters become [.75, 1.45]. The second coordinate moves up under AdamW but down under the L2 route, because the penalty term .6 outweighed the gradient −.2 inside the normalized histories. The first coordinate moves the same way on both routes, but only AdamW also shrinks it."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A gradient spike against a long Lion memory"}</H3>

<Prose>{"A weight "}<M>{tex`\theta=3`}</M>{" has a long positive history, "}<M>{tex`m=2.5`}</M>{". A gradient spike "}<M>{tex`g=-25`}</M>{" arrives, with "}<M>{tex`\beta_1=.9`}</M>{", "}<M>{tex`\beta_2=.99`}</M>{", "}<M>{tex`\eta=.01`}</M>{" and "}<M>{tex`\lambda=.3`}</M>{". Find the direction, the next weight and the stored memory. Which gradient would make the direction blend exactly zero? After the spike, does the memory still point the same way as before?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The direction uses "}<M>{tex`\beta_1`}</M>{" and the memory uses "}<M>{tex`\beta_2`}</M>{"; compute them separately from the same old memory."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The blend is "}<M>{tex`.9(2.5)+.1(-25)=2.25-2.5=-.25`}</M>{", so the direction is −1. Decay gives "}<M>{tex`3(1-.003)=2.991`}</M>{", and subtracting "}<M>{tex`.01(-1)`}</M>{" gives 3.001. The memory becomes "}<M>{tex`.99(2.5)+.01(-25)=2.225`}</M>{", still positive. The blend is zero at "}<M>{tex`g=-22.5`}</M>{". The spike reversed this update's direction, but the slower memory kept its sign, so a moderate gradient on the next update would point back the old way. Finite-precision implementations may place an exact decimal tie just to one side of zero."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A confident model and a real label of 0"}</H3>

<Prose>{"For a scalar logistic weight, "}<M>{tex`x=6`}</M>{" and the model's class-1 probability is "}<M>{tex`p=.1`}</M>{". The real label is 0. Calculate the real-label gradient and its square, then the expected squared gradient under a model-sampled label. Which one equals the logistic curvature, and why is the other one smaller here?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The gradient is "}<M>{tex`x(p-y)`}</M>{". Enumerate "}<M>{tex`y=0`}</M>{" and "}<M>{tex`y=1`}</M>{" with their model probabilities .9 and .1."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"For the real label the gradient is "}<M>{tex`6(.1)=.6`}</M>{" and its square is .36. The sampled expectation is "}<M>{tex`.9(.6)^2+.1(6\times-.9)^2=.324+2.916=3.24`}</M>{", which equals "}<M>{tex`x^2p(1-p)=36(.1)(.9)`}</M>{". The real label agrees with the model's confident prediction, so its residual is small; the curvature counts the rare label 1 too, whose large residual dominates. One observed residual does not measure curvature."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A positive estimated diagonal is not a positive-curvature certificate"}</H3>

<Prose>{"For "}<M>{tex`H=\left[\begin{smallmatrix}7&3\\3&1\end{smallmatrix}\right]`}</M>{", calculate "}<M>{tex`u\odot Hu`}</M>{" for "}<M>{tex`u=[1,1]`}</M>{" and "}<M>{tex`u=[1,-1]`}</M>{", and their average. Both diagonal entries are positive. Does that prove "}<M>{tex`H`}</M>{" is positive semidefinite? Find a direction "}<M>{tex`w`}</M>{" with "}<M>{tex`w^{\top}Hw<0`}</M>{" if one exists."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Multiply by "}<M>{tex`H`}</M>{" before multiplying elementwise by "}<M>{tex`u`}</M>{". For the eigenvalues of a symmetric 2×2 matrix use "}<M>{tex`\tfrac12\big(a+c\pm\sqrt{(a-c)^2+4b^2}\big)`}</M>{"."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The estimates are [10, 4] and [4, −2]; their mean is the diagonal [7, 1]. The eigenvalues are "}<M>{tex`4\pm\sqrt{18}`}</M>{", about 8.2426 and −.2426, so "}<M>{tex`H`}</M>{" is indefinite. For "}<M>{tex`w=[1,-3]`}</M>{", "}<M>{tex`w^{\top}Hw=7-18+9=-2`}</M>{". A diagonal estimate, even an exact one, cannot certify the sign of every directional curvature; the off-diagonal coupling can make some directions curve downward."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Predict Prodigy's first two updates"}</H3>

<Prose>{"Run paper Algorithm 4 on "}<M>{tex`L(\theta)=\tfrac12(\theta+1)^2`}</M>{" from "}<M>{tex`\theta_0=0`}</M>{" with a large initial scale "}<M>{tex`d=.5`}</M>{", "}<M>{tex`\gamma=1`}</M>{", "}<M>{tex`\beta_1=.9`}</M>{", "}<M>{tex`\beta_2=.999`}</M>{" and "}<M>{tex`\epsilon=10^{-8}`}</M>{". Where is "}<M>{tex`\theta`}</M>{" after the first update? Is landing past the target a bug? At the second update the gradient points back toward the target: in which direction does "}<M>{tex`\theta`}</M>{" move, and does "}<M>{tex`d`}</M>{" change?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"At the first update the displacement is zero, so "}<M>{tex`r=0`}</M>{". The first step is "}<M>{tex`\gamma d\,(1-\beta_1)/\sqrt{1-\beta_2}`}</M>{" in size. At the second update, check the sign of "}<M>{tex`m`}</M>{" and of "}<M>{tex`r`}</M>{"."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Update 1: "}<M>{tex`g=1`}</M>{", "}<M>{tex`m=.1(.5)(1)=.05`}</M>{", "}<M>{tex`v=.001(.25)(1)=.00025`}</M>{", so "}<M>{tex`\theta=-.5(.05)/.0158114\approx-1.58114`}</M>{", past the target −1. This is the rule working as written: the first step is about 3.16 times "}<M>{tex`\gamma d`}</M>{", and "}<M>{tex`d=.5`}</M>{" is large for this objective. Update 2: "}<M>{tex`g\approx-.58114`}</M>{", but "}<M>{tex`m=.9(.05)+.1(.5)(-.58114)\approx.015943`}</M>{" is still positive, so "}<M>{tex`\theta`}</M>{" keeps moving away, to about −2.01720. The displacement "}<M>{tex`\theta_0-\theta\approx1.58114`}</M>{" times the negative gradient makes "}<M>{tex`r`}</M>{" negative, so the candidate scale is negative and "}<M>{tex`d`}</M>{" stays .5. Prodigy cannot shrink an initial scale that is too large."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Compute the model that will be evaluated"}</H3>

<Prose>{"Run the simple Schedule-Free SGD rule on "}<M>{tex`\tfrac12(\theta-1)^2`}</M>{" with "}<M>{tex`x=z=4`}</M>{", "}<M>{tex`\eta=.5`}</M>{", "}<M>{tex`\beta=.8`}</M>{" and perturbations [0, 1, −1]. Find "}<M>{tex`x`}</M>{", "}<M>{tex`z`}</M>{" and the next training point after update 2, then the gradient at update 3. How do the final averages differ for "}<M>{tex`\beta=0`}</M>{", "}<M>{tex`\beta=.8`}</M>{" and "}<M>{tex`\beta=1`}</M>{"?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The first update gives "}<M>{tex`x=z=2.5`}</M>{". The gradient is evaluated at the interpolation "}<M>{tex`y`}</M>{", not necessarily at "}<M>{tex`z`}</M>{"."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Update 2 reads "}<M>{tex`y=2.5`}</M>{", "}<M>{tex`g=2.5-1+1=2.5`}</M>{", so "}<M>{tex`z=1.25`}</M>{" and "}<M>{tex`x=\tfrac12(2.5+1.25)=1.875`}</M>{". The next "}<M>{tex`y=.8(1.875)+.2(1.25)=1.75`}</M>{", and the gradient at update 3 is "}<M>{tex`1.75-1-1=-.25`}</M>{". After update 3, "}<M>{tex`z=1.375`}</M>{" and "}<M>{tex`x\approx1.708333`}</M>{" for "}<M>{tex`\beta=.8`}</M>{"; the same sequence gives "}<M>{tex`x\approx1.791667`}</M>{" for "}<M>{tex`\beta=0`}</M>{" and 1.6875 for "}<M>{tex`\beta=1`}</M>{". Three updates with a made-up perturbation sequence say nothing about which "}<M>{tex`\beta`}</M>{" is generally best."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Which resource saving did you measure?"}</H3>

<Prose>{"A weight matrix has shape 32768×12288. Compare a float32 dense second moment with two float32 row and column factors. Separately, a model has five trillion parameters and two float32 moments sharded evenly over 64 ranks. How many decimal GB of moments belong to each rank? If the team switches to Lion and shards its single moment the same way, how much moment memory does each rank save?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Use "}<M>{tex`nm`}</M>{" entries for the dense matrix and "}<M>{tex`n+m`}</M>{" for the factors, four bytes each. State payload and communicated payload are different objects."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The dense moment is "}<M>{tex`4\times32768\times12288=1{,}610{,}612{,}736`}</M>{" bytes; the factors require "}<M>{tex`4\times45056=180{,}224`}</M>{" bytes. For the model, the global moments occupy "}<M>{tex`5\times10^{12}\times2\times4`}</M>{" bytes = 40,000 GB, so each equal shard holds 625 GB. One float32 moment gives 312.5 GB per rank, saving 312.5 GB on each rank. The gradients, weights and their communication are untouched by that change, so they need their own accounting."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Accuracy and loss disagree"}</H3>

<Prose>{"Classifier A assigns correct-label probabilities [.55, .6, .52, .58] on four binary examples; classifier B assigns [.45, .99, .99, .99]. Which has more correct decisions, and which has lower mean cross-entropy? Why must optimizer selection state its objective?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Use a .5 decision threshold and average the four negative logarithms."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"A gets 4/4 correct and B gets 3/4. A's mean loss is about .57683; B's is about .20716, so B has the lower loss despite one wrong decision. A is barely right everywhere, while B is very confident on three examples and only slightly wrong on one. Accuracy counts boundary decisions, while cross-entropy measures the allocated probability throughout the set, so a selection rule must say which of them it optimizes."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Repair a comparison before believing it"}</H3>

<Prose>{"A colleague reports: “Prodigy beat AdamW: assessment loss .036 against .061.” Prodigy tried two multipliers and AdamW one rate; each method ran once with its own seed; the better Prodigy multiplier was chosen by its assessment loss. List what prevents this result from answering the question, then design a replacement within sixteen runs."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Look for unequal tuning, the role of the assessment set and the number of seeds. Sixteen runs can be divided between methods, scales and seeds in several ways."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Selecting by assessment makes the reported number optimistic; the methods received unequal tuning; one seed each cannot separate method from seed; different seeds also give different initial weights and batches. One repair: two methods × two candidate scales × four seeds = 16 runs, with a shared seed per pairing so both methods see the same initial weights and batches; choose each method's scale by mean validation loss over its seeds; then report assessment for the chosen settings on all four seeds, including failures, with the full evaluation iterate stated. Even then, the result covers this model, data and budget, not a universal ranking."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"11. Reproduce the calculations"}</H2>

<Prose>{"The complete programs appear beside the mechanisms they implement. Their Copy and Download controls carry the same code; the Code & supporting files index at the end collects the complete code catalogue. The links below give the saved data, results, attribution and licenses. The pinned upstream source files keep their own licenses."}</Prose>

<OptimizerFlowSupportingFiles/>

<Prose>{"To run the digit study, keep "}<code>{"optimizer_rules.py"}</code>{", "}<code>{"optimizer_study.py"}</code>{" and "}<code>{"digits-400.csv"}</code>{" together in your own working directory. The study creates its own results and state files, and the calculation program then reads those outputs. The library bridge needs the update rules, the pinned Lion and Sophia files and the versioned packages named above. The curvature-instrument program is independent of the saved digit fits. Data attribution and transformations are in the provenance document."}</Prose></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"12. References and other ways to learn"}</H2>

<Prose>{"These links support different parts of the lesson. The papers and the runnable programs carry the technical claims; the other resources offer another presentation."}</Prose>

<ul><li><a href={"https://arxiv.org/abs/1711.05101"}>{"Loshchilov and Hutter: Decoupled Weight Decay Regularization"}</a>{", with "}<a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.AdamW.html"}>{"the versioned PyTorch AdamW documentation"}</a>{". Read for the regularization distinction and an exact implementation contract."}</li><li><a href={"https://arxiv.org/html/2302.06675v4"}>{"Chen et al.: Symbolic Discovery of Optimization Algorithms"}</a>{", especially the algorithm, tuning and limitations, with "}<a href={"https://github.com/google/automl/blob/master/lion/lion_pytorch.py"}>{"Google's Lion source"}</a>{". Useful after the one-coordinate trace; the paper also explains the search process and the tasks evaluated."}</li><li><a href={"https://arxiv.org/html/2305.14342v4"}>{"Liu et al.: Sophia"}</a>{", method and estimator sections, with "}<a href={"https://github.com/Liuhong99/Sophia"}>{"the official implementation"}</a>{". Use the paper to check the sampled-label normalization; do not treat a package's batch default as a universal value."}</li><li><a href={"https://arxiv.org/html/2306.06101v3"}>{"Mishchenko and Defazio: Prodigy"}</a>{", especially Algorithm 4 and its distinction from the proved convex variants; the "}<a href={"https://github.com/konstmish/prodigy"}>{"official package guidance"}</a>{" explains practical options and schedules. The runnable rule in this lesson names its paper version."}</li><li><a href={"https://arxiv.org/html/2405.15682v2"}>{"Defazio et al.: The Road Less Scheduled"}</a>{", method, large-rate discussion and implementation concerns; the "}<a href={"https://github.com/facebookresearch/schedule_free"}>{"official Schedule-Free repository"}</a>{" for current modes and options. The paper's theorem conditions deserve the same attention as its curves."}</li><li><a href={"https://slideslive.com/39024867/the-road-less-scheduled"}>{"The Road Less Scheduled, NeurIPS 2024 author presentation"}</a>{". A video route after the x/y/z diagram. The recording page, title and conference attribution were checked; the recording itself was not reviewed for this lesson."}</li><li><a href={"https://en.d2l.ai/chapter_optimization/adam.html"}>{"Dive into Deep Learning: Adam"}</a>{". A ground-up article with algebra and code for the prerequisite averages. Its notation differs, and some surrounding “variance” wording is loose; distinguish the raw second moment as taught here. The article was read; its remote notebooks were not run."}</li><li><a href={"https://proceedings.mlr.press/v80/shazeer18a.html"}>{"Shazeer and Stern: Adafactor"}</a>{". Follow the factored-state mechanism beyond a memory slogan. Optional momentum and tensor shapes change storage."}</li><li><a href={"https://docs.pytorch.org/docs/2.14/generated/torch.optim.Muon.html"}>{"PyTorch 2.14 Muon"}</a>{". A current matrix-update branch; inspect parameter groups, finite iterations and scaling before adapting a recipe. This lesson did not benchmark Muon."}</li><li><a href={"https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits"}>{"UCI Optical Recognition of Handwritten Digits"}</a>{", E. Alpaydin and C. Kaynak, "}<a href={"https://doi.org/10.24432/C50P49"}>{"dataset DOI"}</a>{", CC BY 4.0. The extract and its transformations are described in the "}<a href={asset("data-provenance.md")}>{"data provenance"}</a>{" file."}</li></ul></section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"13. What to learn next"}</H2>

<Prose>{"You can now locate a model's input, loss, gradient, parameter arrays and optimizer state; trace five update rules; identify their library conventions; and design a comparison whose results answer its stated question. Keep those boundaries when changing the model or hardware."}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/neural-ode-continuous-depth-models?module=deep-learning-fundamentals"}>{"Neural ODEs & Continuous-Depth Models"}</a>{" lesson changes how model state evolves through depth. Our optimizer trajectories live in "}<em>{"parameter space during training"}</em>{"; a neural ODE evolves a model state during its forward computation. Both involve trajectories, but they are different objects with different derivatives and numerical decisions."}</Prose></section>
</div>};
