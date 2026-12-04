<a id="1-what-exactly-are-we-trying-to-estimate"></a>
## 1. What exactly are we trying to estimate?

The preceding [Feature Scaling, Encoding & Imputation lesson](/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml) asks how to turn measurements, categories and gaps into usable coordinates. We now ask how to choose a complete recipe using evidence, and how to assess that choice. A recipe includes preparation as well as prediction. We refresh the fitted-state boundary locally before using it in cross-validation.

Start with one actual Palmer Penguins row. Its recorded answer is useful for checking a prediction; the corresponding answer on a future case is what we would be trying to discover.

<!-- Drawing D01: visual-specifications.md#d01. -->

The first five measured columns, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g and sex male, are the selected inputs. The target species, Adelie, stays in a separate lane. Source position 0 is metadata for tracing this file, never a sixth feature. The future row's target remains unknown until an outcome is available. We also leave island and year out of the inputs. The real experiment later keeps all 344 rows, including those with missing inputs.

How does a neighbour count enter that prediction? A count fixed in advance changes which training labels can vote. A data-driven comparison adds another operation: it learns which count to use. Follow six real rows through that comparison.

<!-- Drawing D02: visual-specifications.md#d02. -->

Four rows (source IDs 0, 1, 152 and 276) are training rows, marked T. Their observed values fit the preparation state: for bill length, median 42.8 mm, mean 42.8 mm and scale 3.51 mm, and likewise for the other columns, together with the sex vocabulary. The prepared training rows and their species labels form the neighbour reference set. A configuration such as `k=1` tells this fitted object how many neighbours vote. Two validation rows (153 and 277, marked V) enter through the frozen preparation. With k = 1 they are predicted Gentoo and Chinstrap, both correct; with k = 3 both are predicted Adelie, so k = 3 gets 0 of 2. Validation targets meet those predictions only at the correct-count cells, and the counts return to the choice: k = 1. After choosing, a **fresh refit** uses all six permitted development rows, which gives new state cells (bill-length median 46.3 mm, mean 45.2 mm, scale 4.44 mm). The assessment row (source ID 2, marked A) travels through that refitted object and is predicted Adelie, which its target confirms. No arrow runs from that protected target back to preparation, neighbour count or the choice rule.

A **parameter** is learned inside a stated fit, such as a regression coefficient. A **hyperparameter** specifies how fitting or prediction operates: neighbour count, penalty strength, depth, preparation choice. This distinction belongs to the procedure rather than to a number forever. The programmer can fix k; a search can instead learn k from validation outcomes. The resulting selection is learning too, even though it happens outside the estimator's `fit` method.

Which of these learned objects do we mean by "the model" when quoting a score? Keep three questions visible before introducing probability notation.

<!-- Drawing D03: visual-specifications.md#d03. -->

The first panel fixes one saved fitted state and asks about fresh observations. The second redraws a training table of a stated size, applies the same fixed recipe to each table, and then predicts fresh observations. The third redraws a training table, **reruns the comparison and refit**, and predicts fresh observations. The differences are what we hold fixed and what we repeat.

1. **Fitted-object error:** how does this particular fitted predictor work on the intended fresh cases?
2. **Recipe error at a training size:** how does a fixed learning recipe usually work when a new training sample of that size is drawn?
3. **Select-and-refit procedure error:** how does the complete comparison, choice and refit usually work?

Section 7 gives precise expectations for these questions. For now, a score needs a sentence naming its data and its use. "This inner mean chose the neighbour count" and "these protected outer rows assessed the whole choice" remain different sentences even when their digits happen to coincide.

For classification, **accuracy** is correct predictions divided by assessed observations. For regression, **mean squared error** averages squared residuals, `(target − prediction)²`; it has squared target units and lower is better. A residual is the difference between an observed answer and its prediction. Accuracy can conceal rare consequential failures; the later [metrics](/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml) and [imbalanced-learning](/learn/path/full-curriculum/imbalanced-learning-smote-cost-sensitive-learning?module=classical-ml) lessons develop other objectives. We will define the small F1 calculation we need before using it here.

| Data role in this operation | Permitted influence |
| --- | --- |
| Training | Fit preparation and estimator state |
| Validation | Compare recipes, choose settings or stop fitting |
| Test / outer assessment | Score a complete procedure whose choices were made elsewhere |

Roles describe use at a particular stage. A row can train one fold and be held out in another. Within the operation that makes a prediction for it, its target must stay outside that operation's fitting and selection. A score used to choose is a **selection score**; a score from appropriately protected rows is an **assessment** under the stated protocol. They are reported separately. Calling a used validation set "test" later cannot undo its influence.

One protected split gives a concrete boundary. Can we give every development row a held-out turn while preserving that boundary? The next section builds the actual index lists, fitted states and predictions that answer this question.
