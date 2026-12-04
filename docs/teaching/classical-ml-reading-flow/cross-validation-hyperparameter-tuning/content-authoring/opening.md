# Cross-validation & Hyperparameter Tuning

Choosing a recipe is learning from data. This lesson follows each row through preparation, comparison, selection, assessment and refitting so that a score answers the question you intended. We begin with seven points whose predictions can be traced by hand, then read a complete offline Penguins experiment, derive uncertainty limits, and build small adaptive search and resource procedures.

**Before starting:** know features/targets and a held-out prediction, basic KNN distance/voting, arrays/indexing, means and variance. The preceding [Feature Scaling, Encoding & Imputation](/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml) explains fitted preparation; we reconstruct its boundary locally. The [KNN estimator section](/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#4-build-a-complete-neighbor-estimator) supplies the predictor background. The deeper branches introduce the probability conditioning and finite sums they use; no Bayesian optimizer background is required.

**You will be able to:** construct legal folds and trace one prediction; choose row/group/time boundaries from future use; implement training-only mixed preparation; assess a complete selector with protected outer data; reason about finite search mass and adaptive history; distinguish fitted-model and recipe error and covariance; audit resource, failures and final refit; write a reproducible report with an honest scope.

For a working first pass, read §§1–6, §9 and the core practice and endings; return to the deeper branches in §§7–8 for inference and adaptive allocation. Every programme appears with its output where it is used. [Setup and files](setup-and-files.md) lists each programme, its data and how to run it.

1. [What exactly are we trying to estimate?](#1-what-exactly-are-we-trying-to-estimate)
2. [Build cross-validation one held-out prediction at a time](#2-build-cross-validation-one-held-out-prediction-at-a-time)
3. [Choose splits that match the future use](#3-choose-splits-that-match-the-future-use)
4. [Selection can learn the validation answers](#4-selection-can-learn-the-validation-answers)
5. [What does the search give a chance to win?](#5-what-does-the-search-give-a-chance-to-win)
6. [Read a complete experiment, from rows to final refit](#6-read-a-complete-experiment-from-rows-to-final-refit)
7. [Deeper: what error is random, and what can its variation tell us?](#7-deeper-what-error-is-random-and-what-can-its-variation-tell-us)
8. [Deeper: can earlier trials guide the next one?](#8-deeper-can-earlier-trials-guide-the-next-one)
9. [How do we execute and report the whole procedure?](#9-how-do-we-execute-and-report-the-whole-procedure)
10. [Practice: identify the decision before computing the score](#10-practice-identify-the-decision-before-computing-the-score)
11. [Readiness and what follows](#11-readiness-and-what-follows)
