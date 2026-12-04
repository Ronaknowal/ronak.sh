<a id="10-practice-identify-the-decision-before-computing-the-score"></a>
<a id="practice"></a>
## 10. Practice: identify the decision before computing the score

For each task, name the permitted information and the quantity being computed before doing arithmetic. A good answer also explains why a tempting alternative computes a different quantity. Every task uses inputs that differ from the worked examples, so the lesson's numbers will not answer it directly. Tasks 1–7 and 11–18 practise the working procedure; tasks 8–10 and 19–22 belong to the deeper branches; task 23 asks for a complete report.

### 1. Unequal folds

Three folds assess 4, 3 and 3 rows and get 3, 1 and 2 correct. Find the unweighted mean fold accuracy and the pooled accuracy. Which gives each row equal weight?

<details><summary>Get a hint</summary>

Average the three fractions for one answer; add correct counts before dividing for the other.

</details>

<details><summary>Show the explained solution</summary>

The fold mean is \((3/4+1/3+2/3)/3=7/12\approx 0.5833\). Pooled accuracy is 6/10 = 0.6 and gives each row equal weight. Equal weighting of folds is a different declared summary.

</details>

### 2. A remainder is still a learner's data

A splitter uses `fold_size = n // k` and slices exactly that many rows for each of k validation folds. What happens at n = 11, k = 3? How does `np.array_split` repair it?

<details><summary>Show the explained solution</summary>

Only nine rows receive a validation turn; two are omitted. Depending on how training indices are constructed, those omitted rows may be permanently in training or dropped altogether. `np.array_split` creates folds of 4, 4 and 3 rows, so every row belongs to one validation fold and the remaining folds form its training set.

</details>

### 3. New patient or known patient?

A wearable model will predict tomorrow's measurements for people who already provided a week of history. A second product must work on entirely new wearers. Describe an assessment boundary for each. What extra question arises if the second product also launches in a future season?

<details><summary>Show the explained solution</summary>

The first task can use each person's available earlier history but must respect prediction time and target availability. The second needs held-out people. A future season introduces a time boundary as well, so a custom group-and-time assessment may be needed. A random visit split does not by itself establish either claimed setting.

</details>

### 4. Coverage of a three-step forward plan

Ten rows arrive in time order with IDs 0–9. A forward plan trains on 0–4 and assesses 5–6, then trains on 0–6 and assesses 7–8, then trains on 0–8 and assesses 9. Write the coverage vector. Can these splits be passed to `cross_val_predict` on all ten rows? Which rows belong in an aligned prediction table for a later stacking step, and what must be true of its feature and target columns?

<details><summary>Get a hint</summary>

Count each row's held turns across the three splits. `cross_val_predict` needs every supplied row held exactly once.

</details>

<details><summary>Show the explained solution</summary>

Coverage is [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]: rows 0–4 are never held out. The splits cannot go to `cross_val_predict` on all ten rows, because five rows lack a held turn. An aligned table keeps rows 5–9 only, with features and targets subset by the same IDs as their predictions. Rows 0–4 have no held-out prediction; filling them with a model fitted on those rows would mislabel in-sample predictions as held-out evidence. Success: the coverage vector, the reason for refusal and the five aligned IDs.

</details>

### 5. Three bits and a third candidate

Three validation labels are independent fair bits, and the features carry no information about them. The candidates are the constant rules 000 and 111, plus a third rule that predicts 100. Selection picks the highest validation accuracy, with ties going to the earlier candidate. Find the expected selected validation accuracy with only the two constants and with all three candidates. What is the expected accuracy of the selected rule on fresh fair bits?

<details><summary>Get a hint</summary>

List the eight label patterns. For each, count how many of the three positions each candidate gets right, take the best, then average.

</details>

<details><summary>Show the explained solution</summary>

