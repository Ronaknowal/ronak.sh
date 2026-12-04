import { H2, H3 } from "../../components/content/Headings.jsx";
import { Prose } from "../../components/content/Prose.jsx";
import { Math as TeX, MathBlock } from "../../components/content/Math.jsx";
import "../../components/lesson-labs/ensemble-flow-programs.css";
import { EnsembleCompleteProgram, EnsembleNewtonDependency, EnsembleProgramSetup, EnsembleStudyFiles } from "../../components/lesson-labs/EnsembleFlowPrograms.jsx";
import { SavedPredictorFigure, ReservedRowsFigure, WeightedForecastFigure, ProbabilityVoteFigure, MemberWeightFigure, ClassAlignmentFigure, CopiedErrorFigure, EnsembleFitTable } from "../../components/lesson-labs/EnsembleFlowCombination.jsx";
import { ResidualRowsFigure, AmbiguityAreasFigure, TwoMemberLossFigure } from "../../components/lesson-labs/EnsembleFlowErrors.jsx";
import { SimplexProjectionFigure, PredictionCovarianceFigure, BiasVarianceNoiseFigure, SimplexStepFigure } from "../../components/lesson-labs/EnsembleFlowGeometry.jsx";
import { BootstrapDrawFigure, BootstrapFitFigure, BootstrapOOBFigure, BootstrapAbsenceFigure } from "../../components/lesson-labs/EnsembleFlowBootstrap.jsx";
import { EnsembleBootstrapProvider } from "../../components/lesson-labs/EnsembleFlowBootstrapControls.jsx";
import { EnsembleMechanismsFigure, WeightedStumpFigure, BoostingUpdateFigure, SavedBoostingVoteFigure, ExponentialLineSearchFigure, BoostingProductBoundFigure, NormalizedMarginFigure } from "../../components/lesson-labs/EnsembleFlowBoosting.jsx";
import { EnsembleBoostingProvider } from "../../components/lesson-labs/EnsembleFlowBoostingControls.jsx";
import { OwnershipGridFigure, StackingSystemFigure, MemorizationContrastFigure, FullRefitInferenceFigure, GeneralCombinerFitFigure } from "../../components/lesson-labs/EnsembleFlowStacking.jsx";
import { EnsembleStackingProvider } from "../../components/lesson-labs/EnsembleFlowStackingControls.jsx";
import { TypedMetaColumnsFigure, FoldPreprocessingFigure, NestedSelectionFigure, ForwardAvailabilityFigure, WholeGroupExclusionFigure, PartitionStorageFigure, KeptBlendStateFigure } from "../../components/lesson-labs/EnsembleFlowPermissions.jsx";
import { ExactCalibrationLawFigure, SavedProbabilityFieldFigure, ThresholdCostFigure } from "../../components/lesson-labs/EnsembleFlowProbability.jsx";
import { FittingWorkFigure, ServingDependencyFigure } from "../../components/lesson-labs/EnsembleFlowCosts.jsx";
import { SavedWDBCForwardFigure, WholeSavedBundleFigure } from "../../components/lesson-labs/EnsembleFlowServing.jsx";
import { EnsembleServingProvider } from "../../components/lesson-labs/EnsembleFlowServingControls.jsx";
import { ContextProductFigure, TypedScoreLinkFigure } from "../../components/lesson-labs/EnsembleFlowContext.jsx";
import { EnsembleCombinationProvider } from "../../components/lesson-labs/EnsembleFlowControls.jsx";

const wdbcRows = [
  ["Prior", ".658144", ".662722", ".234941", ".622807"],
  ["Line", ".116468", ".087961", ".024358", ".982456"],
  ["Bayes", ".657426", ".745263", ".070430", ".921053"],
  ["Neighbour", ".417226", ".723609", ".046134", ".938596"],
  ["Equal soft mean", ".148025", ".128852", ".037270", ".956140"],
  ["Simplex blend", ".127435", ".103117", ".028189", ".973684"],
  ["OOF logistic stack", ".288538", ".293699", ".071524", ".947368"],
  ["Holdout blend", ".293417", ".300034", ".074037", ".929825"]
];

function Equation({ children }) {
  return <div className="ensemble-equation"><MathBlock>{children}</MathBlock></div>;
}

function Exercise({ title, question, hint, children }) {
  return <div className="lesson-exercise" data-lesson-exercise=""><H3>{title}</H3>
    <Prose><strong>{"Question."}</strong>{" "}{question}</Prose>
    <details><summary>Hint</summary><Prose>{hint}</Prose></details>
    <details><summary>Explained solution</summary>{children}</details>
  </div>;
}

