<a id="2-build-cross-validation-one-held-out-prediction-at-a-time"></a>
## 2. Build cross-validation one held-out prediction at a time

### A fold is a role assignment

Rather than call a scoring helper first, lay out the rows it will assign. This constructed line has seven observations, with feature `x=0,…,6` and targets `0,0,0,1,1,1,1`. The IDs match their positions for this example; that convenient equality stops being true once we work inside a subset of rows in §3.

<!-- Drawing D04: visual-specifications.md#d04. -->

Fold 1 holds IDs 0, 1 and 2 and trains on 3–6; fold 2 holds 3 and 4; fold 3 holds 5 and 6. Each row gets exactly one held-out turn. Fold sizes 3, 2, 2 keep the remainder instead of silently discarding an observation. **K-fold cross-validation** partitions the development rows into K nonoverlapping held sets; each fit uses the complement of its held set. A fresh copy includes every learned imputer, scaler, selector and estimator. Carrying a trained object from the previous fold would carry information from rows that may now be held out.

What exactly predicts row 0? Put the actual training sources on the same feature ruler.

<!-- Drawing D05: visual-specifications.md#d05. -->

In fold 1, training points sit at x=3, 4, 5, 6, all labelled 1. Query x=0 connects to source ID 3, its nearest permitted point, and receives label 1. Its own target 0 enters only the correctness cell, which becomes false. Queries 1 and 2 also receive 1, so fold 1 scores 0/3. In fold 2, query 3 connects to source 2 and is wrong; query 4 connects to source 5 and is correct, 1/2. Fold 3 predicts both remaining cases correctly, 2/2. Equal feature distances in this hand trace go to the smaller original source ID. [KNN's voting section](/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#3-turn-neighbors-into-a-prediction) supplies the estimator background; here the new operation controls which reference rows may exist for each query.

What changes when one row changes? In the first investigation below the trace, select a row and edit its feature or target. Edit a held row's target and only its correctness cell changes; then drag a training point past another and watch a nearest-source edge jump. The second investigation keeps the data fixed and changes K, shuffling and seed, so you can check that every row keeps exactly one held turn. The class-sorted order here also shows why keeping a sorted file unshuffled can give each fold an unrepresentative training set; §3 decides when shuffling rows is justified at all.

### An average over folds is not always an average over rows

Which units should receive equal weight: three folds or seven observations? Follow the same correctness cells into both sums.

<!-- Drawing D06: visual-specifications.md#d06. -->

The three equal fold tiles contribute `0`, `1/2`, `1`, giving mean `1/2`. The seven equal row tiles contain three correct predictions, giving `3/7 ≈ 0.4285714`. A fold tile in the first calculation has weight 1/3 despite covering three rows; each row in the second has weight 1/7.

Write \(V_k\) for the held IDs in fold k, \(\hat f_{-k}\) for the procedure fitted without them, and \(\ell_i = L(y_i, \hat f_{-k}(x_i))\) for row i's held loss. For a loss additive over rows,

\[
\widehat R_{\mathrm{rows}}=\frac1n\sum_i\ell_i
=\sum_{k=1}^{K}\frac{|V_k|}{n}\widehat R_k,
\qquad \widehat R_k=\frac1{|V_k|}\sum_{i\in V_k}\ell_i.
\]

This is a rearrangement of the same sum, not an independence theorem. Equal fold sizes make this additive row-weighted summary equal to the unweighted fold mean. If person A supplies four correct visits and person B supplies one incorrect visit, row accuracy is 4/5, while equal-person accuracy is `(1+0)/2=1/2`. Decide from the intended reporting unit, rather than from the more appealing value.

Does equal fold size also settle a nonlinear metric? Start by drawing what F1 counts.

<!-- Drawing D08: visual-specifications.md#d08. -->

A true positive (TP) predicts 1 when the target is 1. A false negative (FN) predicts 0 for target 1; a false positive (FP) predicts 1 for target 0. A true negative (TN) predicts 0 for target 0. Define `F1=2TP/(2TP+FP+FN)`, with value 0 when the denominator is 0. The first two-row table has `(TP,FN,FP,TN)=(1,1,0,0)`, so F1=2/3. The second has `(0,0,1,1)`, so F1=0. Their mean is 1/3. Adding the counts first gives `(1,1,1,1)`, so pooled F1=1/2. Counts add; applying a ratio and then averaging need not commute. Pooled area under the ROC curve (AUC), a ranking summary based on positive/negative score pairs, also compares scores from different fitted models, creating cross-model pairs absent within each fold. Equal sizes alone do not make all metrics interchangeable.

### Keep every row in a complete splitter

The first full programme uses NumPy arrays to construct the exact three folds. `np.array_split` distributes the remainder; concatenating the other folds constructs permitted training positions. `x[validation,None] − x[train]` broadcasts a held-by-training distance matrix, and `argmin` chooses the first minimum in sorted training order. With q held and m training rows it allocates q×m distances; this is a transparent one-dimensional reference, rather than an optimized general neighbour engine.

<!-- Programme: cv_tiny.py -->

`shuffle=False` makes the constructed row order inspectable. A seeded permutation changes the plan reproducibly when shuffling is appropriate; it cannot decide whether time or subject dependencies may be ignored. The resulting 0.5 fold mean and 3/7 pooled accuracy are summaries of the stored row predictions, rather than interchangeable estimates by name alone.

### Fit preparation inside each training boundary

The first programme has no learned coordinate preparation. What must change when a recipe learns a median and ruler? Freeze one fitted state before passing held values through it.

<!-- Drawing D07: visual-specifications.md#d07. -->

Training numeric values are `[0,2,NA,4]`; held values are `[10,NA]`. The observed training median is 2. Filling training gives `[0,2,2,4]`, mean 2 and population variance `(4+0+0+4)/4=2`, hence scale √2. Frozen filling and scaling transforms the held values to `[(10−2)/√2,(2−2)/√2]=[4√2,0]`. Keep the original missing masks beside the filled cells: a filled-in 2 is not a measured 2.

In the investigation below the drawing, edit the training and held values. Change held 10 to 100: its output becomes `49√2` while every saved state value stays put. Then change training 4 to 6 and the mean moves to 5/2 and the variance to 19/4, changing both held outputs. Shifting every training and held value by the same constant leaves the standardized coordinates unchanged.

For training-filled numeric column j, the scratch implementation stores

\[
m_j=\operatorname{median}(\text{observed training values}),\quad
\mu_j=\frac1m\sum_{i\in T}\widetilde x_{ij},\quad
s_j^2=\frac1m\sum_{i\in T}(\widetilde x_{ij}-\mu_j)^2.
\]

It uses divisor \(s_j\) when positive and 1 for a constant column. A held missing value receives \(m_j\), then \((\text{filled}-\mu_j)/s_j\); none of these stored values is recomputed from held inputs. Categorical missing values receive a reserved `__missing__` marker, and each observed training category becomes one indicator column. An unknown held category maps to all zeros. A missing marker absent from training is also unknown to that fitted vocabulary. This is an explicit policy; it does not mean the unseen category resembles every known category biologically.

The next programme defines `fit_prepare`, `transform`, `fit_knn`, `predict` and `evaluate_folds`. `Preparation` contains immutable scalar and vocabulary tuples. `Neighbours` stores transformed features, filled numeric reference values, targets and separate source/copy identities. At prediction, the common numeric mean cancels from distances, so it subtracts filled values **before** dividing by the saved scale. This avoids creating unequal rounded distances from two separately centered integer-line points. Categorical indicator differences are then added. It sorts by squared distance, source ID, copy ordinal; uniform votes tie by declared class order. Its returned records expose neighbour IDs, distances, votes and predictions. Source/copy metadata never enters a coordinate. The input checks sit in `validate_knn_inputs` and `validate_split`, so the fitting functions show only the mechanism.

<!-- Programme: fold_fitted_pipeline.py -->

In `main`, the mixed training table combines the numeric example above with categories `a,b,a,missing`. Its saved vocabulary is `__missing__,a,b`; the held rows are `a,new`. Both scratch and ordinary routes produce `[5.6568542495,0,1,0]` and `[0,0,0,0]`. `ColumnTransformer` assigns numeric and category branches, `SimpleImputer` learns the median, `StandardScaler` stores population moments, and `OneHotEncoder(handle_unknown='ignore')` fixes the vocabulary. `Pipeline` fits all those objects inside each fold. The seven-row comparison then reproduces all three prediction lists, the fold mean 0.5 and the pooled 3/7. Library tie behaviour need not equal this explicitly sorted source/copy convention on every tied input; compare matched inputs without ties, or report a convention difference.

This reference processes queries separately, costing O(q[m d+m log m]) for q queries, m training occurrences and d prepared coordinates when sorting every distance list. Fitted dense storage is O(m d); transformed query/output storage and returned audit records are additional. Sorting each numeric column for a median and categorical vocabulary costs up to \(O(m d_n \log m+m c \log m)\), followed by dense indicator allocation O(m v), where \(d_n\) is numeric width, c categorical width and v total vocabulary width. A large real system can delegate neighbour indexing and sparse encoding to maintained libraries; the local reference keeps each new fit/transform boundary inspectable. All-missing numeric training columns, changed schemas, duplicate ordinary source IDs, nonfinite observed numbers and k larger than training size are explicit refusals. Bootstrap copies in §7 get their own occurrence bookkeeping rather than weakening these distinct-index checks.

A correct fresh fit still cannot make an unsuitable split answer the desired future-use question. Next we decide which people, times and available labels may cross each boundary.