With the constants alone, patterns with zero or three ones give a best score of 3/3 (2 patterns), and patterns with one or two ones give 2/3 (6 patterns): \((2\cdot 3+6\cdot 2)/(8\cdot 3)=3/4\). Adding 100 changes the best score on only one pattern: on labels 100 it scores 3/3 instead of 2/3. The best counts now total 19 out of 24, so the expected selected accuracy is \(19/24\). Every rule is fixed before the fresh labels are drawn, so its expected fresh accuracy stays 1/2. The selection score rises because the extra candidate gives choosing another chance to match the observed bits, not because it predicts anything. Success: both fractions, the fresh value and the reason they differ.

</details>

### 6. A threshold chosen on protected rows

In one outer fold of a nested experiment, a classifier's scores on the 50 protected rows are turned into labels with a threshold. Thresholds 0.3, 0.5 and 0.7 give protected accuracies 0.80, 0.86 and 0.84; the report picks 0.5 and quotes 0.86 as that fold's assessment. Which boundary is violated? Why should 0.86 be expected to overstate the accuracy of the procedure "pick the best of three thresholds"? Give two repairs and say which rows choose the threshold in each.

<details><summary>Get a hint</summary>

Ask which rows took part in a choice. Then compare the expected maximum of three noisy scores with the expected score of any one of them.

</details>

<details><summary>Show the explained solution</summary>

The protected rows chose a setting, so 0.86 is a selection score, not an assessment. The reported number is the maximum of three estimates computed on the same 50 rows, and the expected maximum is at least the largest expected value; the noise that favoured 0.5 on these rows will not repeat on fresh rows. Repair one: choose the threshold inside the outer training rows, for example from held-out inner predictions, then apply that fixed threshold once to the protected rows. Repair two: make every threshold decision on development data and assess on a separate final test set that played no part in it. Either way, 0.86 may still be reported, labelled as a selection score. Success: names the violated boundary, explains the upward bias and gives two repairs with the rows that choose.

</details>

### 7. How many independent draws?

A sampler puts probability 0.03 on a region of settings you would accept. How many independent draws give at least a 90% chance of at least one draw landing in it? Does that guarantee a score within 3% of the best possible?

<details><summary>Get a hint</summary>

Solve \((1-0.03)^T\le 0.10\) for T and round up.

</details>

<details><summary>Show the explained solution</summary>

\(T\ge \log(0.10)/\log(0.97)\approx 75.6\), so 76 draws, assuming independent draws from that sampler. The 0.03 is sampling mass, not distance in score, so nothing about being within 3% of the best score follows. The acceptable region must be defined, and its mass justified, before the count means anything. Success: the inequality, the rounded count and the distinction between mass and score.

</details>

### 8. Expected improvement of a continuous belief

The incumbent loss is 0.3. A model's predictive belief for a candidate's loss is uniform between 0.1 and 0.5. Find its expected improvement and its probability of improving on the incumbent. Its mean loss equals the incumbent; is its expected improvement therefore zero?

<details><summary>Get a hint</summary>

Improvement is \(0.3-y\) for \(y<0.3\) and 0 otherwise. The density of a uniform belief on [0.1, 0.5] is \(1/0.4\).

</details>

<details><summary>Show the explained solution</summary>

\(\mathrm{EI}=\int_{0.1}^{0.3}(0.3-y)\,\frac{1}{0.4}\,dy=\frac{0.2^2/2}{0.4}=0.05\). The probability of improvement is \(0.2/0.4=1/2\). The mean is 0.3, yet EI is positive, because EI counts only the improvement below the incumbent and ignores how far the losses above it go. Success: the integral, both values and the reason a zero mean improvement does not give zero EI.

</details>

### 9. Account for the whole schedule

A halving plan starts 27 candidates with budgets 5, 15, 45 and 135 and keeps one third after each stage. Find the nominal from-scratch resource cost, and compare it with giving every candidate 135. If each stage instead resumes genuine saved state, what is the incremental resource cost?

<details><summary>Show the explained solution</summary>

Candidate counts 27, 9, 3 and 1 each consume 135 nominal units per stage, totalling 540, versus 3,645 for all candidates at 135. Resuming costs \(27\cdot 5+9\cdot 10+3\cdot 30+1\cdot 90=405\). Multiply evaluations by the fold count and count scoring and refits separately. Real time need not be linear in this resource.

