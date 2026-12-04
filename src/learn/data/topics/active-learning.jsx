import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import activeMechanismProgram from '../active-mechanism-program.js';
import { TargetVarianceFigure, GradientDiversityFigure } from '../../components/lesson-labs/ActiveLearningIntuition.jsx';
import { Prose, H2, H3, Code } from '../../components/content';
import { CodeBlock } from '../../components/content/Code.jsx';
import { MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import {
  AcquisitionLoopFigure, AnnotationStatesFigure, CommitteeFigure, ExperimentDownloads, FarthestFirstFigure,
  SelectionBiasFigure, UncertaintyBarsFigure, UncertaintyPlaneFigure, VersionSpaceFigure,
} from '../../components/lesson-labs/ActiveLearningFigures.jsx';
import { BatchLab, CommitteeLab, CurvesLab, ThresholdLab } from '../../components/lesson-labs/ActiveLearningLabs.jsx';
import { Table } from '../../components/lesson-labs/ActiveLearningShared.jsx';
import '../../components/lesson-labs/active-learning.css';

function Equation({ children }) {
  return <div className="active-equation" tabIndex={0} role="region" aria-label="Mathematical equation"><MathBlock>{children}</MathBlock></div>;
}

function Anchor({ id, children }) {
  return <div id={id} className="active-section-anchor">{children}</div>;
}

function Practice({ title, question, hint, children }) {
  return <section className="al-practice">
    <H3>{title}</H3>
    <Prose>{question}</Prose>
    <details className="active-answer"><summary>Hint</summary><Prose>{hint}</Prose></details>
    <details className="active-answer"><summary>Solution</summary>{children}</details>
  </section>;
}

const sections = [
  ['active-section-1', '1. Separate the data you can inspect from the answers you can use'],
  ['active-section-2', '2. A small question can eliminate many possible explanations'],
  ['active-section-3', '3. Uncertainty sampling: where does this model hesitate?'],
  ['active-section-4', '4. Disagreement: what would different plausible models say?'],
  ['active-section-5', '5. A batch should contain useful differences'],
  ['active-section-6', '6. Run a complete experiment on measured banknote features'],
  ['active-section-7', '7. Make the labeling workflow and evaluation agree'],
  ['active-section-8', '8. Deeper connections: define the benefit you want'],
  ['active-section-9', '9. Practice: justify the next question and the resulting claim'],
  ['active-section-10', '10. Other ways to learn and where to go next'],
];

export default {
  title: 'Active Learning: Choosing Which Examples to Label',
  readTime: '~55 min read + 90 min practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot al-lesson">
    <Prose>A classifier can have access to thousands of inputs and only a handful of trustworthy answers. A person might need to read each document, inspect each image, or run each experiment before its label becomes available. If you can afford only thirty more answers, which thirty should you request?</Prose>
    <Prose><strong>Active learning lets a learning system help choose its next training examples.</strong> It is useful when obtaining labels is a substantial cost and you can influence which examples receive them. Its success is measured by the quality achieved for a labeling budget, compared with a credible alternative such as random sampling. A complicated selection rule does not automatically save labels.</Prose>
    <Prose>The previous lesson used unlabeled inputs to support learning and sometimes assigned provisional labels itself. Here the model asks an outside source for an answer. That source is called an <strong>oracle</strong>: a human annotator, a measurement procedure, or, in our reproducible experiment, a function that reveals a stored label only after an example has been selected. “Oracle” describes its role in the algorithm; it does not imply that a real annotator is infallible.</Prose>
    <Prose>By the end, you should be able to choose and implement a query rule, explain what it is trying to learn, account for every label it uses, and evaluate its benefit without confusing the selected training data with a representative test sample.</Prose>
    <Prose opening="route">The core route is sections 1–7. Section 8 provides deeper connections to gradients, Gaussian processes, and importance weighting. You can complete the practical experiment before taking that branch.</Prose>
    <LessonIntro prerequisites={<>Probability, logistic regression and the previous semi-supervised lesson. Gaussian processes are used only in the optional deeper branch.</>} sections={sections}>
      Follow sections 1–7 for the first pass, then attempt the practice. Section 8 is optional depth.
      Four investigations let you spend labels on threshold questions, separate committee disagreement from shared ambiguity, design a two-item batch and replay the measured experiment.
    </LessonIntro>

    <Anchor id="active-section-1"><H2>{sections[0][1]}</H2></Anchor>
    <Prose>Suppose each input contains four measurements extracted from a banknote image. A model predicts one of two class codes stored with the data. You can inspect all four measurements for every available item; you cannot use an item's true class for training until you acquire it.</Prose>
    <Prose>Keep four collections separate:</Prose>
    <Table caption="Which collection the selection algorithm may read, and what each collection is for"
      headings={['Collection', 'What the selection algorithm may access', 'Purpose']}
      rows={[
        ['Labeled training set, L', 'Inputs and acquired answers', 'Fit the current model'],
        ['Unlabeled candidate pool, U', 'Inputs, identifiers, allowed metadata', 'Choose the next query'],
        ['Development set', 'Inputs and labels, through the evaluation procedure only', 'Compare the predeclared strategies and budgets'],
        ['Final test set', 'Nothing until the method is selected', 'Assess the selected procedure'],
      ]} />
    <Prose>Here is one round of the loop, drawn with six pool items and four rows already in L.</Prose>
    <AcquisitionLoopFigure />
    <Prose>Read the drawing from the top. The current model scores every pool item from its inputs alone; the answers stay hidden as “?”. The highest bar, u3, is selected, and only its ID crosses to the oracle. The oracle reveals y = 1 and the budget drops from 3 to 2. The pair (u3, 1) joins L, so L grows from four rows to five, and the model is refitted on all five. The refitted model then scores the pool again: that is the arrow that closes the loop. In words:</Prose>
    <ol className="active-list">
      <li>Fit a model using the currently acquired training labels.</li>
      <li>Score eligible candidates using their inputs and the fitted model.</li>
      <li>Select one or a batch, subject to budget and eligibility constraints.</li>
      <li>Obtain and check those answers.</li>
      <li>Add the checked answers to training and refit.</li>
      <li>Compare progress at the agreed budget checkpoints.</li>
    </ol>
    <Prose>There must be a fit <strong>after the final acquisition</strong>. Otherwise the last point on a learning curve describes a model that never saw the last label it paid for.</Prose>
    <Prose>The development and test rows sit below the dashed boundary. The model is sent to them for evaluation, but no score, ID or answer from them flows back into selection. Their labels still cost money; they are simply spent on measuring, not on training.</Prose>
    <Prose>Three settings change the available actions. In <strong>pool-based learning</strong>, choose among already collected inputs. In <strong>stream-based selective sampling</strong>, decide whether to label an arriving input, possibly with a bounded buffer. With <strong>membership queries</strong>, propose an input to be measured or labeled. A proposed combination of experimental conditions may be meaningful; an arbitrary mixture of pixels may have no sensible human label. The setting determines what counts as an eligible question. <a href="https://burrsettles.com/pub/settles.activelearning.pdf">Settles, scenarios in the active-learning survey</a>.</Prose>

    <Anchor id="active-section-2"><H2>{sections[1][1]}</H2></Anchor>
    <Prose>Start with a problem we can solve completely. A device turns on once an input x reaches a threshold t:</Prose>
    <Equation>{'h_t(x)=\\begin{cases}0&x<t\\\\1&x\\ge t.\\end{cases}'}</Equation>
    <Prose>Assume the threshold is one of eight values: 0.5, 1.5, …, 7.5. We already know that x = −1 gives 0 and x = 9 gives 1. Both starting answers agree with every candidate threshold. The unlabeled query pool contains the integers 0 through 8.</Prose>
    <Prose>Each candidate threshold is a <strong>hypothesis</strong>, a possible rule. The <strong>version space</strong> is the collection still consistent with the answers obtained so far. It initially contains all eight hypotheses. These assumptions—finite candidate list, threshold rule, and error-free answers—belong to this example; they are not assumptions to impose silently on arbitrary datasets.</Prose>
    <Prose>Consider asking about x = 4. Four thresholds predict 1 and four predict 0. Either answer removes half the candidates. Asking about x = 1 makes a one-versus-seven split. Asking about x = 0 removes none, because every remaining hypothesis predicts 0. The drawing follows three balanced questions against a true threshold of 5.5.</Prose>
    <VersionSpaceFigure />
    <Prose>Each row is the same number line. The violet circles are the eight thresholds; the shaded band covers the ones that agree with every answer so far. Asking x = 4 and hearing 0 rules out every threshold at or below 4, so the band starts just above 4. Asking 6 and hearing 1 rules out everything above 6. Asking 5 and hearing 0 leaves only 5.5:</Prose>
    <Table caption="Three balanced questions against a true threshold of 5.5"
      headings={['Query', 'Revealed answer', 'Remaining thresholds']}
      rows={[['4', '0', '4.5, 5.5, 6.5, 7.5'], ['6', '1', '4.5, 5.5'], ['5', '0', '5.5']]} />
    <Prose>This uses three additional labels, or five including the two starting labels. Scanning x = 1, 2, 3, 4, 5, 6 from the left uses six additional labels for the same threshold. The gain comes from asking questions whose possible answers distinguish the remaining rules.</Prose>
    <Prose>There is also a simple calculation behind “balanced.” If M hypotheses are equally plausible, a candidate query divides them into groups of sizes m₀ and m₁: those that would answer 0 and those that would answer 1. The answer is 0 with probability m₀/M, and then m₀ hypotheses survive; likewise for 1. The expected number remaining after one answer is</Prose>
    <Equation>{'\\frac{m_0}{M}m_0+\\frac{m_1}{M}m_1\n=\\frac{m_0^2+m_1^2}{M}.'}</Equation>
    <Prose>For the eight starting candidates, the 4/4 split leaves exactly 4. The 1/7 split leaves 6.25 on average under the stated uniform distribution over hypotheses. The 0/8 split leaves 8. These are expectations over possible thresholds, not predictions of how a particular fixed threshold will answer.</Prose>
    <Prose>Which query would you spend the next label on? Each ruler below is one threshold rule: thin blue where it predicts 0, thick rose from t onward where it predicts 1. Choose a query and the readout splits the remaining thresholds before you ask; Ask the oracle reveals the answer of a hidden true threshold and crosses out the rules it contradicts.</Prose>
    <ThresholdLab />
    <Prose>Try the balanced route 4, 6, 5 and watch the crossed-out rows. Reset and scan from the left instead: 1, 2, 3, … each rules out at most one rule. Then ask x = 0 or x = 8 at the start: the readout shows a 0/8 or 8/0 split, a legal question that cannot change anything. Changing the oracle's threshold changes which answers come back, but not the split a question makes before it is asked.</Prose>
    <Prose>The lesson transfers: seek answers that resolve consequential alternatives. The exact three-query result does not transfer to noisy labels, an unrestricted hypothesis family, or arbitrary available inputs. With noisy answers, a single wrong label can remove the true threshold and leave a version space that is empty or wrong. Sampling bias and confidently wrong regions are central difficulties in practical active learning. <a href="https://cseweb.ucsd.edu/~dasgupta/papers/twoface.pdf">Dasgupta, <em>Two Faces of Active Learning</em></a>.</Prose>

    <Anchor id="active-section-3"><H2>{sections[2][1]}</H2></Anchor>
    <Prose>We usually cannot enumerate every plausible model. A cheaper starting point is to use one fitted model's class probabilities.</Prose>
    <Prose>Let pₖ(x) be its estimated probability for class k. A probability vector such as [0.6, 0.3, 0.1] says how that model distributes its belief among the classes. It is not a list of observed frequencies for that individual example.</Prose>
    <Prose>Three common scores ask slightly different questions:</Prose>
    <Table caption="Three uncertainty scores and which candidate each one selects"
      headings={['Rule', 'Calculation', 'Select']}
      rows={[['Least confidence', '1 − largest class probability', 'Largest score'], ['Margin', 'Largest probability − second largest', 'Smallest gap'], ['Predictive entropy', '−Σₖ pₖ ln pₖ', 'Largest score']]} />
    <Prose>The convention 0 ln 0 = 0 makes zero-probability classes contribute nothing. With natural logarithms, entropy is measured in <strong>nats</strong>. Its maximum for C classes is ln C, attained by equal probabilities. A binary entropy plot reaches ln 2 ≈ 0.693147, not 1, unless it explicitly changes its units or normalizes its scale.</Prose>
    <Prose>For binary classification, all three rules rank candidates identically when they use the same probabilities and tie handling: they prefer p close to 0.5. For more than two classes, the rankings can differ. Here are three three-class candidates:</Prose>
    <UncertaintyBarsFigure />
    <Table caption="The three candidates' probabilities and their three uncertainty scores"
      headings={['Candidate', 'Probabilities', 'Least-confidence score', 'Margin', 'Entropy, nats']}
      rows={[['A', '[0.50, 0.50, 0]', '0.50', '0', '0.693147'], ['B', '[0.45, 0.30, 0.25]', '0.55', '0.15', '1.067094'], ['C', '[0.60, 0.20, 0.20]', '0.40', '0.40', '0.950271']]} />
    <Prose>Margin selects A: its top two classes are tied. Least confidence and entropy select B: no class dominates, and probability is spread across all three classes. Choosing a score is choosing a proxy for usefulness. None of these numbers is the expected improvement in deployment accuracy.</Prose>
    <Prose>A model may be uncertain because an input is genuinely difficult to distinguish using the available measurements, because its training data are sparse nearby, or because the model is unsuitable. Conversely, it can be confidently wrong in a region it has never properly learned. The next drawing puts uncertainty back into input space, where both cases are visible.</Prose>
    <UncertaintyPlaneFigure />
    <Prose>Entropy depends only on the predicted probability, and this model's probability depends only on x₁, so the shading runs in vertical bands that peak on the dashed boundary. The six labelled points sit on either side of it. The ringed item u2 is the next entropy query. The cluster in the dashed outline has never been labelled, yet the model is almost certain about it, so it is never asked. Asking only about the current boundary can neglect such a region indefinitely.</Prose>
    <Prose>The gradient of binary logistic loss makes one misconception especially visible. If the predicted class-1 probability is p, the observed label is y, and the feature vector is x, the gradient with respect to the weights is (p − y)x. A point predicted with p = 0.98 has a gradient magnitude of 0.02‖x‖ when y = 1, but 0.98‖x‖ when y = 0. High confidence does <strong>not</strong> guarantee that the true label would make a small update. Before querying, the model does not know which case it faces.</Prose>
    <Prose>One way to avoid relying entirely on its confidence is to reserve some queries for random exploration or coverage. This is a policy to evaluate, not a universal best percentage. A rare class cannot be guaranteed representation by stratifying the pool on its unknown true labels; predicted-class quotas are only proxies.</Prose>

    <Anchor id="active-section-4"><H2>{sections[3][1]}</H2></Anchor>
    <Prose>Imagine two committees evaluating two inputs. For the first input, every member predicts [0.5, 0.5]. For the second, one member predicts [0.95, 0.05] and another predicts [0.05, 0.95]. Both committees average to [0.5, 0.5]. Their mean predictive entropy is the same, but their reasons differ.</Prose>
    <Prose>In the first committee, the members share the ambiguity. In the second, they give confident opposing answers. An observed label could help distinguish the second committee's explanations. Shared ambiguity does not prove irreducible noise; all the models might share a misspecification.</Prose>
    <Prose><strong>Query by committee</strong> builds several models and selects inputs where their predictions disagree. They might come from bootstrap fits, posterior samples, or deliberately different representations. A committee consisting of duplicates provides no disagreement information.</Prose>
    <Prose>There are two useful forms of comparison. With M members and C classes, let vₖ be the number of members voting for class k. <strong>Vote entropy</strong> is −Σₖ(vₖ/M) ln(vₖ/M). It ignores how strongly each member prefers its winning class. Alternatively, keep each member's probability vector p⁽ᵐ⁾ and calculate</Prose>
    <Equation>{'\\bar p=\\frac1M\\sum_m p^{(m)},\\qquad\nD=H(\\bar p)-\\frac1M\\sum_m H(p^{(m)}).'}</Equation>
    <Prose>This finite-committee quantity is also the average KL divergence from each member to the mean distribution. It is nonnegative: a mixture is at least as entropic as the average component entropy. Compute zero-probability terms with their limiting values rather than dividing zero by zero. Drawn for the two committees:</Prose>
    <CommitteeFigure />
    <Prose>In each panel the top bars are the members, m1 and m2, and the bar below them is their mean. The long bar at the bottom splits H(mean) into its two parts: grey for the average of the members' own entropies, amber for D. Both panels have the same total, ln 2. The shared-ambiguity committee is all grey; the opposing committee is mostly amber.</Prose>
    <Table caption="Entropy of the mean, mean member entropy and disagreement for three two-member committees"
      headings={['Committee', 'H(mean), nats', 'Mean member entropy', 'Disagreement D']}
      rows={[['[0.5, 0.5], [0.5, 0.5]', '0.693147', '0.693147', '0'], ['[0.95, 0.05], [0.05, 0.95]', '0.693147', '0.198515', '0.494632'], ['[0.95, 0.05], [0.95, 0.05]', '0.198515', '0.198515', '0']]} />
    <Prose>If the members represent samples from the parameter posterior p(θ | L), the corresponding expectation estimates <strong>BALD</strong>, Bayesian Active Learning by Disagreement:</Prose>
    <Equation>{'I(Y;\\theta\\mid x,L)\n=H(Y\\mid x,L)-\\mathbb E_{\\theta\\mid L}H(Y\\mid x,\\theta).'}</Equation>
    <Prose>Read the formula in the order we just calculated it: uncertainty before selecting an explanation, minus the uncertainty that remains within an explanation. This is expected information about model parameters, under that Bayesian model; it is not automatically expected reduction in an application's error cost. <a href="https://mlg.eng.cam.ac.uk/pub/pdf/HouHusGha11a.pdf">Houlsby and colleagues, §2 and the BALD identity</a>.</Prose>
    <Prose>Can you keep the mean fixed and still move D from its largest value to zero? Each slider sets one member's probability of class 0; the other class gets the rest.</Prose>
    <CommitteeLab />
    <Prose>Start from 0.95 and 0.05: the mean is [0.5, 0.5] and most of the bar is amber. Move both sliders toward 0.5 together, keeping them symmetric: the mean stays [0.5, 0.5] and H(mean) stays ln 2, while the amber part shrinks to zero. Now set both members to the same confident value: D is 0 again, but H(mean) is small too. Only disagreement between members makes D positive.</Prose>
    <Prose>In the data experiment below, we train three bootstrapped logistic regressions for the committee. Their entropy difference is an ensemble query heuristic. We do not claim those bootstraps are exact Bayesian posterior draws.</Prose>
    <Prose>For neural networks, one approximate Bayesian route uses repeated stochastic forward passes through a model trained with dropout. The passes must actually evaluate that trained model on the candidate inputs. Generating unrelated random probabilities is not Monte Carlo dropout. This method also incurs multiple forward passes, and its approximation assumptions matter. <a href="https://proceedings.mlr.press/v70/gal17a.html">Gal, Islam, and Ghahramani, deep Bayesian active learning</a>.</Prose>

    <Anchor id="active-section-5"><H2>{sections[4][1]}</H2></Anchor>
    <Prose>Suppose twenty nearly identical inputs sit near the model's boundary. Selecting the twenty highest-entropy inputs may buy essentially the same answer twenty times. Batch selection introduces a second question: what will a candidate add <strong>given the others already chosen</strong>?</Prose>
    <Prose>Consider four candidate points and one labeled anchor, L1, at (0, 0). These coordinates are a constructed geometric example, and so are their class-1 probabilities; no model was fitted to produce them.</Prose>
    <Table caption="Four candidates: coordinates and class-1 probability"
      headings={['Candidate', 'Coordinates', 'P(class 1)']}
      rows={[['A', '(0, 1)', '0.50'], ['B', '(0.1, 1)', '0.52'], ['C', '(0, 4)', '0.70'], ['D', '(4, 0)', '0.72']]} />
    <Prose>The two largest binary entropies belong to A and B, which almost coincide. A geometric alternative chooses a batch to cover the candidate space. If S is the batch and L contains the labeled centers, define the <strong>covering radius</strong></Prose>
    <Equation>{'r(S)=\\max_{u\\in U}\\min_{z\\in L\\cup S}\\|u-z\\|_2.'}</Equation>
    <Prose>For each candidate, find its nearest selected or labeled center. Then take the largest of those distances. A small radius means no candidate is geometrically far from a center. It says nothing by itself about whether nearby points share a label.</Prose>
    <Prose><strong>Farthest-first selection</strong> repeatedly chooses the eligible point farthest from the current centers, adds it, and updates all nearest-center distances. Here are its two steps on the four candidates.</Prose>
    <FarthestFirstFigure />
    <Prose>In the first panel L1 is the only center. C and D tie at distance 4, the largest, so both are ringed; alphabetical order breaks the tie and chooses C. In the second panel C is a center, so its own line disappears, but D is still 4 from L1 and is chosen next. In the third panel the longest remaining line is B's: √1.01 ≈ 1.004988 to L1. Choosing A and B by entropy instead leaves D at distance 4 from the anchor, so that batch's radius is 4.</Prose>
    <Prose>Once selected, a point must be masked out of future selection even when distances are zero. Otherwise coincident inputs can make a careless implementation select the same identifier repeatedly.</Prose>
    <Prose>Which two would you buy? Click points on the plane, or use the buttons beneath it, to build a batch of up to two; Add the farthest candidate lets farthest-first choose the next item given whatever you have chosen so far.</Prose>
    <BatchLab />
    <Prose>Choose A and B: the lines from C and D stay long, and the radius is 4. Choose A alone and then Add the farthest candidate: farthest-first answers with D, because C is now 3 from A while D is still 4 from L1. That batch leaves C's line, radius 3. Only the batch {'{C, D}'} reaches the farthest-first radius. Geometric coverage and uncertainty disagree here because they optimize different quantities.</Prose>
    <Prose>Farthest-first has a factor-two approximation guarantee for this metric covering objective, with the existing centers fixed and the same batch budget. It is <strong>not</strong> a factor-two guarantee for classification error. Learned embeddings can make distance more meaningful, but they can also erase important distinctions; changing the representation changes the geometric problem. <a href="https://arxiv.org/pdf/1708.00489">Sener and Savarese, §4.3 and Algorithm 1</a>.</Prose>
    <Prose>A practical design can combine uncertainty with diversity, or evaluate them as separate baselines. Mixing scores without an explicit objective and a development comparison merely moves the guesswork into another formula.</Prose>

    <Anchor id="active-section-6"><H2>{sections[5][1]}</H2></Anchor>
    <Prose>We will reuse the real Banknote Authentication feature dataset from the previous lesson, while changing the question from provisional labeling to choosing which answers to request. The source contains four wavelet-derived measurements per image and a class code. We keep codes 0 and 1 without assigning an unverified meaning to them. The data are available under CC BY 4.0. <a href="https://archive.ics.uci.edu/dataset/267/banknote+authentication">UCI dataset and attribution</a>.</Prose>
    <Prose>Download <a href="/learn/downloads/active-learning/banknote-subset.csv" download>the 480-row offline subset</a>, <a href="/learn/downloads/active-learning/banknote-active-learning.py" download>the complete experiment program</a>, and <a href="/learn/downloads/active-learning/data-provenance.md" download>the data and split explanation</a> into the same directory. The program runs locally using Python, NumPy, and scikit-learn. On Windows PowerShell, these commands create an isolated environment and use its interpreter directly:</Prose>
    <CodeBlock language="powershell" filename="setup-and-run.ps1">{'python -m venv .venv\n.venv\\Scripts\\python.exe -m pip install numpy==2.3.5 scikit-learn==1.9.1\n.venv\\Scripts\\python.exe banknote-active-learning.py'}</CodeBlock>
    <Prose>On macOS or Linux:</Prose>
    <CodeBlock language="sh" filename="setup-and-run.sh">{'python3 -m venv .venv\n.venv/bin/python -m pip install numpy==2.3.5 scikit-learn==1.9.1\n.venv/bin/python banknote-active-learning.py'}</CodeBlock>
    <Prose>These results come from Python 3.12.14 with those package versions; Python 3.12.8 with NumPy 2.4.4 and scikit-learn 1.7.2 prints the same counts. The CSV and script are sufficient for the run; it does not fetch a dataset or contact a labeling service.</Prose>
    <H3>The protocol comes before the ranking</H3>
    <Prose>The subset contains 320 pool rows, 80 development rows, and 80 final test rows, selected by a fixed random permutation of the source data. The row identifier lets us trace a query back to the source.</Prose>
    <Prose>For each of five run seeds, start with three labeled pool examples of each class. This is an <strong>oracle-balanced seed design</strong>: it assumes those six labels are available. It is not a claim that six randomly obtained labels will discover both classes. All four strategies receive the same starting set within each run. These five initial sets differ from the single six-example starting set in the preceding semi-supervised lesson.</Prose>
    <Prose>Fit a standard scaler on the 320 pool inputs, using no pool labels. Transform all splits with that scaler. This grants every strategy the same access to the unlabeled pool's feature distribution. It is a comparison of query strategies under shared preprocessing, not a strict baseline that forbids all use of unlabeled inputs.</Prose>
    <Prose>Then acquire thirty additional labels, one at a time. Every evaluated predictor is logistic regression with C = 1 and max_iter = 500, fitted on all labels acquired so far. The four selection strategies are:</Prose>
    <Table caption="How each of the four strategies chooses the next eligible pool row"
      headings={['Strategy', 'How it chooses the next eligible row']}
      rows={[['Random', 'Uniform random index among remaining candidates'], ['Entropy', 'Highest entropy from the current logistic regression'], ['Committee', 'Largest entropy difference from three stratified-bootstrap logistic regressions'], ['Farthest', 'Greatest distance to the nearest labeled input in standardized four-dimensional feature space']]} />
    <Prose>Each committee bootstrap samples within the currently observed classes and keeps their counts, so every member has both classes. The main predictor used to evaluate the committee strategy is still the logistic regression fitted on <strong>all</strong> observed labels. Evaluating a randomly selected committee member would change both the query policy and the evaluated predictor.</Prose>
    <Prose>The program records the development count after fitting at 6, 7, …, 36 training labels. It records every query identifier, its revealed label, its score where applicable, and the main model's probabilities before acquisition. The test set does not choose a query, a seed, or a stopping point.</Prose>
    <H3>Inspect the boundary in the program</H3>
    <Prose>The complete downloadable program contains the entropy calculation, all four strategies, bootstrap construction, split handling, trajectories, and final evaluation. Its central ordering is:</Prose>
    <CodeBlock language="python" filename="acquisition-loop-excerpt.py">{'known = np.flatnonzero(labeled >= 0)\nmodel = LogisticRegression(C=1, max_iter=500).fit(x[known], labeled[known])\n# Evaluate this fitted model at the current label count.\n# If the budget is exhausted, save this final model and stop.\nremaining = np.flatnonzero(labeled < 0)\nprobability = model.predict_proba(x[remaining])\n# Select one local index from remaining using the declared strategy.\nrow = int(remaining[local])\nlabel = int(truth[row])  # Oracle access occurs only after selection.\nlabeled[row] = label'}</CodeBlock>
    <Prose>This excerpt explains the control flow; run the complete linked file for the definitions of x, labeled, truth, and the selection branch. Notice that the oracle response changes the next fit, not the already computed score.</Prose>
    <Prose>In this simulation, development labels are available for comparing the strategies. Those 80 labels—and the 80 test labels—are additional to the six-to-thirty-six fitting labels on the x-axis. A real budget report must account for them too. Reusing an existing audited benchmark is different from obtaining those labels for free.</Prose>
    <H3>What actually happened</H3>
    <Prose>The following are the mean numbers correct out of the same 80 development examples, across five run seeds. Fractional counts arise because we average five integer counts.</Prose>
    <Table caption="Mean development rows correct out of 80, by strategy and number of acquired queries after the six starting labels"
      headings={['Strategy', '0 queries', '5', '10', '20', '30']}
      rows={[['Random', '64.2', '70.2', '73.0', '74.8', '76.4'], ['Entropy', '64.2', '74.0', '78.2', '78.2', '79.2'], ['Committee', '64.2', '73.6', '75.2', '77.4', '78.2'], ['Farthest', '64.2', '74.2', '74.8', '76.0', '77.0']]} />
    <Prose>How does one run compare with the mean, and which rows did it pay for? The chart below draws all four strategy means and one run in bold; Acquire next label steps that run forward one measured query at a time.</Prose>
    <CurvesLab />
    <Prose>Line segments only connect actual checkpoints, and the vertical axis is cropped to the observed range so the differences are visible; nothing is smoothed and no model is trained in the browser. Step the entropy run with seed 7 and read the P(class 1) column: its first queries have probabilities near 0.5, the rows the model was least sure about. Switch to random with the same seed: the starting six rows are the same, but the queried rows are not.</Prose>
    <Prose>At the predeclared final budget, entropy has the largest mean development count. Its five final development counts are [79, 79, 79, 80, 79]. The protocol therefore selects entropy, with strategy-order tie handling specified in the code. Only then does the program evaluate that strategy's five final fitted models on the test set. The resulting counts are [79, 79, 79, 80, 79] out of 80, again averaging 79.2/80 = 99%.</Prose>
    <Prose>The equality of these two five-count lists is an observed coincidence, not an assertion that the development and test rows are identical. The development and test rows are distinct source rows. These repetitions vary initial training labels and query randomness on a fixed dataset; they do not provide five independent population samples.</Prose>
    <Prose>This experiment supports a local conclusion: under this split, preprocessing, model, seed design, and budget, entropy gave the strongest final development result among these four candidates. It does not establish that entropy is universally best, that it will save a fixed multiple of annotation cost, or that the resulting system is ready to authenticate financial documents.</Prose>
    <H3>A useful second run</H3>
    <Prose>Before changing the experiment, write a hypothesis: for example, “the farthest strategy is sensitive to the input scaling because it uses Euclidean distance.” On a fresh development exercise, compare the shared standardization with an explicitly declared alternative, keeping matched initial sets and budgets. Inspect which source-row identifiers change early in the query trace.</Prose>
    <Prose>The test counts above belong to this fixed protocol. If you use the test set to tune these modifications, it becomes development evidence. Keep a separate final evaluation for the procedure you eventually choose. A score increase and a sound evaluation design are different achievements.</Prose>
    <ExperimentDownloads />

    <Anchor id="active-section-7"><H2>{sections[6][1]}</H2></Anchor>
    <Prose>A practical query is more than an index in an array. It has an input version, annotation instructions, a cost, an answer status, and a model version that requested it. Drawn as the states one annotation record passes through:</Prose>
    <AnnotationStatesFigure />
    <Prose>A record starts as an eligible candidate. Requesting it makes it pending and reserves its ID, so a second batch cannot request it again. An answer arrives with its annotator and the input version it refers to. Only a checked answer enters L, and the record finally notes which fitted model used it. An annotator should be able to say that an input is unreadable or the task is underspecified; that answer takes the review branch. Do not silently convert abstention into a negative class. Disagreements can reveal ambiguous definitions, inconsistent annotators, or a legitimately difficult input. Multiple labels or adjudication may help, but they cost time and should follow the problem's quality requirements.</Prose>
    <Prose>Costs can differ substantially. Suppose two candidate experiments have estimated benefits of 0.12 and 0.18 in the same declared utility units, and costs of 1 and 4 minutes. Their benefit-per-minute ratios are 0.12 and 0.045. A ratio policy prefers the first, while a highest-benefit policy prefers the second. These are constructed utilities, not predictions of real accuracy. A ratio heuristic also does not solve every constrained batch-optimization problem.</Prose>
    <Prose>For a sequence-labeling system such as the <a href="/learn/path/full-curriculum/conditional-random-fields-crf?module=classical-ml">conditional random field</a>, an input might be an entire sentence. Querying its total sequence entropy can favor long sentences partly because they contain more labeling decisions. Alternatives include an explicitly normalized score, requesting a span, or estimating benefit per annotation minute. Each changes the action and the cost model. Keep the actual annotation unit in the evaluation: “100 sentences” and “100 tokens” are different budgets.</Prose>
    <Prose>A less obvious application is deciding which physical measurement to buy next. An input is a proposed experimental condition and its answer is the measured response. A useful question may cover a poorly understood region or reduce uncertainty where a downstream decision is sensitive. Asking about an impossible condition or repeatedly measuring an irrelevant extreme can be unhelpful even when a model reports high uncertainty. Experimental constraints belong in eligibility, before ranking.</Prose>
    <H3>Why queried examples make a poor test set</H3>
    <Prose>Active learning deliberately changes which labels are collected. If it focuses on hard boundary cases, accuracy on those cases can be lower than accuracy on representative inputs. If it ignores a confidently wrong region, like the far cluster in section 3, the acquired set can make the model look better than it is.</Prose>
    <Prose>For a transparent arithmetic example, take four equally likely deployment items whose losses for a <strong>fixed</strong> model are [0, 1, 0, 1], and a query rule that picks them with probabilities [0.1, 0.4, 0.1, 0.4].</Prose>
    <SelectionBiasFigure />
    <Prose>The plain average of the four losses is 2/4 = 0.5: the model fails on half of the items. The query rule picks items 2 and 4 four times as often as items 1 and 3, so the loss it sees on average is 0.1·0 + 0.4·1 + 0.1·0 + 0.4·1 = 0.8. That number answers “how hard are my chosen queries?” rather than “how often does this fixed model fail on a uniform deployment item?”</Prose>
    <Prose>Keep an evaluation sample drawn for the intended use and split at the correct unit, such as a person, document, or time block. Estimate uncertainty in the performance difference when a decision requires it. A single small holdout can be noisy; repeatedly selecting policies on it also makes its best result optimistic.</Prose>
    <H3>Choose a stopping rule before the last curve looks good</H3>
    <Prose>Possible operational stops include a fixed budget, an agreed development target, a marginal-gain rule over specified checkpoints, or a constraint on annotation turnaround. A flat acquisition score alone cannot certify that a model is accurate. All models can agree and still be wrong; a changed query rate in a stream can reflect drift, model updates, or a changing candidate mix.</Prose>
    <Prose>Account for scoring and retraining as well as labels. Entropy requires model inference over the candidates. A committee multiplies this work by the number of members. Cached farthest-first can initialize nearest-center distances in O(|U||L|d), then update them in O(B|U|d) for a batch of B in d-dimensional space, using O(|U|) stored distances in addition to the data. The simple small-data program recomputes distances for clarity; a large pool warrants chunking, cached updates, and measured resource use.</Prose>
    <Prose>A stream is not automatically an O(1)-memory system: model state, feature buffers, pending queries, acquired training data, and the retraining policy all matter. A large model may make retraining the dominant cost even when the next label is cheap. Compare methods under an operational budget that reflects the real task.</Prose>
    <H3>Map the same acquisition loop to a specialist query API</H3>
    <Prose>The full experiment already implements useful query policies with a scikit-learn learner. <a href="https://scikit-activeml.github.io/latest/generated/api/skactiveml.pool.UncertaintySampling.html">scikit-activeml's uncertainty sampler</a> offers a maintained query interface. This bridge keeps the same responsibilities: the controller owns IDs and budget, the strategy sees only acquired labels, and the oracle reveals the selected answer. Its invented one-dimensional pool checks this contract; it is not another accuracy benchmark.</Prose>
    <Prose>Unlabeled entries are <Code>np.nan</Code>, not a third class. <Code>SklearnClassifier</Code> adapts the learner to that convention. Fit on acquired labels, then use <Code>query(..., fit_clf=False)</Code> so the manual entropy calculation and package utilities share exactly the same fitted probabilities. Candidate IDs index the full pool, not a shortened array, and the returned utility row uses those pool indices. Ties may be broken randomly: compare the maximizing set and utilities rather than expecting every seed to choose the same tied ID.</Prose>
    <CodeBlock language="sh" filename="run-query-bridge.sh">{'python -m pip install numpy==2.3.5 scikit-learn==1.9.1 scikit-activeml==1.0.0\npython query-library-bridge.py'}</CodeBlock>
    <RemoteCodeBlock source={activeMechanismProgram.source} title="Read the complete query API and budget bridge" language="Python" />
    <Prose>The program prints:</Prose>
    <CodeBlock language="output" filename="query-library-bridge-output.txt">{activeMechanismProgram.output}</CodeBlock>
    <Prose>Every successful query adds one acquired label, spends one unit of budget and refits immediately—including the final acquisition. Zero budget or an empty eligible pool returns before touching the learner, strategy or oracle. Entropy uses 0 log 0 = 0. Scoring m candidates over K classes costs O(mK) after inference; model fitting has its own cost. Cached scores become stale when the fitted model or eligible pool changes.</Prose>
    <details className="lesson-solution"><summary>Implementation practice: add annotation eligibility</summary><Prose>Rows 3 and 5 cannot be labeled today. Add an availability mask, keep the pool IDs, and prove neither blocked row reaches the oracle. Repeat with all remaining rows blocked.</Prose><details><summary>Hint and reasoned solution</summary><Prose>Use <Code>np.flatnonzero(np.isnan(known) &amp; available)</Code>, and apply the empty-pool return to that intersection. The same IDs select probabilities and index utilities. Assert that every logged oracle call was eligible when selected. No eligible rows means no query and no budget spent. Do not fill missing labels with guessed classes: that changes acquisition into pseudo-labeling.</Prose></details></details>

    <Anchor id="active-section-8"><H2>{sections[7][1]}</H2></Anchor>
    <H3>Expected change and expected future error are different objectives</H3>
    <Prose>If a candidate's possible labels are y, a model-change score can average the gradient magnitude under the model's current probabilities:</Prose>
    <Equation>{'G(x)=\\sum_y p(y\\mid x,L)\\|\\nabla_\\theta \\ell(\\theta;x,y)\\|.'}</Equation>
    <Prose>For binary logistic loss with a fixed feature vector, this becomes 2p(1 − p)‖x‖. Derive it by weighting the y = 1 gradient magnitude (1 − p)‖x‖ with probability p, and the y = 0 magnitude p‖x‖ with probability 1 − p. The result shows why feature scaling affects this score. It also shows the limitation: the expectation trusts the model's probabilities, while the true confidently wrong label can cause a much larger update than the model expects.</Prose>
    <Prose>An expected-future-risk approach instead asks which label would most improve a target prediction problem:</Prose>
    <Equation>{'x^*=\\arg\\min_x\\sum_y p(y\\mid x,L)\\widehat R\\bigl(\\operatorname{Fit}(L\\cup\\{(x,y)\\})\\bigr).'}</Equation>
    <Prose>For a constructed example, candidate A has label probabilities [0.5, 0.5] and estimated post-fit risks [0.10, 0.30], giving 0.20. Candidate B has probabilities [0.9, 0.1] and risks [0.15, 0.20], giving 0.155. This objective chooses B although A has greater predictive entropy. The risks here are hypothetical inputs to the calculation; obtaining credible risk estimates is the hard part.</Prose>
    <Prose>Naively evaluating every candidate and every label requires many hypothetical refits and evaluations. Approximations can reduce the cost, but neither a low surrogate risk nor a large gradient guarantees a real improvement. The distinction among uncertainty, model change, and future risk is useful when selecting an acquisition objective; it is not a ladder with one universally best rung.</Prose>
    <H3>Gaussian-process variance reduction measures a specific kind of uncertainty</H3>
    <Prose>The GP lesson showed that, with fixed kernel and noise parameters, conditioning changes a Gaussian covariance according to a formula that does not depend on the observed response value. Let c(u, x) be the current posterior covariance between a target u and a candidate x, and let σ² be the measurement-noise variance. Then the reduction in latent variance at u from observing x is</Prose>
    <Equation>{'\\Delta v(u;x)=\\frac{c(u,x)^2}{c(x,x)+\\sigma^2}.'}</Equation>
    <Prose>Summing this reduction over a specified set of target locations produces an acquisition score for reducing uncertainty there. It can differ from choosing the location with the largest own variance. If c(u, x) = 0, that measurement reduces no variance at u in this model. Larger observation noise reduces its effect. The result is conditional on the GP model and fixed hyperparameters; refitting them can change the covariance itself.</Prose>
    <Prose>For example, with c(u, x) = 0.5, c(x, x) = 1, and σ² = 0.25, the variance reduction is 0.25/1.25 = 0.2 in squared response units. If the covariance is zero it is exactly zero. This is a model-based uncertainty calculation, not an empirical error guarantee. The drawing compares two candidates for one target:</Prose>
    <TargetVarianceFigure />
    <H3>BADGE joins a gradient representation with batch diversity</H3>
    <Prose>For a classifier with feature representation z and softmax probabilities p, choose the model's predicted class ŷ = argmaxₖ pₖ. The cross-entropy gradient with respect to each last-layer class-weight vector is</Prose>
    <Equation>{'g_k=(p_k-\\mathbf1[k=\\hat y])z.'}</Equation>
    <Prose>Concatenate those class blocks to make one gradient embedding for the candidate. BADGE uses a diverse sampling procedure based on k-means++ distances in this space. It uses the <strong>single predicted label</strong> to form the gradient; it does not concatenate a separate gradient for every possible hypothetical label. <a href="https://arxiv.org/pdf/1906.03671">Ash and colleagues, §3 and Algorithm 1</a>.</Prose>
    <Prose>For z = [2, −1] and p = [0.6, 0.3, 0.1], ŷ = 0. The three blocks are [−0.8, 0.4], [0.6, −0.3], and [0.2, −0.1], with total Euclidean norm √1.3 ≈ 1.140175. This makes both the representation and class uncertainty visible in the candidate geometry. The resulting diversity still depends on the current model. It cannot discover distinctions that the representation completely removes.</Prose>
    <Prose>The squared-distance sampling is not the farthest-first rule from section 5. After each selected center, recompute each eligible candidate's squared distance to its nearest selected gradient embedding, then sample in proportion to that value. A far candidate is more likely, not certain. A complete implementation must specify its initial-center convention, avoid duplicate identifiers and handle a zero total distance; the drawing conditions on A already being selected rather than hiding that initialization choice.</Prose>
    <GradientDiversityFigure />
    <H3>Importance weighting can expose selection bias, with explicit assumptions</H3>
    <Prose>Return to the fixed four-item loss example from section 7. If an item i is selected with known probability qᵢ &gt; 0 and the target distribution is uniform over four items, the single-query weighted loss is ℓᵢ/(4qᵢ). The possible weighted values are [0, 0.625, 0, 0.625]:</Prose>
    <SelectionBiasFigure weighted />
    <Prose>Their expectation under the query distribution is</Prose>
    <Equation>{'\\sum_iq_i\\frac{\\ell_i}{4q_i}=\\frac14\\sum_i\\ell_i=0.5.'}</Equation>
    <Prose>The weighting corrects the expectation in this specific fixed-model sampling experiment. Zero selection probability prevents this correction for excluded items; tiny probabilities can create high variance. The identity alone does not justify evaluating an adaptively trained model on its own selected training data. Practical importance-weighted active-learning algorithms require additional control of sampling and estimation. <a href="https://cseweb.ucsd.edu/~dasgupta/papers/iwal-icml.pdf">Beygelzimer, Dasgupta, and Langford, the IWAL sampling skeleton and guarantees</a>.</Prose>
    <H3>Calibration can matter without changing a query ranking</H3>
    <Prose>Probability calibration and acquisition ranking are different properties. For binary logits z, global temperature scaling gives p = sigmoid(z/T) with T &gt; 0. Binary uncertainty is largest for the smallest |z/T|. Since dividing every absolute logit by the same positive T keeps their order, this adjustment keeps the entropy query ranking, including ties. It may change reported probabilities substantially while choosing the same next input. This simple result does not carry over directly to every multiclass transformation. The upcoming calibration lesson develops the broader probability-quality question. <a href="https://scikit-learn.org/stable/modules/calibration.html">scikit-learn, temperature scaling definition</a>.</Prose>

    <Anchor id="active-section-9"><section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <H2>{sections[8][1]}</H2>
      <Prose>Try each task before opening its hint or solution. The goal is to explain the selection and its assumptions, rather than recognize a strategy name.</Prose>
      <Practice title="1. A valve with weighted thresholds"
        question="A valve opens when the pressure x reaches its threshold t. Five thresholds remain possible, t = 2, 3, 5, 6 and 9, with prior weights 0.1, 0.1, 0.2, 0.3 and 0.3. You may test the valve at x = 4, 5.5 or 7. Which test minimizes the expected number of surviving thresholds? The tests at x = 4 and x = 5.5 both split the five thresholds two against three; why do they not give the same expectation? What would a test at x = 10 tell you?"
        hint="For each test, list which thresholds would answer 1 (open) and which 0. The probability of an answer is the total weight of the thresholds that give it; multiply it by how many thresholds survive that answer.">
        <Prose>At x = 4, thresholds 2 and 3 answer 1 (weight 0.2) and 5, 6, 9 answer 0 (weight 0.8): the expectation is 0.2 × 2 + 0.8 × 3 = 2.8. At x = 5.5, thresholds 2, 3, 5 answer 1 (weight 0.4) and 6, 9 answer 0 (weight 0.6): 0.4 × 3 + 0.6 × 2 = 2.4. At x = 7, four thresholds answer 1 (weight 0.7) and only 9 answers 0 (weight 0.3): 0.7 × 4 + 0.3 × 1 = 3.1. Test at x = 5.5.</Prose>
        <Prose>Both x = 4 and x = 5.5 leave two thresholds on one side and three on the other, so with equal weights they would tie. The weights decide which side is likely. At x = 4 the three-threshold side carries weight 0.8, so the likely answer leaves three; at x = 5.5 the two-threshold side carries 0.6, so the likely answer leaves two. A test at x = 10 opens the valve for every threshold, so it rules nothing out; an answer 0 there would contradict every candidate and point to a wrong model family or a faulty reading.</Prose>
      </Practice>
      <Practice title="2. Same binary uncertainty, different labels"
        question="A ticket classifier gives two incoming tickets P(urgent) = 1/7 and 6/7. Rank them using least confidence, margin, and entropy. What extra fact would break the tie in a useful way?"
        hint="Each rule is symmetric around 0.5. A tie in model uncertainty need not be a tie in cost or coverage.">
        <Prose>Both have least-confidence score 1/7 ≈ 0.142857, margin 5/7 ≈ 0.714286, and entropy −(1/7) ln(1/7) − (6/7) ln(6/7) ≈ 0.410116 nats. All rules tie. Eligibility, annotation cost, redundancy with the current batch, or a predeclared random tie breaker can determine the choice. The hidden true label cannot be used to break it before acquisition.</Prose>
      </Practice>
      <Practice title="3. A three-member, three-class committee"
        question="Committee P has members [0.8, 0.1, 0.1], [0.1, 0.8, 0.1] and [0.1, 0.1, 0.8]. Committee Q has three members that each predict [1/3, 1/3, 1/3]. Calculate the entropy of the mean, the mean member entropy and the disagreement D for each. Does Q's result prove that more labels cannot help?"
        hint="Both means are the uniform distribution over three classes, whose entropy is ln 3. Each member of P has the same entropy, so their average is that one value.">
        <Prose>Both means are [1/3, 1/3, 1/3], with entropy ln 3 ≈ 1.098612 nats. Each member of P has entropy −0.8 ln 0.8 − 2 × 0.1 ln 0.1 ≈ 0.639032, so P's disagreement is 1.098612 − 0.639032 ≈ 0.459580. Q's members all have entropy ln 3, so its mean member entropy equals the entropy of the mean and D = 0. Zero disagreement says only that the current members agree; a shared model or representation can still be wrong, so it does not prove labels are useless.</Prose>
      </Practice>
      <Practice title="4. Three nearly coincident candidates"
        question="A labeled center K sits at (0, 0). Candidates P (5, 0), Q (5, 0.2) and R (5.1, 0) lie almost on top of each other, with P(class 1) = 0.483, 0.548 and 0.5; candidate S at (0, −2) has P(class 1) = 0.953. The batch budget is two. Which pair does highest-entropy selection choose, which pair does farthest-first choose, and what covering radius does each leave? What can you conclude about accuracy?"
        hint="Rank the four binary entropies first. For farthest-first, recompute every remaining distance after the first choice.">
        <Prose>Entropy ranks R (0.693147), P (0.692569), Q (0.688532) and S (0.189585), so it chooses R and P. Then Q is 0.2 from P, but S is still 2 from K: radius 2. Farthest-first starts from distances 5, 5.003998, 5.1 and 2 to K and chooses R. After R becomes a center, P is 0.1 from it, Q is √0.05 ≈ 0.223607 and S is still 2, so it chooses S. Its radius is ≈ 0.223607. The entropy batch buys almost the same answer twice; the geometric batch reaches a different region. Neither radius says anything about accuracy by itself: the three close points could even carry different labels if the features are incomplete.</Prose>
      </Practice>
      <Practice title="5. The confident mistake"
        question="A logistic model predicts p = 0.99 for an input with feature norm 2. Compute the gradient norm if y = 0 and if y = 1. Then compute the model's own expected gradient norm before observing y."
        hint="Use |p − y| ‖x‖, then weight the two cases by the model's probabilities.">
        <Prose>The norms are 1.98 for y = 0 and 0.02 for y = 1. The model's expectation is 0.01 × 1.98 + 0.99 × 0.02 = 0.0396. A large actual update can be assigned very little probability by a confidently wrong model. Expected-change selection inherits that probability model.</Prose>
      </Practice>
      <Practice title="6. A batch curve that is one batch behind"
        question="A team starts with 10 labels and requests batches of 5, four times. At the start of each round they fit the model, evaluate it, and then send the batch. Their plot has four points labelled 15, 20, 25 and 30 training labels. What did each point actually measure, and what has to change for the last point to mean what its label says?"
        hint="Count the labels in each evaluated fit, round by round. Is any fit made after the last batch arrives?">
        <Prose>Each evaluation happens before that round's batch arrives, so the four points measure models fitted on 10, 15, 20 and 25 labels; every label on the plot is one batch too high. No model fitted on all 30 labels is ever evaluated. Fit and evaluate once more after the fourth batch, giving five points at 10, 15, 20, 25 and 30 labels, or relabel the four points correctly and state that the final model was not evaluated.</Prose>
      </Practice>
      <Practice title="7. A radiology comparison"
        question="A radiology team reports that uncertainty sampling “matches random sampling's accuracy with 40% fewer labels.” The random baseline started from one set of 50 labelled images and the uncertainty run from a different set of 50. Both models were scored on the 300 images the uncertainty model rated most uncertain at the end of its run. Every image was read by two radiologists, with a third reading when they disagreed, while the budget counts images. Identify three problems and propose a repair for each."
        hint="Ask whether the two runs had the same starting point, who chose the evaluation images, and what one unit of the budget actually cost.">
        <Prose>First, the comparison is unpaired: the two strategies started from different labelled sets, so part of the gap may come from the starting sets. Give both strategies the same starting sets, and repeat over several paired starts. Second, the evaluation images were chosen by one of the competitors and concentrate on its hardest cases; that sample neither represents deployment nor treats the two models evenly. Score both on an independent sample drawn for the intended use. Third, the budget counts images, but each image cost two or three readings; report the cost in readings or radiologist time, for both strategies. None of these repairs guarantees a better result, but each makes the claim interpretable.</Prose>
      </Practice>
      <Practice title="8. An independent acquisition experiment"
        question={<>Using the offline program, compare random and entropy acquisition with one predeclared change to the training-label budget, such as fifteen acquired labels. Keep paired initial sets, the same model, and the same development rows. With your environment's Python interpreter, run <Code>banknote-active-learning.py --budget 15 --strategies random entropy --development-only</Code>. This command keeps the final refit and skips test prediction. Save every query identifier, the actual fit count, and the per-run development difference from the output JSON. Explain the observed differences and which changed queries could account for them.</>}
        hint={<>The budget parameter changes the loop bound and final stopping condition together. A mean should be accompanied by the five individual differences. Keep <Code>--development-only</Code> while investigating; the result's final_test list should be empty.</>}>
        <Prose>A complete answer states the budget and comparison protocol; refits after the fifteenth acquisition; produces five paired development results; checks that each run ends with 6 + 15 = 21 training labels; and interprets variation without claiming that five shared-data repetitions are independent population samples. Either direction of the observed difference is acceptable. An explanation that merely announces a winner, omits a final refit, or changes the model for only one strategy does not establish the intended comparison. If further tuning follows, the development set supports that tuning and a separate final evaluation remains necessary.</Prose>
      </Practice>
    </section></Anchor>

    <Anchor id="active-section-10"><section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources">
      <H2>{sections[9][1]}</H2>
      <Prose>For another explanation of the core idea, use the <a href="https://www.youtube.com/watch?v=2BZhsEakEH8">CMU active-learning lecture video</a>, linked from <a href="https://www.cs.cmu.edu/~ninamf/courses/601sp15/lectures.shtml">the official 10-601 course schedule</a>. It is an alternative lecture route on batch selection, selective sampling, and sampling bias. Work through the threshold investigation here after the lecture rather than treating watching as practice.</Prose>
      <Prose>Read the <a href="https://www.cs.cmu.edu/~ninamf/courses/601sp15/slides/20_al_4-1-2015.pdf">companion lecture slides</a>, especially the query settings, the threshold-search example and the sampling-bias discussion.</Prose>
      <Prose>For the reasons active learning can fail as well as help, read <a href="https://cseweb.ucsd.edu/~dasgupta/papers/twoface.pdf">Dasgupta's <em>Two Faces of Active Learning</em></a>, especially the sampling-bias discussion and version-space examples. Compare its arguments with the threshold rulers and with the separate evaluation rows in our experiment.</Prose>
      <Prose>For a wider taxonomy, <a href="https://burrsettles.com/pub/settles.activelearning.pdf">Settles' survey</a> provides a map of query settings, acquisition objectives, and annotation constraints. It is a foundational reference rather than a catalogue of current package APIs. The <a href="https://scikit-activeml.github.io/latest/index.html">scikit-activeml documentation</a> provides an optional software route with pool and stream examples; check the selected release's API and missing-label convention before adapting the experiment.</Prose>
      <Prose>For the advanced mechanisms, return to <a href="https://mlg.eng.cam.ac.uk/pub/pdf/HouHusGha11a.pdf">the BALD derivation</a>, <a href="https://proceedings.mlr.press/v70/gal17a.html">the deep dropout application</a>, <a href="https://arxiv.org/pdf/1708.00489">the core-set objective</a>, <a href="https://arxiv.org/pdf/1906.03671">BADGE's last-layer gradient construction</a>, or <a href="https://cseweb.ucsd.edu/~dasgupta/papers/iwal-icml.pdf">IWAL's treatment of selection probabilities</a>. Each answers a different deeper question; reading one does not make its assumptions apply to every query policy.</Prose>
      <Prose>The next topic in this module is <strong>Evaluation Metrics</strong>. Here, a count correct out of eighty was enough to make the acquisition protocol visible. Next we will ask which errors matter, how a threshold changes precision and recall, why ranking and probability quality differ, and how the evaluation measure should match the decision the model supports.</Prose>
      <Prose><a href="/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml">Continue to Evaluation Metrics: connect each score to the decision it supports.</a></Prose>
    </section></Anchor>
  </div>,
};
