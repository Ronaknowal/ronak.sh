<a id="6-a-complete-nested-experiment-with-real-observations"></a>
<a id="penguins"></a>
<a id="6-read-a-complete-experiment-from-rows-to-final-refit"></a>
## 6. Read a complete experiment, from rows to final refit

The small examples made every dependency visible. Our real example keeps all 344 Palmer Penguins records and asks how a six-configuration preparation-plus-KNN selection procedure predicts species under a shuffled, stratified row-sampling protocol. That protocol answers a question about birds like those in this file. It does not establish performance on a new island or in a later season: those requests change the information boundary, and the island and year fields alone do not guarantee that a representative assessment of them is feasible. Everything this section reports carries that scope.

One actual row is Adelie, Torgersen, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g, male, year 2007. The predictor uses the four measurements and sex; species is the target. Island and year remain available for examining scope but are not model inputs in this programme. Each numeric column has two missing values; sex has eleven. The loader keeps these rows. Dropping all incomplete rows would define a different population and experiment.

The complete ordinary route is `cv_penguins.py`. Read its three functions as data loading, construction of one unfitted recipe, and the entire assessment/deployment procedure. Numeric preparation fills with training medians and applies a candidate StandardScaler or RobustScaler; categorical preparation fills a missing marker and one-hot encodes observed training categories, ignoring unknown categories at transform time. KNN uses the resulting mixed feature space. Robust scaling uses training medians and interquartile ranges; choosing it is a recipe choice, not a declaration that every outlier has been removed.

### Follow the first outer fold

Start with the role of every row in the first outer operation, not the aggregate score.

<!-- Drawing D27: visual-specifications.md#d27. -->

The strip has one cell per source row. The first outer operation permits 229 training rows and protects 115 assessment rows. Inside the training rows, the first inner held set has 77 rows, leaving 152 for fitting; the other two have 76 rows each, leaving 153. Inspect any cell to see its source ID and its role in each inner split. The stored inner ID lists are already mapped to original source IDs, so an inner local position is never used as though it named an original row.

Read across a single candidate row: k=11 with StandardScaler receives inner accuracies 0.9740259740, 1 and 0.9868421053. Their equal-fold mean is 0.9869560264. It exceeds the other five candidate means in this outer operation, so its **configuration** wins. Refit that recipe from scratch on all 229 permitted rows, then predict the 115 protected rows once. The saved result has 114 correct.

For comparison, k=3 Standard has mean 0.9782410572 and k=3 Robust has 0.9826270221 in this operation. These are selection evidence from the inner folds. Their difference is not an independently assessed advantage of scaling rules. The candidates share observations and their comparisons are correlated. The outer result belongs to the selected procedure, including its candidate space, tie rule and fitted preparation.

### Read all assessment denominators

<!-- Drawing D28: visual-specifications.md#d28. -->

The three selected outer recipes are 11/Standard, 3/Standard and 3/Robust. Their correct counts are 114/115, 114/115 and 112/114. Summing counts yields 340/344=0.9883720930. Equal weighting of the three fold accuracies gives 0.9883549453. The difference is small here because fold sizes differ by only one; its mathematical cause is the same as the seven-row example. Report the aggregation rule even when the numerical difference is easy to miss.

The majority baseline is also fitted inside each outer training set. It gets 51, 51 and 50 protected rows correct, respectively. This makes the comparison specific: a trivial training-majority rule correctly predicts 152 of the same 344 assessed rows. It does not turn the KNN estimate into a guarantee, and a nontrivial baseline could be more informative for another task.

The second outer search has a three-way best-mean tie: 3/Standard, 3/Robust and 5/Robust all score 0.9825700615. The first enumerated candidate wins. In the third outer search, five candidates share 0.9870129870; the first of those is 3/Robust. A deterministic tie is part of the procedure. Reporting the winner alone as evidence that its scaler or k was uniquely superior would discard the saved comparison.