</details>

### 10. Leave-one-out against a majority vote

Eight rows have labels 0, 0, 0, 0, 1, 1, 1, 1 and no useful features. The rule predicts the majority class of its training rows. What is its leave-one-out accuracy? What happens if one 0 becomes a 1, giving three 0s and five 1s? Its expected accuracy on fresh balanced labels is 1/2; explain why leave-one-out can be so far from it, and what this says about the dependence between the held errors.

<details><summary>Get a hint</summary>

Remove one row and count the classes left behind.

</details>

<details><summary>Show the explained solution</summary>

Removing a 0 leaves three 0s and four 1s, so the rule predicts 1 and is wrong; removing a 1 likewise predicts 0. Every held row is wrong: accuracy 0/8. With three 0s and five 1s, removing a 1 leaves four 1s against three 0s, which is still a majority of 1s, so the five 1s are correct; removing a 0 leaves five 1s, so the three 0s are wrong: 5/8. One label change moves the estimate from 0 to 5/8. All eight errors are determined by the same overall class balance, because each training set differs from the full data only by the held row. They move together, so averaging them does not average away noise, and the estimate does not centre on the fresh accuracy of 1/2. Success: both accuracies and an explanation tied to the shared training rows.

</details>

### 11. Keep the fitted state on its own side

Training values are [1, 5, missing, 9, 10]; held values are [12, missing]. Use training-median filling followed by population standardization. Find the fitted median, mean, variance and scale, and the two held coordinates. Then change only held 12 to 28. What changes, and what stays fixed? Does the held missing value map to 0?

<details><summary>Get a hint</summary>

Fill the training gap before computing the mean and variance. A transform uses the saved state; it does not fit again.

</details>

<details><summary>Show the explained solution</summary>

Observed training values [1, 5, 9, 10] have median 7. Filled training [1, 5, 7, 9, 10] has mean 32/5 = 6.4 and population variance 51.2/5 = 10.24, so the scale is 3.2. Held coordinates are (12 − 6.4)/3.2 = 1.75 and (7 − 6.4)/3.2 = 0.1875. The missing held value does not map to 0 because the median used to fill it differs from the mean used to centre. Changing 12 to 28 changes only its own coordinate, to 6.75; the median, mean, variance, scale and the second coordinate stay fixed. Fitting on all seven values would let held observations move every training coordinate. Success: the four state values, both coordinates and the operation allowed to respond to the edit.

</details>

### 12. Pool counts before a nonlinear metric

Two equally sized held folds have confusion counts (TP, FN, FP, TN) = (2, 0, 1, 1) and (0, 1, 0, 3). With F1 = 2TP/(2TP + FP + FN), defining a zero denominator as zero, compare the mean fold F1 with the pooled F1. Does equal fold size make them equal?

<details><summary>Get a hint</summary>

Compute the ratio in each fold, then separately add the four count columns before taking the ratio.

</details>

<details><summary>Show the explained solution</summary>

The folds give 4/(4 + 1 + 0) = 4/5 and 0/(0 + 0 + 1) = 0, so the mean is 2/5. Pooled counts (2, 1, 1, 4) give 4/(4 + 1 + 1) = 2/3. Equal fold sizes make fold-mean and pooled accuracy agree because accuracy adds correct counts over the same row denominator; F1's denominator depends on the counts themselves, so the identity does not hold. Success: both fractions and the reason equal row counts do not make this aggregation commute.

</details>

### 13. Which unit gets one vote in the report?

Person A has three records, two predicted correctly. Person B has two records, both correct. Person C has one record, predicted incorrectly. Compute row-weighted accuracy and equal-person accuracy. Which should you report for a product meant to serve a uniformly selected new person?

<details><summary>Get a hint</summary>

Compute each person's own accuracy first, then average the people.

</details>

<details><summary>Show the explained solution</summary>