function EnsembleEarlyContent() {
  return <EnsembleCombinationProvider><EnsembleBootstrapProvider><EnsembleBoostingProvider><EnsembleStackingProvider><EnsembleServingProvider><div className="lesson-pilot ensemble-lesson">
<Prose opening="summary">{"Several fitted rules can forecast the same event. Combining them helps when their errors leave something to cancel, and when the combination is learned without showing it the answers it is meant to predict. We follow the numbers through saved models first, then follow the rows through fitting, selection and evaluation."}</Prose>

<Prose opening="route">{"The core route runs through all thirteen sections: forecast and vote, error cancellation, bootstrap membership, one boosting update, honest combiner fitting and saved inference. Deeper passages, marked as such, derive covariance, exponential loss, constrained optimization, nested selection, calibration and context products; each follows the picture it explains. Every number in this lesson comes from a small constructed example or one fixed experiment, so it describes that case, not a guarantee for new data. We say that once here and again in §11 rather than after every result."}</Prose>

<H2>{"1. Several forecasts, one outcome"}</H2>

<Prose>{"Suppose we forecast a shipment's delivery time in hours. A "}<strong>{"feature"}</strong>{" is information available when we forecast; a "}<strong>{"target"}</strong>{" is the outcome we observe later. Here x is a single simplified shipment descriptor, and two rules have already been fitted and saved: a line and a one-split tree. The numbers are a small illustration, not collected shipment data. Follow the query x = 2 through both saved rules and into their mean:"}</Prose>

<SavedPredictorFigure />

<Prose>{"In the first drawing the line multiplies 2 by its slope 2 and adds its intercept 3, so it forecasts 7 hours. In the second, the one-split tree, or "}<strong>{"stump"}</strong>{", asks whether x is below 1.5; the answer is no, so the query takes the right branch and reads the saved leaf 9 hours. The third drawing multiplies each forecast by .5 and adds: .5 × 7 + .5 × 9 = 8 hours. The delivery time observed later, 8.5 hours, sits beyond the dashed line: it can score this forecast afterward, but it is not an input to it."}</Prose>

<Prose>{"An "}<strong>{"ensemble"}</strong>{" is a collection of predictors together with a rule for combining their outputs. The line and the stump are its "}<strong>{"base learners"}</strong>{", or members. Their parameters mean different things (a slope is not a tree threshold), so we combine their comparable forecasts, never their parameter arrays. At prediction time a new feature row passes through the saved members and the combiner; its unknown target is not supplied."}</Prose>

<Prose>{"A fitted combination also needs rows, and each row's label may be used for only one job. Six schematic rows A–F show the three jobs:"}</Prose>

<ReservedRowsFigure />

<Prose>{"Rows A, B and C may fit parameters; D and E may choose among candidate rules that are already specified; F may assess the chosen rule once, afterward. If F's outcome were used to adjust a weight, F would become choice data and could no longer give an untouched assessment. These letters only name roles here. Later sections reuse A–F as training rows, and say so when they do."}</Prose>

<Prose>{"This lesson assumes the line's multiply-and-add and the tree's branch-and-leaf are familiar. "}<a href={"/learn/topic/linear-logistic-regression#2-make-every-residual-visible"}>{"Linear & Logistic Regression, §2"}</a>{" develops residuals, and "}<a href={"/learn/topic/decision-trees-random-forests#7-build-the-mechanism-in-complete-code"}>{"Trees, §7"}</a>{" develops split fitting. The new question is what combining their saved outputs changes."}</Prose>

<Prose>{"Check yourself: at x = 1 the line gives 5, the stump takes its left leaf 6, and their equal mean is 5.5. Inserting the later target into either member's input would change the task from forecasting to reading the answer."}</Prose>

<H2>{"2. Decide what to combine"}</H2>

<Prose>{"Equal weights are one choice. How does an unequal weight change the combined forecast, and what keeps it between the members? The drawing multiplies each forecast by its weight and adds the products; change the forecasts or the weight on A under it:"}</Prose>

<WeightedForecastFigure />

<Prose>{"For forecasts 7 and 9 hours with weight .25 on A and .75 on B, the contributions are 1.75 and 6.75 hours and their sum is 8.5. A weight says how much of a comparable output enters. With nonnegative weights that sum to one, the result always lies between the smallest and largest member forecast; such weights form a "}<strong>{"convex combination"}</strong>{". Two identical forecasts stay identical under every permitted weight."}</Prose>

<Prose>{"For B members with forecasts "}<TeX>{"f_b(x)"}</TeX>{" and normalized weights "}<TeX>{"w_b"}</TeX>{", the rule is"}</Prose>

<Equation>{"\\begin{gathered}\\bar f(x)=\\sum_b w_b\\,f_b(x),\\\\ w_b\\ge 0,\\quad \\sum_b w_b=1.\\end{gathered}"}</Equation>

<Prose>{"The bar names the combined forecast; no model parameters are averaged. Nonnegative raw quantities "}<TeX>{"a_b"}</TeX>{" become weights "}<TeX>{"w_b=a_b/\\sum_c a_c"}</TeX>{" when their total is positive. If every quantity is zero there is no mean: the result is unavailable rather than an invented equal mean."}</Prose>

<Prose>{"A classification task changes the output type. Call class 1 “delivery exceeds the deadline” and class 0 “it does not”, an event different from elapsed hours. A probability vector has one named column per class, with nonnegative entries that sum to one. A "}<strong>{"hard vote"}</strong>{" first takes each member's most likely class and combines the ballots. A "}<strong>{"soft vote"}</strong>{" first combines the probability mass and then takes a class. Can the two disagree? Three members with equal weights answer it; move their class-1 probabilities under the bars:"}</Prose>

<ProbabilityVoteFigure />

<Prose>{"The members give class 1 probabilities .51, .51 and .01, so class 0 gets .49, .49 and .99. Two ballots favour class 1, so the hard vote chooses 1. The soft class-1 mass is (.51 + .51 + .01)/3 = 103/300 ≈ .343333 and the class-0 mass 197/300 ≈ .656667, so the soft vote chooses 0. The confident third member moves mass; under the hard vote it contributes only its one ballot. An exact tie chooses class 0 here. Neither rule is better in general; they answer different numerical questions."}</Prose>

<Prose>{"The weights come from raw member quantities. What happens to both votes when one quantity grows, or when all are scaled together? The same three probability rows now show each weight times each probability:"}</Prose>

<MemberWeightFigure />

<Prose>{"Multiplying every quantity by the same positive factor leaves the normalized weights unchanged. Setting all three to zero makes both votes unavailable. A tiny positive total still defines a combination: the program divides by the largest quantity first, so the division does not underflow. Each member keeps its colour through both views."}</Prose>

<Prose>{"Members may also list their classes in different orders. Which column belongs to which class? Follow each class's mass by its name:"}</Prose>

<ClassAlignmentFigure />

<Prose>{"A member that returns [silver, amber, blue] with [.1, .6, .3] must enter a combiner that expects [amber, blue, silver] as [.6, .3, .1]. Adding the arrays by position would add different events together. A member fitted without some class can contribute probability zero to it under an explicitly declared rule; a missing decision margin has no such recovery."}</Prose>

<Prose>{"Why do several ballots sometimes help? If three binary errors are independent, each with probability .3, a majority is wrong with probability 3(.3)²(.7) + (.3)³ = .216. Three copies of one predictor share one error indicator, so their majority stays wrong with probability .3. The two tables list every error pattern of each case:"}</Prose>

<CopiedErrorFigure />

<Prose>{"Distinct model names do not make errors independent. "}<a href={"/learn/topic/naive-bayes-probabilistic-classifiers#6-test-the-independence-assumption"}>{"Naive Bayes, §6"}</a>{" shows a related copied-evidence failure, although multiplying likelihood factors and averaging probabilities are different operations."}</Prose>

<Prose>{"The "}<code>{"combination-arithmetic"}</code>{" program computes these small identities with exact fractions. "}<code>{"ensemble-combination-core.py"}</code>{" provides named-class alignment, positive-total normalization, numeric means and weighted ballots: "}<code>{"align_probabilities"}</code>{" builds columns by class name, "}<code>{"convex_mean"}</code>{" multiplies a row-by-member matrix by its normalized weight vector, and "}<code>{"weighted_ballot"}</code>{" adds each member's weight to the class it votes for. Each function validates its input type before any arithmetic, and none fits a base model."}</Prose>

<EnsembleProgramSetup />

<H2>{"3. Find errors that can cancel"}</H2>

<Prose>{"When does a mixture beat its average member? Signed errors answer it. A residual is forecast minus observed target, so its sign says on which side of the target a forecast lies. Here is a separate four-row example: member A has residuals [−3, −1, 2, 2] and B has [1, 1, −1, −3]. These rows are numbered 1–4 so that the letters A and B keep meaning members; A keeps its teal, B its periwinkle and the mixture its amber through this section."}</Prose>

<ResidualRowsFigure />

<Prose>{"With weight w on A and 1 − w on B, each row's mixed residual is "}<TeX>{"w\\,e_A+(1-w)\\,e_B"}</TeX>{". Rows where A and B point in opposite directions pull the mixture toward zero. At w = 4/9 the four mixed residuals are [−7/9, 1/9, 1/3, −7/9], with mean square 1/3. Looking only at the member names or their separate losses would hide this cancellation."}</Prose>

<H3>{"A finite identity before probability assumptions"}</H3>

<Prose>{"How much does a mixture gain, exactly? Draw each squared residual as a square on one shared area scale: per row, the two weighted member losses, the mixture's error, and the two weighted disagreement terms, which measure each member's spread around the mixture."}</Prose>

<AmbiguityAreasFigure />

<Prose>{"For one target y, let "}<TeX>{"\\bar f=\\sum_b w_b f_b"}</TeX>{", "}<TeX>{"e_b=f_b-y"}</TeX>{" and "}<TeX>{"\\bar e=\\bar f-y"}</TeX>{". A zero residual has zero area. Expand "}<TeX>{"e_b=(f_b-\\bar f)+\\bar e"}</TeX>{":"}</Prose>

<Equation>{"\\begin{aligned}&\\sum_b w_b e_b^2\\\\&=\\sum_b w_b(f_b-\\bar f)^2\\\\&\\quad+2\\bar e\\sum_b w_b(f_b-\\bar f)\\\\&\\quad+\\bar e^{\\,2}\\sum_b w_b.\\end{aligned}"}</Equation>

<Prose>{"The middle sum is zero because "}<TeX>{"\\sum_b w_b f_b=\\bar f"}</TeX>{" and the weights sum to one, which also makes the last sum one. Therefore"}</Prose>

<Equation>{"\\begin{aligned}\\bar e^{\\,2}&=\\sum_b w_b e_b^2\\\\&\\quad-\\sum_b w_b(f_b-\\bar f)^2.\\end{aligned}"}</Equation>

<Prose>{"This exact finite identity is the "}<strong>{"ambiguity decomposition"}</strong>{". Averaged over the four rows: weighted member loss 11/3 minus weighted disagreement 10/3 leaves the mixture's loss 1/3. Because the disagreement term is never negative, a convex mean's squared loss is never larger than the weighted average member loss. It can still be worse than the best member: averaging a perfect member with a bad one makes things worse. Editing the residuals changes member quality and disagreement together, so “increase diversity” alone is not a recipe. "}<a href={"https://proceedings.neurips.cc/paper_files/paper/1994/file/b8c37e33defde51cf91e1e03e51657da-Paper.pdf"}>{"Krogh & Vedelsby, §2"}</a>{" state the normalized squared-error version."}</Prose>

<Prose>{"Which weight is best for these four rows? Plot the mixture's mean squared residual against the weight on A; the dot follows the current weight:"}</Prose>

<TwoMemberLossFigure />

<Prose>{"For residual vectors a and b put d = a − b. The loss is "}<TeX>{"L(w)=\\operatorname{mean}((b+wd)^2)"}</TeX>{", with derivative "}<TeX>{"L'(w)=2\\operatorname{mean}(d(b+wd))"}</TeX>{" and second derivative "}<TeX>{"2\\operatorname{mean}(d^2)\\ge 0"}</TeX>{". When d is not all zero the unrestricted optimum is "}<TeX>{"w^*=-\\operatorname{mean}(bd)/\\operatorname{mean}(d^2)"}</TeX>{"; a convex two-member rule clamps it to [0, 1]. Here Σbd = −24 and Σd² = 54, so w* = 4/9, inside the allowed segment. If every residual pair is identical, d = 0 and every weight gives the same loss: there is no unique optimum to mark."}</Prose>

<H3>{"Deeper: learn several weights under a stated constraint"}</H3>

<Prose>{"With three or more members, a candidate weight vector can fall outside the permitted set, the "}<strong>{"simplex"}</strong>{" of nonnegative weights summing to one: a triangle for three members, whose corners each select a single member. Which permitted vector is closest to a candidate? The drawing places the triangle among the three coordinate planes and drops the candidate onto it:"}</Prose>

<SimplexProjectionFigure />

<Prose>{"For v = [.8, .3, −.1], Euclidean projection subtracts one threshold, .05, from the two active coordinates and sets the third to zero, giving [.75, .25, 0]. Clipping the negative coordinate and renormalizing gives [8/11, 3/11, 0] instead: also permitted, but farther from v. In general, sort v into "}<TeX>{"u_1\\ge\\cdots\\ge u_B"}</TeX>{", compute for each prefix j"}</Prose>

<Equation>{"\\tau_j=\\frac{1}{j}\\Bigl(\\sum_{i\\le j}u_i-1\\Bigr),"}</Equation>

<Prose>{"take the largest j with "}<TeX>{"u_j>\\tau_j"}</TeX>{", and return "}<TeX>{"w_b=\\max(v_b-\\tau_j,0)"}</TeX>{". The result is nonnegative and sums to one. Dividing the positive coordinates by their total solves a different problem."}</Prose>

<Prose>{"Now fit the weights. Let P be an n × B matrix of member forecasts, one column per member, and y the n targets of the same rows. A "}<strong>{"design matrix"}</strong>{" stores the inputs of a fitted rule; here its columns are member outputs. We minimize"}</Prose>

<Equation>{"\\begin{gathered}J(w)=\\frac{\\lVert Pw-y\\rVert^2}{2n}\\\\+\\frac{\\lambda}{2}\\lVert w\\rVert^2 .\\end{gathered}"}</Equation>

<Prose>{"The first term is half the mean squared residual; λ ≥ 0 sets an L2 penalty on the coefficients. Differentiating each row's squared residual and summing gives"}</Prose>

<Equation>{"\\begin{gathered}\\nabla J=\\frac{P^{\\mathsf T}(Pw-y)}{n}+\\lambda w,\\\\ H=\\frac{P^{\\mathsf T}P}{n}+\\lambda I.\\end{gathered}"}</Equation>

<Prose>{"The transpose sends each row's residual back to the member coefficients. H is the curvature matrix, the "}<strong>{"Hessian"}</strong>{"; for λ > 0 it is positive definite, so the objective is strictly convex and the fitted weights are unique under the constraint. That is a statement about this fit, not about future error. Here is one gradient step traced through three rows, followed by its projection; type any candidate under the triangle:"}</Prose>

<SimplexStepFigure />

<Prose>{"For P = [[1, 2, 4], [3, 2, 1], [2, 5, 0]], y = [2, 1, 3] and λ = .2, start at w = [1/3, 1/3, 1/3]. The row forecasts are [7/3, 2, 7/3], so the residuals are [1/3, 1, −2/3]. Member A's gradient is (1 × 1/3 + 3 × 1 + 2 × (−2/3))/3 + .2/3 = 33/45; B's and C's are −7/45 and 38/45. A step η = .02 gives v ≈ [.318667, .336444, .316444], which sums to slightly less than one; projection adds .009481 to each coordinate, giving ≈ [.328148, .345926, .325926]. That is one update, not the fitted answer."}</Prose>

<Prose>{"The program repeats the step-and-project operation. Its step size comes from the curvature: a direction v with "}<TeX>{"Hv=\\ell v"}</TeX>{" is an "}<strong>{"eigendirection"}</strong>{", kept by H and scaled by its "}<strong>{"eigenvalue"}</strong>{" ℓ, and along it the objective has second derivative ℓ. For H = diag(2, 4) the coordinate directions have curvatures 2 and 4, and the largest, L = 4, bounds the curvature in every unit direction. The code computes the largest eigenvalue L of the actual H and uses η = 1/L, a step tied to this problem rather than a guessed learning rate."}</Prose>

<Prose>{"It stops when the "}<strong>{"gradient mapping"}</strong>{" "}<TeX>{"(w-\\operatorname{project}(w-\\eta\\nabla J))/\\eta"}</TeX>{" and the feasibility error are both tiny. At a constrained optimum the ordinary gradient need not be zero: the sum-to-one constraint can leave equal nonzero gradient coordinates. In the default fit every gradient coordinate is ≈ 1.014807 while the mapping is below 10⁻¹⁰, so the mapping is the right stopping residual. Reaching the step limit is reported as a failure, not printed as fitted weights."}</Prose>

<Prose>{"SciPy's SLSQP, given the same objective, bounds and sum-to-one equality, checks the result. The projected fit gives weights ≈ [.128718226, .551469263, .319812511], forecasts ≈ [2.510906796, 1.808905715, 3.014782765] and J ≈ .194892134; its predictions differ from SLSQP's by less than 8.3 × 10⁻⁸ in this run."}</Prose>

<Prose>{"The same program solves two different problems as well. Nonnegative least squares keeps w ≥ 0 but drops the sum constraint; its weights ≈ [0, .569032888, .188049495] sum to .757082384. The library "}<code>{"nnls"}</code>{" route reaches the same penalized objective by appending rows "}<TeX>{"\\sqrt{\\lambda}I"}</TeX>{" to "}<TeX>{"P/\\sqrt{n}"}</TeX>{". Unrestricted ridge allows negative coefficients: ≈ [−.117114474, .627857075, .201206282]. Neither inherits the convex interval or the ambiguity bound. With duplicate member columns and λ = 0, the weights can be unidentified while the combined predictions agree; the program reports that case."}</Prose>

<Prose>{"A dense objective and gradient cost O(nB), forming the Gram matrix "}<TeX>{"P^{\\mathsf T}P"}</TeX>{" costs O(nB²), projection O(B log B), and dense storage O(nB + B²); these are operation counts, not timings."}</Prose>

<Prose>{"When is the best single member already the best simplex mixture? Let E hold the residual columns and "}<TeX>{"R=E^{\\mathsf T}E/n"}</TeX>{", so the unpenalized loss is "}<TeX>{"w^{\\mathsf T}Rw"}</TeX>{". At the corner "}<TeX>{"e_k"}</TeX>{", moving a small amount t toward member i gives "}<TeX>{"w=e_k+t(e_i-e_k)"}</TeX>{", with loss derivative "}<TeX>{"2(R_{ik}-R_{kk})"}</TeX>{" at t = 0. So the corner is optimal exactly when "}<TeX>{"R_{ik}\\ge R_{kk}"}</TeX>{" for every i: necessary because each direction must not decrease the loss, and sufficient because every simplex move combines these directions and the quadratic is convex. These are the first-order constrained, or "}<strong>{"KKT"}</strong>{", conditions for this geometry."}</Prose>

<Prose>{"For R = [[1, 2], [2, 4]], A has the smaller mean square 1 and cross term 2 ≥ 1, so A alone is the best mixture: disagreement does not by itself help. For R = [[1, −.5], [−.5, 4]] the cross term is below 1, moving away from A lowers the loss, and the optimum puts weight .75 on A with mean square .625. With a ridge penalty the condition uses R + λI instead. These finite calculations follow "}<a href={"https://statistics.berkeley.edu/sites/default/files/tech-reports/367.pdf"}>{"Breiman's §2 analysis"}</a>{"; an R estimated from rows gives no population guarantee."}</Prose>

<H3>{"Deeper: separate uncertainty over fitting from disagreement across members"}</H3>

<Prose>{"So far the residuals were fixed numbers. Now fix one query x and imagine drawing a fresh training sample and refitting every member, again and again. Each member's forecast at x becomes a random quantity "}<TeX>{"F_b(x)"}</TeX>{":"}</Prose>

<PredictionCovarianceFigure />

<Prose>{"For fixed weights, the combination's variance is "}<TeX>{"w^{\\mathsf T}\\Sigma w"}</TeX>{" with "}<TeX>{"\\Sigma_{bc}=\\operatorname{Cov}(F_b,F_c)"}</TeX>{", the covariance of forecasts across repeated fits, not the spread of one fitted model's errors across test rows. With equal weights, equal variance σ² and one common correlation ρ, the B diagonal and B(B − 1) off-diagonal terms give"}</Prose>

<Equation>{"\\begin{gathered}\\operatorname{Var}\\Bigl(\\tfrac1B\\sum_b F_b\\Bigr)\\\\=\\sigma^2\\Bigl[\\rho+\\tfrac{1-\\rho}{B}\\Bigr].\\end{gathered}"}</Equation>

<Prose>{"At σ² = 4 and ρ = .25, B = 4 gives 1.75 and B = 20 gives 1.15; the limit is σ²ρ = 1. At ρ = 1, copies give no reduction. A common correlation is only possible when −1/(B − 1) ≤ ρ ≤ 1, so a strongly negative ρ cannot be kept while B grows."}</Prose>

<Prose>{"Where does a future outcome's own noise enter? A two-point invented law separates the three sources of squared error:"}</Prose>

<BiasVarianceNoiseFigure />

<Prose>{"For an independent future target "}<TeX>{"Y=f^*(x)+\\varepsilon"}</TeX>{" with mean-zero noise of variance "}<TeX>{"\\sigma_{\\text{noise}}^2"}</TeX>{", the expected squared error of a random fitted rule splits into squared bias, fitting variance and irreducible noise. Bias is the gap between the average fitted forecast and "}<TeX>{"f^*(x)"}</TeX>{"; variance is the spread around that average. Averaging can shrink the variance when the covariance allows it; shared systematic error and target noise remain, and resampling can change the bias as well."}</Prose>

<Prose>{"A population-optimal combination is at least as good as its best member, because each member alone is one of the permitted weights. Weights estimated from finite rows can overfit, so that inequality need not hold for their future error. "}<a href={"https://hastie.su.domains/ElemStatLearn/"}>{"ESL §8.8"}</a>{" separates combining predictors from estimating their weights. Bayesian model averaging is a different route that weights models by posterior probabilities from priors and evidence; fitted square-loss weights are not posterior probabilities just because they sum to one."}</Prose>

<Prose>{"The next mechanism creates different members by changing which training rows each one receives."}</Prose>

<EnsembleCompleteProgram id="combination-arithmetic" />
<EnsembleCompleteProgram id="ensemble-combination-core" />

<H2>{"4. Follow the bootstrap rows"}</H2>

<Prose>{"Start a six-row training set, again named A–F but now with new meaning: every row is a training row, with features x = [0, 1, 2, 3, 4, 5] and targets y = [1, 2, 2, 6, 7, 8]. These invented observations check the mechanism, and §7 reuses the same six rows. A "}<strong>{"bootstrap sample"}</strong>{" draws row identities with replacement, so one row can appear several times and another not at all. "}<strong>{"Bagging"}</strong>{", short for bootstrap aggregating, fits a member to each such sample and combines their predictions. Which rows does a bag actually contain? Each arrow is one draw:"}</Prose>

<BootstrapDrawFigure />

<Prose>{"The first bag draws A, A, C, D, D, F, so its counts over A–F are [2, 0, 1, 2, 0, 1]: six draws, four distinct rows. A and D each reach the fit twice, B and E not at all. Every draw keeps its row's identity, so a duplicate cannot quietly disappear in a set. How do the copies change the fitted stump? The tree and the plot show the same bag:"}</Prose>

<BootstrapFitFigure />

<Prose>{"Fit a mean-leaf regression stump to the multiset. At threshold 2.5 the left targets [1, 1, 2] have mean 4/3 and SSE 2/3, and the right targets [6, 6, 8] have mean 20/3 and SSE 8/3, for a total of 10/3. Candidate splits are compared by that total over both children. A leaf's mean minimizes its own squared error, because "}<TeX>{"\\mathrm{SSE}(a)=\\mathrm{SSE}(\\bar y)+m(a-\\bar y)^2"}</TeX>{" for m targets; the same mean identity appears in "}<a href={"/learn/topic/linear-logistic-regression#2-make-every-residual-visible"}>{"Linear & Logistic Regression"}</a>{"."}</Prose>

<Prose>{"Type any 1–12 draws from A–F to refit the selected bag. If every drawn x is the same, no split is legal and the rule is one constant leaf. Extra copies can change a mean or the winning split even though no feature or target value changed."}</Prose>

<Prose>{"A bag that did not draw a row has never seen that row's target, so it can forecast the row fairly. Which bags may forecast row A? Choose a row:"}</Prose>

<BootstrapOOBFigure />

<Prose>{"For a given row, a bag that omitted it is "}<strong>{"out of bag"}</strong>{" (OOB) for that row, so the mask differs from row to row. The second bag draws B, C, C, E, E, F and the third A, B, B, D, E, E. At A's x = 0 the three fitted predictions are 4/3, 2 and 5/3, with all-bag mean 5/3. A appears in bags 1 and 3, so only bag 2 may give A's OOB forecast: 2. Averaging all bags and calling it A's OOB result would include fits that used A's target. A row that every bag drew has no OOB forecast; it is unavailable, not zero."}</Prose>

<Prose>{"OOB estimates can assess a bagged fitting procedure under row sampling. Once they are used repeatedly to choose settings, they become choice evidence. Rows grouped by entity or ordered in time need other eligibility rules; resampling rows alone does not imitate a new entity or a later time."}</Prose>

<Prose>{"How often is a row left out? Three different quantities answer three different questions; change the draws per bag and the number of bags:"}</Prose>

<BootstrapAbsenceFigure />

<Prose>{"With n rows and m independent draws, a named row is absent with probability "}<TeX>{"q=(1-1/n)^m"}</TeX>{". For n = m = 6, q = (5/6)⁶ = 15625/46656 ≈ .334898, and the expected number of distinct rows is n(1 − q) ≈ 3.990612. Across B independent bags, the chance that no bag omits a named row is "}<TeX>{"(1-q)^B"}</TeX>{". The familiar "}<TeX>{"e^{-1}"}</TeX>{" approximation holds as n grows with m = n, not for every bag size."}</Prose>

<Prose>{"The "}<code>{"bootstrap-oob"}</code>{" program computes these probabilities exactly and fits each bag's multiset. "}<a href={"https://www.stat.berkeley.edu/~breiman/bagging.pdf"}>{"Breiman's Bagging Predictors"}</a>{" motivates bagging by a fit's sensitivity to small changes in its training set: a tree's branches can change a lot, and averaging those changes can help, while a stable procedure changes little and gains little, or can get worse. Random forests also randomize candidate features; "}<a href={"/learn/topic/decision-trees-random-forests#8-track-bootstrap-membership-and-out-of-bag-evidence"}>{"Trees §§8–9"}</a>{" covers that extension."}</Prose>

<Prose>{"In short: a duplicate is a second training contribution from the same row, not new evidence; the OOB mask is applied before averaging; and a row with no eligible bag stays unavailable. The next mechanism changes the row contributions on purpose instead of drawing bags independently."}</Prose>

<EnsembleCompleteProgram id="bootstrap-oob" />

<H2>{"5. Make the next fit listen to different rows"}</H2>

<Prose>{"Bagging, boosting and stacking all combine members, but they treat the same training rows very differently. The three drawings use the same six rows A–F:"}</Prose>

<EnsembleMechanismsFigure />

<Prose>{"In the bagging drawing each bag is drawn independently (the numbers are copies), so the three fits can run in parallel and their forecasts are averaged. In the boosting drawing each row's bar is its mass; "}<strong>{"boosting"}</strong>{" fits the next member using the current rule's mistakes, so the masses move onto rows the last stump got wrong (amber outlines) and each fit must wait for the previous one. In the stacking drawing each fold fits on four grey rows and predicts its two held rows; "}<strong>{"stacking"}</strong>{", built in §7, collects those held-row predictions into a matrix P and fits a second, combining model on it. These are different fitting mechanisms, not a ranking or a speed comparison."}</Prose>

<Prose>{"For signed binary AdaBoost we use a new six-row fixture with x = [0, 1, 2, 3, 4, 5] and class labels y = [−1, −1, +1, +1, −1, +1]. These signs are classes for this illustration only; in §§5–6, blue marks class +1 and violet class −1. A member "}<TeX>{"h_t(x)"}</TeX>{" returns −1 or +1. A "}<strong>{"distribution of row weights"}</strong>{" "}<TeX>{"D_t(i)"}</TeX>{" gives each training row i a nonnegative mass, summing to one; it decides which mistakes count most when round t is fitted. Which stump does the current mass choose? Step through the rounds:"}</Prose>

<WeightedStumpFigure />

<Prose>{"A weighted stump chooses its feature, threshold and sign to minimize the mass on its wrong rows. That sum is the weighted error "}<TeX>{"\\varepsilon_t"}</TeX>{", not the fraction of wrong rows. With six starting masses of 1/6, the first stump misses only row E at x = 4, so "}<TeX>{"\\varepsilon_1=1/6"}</TeX>{". The stump is fitted with the masses shown, before any update."}</Prose>

<H3>{"Work the first update by hand"}</H3>

<Prose>{"AdaBoost gives this stump the vote coefficient "}<TeX>{"\\alpha_1=\\tfrac12\\log\\frac{1-\\varepsilon_1}{\\varepsilon_1}=\\tfrac12\\log 5\\approx .804719"}</TeX>{". How do the masses change? Each row's mass is multiplied by a factor, the products are summed, and each is divided by that sum:"}</Prose>

<BoostingUpdateFigure />

<Prose>{"Each row's unnormalized next mass is"}</Prose>

<Equation>{"\\begin{gathered}u_i=D_1(i)\\\\\\times\\exp\\bigl(-\\alpha_1\\,y_i\\,h_1(x_i)\\bigr).\\end{gathered}"}</Equation>

<Prose>{"On a correct row "}<TeX>{"y_ih_1(x_i)=+1"}</TeX>{", so "}<TeX>{"u_i=(1/6)/\\sqrt5"}</TeX>{"; on the wrong row it is −1, so "}<TeX>{"u_i=(1/6)\\sqrt5"}</TeX>{". Their sum is "}<TeX>{"Z_1=\\sqrt5/3\\approx .745356"}</TeX>{". Dividing by "}<TeX>{"Z_1"}</TeX>{" gives .1 to each of the five correct rows and .5 to the wrong row, summing to one. Half of the next distribution's mass now sits on the wrong subset, which is one row of six."}</Prose>

<Prose>{"The next weighted fit therefore listens strongly to row E. In the three-round trace the following errors are .2 and .1875, with coefficients .693147 and .733169, and the next distributions are [.0625, .0625, .25, .25, .3125, .0625] and ≈ [.166667, .166667, .153846, .153846, .192308, .166667], always over the same six rows. Changing the fixture or the round recomputes the whole trace, so a stump is never shown beside masses from another round."}</Prose>

<Prose>{"Inference needs only the saved stumps and their α values. What does the saved rule predict at a new x? Move the query:"}</Prose>

<SavedBoostingVoteFigure />

<Prose>{"Each stump's returned sign is multiplied by its α and the products are added: "}<TeX>{"F(x)=\\sum_t\\alpha_t h_t(x)"}</TeX>{". The "}<code>{"signed-adaboost"}</code>{" program predicts +1 when F ≥ 0 and −1 when F < 0, so an exact zero, including the case with no votes, predicts +1. At queries [.5, 2.5, 4.5] the three-round rule predicts [−1, +1, −1]. No training distribution enters inference: row masses teach a member, vote coefficients combine saved members, and the two arrays even have different lengths."}</Prose>

<Prose>{"The complete "}<code>{"signed-adaboost"}</code>{" program writes the exhaustive weighted-stump search, the update and saved inference. "}<a href={"/learn/topic/gradient-boosted-trees-xgboost-lightgbm-catboost#1-predict-with-a-sequence-of-corrections"}>{"Gradient-Boosted Trees §1"}</a>{" builds a different sequential correction, and "}<a href={"/learn/topic/gradient-boosted-trees-xgboost-lightgbm-catboost#3-change-the-loss-without-changing-the-question"}>{"its loss discussion"}</a>{" explains why a different loss changes the fitting signal. Signed AdaBoost's exponential update is derived next; it is not the squared-residual or Newton tree engine of that lesson."}</Prose>

<EnsembleCompleteProgram id="signed-adaboost" />

<H2>{"6. Derive the vote and its limits"}</H2>

<H3>{"Why this logarithm appears"}</H3>

<Prose>{"Keep the current distribution and one fixed signed stump h with weighted error ε. Giving it coefficient α multiplies the correct mass 1 − ε by "}<TeX>{"e^{-\\alpha}"}</TeX>{" and the wrong mass ε by "}<TeX>{"e^{\\alpha}"}</TeX>{". Which α makes the new total smallest? Plot both contributions and their sum against α, and change ε:"}</Prose>

<ExponentialLineSearchFigure />

<Prose>{"The sum is"}</Prose>

<Equation>{"\\begin{gathered}Z(\\alpha)=(1-\\varepsilon)e^{-\\alpha}\\\\+\\varepsilon e^{\\alpha}.\\end{gathered}"}</Equation>

<Prose>{"Its derivative "}<TeX>{"Z'=-(1-\\varepsilon)e^{-\\alpha}+\\varepsilon e^{\\alpha}"}</TeX>{" vanishes where the two contributions are equal, so "}<TeX>{"e^{2\\alpha}=(1-\\varepsilon)/\\varepsilon"}</TeX>{" and"}</Prose>

<Equation>{"\\begin{gathered}\\alpha^*=\\tfrac12\\log\\frac{1-\\varepsilon}{\\varepsilon},\\\\ Z^*=2\\sqrt{\\varepsilon(1-\\varepsilon)}.\\end{gathered}"}</Equation>

<Prose>{"The second derivative is Z itself, positive whenever 0 < ε < 1. For 0 < ε < .5, α* > 0 and Z* < 1. At ε = .5 the best coefficient is zero: there is no positive edge. At ε = 0 no finite α minimizes Z, and a perfect member decides by itself under the program's declared stopping rule; clipping ε to a small positive number is a numerical convention, not this optimum. The NumPy comparison program clips; the signed program records the perfect member instead. A stump with error above .5 becomes one with error 1 − ε when its sign is flipped, and the search tries both signs."}</Prose>

<Prose>{"The "}<strong>{"exponential training loss"}</strong>{" after t rounds is "}<TeX>{"L_t=\\tfrac1n\\sum_i\\exp(-y_iF_t(x_i))"}</TeX>{", and "}<TeX>{"D_t"}</TeX>{" is proportional to those exponential terms. Adding "}<TeX>{"\\alpha_th_t"}</TeX>{" multiplies the loss by the normalizer, "}<TeX>{"L_t=L_{t-1}Z_t"}</TeX>{", so starting from "}<TeX>{"F_0=0"}</TeX>{":"}</Prose>

<Equation>{"L_T=\\prod_{t=1}^{T}Z_t ."}</Equation>

<Prose>{"That is what the normalizer means, beyond making the weights sum to one. "}<a href={"https://cs229.stanford.edu/extra-notes/boosting.pdf"}>{"Duchi's boosting notes"}</a>{" derive the same coordinate-wise objective and the stump search. How fast must the product fall? The upper drawing multiplies the stored rounds' normalizers; the lower one compares two assumed edge sequences:"}</Prose>

<BoostingProductBoundFigure />

<Prose>{"A training mistake has "}<TeX>{"y_iF_T(x_i)\\le0"}</TeX>{", so its indicator is at most "}<TeX>{"\\exp(-y_iF_T(x_i))"}</TeX>{". Averaging gives training error ≤ "}<TeX>{"\\prod_t 2\\sqrt{\\varepsilon_t(1-\\varepsilon_t)}"}</TeX>{". Writing the round's edge as "}<TeX>{"\\gamma_t=.5-\\varepsilon_t"}</TeX>{" gives "}<TeX>{"Z_t=\\sqrt{1-4\\gamma_t^2}\\le\\exp(-2\\gamma_t^2)"}</TeX>{", hence"}</Prose>

<Equation>{"\\begin{gathered}\\text{training error}\\\\\\le\\exp\\Bigl(-2\\sum_t\\gamma_t^2\\Bigr).\\end{gathered}"}</Equation>

<Prose>{"If some fixed γ > 0 is below every round's edge, the bound becomes "}<TeX>{"\\exp(-2T\\gamma^2)"}</TeX>{" and falls to zero. Errors that merely stay below .5 supply no such γ: in the drawing the blue constant edges keep lowering the bound, while the violet shrinking edges are positive every round yet their squared sum converges and the bound levels off. None of these bounds is a bound on future error."}</Prose>

<Prose>{"A learning-rate factor ν ∈ (0, 1] uses "}<TeX>{"\\alpha=\\nu\\alpha^*"}</TeX>{" and changes the normalizer to "}<TeX>{"(1-\\varepsilon)e^{-\\nu\\alpha^*}+\\varepsilon e^{\\nu\\alpha^*}"}</TeX>{", which equals "}<TeX>{"2\\sqrt{\\varepsilon(1-\\varepsilon)}"}</TeX>{" only at ν = 1. Shrinkage changes the path and may need more rounds; it is a setting to choose without test outcomes. Label noise or a weak stump family can also prevent a sustained edge."}</Prose>

<Prose>{"After training error reaches zero, what is still changing? The "}<strong>{"normalized margin"}</strong>{" of training row i is "}<TeX>{"m_i=y_iF_T(x_i)/\\sum_t\\alpha_t"}</TeX>{" when the denominator is positive. It lies in [−1, 1]; a positive margin means the vote favours the correct class, and its size says by how much. The curve counts the fraction of rows with margin at most θ; pick the stored rounds:"}</Prose>

<NormalizedMarginFigure />

<Prose>{"Rows with equal margins rise together, and the table beneath the curve lists every row's margin. With no positive vote mass the margin is unavailable, not zero. "}<a href={"https://www.schapire.net/papers/explaining-adaboost.pdf"}>{"Schapire's Explaining AdaBoost"}</a>{" uses margin distributions to show changes after the training error reaches zero; arguments about future error also need assumptions on the data and the stump family, so a larger minimum margin is not by itself a rule for choosing a model."}</Prose>

<H3>{"Search the same weighted stump more efficiently"}</H3>

<Prose>{"The exhaustive search scores every threshold from scratch. "}<code>{"ensemble-stump-sweep.py"}</code>{" sorts once instead, on its own eight-row fixture x = [−2, −1, 0, 0, 1, 2, 3, 4], y = [−1, −1, +1, −1, +1, +1, −1, +1]. It predicts +1 for F > 0 and −1 for F ≤ 0, so an exact zero, or no votes at all, predicts −1, the opposite of the "}<code>{"signed-adaboost"}</code>{" program; check which program you are reading before comparing predictions at a tie. The two rows at x = 0 have different labels, so no threshold can separate them."}</Prose>

<Prose>{"Sort each feature once in a stable order and mark where each block of equal values ends; thresholds lie between distinct values, plus two outer choices that predict one sign everywhere. Keep running totals of positive and negative mass to the left. For sign +1 the wrong mass is positive-left plus negative-right; for sign −1, negative-left plus positive-right. Moving past one whole block updates the totals, so a feature's candidates are scored in O(n) after sorting: O(dn log n) once for d features, then O(dn) per round. The sorted cache stores feature values, row identities and the label convention; changing only the masses reuses it, and changing the training data rebuilds it. Ties are broken by feature, threshold and sign, with near-equal floating sums reported separately from exact ties."}</Prose>

<Prose>{"The program checks every round's minimum against the exhaustive search over the same candidates, and updates log weights with log-sum-exp so a large vote never overflows. The five errors are [.25, .25, 1/3, .375, .3], with signed α ≈ [.549306, .549306, .346574, .255413, .423649]; the loss is kept as a log quantity and is a training quantity, not test performance. The query output lists each stump's signed contribution, their sum and the tie rule, and separate perfect and no-edge fixtures exercise both stopping cases."}</Prose>

<H3>{"Binary signed votes and the ordinary library route"}</H3>

<Prose>{"In scikit-learn 1.9.1, as inspected, "}<code>{"AdaBoostClassifier"}</code>{" with discrete SAMME stores "}<TeX>{"\\alpha_{\\text{API}}=\\log\\frac{1-\\varepsilon}{\\varepsilon}+\\log(K-1)"}</TeX>{"; for K = 2 that is twice our signed coefficient. Doubling every coefficient leaves a hard-vote sign unchanged, but the library's decision-function normalization and probability mapping are separate operations. Tree threshold equality, leaf-label ties and early stopping on a perfect member are also library conventions. On the eight-row fixture the library's five-round errors match the signed errors, yet at the selected threshold 2.5 its tree's branch convention gives a different class, so matching errors do not imply matching predictions everywhere."}</Prose>

<Prose>{"The "}<code>{"api-conventions"}</code>{" program prints the library weights [1.609438, 1.386294, 1.466337] for the three-round trace, twice the signed values. The "}<code>{"full-numpy-comparison"}</code>{" program is a separate 300-row circles experiment: a 225/75 split, 50 depth-three hard-vote bags and 50 clipped-error stump boosts reach .7600 and .9333 accuracy on that one test set. A hard vote of tree classes differs from averaging tree probability vectors, and one observed difference does not show that boosting generally beats bagging."}</Prose>

<Prose>{"In short: α depends on weighted error, not on a count of wrong rows; one update multiplies, sums and divides; and positive edges that shrink toward zero do not give a fast training bound. Next, the combining rule itself is learned, which needs a matrix of member predictions made without each row's own target."}</Prose>

<EnsembleCompleteProgram id="full-numpy-comparison" />
<EnsembleCompleteProgram id="ensemble-stump-sweep" />

<H2>{"7. Teach a combiner with unseen-row predictions"}</H2>

<Prose>{"An equal mean fixes the weights in advance. "}<strong>{"Stacking"}</strong>{" learns them with a second model, the meta learner, whose inputs are the members' outputs. The danger is immediate: a member can look excellent on rows whose targets it was fitted on, and a combiner trained on those outputs learns from a flattering picture. The cure is to give every row a prediction from fits that never saw that row's target."}</Prose>

<Prose>{"Take the six training rows A–F of §4 and two members, a one-nearest-neighbour regressor (rose) and a line (teal, as in §1). Split the rows into three folds, holding out A and D, then B and E, then C and F. How does each row get its two out-of-fold cells? Fill the folds one at a time:"}</Prose>

<OwnershipGridFigure />

<Prose>{"Read the grid column by column. In fold 1 the grey rows B, C, E and F fit fresh copies of both members; the amber rows A and D are held. The fitted members then read A's and D's features only, and the amber arrows carry those forecasts into rows A and D of P: [2, −.35] and [2, 4.75]. Folds 2 and 3 do the same for B, E and C, F. Each row is held in exactly one fold, so each row of P is written exactly once, and each cell comes from a fit that excluded that row's target. The finished "}<strong>{"out-of-fold"}</strong>{", or OOF, matrix is P = [[2, −.35], [1, 2], [2, 4], [2, 4.75], [6, 6.5], [7, 8.8]]."}</Prose>

<Prose>{"The target column y sits outside the dashed boundary: it never reaches a member fit for its own row, yet it does teach the combiner. Fitting the convex two-member weight on the completed P and y gives neighbour weight ≈ .228273. Until all three folds have run, some cells are unavailable, and the combiner waits."}</Prose>

<Prose>{"What if we skip the folds and let a neighbour fitted on all six rows predict its own training rows? Compare the two neighbour columns and the weights they teach:"}</Prose>

<MemorizationContrastFigure />

<Prose>{"A one-nearest-neighbour model asked about its own training rows returns their targets, [1, 2, 2, 6, 7, 8]. That column has zero error, and the weight fit picks it alone: weight 1. It has seen the answers it is supposed to forecast, so the weight says nothing about unseen rows."}</Prose>

<Prose>{"A stack therefore uses targets in two places during fitting and none when serving. The whole system in one picture:"}</Prose>

<StackingSystemFigure />

<Prose>{"In the fitting lane the dashed amber arrows carry targets: once into the fold fits, where each fold omits its own held targets, and once into the meta fit beside P. After the combiner is fitted, each member is refitted on all six training rows, which needs the targets again. The serving lane takes only a query x: the full-refit members produce outputs, the saved weight w multiplies them and the sum is the forecast. The fold fits stay behind; only w crosses over."}</Prose>

<Prose>{"What does the saved rule forecast at a new x? Move the query:"}</Prose>

<FullRefitInferenceFigure />

<Prose>{"At x = 2.5 the full neighbour returns 2 (rows C and D are equally near, and the earlier row wins) and the full line returns 13/3. The rule computes .228273 × 2 + (1 − .228273) × 13/3 ≈ 3.800695. Neither the query's later target nor the fold trace is an input."}</Prose>

<Prose>{"The "}<code>{"manual-oof"}</code>{" program contains every fold clone, the coverage checks, the weight fit, the full refits and query inference. On three later outcomes [1.5, 4, 7.5] it reports stack MSE .055445 against neighbour MSE 1.5. The OOF members were trained on four rows and the served members on six, so their outputs can be distributed differently; that the weight transfers to the refitted members is an assumption to assess."}</Prose>

<Prose>{"The same combining problem works for more than two members and other constraints. Each row of P supplies B member forecasts and one target. How does one row push on each coefficient? The drawing follows row 1 forward; the tables return each row's residual to every coefficient:"}</Prose>

<GeneralCombinerFitFigure />

<Prose>{"Each coefficient multiplies its member's forecast, the products add up to the row's forecast, and the residual times each forecast is that row's contribution to the coefficient's gradient. Choose simplex, nonnegative-only or unrestricted coefficients and a ridge strength; P = [[1, 2, 4], [3, 2, 1], [2, 5, 0]], y = [2, 1, 3], λ = .2 starts the view, and any finite matrix with 2–5 members and 1–20 rows is accepted. A different constraint gives a different fitted rule and does not inherit another constraint's interval guarantee."}</Prose>

<Prose>{""}<code>{"ensemble-oof-state.py"}</code>{" spells out this row bookkeeping for real estimators. "}<code>{"build_oof"}</code>{" takes named base prototypes and explicit fit and held indices, checks that every row is held exactly once before fitting, clones the whole estimator for every fold, builds named typed columns and records the fit and held IDs. Learned preprocessing lives inside each cloned pipeline. "}<code>{"full_refit_state"}</code>{" fits the members on all legal training rows, and "}<code>{"full_refit_columns"}</code>{" reads those saved members for new features and checks the meta-column order; it takes no targets."}</Prose>

<Prose>{"Its binary meta learner uses a logistic score rather than a convex probability mean. For P with B probability columns, D = [1, P] has B + 1 columns including the intercept, the score is z = Dθ and the class-1 probability is "}<TeX>{"\\sigma(z)=1/(1+e^{-z})"}</TeX>{", evaluated stably on both signs of z. A slope is measured in score per unit of its named column; coefficients can be negative and need not sum to one."}</Prose>

<Prose>{"The fit reuses the guarded "}<code>{"newton-logistic.py"}</code>{" from Linear & Logistic Regression; importing it does not run its example. The objective is "}<TeX>{"\\operatorname{mean}\\bigl(\\log(1+e^{(1-2y)z})\\bigr)+\\tfrac{\\lambda}{2}\\lVert\\theta_{\\text{slopes}}\\rVert^2"}</TeX>{" with an unpenalized intercept. With "}<TeX>{"p=\\sigma(D\\theta)"}</TeX>{", the gradient is "}<TeX>{"D^{\\mathsf T}(p-y)/n"}</TeX>{" plus the slope penalty, and the Hessian is "}<TeX>{"D^{\\mathsf T}\\operatorname{diag}(p(1-p))D/n"}</TeX>{" plus the same penalty diagonal. Damped Newton steps solve the curvature system, a line search checks that the objective falls, and the fit returns only when the largest gradient coordinate meets the tolerance."}</Prose>

<Prose>{"On a 24-row constructed binary fixture the program prints the fitted meta coefficients with the OOF rows, coverage, fold audit, derivatives and saved query outputs. The library "}<code>{"StackingClassifier"}</code>{" with the same base pipelines, the same folds and L2 logistic C = 1/(nλ), which matches the mean-loss penalty scaling, gives probabilities within about 1.14 × 10⁻¹⁰. That compares binary optimizers; a multiclass final estimator stays with the library, because this Newton routine does not fit a softmax."}</Prose>

<Prose>{""}<a href={"https://statistics.berkeley.edu/sites/default/files/tech-reports/367.pdf"}>{"Breiman's Stacked Regressions"}</a>{" explains honest level-one predictions and nonnegative coefficients; its main NNLS recipe does not require the weights to sum to one, while its later simplex analysis adds that constraint. "}<strong>{"Stacked generalization"}</strong>{" is due to "}<a href={"https://doi.org/10.1016/S0893-6080(05)80023-1"}>{"Wolpert"}</a>{"; the concrete algorithm here follows Breiman, ESL and the library documentation."}</Prose>

<Prose>{"In short: a target may teach the combiner even though it is withheld from the member fit that produced its own row; a new query goes through the full-refit members and the saved weight; and an OOF matrix filled from full-data predictions can have perfect coverage and still be wrong."}</Prose>

<EnsembleCompleteProgram id="manual-oof" />
<EnsembleCompleteProgram id="ensemble-oof-state" />
<EnsembleNewtonDependency />

<H2>{"8. Use the actual library contract"}</H2>

<Prose>{"The meta learner's inputs are named columns with meanings, not an anonymous array. Which columns does each kind of member output produce? Choose an output contract:"}</Prose>

<TypedMetaColumnsFigure />

<Prose>{"In binary probability stacking each member's two class probabilities sum to one, so keeping both beside a meta intercept is redundant; "}<code>{"StackingClassifier"}</code>{" drops the first, which the drawing marks with a dashed cell. Three binary members give three class-1 columns. In multiclass probability stacking all K class columns are kept: two three-class members give six columns, and passthrough adds two raw features for eight. Every arrow starts at the cell whose class name matches, whatever its position in the member's output."}</Prose>

<Prose>{"With "}<code>{"stack_method='auto'"}</code>{" the library tries "}<code>{"predict_proba"}</code>{", then "}<code>{"decision_function"}</code>{", then "}<code>{"predict"}</code>{". A margin classifier therefore contributes a signed decision score beside another member's probability: in the mixed contract the columns are "}<code>{"line:P(class=1)"}</code>{" and "}<code>{"margin:margin(toward class=1)"}</code>{", and the margin is not a probability. A hard predicted label is a third output type, encoded here by its index in the declared class order."}</Prose>

<Prose>{"A multiclass margin column also needs a declared meaning. "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html"}>{"SVC's output contract"}</a>{" says "}<code>{"decision_function_shape='ovr'"}</code>{" returns one score per class and "}<code>{"'ovo'"}</code>{" one score per pair of classes. For K = 3 both have three columns, because K(K − 1)/2 = 3, so equal width cannot justify calling pair scores class scores. The column builder rejects declared multiclass pair scores, including a pipeline that ends in such an estimator, instead of inventing a pair-to-class mapping. Per-class outputs are reordered by "}<code>{"classes_"}</code>{", binary scores keep their sign toward the named second class, and a missing class fails. A custom estimator must supply a genuine per-class contract; matching shape is not a semantic guarantee."}</Prose>

<Prose>{""}<code>{"passthrough=True"}</code>{" also gives the raw features to the final estimator. That lets the meta learner use effects beyond the member predictions, at the cost of more inputs and fitting work; it does not give a linear meta learner slopes that change with context, which §12 derives."}</Prose>

<Prose>{"In the library, "}<code>{"fit"}</code>{" builds the internal OOF predictions that train the final estimator and also fits the members on all supplied rows. "}<code>{"transform(X)"}</code>{" later reads those full-fit members; it does not return the OOF matrix. On the binary fixture, full-fit transform values and the saved OOF entries differ by up to .208007457, so store the OOF matrix if you need its provenance. The "}<code>{"api-conventions"}</code>{" program's 8 × 2 transform output is likewise the full-refit object."}</Prose>

<Prose>{"An integer or missing "}<code>{"cv"}</code>{" uses the library's default unshuffled folds; a shuffled splitter declares a different construction. These folds build predictions for the final estimator; they are not an outer assessment of the whole workflow. "}<code>{"cv='prefit'"}</code>{" is another path: the supplied members stay fitted and the final estimator trains on their predictions for the supplied rows, with no OOF step. §9 uses it with separate meta rows."}</Prose>

<H3>{"Learned preprocessing is part of the fold"}</H3>

<Prose>{"A learned scaler stores training means and scales. If it is fitted on all rows before the OOF columns are built, every held row has already shaped those statistics. Compare the legal fold scaler, the global scaler and a fixed conversion on held rows A and D:"}</Prose>

<FoldPreprocessingFigure />

<Prose>{"The legal route fits the scaler inside the same fold as the member, from B, C, E and F only, and applies the saved statistics to the held features. A fresh line fitted on the scaled features then has intercept 4.75 and slope 1.7√2.5 and forecasts A → −.35 and D → 4.75. A fixed conversion such as hours to minutes learns nothing from the rows and needs no fold. The global leak need not change every model's prediction (an unpenalized line can absorb a rescaling), but it breaks the rule that held rows teach nothing."}</Prose>

<H3>{"Deeper: a held row can leak through a chosen setting"}</H3>

<Prose>{"Excluding a held row from the coefficient fit is not enough if its target helped choose the setting that fit used, such as a neighbour count or a regularization strength. Follow both arrows for any held row, and move the setting choice:"}</Prose>

<NestedSelectionFigure />

<Prose>{"For the held row to be honest, the whole choose-then-fit procedure that produces its cell must use only the fold's fit rows. "}<code>{"ensemble-nested-selection.py"}</code>{" works the full case on a separate twelve-row regression construction. Outer three-fold splits with seed 107 reserve assessment rows. Inside each outer fit, three OOF folds with seed 109 build the meta matrix, and each OOF member's ridge strength is chosen from [.1, 1] by two inner folds with seed 113, using only that member fit's rows. The line is the second member and Ridge(alpha = 1) the final estimator. Every search logs its label accesses separately from each coefficient fit, and assertions check both against the OOF held rows and the outer assessment rows."}</Prose>

<Prose>{"The library route puts "}<code>{"GridSearchCV(Pipeline(StandardScaler, Ridge))"}</code>{" in the stack's member list, so the stack clones that search inside each OOF fit, and "}<code>{"cross_validate"}</code>{" wraps the whole stack in the outer folds. The manual and library outer MSEs are [.027461059, .031784566, .052058248] with zero difference. One inner choice picks α = 1 and the others .1; the program prints every choice. A global search picks .1 using all twelve labels, and the access audit rejects it as outer evidence; it contributes to no reported score."}</Prose>

<Prose>{"This is "}<strong>{"nested selection"}</strong>{": the assessment boundary encloses everything we would fit and serve, including internal setting choices. Choosing among many settings on one criterion can overfit that criterion; "}<a href={"https://jmlr.org/papers/v11/cawley10a.html"}>{"Cawley & Talbot"}</a>{" study the problem and the "}<a href={"https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html"}>{"official nested-CV example"}</a>{" shows the enclosing structure."}</Prose>

<Prose>{"A different multiclass idea, "}<strong>{"error-correcting output codes"}</strong>{", trains binary tasks defined by a class-code matrix and decodes their outputs into a class. Those binary columns refer to different groupings of classes, not to aligned forecasts of one class vector; "}<a href={"https://hastie.su.domains/ElemStatLearn/"}>{"ESL §16.1"}</a>{" introduces the contrast, and code-matrix design belongs with multiclass learning."}</Prose>

<EnsembleCompleteProgram id="api-conventions" />
<EnsembleCompleteProgram id="ensemble-nested-selection" />

<H2>{"9. Preserve groups and time"}</H2>

<Prose>{"Random row folds assume rows can be separated that way. If several rows belong to one person or machine, fitting on a sibling row reveals that entity; if predictions are made in the future, a fit on later outcomes is impossible at prediction time. The row permissions must match the task. For time, two moments matter for each row: when its features exist and when its outcome becomes known. Choose a prediction origin and an outcome delay:"}</Prose>

<ForwardAvailabilityFigure />

<Prose>{"For twelve time-ordered rows, an expanding window fits rows 0–2 to predict 3–5, then 0–5 to predict 6–8, then 0–8 to predict 9–11. Rows 0–2 have no earlier history, so they never get a forward prediction. An earlier feature does not make its outcome known: with a delay, an earlier row whose outcome arrives after the origin cannot be used, which removes otherwise tempting rows from the fit."}</Prose>

<Prose>{"For entities, a held entity must take all of its rows with it. Six two-row entities are held whole, two entities per fold; choose an entity:"}</Prose>

<WholeGroupExclusionFigure />

<Prose>{"A held entity's two rows leave every member fit and every setting search together. A row-wise split that keeps the sibling in training breaks a new-entity assessment, even though each row still gets one nominal held prediction. Some tasks need time and entities respected together."}</Prose>

<Prose>{"Can a partition-based API build a forward OOF matrix? The drawing writes each forward block's held rows:"}</Prose>

<PartitionStorageFigure />

<Prose>{""}<code>{"cross_val_predict"}</code>{" requires the held lists to form a partition: together they must include every input row exactly once. Expanding windows leave the earliest rows out, so passing those splits to a partition-based stacking API cannot give full coverage. Write an explicit forward loop, keep its mask and fit the combiner only on covered rows. The "}<code>{"forward-group-oof"}</code>{" program does that, with the uncovered rows shown and a separate entity-safe construction; its next forward forecast is 6.546651."}</Prose>

<H3>{"Blending keeps a different set of fitted bases"}</H3>

<Prose>{"A disjoint "}<strong>{"holdout blend"}</strong>{" reserves separate member-fit and meta-fit rows: fit the members on the first block, read their predictions on the meta block, fit the combiner there and serve those same members. No row is reused for a later full refit. In a 96-row program every row has exactly one role, set by its ID:"}</Prose>

<KeptBlendStateFigure />

<Prose>{""}<code>{"ensemble-blend-calibrate.py"}</code>{" uses 36 member-fit, 24 meta-fit, 12 calibration and 24 evaluation rows, with both classes in every role. A scaled logistic line and GaussianNB are the two members. The binary meta objective uses slope penalty .1, and the library prefit stack uses C = 1/(24 × .1), reads the already fitted members on the meta rows and agrees with the scratch meta fit on its saved query probabilities. The six-row arithmetic in the last drawing shows why refitting the members on the union is a different workflow: the same .5/.5 combiner receives different inputs, so the old assessment no longer applies."}</Prose>

<Prose>{"Calibration fits yet another function, of the frozen whole rule's score, so it gets its own rows; a member being frozen does not make its calibration targets harmless for later assessment. Choosing an action threshold also uses outcomes and needs rows distinct from the final evaluation. §10 computes both."}</Prose>

<EnsembleCompleteProgram id="forward-group-oof" />
<EnsembleCompleteProgram id="ensemble-blend-calibrate" />

<H2>{"10. Inspect probabilities and real fitted rules"}</H2>

<Prose>{"A calibrated probability .7 means that among the cases given that forecast, the event happens with frequency .7 under the distribution in question. A number in [0, 1], or a method called "}<code>{"predict_proba"}</code>{", does not make it so. Grouped observations give evidence about calibration with sampling uncertainty; an exact constructed law can give a counterexample with none. Does averaging two calibrated members keep calibration? Four equally likely states answer it:"}</Prose>

<ExactCalibrationLawFigure />

<Prose>{"Members A and B each see one signal. In the four states their forecasts are (.25, .25), (.25, .75), (.75, .25) and (.75, .75), and the true event chances are 0, .5, .5 and 1. A's forecast .25 covers the first two states, whose mean chance is .25; its .75 covers the last two, with mean chance .75. B is calibrated the same way. The lower drawing pools the states that share each forecast: the mean's forecasts group the states differently, and its two outer groups differ from their pooled chance. “Equally likely” here is probability mass, not four observed patients or shipments."}</Prose>

<Prose>{"The "}<code>{"calibrated-average"}</code>{" program computes each member's expected Brier risk 3/16 = .1875 and the mean's 5/32 = .15625: the mean has lower proper-score risk and is still not calibrated, because those are different properties. For class probability vectors, convexity of "}<TeX>{"-\\log p_{\\text{true}}"}</TeX>{" gives "}<TeX>{"-\\log\\bigl(\\sum_b w_bp_{b,\\text{true}}\\bigr)\\le\\sum_b w_b\\bigl(-\\log p_{b,\\text{true}}\\bigr)"}</TeX>{" when the true-class probabilities are positive. Neither inequality implies calibration or a win over the best member, and confident wrong forecasts can have a large log loss even with respectable accuracy."}</Prose>

<Prose>{"Real fitted rules can be inspected the same way. On a 360-row circles experiment, five rules saved their class-1 probability on a 25 × 25 grid of feature points. Choose a rule and a grid cell:"}</Prose>

<SavedProbabilityFieldFigure />

<Prose>{"All five fields (line, tree, neighbour, soft mean and stack) share the same x₁ and x₂ axes, the same 0–1 colour scale and the same 72 test points; each grid has 625 probabilities per model, 3125 in total. The saved file holds grid values and test points, not the fitted models, so it cannot forecast between grid points, and no control here retrains anything. A shared colour scale lets the fields be compared directly; colouring each field separately would hide what its probabilities mean. A map shows disagreement and extreme regions, but one cell is not a performance estimate; the table gives each rule's held-out scores, and §11's WDBC bundle has the complete state needed for arbitrary queries."}</Prose>

<H3>{"Fit a calibration function to the whole frozen rule"}</H3>

<Prose>{""}<code>{"ensemble-blend-calibrate.py"}</code>{" takes the blend's saved score s on its twelve calibration rows. The scratch calibrator forms D = [1, s], score z = Dθ and probability σ(z), and minimizes mean log loss on the hard labels plus "}<TeX>{".01\\lVert\\theta\\rVert^2/2"}</TeX>{"; here both intercept and slope are penalized, unlike the meta learner's free intercept. The gradient is "}<TeX>{"D^{\\mathsf T}(p-y)/n+.01\\theta"}</TeX>{" and the Hessian "}<TeX>{"D^{\\mathsf T}\\operatorname{diag}(p(1-p))D/n+.01I"}</TeX>{". Its Newton steps return coefficients, objective, derivatives and the stopping residual, and SciPy checks the same objective."}</Prose>

<Prose>{"The library route is "}<code>{"CalibratedClassifierCV(FrozenEstimator(rule), method='sigmoid')"}</code>{" fitted on the calibration rows. In version 1.9.1, as inspected, it prefers the rule's "}<code>{"decision_function"}</code>{", uses smoothed targets "}<TeX>{"(n_+ +1)/(n_+ +2)"}</TeX>{" for positives and "}<TeX>{"1/(n_- +2)"}</TeX>{" for negatives, and fits its own unpenalized "}<TeX>{"\\sigma(-(as+b))"}</TeX>{". It solves a different objective, so the program prints both conventions and both coefficient sets."}</Prose>

<Prose>{"On the 24 untouched evaluation rows, the uncalibrated blend has Brier score and log loss ≈ .126188 and .430598; scratch calibration gives .069600 and .218131, and the library's smoothed sigmoid .071600 and .263518. Four fixed probability bins keep their counts, mean forecast and observed event fraction, and empty bins stay empty; every forecast is in the program output."}</Prose>

<Prose>{"A decision threshold is a further operation on the probabilities. With four scores p = [.1, .3, .3, .9] and targets y = [0, 1, 0, 1], act positive when p ≥ t. What does each threshold cost? Move t and the cost of a missed event:"}</Prose>

<ThresholdCostFigure />

<Prose>{"At t = .3 both .3 scores are acted on: one is a true positive and the other a false positive. Just above .3 both become negative, trading the false positive for a false negative. With a false positive costing 1 and a missed event "}<TeX>{"c_{\\text{FN}}"}</TeX>{", the cost is "}<TeX>{"\\text{FP}+c_{\\text{FN}}\\cdot\\text{FN}"}</TeX>{". "}<a href={"/learn/topic/linear-logistic-regression#7-choose-a-decision-without-refitting-the-score"}>{"Linear & Logistic Regression §7"}</a>{" develops the difference between a score and an action. Choose thresholds on choice rows and assess the frozen choice later; neither a calibrator nor a threshold may borrow the final test labels because the members are already fixed."}</Prose>

<EnsembleCompleteProgram id="calibrated-average" />

<H2>{"11. Run a complete comparison"}</H2>

<Prose>{"The circles comparison behind the saved fields has 360 observations split 216/72/72 into training, validation and test. It compares line, tree and neighbour members, an equal soft vote, a stack and a prior baseline. Validation selects the neighbour by log loss .133590, ahead of the stack's .143809. On test, the neighbour's log loss .181329 beats the stack's .198805, while the stack's Brier score .055232 is below the neighbour's .056927: different losses weigh different aspects of the same forecasts. The tree's .875 test accuracy sits beside a log loss of 2.227753, because confident errors weigh heavily on probability loss."}</Prose>

<Prose>{"The cost-selected threshold is .555556, with test confusion [[31, 5], [0, 36]] and cost 5. The "}<code>{"held-out-comparison"}</code>{" program prints every candidate's lines. Like every result in this lesson, these describe one fixed split: a different test ranking would not give permission to swap the selected winner and still call the test untouched."}</Prose>

<H3>{"Count the fitting and serving dependencies"}</H3>

<Prose>{"How much fitting does a stack need? Each cell below is one fresh member fit; change the number of members, folds and rows:"}</Prose>

<FittingWorkFigure />

<Prose>{"For B members and K OOF folds, building the meta matrix takes B × K member fits, followed by B full refits and one meta fit. Counting rows instead of fits, each training row appears in K − 1 fold fits per member, so fold fits read B·n·(K − 1) rows and refits B·n more; with unequal folds the per-fold counts differ but the total does not. Nested searches add their own fits. These are counts, not seconds."}</Prose>

<Prose>{"Serving one stack needs every member's output before the meta step. When does the forecast arrive? Edit three hypothetical member latencies and the execution assumption:"}</Prose>

<ServingDependencyFigure />

<Prose>{"With latencies 1, 8 and 15 units and a one-unit meta step, sequential execution takes 1 + 8 + 15 + 1 = 25 units and ideal parallel members max(1, 8, 15) + 1 = 16. These are declared numbers, not measurements; real scheduling, transfer and contention change them. A coefficient near zero does not remove a member from serving; removing it is a changed model that needs its own evaluation."}</Prose>

<H3>{"A fixed real-data experiment"}</H3>

<Prose>{""}<code>{"ensemble-real-comparison.py"}</code>{" uses UCI's 569-row, 30-feature Breast Cancer Wisconsin Diagnostic data. The features describe cell nuclei in digitized fine-needle-aspirate images; the identifier is not a predictor. The offline CSV from scikit-learn 1.9.1 and its attribution come with the program; UCI reports no missing values and a "}<a href={"https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic"}>{"CC BY 4.0"}</a>{" licence. The original labels, 0 malignant and 1 benign, are inverted so that class 1 is malignant here, a meaning unrelated to the earlier late-delivery and signed examples."}</Prose>

<Prose>{"Before fitting, the program checks the CSV, matrix, converted labels and exact split. Stratified seeds 83 and 89 give 341 training, 114 validation and 114 test rows: 214 benign and 127 malignant in training, 72/42 in validation and 71/43 in test. No entity or time groups are known, so the assessment is a fixed random-row split."}</Prose>

<Prose>{"Three members have fixed settings: StandardScaler with logistic regression (C = 1), raw GaussianNB with variance smoothing 10⁻⁹, and StandardScaler with a uniform 9-neighbour classifier using brute-force search. Scalers learn inside each fit. Three training OOF folds shuffled with seed 97 feed a simplex probability blend that minimizes half the mean binary Brier score plus ridge .01, and a binary logistic meta learner with slope penalty .1. Full refits use all 341 training rows. The holdout blend splits the training rows with seed 101: 204 fit its members, 137 fit its logistic combiner, and it keeps the 204-row members."}</Prose>

<Prose>{"Eight candidates are compared; there is no hyperparameter search and no repeated-seed campaign. Validation picks the lowest log loss, with ties broken by candidate name. Then the threshold that minimizes FP + 4·FN among the distinct values {0, validation probabilities, 1} is chosen, smaller on a tie, with p ≥ t positive. The rule and threshold are saved before any test prediction is made:"}</Prose>

<EnsembleFitTable label="Validation and test scores of the eight WDBC candidates">
<table><caption>Eight candidates on the fixed WDBC split; validation chose the line before test was read</caption>
<thead><tr><th>Candidate</th><th>Validation log loss</th><th>Test log loss</th><th>Test Brier</th><th>Test accuracy at .5</th></tr></thead>
<tbody>{wdbcRows.map(row => <tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
</table>
</EnsembleFitTable>

<Prose>{"The single line is both the strongest member and the validation winner. The fitted simplex weights are ≈ [.67801544, .11977750, .20220705] for line, Bayes and neighbour. The OOF logistic parameters are ≈ [−1.59510685, .97390151, .85589630, .85293098] and the holdout blend's [−1.55497145, .98301349, .82034733, .87598533]; these intercepts and slopes are scores, not shares of members. The slope penalty .1 and the input geometry keep their probabilities restrained; the program keeps the Hessians, derivative residuals and every forecast for inspection."}</Prose>

<Prose>{"Validation chooses the line's threshold ≈ .296243 (stored to full precision in the bundle), with validation cost 8. On test it gives confusion [[68, 3], [2, 41]] and cost 3 + 4 × 2 = 11; the .5 decision would give [[71, 0], [2, 41]], but that observation does not permit choosing the threshold after the fact. The costs are illustrative, not a decision policy for any hospital."}</Prose>

<Prose>{"The test arrays contain 26 Gaussian forecasts of exactly one and 63 neighbour forecasts of exactly zero and 28 of exactly one. For finite log loss the library, as inspected, clips probabilities with float64 epsilon ≈ 2.22 × 10⁻¹⁶; the served forecasts themselves stay 0 or 1. Solver residuals meet their tolerances and the run raised no warnings. Its receipt contains every fit ID, the OOF cells and coverage, the prediction arrays, all eight confusion matrices and the changed-query checks; there are no uncertainty intervals."}</Prose>

<Prose>{"The saved bundle can compute any query. How does one 30-feature query travel through each saved member and the chosen combination? The drawings follow the focused feature through the line, the Gaussian classes, their normalization, the nearest neighbour and the combiner:"}</Prose>

<SavedWDBCForwardFigure />

<Prose>{"Each feature name follows its position through the saved scaler and member arrays. The line subtracts the saved mean, divides by the saved scale, multiplies by its slope, adds the rest of its score and applies the sigmoid. Gaussian Bayes builds a joint log score for each class from its smoothed variances and prior, then normalizes the two with the larger score subtracted first. The neighbour uses the saved standardized training rows and their original IDs. Their aligned class-1 probabilities enter the selected candidate's combination."}</Prose>

<Prose>{"JSON stores the arrays and identities, and NPZ the full prediction evidence. Reloading and five queries (a changed feature, the zero vector and ±10⁶ vectors) were checked against the library members, and all three portable member probabilities matched exactly. The portable neighbour sorts by squared distance, then original row ID, so an exact distance tie can differ from the library backend; such a forecast is a computed output and does not replace the measured arrays. Restored library Voting and Stacking prediction and transform methods also checked the stored combination."}</Prose>

<Prose>{"An edited feature vector is a computation, not a new measured specimen. Changing fitted parameters, a member family or preprocessing requires a new saved version and a new evaluation. The last section asks what changes when the weights themselves depend on context."}</Prose>

<EnsembleCompleteProgram id="held-out-comparison" />
<EnsembleCompleteProgram id="ensemble-real-comparison" />
<EnsembleStudyFiles />

<H2>{"12. Go beyond constant combination weights"}</H2>

<H3>{"A context column does not automatically change a slope"}</H3>

<Prose>{"Suppose member A is more reliable when a context value z is near 0 and B when it is near 1. Can a combiner follow that? The drawing weights A by 1 − z and B by z and adds the products; move the forecasts and z:"}</Prose>

<ContextProductFigure />

<Prose>{"The desired rule is "}<TeX>{"(1-z)\\,p_A+z\\,p_B"}</TeX>{": A alone at z = 0, B alone at z = 1. For "}<TeX>{"p_A=.2"}</TeX>{", "}<TeX>{"p_B=.8"}</TeX>{" and z = .25 the products are .15 and .20, summing to .35. A linear combiner "}<TeX>{"\\beta_0+\\beta_Ap_A+\\beta_Bp_B+\\beta_zz"}</TeX>{" has constant slopes "}<TeX>{"\\beta_A"}</TeX>{" and "}<TeX>{"\\beta_B"}</TeX>{": adding z only shifts its output."}</Prose>

<Prose>{"The eight-row "}<code>{"context-interactions"}</code>{" example fits the plain additive columns and obtains coefficients [0, .5, .5, −0] with MSE .125. Adding the product columns "}<TeX>{"[(1-z)p_A,\\;z\\,p_B]"}</TeX>{" gives coefficients [1, 1] and zero residual for that constructed target, and at [.2, .8] it predicts .2, .8 and .35 for z = 0, 1 and .25."}</Prose>

<Prose>{""}<code>{"ensemble-context-gradients.py"}</code>{" fits a penalized version on twelve other constructed rows. Its design is "}<TeX>{"[1,(1-z)a,\\,zb]"}</TeX>{" with "}<TeX>{"a=(i\\bmod4)/3"}</TeX>{", "}<TeX>{"b=((2i+1)\\bmod5)/4"}</TeX>{", "}<TeX>{"z=\\lfloor i/4\\rfloor/2"}</TeX>{" and "}<TeX>{"y=.1+.7(1-z)a+1.3zb"}</TeX>{". Nine rows fit the rule and three check a changed case. The objective is half the mean squared residual plus .1 times half the squared slope norm, with a free intercept; its gradient and Hessian use the design exactly as in §3, with penalty diagonal [0, .1, .1]. A rank-aware solver makes the minimum-norm convention of a singular unpenalized system explicit."}</Prose>

<Prose>{"The fitted coefficients are ≈ [.443800441, .052026707, .528274900], with design rank 3 and objective .036158803; analytic and finite-difference gradients are printed. The library route builds candidate columns with "}<code>{"PolynomialFeatures"}</code>{" but keeps exactly a − az and bz rather than every quadratic term, and "}<code>{"Ridge(alpha=n × .1)"}</code>{" uses the same penalty convention and matches the coefficients and query forecasts. Its three changed queries give ≈ .454206, .866420 and .557259; they differ from the eight-row [1, 1] rule because the data and the penalized problem differ."}</Prose>

<Prose>{"More generally, "}<strong>{"feature-weighted linear stacking"}</strong>{" gives member b an effective coefficient "}<TeX>{"w_b(x)=\\sum_j v_{bj}c_j(x)"}</TeX>{" built from context features "}<TeX>{"c_j"}</TeX>{". The prediction "}<TeX>{"\\sum_{b,j}v_{bj}\\,c_j(x)f_b(x)"}</TeX>{" is linear in the fitted parameters v even though its inputs are products; "}<a href={"https://arxiv.org/pdf/0911.0460"}>{"Sill et al., §2.1"}</a>{" develop it. The coefficient functions need not be nonnegative or sum to one, so this is not automatically a convex gate. Product columns can be correlated or rank-deficient: ridge stabilizes the fit but does not guarantee extrapolation, and learned context features must obey the same fold and time permissions as the member predictions."}</Prose>

<Prose>{"A score combiner can also mix input types. With a class-1 probability .8, a margin 2 and coefficients [−1, 2, .5], follow the two typed inputs to the output probability:"}</Prose>

<TypedScoreLinkFigure />

<Prose>{"The score is −1 + 2 × .8 + .5 × 2 = 1.6 and its sigmoid ≈ .832018. The margin stays a margin through its multiply; only the final sigmoid produces a probability. Learned parameters must match the same ordered columns used in training, as the table's recorded queries through the learned OOF score show."}</Prose>

<H3>{"Keep the entire serving rule together"}</H3>

<Prose>{"A saved stack is only valid as a whole. Which arrays must stay together, and what happens when one is out of place? Choose a fault:"}</Prose>

<WholeSavedBundleFigure />

<Prose>{"A complete bundle holds the feature names and order, the class names and order, every learned scaler, the member coefficients or Gaussian variances or neighbour training rows, the typed meta-column order, the combiner parameters, the output link, the chosen threshold, and version, source and data identities. A whole-state checksum binds them. The loader checks shapes, finite values, positive scales and variances, the class, member and meta orders, and a separately bound feature-schema identity; a fault fails closed and names the boundary it broke, and reloading the valid state restores the same computation. No unsafe pickle is needed."}</Prose>

<Prose>{"Context helps when a member's reliability changes with something known at prediction time, such as how much history a user or item has; a cold user differs from a warm one, and a product feature's label should say which quantity it uses. Choosing recommenders and evaluation units is the next topic, Recommender Systems. Members that agree can share a wrong assumption, and disagreement can flag cases for review without being a calibrated uncertainty or a complete active-learning policy."}</Prose>

<Prose>{"Sparse ensembles learn a dictionary of functions or rules and penalize the combination coefficients, possibly dropping members from serving; "}<a href={"https://hastie.su.domains/ElemStatLearn/"}>{"ESL §16.3.1"}</a>{" separates generating the dictionary from post-processing it. "}<strong>{"Bumping"}</strong>{" uses resampled fits to search for one model instead of serving a mean. "}<strong>{"Distillation"}</strong>{" fits a student to imitate an ensemble's outputs, which a student with limited features or capacity may not manage. A sparse or distilled rule should be assessed against its teacher and a baseline on a fresh boundary, including probability quality and serving work."}</Prose>

<EnsembleCompleteProgram id="context-interactions" />
<EnsembleCompleteProgram id="ensemble-context-gradients" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"13. Practise with changed data"}</H2>

<Prose>{"Each task changes the data or the setting of an example from the lesson. Work it before opening the hint or the solution; the full program index has the code you may need."}</Prose>

<Exercise title={"A. A four-member vote and its tie"} hint={"Normalize by the total weight. A vote that ties exactly chooses class 0."}
  question={"Four members give class-1 probabilities .7, .45, .35 and .2, with raw weights 2, 1, 1, 1. Find the weighted hard-vote share for class 1, the soft class-1 mass and both decisions. Then raise the first member's weight to 3."}>
  <Prose>{"Only the first member votes for class 1, so the hard share is 2/5 = .4 and the hard vote chooses 0. The soft mass is (2 × .7 + .45 + .35 + .2)/5 = 2.4/5 = .48, also class 0. With weight 3 the hard share is 3/6 = .5, an exact tie, so the hard vote still chooses 0; the soft mass becomes (2.1 + 1)/6 = 31/60 ≈ .516667, so the soft vote now chooses 1. Raising one weight moved the mass past one half while the ballots only reached a tie. No target was given, so neither decision is known to be correct."}</Prose>
</Exercise>

<Exercise title={"B. Fit a changed cancellation weight"} hint={"The combined residuals are 1 − 3w and 1 + w."}
  question={"A has residuals [−2, 2] hours and B has [1, 1] on two combination rows. Find the best convex weight on A and the combined MSE. Would adding B help an A whose residuals are [0, 0]?"}>
  <Prose>{"The mean square is [(1 − 3w)² + (1 + w)²]/2 = 1 − 2w + 5w². Its derivative −2 + 10w vanishes at w = .2, inside [0, 1]. The residuals are [.4, 1.2] and the MSE is .8 hours², against member MSEs 4 and 1. If A is exact, w = 1 gives zero, and forcing an equal mean with B would cost .25 hours². The identity bounds the weighted member average, not the best member, and a fitted weight still needs an untouched assessment."}</Prose>
</Exercise>

<Exercise title={"C. Separate correlation and copying"} hint={"Count 4 variance terms and 12 ordered covariance terms."}
  question={"At a fixed query, four random fitted forecasts each have variance 9 and every pair has correlation 1/3. Find the variance of their average. Could their common correlation be −.5 instead?"}>
  <Prose>{"The variance is 9[1/3 + (2/3)/4] = 4.5. Correlation −.5 would give 9[−.5 + 1.5/4] = −1.125, which is impossible: for B = 4 the lowest common correlation is −1/3. This is a joint law over repeated fitting, not a correlation measured across unrelated test inputs."}</Prose>
</Exercise>

<Exercise title={"D. A smaller bag and missing votes"} hint={"First compute q = (4/5)³; a bag cannot give the row's out-of-bag forecast when it contains the row."}
  question={"Five original rows are sampled with replacement, three draws per bag. Find a named row's absence probability, the expected number of distinct rows in one bag, and the probability that neither of two independent bags can give its out-of-bag forecast."}>
  <Prose>{"q = 64/125 = .512. The expected distinct count is 5(1 − q) = 61/25 = 2.44. No eligible bag has probability (1 − q)² = (61/125)² = 3721/15625 ≈ .238144, and then the out-of-bag forecast is unavailable. Substituting the all-bag prediction would change the quantity being evaluated."}</Prose>
</Exercise>

<Exercise title={"E. Update a non-uniform distribution"} hint={"Add the masses of the wrong rows to get ε. After the optimal update, the wrong rows are scaled by 1/(2ε) and the correct rows by 1/(2(1 − ε))."}
  question={"Rows 1–6 carry masses [.25, .15, .15, .15, .2, .1], and the fitted stump is wrong on rows 1 and 6. Find ε, α, the normalizer Z and the next distribution. Which row now carries the most mass?"}>
  <Prose>{"ε = .25 + .1 = .35, so α = ½ log(.65/.35) = ½ log(13/7) ≈ .309520 and Z = 2√(.35 × .65) ≈ .953939. Each wrong row's mass is multiplied by "}<TeX>{"e^{\\alpha}/Z=1/(2\\varepsilon)=1/.7"}</TeX>{" and each correct row's by "}<TeX>{"e^{-\\alpha}/Z=1/(2(1-\\varepsilon))=1/1.3"}</TeX>{". The next distribution is [5/14, 3/26, 3/26, 3/26, 2/13, 1/7] ≈ [.357143, .115385, .115385, .115385, .153846, .142857], which sums to one with exactly half the mass on rows 1 and 6. Row 1 carries the most. The half-and-half split holds for every 0 < ε < .5; it is a share of mass, not of rows."}</Prose>
</Exercise>

<Exercise title={"F. A bound with shrinking edges"} hint={"The sum of 1/k² over all k ≥ 2 is π²/6 − 1."}
  question={"Every round has edge γₜ = .3/(t + 1) for t ≥ 1. What value does the bound exp(−2Σγₜ²) approach as the rounds continue? Does it guarantee that training error reaches zero?"}>
  <Prose>{"Every edge is positive (the first is .15), but no positive constant lies below them all. "}<TeX>{"\\sum_{t\\ge1}\\gamma_t^2=.09\\,(\\pi^2/6-1)\\approx .058044"}</TeX>{", so the bound approaches exp(−.116088) ≈ .890397. An upper bound near .89 says nothing about convergence to zero; it does not prove that the actual training error fails to improve either."}</Prose>
</Exercise>

<Exercise title={"G. Repair an OOF row"} hint={"Exclude every row of the held fold."}
  question={"Eight rows have held folds {A, C}, {B, D}, {E, G}, {F, H}. A member predicts A after fitting on A, B, D, E, F, G, H. What is wrong, which rows are legal, and what shape is the completed matrix for three scalar-output members?"}>
  <Prose>{"A's target entered its own prediction. The fold's legal fit rows are B, D, E, F, G and H, excluding both A and C; fresh members fitted there predict both held rows. The completed matrix is 8 × 3. Fit the combiner on all eight completed rows and their targets, then refit the members on all eight rows for serving; their later "}<code>{"transform"}</code>{" values are not the saved OOF matrix."}</Prose>
</Exercise>

<Exercise title={"H. Time and entity ownership"} hint={"Separate entity, time and preprocessing permissions."}
  question={"A machine contributes hourly rows, and the task is a previously unseen machine next month. A shuffled row split holds some hours of every machine, and a scaler fitted on all rows comes before stacking. Identify the problems and propose an assessment boundary."}>
  <Prose>{"Sibling rows of each machine cross the fit/test boundary, later hours can shape earlier fits, and the scaler learns from evaluation features. Reserve later observations from machines absent from training as the outer test. Inside the outer training rows, build the meta predictions with the same entity, time and label-availability restrictions, and fit preprocessing only within each permitted fit. Early rows without a legal prediction stay out of the meta fit. The exact policy must match how new machines arrive; GroupKFold alone does not enforce time order."}</Prose>
</Exercise>

<Exercise title={"I. Calibration under an uneven law"} hint={"First find each member's two forecasts as the mass-weighted chance of the states it cannot tell apart. Then group the states by the mean's forecast."}
  question={"Two sensors each read low or high. The four states (low, low), (low, high), (high, low), (high, high) have masses .4, .1, .1, .4 and event chances .1, .5, .5, .9. Each member forecasts the event chance given its own reading. Find both members' forecasts, the equal mean's conditional event rates and all three expected Brier risks. Is the mean calibrated?"}>
  <Prose>{"A low reading covers (low, low) and (low, high): (.4 × .1 + .1 × .5)/.5 = .18. A high reading covers the other two: (.1 × .5 + .4 × .9)/.5 = .82. B has the same forecasts by symmetry, and both members are calibrated by construction. The mean forecasts .18 in (low, low), .5 in the two mixed states and .82 in (high, high). Its .5 group has event rate .5, but its .18 group has rate .1 and its .82 group rate .9: the mean is under-confident at both ends, so it is not calibrated."}</Prose>
  <Prose>{"Each member's expected Brier risk is 369/2500 = .1476, and the mean's is 1589/12500 = .12712. The mean has lower risk and is still uncalibrated, because the pointwise squared-loss identity and calibration answer different questions."}</Prose>
</Exercise>

<Exercise title={"J. Three members and a curved context"} hint={"Write the target's coefficient on each member as a function of z and look at its degree."}
  question={"Three members forecast A = 2, B = 6 and C = 4. The desired rule uses weights (1 − z)², 2z(1 − z) and z² for A, B and C. Compute it at z = .25. Can a linear combiner on the columns A, B, C, zA, zB, zC express this rule for every A, B, C and z? Which columns would it need?"}>
  <Prose>{"At z = .25 the weights are 9/16, 3/8 and 1/16, so the output is 1.125 + 2.25 + .25 = 29/8 = 3.625. The rule's coefficient on A is "}<TeX>{"(1-z)^2=1-2z+z^2"}</TeX>{", quadratic in z. Columns A and zA give a coefficient that is linear in z, so no fixed coefficients can match it for every z. Adding "}<TeX>{"z^2A,\\;z^2B,\\;z^2C"}</TeX>{" (equivalently the three products (1 − z)²A, z(1 − z)B and z²C) makes the rule exactly representable. A good fit on a sample where z varies little does not establish the relation for all z."}</Prose>
</Exercise>

<Exercise title={"K. Account for a larger stack"} hint={"Split 1450 rows into six folds as evenly as possible; count fold fits and full refits separately."}
  question={"Four members, six folds and 1450 training rows: give each fold's held count, the number of member fits, the rows read by fold fits and by full refits under a cost linear in rows, and the served collection. The members serve in 3, 7, 2 and 5 ms and the meta step in 1.5 ms; give the ideal sequential and parallel totals."}>
  <Prose>{"The held counts are 242, 242, 242, 242, 241, 241, so the fold fits train on 1208 or 1209 rows. There are 4 × 6 = 24 fold fits and 4 full refits. Fold fits read 4 × (4 × 1208 + 2 × 1209) = 29000 rows, which equals B·n·(K − 1) = 4 × 1450 × 5; refits read 4 × 1450 = 5800, for 34800 = B·n·K in total, plus the meta fit. The served collection is 4 full-refit members and 1 meta learner, not the 24 fold fits. Sequential serving takes 3 + 7 + 2 + 5 + 1.5 = 18.5 ms and ideal parallel members max(3, 7, 2, 5) + 1.5 = 8.5 ms; real overhead, batching and tail latency need measurement."}</Prose>
</Exercise>

<Exercise title={"L. Report a changed experiment"} hint={"Validation chooses the rule and the threshold before any test number is read."}
  question={"Rerun the circles comparison with seed 47, noise .26, the neighbour member removed from both ensembles and a missed event costing 6. Keep the split, validation selection and threshold rule. Report the selected rule, the baselines, the test losses and the action cost, and explain their limits."}>
  <Prose>{"Validation selects the stack, with log loss .519692 against the soft mean's .538213, the prior's .693147, the line's .693613 and the tree's 1.494110. On test the stack keeps the lowest log loss, .470703, and Brier score .145863; the soft mean has .505764, and the tree's accuracy .833333, equal to the stack's, sits beside a log loss of 1.866263 from confident errors. The line is barely better than the prior (test log loss .692937 against .693147)."}</Prose>
  <Prose>{"With a missed event costing 6, validation picks the low threshold .172550. On test it gives confusion [[4, 32], [1, 35]] and cost 32 + 6 × 1 = 38: almost every negative is acted on. That is what the validation rows supported under this cost, not a reason to choose another threshold after seeing the test set. One split and one cost do not establish a general ranking; state any new cost or split before looking at new test outcomes."}</Prose>
  <EnsembleCompleteProgram id="changed-protocol" />
</Exercise>

<Exercise title={"M. Align four classes with one missing"} hint={"Follow each class by name; decide what the missing class receives under the declared rule."}
  question={"A member fitted without the class copper returns order [blue, silver, amber] with probabilities [.5, .2, .3]. The combiner expects [amber, blue, silver, copper], and missing probability classes are declared to receive zero. What vector enters the combiner? What would the same rule mean if the member returned per-class margins instead?"}>
  <Prose>{"The aligned vector is [.3, .5, .2, 0]: amber's .3 moves to the first column, blue's .5 to the second, silver's .2 to the third, and copper gets the declared 0. It still sums to one. Adding [.5, .2, .3] by position would call blue mass amber and so on, and no row-sum check would notice. For margins there is no such rule: a margin of zero is a meaningful score, not “never seen”, so a missing class must be rejected."}</Prose>
</Exercise>

<Exercise title={"N. Project a four-coordinate vector"} hint={"Sort the coordinates; for each prefix j, the threshold is (sum of the first j coordinates − 1)/j."}
  question={"Project v = [.9, −.2, .5, .1] onto the four-member simplex. Compare the result with clip-and-normalize, including both squared distances from v."}>
  <Prose>{"Sorted, v is .9, .5, .1, −.2. The prefix thresholds are −.1, .2, about .166667 and .075; the first two coordinates exceed their thresholds and the third (.1 < .166667) does not, so two coordinates are active and τ = (.9 + .5 − 1)/2 = .2. The projection is [.7, 0, .3, 0], at squared distance .04 + .04 + .04 + .01 = .13. Clipping gives [.9, 0, .5, .1] and dividing by 1.5 gives [.6, 0, .333333, .066667], at squared distance ≈ .158889. Both are permitted; only the common-threshold point is closest."}</Prose>
</Exercise>

<Exercise title={"O. Find a feature-screening leak"} hint={"Ask which labels the screening step read, not only which rows fitted the coefficients."}
  question={"Ten rows are split into five folds. Before building OOF columns, an analyst keeps the 5 of 40 features most correlated with the target over all ten rows, then fits each fold's member coefficients only on its fit rows. Is the cell for held row 3 honest? Repair the procedure."}>
  <Prose>{"No. Row 3's target helped decide which features its own fold's member could use, so information about its answer reached its prediction even though the coefficient fit excluded it. Move the screening inside the fold: in each fold, compute the correlations on the fit rows only, keep that fold's top 5, fit the member and then predict the held rows. Different folds may keep different features. The same complete procedure, screening included, is what an outer assessment must enclose; a log of coefficient-fit rows alone misses this leak."}</Prose>
</Exercise>

<Exercise title={"P. A unit change behind a valid checksum"} hint={"A checksum and a schema check compare names, order and bytes; ask what they cannot see."}
  question={"A clinic starts reporting one feature in millimetres instead of micrometres. The feature names, their order and the saved bundle are unchanged, so the loader and checksum both pass. Is the served forecast still the fitted rule? How would you detect and repair the change?"}>
  <Prose>{"No. The saved scaler still expects micrometres, so the standardized value is off by a factor of 1000 and every member reads a different input than it was fitted on; nothing in the bundle has changed, so the checksum cannot notice. The schema must state units, and inputs need validation, such as range checks against the training distribution. Repair either by converting the new input back to micrometres before the saved scaler, which keeps the fitted rule, or by refitting and re-evaluating a new version on correctly unitized data. Old test metrics belong only to the old input definition."}</Prose>
</Exercise>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Ready to continue"}</H2>

<Prose>{"You can name each quantity a combination uses, trace the rows behind a fitted prediction, derive one combination or update, apply a complete saved rule to changed inputs, and tell a finite result from a guarantee. Next, "}<strong>{"Recommender Systems"}</strong>{" develops collaborative and content-based scores; their different available information makes combination worth investigating, with cold-start, time and entity boundaries kept explicit."}</Prose></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list=""><H2>{"Further learning"}</H2>

<Prose>{"Choose an alternative explanation that matches the point you want to revisit; these supplement the derivations and programs here."}</Prose>

<ul><li><a href={"https://youtu.be/pvZ3ZhlmDCE"}>{"Herman Kamper: Bagging"}</a>{", "}<a href={"https://youtu.be/Vixw2DOUGec"}>{"AdaBoost step by step"}</a>{" and "}<a href={"https://youtu.be/wbmuqXbUFGM"}>{"update details"}</a>{", with the "}<a href={"https://www.kamperh.com/data414/notes/17_ensemble_methods_notes.pdf"}>{"written ensemble notes"}</a>{": an instructor-led route through resampling and signed updates. Compare his signed coefficient with §6, then use §5's library paragraph for the SAMME convention."}</li><li><a href={"https://cs229.stanford.edu/extra-notes/boosting.pdf"}>{"John Duchi's CS229 boosting notes"}</a>{", §§1–3.1: a mathematical second route through exponential loss, a uniform weak edge and sorted stump fitting. Read after §§5–6."}</li><li><a href={"https://www.stat.cmu.edu/~cshalizi/sml/21/lectures/17/lecture-17.html"}>{"Cosma Shalizi's Model Averaging lecture"}</a>{": a written alternative on combining outputs, disagreement and the uncertainty of picking one best-looking fit. Read after §3."}</li></ul></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list=""><H2>{"Technical references"}</H2>

<ul><li><a href={"https://hastie.su.domains/ElemStatLearn/"}>{"Hastie, Tibshirani & Friedman, The Elements of Statistical Learning"}</a>{", §8.8 and §§16.1, 16.3.1: stacking, population versus estimated weights, ensemble generation and post-processing."}</li><li><a href={"https://www.stat.berkeley.edu/~breiman/bagging.pdf"}>{"Breiman, Bagging Predictors"}</a>{", introduction: bootstrap aggregation and the stability argument."}</li><li><a href={"https://proceedings.neurips.cc/paper_files/paper/1994/file/b8c37e33defde51cf91e1e03e51657da-Paper.pdf"}>{"Krogh & Vedelsby, Neural Network Ensembles, Cross Validation, and Active Learning"}</a>{", §2 and Figure 1: the squared-error and disagreement decomposition."}</li><li><a href={"https://www.schapire.net/papers/FreundSc99.pdf"}>{"Freund & Schapire, A Short Introduction to Boosting"}</a>{", the algorithm and training-error discussion; "}<a href={"https://www.schapire.net/papers/explaining-adaboost.pdf"}>{"Schapire, Explaining AdaBoost"}</a>{", the algorithm and margin discussion: signed updates, weak-edge conditions and the limits of generalization arguments."}</li><li><a href={"https://statistics.berkeley.edu/sites/default/files/tech-reports/367.pdf"}>{"Breiman, Stacked Regressions"}</a>{", §§1–2: honest level-one predictions and nonnegative least squares, with a later sum-to-one analysis."}</li><li><a href={"https://doi.org/10.1016/S0893-6080(05)80023-1"}>{"Wolpert, Stacked Generalization"}</a>{": the original paper on stacking."}</li><li><a href={"https://arxiv.org/pdf/0911.0460"}>{"Sill et al., Feature-Weighted Linear Stacking"}</a>{", §§2.1–2.2 and Figure 1: context-prediction products and their coefficient fit."}</li><li><a href={"https://jmlr.org/papers/v11/cawley10a.html"}>{"Cawley & Talbot, On Over-fitting in Model Selection"}</a>{", and the "}<a href={"https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html"}>{"official nested-CV example"}</a>{": selection and assessment need separate boundaries."}</li><li>{"scikit-learn "}<a href={"https://scikit-learn.org/stable/modules/ensemble.html"}>{"ensemble guide"}</a>{", "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html"}>{"StackingClassifier"}</a>{", "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html"}>{"VotingClassifier"}</a>{", "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html"}>{"cross_val_predict"}</a>{" and "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostClassifier.html"}>{"AdaBoostClassifier"}</a>{": output methods, column handling, cloning, partition coverage and discrete SAMME. The conventions stated here are those of version 1.9.1; later versions can change defaults."}</li><li><a href={"https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html"}>{"CalibratedClassifierCV"}</a>{" and "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.frozen.FrozenEstimator.html"}>{"FrozenEstimator"}</a>{": calibrating an already fitted whole rule on separate data, with the sigmoid convention explained in §10."}</li><li><a href={"https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic"}>{"UCI WDBC"}</a>{", "}<a href={"https://doi.org/10.24432/C5DW2B"}>{"DOI"}</a>{" and the supplied "}<code>{"DATA.md"}</code>{": the dataset's meaning, provenance and attribution, and the label conversion used here."}</li></ul>

<Prose>The complete programs and supporting downloads are collected below. Keep imported Python files in the same directory. The real-data comparison also needs its offline CSV, protocol file and data attribution.</Prose></section>
  </div></EnsembleServingProvider></EnsembleStackingProvider></EnsembleBoostingProvider></EnsembleBootstrapProvider></EnsembleCombinationProvider>;
}

export default {
  title: 'Ensemble Methods & Stacking',
  readTime: '~100 min read + 2–3 hours practice',
  hasIntegratedGuide: true,
  content: EnsembleEarlyContent
};
