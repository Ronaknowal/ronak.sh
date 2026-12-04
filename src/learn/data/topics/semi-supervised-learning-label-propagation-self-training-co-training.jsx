import { Prose, H2, H3 } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample.jsx';
import { Table } from '../../components/lesson-labs/SemiSupervisedShared.jsx';
import { AssumptionsFigure, ChainStatesFigure, DataAccessFigure, EvidenceFigure, PromotionAuditFigure, SameInputsFigure, auditAccepted, auditWrong } from '../../components/lesson-labs/SemiSupervisedFigures.jsx';
import { BanknoteLab, CoTrainingLab, GraphLab, SelfTrainingLab } from '../../components/lesson-labs/SemiSupervisedLabs.jsx';
import { ConsistencyTargetLab, DegreeNormalizedAgreementFigure } from '../../components/lesson-labs/SemiSupervisedIntuition.jsx';
import { semiSupervisedExamples } from '../semi-supervised-examples.js';

const Equation = ({ children }) => <div className="ssl-equation" tabIndex={0} role="region" aria-label="Mathematical expression"><MathBlock>{children}</MathBlock></div>;

const semiSupervisedLesson = {
  title: 'Semi-Supervised Learning (Label Propagation, Self-Training, Co-Training)',
  readTime: '~60 min read + 90 min practice',
  hasIntegratedGuide: true,
  content: () => <div className="ssl-lesson">
<LessonIntro prerequisites="Weighted averages, basic classification and train/development/test separation. The lesson refreshes its matrix and probability notation where it is needed." sections={[["1-what-information-is-actually-available","1. What information is actually available?"],["2-label-propagation-let-neighboring-examples-constrain-one-another","2. Label propagation: let neighboring examples constrain one another"],["3-label-spreading-soften-the-anchors-without-confusing-the-normalization","3. Label spreading: soften the anchors without confusing the normalization"],["4-self-training-make-a-guess-record-its-origin-then-refit","4. Self-training: make a guess, record its origin, then refit"],["5-co-training-let-another-representation-provide-the-label","5. Co-training: let another representation provide the label"],["6-a-real-experiment-where-the-supervised-baseline-wins","6. A real experiment where the supervised baseline wins"],["7-choose-the-method-by-the-information-it-can-use","7. Choose the method by the information it can use"],["8-optional-depth-what-connects-these-methods-to-later-learning-systems","8. Optional depth: what connects these methods to later learning systems?"],["9-practice-produce-a-decision-and-explain-its-evidence","9. Practice: produce a decision and explain its evidence"],["10-another-route-through-the-subject","10. Another route through the subject"]]}>Use a few observed labels without mistaking every model guess for new evidence. Follow sections 1–7, then practice; section 8 connects these methods to deeper ones and is an optional second pass. Each small investigation shows its result at once: change the control under its drawing and read the sentence beneath it.</LessonIntro>
<Prose>{"You have collected hundreds of documents, but a person has classified only a handful. Reading more documents is easy for the computer. Knowing which category each document belongs to is the expensive part. Can the documents without labels still help you build a classifier?"}</Prose>

<Prose>{"Sometimes. The extra documents reveal vocabulary, recurring patterns and neighborhoods. They do not tell you what those patterns mean. Semi-supervised learning uses "}<strong>{"labeled examples together with unlabeled inputs"}</strong>{", connecting the two through an assumption about the task."}</Prose>

<Prose>{"By the end of this lesson, you should be able to trace a label through a graph, distinguish a human label from a model's guess, run a small experiment that can reject semi-supervised learning, and explain when two representations can teach each other."}</Prose>

<H2>{"1. What information is actually available?"}</H2>

<Prose>{"Write the observed examples as "}<InlineMath>{"L=\\{(x_i,y_i)\\}"}</InlineMath>{" and the unlabeled pool as "}<InlineMath>{"U=\\{x_j\\}"}</InlineMath>{". An input "}<InlineMath>{"x"}</InlineMath>{" might be a feature vector; its label "}<InlineMath>{"y"}</InlineMath>{" is the category to predict. “Unlabeled” means that the learning procedure cannot access its target, even when we keep that target separately to audit a teaching experiment."}</Prose>

<Prose>{"A probabilistic classifier estimates "}<InlineMath>{"p(y=c\\mid x)"}</InlineMath>{", a distribution over the possible classes. In binary classification, estimates "}<InlineMath>{"[0.2,0.8]"}</InlineMath>{" lead to class 1 if we choose the larger entry. The value 0.8 is the model's confidence. It becomes a reliable frequency statement only if the probabilities are appropriately calibrated in the population where we use them."}</Prose>

<Prose>{"There are two distinct destinations for the predictions."}</Prose>

<Table caption="Two destinations for the predictions" headings={['Task', 'What is available during fitting?', 'What must the method produce?']} rows={[
  ['Transductive', "Labels on part of a fixed collection and inputs for the whole collection", "Labels for that collection's remaining items"],
  ['Inductive', 'A training collection with some missing labels', 'A rule that can handle future inputs'],
]} />

<Prose>{"A graph algorithm naturally assigns labels to its existing nodes. Using it for a new document requires an extension: connect the new input to the training collection, or train a prediction rule using the graph. The real experiment in section 6 uses scikit-learn's inductive prediction operation; it never adds development or test inputs to the training graph."}</Prose>

<Prose>{"Before any method, decide who may read which label. The drawing follows the rows of that experiment from fitting to the final report."}</Prose>

<DataAccessFigure />

<Prose>{"Read it from the top. The training pool has 320 rows, one cell each. Only six cells are coloured: those are the observed labels, three per class. The other 314 rows contribute their inputs, but their labels stay hidden from fitting. Seven candidate models are fitted on that pool. The 80 development rows have all their labels visible, and they are used only to score the candidates and keep one by a rule written down in advance. The 80 test rows are scored once, by the selected model, and the report ends the flow. Nothing flows back from the test rows into fitting or selection. So a “six-label” experiment really uses six fitting labels plus 160 evaluation labels, and a model's guess never becomes an observed label."}</Prose>

<H3>{"Why unlabeled inputs cannot solve the task on their own"}</H3>

<Prose>{"Imagine two dense groups of points, one near "}<InlineMath>{"x=-2"}</InlineMath>{" and one near "}<InlineMath>{"x=2"}</InlineMath>{". One task labels the left group 0 and the right group 1. Another task labels points by whether a hidden inspection found a defect, independently of which group they occupy. The input distribution can be identical in both tasks."}</Prose>

<SameInputsFigure />

<Prose>{"Learning the groups accurately helps the first task, once labels identify the groups. It does not reveal the hidden inspection result in the second. Extra knowledge of "}<InlineMath>{"p(x)"}</InlineMath>{" is useful only through a relationship with "}<InlineMath>{"p(y\\mid x)"}</InlineMath>{"."}</Prose>

<Prose>{"Several such relationships are common. The three numbered panels below draw the first three on constructed points: a few labelled marks among many unlabelled ones."}</Prose>

<AssumptionsFigure />

<ul className="ssl-prose-list"><li><strong>{"Local smoothness:"}</strong>{" sufficiently similar inputs tend to have similar targets. In every panel, an unlabelled point is expected to share the label of labelled points close to it."}</li>
<li><strong>{"Cluster or low-density separation:"}</strong>{" a good classification boundary tends to avoid dense regions of the input distribution. Panel 1 puts the boundary in the empty gap, where the assumption says it belongs. Panel 2 cuts through a dense group; if the true labels really change there, density is pointing the wrong way and unlabelled inputs will mislead a method that trusts it."}</li>
<li><strong>{"Manifold structure:"}</strong>{" relevant variation lies near a lower-dimensional surface, and the target changes smoothly along that surface. In panel 3, the two curved bands come close in straight-line distance, yet each band keeps its own label along its length."}</li>
<li><strong>{"Complementary views:"}</strong>{" different representations contain useful evidence about the same target, with sufficiently different mistakes. Section 5 draws this one."}</li></ul>

<Prose>{"A curved sheet of data does not automatically imply that every connected part has one class. “The data have a manifold” and “labels are smooth on this manifold” are separate claims."}</Prose>

<Prose>{"The Gaussian-process lesson made similarity explicit through a covariance kernel. Here we will first express it through graph edges. In both cases, a beautiful similarity picture can encode the wrong relationship."}</Prose>

<H2>{"2. Label propagation: let neighboring examples constrain one another"}</H2>

<Prose>{"Make each example a node. Connect two nodes when their inputs are similar. A nonnegative edge weight "}<InlineMath>{"w_{ij}"}</InlineMath>{" measures the strength of that relationship. For now the graph is undirected, so "}<InlineMath>{"w_{ij}=w_{ji}"}</InlineMath>{", and there are no self-edges."}</Prose>

<Prose>{"Consider a small constructed graph, a chain of four nodes with unit weights:"}</Prose>

<Equation>{" A\\; \\xleftrightarrow{\\;1\\;}\\;B\\;\n \\xleftrightarrow{\\;1\\;}\\;C\\;\n \\xleftrightarrow{\\;1\\;}\\;D,\n \\qquad f_A=0,\\quad f_D=1."}</Equation>

<Prose>{"The endpoints are observed labels. The unknown value "}<InlineMath>{"f_B"}</InlineMath>{" will be a score for class 1. "}<strong>{"Hard clamping"}</strong>{" means that A and D remain fixed while B and C update."}</Prose>

<Prose>{"A weighted average multiplies each neighbor's value by its edge weight, adds the products, then divides by the total incident weight. Repeat that averaging and watch the chain settle. Each unknown node is updated from the "}<strong>{"previous"}</strong>{" state of its neighbours, then the endpoints are restored:"}</Prose>

<ChainStatesFigure />

<Prose>{"Start with B and C at 0.5, half peach. In update 1, B averages A = 0 and C = 0.5 and drops to 0.25; C averages B = 0.5 and D = 1 and rises to 0.75. In update 2 each reads the other's new value: B = (0 + 0.75)/2 = 0.375 and C = (0.25 + 1)/2 = 0.625. The values swing around the answer and close in on it. A single update is not the solution, and changing the update order would produce a different intermediate trace."}</Prose>

<Prose>{"At equilibrium the averages no longer change:"}</Prose>

<Equation>{" f_B=\\frac{f_A+f_C}{2}=\\frac{f_C}{2},\n \\qquad\n f_C=\\frac{f_B+f_D}{2}=\\frac{f_B+1}{2}."}</Equation>

<Prose>{"Substitute the first equation into the second: "}<InlineMath>{"f_C=(f_C/2+1)/2"}</InlineMath>{", hence "}<InlineMath>{"f_C=2/3"}</InlineMath>{" and "}<InlineMath>{"f_B=1/3"}</InlineMath>{", the fourth drawing. Thresholding at 0.5 assigns B to class 0 and C to class 1. This is a consequence of the edges and boundary labels, not an additional observation about B or C."}</Prose>

<Table caption="Synchronous updates on the four-node chain" headings={['Update', 'A', 'B', 'C', 'D']} rows={[
  ['Start', '0', '0.5', '0.5', '1'], ['1', '0', '0.25', '0.75', '1'], ['2', '0', '0.375', '0.625', '1'],
  ['3', '0', '0.3125', '0.6875', '1'], ['Equilibrium', '0', '1/3', '2/3', '1'],
]} />

<H3>{"One shortcut can reverse a prediction"}</H3>

<Prose>{"The last drawing adds an edge from B directly to D with weight 2. Now B receives two units of influence from the class-1 anchor:"}</Prose>

<Equation>{" f_B=\\frac{0+f_C+2}{4},\\qquad f_C=\\frac{f_B+1}{2}."}</Equation>

<Prose>{"The solution is "}<InlineMath>{"f_B=5/7"}</InlineMath>{" and "}<InlineMath>{"f_C=6/7"}</InlineMath>{". B changes class. Adding unlabeled examples can create similar bridges in a feature graph, so collecting more examples can alter predictions far from their immediate neighbors."}</Prose>

<Prose>{"Which edges decide B's side, and what happens when B loses its path to an anchor? The drawing below starts from the plain chain with the B–D shortcut at weight 0. Choose an edge, or click it in the drawing, and set its weight; the two buttons switch between hard clamping and the soft anchoring of section 3."}</Prose>

<GraphLab />

<Prose>{"Set the B–D shortcut to 2 to reproduce the last drawing above. Then set A–B and B–C to 0 while the shortcut is 0: B keeps no edge to anything, its square goes dashed, and no value is defined for it. Raise the shortcut again and B rejoins the class-1 side. In soft mode A and D drift away from 0 and 1, which section 3 explains."}</Prose>

<H3>{"Why this is also an electrical circuit"}</H3>

<Prose>{"Interpret each edge weight as a conductance, the inverse of resistance. Hold A at voltage 0 and D at voltage 1. At an interior node, total incoming current equals total outgoing current:"}</Prose>

<Equation>{" \\sum_j w_{ij}(f_i-f_j)=0."}</Equation>

<Prose>{"Rearranging gives precisely the weighted-average equation. A strong edge resists a large disagreement between its endpoints. This analogy gives a useful diagnostic: a mislabeled boundary node can influence a whole well-connected region."}</Prose>

<Prose>{"There is also a random-walk interpretation. Starting at B, repeatedly choose a neighbor with probability proportional to the edge weight. Stop on reaching a labeled node. On this graph, the chance of hitting the class-1 endpoint first is "}<InlineMath>{"1/3"}</InlineMath>{". This probabilistic interpretation belongs to the specified walk and boundary problem; it does not establish calibration for real-world class labels. These connections are developed in "}<a href={"https://pages.cs.wisc.edu/~jerryzhu/pub/zgl.pdf"}>{"Zhu, Ghahramani and Lafferty's harmonic-function formulation"}</a>{"."}</Prose>

<H3>{"The compact matrix form"}</H3>

<Prose>{"Let "}<InlineMath>{"W"}</InlineMath>{" contain the edge weights, and let "}<InlineMath>{"D"}</InlineMath>{" be diagonal with "}<InlineMath>{"D_{ii}=\\sum_j w_{ij}"}</InlineMath>{". The graph Laplacian is "}<InlineMath>{"L_g=D-W"}</InlineMath>{". It measures disagreement: for a vector "}<InlineMath>{"f"}</InlineMath>{","}</Prose>

<Equation>{" f^\\top L_g f=\\frac12\\sum_{i,j} w_{ij}(f_i-f_j)^2."}</Equation>

<Prose>{"The factor "}<InlineMath>{"1/2"}</InlineMath>{" avoids counting both directions of each undirected edge twice. Minimizing this disagreement while keeping labeled values fixed produces the harmonic equations."}</Prose>

<Prose>{"Partition the rows into labeled positions "}<InlineMath>{"\\ell"}</InlineMath>{" and unlabeled positions "}<InlineMath>{"u"}</InlineMath>{":"}</Prose>

<Equation>{" (L_g)_{uu}f_u=W_{u\\ell}y_\\ell."}</Equation>

<Prose>{"Solve this linear system instead of explicitly forming its inverse. For a finite undirected graph with nonnegative weights, every connected component containing unknown nodes needs a labeled anchor for this boundary solution to be unique. An unanchored component admits an arbitrary constant value; no boundary label chooses that constant. That is the dashed B in the investigation above."}</Prose>

<Prose>{"For more than two classes, use one score column per class and solve the same problem for each one. A one-hot label for class 2 in a three-class task is "}<InlineMath>{"[0,0,1]"}</InlineMath>{": all its mass goes in the third column."}</Prose>

<H3>{"Build the graph deliberately"}</H3>

<Prose>{"A common edge weight is"}</Prose>

<Equation>{" w_{ij}=\\exp(-\\gamma\\|x_i-x_j\\|^2),\\qquad i\\ne j."}</Equation>

<Prose>{"Small "}<InlineMath>{"\\gamma"}</InlineMath>{" connects more distant points strongly; large "}<InlineMath>{"\\gamma"}</InlineMath>{" concentrates influence nearby. Feature units matter: a coordinate measured in thousands can dominate another measured in fractions unless the metric or scaling addresses that difference."}</Prose>

<Prose>{"A nearest-neighbor graph keeps only local connections. Its construction choices matter too: directed neighbor lists, their undirected union, and their mutual-neighbor intersection produce different graphs. A two-dimensional projection of four-dimensional features is a viewing aid, not proof that an edge is wrong. Inspect neighbors in the representation actually used."}</Prose>

<H2>{"3. Label spreading: soften the anchors without confusing the normalization"}</H2>

<Prose>{"Hard propagation treats the observed labels as fixed boundary conditions. Sometimes an observed label could be wrong, or we want a regularized balance between neighbor agreement and label fidelity."}</Prose>

<Prose>{"Define"}</Prose>

<Equation>{" S=D^{-1/2}WD^{-1/2},\\qquad\n F^{(t+1)}=\\alpha S F^{(t)}+(1-\\alpha)Y,\n \\quad 0\\leq\\alpha<1."}</Equation>

<Prose><InlineMath>{"F"}</InlineMath>{" now has one column per class. "}<InlineMath>{"Y"}</InlineMath>{" contains one-hot rows at labeled nodes and "}<strong>{"zero rows at unlabeled nodes"}</strong>{". Those zeros mean no injected label evidence. They are not a 50–50 class estimate."}</Prose>

<Prose>{"Each update mixes propagated evidence with a fresh injection of the observed labels. Labeled rows can change, so this is soft anchoring. The normalized matrix "}<InlineMath>{"S"}</InlineMath>{" is symmetric, but it is "}<strong>{"not a row-stochastic transition matrix"}</strong>{". For our four-node chain, its row sums are approximately "}<InlineMath>{"[0.7071,1.2071,1.2071,0.7071]"}</InlineMath>{". The random-walk matrix is "}<InlineMath>{"P=D^{-1}W"}</InlineMath>{", whose non-isolated rows sum to one."}</Prose>

<Prose>{"At a fixed point:"}</Prose>

<Equation>{" (I-\\alpha S)F=(1-\\alpha)Y."}</Equation>

<Prose>{"The drawing shows that fixed point on the same chain with "}<InlineMath>{"\\alpha=0.8"}</InlineMath>{": for each node, the raw evidence for both classes above and the normalized class-1 readout below."}</Prose>

<EvidenceFigure />

<Prose>{"Start with B. Its raw class-1 evidence is about 0.149652 and its class-0 evidence 0.254409, so the upper bar is mostly blue and shorter than the bars at the anchors. Normalize that row for a distribution-shaped display:"}</Prose>

<Equation>{" \\frac{0.149652}{0.254409+0.149652}\\approx0.370370."}</Equation>

<Prose>{"This differs from hard propagation's "}<InlineMath>{"1/3"}</InlineMath>{". At A, the normalized class-1 score is about 0.197531 even though its observed label is 0: soft anchoring has an observable effect. The total evidence also differs from node to node, which is why the raw bars are not all the same length and why the readout divides each row by its own total."}</Prose>

<Prose>{"An unanchored connected component also receives no evidence and has zero scores under this update. Do not divide by a zero row sum or turn the first column of an all-zero tie into a confident label."}</Prose>

<H3>{"What the regularizer asks for"}</H3>

<Prose>{"For this symmetric graph, the fixed point minimizes"}</Prose>

<Equation>{" J(F)=\\alpha\\,\\operatorname{tr}\\!\\left(F^\\top(I-S)F\\right)\n       +(1-\\alpha)\\|F-Y\\|_F^2."}</Equation>

<Prose>{"The first term penalizes disagreement after degree normalization; the second penalizes departure from the injected evidence. Taking the derivative and setting it to zero gives "}<InlineMath>{"(I-\\alpha S)F=(1-\\alpha)Y"}</InlineMath>{". This connects the update to an optimization problem rather than a visual blending trick. "}<a href={"https://proceedings.neurips.cc/paper_files/paper/2003/file/87682805257e619d49b8e0dfdc14affa-Paper.pdf"}>{"Zhou and colleagues"}</a>{" develop the local-and-global-consistency approach."}</Prose>

<Prose>{"To unpack “degree normalization,” inspect one score column "}<InlineMath>{"f"}</InlineMath>{" on nodes with positive degree. Its graph term is"}</Prose>

<Equation>{"f^\\top(I-S)f=\\frac12\\sum_{i,j}w_{ij}\\left(\\frac{f_i}{\\sqrt{d_i}}-\\frac{f_j}{\\sqrt{d_j}}\\right)^2."}</Equation>

<Prose>{"The quantities being compared are "}<InlineMath>{"f_i/\\sqrt{d_i}"}</InlineMath>{", not the raw scores. Take a three-node unit-weight chain A—B—C, whose degrees are "}<InlineMath>{"[1,2,1]"}</InlineMath>{". The two panels below draw two constructed score columns on it."}</Prose>

<DegreeNormalizedAgreementFigure />

<Prose>{"In the first panel the raw scores "}<InlineMath>{"[1,1,1]"}</InlineMath>{" are equal, yet B's normalized bar is shorter, so the normalized disagreement is not zero. In the second, the raw scores "}<InlineMath>{"[1,\\sqrt2,1]"}</InlineMath>{" differ, but all three normalized bars are equal and the disagreement vanishes. This is why replacing "}<InlineMath>{"S"}</InlineMath>{" with an ordinary neighbor average silently changes the regularizer. We assume positive degrees in this identity; isolated nodes need the separate zero-degree convention discussed above."}</Prose>

<Prose>{"The error obeys "}<InlineMath>{"E^{(t+1)}=\\alpha S E^{(t)}"}</InlineMath>{". Since the eigenvalues of this normalized adjacency lie in "}<InlineMath>{"[-1,1]"}</InlineMath>{", the Euclidean error norm contracts by at most "}<InlineMath>{"\\alpha"}</InlineMath>{" per step. Increasing "}<InlineMath>{"\\alpha"}</InlineMath>{" toward one can slow convergence considerably: "}<InlineMath>{"0.99^{100}\\approx0.366"}</InlineMath>{", and "}<InlineMath>{"0.99^{500}\\approx0.00657"}</InlineMath>{". A worst-case reduction to "}<InlineMath>{"10^{-6}"}</InlineMath>{" needs 1,375 steps at that factor. Use a residual or convergence criterion, not an animation that declares victory after an arbitrary number of frames."}</Prose>

<H3>{"Reproduce the two different solutions"}</H3>

<Prose>{"Install NumPy with "}<code>{"python -m pip install numpy"}</code>{", save this complete program as "}<code>{"graph-solutions.py"}</code>{", and run "}<code>{"python graph-solutions.py"}</code>{". It constructs only the four-node anchored chain, so the inverse square-root degrees are defined and the hard system has a unique solution."}</Prose>

<RunnableExample example={semiSupervisedExamples[0]} /><p className="lesson-note"><a href={semiSupervisedExamples[0].download} download>Download the exact Python program</a></p>

<Prose>{"The outputs are hard B,C = [0.333333, 0.666667] and soft class-1 readout = [0.197531, 0.370370, 0.629630, 0.802469], with evidence at all four nodes. A zero row in the guarded division is storage for an unavailable readout; its evidence flag must remain false. To add isolated nodes, also guard zero degrees and check component anchoring before solving the hard system."}</Prose>

<H2>{"4. Self-training: make a guess, record its origin, then refit"}</H2>

<Prose>{"Self-training does not require an explicit graph. Start with a supervised classifier trained on "}<InlineMath>{"L"}</InlineMath>{". Use it to propose labels for "}<InlineMath>{"U"}</InlineMath>{". Add a selected subset of these pseudo-labels to training, then fit again."}</Prose>

<Prose>{"The loop has six concrete operations:"}</Prose>

<ol className="ssl-prose-list"><li>{"Fit using observed labels and previously accepted pseudo-labels."}</li>
<li>{"Predict class probabilities for the remaining unlabeled inputs."}</li>
<li>{"Accept a prediction only when the selection rule allows it; a common rule is "}<InlineMath>{"\\max_c p(c\\mid x)\\geq\\tau"}</InlineMath>{"."}</li>
<li>{"Store its predicted class, confidence, round and provenance."}</li>
<li>{"Refit with the expanded labeled collection."}</li>
<li>{"Stop when no candidates qualify, the pool is exhausted, the round budget is reached, or a predeclared development criterion chooses an earlier model."}</li></ol>

<Prose>{"The last returned model must include the final accepted batch. Returning the model fitted just before the last promotion silently drops that batch's influence."}</Prose>

<H3>{"Watch a boundary move for the wrong reason"}</H3>

<Prose>{"For a transparent mechanism, use a one-dimensional prototype classifier. Each class prototype "}<InlineMath>{"\\mu_c"}</InlineMath>{" is the average of its currently labeled inputs. Its score is"}</Prose>

<Equation>{" p(c\\mid x)=\n \\frac{\\exp(-(x-\\mu_c)^2)}\n {\\exp(-(x-\\mu_0)^2)+\\exp(-(x-\\mu_1)^2)}."}</Equation>

<Prose>{"These are deliberately chosen model scores, not calibrated probabilities. With equal distance scales, the decision boundary lies halfway between the two prototypes."}</Prose>

<Prose>{"Start with observed "}<InlineMath>{"(-2,0)"}</InlineMath>{" and "}<InlineMath>{"(2,1)"}</InlineMath>{", unlabeled inputs "}<InlineMath>{"[-1,0,1,3]"}</InlineMath>{" and threshold 0.8. The drawing traces the loop one row per round, and a query at "}<InlineMath>{"x=1.25"}</InlineMath>{" that never enters fitting rides along beneath each row. What happens to the boundary when one unlabeled point sits far from the rest? The slider moves the fourth unlabeled point, the one that starts at 3."}</Prose>

<SelfTrainingLab />

<Prose>{"Read the default rows from the top. At the start the prototypes are the observed points, −2 and 2, so the boundary is 0. In round 1, −1 scores above 0.8 for class 0, and 1 and 3 score above 0.8 for class 1; all three are accepted as dashed guesses. The class-0 prototype becomes (−2 − 1)/2 = −1.5, the class-1 prototype (2 + 1 + 3)/3 = 2, and the boundary moves to 0.25. The input 0 now receives a class-0 score of about 0.852, so round 2 accepts it. The final prototypes are −1 and 2, giving boundary 0.5."}</Prose>

<Prose>{"Now drag the fourth point to 9. The first positive batch pulls the class-1 prototype to 4, and after the next promotion the boundary is 1.5. The query at 1.25 changes from class 1 to class 0 solely because of that unlabeled point's influence. Whether the change helps depends on the query's real label, which the procedure does not know."}</Prose>

<Prose>{"This feedback is "}<strong>{"confirmation bias"}</strong>{": an incorrect prediction can enter the training data and help generate more incorrect predictions. Raising the threshold can reduce promotions; it does not certify the ones that remain. A class that is initially harder to recognize can also receive fewer pseudo-labels, amplifying imbalance."}</Prose>

<Prose>{"Possible responses include improving the seed coverage, changing the representation, auditing a random sample of proposed labels, weighting pseudo-labels less strongly, or stopping sooner on labeled development evidence. Each changes a specific part of the loop. None removes the need to measure the result."}</Prose>

<H3>{"Why this is not automatically expectation–maximization"}</H3>

<Prose>{"The mixture-model lesson used EM with a generative model "}<InlineMath>{"p_\\theta(x,y)"}</InlineMath>{". Unlabeled inputs contribute "}<InlineMath>{"\\log\\sum_y p_\\theta(x,y)"}</InlineMath>{" to its likelihood, and an E-step computes latent-label responsibilities under that model."}</Prose>

<Prose>{"For a purely conditional classifier, summing "}<InlineMath>{"p_\\theta(y\\mid x)"}</InlineMath>{" over its classes gives 1. The corresponding unlabeled log term is "}<InlineMath>{"\\log 1=0"}</InlineMath>{"; it cannot train the classifier by itself. Pseudo-labeling adds an extra assumption or objective. A thresholded, hard-label refitting loop is not automatically an EM algorithm and does not inherit EM's likelihood-ascent argument."}</Prose>

<H2>{"5. Co-training: let another representation provide the label"}</H2>

<Prose>{"Suppose one classifier reads a web page's body and another reads the text of incoming links. A page with an unfamiliar body may still receive informative incoming links. One view can label an example whose other view is currently difficult, giving the other learner a new training pair."}</Prose>

<Prose>{"This is the purpose of two views: "}<strong>{"useful evidence that is not merely a duplicate of the same mistake"}</strong>{". Splitting a feature vector in half does not establish that property."}</Prose>

<Prose>{"A small constructed categorical version exposes the transfer without hiding it inside a large classifier. In each view, the learner remembers a category-to-class rule if all training labels it has seen for that category agree. It abstains on unseen or contradictory categories. The drawing lists seven rows; each row is one object seen twice, a colour in view 1 and a shape in view 2, and only rows 0 and 1 carry observed labels. It opens after two exchange rounds; step it to see how far the labels travel."}</Prose>

<CoTrainingLab />

<Prose>{"Initially, view 1 knows red→0 and blue→1; view 2 knows round→0 and square→1. Follow the cyan R1 arrows. In round 1, view 1 proposes class 0 for row 2 because it is red. The recipient learns triangle→0 from "}<strong>{"its own feature"}</strong>{" on that row. View 2 proposes class 1 for row 4 because it is a square, teaching view 1 orange→1."}</Prose>

<Prose>{"Now the dashed R2 arrows. Triangle→0 lets view 2 teach green→0 through row 3. Orange→1 lets view 1 teach hexagon→1 through row 5. Rows 2 and 4 also carry R2 arrows back the other way; those confirmations repeat a label the row already had and are not new independent evidence."}</Prose>

<Prose>{"Row 6 is different: red says 0 while square says 1, marked by the rose cross. Our declared conflict rule is to defer both offers on a conflicting row. The disagreement exposes a failure of the category-consistency assumptions. It does not tell us which view is correct. Step on: round 3 only confirms rows 3 and 5 in the other direction, and round 4 finds no offers, so the loop stops."}</Prose>

<H3>{"A complete, inspectable co-training procedure"}</H3>

<Prose>{"The companion "}<a href={"/learn-assets/semi-supervised-learning/cotrain-categories.py"}>{"categorical co-training program"}</a>{" implements exactly this exercise with Python's standard library. Save it beside your working files and run "}<code>{"python cotrain-categories.py"}</code>{"."}</Prose>

<Prose>{"Its rule learner groups received labels by category, keeping a rule only when the set has one member. During a round, both learners fit first and make all proposals before either receives a new label. Each learner has its own training-label array. An accepted offer is stored only in the recipient's array, using the recipient's representation on that row. Conflicting proposals are deferred; labels the recipient already holds are kept. Iteration stops on no offers or after eight rounds. Its printed offers have the form (row, donor view, recipient view, label)."}</Prose>

<RunnableExample example={semiSupervisedExamples[1]} /><p className="lesson-note"><a href={semiSupervisedExamples[1].download} download>Download the complete co-training program</a></p>

<Prose>{"The four printed rounds match the four steps of the drawing. The final view-1 rules include green→0 and orange→1; view 2 includes triangle→0 and hexagon→1. Run the duplicate-view case and the unresolved view-1 row indices are "}<InlineMath>{"[3,4,5]"}</InlineMath>{": a view that copies the other has nothing new to offer. The exercise teaches the information flow and its failure conditions, not the accuracy of a real document classifier."}</Prose>

<Prose><a href={"https://www.cs.cmu.edu/~avrim/Papers/cotrain.pdf"}>{"Blum and Mitchell's co-training paper"}</a>{" gives a theoretical setting with compatible views, conditional independence given the target, a weakly useful starting predictor and noise-learnability conditions. That result is not a universal label-budget guarantee for every practical exchange loop."}</Prose>

<Prose>{"Conditional independence means that, "}<strong>{"within a fixed true class"}</strong>{", observing view 1’s features does not change the distribution of view 2. Merely observing agreement, splitting features, or reporting a low overall error correlation does not establish it. Practical co-training can be investigated when the theorem's assumptions are imperfect, but the experiment must earn its own conclusion."}</Prose>

<Prose>{"For a real system, specify separate preprocessing for the views, a shared target definition, promotion thresholds, conflict handling, class imbalance treatment, stopping criteria and label provenance. Evaluate each view and the chosen combination on the same held-out rows. Never feed view-2 features to a model trained to interpret view-1 coordinates."}</Prose>

<H2>{"6. A real experiment where the supervised baseline wins"}</H2>

<Prose>{"We will use four wavelet-derived measurements from the "}<a href={"https://archive.ics.uci.edu/dataset/267/banknote+authentication"}>{"UCI Banknote Authentication dataset"}</a>{", contributed by Volker Lohweg. The four features are variance, skewness, curtosis and entropy. The source uses class codes 0 and 1; this exercise keeps those codes rather than guessing their semantic mapping."}</Prose>

<Prose>{"Download the accompanying "}<a href={"/learn-assets/semi-supervised-learning/banknote-subset.csv"}>{"480-row CSV"}</a>{" and keep its "}<a href={"/learn-assets/semi-supervised-learning/data-provenance.md"}>{"provenance record"}</a>{". It is a deterministic subset of the 1,372-row dataset, shared under CC BY 4.0. The first 320 rows of the file form the training pool; the next 80 are development data and the final 80 are the locked test set. This is the protocol drawn in section 1."}</Prose>

<Prose>{"We reveal the first three training-pool labels from each class: six labels, with both classes deliberately represented. The other 314 training labels are unavailable to fitting. This balanced seed selection simulates an oracle; six arbitrary labels would not necessarily cover both classes."}</Prose>

<Prose>{"There are also 80 development and 80 test labels. "}<strong>{"Six training labels does not mean six labels for the whole project."}</strong>{" We keep this evaluation cost visible because tiny-label demonstrations can otherwise hide most of their human supervision in model selection."}</Prose>

<Prose>{"Standardization fits all 320 training inputs and no development or test inputs. Every candidate uses that same label-free representation. Our logistic baseline is consequently a supervised classifier with shared unlabeled preprocessing, a controlled comparison of classifier changes rather than a strict no-unlabeled-input system."}</Prose>

<Prose>{"The candidates are specified before looking at development results:"}</Prose>

<ul className="ssl-prose-list"><li>{"Logistic regression with "}<InlineMath>{"C=1"}</InlineMath>{" on the six observed labels."}</li>
<li>{"A 3-nearest-neighbor classifier on the same labels."}</li>
<li>{"RBF label spreading with "}<InlineMath>{"\\alpha=0.2"}</InlineMath>{" and "}<InlineMath>{"\\gamma"}</InlineMath>{" set to 0.25, 1 or 4."}</li>
<li>{"Logistic self-training with thresholds 0.8 or 0.95 and at most ten rounds."}</li></ul>

<Prose>{"No model sees hidden training truth to decide its promotions. That truth is opened only for the final instructional audit of how the guesses went wrong."}</Prose>

<H3>{"Run the experiment"}</H3>

<Prose>{"Use a Python environment with NumPy and scikit-learn ("}<code>{"python -m pip install numpy scikit-learn"}</code>{"). Save the following complete program as "}<code>{"banknote-experiment.py"}</code>{" beside the CSV and run "}<code>{"python banknote-experiment.py"}</code>{". The checked run used Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1; scikit-learn 1.7.2 prints the same lines."}</Prose>

<RunnableExample example={semiSupervisedExamples[2]} /><p className="lesson-note"><a href={semiSupervisedExamples[2].download} download>Download the exact Python program</a></p>

<Prose>{"The development results are:"}</Prose>

<Table caption="Development accuracy of the seven candidates" headings={['Candidate', 'Correct / 80', 'Accuracy']} rows={[
  ['Logistic baseline', '72', '0.9000'], ['3-neighbor baseline', '63', '0.7875'],
  [<>Spreading, <InlineMath>{"\\gamma=0.25"}</InlineMath></>, '61', '0.7625'], [<>Spreading, <InlineMath>{"\\gamma=1"}</InlineMath></>, '59', '0.7375'],
  [<>Spreading, <InlineMath>{"\\gamma=4"}</InlineMath></>, '65', '0.8125'], [<>Self-training, <InlineMath>{"\\tau=0.8"}</InlineMath></>, '59', '0.7375'],
  [<>Self-training, <InlineMath>{"\\tau=0.95"}</InlineMath></>, '72', '0.9000'],
]} />

<Prose>{"The 0.95 self-training run promotes no examples, so it is the logistic baseline again. The predeclared tie rule selects that simpler baseline. It correctly predicts "}<strong>{"72 of the 80 locked test rows"}</strong>{". We do not refit on development labels, so the six-label training comparison stays intact."}</Prose>

<Prose>{"The 0.8 run tells a more revealing story. Each bar below is one promotion round: how many pseudo-labels it accepted, split by whether the offline audit found them right or wrong."}</Prose>

<PromotionAuditFigure />

<Table caption="Pseudo-labels accepted and found wrong in the offline audit, threshold 0.8" headings={['Promotion round', 'Newly accepted', 'Wrong in the offline audit']}
  rows={auditAccepted.map((accepted, i) => [String(i + 1), String(accepted), String(auditWrong[i])])} />

<Prose>{"Its first batch looks excellent. Later guesses become increasingly unreliable as the training labels feed back into the decision boundary. It accepts 252 pseudo-labels, including 73 wrong ones, and leaves 62 training examples unlabeled. Increasing the training set's apparent size has not increased its trustworthy information."}</Prose>

<Prose>{"Where do those guesses land? The next drawing places the 320 pool rows by two of their four standardized features, variance across and skewness up. It is a viewing aid: the classifier uses all four features, so a boundary drawn here would not be the model's boundary. The slider shows the accepted guesses through a chosen round."}</Prose>

<BanknoteLab />

<Prose>{"At round 1 the 48 guesses sit in two compact patches: 24 class-0 circles beside the two class-0 seeds at the upper right, and 24 class-1 squares around the lowest class-1 seed. The audit finds none of them wrong. From round 2 each patch grows toward the other, and the rose crosses appear where the growing patches meet: wrong class-0 guesses in a band across the upper left and the middle, wrong class-1 guesses in a band below the centre. Every guess accepted in rounds 6 and 7 is wrong. The model was most confident beside its seeds, and each refit carried that confidence into the region the seeds said least about."}</Prose>

<Prose>{"The appropriate conclusion is narrow: under this subset, seed policy, representation and candidate set, the measured evidence selects the baseline. It does not establish that SSL always fails on banknotes, or that a differently tuned graph cannot work. The useful action is to keep the baseline and investigate a specific representation or label-coverage hypothesis before launching another experiment."}</Prose>

<H2>{"7. Choose the method by the information it can use"}</H2>

<Table caption="Which method to investigate for which structure" headings={['Available structure', 'Candidate to investigate', 'First thing to inspect']} rows={[
  ['Meaningful pairwise similarities and a fixed collection', 'Graph propagation or spreading', 'Neighbor quality, cross-class shortcuts and unanchored components'],
  ['A reasonable initial classifier and many relevant inputs', 'Self-training', 'Pseudo-label correctness by class and round, with observed-label comparison'],
  ['Two representations with complementary evidence', 'Co-training', 'View-specific errors, transfer provenance and conflicts'],
  ['Label-preserving transformations', 'Consistency-based learning', "Whether each transformation preserves this task's target"],
]} />

<Prose>{"For an annotation team, a graph can expose islands with no labeled anchor and suggest where one additional label might matter. For linked biological entities, neighborhood information can suggest a function, but an interaction edge is not automatically evidence for the same function. For paired audio and visual observations, agreement can be informative, yet common background artifacts may make both views wrong together. These are questions to test, not automatic reasons to adopt SSL."}</Prose>

<H3>{"Keep the compute proportional to the collection"}</H3>

<Prose>{"A dense graph on "}<InlineMath>{"n"}</InlineMath>{" nodes stores "}<InlineMath>{"n^2"}</InlineMath>{" weights. At 100,000 nodes, one float64 weight matrix alone takes "}<InlineMath>{"8\\times10^{10}"}</InlineMath>{" bytes, about 80 GB before scores, copies or overhead. That storage calculation follows from dimensions; it is not a timing benchmark."}</Prose>

<Prose>{"A sparse graph with "}<InlineMath>{"E"}</InlineMath>{" stored directed edges takes roughly "}<InlineMath>{"O(E+n)"}</InlineMath>{" graph storage plus "}<InlineMath>{"O(nC)"}</InlineMath>{" scores for "}<InlineMath>{"C"}</InlineMath>{" classes. The graph multiplication costs "}<InlineMath>{"O(EC)"}</InlineMath>{", and adding the label evidence and updating all scores adds "}<InlineMath>{"O(nC)"}</InlineMath>{". Constructing the nearest-neighbor graph can itself be expensive, especially in high dimensions, and symmetrizing it can increase the number of stored edges. Count indices and row pointers as well as weight values."}</Prose>

<Prose>{"Self-training's cost is the sum of fitting and prediction over its rounds, not one supervised fit. Co-training can require two such fitting sequences. Cache representations that do not change; avoid repeated full graph construction when only a display changes; keep the labeled and pseudo-labeled provenance separate from the numerical arrays."}</Prose>

<H3>{"Put the common failure checks in one place"}</H3>

<Prose>{"Ask whether training and unlabeled examples share the relevant target space; whether all important classes appear among the seeds; whether the graph or augmentation encodes the intended similarity; and whether the development labels are sufficient for the comparison you are making."}</Prose>

<Prose>{"Keep test inputs out of inductive training preprocessing, even when their labels are hidden. If you intentionally use all inputs for a transductive problem, state that protocol and evaluate that task. Do not use hidden benchmark labels for stopping, then describe the loop as unlabeled."}</Prose>

<Prose>{"Class-balanced promotion can be a hypothesis when one class is being ignored. It also imposes a selection policy, and an equal quota may be inappropriate for unequal real prevalence. A high threshold, a nice cluster plot and agreement between models each provide a different kind of evidence; none alone proves correctness."}</Prose>

<Prose><a href={"https://arxiv.org/pdf/1804.09170"}>{"Oliver and colleagues' evaluation study"}</a>{" is a useful reminder to compare underlying models fairly, account for validation labels and investigate mismatched unlabeled data."}</Prose>

<H2>{"8. Optional depth: what connects these methods to later learning systems?"}</H2>

<H3>{"Generative models and low-density boundaries"}</H3>

<Prose>{"A generative mixture can use all inputs to estimate where components lie, while observed labels help connect components to classes. The benefit depends on whether the model's component assumptions match the task. Better input-density fit does not imply better classification."}</Prose>

<Prose>{"A transductive support-vector method instead searches for labels and a large-margin boundary jointly, encouraging separation in low-density regions. The discrete unknown labels make this a harder optimization problem than ordinary supervised convex SVM fitting. Entropy regularization encourages confident predictions on unlabeled inputs; it needs safeguards because confidently assigning everything to one class can satisfy a confidence objective poorly aligned with the task."}</Prose>

<Prose>{"Manifold regularization combines a supervised loss, a function-complexity penalty and graph disagreement. Schematically:"}</Prose>

<Equation>{" \\frac1{|L|}\\sum_{i\\in L}\\ell(y_i,f(x_i))\n +\\lambda_A\\|f\\|_{\\mathcal H}^2\n +\\lambda_I f(X)^\\top L_g f(X)."}</Equation>

<Prose>{"The first term learns from observed labels, the second controls the prediction rule and the third lets the input geometry constrain it. The kernel space connects back to the Gaussian-process lesson; the graph term connects to section 2. Constants depend on the formulation, so keep them when reproducing a specific algorithm."}</Prose>

<Prose>{"Confidence alone cannot supply the class balance. For two unlabeled examples, predictions "}<InlineMath>{"[0.5,0.5]"}</InlineMath>{" each have entropy "}<InlineMath>{"\\log 2"}</InlineMath>{". Assigning both "}<InlineMath>{"[0.99,0.01]"}</InlineMath>{" lowers each entropy to about 0.056 nats, even if the true classes differ. Observed-label loss and the other structural assumptions are therefore doing essential work alongside confidence."}</Prose>

<H3>{"Deep consistency and teacher–student learning"}</H3>

<Prose>{"In "}<a href={"https://arxiv.org/pdf/2001.07685"}>{"FixMatch"}</a>{", a weakly augmented input supplies a pseudo-label; a strongly augmented version is trained toward it:"}</Prose>

<Equation>{" q=p_\\theta(\\cdot\\mid a_{\\rm weak}(x)),\\quad\n \\hat y=\\arg\\max_c q_c,\\quad\n \\ell_u=\\mathbf1[\\max q\\geq\\tau]\\,\n       [-\\log p_\\theta(\\hat y\\mid a_{\\rm strong}(x))]."}</Equation>

<Prose>{"Treat the selected target and acceptance decision as fixed for that gradient update. Average over the specified unlabeled batch and combine with supervised loss using a weight "}<InlineMath>{"\\lambda_u"}</InlineMath>{". A horizontal flip may preserve an animal category but alter the interpretation of a character. The transformation is part of the modeling assumption."}</Prose>

<Prose>{"For a numerical reading, let the weak view output "}<InlineMath>{"[0.02,0.98]"}</InlineMath>{" and use threshold 0.95. The accepted target is class 1. If the strong view outputs "}<InlineMath>{"[0.6,0.4]"}</InlineMath>{", its loss is "}<InlineMath>{"-\\log 0.4\\approx0.9163"}</InlineMath>{". Treating the target as fixed gives derivative "}<InlineMath>{"0.4-1=-0.6"}</InlineMath>{" with respect to the binary class-1 logit. Gradient descent pushes that logit upward. If the weak confidence were 0.90 instead, the mask would zero this example's contribution; it would not relabel the example as class 0."}</Prose>

<Prose>{"Which branch supplies the target, and which one receives the gradient? The drawing below holds one constructed binary example; its three sliders set the weak-view probability, the threshold and the strong-view probability. They change given model outputs; nothing here trains a network or simulates augmentation."}</Prose>

<ConsistencyTargetLab />

<Prose>{"Move the weak probability below the threshold: the arrow turns dashed and the loss drops to zero, while the strong view is left alone. Once the weak view passes, making it more confident does not scale this hard-label loss any further. Confidence selects a target; it does not establish that the target is correct."}</Prose>

<Prose>{"The denominator also expresses a choice. With two unlabeled examples, only the first accepted, the FixMatch batch average is "}<InlineMath>{"(0.9163+0)/2\\approx0.4581"}</InlineMath>{", not 0.9163. Dividing by accepted examples instead changes the effective strength as acceptance varies. Keep the full unlabeled-batch denominator when reproducing this objective."}</Prose>

<Prose><a href={"https://arxiv.org/pdf/1911.04252"}>{"Noisy Student"}</a>{" trains a teacher, generates pseudo-labels, then trains a student with input and model noise before optionally repeating the process. The student can have equal or greater capacity, and the noise introduces consistency pressure; a pseudo-label still has an origin and can still be wrong."}</Prose>

<Prose>{"Self-supervised representation learning is related but distinct: its training targets can be constructed from inputs, such as masked pieces or paired views. A later classifier may use that representation with scarce human labels. Compare such a representation baseline when appropriate rather than assuming all useful unlabeled learning must happen through label propagation."}</Prose>

<H3>{"Learning guarantees need the relationship to be stated"}</H3>

<Prose>{"If two possible worlds have the same input distribution but different target rules, unlabeled inputs alone cannot distinguish them. A guarantee must restrict that ambiguity through a hypothesis class, compatibility condition, graph assumption or other stated relationship. The later PAC and generalization lessons formalize what can be inferred from a limited sample; they do not turn “more unlabeled data” into an assumption-free promise."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice: produce a decision and explain its evidence"}</H2>

<Prose>{"Try each question before opening the hint or solution."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"A. Weigh three anchors"}</H3>

<Prose>{"A graph has five nodes. P is observed class 0; Q and R are observed class 1; X and Y are unlabeled. The edges are P–X with weight 2, Q–X with weight 1, X–Y with weight 3, Y–R with weight 2 and Y–P with weight 1. Using hard clamping, compute the class-1 scores of X and Y and give X's class. Then lower P–X to weight 1: what changes, and why?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Both unlabeled nodes have total incident weight 6, so "}<InlineMath>{"f_X=(2\\cdot0+1\\cdot1+3f_Y)/6"}</InlineMath>{" and "}<InlineMath>{"f_Y=(3f_X+2\\cdot1+1\\cdot0)/6"}</InlineMath>{"."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Substitute: "}<InlineMath>{"6f_X=1+(3f_X+2)/2"}</InlineMath>{", so "}<InlineMath>{"9f_X=4"}</InlineMath>{", "}<InlineMath>{"f_X=4/9\\approx0.444"}</InlineMath>{" and "}<InlineMath>{"f_Y=(4/3+2)/6=5/9\\approx0.556"}</InlineMath>{". X is class 0 and Y class 1. With P–X at weight 1, X's total weight is 5: "}<InlineMath>{"5f_X=1+(3f_X+2)/2"}</InlineMath>{" gives "}<InlineMath>{"f_X=4/7\\approx0.571"}</InlineMath>{" and "}<InlineMath>{"f_Y=13/21\\approx0.619"}</InlineMath>{". X moves to class 1 although no label changed: weakening its strongest class-0 connection let the class-1 anchors, reaching X directly and through Y, dominate."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"B. Check a star graph's normalization"}</H3>

<Prose>{"A star graph has centre K joined to leaves L1, L2 and L3, all with weight 1. A teammate says "}<InlineMath>{"S=D^{-1/2}WD^{-1/2}"}</InlineMath>{" must be a transition matrix because it is symmetric and nonnegative. Compute the row sums of "}<InlineMath>{"S"}</InlineMath>{" and of "}<InlineMath>{"P=D^{-1}W"}</InlineMath>{". Then suppose L3 is unlabeled and spreading uses "}<InlineMath>{"\\alpha=0"}</InlineMath>{": what readout does L3 get?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"The degrees are 3 for K and 1 for each leaf. An entry of "}<InlineMath>{"S"}</InlineMath>{" is "}<InlineMath>{"w_{ij}/\\sqrt{d_id_j}"}</InlineMath>{". At "}<InlineMath>{"\\alpha=0"}</InlineMath>{" the fixed-point equation keeps only one term."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Every K–leaf entry of "}<InlineMath>{"S"}</InlineMath>{" is "}<InlineMath>{"1/\\sqrt3"}</InlineMath>{". K's row sums to "}<InlineMath>{"3/\\sqrt3=\\sqrt3\\approx1.732"}</InlineMath>{" and each leaf row to "}<InlineMath>{"1/\\sqrt3\\approx0.577"}</InlineMath>{", so "}<InlineMath>{"S"}</InlineMath>{" is not a transition matrix. In "}<InlineMath>{"P"}</InlineMath>{", K's row holds three entries of 1/3 and each leaf row a single 1, so every row sums to 1. At "}<InlineMath>{"\\alpha=0"}</InlineMath>{", "}<InlineMath>{"F=Y"}</InlineMath>{", and L3's row of "}<InlineMath>{"Y"}</InlineMath>{" is zero: it has no evidence, and its readout is unavailable rather than 0.5 or class 0."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"C. Identify what a pseudo-label can move"}</H3>

<Prose>{"Use the prototype classifier with observed "}<InlineMath>{"(-3.5,0),(2.5,1)"}</InlineMath>{", unlabeled "}<InlineMath>{"[-4.5,1.5,6.5]"}</InlineMath>{", and threshold 0.8. Where does the boundary start, and where is it after the first accepted batch? What must be checked before claiming improvement?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"All three inputs have strong initial distance-based scores. Recompute each class mean using the observed example as well as its accepted guesses."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The boundary starts at "}<InlineMath>{"(-3.5+2.5)/2=-0.5"}</InlineMath>{". All three inputs pass 0.8: −4.5 for class 0, 1.5 and 6.5 for class 1. The new means are "}<InlineMath>{"(-3.5-4.5)/2=-4"}</InlineMath>{" and "}<InlineMath>{"(2.5+1.5+6.5)/3=3.5"}</InlineMath>{", so the boundary is "}<InlineMath>{"(-4+3.5)/2=-0.25"}</InlineMath>{": it moved right by 0.25, pushed by the distant 6.5 more than pulled by −4.5. Improvement requires observed-label evaluation on the intended prediction population; the number accepted and their model confidence are insufficient."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"D. Break the information bridge"}</H3>

<Prose>{"In the seven co-training rows of section 5, replace row 2 with violet/triangle while leaving all other rows as they are. Which new rules can still be learned? Which chain is broken?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Neither learner initially recognizes violet or triangle. The orange/square row still has a known second-view category."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Square→1 still teaches orange→1, which teaches hexagon→1. No observed or inferred rule reaches triangle, violet or green, so the class-0 transfer through rows 2 and 3 cannot start. This is an absence of a bridge, not evidence that the unresolved categories belong to class 1."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"E. Read another team's promotion audit"}</H3>

<Prose>{"A support-ticket team runs self-training with threshold 0.9. Its four rounds accept 120, 80, 30 and 10 tickets. A later audit with hidden labels finds 2, 6, 9 and 7 of them wrong. Compute each round's wrong fraction and the overall fraction. What does the trend say, and which of these numbers could the team have used to stop the loop while it ran on genuinely unlabeled tickets?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Compare round by round, not only the total. Then ask which numbers needed hidden labels to compute."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The fractions are 2/120 ≈ 1.7%, 6/80 = 7.5%, 9/30 = 30% and 7/10 = 70%; overall 24/240 = 10%. The overall figure hides a steady decline: each round's guesses come from a model refitted on the previous guesses, and the tickets left in the pool are the ones the model found hardest. None of the audit counts was available during the run, because each needs hidden labels. A legitimate stopping rule uses labeled development data, for example development accuracy after each round with a stopping rule fixed in advance, or a round budget declared before the run."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"F. Audit a different learning budget"}</H3>

<Prose>{"A sentiment report says its method “needs only 20 labels”. A person read 2,000 reviews and picked 10 clear positives and 10 clear negatives as seeds. The team then tried 12 graph settings, scored each on 300 labeled reviews, and reports the best setting's accuracy on those same 300 reviews. How much supervision did the result really use, and how should the protocol change?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Count every label that influenced a decision, and ask what the person's choice of “clear” reviews did to the seeds."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The result used 320 labels, plus a person reading 2,000 reviews to choose unusually easy, balanced seeds. The reported accuracy is the best of 12 scores on the same 300 labels, so it is optimistic: those labels selected the setting and then graded it. A sound protocol chooses seeds by a documented rule, splits the 300 labeled reviews into development rows that pick the setting with a predeclared rule and a locked test set scored once, and reports the seed, development and test labels together."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"G. When does an unlabeled term carry information?"}</H3>

<Prose>{"A model is generative: two classes with equal priors and unit-variance Gaussian inputs centred at −1 (class 0) and +1 (class 1). Its unlabeled term is "}<InlineMath>{"\\sum_{x\\in U}\\log\\sum_c p_\\theta(x,c)"}</InlineMath>{". Compute the inner log for "}<InlineMath>{"x=0"}</InlineMath>{" and "}<InlineMath>{"x=3"}</InlineMath>{". Does this term depend on the parameters? What must be true for maximizing it to help classification?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Here "}<InlineMath>{"\\sum_c p_\\theta(x,c)=\\tfrac12N(x;-1,1)+\\tfrac12N(x;1,1)"}</InlineMath>{" with "}<InlineMath>{"N(x;m,1)=e^{-(x-m)^2/2}/\\sqrt{2\\pi}"}</InlineMath>{"."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"At "}<InlineMath>{"x=0"}</InlineMath>{" both components give "}<InlineMath>{"e^{-1/2}/\\sqrt{2\\pi}\\approx0.2420"}</InlineMath>{", so the log is about −1.4189. At "}<InlineMath>{"x=3"}</InlineMath>{" the sum is "}<InlineMath>{"\\tfrac12(e^{-8}+e^{-2})/\\sqrt{2\\pi}\\approx0.02706"}</InlineMath>{", log about −3.6096. The value changes with the means and priors, so maximizing it pulls the components toward where the unlabeled inputs lie; a sum of conditional class probabilities, by contrast, is always 1. The pull helps classification only if the components correspond to the classes. If the true labels cut across the components, as in the second target rule of section 1, a better density fit can make classification worse."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"H. A small independent investigation"}</H3>

<Prose>{"Using the CSV, reserve the same locked test rows. On a development-only experiment of your own, vary the number of observed training labels while keeping shared preprocessing and the same logistic baseline for each budget. Record how seeds are selected, pseudo-label counts and development accuracy. Form a hypothesis about why the threshold-0.8 run deteriorates before changing the method."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Changing the seed set and the algorithm simultaneously makes attribution difficult. Never use hidden training truth to select individual promotions."}</Prose>

</details>

<details><summary>Solution approach</summary>

<Prose>{"Choose deterministic, documented seed sets and compare supervised and self-trained versions within each set. A useful hypothesis is that a small seed set misrepresents part of a class, making later confident promotions unreliable. More representative observed labels may help; they may also change the threshold at which promotions occur. Report the measured result even if the hypothesis fails. These changed experiments have no preclaimed numeric answer, and the final-test result of section 6 does not validate them."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"10. Another route through the subject"}</H2>

<ul className="ssl-prose-list"><li><a href={"https://pages.cs.wisc.edu/~jerryzhu/pub/ssl_survey.pdf"}>{"Zhu's literature survey, July 2008 version"}</a>{": begin with the FAQ and then sections 3, 4 and 6. It provides a broad classical map and a useful discussion of when assumptions can fail; read it as a historical foundation."}</li>
<li><a href={"https://www.cs.cmu.edu/~wcohen/10-605/notes/graph-ssl.pdf"}>{"CMU graph semi-supervised learning notes"}</a>{": an alternative mathematical route through graph objectives and propagation. Use it after the four-node calculation if you prefer lecture notes to a research paper."}</li>
<li><a href={"https://www.youtube.com/watch?v=gnNLjX50F7U"}>{"CMU 10-601 lecture 19 video"}</a>{", with its "}<a href={"https://www.cs.cmu.edu/~ninamf/courses/601sp15/slides/19_ssl_03-30-2015.pdf"}>{"lecture slides"}</a>{": a spoken route through transductive SVMs, co-training and graph methods. The co-training and graph portions of the slides are particularly useful after sections 2–5."}</li>
<li><a href={"https://scikit-learn.org/stable/modules/semi_supervised.html"}>{"scikit-learn's semi-supervised guide"}</a>{" and "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelSpreading.html"}>{"LabelSpreading API"}</a>{": implementation vocabulary, unlabeled encoding, parameters and the distinction between fitted-pool transduction and new-input prediction."}</li>
<li><a href={"https://www.cs.cmu.edu/~avrim/Papers/cotrain.pdf"}>{"Blum and Mitchell's co-training paper"}</a>{": read the two-view setup before its theorem. It explains why representation assumptions are more demanding than simply having two models."}</li>
<li><a href={"https://academic.oup.com/mit-press-scholarship-online/book/41571"}>{"Chapelle, Schölkopf and Zien's edited book"}</a>{": the contents map generative, low-density, graph, representation and practical families. This is a deeper reference, with full-text access depending on availability."}</li></ul>

<Prose>{"The next module topic is "}<strong>{"Active Learning"}</strong>{". Instead of allowing a model to supply every new label, it asks which examples a human or other labeling oracle should label next. The graph's unanchored island, co-training's conflict and self-training's uncertain boundary are useful reasons to investigate a query; they are not yet guarantees that a query will be valuable."}</Prose></section>
  </div>,
};
export default semiSupervisedLesson;