Row accuracy is 4/6 = 2/3. Person accuracies are 2/3, 1 and 0, whose equal-person average is 5/9. For a uniformly selected new person, the equal-person figure matches the request; a request that samples individual records would justify the row figure. New-person **splitting** is needed as well: changing the aggregation cannot repair a split that trained on the assessed person's history. Success: both values, and split unit and reporting weight treated as two separate decisions.

</details>

### 14. Event time and availability time

Six records have event times [0, 2, 3, 4, 7, 10] days, and a prediction is made at day 6. Training may use only records whose event is strictly earlier than 6 and whose label has arrived by day 6, inclusive. Which IDs train when each label arrives 2 days after its event? Which train at a delay of 3 days? Why is "drop the row just before the decision" not a substitute for this rule?

<details><summary>Get a hint</summary>

For each record, test both event < 6 and event + delay ≤ 6.

</details>

<details><summary>Show the explained solution</summary>

At delay 2, arrivals are [2, 4, 5, 6, 9, 12], so IDs 0, 1, 2 and 3 train; ID 3's label arrives exactly at day 6, which the inclusive rule allows. At delay 3, arrivals are [3, 5, 6, 7, 10, 13], so only IDs 0, 1 and 2 train; ID 3 is earlier but its label is not yet available. Dropping one preceding row ignores both the calendar spacing and the arrival time, so it neither defines the horizon nor checks availability. Success: both inequalities and both ID sets.

</details>

### 15. Map local positions back to source identities

An outer training subset has source IDs [2, 4, 7, 8, 11, 13, 14, 19]. An inner splitter returns held local positions [1, 3, 6]. Name the held source IDs and say how to subset targets and groups. What should happen if a local position is 8?

<details><summary>Get a hint</summary>

The splitter indexes the eight-row subset, not the original table.

</details>

<details><summary>Show the explained solution</summary>

Indexing the subset gives source IDs [4, 8, 14]. Targets and groups must use these same source IDs, or be subset to the outer list first and then indexed with the same local positions. Treating 1, 3 and 6 as source IDs would select other rows and could cross the outer boundary. Position 8 lies outside local positions 0–7 and must be refused before any fit. Success: the mapped IDs, consistent metadata and the bounds check.

</details>

### 16. Change the sampling law

Eight unique recipe cards include three acceptable ones. Find the probability that two draws include at least one acceptable card, first drawing without replacement, then drawing independently with replacement. Does a particular pair of misses contradict either probability?

<details><summary>Get a hint</summary>

Without replacement, count the pairs that miss. With replacement, multiply the two miss probabilities.

</details>

<details><summary>Show the explained solution</summary>

Without replacement, 10 of the 28 equally likely pairs contain no acceptable card, so the hit probability is 1 − 10/28 = 9/14. With replacement it is \(1-(5/8)^2=39/64\). A drawn pair is one realization; both laws give a miss positive probability. Using the replacement formula for a without-replacement tool describes a different experiment. Success: both fractions and the distinction between probability and the drawn cards.

</details>

### 17. A branch prior is not a uniform union

A sampler chooses one of two conditional branches with equal probability, then picks uniformly inside it. The first branch has three unique settings and the second six. What is the probability of one setting in each branch? Compare uniform sampling over all nine settings, including the probability each branch then receives.

<details><summary>Get a hint</summary>

Multiply the branch probability by the within-branch probability.

</details>

<details><summary>Show the explained solution</summary>

Branch-first sampling gives each setting (1/2)(1/3) = 1/6 in the small branch and (1/2)(1/6) = 1/12 in the large one. Uniform sampling over the union gives every setting 1/9, so the branches receive 1/3 and 2/3. Neither is intrinsically right: branch-first gives the branches equal opportunity, while the uniform union gives the settings equal opportunity. Success: all four probabilities and what each sampler favours.

</details>

### 18. Select a row with failure and feasibility

Three candidates have accuracy cells and a cost per fold: A [0.70, 0.80, 0.90] at cost 4; B [0.85, failed, 0.95] at cost 1; C [0.80, 0.80, 0.80] at cost 6. The rule requires every fold to succeed and mean cost ≤ cap, then maximizes mean accuracy, with ties going to the earlier candidate. Find the decision at caps 5, 3 and 6. Then B's failed fold is rerun and scores 0.90; what is chosen at cap 5?