### Deployment selection begins again

<!-- Drawing D29: visual-specifications.md#d29. -->

For the final fitted object, run the same six-card selector on all 344 development rows. The best final inner mean is 0.9913043478, tied by 3/Standard and 3/Robust; enumeration selects 3/Standard, then refits it on all 344 rows. The k=5 means are 0.9884057971; k=11 means are 0.9854818205. The final selection score is not a fourth outer assessment. No protected future rows have appeared merely because the final object used more development data. Nor do the three outer winners vote on the final recipe: that would be a different rule.

The nested pipeline workload contains 3×(6×3+1)=57 fits for outer search/refit, plus 6×3+1=19 final selection/refit fits: 76 complete pipeline fits. Three majority-baseline fits bring the listed total to 79. These fits are not equal work: the inner, outer and final objects train on different numbers of rows.

<!-- Programme: cv_penguins.py -->

The outer seed is 41 and the inner seed 73. All six candidates use k in {3,5,11}, standard then robust scaling in that enumeration order. Three outer folds assess the complete six-card, three-inner-fold selector. The split IDs, candidate scores and predictions behind the drawings are saved in `nested-experiment.json`.

### A result table is also a decision interface

The Penguins experiment uses one metric and a fixed first-best rule. In practice, a procedure may constrain cost or choose among several metrics. Make that rule explicit before protected evaluation. In a separate constructed table, candidates A/B/C have fold costs (9,11,10)/(2,3,4)/(1,1,1), so their mean costs are 10/3/1. Their three accuracy cells are A=(0.80,0.90,0.70), B=(0.85,0.80,0.90), C=(0.95,0.94,failed). The complete means are 0.80 and 0.85; a mean-cost cap of 5 permits B and refuses C because a required fold failed. B wins at index 1. Cap 2 leaves no eligible candidate. Raising the cap to 10 admits A but B still has the larger score. Changing A's cells to (0.90,0.95,0.85) makes A's mean 0.90 and selects A at that cap. Equal eligible scores use the first input candidate; cost is a feasibility rule, not a secondary ranking rule.

How does the cap change the winner? In the table investigation, move the cost cap and edit the score cells; the decision and its reason sit directly under the controls. Toggle C's third cell between failed and a score: while it is failed, C has no mean at all, rather than a mean of zero or a mean of its two successful folds. The programme below also runs a **different** constructed 24-row classification task through scikit-learn; its metrics belong to that task, not to the table or the Penguins record.

<!-- Programme: search_results_and_refit.py -->

`select_table` first checks complete finite evidence and feasibility, then applies the declared tie order. It averages the decimal scores as exact fractions, so two rows whose decimal means are equal really tie instead of differing in the last floating-point digit. The ordinary route supplies a scoring dictionary and callable `refit` to `GridSearchCV`. That callable returns the chosen row index; `best_index_`, `best_params_` and `best_estimator_` exist, while `best_score_` does not. Read the named metric cells explicitly. The deliberately invalid k=0 candidate fails three fits, yielding NaNs; the programme catches the two warnings and prints them with their cause. `error_score` controls candidate-fit failure handling; final refit can still raise. The repaired call removes that invalid candidate and uses `error_score='raise'`. This is the behaviour of the scikit-learn version in `requirements.txt`, consistent with the [GridSearchCV documentation](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html).

The constructed run makes ten attempted fits including the three failed fits and final refit; its repair makes seven. The protected score is computed from explicit protected predictions after the rule is fixed. Choosing a different cost cap, metric or feasibility rule after seeing that protected score would extend adaptation and require fresh assessment. A metric name also carries direction: search maximizes scores; negative MSE is larger when squared error is smaller. Undo its sign when reporting MSE in squared target units.

We have separated rows, configuration choice, fitted states and assessment. The next difficulty survives even when all those boundaries are correct: what random quantity does the reported error estimate, and how much uncertainty can the same data support?
