import { H2, H3, Prose, Code, CodeBlock } from '../../components/content';
import { Math, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample.jsx';
import { Table } from '../../components/lesson-labs/AutomlShared.jsx';
import {
  AcquisitionLab, DeploymentLab, HalvingLab, MixtureLab, SearchReplayLab, SearchSpaceLab,
} from '../../components/lesson-labs/AutomlLabs.jsx';
import {
  ActivationCodeFigure, ArchitectureFigure, BilevelFigure, DartsCellFigure, EvidenceLoopFigure, HyperbandFigure,
  ObservedResultsFigure, PartitionFigure, SamplingFigure, ShapeFigure, SupernetFigure, candidateNames,
} from '../../components/lesson-labs/AutomlFigures.jsx';
import { automlExamples } from '../automl-examples.js';
import {
  estimatorFits, foldRows, inspection, majorityBaseline, provenance, roles, sourceRows, versions,
} from '../automl-data.js';
import {
  activationKernel, bilevelDerivatives, candidateSeries, countConfigurations, declaredCurves,
  declaredMixtureInputs, declaredResource, declaredSpace, expectedImprovement, halvingSchedule, hyperbandBrackets,
  mixtureState, networkBlocks, paretoAnalysis, portfolioAnalysis, replayPrefix, samplingMeasure,
} from '../automl-models.js';

/** Print a computed number with a typographic minus sign and no float dust.
 *
 * Note that this module imports the page's `Math` rendering component, which
 * shadows the global `Math` object. Nothing here may call `Math.log` and the
 * like; every such constant is computed in automl-models.js instead.
 */
const num = value => String(Number(value.toFixed(9))).replace('-', '−');

const development = roles.find(role => role.role === 'development');
const inspectionRole = roles.find(role => role.role === 'inspection');
const reservedRole = roles.find(role => role.role === 'reserved');
const selected = inspection.find(entry => entry.role === 'selected');
const baseline = inspection.find(entry => entry.role === 'declared_baseline');
const space = countConfigurations(declaredSpace);
const halving = halvingSchedule();
const brackets = hyperbandBrackets(9, 3);
const scalar = bilevelDerivatives({ w: 0, alpha: 0.2, xi: 0.1 });
const stationaryScalar = bilevelDerivatives({ w: 0.2, alpha: 0.2, xi: 0.1 });
const practiceScalar = bilevelDerivatives({ w: 0, alpha: 0.5, xi: 0.2, valTarget: 2 });
const mixture = mixtureState(declaredMixtureInputs);
const practiceMixture = mixtureState({
  operations: [
    { id: 'up', label: 'first operation', formula: 'o(x) = 3x', evaluate: x => 3 * x },
    { id: 'down', label: 'second operation', formula: 'o(x) = −x', evaluate: x => -x },
  ],
  active: ['up', 'down'], logits: [0, 0], x: 1, target: 0, step: 0,
});
const kernel = activationKernel(['110', '101']);
const singularKernel = activationKernel(['110', '110']);
const portfolio = portfolioAnalysis();
const pareto = paretoAnalysis();
const replayTwo = replayPrefix({ budget: 2 });
const replayThree = replayPrefix({ budget: 3 });
const replayFour = replayPrefix({ budget: 4 });
const familyMeasure = samplingMeasure(declaredSpace, 'family-uniform');
const configurationMeasure = samplingMeasure(declaredSpace, 'configuration-uniform');
const series = candidateSeries();
const sharedLine = sourceRows[String(series.sharedByTied[0])].line;

const headings = [
  '1. Begin with the experiment, before the optimizer',
  '2. A search space is a small language of valid experiments',
  '3. Decide how much evidence to buy for each candidate',
  '4. Neural architecture search, with the neural part explained locally',
  '5. A real search you can inspect end to end',
  '6. Turn search results into a useful learning system',
  '7. Deeper: differentiable search and cheaper architecture evidence',
  '8. Optional: translate the contract into maintained tools',
  '9. Practice: design, calculate, and diagnose',
  '10. Connections and other ways to learn',
];
const headingId = heading => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Program({ example, setupFile, children }) {
  return <section>
    <Prose><strong>Before running:</strong> {example.question}</Prose>
    <Prose>Install what it imports, then run it beside the data file:</Prose>
    <CodeBlock language="bash" filename={setupFile}>{example.setup}</CodeBlock>
    <RunnableExample example={example}>{children}</RunnableExample>
  </section>;
}
function OptionalProgram({ example, setupFile, children }) {
  return <section>
    <p className="lesson-note">Save as <Code>{example.file}</Code>, beside the previous files.</p>
    <CodeBlock language="bash" filename={setupFile}>{example.setup}</CodeBlock>
    <CodeBlock language="python" filename={example.file}>{example.code}</CodeBlock>
    {children}
  </section>;
}
function Practice({ title, question, hint, revealLabel = 'Show the explained solution', children }) {
  return <section className="am-practice">
    <H3>{title}</H3>
    <Prose>{question}</Prose>
    {hint && <details><summary>Get a hint</summary><Prose>{hint}</Prose></details>}
    <details><summary>{revealLabel}</summary>{children}</details>
  </section>;
}

const automlContent = {
  title: 'AutoML & Neural Architecture Search (NAS)',
  readTime: '~55 min first pass · ~105 min complete read + 60–90 min code and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot am-lesson">
    <LessonIntro prerequisites={<>A fitted pipeline, a cross-validation split and a held-out comparison, from <a href="/learn/path/full-curriculum/cross-validation-hyperparameter-tuning?module=classical-ml">Cross-Validation &amp; Hyperparameter Tuning</a>. Scaling from <a href="/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml">Feature Scaling, Encoding &amp; Imputation</a>, penalty strength from <a href="/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml">Regularization</a>, and the error-cost distinction from <a href="/learn/path/full-curriculum/imbalanced-learning-smote-cost-sensitive-learning?module=classical-ml">Imbalanced Learning</a>. <strong>No prior neural-network course is required:</strong> section 4 defines a unit, an activation, a layer and a parameter count before anything depends on them.</>} sections={headings.map(heading => [headingId(heading), heading.replace(/^\d+\. /, '')])}>
      You specify what counts as a valid candidate, how candidates will be judged, and how much work is allowed; a search procedure does the rest. You will build a conditional search space and count it correctly, decide what a cheap evaluation is worth, meet the neural machinery locally, then read a real {estimatorFits}-fit study on {provenance.rows.toLocaleString('en-US')} banknote measurements in which the winning network is perfect on its folds and three other candidates tie by making the same single mistake. Each investigation shows its result at once; change the quantity beneath its drawing and the drawing, readout and table follow.
    </LessonIntro>
    <Prose opening="route"><strong>First pass.</strong> Read sections 1–5 in order, including the small neural bridge in section 4, and try practices 1–6. You will build a valid search space, understand two ways to spend its budget, and interpret a real experiment. Section 6 turns the result into a workflow. <strong>Section 7 is a deeper branch</strong> on differentiable search and cheap architecture proxies; section 8 is optional library translation. You can stop after section 6 and be ready for the next topic.</Prose>

    <Prose>You have a dataset, several reasonable models, and an afternoon. A logistic model might work. A tree might need less preprocessing. A small neural network might capture a useful interaction. Each choice brings more choices: which columns to transform, how much to regularize, how large a model to fit, and when to stop trying alternatives.</Prose>
    <Prose><strong>Automated machine learning, or AutoML, organizes and carries out some of these experiments.</strong> You specify what counts as a valid candidate, how candidates will be judged, and how much work is allowed. A search procedure proposes candidates; an evaluator fits and scores them; a history of the results guides the next decision. Neural architecture search, or NAS, applies this idea to the structure of a neural network.</Prose>
    <Prose>The most useful question is not &ldquo;Can software find the best model?&rdquo; It is <strong>&ldquo;What decisions have I permitted it to make, and what evidence will justify its recommendation?&rdquo;</strong> That question connects everything you have just learned about preprocessing, validation, regularization, feature selection, and imbalanced learning.</Prose>

    <H2>{headings[0]}</H2>
    <Prose>Imagine an inspection system that assigns class 0 or class 1 to a measured object. An AutoML system can optimize classification accuracy if that is the criterion you give it. It cannot infer that missing one kind of object costs twelve times as much as reviewing another. The <a href="/learn/path/full-curriculum/imbalanced-learning-smote-cost-sensitive-learning?module=classical-ml">previous lesson on imbalanced learning</a> explained why that distinction can change both the model and the decision threshold.</Prose>
    <Prose>Write the following contract before examining search results:</Prose>
    <Table caption="The experiment contract for this lesson's study, fixed before any candidate is fitted" headings={['Decision', "A concrete answer for this lesson's study"]} rows={[
      ['Prediction task', "Predict the dataset's numeric class, 0 or 1, from a banknote feature vector."],
      ['Evidence available at prediction time', 'Four numeric image descriptors.'],
      ['Candidate choices', `${space.total} declared preprocessing and model configurations.`],
      ['Selection criterion', `Highest arithmetic mean of ${foldRows.length} validation-fold accuracies.`],
      ['Separation rule', 'Identical feature vectors stay in the same data role and CV fold.'],
      ['Work allowance', `${foldRows.length} fits per candidate, then two declared refits.`],
      ['Final comparison', 'Selected candidate versus a predeclared logistic baseline on a separate inspection partition.'],
      ['Protected evidence', 'A further reserved partition receives no predictions.'],
    ]} />
    <Prose>Accuracy is a declared educational objective here, not a claim that all real authentication mistakes have equal consequences. A deployment contract would also specify the consequences of errors, acceptable latency, expected data sources, and what happens when the input is unsuitable.</Prose>
    <Prose>Which evidence is allowed to change the next candidate the search proposes, and which evidence must stay out of that loop? The drawing traces one candidate from proposal to the final comparison.</Prose>
    <EvidenceLoopFigure />
    <Prose>Start at the top. A proposed configuration is fitted as a whole pipeline, scaler included, on one fold&rsquo;s fitting rows, then scored on that fold&rsquo;s validation rows. The accuracy goes into the search history, and the dashed amber arrow carries it back to the proposer. Those four blue stages form the selection loop: anything inside it may change what is tried next. When the search stops, one selection leaves the loop. It is refitted on all {development.rows} development rows, and only then does the inspection partition see predictions, once. The reserved rows at the bottom have no arrow at all. The numbers are this lesson&rsquo;s study, introduced in section 5; they are not a universal split ratio.</Prose>

    <H3>What is being optimized?</H3>
    <Prose>A <em>configuration</em> describes choices made outside ordinary model fitting: a model family, preprocessing steps, regularization strength, or hidden-layer widths. Model fitting then estimates the numerical parameters for that configuration. For logistic regression, the regularization strength belongs to the configuration; the fitted coefficients are model parameters.</Prose>
    <Prose>Let <Math>{'\\lambda'}</Math> describe a valid configuration and <Math>{'\\mathcal A_\\lambda'}</Math> its complete fitting procedure. Write the loss of fold <Math>{'k'}</Math> as <Math>{'\\ell_k'}</Math>. A cross-validation objective to minimize is</Prose>
    <MathBlock>{'\\begin{gathered}\\ell_k=L\\!\\left(\\mathcal A_\\lambda(D_{-k}),D_k\\right),\\\\[6pt]\\hat f(\\lambda)=\\frac1K\\sum_{k=1}^{K}\\ell_k.\\end{gathered}'}</MathBlock>
    <Prose>Here <Math>{'D_{-k}'}</Math> contains the fitting rows for fold <Math>{'k'}</Math>, <Math>{'D_k'}</Math> contains that fold&rsquo;s validation rows, and <Math>{'L'}</Math> measures prediction error. For accuracy, use <Math>{'L=1-\\text{accuracy}'}</Math>. The selected configuration minimizes this estimated error within the permitted space. This problem is often called <em>combined algorithm selection and hyperparameter optimization</em>, abbreviated <strong>CASH</strong>. It does not require any particular optimizer.</Prose>
    <Prose>The hat on <Math>{'\\hat f'}</Math> matters. It is an estimate influenced by the dataset, split, random seed, and fitting procedure. Searching more configurations can improve the best observed validation score while exploiting more of that estimate&rsquo;s noise. A separate assessment evaluates the selected procedure; it is not another search surface. The <a href="/learn/path/full-curriculum/cross-validation-hyperparameter-tuning?module=classical-ml">cross-validation lesson</a> develops nested evaluation when you need to assess the whole selection procedure across outer folds.</Prose>
    <Prose>For unequal fold sizes, an unweighted mean of fold accuracies and accuracy pooled over all out-of-fold predictions differ slightly. Either may be a deliberate objective. State which one determines selection, and use the same rule for every candidate. Our experiment reports both and selects by the mean of fold accuracies.</Prose>

    <H3>The boundary contains preprocessing too</H3>
    <Prose>&ldquo;I only used the validation labels at the end&rdquo; is insufficient. Fitting a scaler, imputer, feature selector, or learned encoder on all rows can let validation information in before any score is computed. The fitting procedure <Math>{'\\mathcal A_\\lambda'}</Math> includes these operations. In each fold, fit the complete pipeline on that fold&rsquo;s fitting rows, then transform its validation rows using the fitted objects.</Prose>
    <Prose>If observations share an object, patient, account, experimental run, or exact duplicated feature vector, an ordinary row split may put closely related evidence on both sides. Group according to the deployment question. Chronological forecasting needs a time-respecting design. AutoML can execute such a design; selecting the right design remains part of the scientific problem.</Prose>

    <H2>{headings[1]}</H2>
    <Prose>Suppose a form asks for a model family, tree depth, neighbor count, and neural-network width. Most combinations make no sense. A logistic model has no tree depth. A one-layer network has no second-layer width. A good search space encodes those dependencies rather than evaluating an enormous table of meaningless combinations.</Prose>
    <Prose>Our study&rsquo;s search space is the tree below. When you add one value to one branch, how many configurations does the space gain, and why that many? Choose an edit beneath the tree and apply it.</Prose>
    <SearchSpaceLab />
    <Prose>Read the tree from its root. The root makes one choice, a family, so its four branches are alternatives and their counts add. Inside a branch every listed setting is active at the same time, so its options multiply: logistic regression has two preprocessing options and two values of <Math>{'C'}</Math>, giving <Math>{'2\\times2=4'}</Math>. A setting a family does not use is simply not drawn under it: there is no tree depth under logistic regression. Settings fixed by the grammar, such as the network&rsquo;s tanh activation, are drawn with their single value and contribute a factor of 1. Altogether there are <Math>{'2\\times2+2+1\\times2+1\\times1\\times3=11'}</Math> configurations. Multiplying every option count together would treat inactive choices as real and count configurations that do not exist.</Prose>
    <Prose>This grammar also documents a limitation. Our search cannot discover an SVM, a different feature extraction method, or a network with three hidden layers. Even exhaustive search is exhaustive only within its specified language.</Prose>

    <H3>The sampling rule expresses a preference</H3>
    <Prose>For {space.total} inexpensive configurations, enumeration is transparent. Larger spaces often use random sampling. That still requires a distribution.</Prose>
    <Prose>Suppose a positive regularization parameter spans <Math>{'10^{-4}'}</Math> to <Math>{'10^{2}'}</Math>. Sampling its numeric value uniformly allocates almost all probability to the largest decades. Sampling</Prose>
    <MathBlock>{'\\begin{gathered}u\\sim\\operatorname{Uniform}(-4,2),\\\\[4pt]\\lambda=10^u\\end{gathered}'}</MathBlock>
    <Prose>gives each decade equal probability. This is useful when ratios, rather than equal absolute increments, express comparable changes. It is a modeling choice, not a rule for every parameter: integer depths and probabilities often need other distributions.</Prose>
    <Prose>The family selection rule matters too. Do two reasonable ways of sampling the same {space.total} configurations give each family the same share of trials? The bands below answer for our tree.</Prose>
    <SamplingFigure />
    <Prose>Each band&rsquo;s width is the probability a single trial lands in that family. Uniformly choosing one of {familyMeasure.bands.length} families and then a valid setting gives each family {familyMeasure.bands[0].fraction} of the trials. Uniformly choosing one of the {space.total} configurations gives logistic regression {configurationMeasure.bands[0].fraction} of the trials and a tree {configurationMeasure.bands[1].fraction}, because logistic regression simply has more configurations. Neither is &ldquo;unbiased&rdquo; without specifying the intended reference measure.</Prose>

    <H3>Learning where to try next</H3>
    <Prose>Random search ignores observed scores when proposing the next configuration. <strong>Bayesian optimization</strong> builds a predictive model, called a <em>surrogate</em>, of the objective and uses that model to choose an evaluation. Its uncertainty describes uncertainty about a candidate&rsquo;s objective under its assumptions; it is not the candidate classifier&rsquo;s probability for an individual example.</Prose>
    <Prose>A common acquisition rule is <strong>expected improvement</strong>. If the best observed loss is <Math>{'b'}</Math> and a surrogate treats a candidate&rsquo;s unknown loss <Math>{'F'}</Math> as random, improvement is <Math>{'\\max(b-F,0)'}</Math>. The acquisition value is</Prose>
    <MathBlock>{'\\operatorname{EI}=\\mathbb E[\\max(b-F,0)].'}</MathBlock>
    <Prose>Consider a constructed surrogate with <Math>{'b=0.4'}</Math>:</Prose>
    <Table caption="A constructed surrogate comparison. These are surrogate predictions about an unknown objective, not observed losses." headings={['Candidate', 'Predicted mean loss', 'Predicted standard deviation', 'Expected improvement']} rows={[
      ['A', '0.35', '0.02', num(expectedImprovement(0.4, 0.35, 0.02))],
      ['B', '0.40', '0.20', num(expectedImprovement(0.4, 0.40, 0.20))],
      ['C', '0.50', '0', num(expectedImprovement(0.4, 0.50, 0))],
    ]} />
    <Prose>B has a worse predicted mean than A but a larger expected improvement: its uncertain lower-loss possibilities compensate for its other possibilities under this acquisition rule. This is a specific exploration decision, not a promise that B will actually perform better. What, exactly, is B&rsquo;s uncertainty buying? Move B&rsquo;s mean and deviation below the drawing and watch the shaded region left of the incumbent.</Prose>
    <AcquisitionLab />
    <Prose>Each row is one candidate on a shared loss axis. The curve is its predictive density; the amber region is that density multiplied by the improvement <Math>{'b-f'}</Math> it would buy, which is exactly the quantity whose integral is EI. A and B are drawn with one common scale for that product, so their amber areas compare directly. C is a point mass at 0.5: its loss is known, lies above <Math>{'b'}</Math>, and buys nothing. Shrink B&rsquo;s deviation to 0 and B becomes a point mass at its mean too: with a mean no better than <Math>{'b'}</Math>, its expected improvement falls to 0.</Prose>
    <Prose>For a Gaussian surrogate prediction <Math>{'F\\sim\\mathcal N(\\mu,\\sigma^2)'}</Math>, write <Math>{'z=(b-\\mu)/\\sigma'}</Math>. Let <Math>{'\\Phi(z)'}</Math> be the probability that a standard normal variable is at most <Math>{'z'}</Math>, and <Math>{'\\phi(z)=e^{-z^2/2}/\\sqrt{2\\pi}'}</Math> its density. Integrating <Math>{'(b-f)'}</Math> over the part of the density below <Math>{'b'}</Math> gives</Prose>
    <MathBlock>{'\\begin{gathered}\\operatorname{EI}=(b-\\mu)\\Phi(z)+\\sigma\\phi(z),\\\\[4pt]\\sigma>0.\\end{gathered}'}</MathBlock>
    <Prose>The first term measures mean advantage weighted by the probability of improvement; the second accounts for uncertainty in the lower tail. When <Math>{'\\sigma=0'}</Math>, use <Math>{'\\max(b-\\mu,0)'}</Math>. Real classification losses are bounded, so a Gaussian predictive approximation can place some probability outside their physical range. The example exposes the decision calculation without asserting that this approximation is always appropriate.</Prose>
    <Prose>Gaussian processes are one possible surrogate, developed <a href="/learn/path/full-curriculum/gaussian-processes-gp?module=classical-ml">later in this module</a>. Tree-based surrogates and density-estimation approaches also support search. Conditional spaces require an appropriate representation of inactive parameters; Gaussian processes are not inherently forbidden from such spaces. Random search, evolutionary methods, and sequential surrogates should be compared using the same space, resources, and evaluation protocol. An optimizer cannot rescue a search space that excludes useful solutions.</Prose>

    <H2>{headings[2]}</H2>
    <Prose>Evaluating a configuration is often more expensive than proposing it. For <Math>{'n'}</Math> candidates and <Math>{'K'}</Math> folds, ordinary CV requires <Math>{'nK'}</Math> estimator fits, before final refits. Fits can have very different costs. A count of candidates is not a wall-clock budget; concurrent workers also change wall time without eliminating computational work.</Prose>
    <Prose>An evaluator can use a cheaper approximation, or <strong>lower fidelity</strong>, such as fewer training epochs, fewer fitting examples, or a smaller input resolution. Its usefulness depends on whether it preserves enough information about the expensive target evaluation.</Prose>

    <H3>Successive halving: spend more on survivors</H3>
    <Prose>Here is a fully specified constructed example. Nine candidates begin with one resource unit each. Keep the best third, increase their resource to three units, keep the best third again, and increase the survivor to nine units. Lower loss is better.</Prose>
    <Table caption="Nine constructed candidates on a three-rung resource ladder. Losses are constructed; the units are constructed resource units, not seconds." headings={['Candidate', ...declaredResource.map(unit => `Loss at ${unit} unit${unit === 1 ? '' : 's'}`)]} rows={declaredCurves.map(curve => [
      curve.id, ...curve.losses.map(loss => num(loss)),
    ])} />
    <Prose>At the first rung, {halving.rungs[0].survivors.join(', ')} survive. At the second, {halving.rungs[1].survivors.join(', ')} survives. The selected candidate finishes at {num(halving.selectedFinalLoss)}. {halving.counterfactualId} would have reached {num(halving.counterfactualFinalLoss)}, but its slow start eliminated it before that evidence was purchased.</Prose>
    <Prose>If each rung restarts training, work is <Math>{'9(1)+3(3)+1(9)=27'}</Math> units. If training can genuinely resume from saved state, incremental work is <Math>{'9(1)+3(3-1)+1(9-3)=21'}</Math>. Fitting all nine at full resource would cost {halving.work.allFull} units under this equal-unit-cost construction. Resume is a property of the actual training procedure and state, not something any estimator&rsquo;s similarly named option guarantees.</Prose>
    <Prose>How good does D&rsquo;s first measurement have to be for D to survive? Move D&rsquo;s loss at one unit below the plot, and switch the work accounting to see what each schedule costs.</Prose>
    <HalvingLab />
    <Prose>Each line is a candidate&rsquo;s loss as resource grows. Solid segments are measurements the schedule bought; dashed segments are values it never bought, shown only so the cost of an early cut is visible. The amber ticks mark the cut at each rung. At the default, D&rsquo;s first loss of 0.14 lands just on the wrong side of the cut, so its later 0.02 is never seen. Lower it to 0.13 and it ties C; the declared identifier order keeps C, the letter that comes first, and D still goes. At 0.12 D survives, wins the second rung with 0.07 and finishes at 0.02. The bars beneath compare this schedule&rsquo;s work with fitting all nine at full resource.</Prose>
    <Prose>Hyperband repeats this resource-allocation idea across several <em>brackets</em>. Some brackets start many candidates cheaply; others start fewer candidates with more evidence before elimination. This hedges the breadth-versus-depth choice. It does not make every early ranking reliable. How are the brackets laid out for a maximum resource <Math>{'R=9'}</Math> and elimination factor <Math>{'\\eta=3'}</Math>?</Prose>
    <HyperbandFigure />
    <Prose>Each column is one bracket, and each cluster of dots is the candidates evaluated at that resource. Bracket <Math>{'s=2'}</Math> is the successive halving you just traced: 9 at 1 unit, 3 at 3, 1 at 9. Bracket <Math>{'s=1'}</Math> starts 5 candidates at 3 units and keeps <Math>{'\\lfloor 5/3\\rfloor=1'}</Math>. Bracket <Math>{'s=0'}</Math> simply fits 3 candidates at full resource. The floor and ceiling rounding is why the starting counts are not exact powers of three and why the budgets are only roughly equal: restart work is {brackets.brackets.map(bracket => bracket.restartWork).join(', ')}, {brackets.totalRestartWork} in all. Each bracket starts a different set of candidates, so that total is not comparable with one fixed set of nine fitted at full resource. The <a href="https://www.jmlr.org/papers/volume18/16-558/16-558.pdf">Hyperband algorithm and analysis</a> and <a href="https://homes.cs.washington.edu/~jamieson/hyperband.html">Kevin Jamieson&rsquo;s worked bracket table</a> make those two loops explicit.</Prose>

    <H3>A cheaper measurement can change the question</H3>
    <Prose>A model that is best after one epoch need not be best after fifty. A small-data winner may not be best with all fitting data. A reduced image resolution can remove the very feature that distinguishes two architectures. Weight sharing, introduced in section 7, changes how candidate weights are obtained rather than merely shortening an otherwise identical fit.</Prose>
    <Prose>Before adopting a proxy, compare it with the intended evaluation on a declared set of candidates. Inspect ranking changes and the actual promising region, not just one overall correlation. Save sufficient final evaluations to detect slow starters or proxy-specific advantages. There is no universal correlation threshold or fixed fraction of budget that makes every proxy safe.</Prose>
    <Prose>A budget is therefore an evidence policy. It should state candidate counts or stopping rules, resource per evaluation, repeated seeds where justified, concurrency, and what work is set aside for evaluating selected candidates. Keep failed and interrupted trials in the trial log as well as successful ones. A failed fit is useful diagnostic evidence; it is not a secretly excellent score or a reason to hide that part of the search space.</Prose>

    <H2>{headings[3]}</H2>
    <Prose>A neural network composes parameterized transformations. Start with a single unit. It multiplies input values by learned weights, adds a learned bias, and applies an activation function:</Prose>
    <MathBlock>{'h=\\tanh(w_1x_1+\\cdots+w_dx_d+b).'}</MathBlock>
    <Prose>The function <Math>{'\\tanh'}</Math> bends and bounds the weighted sum. A layer contains several such units. The next layer receives their outputs. In binary classification, a final sigmoid transforms a final weighted sum into a number between zero and one; a classification threshold converts that number into a class decision. The trained number is not automatically calibrated just because it lies in that interval.</Prose>
    <Prose>Without nonlinear activations, composing affine layers would still give an affine transformation. A nonlinear hidden layer allows the model to represent interactions and curved boundaries that a single linear score cannot. The later deep-learning module develops training and representation in depth; this is enough machinery to understand what our small search changes.</Prose>

    <H3>Weights and architecture are different decisions</H3>
    <Prose>An architecture says which layers and connections exist and how large their intermediate representations are. Training estimates the weights within that structure. Choosing eight hidden units instead of sixteen changes the structure; changing one fitted connection weight does not. Which weights exist for each of the three architectures our study searches? Choose one beneath the drawing.</Prose>
    <ArchitectureFigure />
    <Prose>Each circle is a unit and each line a weight. Every unit in one column connects to every unit in the next, so a block between columns of widths <Math>{'a'}</Math> and <Math>{'c'}</Math> holds <Math>{'a\\times c'}</Math> weights. The square at the bottom of a column is a constant 1; its lines to the next column are the biases, one per receiving unit. That is where the &ldquo;+1&rdquo; in each block comes from. For four input features, a hidden layer of width <Math>{'h'}</Math>, and one output:</Prose>
    <MathBlock>{'\\begin{gathered}\\text{parameter count}\\\\[4pt]=(4+1)h+(h+1)=6h+1.\\end{gathered}'}</MathBlock>
    <Prose>Width eight gives {networkBlocks(4, [8]).total} parameters; width sixteen gives {networkBlocks(4, [16]).total}. Two hidden layers of widths eight and eight give</Prose>
    <MathBlock>{'\\begin{gathered}(4+1)8+(8+1)8\\\\[4pt]+(8+1)1=121.\\end{gathered}'}</MathBlock>
    <Prose>Searching these three structures is a small, legitimate NAS experiment. It is deliberately restricted: the activation, fitting algorithm, and regularization are fixed. A larger NAS space might include convolutional operations, skip connections, or repeated cells, but each additional choice requires a valid shape rule and an evaluation budget.</Prose>

    <H3>A graph must also be executable</H3>
    <Prose>Think of a more general architecture as a directed acyclic computation graph. A node stores an intermediate tensor; an edge applies an operation. Two paths can be added only if their output shapes agree, or if an explicit projection makes them agree. Concatenation joins selected dimensions and changes the downstream shape. An identity edge preserves its input; a zero edge contributes a zero tensor of the required shape. Suppose two branches produce a batch of <Math>{'B'}</Math> examples with 8 features and with 12 features. What can they be combined into?</Prose>
    <ShapeFigure />
    <Prose>Each slab is a batch, one row per example and one cell per feature; three example rows are drawn. Entrywise addition pairs feature 1 with feature 1, and so on, so the last four columns of the wider branch have no partner and the sum is not defined. Concatenation places the two lists side by side and produces <Math>{'B\\times20'}</Math>: the next layer receives twenty values per example. A learned projection <Math>{'P'}</Math> maps 12 features to 8, with <Math>{'12\\times8+8=104'}</Math> parameters, after which entrywise addition is valid and the result is <Math>{'B\\times8'}</Math>. These are different executable candidates, not interchangeable fixes to a drawing. Concatenation preserves both feature lists, while addition combines aligned entries; learning a projection adds computation and parameters. The evaluator must train the graph that the search description actually defines.</Prose>
    <Prose>NAS therefore has three separable components:</Prose>
    <Table caption="The three separable components of any NAS method" headings={['Component', 'The question it answers', 'Our small study']} rows={[
      ['Search space', 'Which executable architectures are allowed?', 'Three fixed hidden-width patterns.'],
      ['Search strategy', 'Which candidate is evaluated next?', `All three are included in a declared ${space.total}-candidate study.`],
      ['Performance estimation', 'How is a candidate judged?', `${foldRows.length} group-respecting folds, independently fitted weights.`],
    ]} />
    <Prose>Swapping an evolutionary proposer for a Bayesian proposer changes the second component. Using a shared-weight supernetwork changes the third. Claims about &ldquo;a better NAS method&rdquo; need to say which components changed.</Prose>

    <H2>{headings[4]}</H2>
    <Prose>The <a href={provenance.page}>UCI Banknote Authentication dataset</a>, attributed to {provenance.author}, provides four numerical image descriptors and a binary class for {provenance.rows.toLocaleString('en-US')} rows. The descriptors are variance, skewness, kurtosis (spelled &ldquo;curtosis&rdquo; in the source), and entropy of image-derived measurements. We keep the dataset&rsquo;s class labels 0 and 1; its documentation does not say which numeric label means genuine or forged. This page serves its own <a href={provenance.file} download>copy of the file</a>, byte for byte, {provenance.bytes.toLocaleString('en-US')} bytes, SHA-256 <Code>{provenance.sha256}</Code>, licensed <a href={provenance.licenseUrl}>{provenance.license}</a>, beside its <a href={provenance.attribution}>attribution</a>.</Prose>
    <Prose>The source contains <strong>{provenance.uniqueGroups.toLocaleString('en-US')} unique feature vectors</strong>. {provenance.repeatedGroups} vectors occur repeatedly, accounting for {provenance.repeatedExtraRows} additional rows. All identical vectors have matching class labels. We keep every row and keep identical vectors together during splitting. That prevents exact-feature copies from appearing on opposite sides of a boundary. It does not establish physical banknote identity: the source provides no specimen or capture-session identifiers with which to evaluate independence at that level.</Prose>
    <Prose>How are the {provenance.rows.toLocaleString('en-US')} rows divided among the roles of the evidence loop?</Prose>
    <PartitionFigure />
    <Prose>The top bar is the whole file, divided by group into the three roles of section 1&rsquo;s drawing, in the same colours. The development segment is enlarged beneath it into the three validation folds: each candidate is scored on fold 1 after fitting on folds 2 and 3, and so on round. The reserved segment has no arrow because nothing ever predicts it.</Prose>
    <Table caption="The three fixed data roles. Groups, not rows, are partitioned, so row counts are not round numbers." headings={['Role', 'Unique feature groups', 'Rows', 'Class-1 rows', 'Use']} rows={roles.map(role => [
      role.role.charAt(0).toUpperCase() + role.role.slice(1),
      role.groups.toLocaleString('en-US'), String(role.rows), String(role.positives), role.use,
    ])} />
    <Prose>These are group-stratified partitions: stratification uses one class label per unique feature group. Because group sizes vary, row-level class proportions and fold sizes need not be identical. Keeping duplicate groups intact takes priority over forcing exact row counts.</Prose>

    <H3>Run the complete bounded study</H3>
    <Prose>Save the openly licensed source file as <Code>banknote-data.csv</Code> beside the program below. It contains five comma-separated values per row and no header. The <a href={provenance.download}>dataset download</a> contains <Code>{provenance.member}</Code>; renaming that file changes no data.</Prose>
    <Prose>The program ran with Python {versions.python}, NumPy {versions.numpy}, SciPy 1.18.1, and scikit-learn {versions.scikitLearn}. Version changes can alter optimizer stopping behavior or floating-point details.</Prose>
    <Program example={automlExamples.banknoteSearch} setupFile="run-banknote-search.sh">
      <Prose>Every candidate sees the same {foldRows.length} validation groups, of {foldRows.join(', ')} rows. <Code>clone</Code> creates a fresh estimator for each fit. A pipeline refits its scaler inside the fold. No scaling operation runs on all development rows before CV. The selected model is then refitted on all development rows, which is appropriate after the configuration is fixed. The output names each candidate by a short key that the programme builds: <Code>logistic-standard-c0.1</Code> is logistic regression on scaled features with <Math>{'C=0.1'}</Math>, <Code>tree-depth2</Code> is a tree of depth 2, <Code>neighbors-standard-k3</Code> is neighbors with <Math>{'k=3'}</Math>, and <Code>mlp-tanh-8x8</Code> is the network with two hidden layers of width 8. <Code>declared_baseline</Code> is the baseline fixed before the search, scaled logistic regression with <Math>{'C=1'}</Math>. The drawings below use the spelled-out names.</Prose>
    </Program>

    <H3>What actually happened</H3>
    <Prose>There were {series.rows.length * foldRows.length} fold fits and two final refits: <strong>{estimatorFits} estimator fits</strong>. No fit printed a warning. How close are the eleven candidates, and how much do their folds disagree?</Prose>
    <ObservedResultsFigure />
    <Prose>Each row is one candidate. Its three grey dots are the fold accuracies and its ring is their mean, the quantity selection uses; the axis starts at 0.85, not 0, so that the close region is visible. The width-16 network, ringed in amber, wins the declared criterion with a mean of exactly 1: it is the only candidate with no out-of-fold mistake at all. Three others, {series.tiedRunnersUp.map(row => candidateNames[row.index]).join(', ')}, tie at {num(series.runnerUpMean)}. They tie because each misses exactly one development row, and it is <strong>the same row</strong>, file line {sharedLine}. Three near-perfect models sharing a single error are not three independent pieces of evidence, which is worth remembering before averaging them into an ensemble. Choose a candidate beneath the drawing to list its mistakes.</Prose>
    <Prose>On the separate {inspectionRole.rows}-row inspection partition, the width-16 network classifies {selected.correct} rows correctly. The predeclared standardized logistic baseline with <Math>{'C=1'}</Math> classifies {baseline.correct} correctly. Its confusion matrix, with true classes as rows and predicted classes as columns, is <Math>{`\\begin{bmatrix}${baseline.confusion[0].join('&')}\\\\${baseline.confusion[1].join('&')}\\end{bmatrix}`}</Math>; the selected network&rsquo;s is <Math>{`\\begin{bmatrix}${selected.confusion[0].join('&')}\\\\${selected.confusion[1].join('&')}\\end{bmatrix}`}</Math>. Always predicting the development majority class {majorityBaseline.predictedClass} would classify {majorityBaseline.correct} of {majorityBaseline.rows} inspection rows correctly. Only these two procedures were ever scored on the inspection rows.</Prose>
    <Prose>Three observations deserve explanation:</Prose>
    <ul>
      <li><strong>More layers did not win.</strong> The two-hidden-layer model has more parameters than the width-16 model but makes one out-of-fold error. This small result does not establish a universal advantage for shallow networks; it shows why architecture size is a choice to evaluate.</li>
      <li><strong>Scaling did not improve every fixed logistic configuration.</strong> At a fixed <Math>{'C'}</Math>, changing feature scales changes the relationship between a coefficient penalty and effects in the features&rsquo; own units. It also affects numerical conditioning. The search is comparing complete procedures, not testing a theorem that preprocessing always helps. The <a href="/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml">regularization lesson</a> explains this geometry.</li>
      <li><strong>A simple competing family was already strong.</strong> Three-neighbor classification and the smaller networks each make one out-of-fold error. Searching only neural networks would conceal that context.</li>
    </ul>
    <Prose>A perfect finite score establishes less than it seems to. The {inspectionRole.rows} rows do not cover other currencies, capture devices, adversarial counterfeits, or future distribution shifts. Exact-feature grouping removes one identifiable leakage route; it does not prove independence of every physical specimen. No confidence interval calculated under independent Bernoulli trials can repair missing specimen identities. The experiment establishes a reproducible comparison on this declared source and partition, with a further {reservedRole.rows} reserved rows still unscored.</Prose>

    <H3>Replay a budget without pretending to run another optimizer</H3>
    <Prose>The candidate table can be revealed in a fixed random order, generated with seed 75. With two candidates revealed, {candidateNames[replayTwo.recommended]} is recommended. With three, {candidateNames[replayThree.recommended]} ties its score and wins the predeclared registry-order tie rule, because the registry lists it before that network: the best score stays at {num(replayThree.best)} even though the recommended model changes. With four, {candidateNames[replayFour.recommended]} becomes the winner at {num(replayFour.best)}. When a newly revealed candidate arrives, does it raise the best score, move the recommendation, both, or neither? Change the number revealed below the drawing.</Prose>
    <SearchReplayLab />
    <Prose>The horizontal axis is reveal position, not time or quality. Each blue dot is a revealed candidate&rsquo;s mean fold accuracy; scores below 0.99 sit on the floor row so the close finish above 0.99 stays readable. The amber step line is the best score so far and the amber ring marks the recommendation. A flat step with a moving ring is a tie decided by the registry rule.</Prose>
    <Prose>This is a replay of a fully evaluated finite table. It is not a measured comparison between random search and Bayesian optimization, and it does not erase the {estimatorFits} fits used to construct the evidence. The inspection outcomes stay outside the replay. At budget 3 the replay recommends {candidateNames[replayThree.recommended]}, but the width-16 network&rsquo;s {selected.correct}-of-{selected.rows} inspection result belongs to the procedure the <em>complete</em> search selected and then refitted on all {development.rows} development rows. The budget-3 recommendation was never refitted or scored on the inspection rows, so borrowing that number would report a development selection and an independent assessment as if they came from the same experiment.</Prose>

    <H2>{headings[5]}</H2>
    <H3>Search, combine, and transfer are different operations</H3>
    <Prose>Selecting the best observed single candidate is only one use of a search history. An ensemble can combine predictions from several fitted models. Diversity matters: averaging two models with identical errors adds little; complementary errors can help. The combination itself must be learned and assessed with appropriate data separation. Our own study gives a caution here: three of the strongest candidates make <em>the same</em> single out-of-fold mistake, at file line {sharedLine}.</Prose>
    <Prose>In a weighted average of class-1 probabilities,</Prose>
    <MathBlock>{'\\begin{gathered}\\hat p(x)=\\sum_m a_m\\hat p_m(x),\\\\[4pt]a_m\\ge0,\\quad\\sum_m a_m=1,\\end{gathered}'}</MathBlock>
    <Prose>the weights are another learned choice. Greedy ensemble selection can repeatedly add the candidate that improves the current combination; selection with replacement gives a model extra weight through repeated inclusion. Stacking instead trains a second-level predictor on candidate outputs, normally using out-of-fold predictions for its training inputs. These are distinct procedures. The auto-sklearn chapter of the <a href="https://automl.org/book/">AutoML book</a> describes greedy ensemble selection, so &ldquo;take the top few and stack them&rdquo; is not an accurate description of that method.</Prose>
    <Prose>Out-of-fold prediction prevents each row&rsquo;s base prediction from coming from a base model fitted on that same row. It does not magically protect every subsequent search decision. If you repeatedly choose ensembles using the same out-of-fold predictions, they have become selection evidence. Keep an assessment boundary for the complete system.</Prose>
    <Prose><strong>Meta-learning</strong> uses experience from previous tasks to guide another task. It may suggest configurations, learn which task characteristics predict useful choices, or transfer fitted representations. A <em>portfolio</em> is a small collection of configurations selected to cover different tasks well.</Prose>
    <Prose>Consider constructed losses for three configurations on two old tasks:</Prose>
    <Table caption="A constructed portfolio matrix. These losses are invented to expose complementarity; they are not measurements." headings={['Configuration', 'Old task 1', 'Old task 2', 'Mean']} rows={portfolio.ids.map((id, index) => [
      id, num(portfolio.oldTaskLosses[index][0]), num(portfolio.oldTaskLosses[index][1]), num(portfolio.means[index]),
    ])} />
    <Prose>{portfolio.singleId} is the best single default at {num(portfolio.singleMean)}. But trying {portfolio.bestPair.members.join(' and ')} and selecting between them on each task gives a mean best loss of {num(portfolio.bestPair.mean)}. A useful portfolio covers complementary strengths, rather than simply containing the best average performer twice. On a third, unseen task with losses A = {num(portfolio.newTaskLosses[0])}, B = {num(portfolio.newTaskLosses[1])}, C = {num(portfolio.newTaskLosses[2])}, that old portfolio reaches only {num(portfolio.newTaskPortfolioBest)} while the excluded {portfolio.newTaskOverallBestId} would have reached {num(portfolio.newTaskOverallBest)}. Transfer requires validation on unseen tasks; similar dataset summaries are evidence to investigate, not a guarantee of similar model rankings.</Prose>
    <Prose>Current AutoML systems can also use pretrained tabular models or learned portfolios. Their pretraining data, licensing, resource needs, and task overlap become part of the evaluation. The dedicated <a href="/learn/topic/automl-as-meta-learning">AutoML as meta-learning lesson</a> develops those cross-task decisions.</Prose>

    <H3>Sometimes the search language is an explanation</H3>
    <Prose>An interesting application is the Automatic Statistician: its modeling grammar can combine components representing smooth change, periodicity, or noise in a time series. A search can then return a structured model that supports a verbal explanation, such as a seasonal pattern whose amplitude changes over time. This illustrates why the search space determines what kinds of explanations can be produced.</Prose>
    <Prose>The interpretation is conditional on the grammar, data, and fitted model. A periodic component is not proof of a physical cause. The <a href="https://automl.org/wp-content/uploads/2019/05/AutoML_Book.pdf">book&rsquo;s Automatic Statistician chapter</a> describes kernel composition, structure search, and generated descriptions. The later Gaussian-process lesson gives the probability model underlying those kernels; the model-selection criteria introduced in <a href="/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml">regularization</a> explain why raw fitting likelihood alone favors unnecessary complexity.</Prose>

    <H3>Optimize for the device that will run the result</H3>
    <Prose>A model with fewer parameters need not be faster on a specific device. Memory access, tensor shapes, operator implementations, parallelism, and data movement all matter. Multiplication counts and parameter counts are useful descriptors; deployment latency is a measurement with conditions: hardware, software, input shape, batch size, precision, warm-up, and the timing boundary.</Prose>
    <Prose>Five hypothetical candidates are described by latency and accuracy, and the deployment has a hard latency cap. Which candidates are worth considering at all, and which one ships? Move the cap below the plot.</Prose>
    <DeploymentLab />
    <Prose>A point is <em>Pareto dominated</em> if another point is no worse in every objective and strictly better in at least one: E is slower and less accurate than A, and D is slower and less accurate than B, so both are drawn as squares. The frontier, the filled circles, contains choices that require a trade-off. It does not choose the trade-off for you, and it does not move with the cap. The cap is a separate filter: candidates to its right are rose and cannot ship, however accurate. A soft score that penalizes latency can still prefer an over-budget model. If {pareto.cap} ms is a hard requirement, filter out infeasible candidates using a defined measurement protocol before choosing among the remainder. The cap is inclusive, so a candidate exactly at the cap may ship. These latencies are invented: a real figure needs hardware, software, input shape, batch size, precision, warm-up and a stated timing boundary. The <a href="https://arxiv.org/pdf/1807.11626">MnasNet paper</a> is a primary example of architecture search that includes target-device latency; its results should not be transplanted as timing predictions for another device.</Prose>

    <H3>A practical decision sequence</H3>
    <ol>
      <li>Establish a useful baseline and a valid deployment-related split. Include error costs or group-specific requirements in the objective when the task demands them.</li>
      <li>Define a compact space with justified ranges and valid conditional settings. Include a strong simple competitor, not only an expensive family you hope will win.</li>
      <li>Measure a few representative fits to understand cost and failures. Decide whether enumeration, random proposals, a surrogate, or a fidelity scheduler addresses the actual bottleneck.</li>
      <li>Log preprocessing, folds, seeds, resources, scores, warnings, and active settings for each trial. Keep the selection rule fixed, including ties.</li>
      <li>Evaluate the selected procedure with evidence outside its selection loop. Assess deployment latency, memory, and relevant error patterns under their own declared protocols.</li>
      <li>Store the fitted preprocessing and model together, along with input schema and environment information. In production, monitor task-relevant changes and outcomes; a statistical change in input distribution alone does not quantify prediction harm.</li>
    </ol>
    <Prose>No permanent league table can rank AutoML libraries for every dataset and resource limit. In September 2026 the FLAML documentation describes task, metric, budget, estimator, and resampling controls; AutoGluon&rsquo;s tabular presets include different ensembles and learned model portfolios; KerasTuner exposes neural hyperparameter spaces and tuners. Microsoft NNI is archived and read-only, so do not adopt it as a maintained default. The documentation linked in section 10 describes the current interfaces; none of it promises fixed installation times or universal winners.</Prose>

    <H2>{headings[6]}</H2>
    <Prose><strong>This section is the deeper branch.</strong> It connects the graph view in section 4 to gradients, and it is useful when you want to understand what a differentiable NAS method optimizes, and what changes when a searched network becomes a deployed network. The core route is complete without it.</Prose>

    <H3>Replace a discrete choice with a mixture</H3>
    <Prose>Suppose an edge could apply one of several shape-compatible operations <Math>{'o_1,\\ldots,o_m'}</Math>. Introduce architecture logits <Math>{'\\alpha_1,\\ldots,\\alpha_m'}</Math>, turn them into softmax weights,</Prose>
    <MathBlock>{'\\begin{gathered}p_i=\\frac{e^{\\alpha_i}}{\\sum_j e^{\\alpha_j}},\\\\[4pt]\\overline o(x)=\\sum_i p_i\\,o_i(x),\\end{gathered}'}</MathBlock>
    <Prose>and evaluate the mixture while searching. The logits are not class probabilities. They control how candidate operations contribute to an intermediate computation.</Prose>
    <Prose>For a constructed scalar edge at input <Math>{'x=2'}</Math>, let the operations be zero, identity, and negation. Their outputs are <Math>{'[0,2,-2]'}</Math>. With logits <Math>{'[\\log2,0,0]'}</Math>, the probabilities are <Math>{'[0.5,0.25,0.25]'}</Math>, so the mixed output is {num(mixture.mixed)}. If the target is 1 and loss is <Math>{'\\tfrac12(\\overline o-1)^2'}</Math>, the loss is {num(mixture.loss)}.</Prose>
    <Prose>Increasing one logit reallocates a fixed total weight of one: it strengthens that operation while taking weight from the others. Its effect therefore depends on how its output differs from the current mixture, not just on whether its own output is large. An operation already producing exactly the mixture’s output has no first-order effect on that output when its logit changes.</Prose>
    <Prose>The softmax derivative gives</Prose>
    <MathBlock>{'\\begin{gathered}\\frac{\\partial\\overline o}{\\partial\\alpha_i}=p_i\\big(o_i-\\overline o\\big),\\\\[6pt]\\frac{\\partial L}{\\partial\\alpha_i}=(\\overline o-1)\\,p_i\\big(o_i-\\overline o\\big).\\end{gathered}'}</MathBlock>
    <Prose>The gradient is <Math>{'[0,-0.5,0.5]'}</Math>. One gradient step of size {mixture.step} changes the logits to <Math>{'[\\log2,0.2,-0.2]'}</Math>, yielding output about {num(mixture.updatedOutput)}. The identity operation&rsquo;s contribution increases, which moves the mixture toward the target. What happens to the weights, the output and the gradients when the identity logit or the input changes? Use the two sliders below the drawing.</Prose>
    <MixtureLab />
    <Prose>Each row is one operation: its output at the current input, its softmax weight as a bar, and its architecture gradient as a bar either side of zero. An amber gradient bar is negative, so a descending step raises that logit. The number line beneath shows the mixture output now, the output after one step of 0.4, and the target. Raise the identity logit and the identity bar grows while the other two shrink, because the weights always sum to one. Set the input to 0 and every operation outputs 0: every gradient vanishes, since no reallocation of weight can change the output.</Prose>
    <Prose>A good mixture need not contain a single equally good operation. At <Math>{'x=1'}</Math>, identity outputs 1 and negation outputs −1. An equal mixture outputs 0 and exactly fits a target of 0; keeping either operation alone gives half-squared loss 0.5. Discretization changes the function class. It is a reason to evaluate and, where the protocol calls for it, retrain the selected discrete graph instead of attaching the mixture’s score to it.</Prose>
    <Prose>The <a href="https://arxiv.org/pdf/1806.09055">DARTS paper</a> uses such continuous mixtures to search whole cells. What does a searched cell look like, and what does discretization keep?</Prose>
    <DartsCellFigure />
    <Prose>A DARTS cell receives the outputs of the two previous cells, <Math>{'c_0'}</Math> and <Math>{'c_1'}</Math>, and computes intermediate nodes <Math>{'n_1'}</Math> and <Math>{'n_2'}</Math>; the cell&rsquo;s output concatenates them. During search every edge into an intermediate node is a mixture like the scalar one above, drawn here as three parallel lines whose thickness is each operation&rsquo;s softmax weight. The weights are constructed for the drawing. For the convolutional cell, discretization keeps, for each intermediate node, the two incoming edges whose strongest non-zero operation is largest, and only that operation on each. Node <Math>{'n_2'}</Math> has three incoming edges, so the edge from <Math>{'c_0'}</Math> is removed even though its zero operation carries the largest weight on it. The discrete cell in the second panel is a different network from the mixture, which is why it is retrained from fresh weights before it is evaluated. Its recurrent-cell construction keeps one edge per node instead; independently keeping the largest logit on every possible edge is a different rule again. Shape-compatible search and the final graph-construction rule both belong in a reproducible method.</Prose>

    <H3>The architecture should anticipate trained weights</H3>
    <Prose>For a network, operations can have trainable weights <Math>{'w'}</Math> in addition to architecture variables <Math>{'\\alpha'}</Math>. The intended nested problem is</Prose>
    <MathBlock>{'\\begin{gathered}\\min_\\alpha L_{\\mathrm{val}}(w^*(\\alpha),\\alpha),\\\\[4pt]w^*(\\alpha)\\in\\arg\\min_w L_{\\mathrm{train}}(w,\\alpha).\\end{gathered}'}</MathBlock>
    <Prose>The inner problem asks which weights fit the training data for an architecture. The outer problem asks how that fitted architecture performs on validation data. This is <strong>bilevel optimization</strong>. Validation observations used to optimize architecture are selection data; they cannot simultaneously serve as an untouched final test.</Prose>
    <Prose>Solving the inner training problem from scratch after every architecture change is expensive. A one-step approximation uses</Prose>
    <MathBlock>{'w\'=w-\\xi\\nabla_wL_{\\mathrm{train}}(w,\\alpha)'}</MathBlock>
    <Prose>and differentiates <Math>{'L_{\\mathrm{val}}(w\',\\alpha)'}</Math>. Treat the current <Math>{'w'}</Math> as fixed for this approximation. Writing <Math>{'v=\\nabla_{w\'}L_{\\mathrm{val}}(w\',\\alpha)'}</Math>, the chain rule gives</Prose>
    <MathBlock>{'\\begin{gathered}\\nabla_\\alpha L_{\\mathrm{val}}(w\',\\alpha)\\\\[4pt]-\\;\\xi\\,\\nabla^2_{\\alpha,w}L_{\\mathrm{train}}(w,\\alpha)\\,v.\\end{gathered}'}</MathBlock>
    <Prose>The first term is the direct effect of architecture on validation loss at the updated weights. The second is the effect of architecture on the training step, which changes those weights. The mixed Hessian multiplies a vector; an implementation need not store a full matrix. A central finite difference of training architecture-gradients at <Math>{'w\\pm\\epsilon v'}</Math>, divided by <Math>{'2\\epsilon'}</Math>, approximates this product, subject to the usual step-size and numerical-error trade-offs.</Prose>
    <Prose>In the DARTS terminology, setting <Math>{'\\xi=0'}</Math> gives the <strong>first-order approximation</strong>. Keeping the nonzero one-step dependency includes the mixed derivative and is called the second-order approximation. A one-step unroll is therefore not automatically &ldquo;first order&rdquo; merely because it contains one training step.</Prose>
    <Prose>Make that concrete with a scalar problem you can differentiate by hand. Use <Math>{'L_{\\mathrm{train}}=\\tfrac12(w-\\alpha)^2'}</Math> and <Math>{'L_{\\mathrm{val}}=\\tfrac12(w-1)^2'}</Math>, at <Math>{'w=0'}</Math>, <Math>{'\\alpha=0.2'}</Math> and <Math>{'\\xi=0.1'}</Math>. The one-step weight is <Math>{'w\'=0.02'}</Math>. The direct architecture derivative at fixed <Math>{'w'}</Math> is {num(scalar.lanes[0].outer)}: <Math>{'\\alpha'}</Math> does not appear explicitly in the validation formula. The one-step derivative is <Math>{'(0.02-1)(0.1)='}</Math>{num(scalar.lanes[1].outer)}. Solving the inner problem exactly gives <Math>{'w^*=\\alpha'}</Math>, so the true outer derivative is <Math>{'\\alpha-1='}</Math>{num(scalar.lanes[2].outer)}. The drawing plots the validation loss each definition produces as a function of <Math>{'\\alpha'}</Math>, with its slope at <Math>{'\\alpha=0.2'}</Math>.</Prose>
    <BilevelFigure />
    <Prose>The three curves are three different functions of <Math>{'\\alpha'}</Math>. Holding <Math>{'w'}</Math> fixed gives a flat line; one training step lets the weight move a little with <Math>{'\\alpha'}</Math>, so its curve tilts gently; solving the inner problem exactly lets the weight follow <Math>{'\\alpha'}</Math> completely, giving the steep parabola <Math>{'\\tfrac12(\\alpha-1)^2'}</Math>. The amber segments are their slopes, the three derivatives. Even if the current training gradient is zero at a particular point, its derivative with respect to architecture need not be zero: switch to <Math>{'w=0.2'}</Math>, where the current and one-step weights are identical, and the one-step slope is still {num(stationaryScalar.lanes[1].outer)}. Equality of two values at a point does not justify dropping the chain-rule term. This distinction prevents a common confusion between evaluating an expression and differentiating the function that produced it.</Prose>
    <Prose>Nonconvex training can have multiple local solutions, and an approximation may poorly track their response to architecture changes. A large identity-operation weight can also reflect search dynamics, optimization ease, or the relaxation, rather than a universally best final graph. Adding an architecture penalty changes the objective; it does not guarantee that every such failure disappears.</Prose>

    <H3>Independent fits, shared weights, and proxies</H3>
    <Prose>In our banknote study, each architecture receives fresh fitted weights in each fold. A <em>supernetwork</em> can instead contain many candidate subgraphs and train shared weights. Evaluating a subgraph then reuses part of that state. Where exactly does the sharing happen?</Prose>
    <SupernetFigure />
    <Prose>The supernetwork in the first panel offers three operations on every edge. Subgraph A picks dense, dense and zero; subgraph B picks dense, skip and dense. Both use the dense operation from <Math>{'n_0'}</Math> to <Math>{'n_1'}</Math>, and in a supernetwork that operation has one weight matrix, <Math>{'W_{01}'}</Math>, drawn in amber. Every training step taken through A changes the weights B will be scored with, and the other way round. The third panel is A trained on its own: the same structure with its own fresh <Math>{'W_{01}'}</Math>, which is what our banknote study does for each candidate. Sharing saves work but couples candidates: an operation may benefit from how frequently it was sampled, which other paths trained it, and which weights it shares. The shared-weight ranking can differ from the ranking after independent full training, so a shared-weight score is a validation metric under coupled weights, not the score the architecture would earn alone.</Prose>
    <Prose>Reinforcement-learning search can view architecture choices as a sequence of actions with a validation-based reward. Evolutionary search can mutate architectures and select promising descendants. Bayesian optimization can model the architecture-to-score relation. Network morphisms can expand a network while keeping its current function under specific constructions. These are different ways to propose candidates or reuse training; none removes the need to define the final evaluator and compare against a competent simple search under matching conditions.</Prose>
    <Prose>One unusual proxy, <strong>NASWOT</strong>, examines activation patterns at random initialization without performing ordinary network training. A ReLU activation outputs <Math>{'\\max(0,z)'}</Math> for its incoming weighted sum <Math>{'z'}</Math>; call the unit active when that sum is positive. For a small batch passing through these units, write down a binary code for each input indicating which units are active. If there are <Math>{'N_A'}</Math> such units, one kernel counts shared activation decisions:</Prose>
    <MathBlock>{'K_{ij}=N_A-d_H(c_i,c_j),'}</MathBlock>
    <Prose>where <Math>{'d_H'}</Math> is Hamming distance: the number of positions at which two codes differ. The proposed score uses <Math>{'\\log\\det K'}</Math>. With codes 110 and 101, <Math>{`K=\\begin{bmatrix}${kernel.matrix[0].join('&')}\\\\${kernel.matrix[1].join('&')}\\end{bmatrix}`}</Math>, so the determinant is {kernel.determinant}. Identical codes give a singular matrix and determinant {singularKernel.determinant}. How does agreement between two codes become a determinant?</Prose>
    <ActivationCodeFigure />
    <Prose>Each code is a row of three units, filled when active. Under each position, = marks a unit on which the two inputs agree and ≠ one on which they differ. With <Math>{'N_A=3'}</Math>, the diagonal of <Math>{'K'}</Math> is 3, since each code agrees with itself everywhere, and the off-diagonal entry is 3 minus the number of disagreements. Choose the identical second code and the off-diagonal becomes 3 as well: the determinant drops to 0. The score prefers differentiated activation patterns; it does not prove that such differentiation will generalize after training.</Prose>
    <Prose>Another way to see the same matrix appends each code&rsquo;s inactive bits to its active bits, which turns agreement into a dot product:</Prose>
    <Table caption="One constructed pair of activation codes" headings={['Input', 'Active bits c', 'Inactive bits 1 − c', 'Combined vector']} rows={[
      ['First', '110', '001', '(1, 1, 0, 0, 0, 1)'],
      ['Second', '101', '010', '(1, 0, 1, 0, 1, 0)'],
    ]} />
    <Prose>Each vector has squared length 3: every unit contributes once, through its active or inactive entry. Their dot product is 1 because only the first activation decision agrees. Their Gram matrix is therefore the stated <Math>{'K'}</Math> with diagonal 3 and off-diagonal 1. Its determinant <Math>{'3\\times3-1\\times1=8'}</Math> measures the squared area spanned by those two vectors. Identical codes give parallel vectors, zero area and log determinant −∞. This makes the diversity preference visible, but it is still a proxy: distinct activation patterns can separate nuisance variation as well as useful task information. A positive determinant is not a trained accuracy or proof that the architecture learned labels, and an implementation must handle a singular matrix explicitly instead of reporting an invented finite score.</Prose>
    <Prose>The <a href="https://proceedings.mlr.press/v139/mellor21a/mellor21a.pdf">NASWOT paper</a> evaluates this signal on architecture benchmarks and studies sensitivity to initialization and batches. Its main construction uses actual input mini-batches; Gaussian random inputs are an ablation, not the definition of the method. &ldquo;Without training&rdquo; still involves computation, including a forward pass and a matrix calculation. A practical implementation must specify handling of singular kernels and distinguish any numerical regularization from the exact formula.</Prose>

    <H3>Keep the final comparison honest</H3>
    <Prose>Use the same task data, candidate space, fitting budget, and deployment protocol when comparing search methods, unless a changed component is the explicit subject of the experiment. Count search work, proxy evaluation, architecture selection, and final retraining. Separate variability from architecture-training seeds and variability from the search process itself. Repeatedly consulting a public benchmark&rsquo;s test outcomes can turn that benchmark into selection evidence, even when no single training script reads those labels.</Prose>
    <Prose><a href="/learn/topic/efficient-hardware-aware-neural-architecture-search">Efficient &amp; Hardware-Aware Neural Architecture Search</a> (planned) develops convolutional cells, search benchmarks, shared-weight implementation, and hardware evaluation. The local mechanism here is complete enough to explain what those methods optimize without pretending that a tiny multilayer perceptron validates a full image-model search system.</Prose>

    <H2>{headings[7]}</H2>
    <Prose>These examples show how to keep the contract when adopting a library. They are optional runnable extensions, not sources of the observed scores in section 5. Both use only the first development fold from <Code>banknote_search.py</Code>; neither touches the inspection or reserved rows. This page shows no output for them: run them yourself and note the library versions you used.</Prose>

    <H3>FLAML: make the validation method explicit</H3>
    <OptionalProgram example={automlExamples.banknoteFlaml} setupFile="run-banknote-flaml.sh">
      <Prose>The 30-second setting is a requested search budget, and eight iterations is an additional bound; actual duration includes library and estimator behavior. <Code>best_loss</Code> is a minimized objective, so for the requested accuracy metric its ideal interpretation is one minus accuracy. The printed accuracy reuses selection data and is labeled accordingly. It is not the {foldRows.length}-fold score from section 5 or an independent final assessment. FLAML&rsquo;s <Code>auto</Code> evaluation mode can choose holdout or CV, which is why the example specifies its intended method. See the <a href="https://microsoft.github.io/FLAML/docs/Use-Cases/Task-Oriented-AutoML/">official task-oriented AutoML documentation</a> for resampling and estimator controls.</Prose>
    </OptionalProgram>

    <H3>KerasTuner: a conditional neural search space</H3>
    <Prose>This extension searches one or two tanh hidden layers. The second width exists only when depth is two. It uses a separate fitting procedure from section 5: minibatch Adam rather than L-BFGS. An epoch is one pass through the fitting data; Adam updates weights using batches. The deep-learning module explains that optimizer. Here its settings are fixed except for a declared learning-rate choice. The tuner stores its trial state in <Code>banknote-nas-study/conditional-mlp</Code>; keeping the same directory resumes compatible state. Use a different descriptive project name for a different declared experiment.</Prose>
    <OptionalProgram example={automlExamples.banknoteKerasSearch} setupFile="run-banknote-keras-search.sh">
      <Prose>The <Code>conditional_scope</Code> registers when a setting is active; it does not skip execution of its Python body. An inactive second width can be <Code>None</Code>, which is why the model adds that layer only inside <Code>if depth == 2</Code>. Four trials explore part of a twelve-configuration space: four one-layer combinations and eight two-layer combinations. They do not exhaust it.</Prose>
      <Prose>The tuner selects using validation performance, including its checkpoint behavior across epochs. That checkpoint choice is part of the selection procedure. A high printed score still needs assessment outside this holdout before supporting a generalization claim. The <a href="https://keras.io/keras_tuner/api/hyperparameters/">conditional-hyperparameter reference</a> and <a href="https://keras.io/keras_tuner/getting_started/">complete getting-started guide</a> explain the interface and retrieval of selected settings.</Prose>
    </OptionalProgram>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{headings[8]}</H2>
    <Prose>Try the core questions 1&ndash;6 before the deeper questions. Open a hint or solution when you need it.</Prose>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="1. Count the experiments"
      question={<>A different space contains logistic regression with four <Math>{'C'}</Math> values and three preprocessing options (none, standard scaling, robust scaling); trees with three depths; and neural networks with either one hidden layer of width 6 or 12, or two hidden layers with each width independently 6 or 12. How many valid configurations exist? How many fits does five-fold CV require before refits?</>}
      hint="Add independent family branches. Multiply settings that are simultaneously active within a branch.">
      <Prose>Logistic contributes <Math>{'4\\times3=12'}</Math>, trees 3, one-layer networks 2, and two-layer networks <Math>{'2\\times2=4'}</Math>. Total 21 configurations; five-fold CV requires <Math>{'21\\times5=105'}</Math> fits. Counting an inactive second width for a one-layer network would double-count its functionally identical configurations. This space has no nearest-neighbor branch, so nothing is added for it.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="2. Read the evidence boundary"
      question="A colleague standardizes the full development matrix, runs fold-based AutoML on it, then tries five cost thresholds on the final inspection set and reports the best inspection cost. Identify two distinct boundary violations and repair them."
      hint="Ask which rows fitted the preprocessing and which rows selected the threshold.">
      <Prose>The scaler learned validation-fold information before CV; place it inside each candidate pipeline and fit it on each fold&rsquo;s fitting rows. The inspection set selected the threshold; choose thresholds using selection data under the task&rsquo;s cost policy, then assess the fixed model-plus-threshold procedure with separate evidence. Calling the second step &ldquo;just postprocessing&rdquo; does not restore independence.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="3. Spend a small fidelity budget"
      question={<>Four candidates have losses at resources 1, 2, and 4: A = (0.10, 0.09, 0.08), B = (0.11, 0.08, 0.07), C = (0.12, 0.07, 0.02), D = (0.20, 0.18, 0.15). Keep half at each cut. Which candidate wins? What is the work with restart and with genuine continuation? Which full-resource winner is missed?</>}>
      <Prose>A and B survive resource 1; B survives resource 2 and finishes at 0.07. Restart work is <Math>{'4+2(2)+1(4)=12'}</Math>; continuation work is <Math>{'4+2(2-1)+1(4-2)=8'}</Math>. C would reach 0.02 but is removed at the first cut. Its good later value cannot inform a real early decision unless that evidence is actually purchased.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="4. Count network parameters, including biases"
      question="For five inputs, hidden widths 6 and 3, and one binary output, compute every parameter block. Would replacing the two layers with one width-12 layer necessarily improve accuracy?">
      <Prose>The blocks contain {networkBlocks(5, [6, 3]).blocks.map(block => block.equation.split(' = ')[0]).join(', ')}, that is {networkBlocks(5, [6, 3]).blocks.map(block => block.total).join(', ')} parameters, totaling {networkBlocks(5, [6, 3]).total}. A one-layer width-12 model has <Math>{'(5+1)12+(12+1)='}</Math>{networkBlocks(5, [12]).total}. Neither parameter count determines accuracy: representation, optimization, regularization, and data all matter. Compare them under a declared evaluator.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="5. Replay the real study in another order"
      question={<>Suppose the study&rsquo;s candidates had been revealed in this order instead: network (8, 8), neighbors with k = 3, network (8), network (16). Their mean fold accuracies are 0.998907, 0.998907, 0.998907 and 1. The registry lists neighbors before every network, and network (8) before network (8, 8); ties go to the candidate listed first in the registry. Give the best score and the recommendation after each reveal. At which reveal does a tie leave the recommendation where it was, and why? Is the best score after the third reveal evidence that network (8) is worse than k = 3 neighbors?</>}
      hint="Apply the tie rule to the candidates revealed so far, not to the order they arrived in.">
      <Prose>After reveal 1: best 0.998907, recommend network (8, 8). After reveal 2: the score is flat, but k = 3 neighbors ties it and comes before it in the registry, so the recommendation moves to neighbors. After reveal 3: network (8) also ties, but it comes after neighbors in the registry, so the recommendation stays with neighbors; a tie moves the recommendation only when the newcomer comes before the incumbent in the registry. After reveal 4: network (16) raises the best to 1 and is recommended. The flat score after reveal 3 is not evidence that network (8) is worse: the two tie exactly, and the declared rule, not the data, chooses between them.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="6. Apply two hard deployment constraints"
      question="Four hypothetical models have (latency, accuracy, memory): P = (2.5 ms, 0.93, 40 MB), Q = (4 ms, 0.95, 90 MB), R = (6 ms, 0.97, 60 MB) and S = (3 ms, 0.92, 30 MB). Find the latency–accuracy frontier. The device requires at most 5 ms and at most 64 MB. Which model ships? Explain why adding finite latency and memory penalties to accuracy need not enforce these limits.">
      <Prose>P is faster and more accurate than S, so S is dominated; P, Q and R form the latency–accuracy frontier. Within 5 ms and 64 MB, only P and S remain: Q meets the latency limit but needs 90 MB, and R is too slow. P is the more accurate of the two, so P ships. A finite penalty lets a large enough accuracy gain pay for exceeding a limit, so R or Q could win a penalized score; filtering on each limit encodes the hard bounds directly, provided each measurement matches the requirement it is checked against.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="7. Calculate expected improvement for two kinds of surrogate — deeper"
      question="The incumbent loss is 0.2. A surrogate says candidate U's loss is either 0.10 or 0.30, each with probability one half. For candidate V it predicts a Gaussian loss with mean 0.17 and standard deviation 0.05. Which has the larger expected improvement, and which has the larger probability of any improvement? What additional fact would you need before claiming that the chosen candidate will actually improve validation performance?"
      hint="For a discrete surrogate, EI is an average over its outcomes. For the Gaussian, use the closed form with z = (b − μ)/σ.">
      <Prose>U&rsquo;s improvement is 0.10 with probability one half and 0 otherwise, so its EI is 0.05 and its probability of improvement is 0.5. For V, <Math>{'z=(0.2-0.17)/0.05=0.6'}</Math>, so EI is <Math>{'0.03\\,\\Phi(0.6)+0.05\\,\\phi(0.6)\\approx'}</Math>{num(Number(expectedImprovement(0.2, 0.17, 0.05).toFixed(6)))} and the probability of improvement is <Math>{'\\Phi(0.6)\\approx0.7257'}</Math>. U has the larger expected improvement, V the larger probability of improving at all: the two acquisition rules disagree. Either way, actual performance requires an evaluation; the surrogate&rsquo;s probability model and acquisition ranking are not observed objective values.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="8. Differentiate an operation mixture — deeper"
      question="At one input, two operations output 3 and −1. Their logits are equal, the target is zero, and loss is half squared error. Find the mixture and both architecture gradients. Then add 7 to both logits.">
      <Prose>Probabilities are one half, output is {num(practiceMixture.mixed)}, and loss is {num(practiceMixture.loss)}. Gradients are <Math>{'1(0.5)(3-1)=1'}</Math> and <Math>{'1(0.5)(-1-1)=-1'}</Math>. Adding a common constant leaves probabilities, output, loss, and gradients the same. It changes a redundant coordinate representation, not the mixture.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="9. Separate three architecture derivatives — deeper"
      question={<>Use <Math>{'L_{\\mathrm{train}}=\\tfrac12(w-\\alpha)^2'}</Math>, <Math>{'L_{\\mathrm{val}}=\\tfrac12(w-2)^2'}</Math>, current <Math>{'w=0'}</Math>, <Math>{'\\alpha=0.5'}</Math>, and <Math>{'\\xi=0.2'}</Math>. Compute the first-order direct derivative, the one-step derivative, and the exact-inner outer derivative.</>}>
      <Prose>The direct derivative is {num(practiceScalar.lanes[0].outer)}. The one-step weight is {num(practiceScalar.stepped)} and its derivative with respect to architecture is {num(practiceScalar.lanes[1].dependency)}, so the one-step outer derivative is <Math>{'(0.1-2)(0.2)='}</Math>{num(practiceScalar.lanes[1].outer)}. The exact inner optimum is <Math>{'w^*=\\alpha'}</Math>, yielding derivative <Math>{'\\alpha-2='}</Math>{num(practiceScalar.lanes[2].outer)}. These are three distinct functions being differentiated, not rounding differences.</Prose>
    </Practice></div>

    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="10. Design an experiment that could disappoint you"
      question="Choose a small classification task with a documented prediction-time feature set. Declare a simple baseline, two justified model families, a conditional space, grouping or temporal boundaries, selection metric, budget, tie rule, and final assessment. Predict one result that would make you simplify the system. Explain which observation would invalidate your split rather than merely favor a different optimizer."
      revealLabel="Example response and assessment criteria">
      <Prose>A valid response could compare a standardized regularized linear model with bounded-depth trees for repeated measurements from devices, keeping each device in one fold when deployment concerns unseen devices. It would set aside devices for final assessment and declare latency conditions. A near-tie favoring the simpler baseline could justify choosing it. Discovering that device identifiers were duplicated across roles would require repairing the evaluation boundary and reassessing affected conclusions. A large search score alone is not evidence that the split is valid. Other tasks can satisfy the same criteria with different models and boundaries.</Prose>
    </Practice></div>

    <Prose>You are ready to continue when you can distinguish a configuration from fitted weights, count a conditional space, protect fitting and selection boundaries, explain a fidelity failure, and interpret the real result without treating the finite search winner as a universal best model. The deeper questions prepare you to inspect differentiable NAS implementations and proxy claims.</Prose>
    <Table caption="Readiness check" headings={['You should be able to', 'Where it was taught']} rows={[
      ['Say which decisions and evidence a search is permitted to use', 'Section 1, the evidence-loop drawing, practice 2'],
      ['Count a conditional space correctly, and say what a sampling rule assumes', 'Section 2, the grammar tree, practice 1'],
      ['Separate a surrogate mean, its uncertainty, an acquisition value and an observed loss', 'Section 2, the expected-improvement investigation, practice 7'],
      ['Trace successive halving and account for its work two ways', 'Section 3, the halving investigation and Hyperband brackets, practice 3'],
      ['Count a network\u2019s parameters, biases included, and distinguish weights from architecture', 'Section 4, the architecture drawing, practice 4'],
      ['Read the real study without borrowing an inspection result the replay never bought', 'Section 5, the results drawing, the replay investigation, practice 5'],
      ['Distinguish a best default from a complementary portfolio, and a frontier from a hard cap', 'Section 6, the deployment investigation, practice 6'],
      ['Compute an operation mixture\u2019s gradient and explain the discretization gap', 'Section 7, the mixture investigation and the DARTS cell, practice 8'],
      ['Tell the direct, one-step and exact-inner architecture derivatives apart', 'Section 7, the bilevel drawing, practice 9'],
      ['Say what a shared-weight score or an untrained proxy actually measured', 'Section 7, the supernetwork drawing and the activation-code kernel'],
    ]} /></section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{headings[9]}</H2>
    <Prose>The next topic in this module is <a href="/learn/path/full-curriculum/hidden-markov-models-hmm?module=classical-ml">Hidden Markov Models</a>. AutoML chooses among learning procedures; an HMM introduces a particular probabilistic structure for observations that arrive in sequence and depend on unobserved states. It will distinguish summing over possible hidden paths from finding one best path. This is a change in modeling assumptions, not simply another knob for the current independent-row classifier.</Prose>
    <Prose>For focused review, revisit <a href="/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml">feature scaling and encoding</a>, <a href="/learn/path/full-curriculum/cross-validation-hyperparameter-tuning?module=classical-ml">cross-validation</a>, <a href="/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml">regularization</a>, and <a href="/learn/path/full-curriculum/feature-selection-importance-shap-permutation-mutual-info?module=classical-ml">feature selection</a>. For deeper branches, use <a href="/learn/path/full-curriculum/gaussian-processes-gp?module=classical-ml">Gaussian processes</a>, <a href="/learn/topic/neural-architecture-search-nas">dedicated NAS</a>, and <a href="/learn/topic/automl-as-meta-learning">AutoML as meta-learning</a>.</Prose></section>

    <Sources alternatives={<><Prose>Use these after the core route. The lesson is self-contained; these offer a second explanation or a fuller reference.</Prose><ul>
      <li><a href="https://www.automl.org/book/">Hutter, Kotthoff and Vanschoren &mdash; Automated Machine Learning: Methods, Systems, Challenges</a>, openly licensed. Chapters 1&ndash;3 separate hyperparameter optimization, meta-learning, and architecture search; the auto-sklearn and Automatic Statistician chapters show different uses of a search history and search language. Read the relevant section after its local example rather than treating the whole book as a prerequisite.</li>
      <li><a href="https://homes.cs.washington.edu/~jamieson/hyperband.html">Kevin Jamieson &mdash; Hyperband</a>. A compact scheduling explanation with the algorithm, bracket table, and experimental protocol. Its breadth/depth table is a second representation of the bracket drawing in section 3. The accompanying <a href="https://www.jmlr.org/papers/volume18/16-558/16-558.pdf">JMLR paper</a> gives assumptions and analysis.</li>
      <li><a href="https://arxiv.org/pdf/1806.09055">Liu, Simonyan and Yang &mdash; DARTS</a>, sections 2.1&ndash;2.4. Read alongside the mixture, the cell drawing and the scalar bilevel example; distinguish its relaxation, approximation, and discretization stages.</li>
      <li><a href="https://proceedings.mlr.press/v139/mellor21a/mellor21a.pdf">Mellor and colleagues &mdash; Neural Architecture Search without Training</a>. A surprising proxy to examine critically, especially its activation-pattern construction and ablations. The two-code calculation here gives a concrete entry point.</li>
    </ul></>}>
      <li><a href="https://arxiv.org/pdf/1807.11626">Tan and colleagues &mdash; MnasNet</a> &mdash; deployment-aware search. Focus on the distinction between measured latency and operation counts, and between a soft objective and an actual feasibility requirement.</li>
      <li><a href={provenance.page}>UCI &mdash; Banknote Authentication</a>, {provenance.author}, <a href={provenance.doi}>{provenance.doi}</a>, licensed <a href={provenance.licenseUrl}>{provenance.license}</a> &mdash; the observed input and its licensing. This page serves <a href={provenance.file} download>a byte-for-byte copy of the file</a>, SHA-256 <Code>{provenance.sha256}</Code>, beside its <a href={provenance.attribution}>attribution</a>, with the exact grouping and split protocol for offline reproduction.</li>
      <li><a href="https://microsoft.github.io/FLAML/docs/Use-Cases/Task-Oriented-AutoML/">FLAML &mdash; task-oriented AutoML</a>, <a href="https://keras.io/keras_tuner/getting_started/">KerasTuner getting started</a> and <a href="https://keras.io/keras_tuner/api/hyperparameters/">its conditional hyperparameters</a> &mdash; complete API context for section 8. Their tutorial scores are not this lesson&rsquo;s measurements.</li>
      <li><a href="https://auto.gluon.ai/stable/tutorials/tabular/tabular-essentials.html">AutoGluon &mdash; tabular essentials</a> &mdash; current broader tabular workflows. Compare its presets and resource implications against your contract. The <a href="https://github.com/microsoft/nni">NNI repository</a> states that it is archived.</li>
    </Sources>
    <Prose>The conditional grammar&rsquo;s counts, the expected-improvement table, the nine fidelity curves, the network parameter blocks, the operation mixture and its gradients, the DARTS cell&rsquo;s operation weights, the scalar bilevel derivatives, the portfolio matrix and the activation-code kernel are explicitly <strong>constructed calculations</strong>, not measurements. The five latency/accuracy pairs are explicitly <strong>hypothetical deployment numbers</strong> with no device, product or benchmark behind them. The banknote outcomes are calculations on the identified real dataset under one declared grouping and split protocol, with {reservedRole.rows} reserved rows neither predicted nor scored. None of them is a benchmark or a claim about any future dataset.</Prose>
  </div>,
};

export default automlContent;