<details><summary>Get a hint</summary>

Remove incomplete and infeasible rows before ranking. Compute the means as exact fractions before deciding whether two rows tie.

</details>

<details><summary>Show the explained solution</summary>

B is incomplete, so it is ineligible until repaired. A's mean is 0.80 at cost 4; C's mean is 0.80 at cost 6. Cap 5 admits only A, so A is chosen. Cap 3 admits nothing, so the rule refuses. Cap 6 admits A and C, which tie exactly at 0.80, so the earlier candidate, A, wins; in floating point the two means can differ in the last digit, which is why the comparison should use exact values. After the repair, B has mean 0.90 at cost 1 and wins at cap 5. A failed fold is neither a zero nor a reason to average the two successful folds. Success: all four decisions with reasons, and B's failure kept until it is rerun.

</details>

### 19. Keep the common shock in the mean

Three centred fold scores are \(Z_k=aS+bE_k\) with independent fair signs \(S, E_1, E_2, E_3\), where \(a^2=1/4\) and \(b^2=3/4\). Find each score's variance, each off-diagonal covariance and the variance of the mean. Compare the value you would get by treating the scores as independent.

<details><summary>Get a hint</summary>

The shared S survives averaging. Alternatively, sum all nine covariance cells and divide by 9.

</details>

<details><summary>Show the explained solution</summary>

Each variance is \(a^2+b^2=1\), and each off-diagonal covariance is \(a^2=1/4\). The mean's variance is \(a^2+b^2/K=1/4+1/4=1/2\); summing the cells gives (3·1 + 6·1/4)/9 = 1/2 as well. Treating the scores as independent gives 1/3. The difference comes entirely from the common term, which averaging cannot remove. Success: the matrix entries, both routes to 1/2 and the independence value.

</details>

### 20. Subtract the noise of the comparison

Condition on the training data, with a training-only estimate A = 1/4 and true fitted-model error μ = 1/2. Three independent fair zero-one holdout losses have mean \(\bar H\). Find \(\operatorname{Var}(\bar H)\), the expected squared discrepancy \(\mathbb E[(A-\bar H)^2]\) and their difference. If the observed holdout mean is 0, what does the same subtraction give?

<details><summary>Get a hint</summary>

One fair zero-one loss has variance 1/4, so the mean of three has variance 1/12. The cross-term vanishes because \(\mathbb E[\bar H-\mu]=0\).

</details>

<details><summary>Show the explained solution</summary>

\(\operatorname{Var}(\bar H)=(1/4)/3=1/12\). The discrepancy expands to \((A-\mu)^2+\operatorname{Var}(\bar H)=1/16+1/12=7/48\), so the difference is 1/16, exactly \((A-\mu)^2\). Enumerating \(\bar H=0, 1/3, 2/3, 1\) with probabilities 1/8, 3/8, 3/8, 1/8 gives the same values. For the single observed mean 0, the subtraction is \((1/4)^2-1/12=-1/48\): a nonnegative expected quantity can still produce a negative single estimate. Dependent losses would change \(\operatorname{Var}(\bar H)\), and a holdout used to adapt the model would break the conditioning. Success: the variance, the expansion, the observed value and why this is not a confidence-interval algorithm.

</details>

### 21. Repeat the full bootstrap statistic with new labels

Keep §7's procedure, features x = [0, 1, 2, 3] and query 1.5, but change the labels to y = [0, 1, 1, 0]. For the draw [0, 1, 2, 3], find both candidates' pooled source-grouped inner scores, the selected k and T. Do the same for the draw [0, 0, 2, 2]. Over all 256 ordered draws, how often is T = 1, T = 0 and undefined? Why must the undefined draws be reported rather than redrawn?

<details><summary>Get a hint</summary>

The source groups for [0, 1, 2, 3] are {0, 2} and {1, 3}. T is the final query's fraction of class-1 votes after selection and refit, not an inner accuracy.

