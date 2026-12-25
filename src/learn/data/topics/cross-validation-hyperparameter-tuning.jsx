import React from 'react';
import {H2,H3} from '../../components/content/Headings.jsx';
import {Prose} from '../../components/content/Prose.jsx';
import {CodeBlock} from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import {Math as InlineMath,MathBlock} from '../../components/content/Math.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import {Table} from '../../components/lesson-labs/cv-reading-flow/CvPrimitives.jsx';
import {Mechanism} from '../../components/lesson-labs/cv-reading-flow/CvDrawings.jsx';
function Content(){return <div className="lesson-flow cv-lesson"><Prose opening="summary">{"Choosing a recipe is learning from data. This lesson follows each row through preparation, comparison, selection, assessment and refitting so that a score answers the question you intended. We begin with seven points whose predictions can be traced by hand, then read a complete offline Penguins experiment, derive uncertainty limits, and build small adaptive search and resource procedures."}</Prose>

<Prose opening="prerequisites"><strong>{"Before starting:"}</strong>{" know features/targets and a held-out prediction, basic KNN distance/voting, arrays/indexing, means and variance. The preceding "}<a href={"/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml"}>{"Feature Scaling, Encoding & Imputation"}</a>{" explains fitted preparation; we reconstruct its boundary locally. The "}<a href={"/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#4-build-a-complete-neighbor-estimator"}>{"KNN estimator section"}</a>{" supplies the predictor background. The deeper branches introduce the probability conditioning and finite sums they use; no Bayesian optimizer background is required."}</Prose>

<Prose opening="summary"><strong>{"You will be able to:"}</strong>{" construct legal folds and trace one prediction; choose row/group/time boundaries from future use; implement training-only mixed preparation; assess a complete selector with protected outer data; reason about finite search mass and adaptive history; distinguish fitted-model and recipe error and covariance; audit resource, failures and final refit; write a reproducible report with an honest scope."}</Prose>

<Prose opening="route">{"For a working first pass, read §§1–6, §9 and the core practice and endings; return to the deeper branches in §§7–8 for inference and adaptive allocation. Every programme appears with its output where it is used. "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/setup-and-files.md"}>{"Setup and files"}</a>{" lists each programme, its data and how to run it."}</Prose>

<Prose opening="exploration">{"The investigations show their current result at once: change a quantity under a drawing and the readout beneath its controls follows; Reset restores the starting state. Practice tasks, hints and solutions are separate, and every programme appears with its output where it is used. The file index at the end links every programme, its output and the data."}</Prose>

<H2>{"1. What exactly are we trying to estimate?"}</H2>

<Prose>{"The preceding "}<a href={"/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml"}>{"Feature Scaling, Encoding & Imputation lesson"}</a>{" asks how to turn measurements, categories and gaps into usable coordinates. We now ask how to choose a complete recipe using evidence, and how to assess that choice. A recipe includes preparation as well as prediction. We refresh the fitted-state boundary locally before using it in cross-validation."}</Prose>

<Prose>{"Start with one actual Palmer Penguins row. Its recorded answer is useful for checking a prediction; the corresponding answer on a future case is what we would be trying to discover."}</Prose>

<Mechanism id="D01" />

<Prose>{"The first five measured columns, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g and sex male, are the selected inputs. The target species, Adelie, stays in a separate lane. Source position 0 is metadata for tracing this file, never a sixth feature. The future row's target remains unknown until an outcome is available. We also leave island and year out of the inputs. The real experiment later keeps all 344 rows, including those with missing inputs."}</Prose>

<Prose>{"How does a neighbour count enter that prediction? A count fixed in advance changes which training labels can vote. A data-driven comparison adds another operation: it learns which count to use. Follow six real rows through that comparison."}</Prose>

<Mechanism id="D02" />

<Prose>{"Four rows (source IDs 0, 1, 152 and 276) are training rows, marked T. Their observed values fit the preparation state: for bill length, median 42.8 mm, mean 42.8 mm and scale 3.51 mm, and likewise for the other columns, together with the sex vocabulary. The prepared training rows and their species labels form the neighbour reference set. A configuration such as "}<code>{"k=1"}</code>{" tells this fitted object how many neighbours vote. Two validation rows (153 and 277, marked V) enter through the frozen preparation. With k = 1 they are predicted Gentoo and Chinstrap, both correct; with k = 3 both are predicted Adelie, so k = 3 gets 0 of 2. Validation targets meet those predictions only at the correct-count cells, and the counts return to the choice: k = 1. After choosing, a "}<strong>{"fresh refit"}</strong>{" uses all six permitted development rows, which gives new state cells (bill-length median 46.3 mm, mean 45.2 mm, scale 4.44 mm). The assessment row (source ID 2, marked A) travels through that refitted object and is predicted Adelie, which its target confirms. No arrow runs from that protected target back to preparation, neighbour count or the choice rule."}</Prose>

<Prose>{"A "}<strong>{"parameter"}</strong>{" is learned inside a stated fit, such as a regression coefficient. A "}<strong>{"hyperparameter"}</strong>{" specifies how fitting or prediction operates: neighbour count, penalty strength, depth, preparation choice. This distinction belongs to the procedure rather than to a number forever. The programmer can fix k; a search can instead learn k from validation outcomes. The resulting selection is learning too, even though it happens outside the estimator's "}<code>{"fit"}</code>{" method."}</Prose>

<Prose>{"Which of these learned objects do we mean by \"the model\" when quoting a score? Keep three questions visible before introducing probability notation."}</Prose>

<Mechanism id="D03" />

<Prose>{"The first panel fixes one saved fitted state and asks about fresh observations. The second redraws a training table of a stated size, applies the same fixed recipe to each table, and then predicts fresh observations. The third redraws a training table, "}<strong>{"reruns the comparison and refit"}</strong>{", and predicts fresh observations. The differences are what we hold fixed and what we repeat."}</Prose>

<ol><li><strong>{"Fitted-object error:"}</strong>{" how does this particular fitted predictor work on the intended fresh cases?"}</li><li><strong>{"Recipe error at a training size:"}</strong>{" how does a fixed learning recipe usually work when a new training sample of that size is drawn?"}</li><li><strong>{"Select-and-refit procedure error:"}</strong>{" how does the complete comparison, choice and refit usually work?"}</li></ol>

<Prose>{"Section 7 gives precise expectations for these questions. For now, a score needs a sentence naming its data and its use. \"This inner mean chose the neighbour count\" and \"these protected outer rows assessed the whole choice\" remain different sentences even when their digits happen to coincide."}</Prose>

<Prose>{"For classification, "}<strong>{"accuracy"}</strong>{" is correct predictions divided by assessed observations. For regression, "}<strong>{"mean squared error"}</strong>{" averages squared residuals, "}<code>{"(target − prediction)²"}</code>{"; it has squared target units and lower is better. A residual is the difference between an observed answer and its prediction. Accuracy can conceal rare consequential failures; the later "}<a href={"/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml"}>{"metrics"}</a>{" and "}<a href={"/learn/path/full-curriculum/imbalanced-learning-smote-cost-sensitive-learning?module=classical-ml"}>{"imbalanced-learning"}</a>{" lessons develop other objectives. We will define the small F1 calculation we need before using it here."}</Prose>

<Table caption={"Data roles and the influence each may have"} headers={[<>{"Data role in this operation"}</>,<>{"Permitted influence"}</>]} rows={[[<>{"Training"}</>,<>{"Fit preparation and estimator state"}</>],[<>{"Validation"}</>,<>{"Compare recipes, choose settings or stop fitting"}</>],[<>{"Test / outer assessment"}</>,<>{"Score a complete procedure whose choices were made elsewhere"}</>]]} />

<Prose>{"Roles describe use at a particular stage. A row can train one fold and be held out in another. Within the operation that makes a prediction for it, its target must stay outside that operation's fitting and selection. A score used to choose is a "}<strong>{"selection score"}</strong>{"; a score from appropriately protected rows is an "}<strong>{"assessment"}</strong>{" under the stated protocol. They are reported separately. Calling a used validation set \"test\" later cannot undo its influence."}</Prose>

<Prose>{"One protected split gives a concrete boundary. Can we give every development row a held-out turn while preserving that boundary? The next section builds the actual index lists, fitted states and predictions that answer this question."}</Prose>

<H2>{"2. Build cross-validation one held-out prediction at a time"}</H2>

<H3>{"A fold is a role assignment"}</H3>

<Prose>{"Rather than call a scoring helper first, lay out the rows it will assign. This constructed line has seven observations, with feature "}<code>{"x=0,…,6"}</code>{" and targets "}<code>{"0,0,0,1,1,1,1"}</code>{". The IDs match their positions for this example; that convenient equality stops being true once we work inside a subset of rows in §3."}</Prose>

<Mechanism id="D04" />

<Prose>{"Fold 1 holds IDs 0, 1 and 2 and trains on 3–6; fold 2 holds 3 and 4; fold 3 holds 5 and 6. Each row gets exactly one held-out turn. Fold sizes 3, 2, 2 keep the remainder instead of silently discarding an observation. "}<strong>{"K-fold cross-validation"}</strong>{" partitions the development rows into K nonoverlapping held sets; each fit uses the complement of its held set. A fresh copy includes every learned imputer, scaler, selector and estimator. Carrying a trained object from the previous fold would carry information from rows that may now be held out."}</Prose>

<Prose>{"What exactly predicts row 0? Put the actual training sources on the same feature ruler."}</Prose>

<Mechanism id="D05" />

<Prose>{"In fold 1, training points sit at x=3, 4, 5, 6, all labelled 1. Query x=0 connects to source ID 3, its nearest permitted point, and receives label 1. Its own target 0 enters only the correctness cell, which becomes false. Queries 1 and 2 also receive 1, so fold 1 scores 0/3. In fold 2, query 3 connects to source 2 and is wrong; query 4 connects to source 5 and is correct, 1/2. Fold 3 predicts both remaining cases correctly, 2/2. Equal feature distances in this hand trace go to the smaller original source ID. "}<a href={"/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#3-turn-neighbors-into-a-prediction"}>{"KNN's voting section"}</a>{" supplies the estimator background; here the new operation controls which reference rows may exist for each query."}</Prose>

<Prose>{"What changes when one row changes? In the first investigation below the trace, select a row and edit its feature or target. Edit a held row's target and only its correctness cell changes; then drag a training point past another and watch a nearest-source edge jump."}</Prose>

<Mechanism id="L01a" />

<Prose>{"The second investigation keeps the data fixed and changes K, shuffling and seed, so you can check that every row keeps exactly one held turn."}</Prose>

<Mechanism id="L01b" />

<Prose>{"The class-sorted order here also shows why keeping a sorted file unshuffled can give each fold an unrepresentative training set; §3 decides when shuffling rows is justified at all."}</Prose>

<H3>{"An average over folds is not always an average over rows"}</H3>

<Prose>{"Which units should receive equal weight: three folds or seven observations? Follow the same correctness cells into both sums."}</Prose>

<Mechanism id="D06" />

<Prose>{"The three equal fold tiles contribute "}<code>{"0"}</code>{", "}<code>{"1/2"}</code>{", "}<code>{"1"}</code>{", giving mean "}<code>{"1/2"}</code>{". The seven equal row tiles contain three correct predictions, giving "}<code>{"3/7 ≈ 0.4285714"}</code>{". A fold tile in the first calculation has weight 1/3 despite covering three rows; each row in the second has weight 1/7."}</Prose>

<Prose>{"Write "}<InlineMath>{"V_k"}</InlineMath>{" for the held IDs in fold k, "}<InlineMath>{"\\hat f_{-k}"}</InlineMath>{" for the procedure fitted without them, and "}<InlineMath>{"\\ell_i = L(y_i, \\hat f_{-k}(x_i))"}</InlineMath>{" for row i's held loss. For a loss additive over rows,"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\widehat R_{\\mathrm{rows}}=\\frac1n\\sum_i\\ell_i\n=\\sum_{k=1}^{K}\\frac{|V_k|}{n}\\widehat R_k,\n\\qquad \\widehat R_k=\\frac1{|V_k|}\\sum_{i\\in V_k}\\ell_i."}</MathBlock></div>

<Prose>{"This is a rearrangement of the same sum, not an independence theorem. Equal fold sizes make this additive row-weighted summary equal to the unweighted fold mean. If person A supplies four correct visits and person B supplies one incorrect visit, row accuracy is 4/5, while equal-person accuracy is "}<code>{"(1+0)/2=1/2"}</code>{". Decide from the intended reporting unit, rather than from the more appealing value."}</Prose>

<Prose>{"Does equal fold size also settle a nonlinear metric? Start by drawing what F1 counts."}</Prose>

<Mechanism id="D08" />

<Prose>{"A true positive (TP) predicts 1 when the target is 1. A false negative (FN) predicts 0 for target 1; a false positive (FP) predicts 1 for target 0. A true negative (TN) predicts 0 for target 0. Define "}<code>{"F1=2TP/(2TP+FP+FN)"}</code>{", with value 0 when the denominator is 0. The first two-row table has "}<code>{"(TP,FN,FP,TN)=(1,1,0,0)"}</code>{", so F1=2/3. The second has "}<code>{"(0,0,1,1)"}</code>{", so F1=0. Their mean is 1/3. Adding the counts first gives "}<code>{"(1,1,1,1)"}</code>{", so pooled F1=1/2. Counts add; applying a ratio and then averaging need not commute. Pooled area under the ROC curve (AUC), a ranking summary based on positive/negative score pairs, also compares scores from different fitted models, creating cross-model pairs absent within each fold. Equal sizes alone do not make all metrics interchangeable."}</Prose>

<H3>{"Keep every row in a complete splitter"}</H3>

<Prose>{"The first full programme uses NumPy arrays to construct the exact three folds. "}<code>{"np.array_split"}</code>{" distributes the remainder; concatenating the other folds constructs permitted training positions. "}<code>{"x[validation,None] − x[train]"}</code>{" broadcasts a held-by-training distance matrix, and "}<code>{"argmin"}</code>{" chooses the first minimum in sorted training order. With q held and m training rows it allocates q×m distances; this is a transparent one-dimensional reference, rather than an optimized general neighbour engine."}</Prose>

<RemoteCodeBlock filename="cv_tiny.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_tiny.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="cv_tiny.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_tiny.py.stdout.txt">{"[0, 1, 2] [1, 1, 1] 0 / 3\n[3, 4] [0, 1] 1 / 2\n[5, 6] [1, 1] 2 / 2\nfold mean 0.5\npooled 0.42857142857142855"}</CodeBlock>

<Prose><code>{"shuffle=False"}</code>{" makes the constructed row order inspectable. A seeded permutation changes the plan reproducibly when shuffling is appropriate; it cannot decide whether time or subject dependencies may be ignored. The resulting 0.5 fold mean and 3/7 pooled accuracy are summaries of the stored row predictions, rather than interchangeable estimates by name alone."}</Prose>

<H3>{"Fit preparation inside each training boundary"}</H3>

<Prose>{"The first programme has no learned coordinate preparation. What must change when a recipe learns a median and ruler? Freeze one fitted state before passing held values through it."}</Prose>

<Mechanism id="D07" />

<Prose>{"Training numeric values are "}<code>{"[0,2,NA,4]"}</code>{"; held values are "}<code>{"[10,NA]"}</code>{". The observed training median is 2. Filling training gives "}<code>{"[0,2,2,4]"}</code>{", mean 2 and population variance "}<code>{"(4+0+0+4)/4=2"}</code>{", hence scale √2. Frozen filling and scaling transforms the held values to "}<code>{"[(10−2)/√2,(2−2)/√2]=[4√2,0]"}</code>{". Keep the original missing masks beside the filled cells: a filled-in 2 is not a measured 2."}</Prose>

<Prose>{"In the investigation below the drawing, edit the training and held values. Change held 10 to 100: its output becomes "}<code>{"49√2"}</code>{" while every saved state value stays put. Then change training 4 to 6 and the mean moves to 5/2 and the variance to 19/4, changing both held outputs. Shifting every training and held value by the same constant leaves the standardized coordinates unchanged."}</Prose>

<Mechanism id="L02" />

<Prose>{"For training-filled numeric column j, the scratch implementation stores"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"m_j=\\operatorname{median}(\\text{observed training values}),\\quad\n\\mu_j=\\frac1m\\sum_{i\\in T}\\widetilde x_{ij},\\quad\ns_j^2=\\frac1m\\sum_{i\\in T}(\\widetilde x_{ij}-\\mu_j)^2."}</MathBlock></div>

<Prose>{"It uses divisor "}<InlineMath>{"s_j"}</InlineMath>{" when positive and 1 for a constant column. A held missing value receives "}<InlineMath>{"m_j"}</InlineMath>{", then "}<InlineMath>{"(\\text{filled}-\\mu_j)/s_j"}</InlineMath>{"; none of these stored values is recomputed from held inputs. Categorical missing values receive a reserved "}<code>{"__missing__"}</code>{" marker, and each observed training category becomes one indicator column. An unknown held category maps to all zeros. A missing marker absent from training is also unknown to that fitted vocabulary. This is an explicit policy; it does not mean the unseen category resembles every known category biologically."}</Prose>

<Prose>{"The next programme defines "}<code>{"fit_prepare"}</code>{", "}<code>{"transform"}</code>{", "}<code>{"fit_knn"}</code>{", "}<code>{"predict"}</code>{" and "}<code>{"evaluate_folds"}</code>{". "}<code>{"Preparation"}</code>{" contains immutable scalar and vocabulary tuples. "}<code>{"Neighbours"}</code>{" stores transformed features, filled numeric reference values, targets and separate source/copy identities. At prediction, the common numeric mean cancels from distances, so it subtracts filled values "}<strong>{"before"}</strong>{" dividing by the saved scale. This avoids creating unequal rounded distances from two separately centered integer-line points. Categorical indicator differences are then added. It sorts by squared distance, source ID, copy ordinal; uniform votes tie by declared class order. Its returned records expose neighbour IDs, distances, votes and predictions. Source/copy metadata never enters a coordinate. The input checks sit in "}<code>{"validate_"}<wbr />{"knn_"}<wbr />{"inputs"}</code>{" and "}<code>{"validate_split"}</code>{", so the fitting functions show only the mechanism."}</Prose>

<RemoteCodeBlock filename="fold_fitted_pipeline.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/fold_fitted_pipeline.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="fold_fitted_pipeline.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/fold_fitted_pipeline.py.stdout.txt">{"state: median 2.0 mean 2.0 variance 2.0\n       scale 1.4142135624\nvocabulary ['__missing__', 'a', 'b']\nscratch  [[5.6568542495, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 0.0]]\nordinary [[5.6568542495, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 0.0]]\ntrain [3, 4, 5, 6] held [0, 1, 2]\n  predictions [1, 1, 1] correct 0/3 mean 4.5 variance 1.25\ntrain [0, 1, 2, 5, 6] held [3, 4]\n  predictions [0, 1] correct 1/2 mean 2.8 variance 5.36\ntrain [0, 1, 2, 3, 4] held [5, 6]\n  predictions [1, 1] correct 2/2 mean 2.0 variance 2.0\nfold mean 0.5 pooled 0.42857142857142855\nordinary fold scores [0.0, 0.5, 1.0]"}</CodeBlock>

<Prose>{"In "}<code>{"main"}</code>{", the mixed training table combines the numeric example above with categories "}<code>{"a,b,a,missing"}</code>{". Its saved vocabulary is "}<code>{"__missing__,a,b"}</code>{"; the held rows are "}<code>{"a,new"}</code>{". Both scratch and ordinary routes produce "}<code>{"[5.6568542495,0,1,0]"}</code>{" and "}<code>{"[0,0,0,0]"}</code>{". "}<code>{"ColumnTransformer"}</code>{" assigns numeric and category branches, "}<code>{"SimpleImputer"}</code>{" learns the median, "}<code>{"StandardScaler"}</code>{" stores population moments, and "}<code>{"OneHotEncoder(handle_"}<wbr />{"unknown='ignore')"}</code>{" fixes the vocabulary. "}<code>{"Pipeline"}</code>{" fits all those objects inside each fold. The seven-row comparison then reproduces all three prediction lists, the fold mean 0.5 and the pooled 3/7. Library tie behaviour need not equal this explicitly sorted source/copy convention on every tied input; compare matched inputs without ties, or report a convention difference."}</Prose>

<Prose>{"This reference processes queries separately, costing O(q[m d+m log m]) for q queries, m training occurrences and d prepared coordinates when sorting every distance list. Fitted dense storage is O(m d); transformed query/output storage and returned audit records are additional. Sorting each numeric column for a median and categorical vocabulary costs up to "}<InlineMath>{"O(m d_n \\log m+m c \\log m)"}</InlineMath>{", followed by dense indicator allocation O(m v), where "}<InlineMath>{"d_n"}</InlineMath>{" is numeric width, c categorical width and v total vocabulary width. A large real system can delegate neighbour indexing and sparse encoding to maintained libraries; the local reference keeps each new fit/transform boundary inspectable. All-missing numeric training columns, changed schemas, duplicate ordinary source IDs, nonfinite observed numbers and k larger than training size are explicit refusals. Bootstrap copies in §7 get their own occurrence bookkeeping rather than weakening these distinct-index checks."}</Prose>

<Prose>{"A correct fresh fit still cannot make an unsuitable split answer the desired future-use question. Next we decide which people, times and available labels may cross each boundary."}</Prose>

<H2>{"3. Choose splits that match the future use"}</H2>

<H3>{"Independent examples and rare classes"}</H3>

<Prose>{"The seven-row example establishes the mechanics. Its class-sorted order also changes what each training set contains. When observations can reasonably be treated as independent draws from a common population, shuffled K-fold is a useful baseline. "}<strong>{"Exchangeability"}</strong>{" means that permuting these observations does not change the joint sampling description relevant to our question. A temporal sequence or repeated records from one person can violate the assumption that an ordinary row permutation preserves the task."}</Prose>

<Prose>{"What does stratification actually preserve? Count the rare-class rows before assigning them."}</Prose>

<Mechanism id="D09" />

<Prose>{"With twelve rows and three positives, three folds can each receive one positive. With two positives and five folds, at least three held sets must lack positives: two rows cannot occupy five disjoint sets. "}<strong>{"Stratified K-fold"}</strong>{" approximately preserves class proportions, helping avoid missing-class model or metric failures. It cannot create observations or independent subjects. Homogeneous folds can also hide rare-class allocation variability; stratification is an engineering allocation choice rather than a universal uncertainty correction. The "}<a href={"https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-with-stratification-based-on-class-labels"}>{"official CV guide"}</a>{" explains these limits."}</Prose>

<Prose>{"Five or ten folds are common starting choices, with no universal optimum. Increasing K increases the training fraction and number of fits. Leave-one-out (LOO) takes K=n, holding one row per fit; its variance depends on the learning procedure and distribution, not only on overlapping training sets. Section 7 demonstrates a counterexample to that overlap shortcut. Leave-P-out holds every size-P subset, requiring "}<code>{"choose(n,P)"}</code>{" fits; at n=5, P=2 there are ten. Repeated K-fold changes partitions of the "}<strong>{"same"}</strong>{" dataset, exposing split sensitivity without collecting new people. Repeated random holdout, often called Monte Carlo cross-validation, can vary training fraction independently of repetition count; some rows receive multiple held turns and others none. These methods change the sampling plan, rather than forming a ladder of progressively stronger guarantees."}</Prose>

<H3>{"New people and later records are different tasks"}</H3>

<Prose>{"A patient ID is not an ordinary coordinate to shuffle away. First say whether the new prediction concerns a new person or another record from someone already known."}</Prose>

<Mechanism id="D10" />

<Prose>{"In the new-person panel, every observation from held subject A stays outside that fit; training receives B and C. In the known-person future panel, A's available earlier records may train a prediction for A's later record. The first panel tests unseen-subject transfer; the second tests future use with that person's history. Using history in the second is legitimate under its availability rule. Reporting its score as new-person evidence changes the question."}</Prose>

<Prose><code>{"GroupKFold"}</code>{" and "}<code>{"LeaveOneGroupOut"}</code>{" express subject-disjoint held boundaries. "}<code>{"StratifiedGroupKFold"}</code>{" additionally tries to distribute class proportions, but indivisible groups can make exact balance impossible. Inspect the actual class/group membership of each emitted fold, especially when a class exists in only one group. A named splitter cannot guarantee enough training examples for every estimator or metric."}</Prose>

<H3>{"A feature timestamp is not a label-availability timestamp"}</H3>

<Prose>{"For a future prediction, what information would actually exist at decision time? Draw both clocks."}</Prose>

<Mechanism id="D11" />

<Prose>{"The six constructed records have source IDs 0–5 and event times "}<code>{"[0,1,2,5,8,9]"}</code>{" days. Labels arrive three days after each event, at "}<code>{"[3,4,5,8,11,12]"}</code>{". At decision time 5, require training events strictly earlier than 5 and labels available "}<strong>{"at or before"}</strong>{" 5. IDs 0, 1, 2 qualify. ID 3's event at 5 is the assessed event, not an earlier donor. Increase delay to four days: ID 2's label arrives at 6 and leaves the legal training set, while IDs 0, 1 remain. Inclusive availability at the decision time is an explicit convention here. The protected target may arrive later: assessment waits for that outcome, while the prediction itself uses only information available at the decision."}</Prose>

<Prose>{"An expanding window accumulates permitted history; a sliding window can discard older history. A gap can account for delayed labels, overlapping feature windows or operational delay. "}<code>{"TimeSeriesSplit(gap=...)"}</code>{" counts rows, not elapsed days, so an index gap of one has no fixed calendar duration on these irregular dates. Explicit date logic is needed for a clock embargo or outcome horizon. Any rolling feature must also respect permitted past information. Equal-duration test windows and comparable sampling assumptions matter when comparing fold scores across time. A timestamp column alone does not make every retrospective question a forecasting task; choose the boundary from the intended use. "}<a href={"/learn/path/full-curriculum/time-series-validation-forecasting-baselines?module=classical-ml"}>{"Time-Series Validation & Forecasting Baselines"}</a>{" develops the complete forecasting protocol."}</Prose>

<Prose>{"What if a product must serve new people "}<strong>{"and"}</strong>{" a future period? Intersect the two rules on the actual records."}</Prose>

<Mechanism id="D12" />

<Prose>{"Assign subjects "}<code>{"[A,B,A,A,B,C]"}</code>{" to the six records above and hold subject A's event at day 5. Under delay 3, time alone permits IDs 0, 1, 2. Subject disjointness removes A's IDs 0 and 2, leaving only B's ID 1. The drawing keeps each excluded row and its reasons, rather than shrinking the table to a mysterious final count. Such an intersection can be empty; then the declared fit is infeasible. Group-disjoint random folds can still use future records, and forward folds can still share people. Neither named plan automatically implements both restrictions."}</Prose>

<Prose>{"Which rows survive each rule? Three small investigations follow, one per request. In the new-person view, choose the held subject."}</Prose>

<Mechanism id="L03a" />

<Prose>{"In the time view, move the decision time and the label delay; raise the delay from 3 to 4 and watch ID 2 drop out."}</Prose>

<Mechanism id="L03b" />

<Prose>{"In the joint view, change the held subject or the delay and see whether any training row is left."}</Prose>

<Mechanism id="L03c" />

<H3>{"A score table is not automatically a one-prediction-per-row table"}</H3>

<Prose>{"Count held turns before attaching the name “out of fold” to an array."}</Prose>

<Mechanism id="D13" />

<Prose>{"K-fold partitions give coverage count 1 for every row. Repeated partitions give more than one held turn; random repeated holdouts may give zero, one or several. A forward plan keeps a warm-up prefix. Each split can still produce a meaningful score under its own assumptions; producing one aligned prediction for "}<strong>{"every supplied row"}</strong>{" requires an additional contract."}</Prose>

<Mechanism id="D14" />

<Prose>{"The explicit forward plan trains on IDs 0–3 to assess 4–5, then trains 0–5 to assess 6–7. Coverage is "}<code>{"[0,0,0,0,1,1,1,1]"}</code>{". The first four predictions stay absent. A table showing "}<code>{"0"}</code>{" there would falsely turn no prediction into a class-0 prediction. Filling them from a model fitted on those same rows would falsely relabel in-sample predictions as held-out evidence."}</Prose>

<Prose><code>{"cross_val_score"}</code>{" evaluates supplied split pairs. "}<code>{"cross_"}<wbr />{"val_"}<wbr />{"predict"}</code>{" additionally requires an exactly-once held partition of its supplied rows, as its "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html"}>{"API contract"}</a>{" states. A manual partial forward table can legitimately keep only covered rows for a downstream operation, provided it subsets "}<strong>{"features, targets and predictions by the same original IDs"}</strong>{". The "}<a href={"/learn/path/full-curriculum/ensemble-methods-stacking?module=classical-ml#forward-group-oof"}>{"Ensemble lesson's forward stacking construction"}</a>{" owns the complete meta-model; here we expose coverage and alignment."}</Prose>

<Prose>{"Can you turn this plan into one prediction per row? In the coverage investigation, edit the train and held index lists. Replace it with four splits that each hold a different pair of IDs and the coverage becomes one everywhere; hold ID 5 in two splits and the exactly-once check fails again."}</Prose>

<Mechanism id="L04a" />

<Prose>{"A predefined benchmark partition can also be expressed as index lists or "}<code>{"PredefinedSplit"}</code>{"; respect the question it was designed to assess instead of reshuffling for a better score."}</Prose>

<H3>{"Local positions need a return map"}</H3>

<Prose>{"Once an outer split selects a subset, position 0 means the first row of that subset. Which original observation is it?"}</Prose>

<Mechanism id="D15" />

<Prose>{"Outer training source IDs are "}<code>{"[1,3,5,7,9,11,13,15]"}</code>{", occupying local positions 0–7. Inner held positions "}<code>{"[0,2,4,6]"}</code>{" map to original IDs "}<code>{"[1,5,9,13]"}</code>{". Applying them directly to the full source table instead selects "}<code>{"[0,2,4,6]"}</code>{", a different experiment that can even reach protected rows. Group IDs, targets and weights must be subset in the same order. In the mapping investigation, edit the inner positions and follow each arrow to its source ID."}</Prose>

<Mechanism id="L04b" />

<Prose>{"The next programme builds subject-held splits, explicit event and arrival masks, coverage and aligned partial rows. "}<code>{"available_split"}</code>{" records every exclusion reason, with its input checks in "}<code>{"validate_times"}</code>{". "}<code>{"source_positions"}</code>{" applies the outer-to-inner map. "}<code>{"aligned_"}<wbr />{"partial_"}<wbr />{"predictions"}</code>{" keeps uncovered rows without a prediction and refuses repeated coverage for a single-column prediction table. The ordinary examples deliberately have different contracts: GroupKFold preserves groups; TimeSeriesSplit applies index order/gap; PredefinedSplit represents a supplied partition; RepeatedKFold gives each row two turns in its two-repeat example. Agreement is assessed on their actual invariants, not on identical index output from differently defined algorithms."}</Prose>

<RemoteCodeBlock filename="split_information_contracts.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/split_information_contracts.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="split_information_contracts.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/split_information_contracts.py.stdout.txt">{"delay 3 -> train [0, 1, 2] held [3]\n  3: held, event not earlier, label not arrived\n  4: event not earlier, label not arrived\n  5: event not earlier, label not arrived\ndelay 4 -> train [0, 1] held [3]\n  2: label not arrived\n  3: held, event not earlier, label not arrived\n  4: event not earlier, label not arrived\n  5: event not earlier, label not arrived\njoint, delay 3 -> train [1] held [3]\n  0: held subject\n  2: held subject\n  3: held, event not earlier, label not arrived, held subject\n  4: event not earlier, label not arrived\n  5: event not earlier, label not arrived\nsubject-held sets [[0, 2, 3], [1, 4], [5]]\nlocal [0, 2, 4, 6] -> [1, 5, 9, 13]\ncoverage [0, 0, 0, 0, 1, 1, 1, 1] every row once False\n  kept source_ids: [4, 5, 6, 7]\n  kept features: [4, 5, 6, 7]\n  kept targets: [0, 1, 1, 1]\n  kept predictions: [0, 1, 1, 1]\nGroupKFold groups disjoint True\n  held [[4, 5, 10, 11], [2, 3, 8, 9], [0, 1, 6, 7]]\nStratifiedGroupKFold groups disjoint True\n  held [[0, 1, 6, 7], [2, 3, 8, 9], [4, 5, 10, 11]]\nTimeSeriesSplit, gap 1 row:\n  train [0, 1, 2, 3, 4, 5, 6] held [8, 9]\n  train [0, 1, 2, 3, 4, 5, 6, 7, 8] held [10, 11]\nPredefinedSplit:\n  train [0, 1, 4, 5] held [2, 3]\n  train [0, 1, 2, 3] held [4, 5]\nRepeatedKFold coverage [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]\nLeavePOut(2) splits of 5 rows 10 pairs 10"}</CodeBlock>

<Prose>{"The output's delay-3, delay-4 and joint permitted lists are "}<code>{"[0,1,2]"}</code>{", "}<code>{"[0,1]"}</code>{" and "}<code>{"[1]"}</code>{", each with the reasons every other row was excluded. Its aligned forward rows are IDs 4, 5, 6, 7, with the same four feature, target and prediction entries. The prediction column is a constructed example that shows alignment only; no model produced it. Group-aware nested code later passes "}<code>{"groups[outer_"}<wbr />{"train]"}</code>{" into its inner splitter and maps returned local positions through "}<code>{"outer_train"}</code>{". Optional experimental metadata routing can express consumer requests, but a group splitter, weighted estimator and weighted scorer consume different metadata. Explicit subset propagation remains the core route; enabling routing alone does not establish a correct boundary. Consult the "}<a href={"https://scikit-learn.org/stable/metadata_routing.html"}>{"current routing guide"}</a>{" when using that version-sensitive extension."}</Prose>

<Prose>{"Legal information masks answer which rows a model may learn from. Another kind of learning remains: repeatedly comparing recipes can learn the quirks of the score itself. We can isolate that mechanism without any uncertain real-world optimum."}</Prose>

<H2>{"4. Selection can learn the validation answers"}</H2>

<H3>{"Four fair labels expose the mechanism"}</H3>

<Prose>{"Suppose four validation labels are independent fair bits and features reveal none of them. Compare two fixed rules, all-zero and all-one. Enumerate every possible outcome before introducing an expectation."}</Prose>

<Mechanism id="D16" />

<Prose>{"Each of the sixteen four-bit rows has probability 1/16. The drawing shows both correct counts, the selected rule and the selected count. When labels are "}<code>{"[1,1,1,0]"}</code>{", all-one scores 3/4 and wins. Its predictions on independent fresh fair labels still have expected accuracy 1/2. Choosing from observed validation labels changes which rule we report, but provides no information about independent future bits."}</Prose>

<Table caption={"Best correct count, grouped by the number of ones among the four labels"} headers={[<>{"Number of ones"}</>,<>{"Number of outcome patterns"}</>,<>{"Best correct count"}</>]} rows={[[<>{"0 or 4"}</>,<>{"2"}</>,<>{"4"}</>],[<>{"1 or 3"}</>,<>{"8"}</>,<>{"3"}</>],[<>{"2"}</>,<>{"6"}</>,<>{"2"}</>]]} />

<Prose>{"Average the displayed selected scores: "}<code>{"(2×4+8×3+6×2)/(16×4)=11/16=0.6875"}</code>{". The future expectation remains 0.5. If candidates include all sixteen prediction patterns, one matches every observed validation outcome perfectly, making selected score 1, still with fresh expectation 1/2. Adding a duplicate all-zero rule instead changes no maximum. Candidate dependence and flexibility matter; a raw trial count does not imply a fixed optimism penalty."}</Prose>

<Prose>{"More formally, let "}<InlineMath>{"S_j"}</InlineMath>{" be candidate j's observed validation accuracy. The comparison reports "}<InlineMath>{"\\max_j S_j"}</InlineMath>{"; expectation and maximization do not generally commute. For every j, "}<InlineMath>{"\\max_r S_r \\ge S_j"}</InlineMath>{", so "}<InlineMath>{"\\mathbb E[\\max_r S_r] \\ge \\max_j \\mathbb E[S_j]"}</InlineMath>{". In this example the inequality is strict. This explains an average selection effect, not a promise that every selected score exceeds every later test score. The "}<a href={"https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf"}>{"Cawley–Talbot study"}</a>{" places criterion overfitting in broader model-selection settings."}</Prose>

<Prose>{"Which candidates make choosing more optimistic? In the investigation under the table, edit the four labels and the candidates' bit patterns. Add a second 0000 and nothing changes. Add a pattern that matches the current labels and the best score jumps to 1, while the fresh accuracy beside it stays 1/2."}</Prose>

<Mechanism id="L05" />

<Prose>{"The programme below enumerates the same outcomes with exact fractions. "}<code>{"selected_score"}</code>{" computes each count, then a stable maximum; "}<code>{"exact_mean"}</code>{" averages over all equally likely label rows; "}<code>{"fresh_accuracy"}</code>{" separately averages a fixed selected prediction against independent fresh labels."}</Prose>

<RemoteCodeBlock filename="finite_selection_optimism.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/finite_selection_optimism.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="finite_selection_optimism.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/finite_selection_optimism.py.stdout.txt">{"labels  0000  1111  winner  selected  fresh\n0000       1     0  0000       1      1/2\n0001     3/4   1/4  0000     3/4      1/2\n0010     3/4   1/4  0000     3/4      1/2\n0011     1/2   1/2  0000     1/2      1/2\n0100     3/4   1/4  0000     3/4      1/2\n0101     1/2   1/2  0000     1/2      1/2\n0110     1/2   1/2  0000     1/2      1/2\n0111     1/4   3/4  1111     3/4      1/2\n1000     3/4   1/4  0000     3/4      1/2\n1001     1/2   1/2  0000     1/2      1/2\n1010     1/2   1/2  0000     1/2      1/2\n1011     1/4   3/4  1111     3/4      1/2\n1100     1/2   1/2  0000     1/2      1/2\n1101     1/4   3/4  1111     3/4      1/2\n1110     1/4   3/4  1111     3/4      1/2\n1111       0     1  1111       1      1/2\nconstant rules mean 11/16\nwith duplicate 0000 11/16\nall 16 patterns mean 1\nlabels 0101 with 0101 added: winner 2 score 1"}</CodeBlock>

<Prose>{"Its exact 11/16, duplicate 11/16 and saturated 1 are conditional on these defined candidate families and fair-bit model. The "}<InlineMath>{"O(2^n M n)"}</InlineMath>{" enumeration over n labels and M candidates deliberately supports the small proof example; a large search uses statistical assessment rather than enumerating every possible outcome. A grid helper can enumerate candidate configurations, but cannot by itself establish this probability argument."}</Prose>

<H3>{"Protect the entire choice"}</H3>

<Prose>{"Which object should an untouched score assess when the chosen recipe depends on data? Draw the whole select-and-refit operation inside the permitted region."}</Prose>

<Mechanism id="D17" />

<Prose>{"The reserved-test route keeps a test set outside all development decisions. Search, preparation choices and refit use development data; the chosen fitted object then predicts reserved inputs. The nested route repeats the complete choice inside each outer training set. Within one outer training bundle, inner held folds supply selection evidence; outside that bundle, the outer assessment targets have no path back into the choice. Threshold selection, feature selection and early stopping belong inside the selection enclosure whenever they adapt to outcomes."}</Prose>

<Prose>{"For one outer fold: protect its assessment rows; construct inner split pairs on the outer training subset; fit each complete candidate freshly on each inner training set; compute its declared inner criterion; select by fixed tie order; "}<strong>{"refit"}</strong>{" the selected configuration on all outer training rows; predict the protected inputs once. Repeat with fresh state for each outer fold. The outer score assesses this select-and-fit procedure at the outer training size, under the split's sampling assumptions. It does not identify an oracle-best setting or exactly estimate the error of one all-data fitted object without further conditions."}</Prose>

<Prose>{"What does that enclosure actually compute? Use the sixteen-row line, where every fit can be traced."}</Prose>

<Mechanism id="D18" />

<Prose>{"Features are x=0, …, 15; targets are 0 below 8 and 1 from 8 upward. The first outer fold trains on odd original IDs "}<code>{"[1,3,5,7,9,11,13,15]"}</code>{" and assesses even IDs. Inner held sets alternate local positions in that outer training list. Candidates k=1 and k=3 each achieve pooled accuracy 7/8=0.875, so fixed order selects k=1. A fresh fit on all eight odd rows predicts "}<code>{"[0,0,0,0,0,1,1,1]"}</code>{" on even queries, yielding 7/8 protected accuracy. The inner scores and outer score happen to agree here, but arise from different fitted states and evidence."}</Prose>

<Prose>{"Which edits may change which arrows? Follow one changed training label, then one changed protected label."}</Prose>

<Mechanism id="D19" />

<Prose>{"Changing source row 3's target from 0 to 1 changes this fold's inner scores to 0.5 and 0.625, selecting k=3. Its protected predictions remain the same list in this particular changed case, at 7/8. Changing source row 2's target instead leaves this fold's selected configuration, fit and predictions unchanged, while protected correctness falls to 6/8. Row 2 is held only "}<strong>{"for this outer operation"}</strong>{"; it can legitimately train the other outer fold. Do not claim global label invariance across all folds."}</Prose>

<Prose>{"Two investigations let you make these edits yourself. The first shows the inner selection: change one odd row's target and watch the two inner scores and the chosen k, which sit directly under its controls."}</Prose>

<Mechanism id="L06a" />

<Prose>{"The second shows the outer refit: change one even row's target and watch the eight protected predictions and the correct count under its controls stay or move. Try row 3 in the first and row 2 in the second."}</Prose>

<Mechanism id="L06b" />

<H3>{"A configuration survives; an inner fitted state does not"}</H3>

<Prose>{"Why not deploy the best inner-fold model directly? Its training set omits an inner held block. Draw its lifetime separately from the winner's configuration."}</Prose>

<Mechanism id="D20" />

<Prose>{"Every candidate/fold owns a fresh preparation and reference set. Those fitted states expire after their comparison; the selected "}<strong>{"configuration"}</strong>{" enters another fit on all outer training rows. After outer assessment, final deployment selection begins again on all development data, then refits there. Voting among outer winners or choosing the outer model with highest assessment would introduce a different undeclared procedure. The final search uses more rows and can reasonably select a different setting."}</Prose>

<Prose><code>{"nested_"}<wbr />{"procedure_"}<wbr />{"from_"}<wbr />{"indices.py"}</code>{" imports its fitting and prediction functions from "}<code>{"fold_"}<wbr />{"fitted_"}<wbr />{"pipeline.py"}</code>{" (§2). Its own work is explicit orchestration: alternating inner positions, candidate score records, stable selection, fresh refit and protected prediction. It also returns the separate final all-development selection. The ordinary route wraps "}<code>{"GridSearchCV"}</code>{" inside an explicit outer loop; "}<code>{"cross_validate"}</code>{" can equivalently clone that composite search for the outer plan. Group-aware extension subsets "}<code>{"groups"}</code>{" first and maps local inner indices back to source IDs. Neither route moves preparation outside the candidate fit."}</Prose>

<RemoteCodeBlock filename="nested_procedure_from_indices.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/nested_procedure_from_indices.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="nested_procedure_from_indices.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/nested_procedure_from_indices.py.stdout.txt">{"[default]\n  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [0, 0, 0, 1] correct 3/4\n  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 4/4\n  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [0, 0, 0, 1] correct 3/4\n  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 4/4\n  inner pooled [0.875, 0.875] -> k = 1\n  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0\n  assessed [0, 2, 4, 6, 8, 10, 12, 14]\n  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 7/8\n  final all-row selection [0.9375, 0.9375] -> k = 1\n[training row 3 -> 1]\n  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [1, 1, 0, 1] correct 1/4\n  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 3/4\n  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [1, 1, 1, 1] correct 2/4\n  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 3/4\n  inner pooled [0.5, 0.625] -> k = 3\n  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0\n  assessed [0, 2, 4, 6, 8, 10, 12, 14]\n  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 7/8\n  final all-row selection [0.8125, 0.875] -> k = 3\n[assessed row 2 -> 1]\n  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [0, 0, 0, 1] correct 3/4\n  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 4/4\n  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]\n      predictions [0, 0, 0, 1] correct 3/4\n  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]\n      predictions [0, 0, 1, 1] correct 4/4\n  inner pooled [0.875, 0.875] -> k = 1\n  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0\n  assessed [0, 2, 4, 6, 8, 10, 12, 14]\n  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 6/8\n  final all-row selection [0.8125, 0.875] -> k = 3\nfull lineage written to nested_lineage.json\nordinary outer 1: k=1 scores [0.875, 0.875]\n  predictions [0, 0, 0, 0, 0, 1, 1, 1]\nordinary outer 2: k=1 scores [0.875, 0.875]\n  predictions [0, 0, 0, 0, 1, 1, 1, 1]\ncross_validate of the whole search [0.875, 1.0]\ngroup outer held [2, 3, 6, 7, 10, 11, 14, 15]\n  inner train [0, 1, 8, 9] held [4, 5, 12, 13]\n  inner train [4, 5, 12, 13] held [0, 1, 8, 9]"}</CodeBlock>

<Prose>{"Each block prints the inner folds for both candidates, the pooled inner scores, the refit and the eight protected predictions. The programme also writes "}<code>{"nested_"}<wbr />{"lineage.json"}</code>{", which records every fitted mean and variance, neighbour identity and vote behind those lines. The source-ID tie convention reproduces the hand cases; the ordinary route agrees on the default selections and predictions, and "}<code>{"cross_validate"}</code>{" of the whole search scores the two outer folds 0.875 and 1.0. A numerical distance implementation can resolve extremely close floating-point distances differently, so parity is established for these inputs rather than asserted for all ties. The code's cost is the sum of all complete candidate/fold fits and predictions, plus outer/final refits; training sizes vary, and retaining the audit grows memory beyond the fitted objects themselves."}</Prose>

<H3>{"Choosing an epoch is still choosing"}</H3>

<Prose>{"The same enclosure applies when a training loop offers many intermediate states. Put an epoch marker on its actual validation trajectory."}</Prose>

<Mechanism id="D21" />

<Prose>{"The epoch trajectory is a constructed example. Its validation-loss minimum chooses a stopping policy inside permitted training/selection data. If outer assessment loss moves that marker, outer evidence has become selection evidence. One repair reserves a stopping subset inside each inner training partition, leaving inner validation for candidate comparison. Another treats inner-validation-based stopping as part of the complete adaptive rule, then assesses that rule on protected outer rows. A separately reserved final test is another valid route when all such choices occur in development. The stopping subset's learned preparation must respect the same boundary. Renaming a consulted set cannot remove its influence."}</Prose>

<Prose>{"Protected evaluation encloses a declared choice rule. We next make the candidate space itself inspectable, because a search distribution decides which recipes ever receive evidence."}</Prose>

<span id="5-search-the-settings-you-actually-mean-to-compare" className="cv-anchor" aria-hidden="true" />

<span id="search-spaces" className="cv-anchor" aria-hidden="true" />

<H2>{"5. What does the search give a chance to win?"}</H2>

<Prose>{"The inner loop compares recipes. Before choosing a search algorithm, write down what one recipe contains. Think of each candidate recipe as a card. In the Penguins search of §6, a card names both the neighbour count and the scaling rule. A scaler is part of the candidate even though it does not appear in the final voting formula: it changes the distances that determine the neighbours."}</Prose>

<Mechanism id="D22" />

<Prose>{"Read the parameter tree from the complete pipeline down to its leaves. In the real program below, "}<code>{"classify_"}<wbr />{"_"}<wbr />{"n_"}<wbr />{"neighbors"}</code>{" reaches the "}<code>{"classify"}</code>{" step; "}<code>{"prepare_"}<wbr />{"_"}<wbr />{"numeric_"}<wbr />{"_"}<wbr />{"scale"}</code>{" reaches the numeric branch of the preparation step. The double underscore is a path through nested estimator objects, not a separate statistical operation. With k in {3, 5, 11} and scaling in {standard, robust}, the Cartesian product has 3×2=6 complete configurations. Every configuration receives a fresh fitted preparation and predictor in every inner fold. The sampling-only reference uses shorter card labels "}<code>{"k"}</code>{" and "}<code>{"scaler"}</code>{"; they identify recipes before being mapped to estimator paths."}</Prose>

<Prose>{"A conditional space is a union of products. Suppose one branch is a linear support-vector model with two values of C, and another is an RBF model with two C values and two gamma values. There are 2+2×2=6 useful cards. Gamma controls the RBF kernel's distance scale; it has no role in the linear branch. Giving the linear branch meaningless gamma settings creates duplicate effective recipes and distorts a sampling distribution. A list of separate parameter dictionaries expresses the conditional structure directly."}</Prose>

<H3>{"Spend trials on coordinates, not just combinations"}</H3>

<Prose>{"Imagine a two-parameter recipe when only the horizontal parameter affects the loss. A three-by-three grid pays for nine fits but visits only three horizontal values. Nine independent continuous draws almost surely visit nine horizontal values. Project both point sets onto the horizontal ruler before comparing the full clouds."}</Prose>

<Mechanism id="D23" />

<Prose>{"The vertical stripes are a constructed loss that depends only on the horizontal coordinate. The grid's repeated horizontal positions coincide in the projection; the seeded random draws have nine distinct projected values. If both coordinates matter through a narrow interaction, this picture alone cannot establish which search will work better. Grid search remains useful for small meaningful discrete spaces and interpretable comparisons. Random search spends the budget across more values of potentially influential coordinates, provided its distribution assigns useful regions enough mass. Neither picture guarantees a better fitted model."}</Prose>

<H3>{"A distribution is a scientific choice"}</H3>

<Prose>{"For a parameter that acts multiplicatively, equal increments can be a poor default. A regularization parameter C might reasonably range from 0.001 to 1000: changing 0.001 to 0.01 and changing 100 to 1000 are both tenfold changes. Place equal lengths on a logarithmic ruler, then map them back to ordinary values."}</Prose>

<Mechanism id="D24" />

<Prose>{"Draw U uniformly between 0 and 1, set Z=log(a)+U[log(b)−log(a)], then set C=exp(Z), with 0<a<b. Since a short interval dC has logarithmic length dC/C, the density on the ordinary ruler is"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"f_C(c)=\\frac{1}{c\\log(b/a)},\\qquad a\\le c\\le b."}</MathBlock></div>

<Prose>{"For a=0.001 and b=1000, each of the six decades has probability 1/6. On a linear-uniform ruler, the last decade [100, 1000] receives 900/999.999 of the mass, about 90%; the first [0.001, 0.01] receives only 0.009/999.999. A log axis must carry its actual decade labels; equal drawn distances there do not mean equal differences in C. Zero, negative, equal or inverted endpoints refuse this distribution. A valid mathematical range also needs domain judgment: an enormous interval can waste nearly all trials on useless settings."}</Prose>

<Prose>{"Move the endpoints a and b in the log-ruler investigation and read the mass each decade receives, beside the share a linear-uniform draw would give it."}</Prose>

<Mechanism id="L07b" />

<Prose>{"Conditional branch probabilities matter too. Choose one of two branches with probability 1/2, then uniformly choose within that branch. If they contain two and eight unique settings, an individual setting has mass 1/4 in the small branch and 1/16 in the large branch. This differs from uniform sampling over their ten-setting union. Declare whether the goal is equal branch opportunity or equal configuration opportunity; naming both “random search” hides that difference."}</Prose>

<H3>{"What does a trial budget promise?"}</H3>

<Prose>{"Mark the sampler’s acceptable region and count attempts separately from their scores."}</Prose>

<Mechanism id="D25" />

<Prose>{"Call a region acceptable before computing the probability: perhaps all recipes within a specified loss tolerance under the declared selection protocol. Let p be the sampling distribution's mass in that region. With T "}<strong>{"independent draws with replacement"}</strong>{", the probability of missing every time is (1−p)ᵀ, so"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\Pr(\\text{at least one acceptable draw})=1-(1-p)^T."}</MathBlock></div>

<Prose>{"At T=60, p=0.05 gives 0.9539302010; p=0.01 gives 0.4528433576. These are probabilities of visiting a region, not classification accuracies, and do not guarantee identifying its best member from noisy scores. For desired hit probability q, take T≥log(1−q)/log(1−p), then round up. At p=0.02 and q=0.95 this requires 149 draws. If the trials are adaptive, dependent or without replacement, this independence calculation needs replacement by their actual law. Duplicating the same evaluated recipe is not a new independent opportunity to visit the region."}</Prose>

<Prose>{"Numerically, evaluate the independent formula as "}<code>{"-expm1(T*log1p(-p))"}</code>{" for interior p, with explicit p=0 and p=1 endpoints. Directly subtracting a power very close to one can lose precision. This implementation detail preserves the same probability argument."}</Prose>

<Mechanism id="D26" />

<Prose>{"On six finite cards, two acceptable, three draws "}<strong>{"without replacement"}</strong>{", there are binomial(6, 3)=20 equally likely unordered triples and binomial(4, 3)=4 all-unacceptable triples. The hit probability is 1−4/20=4/5. Independent replacement draws instead give 1−(4/6)³ = 19/27 ≈ 0.703704. How much does a bigger budget buy? In the finite investigation, mark which of the six cards are acceptable and change the number of draws and the seed. The two probabilities move with the acceptable mass and the budget; the seed changes only which cards were actually drawn, and three draws can still miss. Draw all six without replacement and the hit probability reaches 1 as soon as one card is acceptable."}</Prose>

<Mechanism id="L07a" />

<Prose><code>{"parameter_"}<wbr />{"spaces_"}<wbr />{"and_"}<wbr />{"sampling.py"}</code>{" implements these objects before invoking ordinary sampling tools. "}<code>{"cartesian_grid"}</code>{" enumerates complete cards, "}<code>{"conditional_grid"}</code>{" preserves branch structure, "}<code>{"finite_hit"}</code>{" uses exact integer combinations, and "}<code>{"log_uniform"}</code>{" implements the inverse transform with finite positive endpoint checks. The random points printed near the end are the seeded points drawn in the coverage picture above, with their distinct x values counted directly."}</Prose>

<RemoteCodeBlock filename="parameter_spaces_and_sampling.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/parameter_spaces_and_sampling.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="parameter_spaces_and_sampling.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/parameter_spaces_and_sampling.py.stdout.txt">{"six cards:\n   {'k': 3, 'scaler': 'standard'}\n   {'k': 3, 'scaler': 'robust'}\n   {'k': 5, 'scaler': 'standard'}\n   {'k': 5, 'scaler': 'robust'}\n   {'k': 11, 'scaler': 'standard'}\n   {'k': 11, 'scaler': 'robust'}\nconditional cards:\n   {'C': 1, 'kernel': 'linear'}\n   {'C': 10, 'kernel': 'linear'}\n   {'C': 1, 'gamma': 0.1, 'kernel': 'rbf'}\n   {'C': 1, 'gamma': 1, 'kernel': 'rbf'}\n   {'C': 10, 'gamma': 0.1, 'kernel': 'rbf'}\n   {'C': 10, 'gamma': 1, 'kernel': 'rbf'}\nwith replacement [5, 0, 4]\nwithout replacement [0, 4, 1]\nhit probability, 6 cards, 2 acceptable, 3 draws: 4/5 vs 19/27\nT=60, p=0.05: 0.9539302010130479\nT=60, p=0.01: 0.45284335760923855\nequal-mass log edges [0.001, 0.01, 0.1, 1.0, 10.0, 100.0, 1000.0]\nbranch-first per-setting mass ['1/4', '1/16']\ngrid points (x, y):\n   [(0.0, 0.0), (0.0, 0.5), (0.0, 1.0)]\n   [(0.5, 0.0), (0.5, 0.5), (0.5, 1.0)]\n   [(1.0, 0.0), (1.0, 0.5), (1.0, 1.0)]\nrandom points (x, y):\n  (0.39353466, 0.99681694)\n  (0.28936495, 0.14825979)\n  (0.26107857, 0.26043719)\n  (0.32736701, 0.26791084)\n  (0.10764394, 0.32549974)\n  (0.31106507, 0.56924002)\n  (0.20163093, 0.07078772)\n  (0.20255203, 0.54244259)\n  (0.38856181, 0.73347057)\ndistinct x values: grid 3 random 9\nParameterGrid agrees True\nconditional ParameterGrid agrees True\nlists only (without replacement):\n   {'scaler': 'robust', 'k': 3}\n   {'scaler': 'standard', 'k': 11}\n   {'scaler': 'robust', 'k': 5}\nwith a distribution (with replacement):\n   n_neighbors 3, p 1.3476708953\n   n_neighbors 1, p 1.1866857765\n   n_neighbors 1, p 1.1957184004\nconfigured search: n_iter 2\n  space {'n_neighbors': [1, 3, 5]}"}</CodeBlock>

<Prose>{"Read the sampled card IDs separately from the exact probabilities. Seed 19 produces the printed replacement and without-replacement lists, but a seed is not an extra guarantee. The ordinary comparisons use "}<code>{"ParameterGrid"}</code>{", "}<code>{"ParameterSampler"}</code>{" and a configured "}<code>{"RandomizedSearchCV"}</code>{"; no estimator fit is needed to inspect what they propose. With only lists, "}<code>{"ParameterSampler"}</code>{" samples without replacement; introducing a distribution with "}<code>{"rvs"}</code>{" changes the route to replacement sampling. For a list of dictionaries, branch selection also affects per-setting mass. Check these documented semantics when constructing a space rather than transferring the finite-card formula to every API call. "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ParameterSampler.html"}>{"ParameterSampler documentation"}</a>{"."}</Prose>

<Prose>{"The code is a transparent finite reference. Its grid costs grow with the number of enumerated configurations; it cannot enumerate a continuous space. Exact Python combinations avoid integer overflow but are still unnecessary when a stable analytic form exists. Search quality also depends on metric noise and the choice rule. We now read a complete real selection record, keeping those ingredients visible instead of treating its largest number as the whole experiment."}</Prose>

<span id="6-a-complete-nested-experiment-with-real-observations" className="cv-anchor" aria-hidden="true" />

<span id="penguins" className="cv-anchor" aria-hidden="true" />

<H2>{"6. Read a complete experiment, from rows to final refit"}</H2>

<Prose>{"The small examples made every dependency visible. Our real example keeps all 344 Palmer Penguins records and asks how a six-configuration preparation-plus-KNN selection procedure predicts species under a shuffled, stratified row-sampling protocol. That protocol answers a question about birds like those in this file. It does not establish performance on a new island or in a later season: those requests change the information boundary, and the island and year fields alone do not guarantee that a representative assessment of them is feasible. Everything this section reports carries that scope."}</Prose>

<Prose>{"One actual row is Adelie, Torgersen, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g, male, year 2007. The predictor uses the four measurements and sex; species is the target. Island and year remain available for examining scope but are not model inputs in this programme. Each numeric column has two missing values; sex has eleven. The loader keeps these rows. Dropping all incomplete rows would define a different population and experiment."}</Prose>

<Prose>{"The complete ordinary route is "}<code>{"cv_penguins.py"}</code>{". Read its three functions as data loading, construction of one unfitted recipe, and the entire assessment/"}<wbr />{"deployment procedure. Numeric preparation fills with training medians and applies a candidate StandardScaler or RobustScaler; categorical preparation fills a missing marker and one-hot encodes observed training categories, ignoring unknown categories at transform time. KNN uses the resulting mixed feature space. Robust scaling uses training medians and interquartile ranges; choosing it is a recipe choice, not a declaration that every outlier has been removed."}</Prose>

<H3>{"Follow the first outer fold"}</H3>

<Prose>{"Start with the role of every row in the first outer operation, not the aggregate score."}</Prose>

<Mechanism id="D27" />

<Prose>{"The strip has one cell per source row. The first outer operation permits 229 training rows and protects 115 assessment rows. Inside the training rows, the first inner held set has 77 rows, leaving 152 for fitting; the other two have 76 rows each, leaving 153. Inspect any cell to see its source ID and its role in each inner split. The stored inner ID lists are already mapped to original source IDs, so an inner local position is never used as though it named an original row."}</Prose>

<Prose>{"Read across a single candidate row: k=11 with StandardScaler receives inner accuracies 0.9740259740, 1 and 0.9868421053. Their equal-fold mean is 0.9869560264. It exceeds the other five candidate means in this outer operation, so its "}<strong>{"configuration"}</strong>{" wins. Refit that recipe from scratch on all 229 permitted rows, then predict the 115 protected rows once. The saved result has 114 correct."}</Prose>

<Prose>{"For comparison, k=3 Standard has mean 0.9782410572 and k=3 Robust has 0.9826270221 in this operation. These are selection evidence from the inner folds. Their difference is not an independently assessed advantage of scaling rules. The candidates share observations and their comparisons are correlated. The outer result belongs to the selected procedure, including its candidate space, tie rule and fitted preparation."}</Prose>

<H3>{"Read all assessment denominators"}</H3>

<Mechanism id="D28" />

<Prose>{"The three selected outer recipes are 11/Standard, 3/Standard and 3/Robust. Their correct counts are 114/115, 114/115 and 112/114. Summing counts yields 340/344 = 0.9883720930. Equal weighting of the three fold accuracies gives 0.9883549453. The difference is small here because fold sizes differ by only one; its mathematical cause is the same as the seven-row example. Report the aggregation rule even when the numerical difference is easy to miss."}</Prose>

<Prose>{"The majority baseline is also fitted inside each outer training set. It gets 51, 51 and 50 protected rows correct, respectively. This makes the comparison specific: a trivial training-majority rule correctly predicts 152 of the same 344 assessed rows. It does not turn the KNN estimate into a guarantee, and a nontrivial baseline could be more informative for another task."}</Prose>

<Prose>{"The second outer search has a three-way best-mean tie: 3/Standard, 3/Robust and 5/Robust all score 0.9825700615. The first enumerated candidate wins. In the third outer search, five candidates share 0.9870129870; the first of those is 3/Robust. A deterministic tie is part of the procedure. Reporting the winner alone as evidence that its scaler or k was uniquely superior would discard the saved comparison."}</Prose>

<H3>{"Deployment selection begins again"}</H3>

<Mechanism id="D29" />

<Prose>{"For the final fitted object, run the same six-card selector on all 344 development rows. The best final inner mean is 0.9913043478, tied by 3/Standard and 3/Robust; enumeration selects 3/Standard, then refits it on all 344 rows. The k=5 means are 0.9884057971; k=11 means are 0.9854818205. The final selection score is not a fourth outer assessment. No protected future rows have appeared merely because the final object used more development data. Nor do the three outer winners vote on the final recipe: that would be a different rule."}</Prose>

<Prose>{"The nested pipeline workload contains 3×(6×3+1)=57 fits for outer search/refit, plus 6×3+1=19 final selection/refit fits: 76 complete pipeline fits. Three majority-baseline fits bring the listed total to 79. These fits are not equal work: the inner, outer and final objects train on different numbers of rows."}</Prose>

<RemoteCodeBlock filename="cv_penguins.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_penguins.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="cv_penguins.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_penguins.py.stdout.txt">{"1 11 StandardScaler 114 / 115 baseline 51\n2 3 StandardScaler 114 / 115 baseline 51\n3 3 RobustScaler 112 / 114 baseline 50\nouter fold mean 0.9883549\nouter pooled 0.9883721\nfinal settings 3 StandardScaler\nfinal selection score 0.9913043"}</CodeBlock>

<Prose>{"The outer seed is 41 and the inner seed 73. All six candidates use k in {3, 5, 11}, standard then robust scaling in that enumeration order. Three outer folds assess the complete six-card, three-inner-fold selector. The split IDs, candidate scores and predictions behind the drawings are saved in "}<code>{"nested-experiment.json"}</code>{"."}</Prose>

<H3>{"A result table is also a decision interface"}</H3>

<Prose>{"The Penguins experiment uses one metric and a fixed first-best rule. In practice, a procedure may constrain cost or choose among several metrics. Make that rule explicit before protected evaluation. In a separate constructed table, candidates A/B/C have fold costs (9, 11, 10)/(2, 3, 4)/(1, 1, 1), so their mean costs are 10/3/1. Their three accuracy cells are A=(0.80, 0.90, 0.70), B=(0.85, 0.80, 0.90), C=(0.95, 0.94, failed). The complete means are 0.80 and 0.85; a mean-cost cap of 5 permits B and refuses C because a required fold failed. B wins at index 1. Cap 2 leaves no eligible candidate. Raising the cap to 10 admits A but B still has the larger score. Changing A's cells to (0.90, 0.95, 0.85) makes A's mean 0.90 and selects A at that cap. Equal eligible scores use the first input candidate; cost is a feasibility rule, not a secondary ranking rule."}</Prose>

<Prose>{"How does the cap change the winner? In the table investigation, move the cost cap and edit the score cells; the decision and its reason sit directly under the controls. Toggle C's third cell between failed and a score: while it is failed, C has no mean at all, rather than a mean of zero or a mean of its two successful folds."}</Prose>

<Mechanism id="L08" />

<Prose>{"The programme below also runs a "}<strong>{"different"}</strong>{" constructed 24-row classification task through scikit-learn; its metrics belong to that task, not to the table or the Penguins record."}</Prose>

<RemoteCodeBlock filename="search_results_and_refit.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/search_results_and_refit.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="search_results_and_refit.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/search_results_and_refit.py.stdout.txt">{"cap 5: choose B (index 1)\n  A: accuracy 0.80 cost 10 eligible False\n  B: accuracy 0.85 cost 3 eligible True\n  C: incomplete, not eligible\ncap 2: refused (No complete candidate meets the cost cap.)\ncap 10: choose B (index 1)\n  A: accuracy 0.80 cost 10 eligible True\n  B: accuracy 0.85 cost 3 eligible True\n  C: incomplete, not eligible\ncap 10, A edited: choose A (index 0)\n  A: accuracy 0.90 cost 10 eligible True\n  B: accuracy 0.85 cost 3 eligible True\n  C: incomplete, not eligible\nsearch rows [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]\nprotected rows [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]\nwarning: FitFailedWarning\n  3 fits failed out of a total of 9.\n  cause: The 'n_neighbors' parameter of KNeighborsClassifier must\n  be an int in the range [1, inf) or None. Got 0 instead.\nwarning: UserWarning\n  One or more of the test scores are non-finite: [0.91666667\n  0.91666667        nan]\nk=1 accuracy [1.0, 1.0, 0.75]\n    balanced [1.0, 1.0, 0.75]\nk=3 accuracy [1.0, 1.0, 0.75]\n    balanced [1.0, 1.0, 0.75]\nk=0 accuracy [nan, nan, nan]\n    balanced [nan, nan, nan]\nbest_index_ 1 best_params_ {'classify__n_neighbors': 3}\nhas best_score_ False\nselected accuracy 0.9166666667\nprotected accuracy 1.0\nrefit scaler mean [11.0]\nattempted fits 10 failed fits 3\nrepaired: index 1 selected accuracy 0.9166666667 fits 7"}</CodeBlock>

<Prose><code>{"select_table"}</code>{" first checks complete finite evidence and feasibility, then applies the declared tie order. It averages the decimal scores as exact fractions, so two rows whose decimal means are equal really tie instead of differing in the last floating-point digit. The ordinary route supplies a scoring dictionary and callable "}<code>{"refit"}</code>{" to "}<code>{"GridSearchCV"}</code>{". That callable returns the chosen row index; "}<code>{"best_index_"}</code>{", "}<code>{"best_params_"}</code>{" and "}<code>{"best_estimator_"}</code>{" exist, while "}<code>{"best_score_"}</code>{" does not. Read the named metric cells explicitly. The deliberately invalid k=0 candidate fails three fits, yielding NaNs; the programme catches the two warnings and prints them with their cause. "}<code>{"error_score"}</code>{" controls candidate-fit failure handling; final refit can still raise. The repaired call removes that invalid candidate and uses "}<code>{"error_"}<wbr />{"score='raise'"}</code>{". This is the behaviour of the scikit-learn version in "}<code>{"requirements.txt"}</code>{", consistent with the "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html"}>{"GridSearchCV documentation"}</a>{"."}</Prose>

<Prose>{"The constructed run makes ten attempted fits including the three failed fits and final refit; its repair makes seven. The protected score is computed from explicit protected predictions after the rule is fixed. Choosing a different cost cap, metric or feasibility rule after seeing that protected score would extend adaptation and require fresh assessment. A metric name also carries direction: search maximizes scores; negative MSE is larger when squared error is smaller. Undo its sign when reporting MSE in squared target units."}</Prose>

<Prose>{"We have separated rows, configuration choice, fitted states and assessment. The next difficulty survives even when all those boundaries are correct: what random quantity does the reported error estimate, and how much uncertainty can the same data support?"}</Prose>

<span id="7-deeper-branch-what-cross-validation-uncertainty-does-and-does-not-mean" className="cv-anchor" aria-hidden="true" />

<span id="risk-and-uncertainty" className="cv-anchor" aria-hidden="true" />

<H2>{"7. Deeper: what error is random, and what can its variation tell us?"}</H2>

<Prose>{"A correct information boundary prevents one source of optimism. It does not make every error estimate unbiased for every target, nor make fold scores independent. Begin by deciding which object stays fixed when we imagine repetition."}</Prose>

<Mechanism id="D30" />

<Prose>{"On the left, fix the actual training table D and the fitted predictor "}<InlineMath>{"f_D"}</InlineMath>{". Draw a fresh future pair (X, Y), apply that fixed predictor and average its loss. This is the conditional error of this fitted object,"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\operatorname{Err}(D)=\\mathbb E_{(X,Y)\\text{ fresh}}[\\ell(Y,f_D(X))\\mid D]."}</MathBlock></div>

<Prose>{"On the right, draw a new training table D of size n, rerun the whole declared fitting or selection recipe, and then draw a fresh pair. Averaging again gives the recipe's expected error, "}<InlineMath>{"\\operatorname{Err}_n=\\mathbb E_D[\\operatorname{Err}(D)]"}</InlineMath>{". A particular fitted object can be better or worse than that recipe average. The second expectation cannot tell us which one happened without further information. If the recipe includes candidate selection, the function "}<InlineMath>{"D\\mapsto f_D"}</InlineMath>{" includes that selection."}</Prose>

<Prose>{"Cross-validation trains on fewer than n rows and shares training observations across operations. Its interpretation depends on both the target and assumptions about those observations. “Unbiased” without naming the target, training size and randomness is incomplete. A separately sampled test set assesses the particular fixed fitted object conditionally on its training data, provided test observations really follow the intended future law and have not influenced adaptation. Its own finite test uncertainty remains."}</Prose>

<H3>{"Derive a training-size effect without leakage"}</H3>

<Mechanism id="D31" />

<Prose>{"Take independent targets Y=μ+ε with mean-zero noise of variance σ². There are no useful features. The recipe predicts the training sample mean "}<InlineMath>{"\\bar Y_m"}</InlineMath>{". A fresh Y is independent of that sample mean. Expand its squared error:"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\mathbb E[(Y-\\bar Y_m)^2]\n=\\mathbb E[(Y-\\mu)^2]+\\mathbb E[(\\bar Y_m-\\mu)^2]\n=\\sigma^2+\\frac{\\sigma^2}{m}."}</MathBlock></div>

<Prose>{"The cross-term vanishes because the two centered terms are independent with mean zero. In contrast, each training "}<InlineMath>{"Y_i"}</InlineMath>{" helped form "}<InlineMath>{"\\bar Y_m"}</InlineMath>{". Since "}<InlineMath>{"\\operatorname{Cov}(Y_i,\\bar Y_m)=\\sigma^2/m"}</InlineMath>{", its expected training squared error is"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\sigma^2+\\frac{\\sigma^2}{m}-2\\frac{\\sigma^2}{m}\n=\\sigma^2(1-1/m)."}</MathBlock></div>

<Prose>{"Read the two analytic curves around the irreducible σ² line. At σ²=4 and m=8, training error averages 7/2 and fresh error 9/2. At m=12, they are 11/3 and 13/3. A valid assessment of the eight-row recipe can therefore be pessimistic for the twelve-row recipe by 9/2−13/3=1/6, even with no information leak. This is an exact property of the mean predictor, not a universal learning-curve shape. Other algorithms can have nonmonotone risk. LOO uses nearly n training rows; larger K can reduce this particular training-size discrepancy while changing computation and dependence. It cannot be chosen solely by repeating “more folds is more accurate.”"}</Prose>

<H3>{"The variance of a mean includes its covariances"}</H3>

<Mechanism id="D32" />

<Prose>{"Let "}<InlineMath>{"Z_1,\\dots,Z_K"}</InlineMath>{" be random fold scores or centered fluctuations. Expand the square of their mean around its expectation:"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\operatorname{Var}\\!\\left(\\frac1K\\sum_k Z_k\\right)\n=\\frac1{K^2}\\sum_{j,k}\\operatorname{Cov}(Z_j,Z_k)."}</MathBlock></div>

<Prose>{"The diagonal terms are individual variances; the off-diagonal terms describe joint movement. Only under an appropriate zero-covariance assumption does this reduce to a sum of variances divided by K². A standard deviation across the K observed fold numbers does not identify all those covariances."}</Prose>

<Prose>{"To see the missing part, construct independent fair signs "}<InlineMath>{"S,E_1,\\dots,E_K"}</InlineMath>{", each ±1, and set "}<InlineMath>{"Z_k=aS+bE_k"}</InlineMath>{". S is a common shock; "}<InlineMath>{"E_k"}</InlineMath>{" belongs only to fold k. They have mean zero, so each variance is "}<InlineMath>{"a^2+b^2"}</InlineMath>{", each off-diagonal covariance is "}<InlineMath>{"a^2"}</InlineMath>{", and"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\operatorname{Var}(\\bar Z)=a^2+b^2/K."}</MathBlock></div>

<Prose>{"At a²=b²=1/2 and K=4, the matrix has diagonal 1 and every off-diagonal cell 1/2. The mean variance is 1/2+1/8=5/8. An independence calculation with the same individual variance would give 1/4. The common shock moves every fold together and disappears when subtracting the observed fold mean to compute an across-fold spread. It therefore cannot be recovered from that spread alone. The shocks are centred, so their values can be negative."}</Prose>

<Prose>{"How much of the variance can averaging remove? In the investigation, keep each score's variance at 1 and move the common share a² (so b² = 1 − a²) and the fold count K; the mean variance and its independence value sit under the controls. At a² = 0 averaging divides the variance by K; at a² = 1 it removes nothing. Try a² = 0.2 with K = 5: the mean variance is 0.36, not 0.20. Here a² is set by hand; nothing in this model estimates it from how much the training sets overlap."}</Prose>

<Mechanism id="L09" />

<H3>{"Overlap does not itself specify a covariance"}</H3>

<Prose>{"Consider a recipe that always predicts class 0 and ignores all training data. Give it independent fair binary labels. Each LOO correctness indicator is 1 exactly when that held label is 0. The training sets overlap almost completely, yet their fitted predictions have no training dependency at all."}</Prose>

<Mechanism id="D33" />

<Prose>{"Each correctness indicator is 1 with probability 1/2 and 0 otherwise, independently of the others (a Bernoulli(1/2) variable, with variance 1/4). The mean LOO accuracy averages n of them: expectation 1/2 and variance 1/(4n). Increasing n decreases that variance in this example. “LOO always has high variance because its training sets overlap” cannot be a universal law. An algorithm that responds strongly to shared training rows can behave very differently. Bengio–Grandvalet's impossibility result concerns a universally unbiased variance estimator for the usual K-fold setting across the distributions in their theorem; it does not rule out useful inference under extra structural assumptions. "}<a href={"https://jmlr.org/papers/volume5/grandvalet04a/grandvalet04a.pdf"}>{"Original paper"}</a>{"."}</Prose>

<Prose><code>{"risk_"}<wbr />{"and_"}<wbr />{"covariance_"}<wbr />{"exact.py"}</code>{" puts the mean-predictor formulas, common-shock covariance and always-zero counterexample in one complete executable reference. Fractions retain the exact proof values; NumPy's population-normalized covariance is an arithmetic comparison. Enumeration is intentionally bounded to small finite examples."}</Prose>

<RemoteCodeBlock filename="risk_and_covariance_exact.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/risk_and_covariance_exact.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="risk_and_covariance_exact.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/risk_and_covariance_exact.py.stdout.txt">{"mean predictor m=8: training 7/2, fresh 9/2, gap 1\nmean predictor m=12: training 11/3, fresh 13/3, gap 2/3\nexact covariance, a^2 = b^2 = 1/2, K = 4:\n    1  1/2  1/2  1/2\n  1/2    1  1/2  1/2\n  1/2  1/2    1  1/2\n  1/2  1/2  1/2    1\nmean variance 5/8 independence value 1/4\nnumpy population covariance:\n  1.0  0.5  0.5  0.5\n  0.5  1.0  0.5  0.5\n  0.5  0.5  1.0  0.5\n  0.5  0.5  0.5  1.0\na^2 = 1/5, b^2 = 4/5, K = 5: mean variance 9/25\nalways-0 LOO n=2: mean 1/2, variance 1/8\nalways-0 LOO n=4: mean 1/2, variance 1/16\nalways-0 LOO n=8: mean 1/2, variance 1/32"}</CodeBlock>

<Prose>{"Repeated folds give more views of the same finite sample, not new independent people. Report their variability descriptively when appropriate; an interval for future error needs a justified inferential method and sampling model. The same distinction will matter when we manufacture new training tables by resampling."}</Prose>

<H3>{"Bootstrap the statistic you actually mean"}</H3>

<Mechanism id="D34" />

<Prose>{"A bootstrap draw samples n positions with replacement from the n observed units. The result is a multiset: repeats count. For four source rows, [0, 0, 2, 2] has occurrence positions 0, 1, 2, 3 but source IDs 0, 0, 2, 2. Its source multiplicities are [2, 0, 2, 0]; only source IDs 0 and 2 appear, and IDs 1 and 3 are out of bag."}</Prose>

<Prose>{"Follow the source-to-copy arrows. Two copies of a row contribute twice to the empirical fitted distribution, including medians, means and neighbour votes. They do not become two independently observed people. A given original row is absent with probability (1−1/n)ⁿ; expected distinct count is n[1−(1−1/n)ⁿ]. For n=4 this is 175/64≈2.734375. The familiar limiting distinct share 1−e⁻¹≈0.632 is an asymptotic expectation, not the number every draw must contain."}</Prose>

<Prose>{"The bootstrap statistic must be named as a function T(D). Resampling a simple sample mean and resampling an adaptive select-and-refit rule are different computations. Holding the chosen candidate fixed omits selection variability and describes a different statistic. In either case, whether the resulting bootstrap law approximates the desired sampling law requires assumptions; non-smooth selection, dependent observations and changing data distributions can defeat a naive interpretation. We use the following tiny procedure to expose what rerunning "}<strong>{"the whole statistic"}</strong>{" actually does."}</Prose>

<Prose>{"The source table is x=[0, 1, 2, 3], y=[0, 0, 1, 1]. "}<InlineMath>{"T(D^*)"}</InlineMath>{" is the fraction of class-1 votes at a fixed future query x=1.5 after a declared inner selector and fresh refit. It is not out-of-bag accuracy, resubstitution accuracy or the selected inner score. Three distinct quantities need three distinct labels."}</Prose>

<Prose>{"To define the inner selector on a multiset, sort its distinct source IDs and alternate them into two held groups. All copies of a source travel together. For each candidate k=1 then k=2, freshly fit the numeric median and population standard deviation on each permitted inner training multiset, predict held occurrences, and pool correct counts over held occurrences. A candidate is eligible only if k does not exceed the training occurrence count in either fold. Tied scores select the first candidate. Then refit its preparation and KNN reference set on the entire resample and predict the fixed query. Distances tie by source ID then copy ordinal; class vote ties choose class 0. These conventions make the finite statistic reproducible."}</Prose>

<Prose>{"For [0, 0, 2, 2], holding source 0 leaves two source-2 copies for training and vice versa. Both eligible candidates score zero across those opposite-label held groups, so k=1 wins. The all-resample refit has mean 1 and population variance 1; the query becomes 0.5 and its nearest source is 2, class 1. Thus T=1. Its resubstitution accuracy is 1, a different value from the grouped inner score 0. Splitting occurrence positions alternately would put a copy of each source into training and validation, producing the misleading inner accuracy 1 for this duplicated-source draw."}</Prose>

<Prose>{"Change the draw to [0, 1, 2, 3]. The grouped k=1 score is 3/4 and k=2 score 1/2, so k=1 wins again. The final mean is 1.5 and variance 1.25. Query 1.5 ties sources 1 and 2 at squared standardized distance 1/5; source-ID order selects 1, class 0, so T=0. Permuting the same multiset changes neither fitted values nor T."}</Prose>

<Prose>{"The draw [0, 0, 0, 2] leaves only one training occurrence in one fold, making k=2 ineligible while k=1 remains defined. A draw containing only one distinct source cannot form the required two nonempty source-held folds: T is undefined for this declared recipe. Do not silently redraw it. Of the 4⁴=256 ordered four-draw samples, the four constant-source draws are undefined, mass 4/256=1/64. Report that mass before optionally describing the conditional law on the remaining 252. This recipe's exact finite enumeration has T=0 on 188 draws and T=1 on 64. Renormalizing without naming the conditioning would conceal a procedure failure."}</Prose>

<Prose>{"Which draws change the statistic? In the investigation, edit the drawn source IDs (or their counts). The selected k, the refit mean and variance and T sit in a readout directly under the editor, above the full source → copies → inner folds → refit → query trace. Try [0, 0, 0, 2], then [1, 1, 1, 1], then a draw of your own."}</Prose>

<Mechanism id="L10" />

<Prose>{"If the sampling unit is a person with several records, sample whole persons and keep all their source rows/copies together at an inner person boundary. The group extension in the code illustrates that bookkeeping. It does not establish bootstrap validity for every clustered population. Unknown IDs, negative or noninteger multiplicities, misaligned sampling-unit identities and an empty draw are refused."}</Prose>

<RemoteCodeBlock filename="bootstrap_the_whole_statistic.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/bootstrap_the_whole_statistic.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="bootstrap_the_whole_statistic.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/bootstrap_the_whole_statistic.py.stdout.txt">{"[default] draw [0, 0, 2, 2]\n  weights [2, 0, 2, 0] out of bag [1, 3]\n  k=1: held correct 0/2 + 0/2, pooled 0.0\n  k=2: held correct 0/2 + 0/2, pooled 0.0\n  select k=1; refit mean 1.0, variance 1.0\n  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0\n[changed] draw [0, 1, 2, 3]\n  weights [1, 1, 1, 1] out of bag []\n  k=1: held correct 1/2 + 2/2, pooled 0.75\n  k=2: held correct 1/2 + 1/2, pooled 0.5\n  select k=1; refit mean 1.5, variance 1.25\n  query 1.5: neighbours [1], T = 0.0, resubstitution 1.0\n[permuted] draw [2, 0, 2, 0]\n  weights [2, 0, 2, 0] out of bag [1, 3]\n  k=1: held correct 0/2 + 0/2, pooled 0.0\n  k=2: held correct 0/2 + 0/2, pooled 0.0\n  select k=1; refit mean 1.0, variance 1.0\n  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0\n[k=2 ineligible] draw [0, 0, 0, 2]\n  weights [3, 0, 1, 0] out of bag [1, 3]\n  k=1: held correct 0/3 + 0/1, pooled 0.0\n  k=2: ineligible (k > training copies)\n  select k=1; refit mean 0.5, variance 0.75\n  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0\n[one source] draw [0, 0, 0, 0]\n  weights [4, 0, 0, 0] out of bag [1, 2, 3]\n  T undefined: fewer than two distinct sampling units\n[groups A, B] draw [0, 1, 2, 3]\n  weights [1, 1, 1, 1] out of bag []\n  k=1: held correct 0/2 + 0/2, pooled 0.0\n  k=2: held correct 0/2 + 0/2, pooled 0.0\n  select k=1; refit mean 1.5, variance 1.25\n  query 1.5: neighbours [1], T = 0.0, resubstitution 1.0\nfull audit written to bootstrap_audit.json\nwrong occurrence split accuracy 1.0\nT over 256 ordered draws {'0.0': 188, '1.0': 64, 'undefined': 4}\nundefined mass 4/256; defined draws 252\nmean statistic 3.0 numpy 3.0\nresample IDs [1, 2, 1, 2] counts [0, 2, 2, 0]"}</CodeBlock>

<Prose>{"The programme reuses "}<code>{"fit_knn"}</code>{" and "}<code>{"predict"}</code>{" from §2. Its occurrence bookkeeping keeps multiplicities and group identities; it does not pass repeated IDs through the distinct-index fold validator. "}<code>{"whole_statistic"}</code>{" also refuses assigning different sampling units to copies of the same original source. Read it from eligibility through both inner operations to the final refit. The ordinary "}<code>{"sklearn.utils.resample"}</code>{" comparison checks index multiplicities, and NumPy checks the separate sample-mean statistic. Neither ordinary helper implements the whole adaptive statistic automatically. Each printed block summarizes one draw; "}<code>{"bootstrap_"}<wbr />{"audit.json"}</code>{" holds every inner fit, neighbour and vote behind it. The last block draws whole groups A = {0, 1} and B = {2, 3}, so the two held folds are the two groups."}</Prose>

<H3>{"A deeper identity for uncertainty about an error estimate"}</H3>

<Prose>{"Nested tuning protects an adaptive choice. Bates–Hastie–Tibshirani also study a different use of nested resampling: estimating the mean squared error of an error estimate. "}</Prose>

<Mechanism id="D35" />

<Prose>{"Begin with a probability identity rather than equating the two meanings of “nested.” Let A be a training-only error estimate; let μ be the true conditional error of the fixed trained object; let "}<InlineMath>{"\\bar H"}</InlineMath>{" average independent holdout losses. Conditional on training information, A and μ are fixed, "}<InlineMath>{"\\mathbb E[\\bar H]=\\mu"}</InlineMath>{", and the centered holdout term has mean zero. Expand:"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\begin{aligned}\n\\mathbb E[(A-\\bar H)^2\\mid D]\n&=(A-\\mu)^2+\\operatorname{Var}(\\bar H\\mid D),\\\\\n\\mathbb E[(A-\\bar H)^2\\mid D]-\\operatorname{Var}(\\bar H\\mid D)\n&=(A-\\mu)^2.\n\\end{aligned}"}</MathBlock></div>

<Prose>{"The cross-term is "}<InlineMath>{"-2(A-\\mu)\\mathbb E[\\bar H-\\mu\\mid D]=0"}</InlineMath>{". With h conditionally independent identically distributed holdout losses of variance v, the variance term is v/h. Dependence requires its actual covariance sum instead."}</Prose>

<Prose>{"Take A=1/4 and μ=1/2, with two independent fair zero-one holdout losses. Their mean is 0, 1/2, 1 with probabilities 1/4, 1/2, 1/4. The expected squared discrepancy from A is 3/16; holdout-mean variance is 1/8; subtract to obtain 1/16, exactly (1/4−1/2)². The larger discrepancy includes holdout noise, so subtracting it targets uncertainty in A rather than all variation in the comparison. For one observed holdout mean 0, however, (A−0)²−1/8=−1/16. A finite subtraction can be negative even when the target expectation is nonnegative. Clipping it and calling it a valid confidence interval would add an unjustified inference rule."}</Prose>

<RemoteCodeBlock filename="holdout_mse_identity.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/holdout_mse_identity.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="holdout_mse_identity.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/holdout_mse_identity.py.stdout.txt">{"holdout means ['0', '1/2', '1/2', '1']\njoint masses ['1/4', '1/4', '1/4', '1/4']\ntrue_error 1/2\ndiscrepancy 3/16\nholdout_variance 1/8\ndifference 1/16\ntarget_mse 1/16\nsubtraction at observed held mean 0 -1/16\nnumpy weighted discrepancy 0.1875\nheld-mean variance: dependent 1/4\n                  independent 1/8"}</CodeBlock>

<Prose><code>{"holdout_"}<wbr />{"mse_"}<wbr />{"identity.py"}</code>{" checks finite probability masses and expectations directly and compares NumPy weighted sums. Its perfect-dependence example has holdout-mean variance 1/4, exposing why the independence-based subtraction cannot simply be reused. This is the local identity, "}<strong>{"not"}</strong>{" the paper's full nested uncertainty estimator or interval algorithm."}</Prose>

<Prose>{"The paper also distinguishes conditional fitted-model error from recipe-average error. Its particular conditional-independence theorem assumes ordinary least squares with independent, identically distributed (iid) Gaussian errors of constant variance (homoskedastic), squared loss and the stated linear-invariance setting; it is not a theorem that every CV estimate is independent of every fitted model's error. Read those assumptions with the result, and consult the full method before implementing its inference. We cite the July 2022 version: "}<a href={"https://arxiv.org/pdf/2104.00673"}>{"Bates, Hastie and Tibshirani"}</a>{"."}</Prose>

<Prose>{"Dependence and finite selection noise explain why evaluating more configurations cannot remove uncertainty automatically. We next let a search use its previous observations, while keeping every proposal, belief and paid resource distinct from fresh assessment evidence."}</Prose>

<span id="8-deeper-branch-adaptive-search-and-spending-resources" className="cv-anchor" aria-hidden="true" />

<span id="adaptive-search" className="cv-anchor" aria-hidden="true" />

<H2>{"8. Deeper: can earlier trials guide the next one?"}</H2>

<Prose>{"Grid and independent random proposals do not use previous scores to choose the next setting. Sequential model-based optimization does: collect setting/score observations, fit a model of useful regions, choose another setting, evaluate it under the declared selection protocol, and update the history. This adaptation takes place "}<strong>{"inside selection"}</strong>{". Reusing its best selection score as independent assessment would repeat the same problem from §4."}</Prose>

<H3>{"Expected improvement values a useful tail"}</H3>

<Prose>{"Suppose lower loss is better and the best loss observed so far, the "}<strong>{"incumbent"}</strong>{", is c=0.20. A rule that scores possible next settings so the search can pick one is called an "}<strong>{"acquisition function"}</strong>{"; expected improvement is the classic example."}</Prose>

<Mechanism id="D36" />

<Prose>{"At a proposed setting x, the search's model gives a predictive distribution over possible losses Y; here we simply write two such distributions down. Its improvement is "}<InlineMath>{"(c-Y)_+=\\max(c-Y,0)"}</InlineMath>{"; expected improvement is"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\operatorname{EI}(x)=\\mathbb E[(c-Y)_+\\mid x,\\text{history}]."}</MathBlock></div>

<Prose>{"Read the loss ruler with the incumbent at 0.20. Candidate A puts all mass at 0.18, giving mean 0.18 and improvement 0.02. Candidate B puts half its mass at 0.05 and half at 0.45, giving mean 0.25 but EI=(0.15+0)/2=0.075. EI prefers B even though its predicted mean is worse. It values the chance of a much better outcome and ignores the magnitude of already-worse outcomes. Moving B's bad branch from 0.45 to 0.90 raises its mean to 0.475 without changing EI. That is a property of this utility, not proof that bad outcomes have no practical cost."}</Prose>

<Prose>{"When does a worse mean still win? In the investigation, move the incumbent and drag B's two losses; EI and the mean for each candidate sit under the controls. Push the incumbent below 0.05 and every EI becomes zero."}</Prose>

<Mechanism id="L11" />

<Prose>{"The two distributions are assumed beliefs; nothing here fits or calibrates them. Other acquisition functions balance exploration, constraints and costs differently."}</Prose>

<H3>{"Reverse the conditioning to model useful settings"}</H3>

<Mechanism id="D37" />

<Prose>{"Where do those predictive distributions come from? A "}<strong>{"surrogate"}</strong>{" is a cheap model, fitted to the trials so far, of how loss depends on the setting. A conventional surrogate models loss conditional on setting, "}<InlineMath>{"p(y\\mid x)"}</InlineMath>{". The Tree-structured Parzen Estimator paper instead models settings conditional on whether their loss lies below a threshold "}<InlineMath>{"y^*"}</InlineMath>{": "}<InlineMath>{"l(x)=p(x\\mid y<y^*)"}</InlineMath>{" and "}<InlineMath>{"g(x)=p(x\\mid y\\ge y^*)"}</InlineMath>{". Let γ be the probability of the better region. The marginal setting density is "}<InlineMath>{"p(x)=\\gamma l(x)+(1-\\gamma)g(x)"}</InlineMath>{". Here the paper's improvement threshold is "}<InlineMath>{"y^*"}</InlineMath>{", rather than necessarily the best observed c used in the preceding example. Its factorization treats "}<InlineMath>{"p(x\\mid y)"}</InlineMath>{" as the same "}<InlineMath>{"l(x)"}</InlineMath>{" throughout "}<InlineMath>{"y<y^*"}</InlineMath>{". Bayes' rule then gives"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\begin{aligned}\n\\operatorname{EI}_{y^*}(x)\n&=\\int_{-\\infty}^{y^*}(y^*-y)p(y\\mid x)\\,dy\\\\\n&=\\frac{l(x)}{p(x)}\\int_{-\\infty}^{y^*}(y^*-y)p(y)\\,dy.\n\\end{aligned}"}</MathBlock></div>

<Prose>{"For a finite positive integral, that last factor does not depend on x. Comparing settings therefore compares"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"\\frac{l(x)}{\\gamma l(x)+(1-\\gamma)g(x)}\n=\\left[\\gamma+(1-\\gamma)\\frac{g(x)}{l(x)}\\right]^{-1},"}</MathBlock></div>

<Prose>{"where the ratio form requires l(x)>0. This is why favouring settings relatively common among better trials can guide proposals. The density model and threshold assumptions do the work; it is not a universal identity for arbitrary fitted surrogates. "}<a href={"https://papers.nips.cc/paper_files/paper/2011/file/86e8f7ab32cfd12577bc2619bc635690-Paper.pdf"}>{"Original TPE paper, §4"}</a>{"."}</Prose>

<Prose>{"In a three-setting worked table, choose l masses (0.4, 0.2, 0.4), g masses (0.1, 0.4, 0.5) and γ=1/4. Mixture masses are (7/40, 7/20, 19/40); l/p values are (16/7, 4/7, 16/19), so A wins. Each density and the mixture sums to one. The acquisition values need not sum to one and can exceed one: they are relative proposal utilities, not probabilities. These masses are chosen by hand; the next subsection fits l and g to an actual trial history."}</Prose>

<H3>{"Build a finite adaptive search with every policy visible"}</H3>

<Prose>{"Our complete scratch reference uses support A, B, C and a deterministic constructed evaluator with losses 1/10, 1/5, 2/5. Repeating a setting adds a trial to this history, but cannot create new independent noise evidence from that deterministic evaluator. This reference exposes reverse conditioning; it is not the original continuous Parzen-tree estimator or modern Optuna's full sampler."}</Prose>

<Prose>{"Every history row carries a unique immutable nonnegative integer trial ID, supported setting and finite nonnegative loss. Editing a loss keeps its trial ID. Before four trials, use the explicit startup sequence A, B, C, C and show uniform prior masses rather than pretending to have fitted a better/other partition. The ordinary reset state contains those four evaluated rows: 0:A/0.1, 1:B/0.2, 2:C/0.4, 3:C/0.4."}</Prose>

<Prose>{"After startup, if all observed losses are equal, keep an uninformative uniform prior: l=g=p=(1/3, 1/3, 1/3), acquisition=(1, 1, 1), first-support proposal A. Do not assign arbitrary “better” labels to tied equal evidence. Otherwise sort by (loss, trial ID), set"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"m=\\max(1,\\min(n-1,\\lfloor\\gamma n\\rfloor)),\\qquad \\pi=m/n,"}</MathBlock></div>

<Prose>{"and take the first m rows as better, the rest as other. We intentionally use a fixed count and do not expand tied boundaries. Requested γ and realized π are distinct on a finite history. With positive smoothing α, setting j receives"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"l_j=\\frac{c_{Lj}+\\alpha}{m+3\\alpha},\\quad\ng_j=\\frac{c_{Gj}+\\alpha}{n-m+3\\alpha},\\quad\np_j=\\pi l_j+(1-\\pi)g_j,\\quad a_j=l_j/p_j."}</MathBlock></div>

<Prose>{"Smoothing makes every supported mass positive. At γ=1/2, α=1, the default better IDs are 0, 1 and other IDs 2, 3. Their counts are (1, 1, 0) and (0, 0, 2), producing l=(2/5, 2/5, 1/5), g=(1/5, 1/5, 3/5), p=(3/10, 3/10, 2/5), acquisition=(4/3, 4/3, 1/2). First-support tie chooses A. Accepting the proposal appends trial 4:A/0.1, and the whole history model is then recomputed."}</Prose>

<Prose>{"At n=5, m=2 and π=2/5. Better IDs are now 0, 4; counts (2, 0, 0) and (0, 1, 2). The new l=(3/5, 1/5, 1/5), g=(1/6, 1/3, 1/2), mixture=(17/50, 7/25, 19/50), acquisition=(30/17, 5/7, 10/19). A wins again. A deterministic greedy proposal rule has no exploration guarantee; this outcome is part of its limitations."}</Prose>

<Prose>{"An informative edit changes original trial 0's A loss to 1/2. Better IDs become 1, 2, with 3, 0 in other. Then l=(1/5, 2/5, 2/5), g=(2/5, 1/5, 2/5), mixture=(3/10, 3/10, 2/5), acquisition=(2/3, 4/3, 1). Proposal B is accepted with the evaluator's fixed 1/5 loss. Changing original B loss from 1/5 to 1/4 instead leaves the default partition, fitted masses and proposal unchanged. It is a genuine null edit for this thresholded reference, even though the numeric history changed."}</Prose>

<Prose>{"At the original history with γ=1/4, m=1 and π=1/4: l=(1/2, 1/4, 1/4), g=(1/6, 1/3, 1/2), mixture=(1/4, 5/16, 7/16), acquisition=(2, 4/5, 4/7)."}</Prose>

<Prose>{"Which edits move the proposal? In the investigation, edit history losses and move γ; the l/p row and the proposal sit directly under those controls, above the history → membership → mass chain. Press Step to append the proposed trial. Try trial 0's loss at 1/2, then γ = 1/4."}</Prose>

<Mechanism id="L12" />

<RemoteCodeBlock filename="discrete_adaptive_search.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/discrete_adaptive_search.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="discrete_adaptive_search.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/discrete_adaptive_search.py.stdout.txt">{"[default history] fitted categorical history\n  better [0, 1] other [2, 3] pi 1/2\n            A      B      C\n  l       2/5    2/5    1/5\n  g       1/5    1/5    3/5\n  p      3/10   3/10    2/5\n  l/p     4/3    4/3    1/2\n  propose A\nappended trial 4: A, loss 1/10\n[after step] fitted categorical history\n  better [0, 4] other [1, 2, 3] pi 2/5\n            A      B      C\n  l       3/5    1/5    1/5\n  g       1/6    1/3    1/2\n  p     17/50   7/25  19/50\n  l/p   30/17    5/7  10/19\n  propose A\n[trial 0 loss -> 1/2] fitted categorical history\n  better [1, 2] other [3, 0] pi 1/2\n            A      B      C\n  l       1/5    2/5    2/5\n  g       2/5    1/5    2/5\n  p      3/10   3/10    2/5\n  l/p     2/3    4/3      1\n  propose B\nappended trial 4: B, loss 1/5\n[trial 1 loss -> 1/4] fitted categorical history\n  better [0, 1] other [2, 3] pi 1/2\n            A      B      C\n  l       2/5    2/5    1/5\n  g       1/5    1/5    3/5\n  p      3/10   3/10    2/5\n  l/p     4/3    4/3    1/2\n  propose A\n[gamma 1/4] fitted categorical history\n  better [0] other [1, 2, 3] pi 1/4\n            A      B      C\n  l       1/2    1/4    1/4\n  g       1/6    1/3    1/2\n  p       1/4   5/16   7/16\n  l/p       2    4/5    4/7\n  propose A\nstartup proposals ['A', 'B', 'C', 'C']\n[all losses equal] uninformative uniform prior\n            A      B      C\n  l       1/3    1/3    1/3\n  g       1/3    1/3    1/3\n  p       1/3    1/3    1/3\n  l/p       1      1      1\n  propose A\nEI A: 1/50, mean loss 9/50\nEI B: 3/40, mean loss 1/4\nEI B, worse tail: 3/40, mean loss 19/40\n[worked table, gamma 1/4]\n            A      B      C\n  l       2/5    1/5    2/5\n  g      1/10    2/5    1/2\n  p      7/40   7/20  19/40\n  l/p    16/7    4/7  16/19"}</CodeBlock>

<Prose><code>{"proposal"}</code>{" checks its inputs with "}<code>{"validate_inputs"}</code>{", handles startup and all-equal histories, sorts once, counts categories and evaluates all three support utilities. "}<code>{"accept"}</code>{" copies the current rows and appends the declared evaluator result at the next ID. The exact rational tables avoid hiding tie or rounding choices. Its cost is O(n log n+q) for n history rows and q enumerated settings, with O(n+q) state; a real continuous density model has different costs and approximation choices. "}<code>{"expected_"}<wbr />{"improvement"}</code>{" separately computes the two-candidate example from the start of this section, and the last table reproduces the hand-chosen l and g masses above."}</Prose>

<H3>{"Read the ordinary adaptive route"}</H3>

<Prose><code>{"cv_optuna.py"}</code>{" imports "}<code>{"load_data"}</code>{" and "}<code>{"make_model"}</code>{" from "}<code>{"cv_penguins.py"}</code>{". It searches odd k from 1 through 21, distance power p=1 or 2, and uniform or distance voting, with StandardScaler fixed. It maximizes the same three-fold selection accuracy, using a seeded TPESampler with ten startup trials and twenty total trials. Its startup is the library's random proposal policy, separate from our finite A/B/C reference's prescribed sequence."}</Prose>

<RemoteCodeBlock filename="cv_optuna.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_optuna.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="cv_optuna.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_optuna.py.stdout.txt">{"selection score 0.9884057971014494\nselected settings {'neighbors': 1, 'distance_power': 1, 'weights': 'uniform'}"}</CodeBlock>

<Prose>{"This output comes from the environment in "}<code>{"requirements-optuna.txt"}</code>{" (Optuna 5.0.0 with scikit-learn 1.9.1). Another Optuna version can propose a different sequence of trials. Optuna also logs one line per trial to standard error; the two lines shown are the programme's own output."}</Prose>

<Prose>{"The run selected k=1, p=1 with uniform weights at 0.9884057971. The grid search in §6 scored k=3 with p=2 and uniform weights, using StandardScaler, at 0.9913043478 on the same three folds of all 344 rows, and that setting lies inside this search space. Twenty trials at this seed therefore did not reach the best setting we already know; that is one seeded run, not a comparison of samplers. The script runs its study at top level, so importing it starts a search; take the reusable functions from "}<code>{"cv_penguins.py"}</code>{". A seed helps reproduce a sequential run, but parallel completion order and library versions can change an adaptive history. "}<a href={"https://optuna.readthedocs.io/en/stable/reference/samplers/generated/optuna.samplers.TPESampler.html"}>{"TPESampler documentation"}</a>{"."}</Prose>

<H3>{"Spend a little resource before paying for every full fit"}</H3>

<Prose>{"Adaptive proposals decide "}<strong>{"where"}</strong>{" to try. Successive halving decides "}<strong>{"how much"}</strong>{" resource to spend on each candidate before elimination. Resource might mean training rows, epochs or trees, but its relation to loss must be understood. More resource does not ensure that candidates preserve their ranking."}</Prose>

<Mechanism id="D39" />

<Prose>{"Start nine named candidates at resource 10. Pay for all nine loss observations, keep the best three by the declared tie order, pay for those at 30, keep one, then pay for it at 90. The loss table is a constructed example; elimination pays for 9, then 3, then 1 of its cells. Fresh fitting costs 9×10+3×30+1×90=270 nominal resource units; fitting all nine at 90 would cost 810. Eliminated future cells remain "}<strong>{"unobserved"}</strong>{", not loss zero."}</Prose>

<Prose>{"The two-candidate slow-starter example makes the risk visible. At resource 10, A/B losses are 0.30/0.40, so a factor-two elimination keeps A. A's later losses are 0.25 and 0.24; B's later losses in the table would be 0.20 and 0.10. Both improve, but B's ranking reverses too late. Those B cells belong to a separately labeled hindsight diagnostic and were unavailable to the actual elimination decision."}</Prose>

<Prose>{"Can an edit to an unpaid cell change the decision? In the elimination investigation, edit losses in the table: only paid cells move the survivors."}</Prose>

<Mechanism id="L13a" />

<Prose>{"A separate allocation view below it changes the starting count, the factor and the first resource, and shows every round's count, resource and fresh work."}</Prose>

<Mechanism id="L13b" />

<Prose>{"If a real training state can resume exactly, the same nine/three/one schedule might pay 90+3×(30−10)+1×(90−30)=210 incremental resource units. A checkbox or a curve cannot establish that saved state exists. Our source includes an actual extendable running-mean object with saved sum/count, consuming 1, then 2, then 6 new observations to reach resources 1, 3, 9. It agrees with the fresh means. That shows what a real continuation needs: a saved state from which the next value follows exactly. Unless such a state exists, count the fresh ledger."}</Prose>

<H3>{"Hyperband runs several allocation tradeoffs"}</H3>

<Prose>{"A single halving tournament commits to one initial population and resource. Hyperband starts several brackets, trading breadth against initial depth. Population-based training, explained in "}<a href={"/learn/topic/self-play-population-based-training#9-a-population-that-tunes-itself"}>{"Self-Play & Population-Based Training"}</a>{", changes the settings during training: weak learners copy good ones."}</Prose>

<Mechanism id="D40" />

<Prose>{"For maximum resource R and factor η>1, the original schedule uses"}</Prose>

<div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll locally when needed"><MathBlock>{"s_{\\max}=\\lfloor\\log_\\eta R\\rfloor,\\quad B=(s_{\\max}+1)R,\n\\quad n_s=\\left\\lceil\\frac{B}{R}\\frac{\\eta^s}{s+1}\\right\\rceil,\n\\quad r_s=R\\eta^{-s}."}</MathBlock></div>

<Prose>{"Within bracket s, round i uses nominal count "}<InlineMath>{"n_i=\\lfloor n_s\\eta^{-i}\\rfloor"}</InlineMath>{" and resource "}<InlineMath>{"r_i=r_s\\eta^i"}</InlineMath>{", applying the paper's survivor rounding. These integer rules matter; do not replace them with an arbitrary ceiling scheduler and call it the identical algorithm."}</Prose>

<Prose>{"For R=9, η=3, smax=2 and B=27. Bracket s=2 starts nine at one and uses (9, 1), (3, 3), (1, 9), fresh cost 27. Bracket s=1 starts five at three and uses (5, 3), (1, 9), fresh cost 24. Bracket s=0 starts three at nine, cost 27. Total 78 differs from the nominal three-by-27=81 because of rounding. If real saved state let each round continue, the costs would be 21, 21 and 27, total 69; the programme prints this ledger as "}<code>{"resumed"}</code>{". At R=27, η=3, starts are (27, 1), (12, 3), (6, 9), (4, 27); the complete code prints each round and totals 423 fresh versus 357 conditional continuation. The bracket budget is approximate after rounding. "}<a href={"https://jmlr.org/papers/volume18/16-558/16-558.pdf"}>{"Hyperband Algorithm 1"}</a>{"."}</Prose>

<RemoteCodeBlock filename="resource_tournaments.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/resource_tournaments.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="resource_tournaments.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/resource_tournaments.py.stdout.txt">{"nine candidates, factor 3:\n  resource 10: paid\n    A 0.30, B 0.40, C 0.35, D 0.45, E 0.50\n    F 0.55, G 0.60, H 0.65, I 0.70\n    keep ['A', 'C', 'B']; fresh 90, resumed 90\n  resource 30: paid\n    A 0.25, C 0.22, B 0.20\n    keep ['B']; fresh 90, resumed 60\n  resource 90: paid\n    B 0.10\n    keep ['B']; fresh 90, resumed 60\n  totals: fresh 270, resumed 210, all at 90: 810\nslow starter, factor 2:\n  resource 10: paid\n    A 0.30, B 0.40\n    keep ['A']; fresh 20, resumed 20\n  resource 30: paid\n    A 0.25\n    keep ['A']; fresh 30, resumed 20\n  resource 90: paid\n    A 0.24\n    keep ['A']; fresh 90, resumed 60\n  never paid, hindsight only: B at 30: 0.20, 90: 0.10\nHyperband R=9, eta=3: s_max 2, B 27\n  s=2: (9,1) (3,3) (1,9) fresh 27, resumed 21\n  s=1: (5,3) (1,9) fresh 24, resumed 21\n  s=0: (3,9) fresh 27, resumed 27\n  totals: fresh 78, resumed 69\nHyperband R=27, eta=3: s_max 3, B 108\n  s=3: (27,1) (9,3) (3,9) (1,27) fresh 108, resumed 81\n  s=2: (12,3) (4,9) (1,27) fresh 99, resumed 78\n  s=1: (6,9) (2,27) fresh 108, resumed 90\n  s=0: (4,27) fresh 108, resumed 108\n  totals: fresh 423, resumed 357\nextend to 1: 1 new values, sum 1.0, mean 1.0, fresh mean 1.0\nextend to 3: 2 new values, sum 6.0, mean 2.0, fresh mean 2.0\nextend to 9: 6 new values, sum 27.0, mean 3.0, fresh mean 3.0"}</CodeBlock>

<Prose><code>{"tournament"}</code>{" handles paid loss lookups, rank ties, survivor identities and both cost ledgers, with its input checks in "}<code>{"validate_"}<wbr />{"schedule"}</code>{"; "}<code>{"hyperband_"}<wbr />{"brackets"}</code>{" computes the separate original bracket arithmetic; "}<code>{"RunningMean"}</code>{" performs a real extension. A missing paid cell stops the tournament with an error. An initial candidate-to-ordinal dictionary gives constant-time tie-key lookup; sorting each round costs "}<InlineMath>{"O(n_i\\log n_i)"}</InlineMath>{", after the initial O(n) identity map. Real evaluator training usually dominates. The finite schedule does not implement asynchronous halving, an infinite-horizon optimizer or a general-purpose Hyperband library."}</Prose>

<H3>{"Audit an ordinary halving execution"}</H3>

<Prose><code>{"ordinary_"}<wbr />{"halving_"}<wbr />{"audit.py"}</code>{" builds a constructed 90-row, four-feature binary classification task with balanced classes and fixed generation, fold and estimator seeds. It searches nine random-forest depth/leaf recipes with "}<code>{"n_estimators"}</code>{" as resource. That resource is absent from the searched grid. The experimental import enables "}<code>{"HalvingGridSearchCV"}</code>{"; the script prints all result rows rather than assuming the schedule matched a hand picture."}</Prose>

<RemoteCodeBlock filename="ordinary_halving_audit.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/ordinary_halving_audit.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="ordinary_halving_audit.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/ordinary_halving_audit.py.stdout.txt">{"data (90, 4) class counts [45, 45]\nfold sizes [(60, 30), (60, 30), (60, 30)]\ncandidates [9, 3, 1] trees [1, 3, 9]\nrow iter trees depth leaf  fold accuracies       mean\n  0    0     1     1    1  0.5000 0.4333 0.5333  0.4889\n  1    0     1     1    2  0.5000 0.4333 0.5333  0.4889\n  2    0     1     1    4  0.5000 0.4333 0.5333  0.4889\n  3    0     1     2    1  0.8667 0.9000 1.0000  0.9222\n  4    0     1     2    2  0.8667 0.9000 1.0000  0.9222\n  5    0     1     2    4  0.8667 0.9000 1.0000  0.9222\n  6    0     1     3    1  0.9667 0.8333 1.0000  0.9333\n  7    0     1     3    2  0.9667 0.8667 0.9333  0.9222\n  8    0     1     3    4  0.9667 0.9000 1.0000  0.9556\n  9    1     3     3    2  0.9667 0.9333 0.9333  0.9444\n 10    1     3     3    1  0.9333 0.9333 0.9333  0.9333\n 11    1     3     3    4  0.9667 0.8667 1.0000  0.9444\n 12    2     9     3    4  0.9667 0.9000 0.9000  0.9222\nselected row 12 depth 3 leaf 4 trees 9\nselection accuracy 0.9222222222\nmaximum reached True\ncandidate fold fits 39 plus one final refit\nfresh tree units 90\nwarm_start False"}</CodeBlock>

<Prose>{"The observed schedule has candidate counts 9, 3, 1 at tree resources 1, 3, 9. Its selected depth-3/min-leaf-4 recipe reaches nine trees; its selection accuracy is 0.9222222222. That is selection evidence on this constructed task, without an outer generalization assessment. The 13 candidate-resource rows each have three folds: 39 fits plus final refit. Fresh tree accounting is 3×(9×1+3×3+1×9)+9 = 90 tree units; with "}<code>{"warm_start=False"}</code>{", every forest is fitted from scratch. Other legal settings can stop below a requested maximum resource; inspect actual attributes rather than assuming the maximum was reached. "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html"}>{"HalvingGridSearchCV documentation"}</a>{"."}</Prose>

<Prose>{"Search distribution, adaptive history, resource schedule, stopping and refit are all parts of a procedure. The final section before practice turns that procedure into a reproducible record with an explicit computation budget and an honest scope."}</Prose>

<span id="9-run-a-useful-comparison-within-an-honest-budget" className="cv-anchor" aria-hidden="true" />

<span id="execution-and-reporting" className="cv-anchor" aria-hidden="true" />

<H2>{"9. How do we execute and report the whole procedure?"}</H2>

<Prose>{"A reproducible result contains more than a winner and a seed. Another reader must be able to recover the information boundary, the candidate and decision rules, the fitted-object lifetimes, and the exact meaning of each reported number. Begin with a job ledger whose leaves are actual fits."}</Prose>

<Mechanism id="D41" />

<Prose>{"For O outer folds, M candidates and I inner folds, ordinary nested tuning uses O×(MI+1) complete pipeline fits: MI comparisons and one selected refit per outer fold. Separate final selection and refit adds MI+1. If a majority baseline is fitted in each outer operation, add O baseline fits. The Penguins experiment's O=3, M=6, I=3 gives 57+19+3=79. A changed M=8, I=4, O=5 gives 165+33+5=203, before any early-stopping subset, failed retries or additional search. This expression assumes every candidate is evaluated in every inner fold; halving needs the fit count of each of its resource levels, called "}<strong>{"rungs"}</strong>{", instead."}</Prose>

<Prose>{"A fit count is not a running time. Fits differ in size: a final all-data refit is more work than one smaller inner fit, and failed candidate fits still consume work, as the search in §6 showed. This lesson measures no running times; every cost it reports is a count of fits or of nominal resource units. In the fit-count investigation, change M, I and O and watch each term of the total."}</Prose>

<Mechanism id="L14a" />

<H3>{"Parallelism spends memory as well as cores"}</H3>

<Prose>{"Independent candidate/fold jobs can run concurrently, but concurrency does not alter which observations they may use. For a concrete planning model, suppose six independent ready jobs each require two memory units, one coordinator requires one, and capacity is seven. At most floor((7−1)/2)=3 jobs fit concurrently even if six workers are requested. If every job takes the same time, one worker needs six waves, two need three and three need two; unequal job durations, copying, scoring and communication change a real schedule. In the schedule investigation, change the worker count and watch which jobs wait for memory."}</Prose>

<Mechanism id="L14b" />

<Prose>{"Choose one level of parallelism intentionally. Outer workers that each launch many inner workers can oversubscribe cores and multiply data copies. "}<code>{"n_jobs"}</code>{", "}<code>{"pre_dispatch"}</code>{" and numerical-library thread limits control different sources of concurrency. The programmes in this lesson set "}<code>{"n_jobs=1"}</code>{", so each search runs its fits one after another and its output is easy to attribute. That is a teaching choice, not an optimum for every machine. For a large job, measure actual memory and time under a representative workload before setting capacity."}</Prose>

<Prose>{"Caching can reuse a deterministic transformation only when its inputs, training rows, parameters and fit-relevant metadata are identical and legally available. Two candidate recipes sharing preprocessing on the "}<strong>{"same inner training partition"}</strong>{" may benefit. A scaler fitted on all rows cannot be called a cache for a smaller fold; its state used forbidden observations. Caching also has serialization and storage costs. Preserve the statistical dependency before optimizing the job graph."}</Prose>

<H3>{"Read each result column by its role"}</H3>

<Prose>{"An ordinary search's "}<code>{"split0_"}<wbr />{"test_"}<wbr />{"accuracy"}</code>{" is accuracy on the first "}<strong>{"inner selection-held"}</strong>{" split. The API's word "}<code>{"test"}</code>{" does not turn it into a protected outer assessment. "}<code>{"mean_"}<wbr />{"test_"}<wbr />{"accuracy"}</code>{" averages those split scores under the tool's convention; it is not automatically pooled row accuracy or a deployment guarantee. "}<code>{"rank_"}<wbr />{"test_"}<wbr />{"accuracy"}</code>{" ranks that declared metric. A separate balanced-accuracy column does not become the objective unless the rule says so. Timing columns such as "}<code>{"mean_fit_time"}</code>{" measure particular fit and score calls on one machine; the programmes here do not report them."}</Prose>

<Prose>{"The cost-capped search in §6 used callable refit and a failed candidate. Read the selected row's named accuracy cells there, because callable refit has no "}<code>{"best_score_"}</code>{"; its cost numbers are made up for the selection rule. The halving audit in §8 prints candidate counts and resources at every iteration because ordinary halving's actual schedule can differ from a hand schedule. Never merge the constructed tasks' scores with the Penguins record or use one experiment's evidence to certify another's implementation."}</Prose>

<H3>{"A compact report that can be reconstructed"}</H3>

<Prose>{"For the Penguins experiment, an acceptable report reads:"}</Prose>

<blockquote><p>{"We assess species classification for a shuffled, stratified row-sampling task on 344 offline Palmer Penguins records. Inputs are bill length/depth, flipper length, body mass and sex. Missing measurements remain and are imputed inside each training-only pipeline. Outer StratifiedKFold uses three folds, shuffle and seed 41; inner selection uses three folds, shuffle and seed 73. The six candidates combine k=3/5/11 with standard/robust numeric scaling, using Euclidean uniform KNN and first-enumerated score ties. Three outer assessment results are 114/115, 114/115, 112/114, pooled 340/344 = 0.9883720930 and equal-fold mean 0.9883549453. Training-majority baselines get 51/115, 51/115, 50/114. Separate final all-development selection ties 3/Standard and 3/Robust at 0.9913043478, selects 3/Standard by enumeration and refits on all 344. The final selection score is not fresh assessment. The workload is 76 pipeline fits plus three baselines. Source, data, split IDs and package versions are published with the lesson. Scope: birds like those sampled in this file, not a new island or a later season."}</p></blockquote>

<Prose>{"For a fresh study, also state acquisition and exclusion rules, the independent sampling unit, metric units and aggregation, all adaptive choices, seed and random-number roles, feature schema, target definitions, library versions, failure handling, stopping and resource rules, baseline definitions and protected-data policy. Keep enough split IDs and aligned predictions to reconstruct the reported count. A seed cannot reconstruct a changed dataset order or a different library algorithm by itself. "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/setup-and-files.md"}>{"Setup and files"}</a>{" shows this lesson's own version of that list: every programme, its data and the package versions behind each output."}</Prose>

<Prose>{"An experiment is ready for interpretation when those ingredients identify one procedure and the evidence matches its scope. Practice now changes the inputs and asks you to rebuild the reasoning, rather than recalling which method produced the largest familiar number."}</Prose>

<span id="practice" className="cv-anchor" aria-hidden="true" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">

<H2>{"10. Practice: identify the decision before computing the score"}</H2>

<Prose>{"For each task, name the permitted information and the quantity being computed before doing arithmetic. A good answer also explains why a tempting alternative computes a different quantity. Every task uses inputs that differ from the worked examples, so the lesson's numbers will not answer it directly. Tasks 1–7 and 11–18 practise the working procedure; tasks 8–10 and 19–22 belong to the deeper branches; task 23 asks for a complete report."}</Prose>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"1. Unequal folds"}</H3>

<Prose>{"Three folds assess 4, 3 and 3 rows and get 3, 1 and 2 correct. Find the unweighted mean fold accuracy and the pooled accuracy. Which gives each row equal weight?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Average the three fractions for one answer; add correct counts before dividing for the other."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"The fold mean is "}<InlineMath>{"(3/4+1/3+2/3)/3=7/12\\approx 0.5833"}</InlineMath>{". Pooled accuracy is 6/10 = 0.6 and gives each row equal weight. Equal weighting of folds is a different declared summary."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"2. A remainder is still a learner's data"}</H3>

<Prose>{"A splitter uses "}<code>{"fold_"}<wbr />{"size = n // k"}</code>{" and slices exactly that many rows for each of k validation folds. What happens at n = 11, k = 3? How does "}<code>{"np.array_split"}</code>{" repair it?"}</Prose>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Only nine rows receive a validation turn; two are omitted. Depending on how training indices are constructed, those omitted rows may be permanently in training or dropped altogether. "}<code>{"np.array_split"}</code>{" creates folds of 4, 4 and 3 rows, so every row belongs to one validation fold and the remaining folds form its training set."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"3. New patient or known patient?"}</H3>

<Prose>{"A wearable model will predict tomorrow's measurements for people who already provided a week of history. A second product must work on entirely new wearers. Describe an assessment boundary for each. What extra question arises if the second product also launches in a future season?"}</Prose>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"The first task can use each person's available earlier history but must respect prediction time and target availability. The second needs held-out people. A future season introduces a time boundary as well, so a custom group-and-time assessment may be needed. A random visit split does not by itself establish either claimed setting."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"4. Coverage of a three-step forward plan"}</H3>

<Prose>{"Ten rows arrive in time order with IDs 0–9. A forward plan trains on 0–4 and assesses 5–6, then trains on 0–6 and assesses 7–8, then trains on 0–8 and assesses 9. Write the coverage vector. Can these splits be passed to "}<code>{"cross_"}<wbr />{"val_"}<wbr />{"predict"}</code>{" on all ten rows? Which rows belong in an aligned prediction table for a later stacking step, and what must be true of its feature and target columns?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Count each row's held turns across the three splits. "}<code>{"cross_"}<wbr />{"val_"}<wbr />{"predict"}</code>{" needs every supplied row held exactly once."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Coverage is [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]: rows 0–4 are never held out. The splits cannot go to "}<code>{"cross_"}<wbr />{"val_"}<wbr />{"predict"}</code>{" on all ten rows, because five rows lack a held turn. An aligned table keeps rows 5–9 only, with features and targets subset by the same IDs as their predictions. Rows 0–4 have no held-out prediction; filling them with a model fitted on those rows would mislabel in-sample predictions as held-out evidence. Success: the coverage vector, the reason for refusal and the five aligned IDs."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"5. Three bits and a third candidate"}</H3>

<Prose>{"Three validation labels are independent fair bits, and the features carry no information about them. The candidates are the constant rules 000 and 111, plus a third rule that predicts 100. Selection picks the highest validation accuracy, with ties going to the earlier candidate. Find the expected selected validation accuracy with only the two constants and with all three candidates. What is the expected accuracy of the selected rule on fresh fair bits?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"List the eight label patterns. For each, count how many of the three positions each candidate gets right, take the best, then average."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"With the constants alone, patterns with zero or three ones give a best score of 3/3 (2 patterns), and patterns with one or two ones give 2/3 (6 patterns): "}<InlineMath>{"(2\\cdot 3+6\\cdot 2)/(8\\cdot 3)=3/4"}</InlineMath>{". Adding 100 changes the best score on only one pattern: on labels 100 it scores 3/3 instead of 2/3. The best counts now total 19 out of 24, so the expected selected accuracy is "}<InlineMath>{"19/24"}</InlineMath>{". Every rule is fixed before the fresh labels are drawn, so its expected fresh accuracy stays 1/2. The selection score rises because the extra candidate gives choosing another chance to match the observed bits, not because it predicts anything. Success: both fractions, the fresh value and the reason they differ."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"6. A threshold chosen on protected rows"}</H3>

<Prose>{"In one outer fold of a nested experiment, a classifier's scores on the 50 protected rows are turned into labels with a threshold. Thresholds 0.3, 0.5 and 0.7 give protected accuracies 0.80, 0.86 and 0.84; the report picks 0.5 and quotes 0.86 as that fold's assessment. Which boundary is violated? Why should 0.86 be expected to overstate the accuracy of the procedure \"pick the best of three thresholds\"? Give two repairs and say which rows choose the threshold in each."}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Ask which rows took part in a choice. Then compare the expected maximum of three noisy scores with the expected score of any one of them."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"The protected rows chose a setting, so 0.86 is a selection score, not an assessment. The reported number is the maximum of three estimates computed on the same 50 rows, and the expected maximum is at least the largest expected value; the noise that favoured 0.5 on these rows will not repeat on fresh rows. Repair one: choose the threshold inside the outer training rows, for example from held-out inner predictions, then apply that fixed threshold once to the protected rows. Repair two: make every threshold decision on development data and assess on a separate final test set that played no part in it. Either way, 0.86 may still be reported, labelled as a selection score. Success: names the violated boundary, explains the upward bias and gives two repairs with the rows that choose."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"7. How many independent draws?"}</H3>

<Prose>{"A sampler puts probability 0.03 on a region of settings you would accept. How many independent draws give at least a 90% chance of at least one draw landing in it? Does that guarantee a score within 3% of the best possible?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Solve "}<InlineMath>{"(1-0.03)^T\\le 0.10"}</InlineMath>{" for T and round up."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose><InlineMath>{"T\\ge \\log(0.10)/\\log(0.97)\\approx 75.6"}</InlineMath>{", so 76 draws, assuming independent draws from that sampler. The 0.03 is sampling mass, not distance in score, so nothing about being within 3% of the best score follows. The acceptable region must be defined, and its mass justified, before the count means anything. Success: the inequality, the rounded count and the distinction between mass and score."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"8. Expected improvement of a continuous belief"}</H3>

<Prose>{"The incumbent loss is 0.3. A model's predictive belief for a candidate's loss is uniform between 0.1 and 0.5. Find its expected improvement and its probability of improving on the incumbent. Its mean loss equals the incumbent; is its expected improvement therefore zero?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Improvement is "}<InlineMath>{"0.3-y"}</InlineMath>{" for "}<InlineMath>{"y<0.3"}</InlineMath>{" and 0 otherwise. The density of a uniform belief on [0.1, 0.5] is "}<InlineMath>{"1/0.4"}</InlineMath>{"."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose><InlineMath>{"\\mathrm{EI}=\\int_{0.1}^{0.3}(0.3-y)\\,\\frac{1}{0.4}\\,dy=\\frac{0.2^2/2}{0.4}=0.05"}</InlineMath>{". The probability of improvement is "}<InlineMath>{"0.2/0.4=1/2"}</InlineMath>{". The mean is 0.3, yet EI is positive, because EI counts only the improvement below the incumbent and ignores how far the losses above it go. Success: the integral, both values and the reason a zero mean improvement does not give zero EI."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"9. Account for the whole schedule"}</H3>

<Prose>{"A halving plan starts 27 candidates with budgets 5, 15, 45 and 135 and keeps one third after each stage. Find the nominal from-scratch resource cost, and compare it with giving every candidate 135. If each stage instead resumes genuine saved state, what is the incremental resource cost?"}</Prose>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Candidate counts 27, 9, 3 and 1 each consume 135 nominal units per stage, totalling 540, versus 3,645 for all candidates at 135. Resuming costs "}<InlineMath>{"27\\cdot 5+9\\cdot 10+3\\cdot 30+1\\cdot 90=405"}</InlineMath>{". Multiply evaluations by the fold count and count scoring and refits separately. Real time need not be linear in this resource."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"10. Leave-one-out against a majority vote"}</H3>

<Prose>{"Eight rows have labels 0, 0, 0, 0, 1, 1, 1, 1 and no useful features. The rule predicts the majority class of its training rows. What is its leave-one-out accuracy? What happens if one 0 becomes a 1, giving three 0s and five 1s? Its expected accuracy on fresh balanced labels is 1/2; explain why leave-one-out can be so far from it, and what this says about the dependence between the held errors."}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Remove one row and count the classes left behind."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Removing a 0 leaves three 0s and four 1s, so the rule predicts 1 and is wrong; removing a 1 likewise predicts 0. Every held row is wrong: accuracy 0/8. With three 0s and five 1s, removing a 1 leaves four 1s against three 0s, which is still a majority of 1s, so the five 1s are correct; removing a 0 leaves five 1s, so the three 0s are wrong: 5/8. One label change moves the estimate from 0 to 5/8. All eight errors are determined by the same overall class balance, because each training set differs from the full data only by the held row. They move together, so averaging them does not average away noise, and the estimate does not centre on the fresh accuracy of 1/2. Success: both accuracies and an explanation tied to the shared training rows."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"11. Keep the fitted state on its own side"}</H3>

<Prose>{"Training values are [1, 5, missing, 9, 10]; held values are [12, missing]. Use training-median filling followed by population standardization. Find the fitted median, mean, variance and scale, and the two held coordinates. Then change only held 12 to 28. What changes, and what stays fixed? Does the held missing value map to 0?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Fill the training gap before computing the mean and variance. A transform uses the saved state; it does not fit again."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Observed training values [1, 5, 9, 10] have median 7. Filled training [1, 5, 7, 9, 10] has mean 32/5 = 6.4 and population variance 51.2/5 = 10.24, so the scale is 3.2. Held coordinates are (12 − 6.4)/3.2 = 1.75 and (7 − 6.4)/3.2 = 0.1875. The missing held value does not map to 0 because the median used to fill it differs from the mean used to centre. Changing 12 to 28 changes only its own coordinate, to 6.75; the median, mean, variance, scale and the second coordinate stay fixed. Fitting on all seven values would let held observations move every training coordinate. Success: the four state values, both coordinates and the operation allowed to respond to the edit."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"12. Pool counts before a nonlinear metric"}</H3>

<Prose>{"Two equally sized held folds have confusion counts (TP, FN, FP, TN) = (2, 0, 1, 1) and (0, 1, 0, 3). With F1 = 2TP/(2TP + FP + FN), defining a zero denominator as zero, compare the mean fold F1 with the pooled F1. Does equal fold size make them equal?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Compute the ratio in each fold, then separately add the four count columns before taking the ratio."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"The folds give 4/(4 + 1 + 0) = 4/5 and 0/(0 + 0 + 1) = 0, so the mean is 2/5. Pooled counts (2, 1, 1, 4) give 4/(4 + 1 + 1) = 2/3. Equal fold sizes make fold-mean and pooled accuracy agree because accuracy adds correct counts over the same row denominator; F1's denominator depends on the counts themselves, so the identity does not hold. Success: both fractions and the reason equal row counts do not make this aggregation commute."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"13. Which unit gets one vote in the report?"}</H3>

<Prose>{"Person A has three records, two predicted correctly. Person B has two records, both correct. Person C has one record, predicted incorrectly. Compute row-weighted accuracy and equal-person accuracy. Which should you report for a product meant to serve a uniformly selected new person?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Compute each person's own accuracy first, then average the people."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Row accuracy is 4/6 = 2/3. Person accuracies are 2/3, 1 and 0, whose equal-person average is 5/9. For a uniformly selected new person, the equal-person figure matches the request; a request that samples individual records would justify the row figure. New-person "}<strong>{"splitting"}</strong>{" is needed as well: changing the aggregation cannot repair a split that trained on the assessed person's history. Success: both values, and split unit and reporting weight treated as two separate decisions."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"14. Event time and availability time"}</H3>

<Prose>{"Six records have event times [0, 2, 3, 4, 7, 10] days, and a prediction is made at day 6. Training may use only records whose event is strictly earlier than 6 and whose label has arrived by day 6, inclusive. Which IDs train when each label arrives 2 days after its event? Which train at a delay of 3 days? Why is \"drop the row just before the decision\" not a substitute for this rule?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"For each record, test both event < 6 and event + delay ≤ 6."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"At delay 2, arrivals are [2, 4, 5, 6, 9, 12], so IDs 0, 1, 2 and 3 train; ID 3's label arrives exactly at day 6, which the inclusive rule allows. At delay 3, arrivals are [3, 5, 6, 7, 10, 13], so only IDs 0, 1 and 2 train; ID 3 is earlier but its label is not yet available. Dropping one preceding row ignores both the calendar spacing and the arrival time, so it neither defines the horizon nor checks availability. Success: both inequalities and both ID sets."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"15. Map local positions back to source identities"}</H3>

<Prose>{"An outer training subset has source IDs [2, 4, 7, 8, 11, 13, 14, 19]. An inner splitter returns held local positions [1, 3, 6]. Name the held source IDs and say how to subset targets and groups. What should happen if a local position is 8?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"The splitter indexes the eight-row subset, not the original table."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Indexing the subset gives source IDs [4, 8, 14]. Targets and groups must use these same source IDs, or be subset to the outer list first and then indexed with the same local positions. Treating 1, 3 and 6 as source IDs would select other rows and could cross the outer boundary. Position 8 lies outside local positions 0–7 and must be refused before any fit. Success: the mapped IDs, consistent metadata and the bounds check."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"16. Change the sampling law"}</H3>

<Prose>{"Eight unique recipe cards include three acceptable ones. Find the probability that two draws include at least one acceptable card, first drawing without replacement, then drawing independently with replacement. Does a particular pair of misses contradict either probability?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Without replacement, count the pairs that miss. With replacement, multiply the two miss probabilities."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Without replacement, 10 of the 28 equally likely pairs contain no acceptable card, so the hit probability is 1 − 10/28 = 9/14. With replacement it is "}<InlineMath>{"1-(5/8)^2=39/64"}</InlineMath>{". A drawn pair is one realization; both laws give a miss positive probability. Using the replacement formula for a without-replacement tool describes a different experiment. Success: both fractions and the distinction between probability and the drawn cards."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"17. A branch prior is not a uniform union"}</H3>

<Prose>{"A sampler chooses one of two conditional branches with equal probability, then picks uniformly inside it. The first branch has three unique settings and the second six. What is the probability of one setting in each branch? Compare uniform sampling over all nine settings, including the probability each branch then receives."}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Multiply the branch probability by the within-branch probability."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Branch-first sampling gives each setting (1/2)(1/3) = 1/6 in the small branch and (1/2)(1/6) = 1/12 in the large one. Uniform sampling over the union gives every setting 1/9, so the branches receive 1/3 and 2/3. Neither is intrinsically right: branch-first gives the branches equal opportunity, while the uniform union gives the settings equal opportunity. Success: all four probabilities and what each sampler favours."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"18. Select a row with failure and feasibility"}</H3>

<Prose>{"Three candidates have accuracy cells and a cost per fold: A [0.70, 0.80, 0.90] at cost 4; B [0.85, failed, 0.95] at cost 1; C [0.80, 0.80, 0.80] at cost 6. The rule requires every fold to succeed and mean cost ≤ cap, then maximizes mean accuracy, with ties going to the earlier candidate. Find the decision at caps 5, 3 and 6. Then B's failed fold is rerun and scores 0.90; what is chosen at cap 5?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Remove incomplete and infeasible rows before ranking. Compute the means as exact fractions before deciding whether two rows tie."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"B is incomplete, so it is ineligible until repaired. A's mean is 0.80 at cost 4; C's mean is 0.80 at cost 6. Cap 5 admits only A, so A is chosen. Cap 3 admits nothing, so the rule refuses. Cap 6 admits A and C, which tie exactly at 0.80, so the earlier candidate, A, wins; in floating point the two means can differ in the last digit, which is why the comparison should use exact values. After the repair, B has mean 0.90 at cost 1 and wins at cap 5. A failed fold is neither a zero nor a reason to average the two successful folds. Success: all four decisions with reasons, and B's failure kept until it is rerun."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"19. Keep the common shock in the mean"}</H3>

<Prose>{"Three centred fold scores are "}<InlineMath>{"Z_k=aS+bE_k"}</InlineMath>{" with independent fair signs "}<InlineMath>{"S, E_1, E_2, E_3"}</InlineMath>{", where "}<InlineMath>{"a^2=1/4"}</InlineMath>{" and "}<InlineMath>{"b^2=3/4"}</InlineMath>{". Find each score's variance, each off-diagonal covariance and the variance of the mean. Compare the value you would get by treating the scores as independent."}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"The shared S survives averaging. Alternatively, sum all nine covariance cells and divide by 9."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"Each variance is "}<InlineMath>{"a^2+b^2=1"}</InlineMath>{", and each off-diagonal covariance is "}<InlineMath>{"a^2=1/4"}</InlineMath>{". The mean's variance is "}<InlineMath>{"a^2+b^2/K=1/4+1/4=1/2"}</InlineMath>{"; summing the cells gives (3·1 + 6·1/4)/9 = 1/2 as well. Treating the scores as independent gives 1/3. The difference comes entirely from the common term, which averaging cannot remove. Success: the matrix entries, both routes to 1/2 and the independence value."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"20. Subtract the noise of the comparison"}</H3>

<Prose>{"Condition on the training data, with a training-only estimate A = 1/4 and true fitted-model error μ = 1/2. Three independent fair zero-one holdout losses have mean "}<InlineMath>{"\\bar H"}</InlineMath>{". Find "}<InlineMath>{"\\operatorname{Var}(\\bar H)"}</InlineMath>{", the expected squared discrepancy "}<InlineMath>{"\\mathbb E[(A-\\bar H)^2]"}</InlineMath>{" and their difference. If the observed holdout mean is 0, what does the same subtraction give?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"One fair zero-one loss has variance 1/4, so the mean of three has variance 1/12. The cross-term vanishes because "}<InlineMath>{"\\mathbb E[\\bar H-\\mu]=0"}</InlineMath>{"."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose><InlineMath>{"\\operatorname{Var}(\\bar H)=(1/4)/3=1/12"}</InlineMath>{". The discrepancy expands to "}<InlineMath>{"(A-\\mu)^2+\\operatorname{Var}(\\bar H)=1/16+1/12=7/48"}</InlineMath>{", so the difference is 1/16, exactly "}<InlineMath>{"(A-\\mu)^2"}</InlineMath>{". Enumerating "}<InlineMath>{"\\bar H=0, 1/3, 2/3, 1"}</InlineMath>{" with probabilities 1/8, 3/8, 3/8, 1/8 gives the same values. For the single observed mean 0, the subtraction is "}<InlineMath>{"(1/4)^2-1/12=-1/48"}</InlineMath>{": a nonnegative expected quantity can still produce a negative single estimate. Dependent losses would change "}<InlineMath>{"\\operatorname{Var}(\\bar H)"}</InlineMath>{", and a holdout used to adapt the model would break the conditioning. Success: the variance, the expansion, the observed value and why this is not a confidence-interval algorithm."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"21. Repeat the full bootstrap statistic with new labels"}</H3>

<Prose>{"Keep §7's procedure, features x = [0, 1, 2, 3] and query 1.5, but change the labels to y = [0, 1, 1, 0]. For the draw [0, 1, 2, 3], find both candidates' pooled source-grouped inner scores, the selected k and T. Do the same for the draw [0, 0, 2, 2]. Over all 256 ordered draws, how often is T = 1, T = 0 and undefined? Why must the undefined draws be reported rather than redrawn?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"The source groups for [0, 1, 2, 3] are {0, 2} and {1, 3}. T is the final query's fraction of class-1 votes after selection and refit, not an inner accuracy."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose>{"For [0, 1, 2, 3], holding {0, 2} trains on sources 1 and 3 and holding {1, 3} trains on 0 and 2. Pooled over four held rows, k = 1 scores 1/4 and k = 2 scores 1/2, so k = 2 is selected. Refitting on all four rows, the query's two nearest neighbours are sources 1 and 2, both class 1, so T = 1. For [0, 0, 2, 2], source 0 (class 0) and source 2 (class 1) are each held against the other, both candidates score 0, k = 1 wins, and the nearest source to the query is 2, so T = 1. Enumerating all 256 ordered draws gives T = 1 on 238, T = 0 on 14 and undefined on 4 (the constant draws). Redrawing the undefined cases would describe a different statistic, conditioned on success; report the 4/256 alongside the conditional law on the 252 defined draws. Success: the two traces, the three counts and the treatment of undefined draws."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"22. Build every Hyperband bracket"}</H3>

<Prose>{"Use the original Hyperband integer rules at R = 8 and η = 2. Derive "}<InlineMath>{"s_{\\max}"}</InlineMath>{" and B, every bracket's evaluated rounds, its fresh work and its continuation work, and both totals. Why is one halving run not the whole algorithm?"}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Use the ceiling for each bracket's initial count and the floor for later rounds. Each bracket draws its own candidates."}</Prose>

</details>

<details><summary>{"Show the explained solution"}</summary>

<Prose><InlineMath>{"s_{\\max}=\\lfloor\\log_2 8\\rfloor=3"}</InlineMath>{" and "}<InlineMath>{"B=(3+1)\\cdot 8=32"}</InlineMath>{". Bracket s = 3 runs (8, 1), (4, 2), (2, 4), (1, 8); s = 2 runs (6, 2), (3, 4), (1, 8); s = 1 runs (4, 4), (2, 8); s = 0 runs (4, 8). Each bracket's fresh work is 32, for 128 in total. Continuation work, paying only increments, is 20, 22, 24 and 32, for 98 in total. Bracket s = 2 starts with "}<InlineMath>{"\\lceil 4\\cdot 4/3\\rceil=6"}</InlineMath>{" candidates, and rounding makes its continuation work differ from its neighbours'. One halving run commits to a single trade between breadth and starting resource; Hyperband hedges across all four. The continuation total needs genuine saved state. Success: every paid round and both ledgers with their assumptions."}</Prose>

</details>

</div>

<div className="lesson-exercise" data-lesson-exercise="">

<H3>{"23. Transfer the report to a changed request"}</H3>

<Prose>{"A field team will measure penguins on the same three islands next season, but their scale is broken, so body mass will not be available when they predict species. Using the Penguins record from this lesson, write a short report saying what that record establishes for this request and what new protocol would be needed. Cover the feature schema, the time boundary, the baseline, ties, the final refit and the protected data. Do not invent a new score."}</Prose>

<details><summary>{"Get a hint"}</summary>

<Prose>{"Ask whether the recorded procedure can even be run on the inputs the team will have, and which column could stand in for \"next season\"."}</Prose>

</details>

<details><summary>{"Show one acceptable reasoned answer"}</summary>

<Prose>{"The record's 340/344 assesses a procedure that uses body mass as an input, on shuffled row folds. Neither condition matches the request: the team cannot supply body mass, and next season is a later period that shuffled folds do not represent. The record therefore establishes nothing directly about this deployment."}</Prose>

<Prose>{"A new protocol starts from the recipe the team can run: bill length, bill depth, flipper length and sex, with the same training-only imputation, scaling and encoding. Rerun the whole selection, because removing a feature can change which k and scaler win. For the time boundary, use the year column: select within the earlier years and assess on the latest year as protected data, with inner folds drawn only from earlier years. Fit the majority baseline on the same training rows, keep the first-enumerated tie rule and refit the chosen configuration on all development years before deployment. Report the per-year protected counts, the baseline and the selection score separately, and state that one held-out year is a small sample of seasons. Success: the old score kept to its own scope, a feature schema the team can supply, a time-respecting assessment and no invented number. Other designs are acceptable if they justify the unit and the information boundary as clearly."}</Prose>

</details>

</div>

<H3>{"Check your answers with code"}</H3>

<details><summary>{"Show the answer-checking programme"}</summary>

<Prose><code>{"practice_"}<wbr />{"answers.py"}</code>{" recomputes the numerical answers with the helpers from this lesson's programmes, using exact fractions where they matter. Each block is labelled with its task number."}</Prose>

<RemoteCodeBlock filename="practice_answers.py" language="python" source="/learn-code/cross-validation-hyperparameter-tuning/programmes/practice_answers.py" />

<Prose>{"Output:"}</Prose>

<CodeBlock kind="output" language="output" filename="practice_answers.py.stdout.txt" downloadUrl="/learn-code/cross-validation-hyperparameter-tuning/programmes/practice_answers.py.stdout.txt">{"Task 1\n  fold mean 7/12, pooled 3/5\nTask 4\n  coverage [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]\nTask 5\n  constants only 3/4\n  with 100 added 19/24\nTask 7\n  T >= 75.5957, so 76 draws\nTask 8\n  EI 1/20, P(improve) 1/2\nTask 9\n  fresh 540, all at 135: 3645, resumed 405\nTask 10\n  labels [0, 0, 0, 0, 1, 1, 1, 1]: LOO 0/8\n  labels [0, 0, 0, 1, 1, 1, 1, 1]: LOO 5/8\nTask 11\n  median 7.0, mean 6.4000, variance 10.2400, scale 3.2000\n  held [1.75, 0.1875], after 12 -> 28 [6.75, 0.1875]\nTask 12\n  fold F1 ['4/5', '0'], mean 2/5, pooled 2/3\nTask 13\n  row accuracy 2/3, equal-person accuracy 5/9\nTask 14\n  delay 2: [0, 1, 2, 3], delay 3: [0, 1, 2]\nTask 15\n  [4, 8, 14]; position 8 refused\nTask 16\n  without replacement 9/14, with 39/64\nTask 17\n  branch-first 1/6 and 1/12; uniform union 1/9\nTask 18\n  cap 5: A; cap 3: refused; cap 6: A; B repaired, cap 5: B\nTask 19\n  diagonal 1, off-diagonal 1/4, mean variance 1/2, independence 1/3\nTask 20\n  Var 1/12, discrepancy 7/48, difference 1/16\n  observed mean 0 gives -1/48\nTask 21\n  draw [0, 1, 2, 3]: pooled [0.25, 0.5], k=2, T=1.0\n  draw [0, 0, 2, 2]: pooled [0.0, 0.0], k=1, T=1.0\n  law {'0.0': 14, '1.0': 238, 'undefined': 4}\nTask 22\n  s_max 3, B 32\n  s=3: (8,1) (4,2) (2,4) (1,8) fresh 32, resumed 20\n  s=2: (6,2) (3,4) (1,8) fresh 32, resumed 22\n  s=1: (4,4) (2,8) fresh 32, resumed 24\n  s=0: (4,8) fresh 32, resumed 32\n  totals: fresh 128, resumed 98"}</CodeBlock>

</details>

</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">

<H2>{"11. Readiness and what follows"}</H2>

<Prose>{"You are ready to carry this procedure forward when you can take an unfamiliar request and name the prediction time, independent unit, permitted training information, selection rule, protected assessment and final refit before choosing a splitter. Test that readiness by tracing one actual held row through the fitted preparation and by explaining which part changes when a training label, protected label or search rule changes. A large familiar score is less useful than a report whose denominator and scope another reader can reconstruct."}</Prose>

<Prose>{"For the working route, complete tasks 1–7 and 11–18, then write task 23's report. For the deeper route, work tasks 8–10 and 19–22: derive a covariance sum and a bootstrap statistic, distinguish nested tuning from uncertainty estimation, and account for every paid Hyperband round. Success means reasoned transfer, not memorizing the Penguins winner."}</Prose>

<Prose>{"The next "}<a href={"/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml"}>{"Evaluation Metrics lesson"}</a>{" asks what consequences a score summarizes and how thresholds, classes and ranking change its meaning. Bring the protected information boundary with you: choosing a metric after seeing assessment outcomes is still adaptation. "}<a href={"/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml"}>{"Regularization"}</a>{" connects model complexity and analytic/coding criteria such as AIC, BIC and MDL. Those criteria use different assumptions and targets from held-out resampling; they are not interchangeable score names. That lesson also distinguishes a normalized statistical penalty from an estimator’s native parameter: a change in fold training size can change their conversion, so the complete recipe must state its convention. "}<a href={"/learn/path/full-curriculum/automl-neural-architecture-search-nas?module=classical-ml"}>{"AutoML & NAS"}</a>{" extends recipe spaces and resource allocation to larger automated procedures. ASHA and BOHB are further scheduler/search directions, not algorithms implemented by this lesson's finite reference."}</Prose>

</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list="">

<H3>{"Further learning"}</H3>

<Prose>{"Choose another explanation for a particular hurdle; none is required to fill a missing step here."}</Prose>

<ul><li><a href={"https://islp.readthedocs.io/en/latest/labs/Ch05-resample-lab.html"}>{"ISLP authors: Cross-Validation and the Bootstrap, Python lab"}</a>{". A worked notebook for the fit/score/resample loop. After §2, trace its training/validation inputs; after §7, compare its bootstrap statistic with ours. Basic regression/Python helps."}</li><li><a href={"https://www.youtube.com/playlist?list=PLoROMvodv4rOzrYsAxzQyHb8n_RWNuS1e"}>{"ISL authors: Statistical Learning lectures"}</a>{". Companion video explanations of resampling and model assessment. Use alongside §§2 and 7 when hearing the argument helps."}</li><li><a href={"https://www.youtube.com/playlist?list=PLoROMvodv4rNHU1-iPeDRH-J0cL-CrIda"}>{"ISLP authors: Python lab videos"}</a>{". A video companion to the written labs. For a direct resampling activity, open the written notebook above; the playlist covers the whole book."}</li><li><a href={"https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html"}>{"Scikit-learn: Nested versus non-nested cross-validation"}</a>{". A complete ordinary-code example after §4. Locate the search inside the outer fit and explain which score selected a recipe. Its splitter suits that example rather than every deployment."}</li><li><a href={"https://scikit-learn.org/stable/auto_examples/model_selection/plot_successive_halving_iterations.html"}>{"Scikit-learn: Successive Halving Iterations"}</a>{". After §8, connect surviving candidates to resource rungs and inspect the actual result attributes. The halving API is experimental in scikit-learn, so import it as that example does."}</li></ul>

</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list="">

<H3>{"Technical references"}</H3>

<Prose>{"These support particular definitions, algorithms or API contracts."}</Prose>

<ul><li><a href={"https://scikit-learn.org/stable/modules/cross_validation.html"}>{"Scikit-learn cross-validation guide"}</a>{" and "}<a href={"https://scikit-learn.org/stable/modules/grid_search.html"}>{"search guide"}</a>{": fit/score boundaries, splitter families, composite estimators, candidate spaces and result interpretation. "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html"}><code>{"cross_"}<wbr />{"val_"}<wbr />{"predict"}</code></a>{" specifies exactly-once prediction coverage. "}<a href={"https://scikit-learn.org/stable/metadata_routing.html"}>{"Metadata routing"}</a>{" is an optional version-sensitive route; the local programs primarily propagate explicit indices."}</li><li><a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html"}>{"GridSearchCV"}</a>{", "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ParameterSampler.html"}>{"ParameterSampler"}</a>{", "}<a href={"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html"}>{"HalvingGridSearchCV"}</a>{" and "}<a href={"https://optuna.readthedocs.io/en/stable/reference/samplers/generated/optuna.samplers.TPESampler.html"}>{"Optuna TPESampler"}</a>{": the callable-refit/failure, replacement, experimental-resource and startup behaviors used in the complete code routes. Package versions are listed in "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/setup-and-files.md"}>{"Setup and files"}</a>{"."}</li><li><a href={"https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf"}>{"Cawley and Talbot, 2010"}</a>{": overfitting a finite model-selection criterion and assessing the complete adaptive procedure. Our four-bit proof gives the local exact arithmetic; their paper supplies broader statistical context."}</li><li><a href={"https://jmlr.org/papers/volume5/grandvalet04a/grandvalet04a.pdf"}>{"Bengio and Grandvalet, 2004"}</a>{": the restricted theorem setting behind the absence of a universally unbiased K-fold variance estimator. This is compatible with inference under additional assumptions."}</li><li><a href={"https://arxiv.org/pdf/2104.00673"}>{"Bates, Hastie and Tibshirani"}</a>{": fitted-model versus recipe error and the holdout-MSE/nested uncertainty development. We cite the July 2022 version. The local programme implements the finite identity, not their full interval algorithm."}</li><li><a href={"https://jmlr.org/papers/volume13/bergstra12a/bergstra12a.pdf"}>{"Bergstra and Bengio, 2012"}</a>{": random search and effective-coordinate coverage at a trial budget. "}<a href={"https://papers.nips.cc/paper_files/paper/2011/file/86e8f7ab32cfd12577bc2619bc635690-Paper.pdf"}>{"Bergstra and colleagues, 2011"}</a>{": TPE reverse conditioning/EI. "}<a href={"https://jmlr.org/papers/volume18/16-558/16-558.pdf"}>{"Li and colleagues, Hyperband"}</a>{": the bracket allocation rules. Their algorithms, our discrete reference and current ordinary APIs have separately stated scopes."}</li><li><a href={"https://www.statlearning.com/resources-python"}>{"ISLP authors' resources"}</a>{" and "}<a href={"https://hastie.su.domains/ElemStatLearn/main.html"}>{"The Elements of Statistical Learning authors' page"}</a>{": canonical treatment and chapter/reference navigation. ESL chapter 7 covers model assessment and selection, including cross-validation and the bootstrap."}</li><li><a href={"https://allisonhorst.github.io/palmerpenguins/"}>{"Palmer Penguins creators"}</a>{": data context, original collection/citation and CC0 licensing. The lesson's offline CSV and its provenance note are in "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/setup-and-files.md"}>{"Setup and files"}</a>{"."}</li></ul>

<Prose>{"The useful habit is to keep the observation, choice and claim connected. A legal split makes that connection possible; the full report makes it inspectable."}</Prose>

</section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources">

<H3>{"Setup, data and complete files"}</H3>

<Prose>{"Keep every file in one folder: several programmes import functions from their neighbours. "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/setup-and-files.md"}>{"Setup and files"}</a>{" lists the Python version and packages, and "}<a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/README.md"}>{"Running the lesson files"}</a>{" gives the commands, including the separate environment that "}<code>{"cv_optuna.py"}</code>{" needs. Each programme's output is in the file of the same name ending "}<code>{".stdout.txt"}</code>{"."}</Prose>

<Table caption={"Programmes, in the order the lesson uses them"} headers={["File","What it shows","Section"]} limit={16} rows={[[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_tiny.py"}><code>{"cv_tiny.py"}</code></a></>,"Three folds built by hand, with each held-out prediction","2"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/fold_fitted_pipeline.py"}><code>{"fold_"}<wbr />{"fitted_"}<wbr />{"pipeline.py"}</code></a></>,"Training-only preparation and KNN, beside a scikit-learn pipeline","2"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/split_information_contracts.py"}><code>{"split_"}<wbr />{"information_"}<wbr />{"contracts.py"}</code></a></>,"Group, time and coverage rules for splits; mapping inner positions to source rows","3"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/finite_selection_optimism.py"}><code>{"finite_"}<wbr />{"selection_"}<wbr />{"optimism.py"}</code></a></>,"How choosing among rules raises the expected validation score","4"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/nested_procedure_from_indices.py"}><code>{"nested_"}<wbr />{"procedure_"}<wbr />{"from_"}<wbr />{"indices.py"}</code></a></>,"A complete nested selection and refit on sixteen rows","4"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/parameter_spaces_and_sampling.py"}><code>{"parameter_"}<wbr />{"spaces_"}<wbr />{"and_"}<wbr />{"sampling.py"}</code></a></>,"Grids, conditional spaces, log-uniform draws and hit probabilities","5"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_penguins.py"}><code>{"cv_penguins.py"}</code></a></>,"The nested Penguins experiment","6"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/search_results_and_refit.py"}><code>{"search_"}<wbr />{"results_"}<wbr />{"and_"}<wbr />{"refit.py"}</code></a></>,"A cost-capped selection rule, failed fits and callable refit","6"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/risk_and_covariance_exact.py"}><code>{"risk_"}<wbr />{"and_"}<wbr />{"covariance_"}<wbr />{"exact.py"}</code></a></>,"Exact risk and covariance calculations","7"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/bootstrap_the_whole_statistic.py"}><code>{"bootstrap_"}<wbr />{"the_"}<wbr />{"whole_"}<wbr />{"statistic.py"}</code></a></>,"Rerunning a whole select-and-refit rule on bootstrap draws","7"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/holdout_mse_identity.py"}><code>{"holdout_"}<wbr />{"mse_"}<wbr />{"identity.py"}</code></a></>,"The holdout identity behind nested uncertainty estimates","7"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/discrete_adaptive_search.py"}><code>{"discrete_"}<wbr />{"adaptive_"}<wbr />{"search.py"}</code></a></>,"A search that proposes trials from its own history","8"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/cv_optuna.py"}><code>{"cv_optuna.py"}</code></a></>,"The Penguins selection searched by Optuna's TPE sampler","8"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/resource_tournaments.py"}><code>{"resource_"}<wbr />{"tournaments.py"}</code></a></>,"Successive halving and Hyperband resource accounting","8"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/ordinary_halving_audit.py"}><code>{"ordinary_"}<wbr />{"halving_"}<wbr />{"audit.py"}</code></a></>,"scikit-learn's halving search, round by round","8"],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/practice_answers.py"}><code>{"practice_"}<wbr />{"answers.py"}</code></a></>,"Checks the numerical practice answers; open it after trying the tasks","10"]]} />

<Table caption={"Data and saved records"} headers={["File","Contents"]} rows={[[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/penguins.csv"}><code>{"penguins.csv"}</code></a></>,<>{"344 Palmer Penguins records, including the rows with missing values"}</>],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/data-provenance.md"}><code>{"data-provenance.md"}</code></a></>,<>{"Where the data come from, the CC0 licence and how the experiment uses them"}</>],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/nested-experiment.json"}><code>{"nested-experiment.json"}</code></a></>,<>{"The Penguins experiment's split IDs, candidate scores, predictions and selections"}</>],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/calculated-inputs.json"}><code>{"calculated-inputs.json"}</code></a></>,<>{"The same experiment with the arrays for the small worked examples"}</>],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/nested_lineage.json"}><code>{"nested_"}<wbr />{"lineage.json"}</code></a></>,<>{"Every fitted state, neighbour and vote behind "}<code>{"nested_"}<wbr />{"procedure_"}<wbr />{"from_"}<wbr />{"indices.py"}</code>{"'s summary"}</>],[<><a href={"/learn-code/cross-validation-hyperparameter-tuning/programmes/bootstrap_audit.json"}><code>{"bootstrap_"}<wbr />{"audit.json"}</code></a></>,<>{"Every inner fit and query behind "}<code>{"bootstrap_"}<wbr />{"the_"}<wbr />{"whole_"}<wbr />{"statistic.py"}</code>{"'s summary"}</>]]} />

<Prose>{"The JSON files number folds from 0, as Python does: fold 0 in a file is fold 1 in the drawings and prose."}</Prose>

</section></div>;}
export default {title:'Cross-Validation & Hyperparameter Tuning',readTime:'Self-paced · reading, code and practice',content:Content};