</details>

<details><summary>Show the explained solution</summary>

For [0, 1, 2, 3], holding {0, 2} trains on sources 1 and 3 and holding {1, 3} trains on 0 and 2. Pooled over four held rows, k = 1 scores 1/4 and k = 2 scores 1/2, so k = 2 is selected. Refitting on all four rows, the query's two nearest neighbours are sources 1 and 2, both class 1, so T = 1. For [0, 0, 2, 2], source 0 (class 0) and source 2 (class 1) are each held against the other, both candidates score 0, k = 1 wins, and the nearest source to the query is 2, so T = 1. Enumerating all 256 ordered draws gives T = 1 on 238, T = 0 on 14 and undefined on 4 (the constant draws). Redrawing the undefined cases would describe a different statistic, conditioned on success; report the 4/256 alongside the conditional law on the 252 defined draws. Success: the two traces, the three counts and the treatment of undefined draws.

</details>

### 22. Build every Hyperband bracket

Use the original Hyperband integer rules at R = 8 and η = 2. Derive \(s_{\max}\) and B, every bracket's evaluated rounds, its fresh work and its continuation work, and both totals. Why is one halving run not the whole algorithm?

<details><summary>Get a hint</summary>

Use the ceiling for each bracket's initial count and the floor for later rounds. Each bracket draws its own candidates.

</details>

<details><summary>Show the explained solution</summary>

\(s_{\max}=\lfloor\log_2 8\rfloor=3\) and \(B=(3+1)\cdot 8=32\). Bracket s = 3 runs (8,1), (4,2), (2,4), (1,8); s = 2 runs (6,2), (3,4), (1,8); s = 1 runs (4,4), (2,8); s = 0 runs (4,8). Each bracket's fresh work is 32, for 128 in total. Continuation work, paying only increments, is 20, 22, 24 and 32, for 98 in total. Bracket s = 2 starts with \(\lceil 4\cdot 4/3\rceil=6\) candidates, and rounding makes its continuation work differ from its neighbours'. One halving run commits to a single trade between breadth and starting resource; Hyperband hedges across all four. The continuation total needs genuine saved state. Success: every paid round and both ledgers with their assumptions.

</details>

### 23. Transfer the report to a changed request

A field team will measure penguins on the same three islands next season, but their scale is broken, so body mass will not be available when they predict species. Using the Penguins record from this lesson, write a short report saying what that record establishes for this request and what new protocol would be needed. Cover the feature schema, the time boundary, the baseline, ties, the final refit and the protected data. Do not invent a new score.

<details><summary>Get a hint</summary>

Ask whether the recorded procedure can even be run on the inputs the team will have, and which column could stand in for "next season".

</details>

<details><summary>Show one acceptable reasoned answer</summary>

The record's 340/344 assesses a procedure that uses body mass as an input, on shuffled row folds. Neither condition matches the request: the team cannot supply body mass, and next season is a later period that shuffled folds do not represent. The record therefore establishes nothing directly about this deployment.

A new protocol starts from the recipe the team can run: bill length, bill depth, flipper length and sex, with the same training-only imputation, scaling and encoding. Rerun the whole selection, because removing a feature can change which k and scaler win. For the time boundary, use the year column: select within the earlier years and assess on the latest year as protected data, with inner folds drawn only from earlier years. Fit the majority baseline on the same training rows, keep the first-enumerated tie rule and refit the chosen configuration on all development years before deployment. Report the per-year protected counts, the baseline and the selection score separately, and state that one held-out year is a small sample of seasons. Success: the old score kept to its own scope, a feature schema the team can supply, a time-respecting assessment and no invented number. Other designs are acceptable if they justify the unit and the information boundary as clearly.

</details>

### Check your answers with code

<details><summary>Show the answer-checking programme</summary>

`practice_answers.py` recomputes the numerical answers with the helpers from this lesson's programmes, using exact fractions where they matter. Each block is labelled with its task number.

<!-- Programme: practice_answers.py -->

</details>
