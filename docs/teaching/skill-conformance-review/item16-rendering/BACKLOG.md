# Review item 16 (rendered text) — deferred backlog

Status: **paused by user decision on 2026-12-17.** Every lesson that had been started is now fixed, independently reviewed and closed (77 of the 111). Everything listed under "Not started" waits for a later pass.

## What this is

On 2026-12-04, item 16 of `skills/lesson-authoring/references/review.md` gained rules for how text renders. The 160 lessons closed before that date were scanned against them on 2026-12-11 (`scan-2026-12-11-summary.md`). 111 lessons had real hits.

The rules:
- **R1:** check with a real 32 px browser default font (an Edge profile setting), not injected CSS.
- **R2:** drawing labels render at 12 CSS px or larger at 390 px wide with a 32 px default.
- **R3:** no mid-word breaks, except code tokens wider than a whole line, and no text overrunning its own box.
- **R4:** no bare `monospace` font stack.
- Labels must not be crossed by lines, arrows, axes, curves, markers or fills, in any lab state.

None of these are content errors. They are presentation and accessibility defects. Most of them show only on narrow screens with enlarged text. Label crossings show at every width, and many predate the rule.

## Shared fixes already made (apply to every lesson)

- `src/learn/components/topic-content.css`: inline code in p/li/dd/blockquote/figcaption uses `overflow-wrap: break-word`, so a code token moves to the next line whole.
- `src/learn/components/content/lesson-code.css`: the download-list description uses break-word, and its grid track is `minmax(0, 1fr)`.

## Closed: fixed, independently reviewed, ledger rows refreshed (17)

topology-topological-data-analysis-tda, hypothesis-testing-confidence-intervals, counting-combinatorics-mathematical-induction, conditioning-stability-numerical-analysis, sampling-measurement-experimental-design, ordinary-differential-equations-linear-systems, dynamic-programming-states-transitions-optimization, decision-theory-risk-cost-sensitive-decisions, randomized-linear-algebra, regularization-l1-l2-elastic-net-dropout, backpropagation-automatic-differentiation, spectral-graph-theory, matrix-calculus-jacobians, entropy-cross-entropy-kl-divergence, learning-rate-schedules-cosine-warmup-onecyclelr, non-negative-matrix-factorization-nmf, tensor-algebra-einsum-notation.

## Started in the 2026-12-17 pass: all closed (fixed, independently reviewed, ledger rows refreshed)

- convex-optimization (the C16 lab-state labels, plus older label/stroke crossings)
- Batch 6:
  - monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts
  - probability-distributions-bayes-theorem
  - stochastic-processes-markov-chains-brownian-motion-poisson
  - queueing-theory-m-m-1-m-g-1-little-s-law
  - bayesian-inference-conjugate-priors
  - support-vector-machines-svm
  - pandas-data-wrangling-joins-grouping
  - gaussian-processes-gp
  - multivariate-calculus-gradients
  - agent-workflow-frameworks-crewai-autogen-langgraph
  - persistent-data-structures-structural-sharing-versioned-queries
  - bayesian-networks-causal-graphical-models
- Batch 7:
  - combinatorial-optimization-approximation-algorithms
  - causal-inference-do-calculus
  - clustering-evaluation-validation-silhouette-ari-nmi
  - cross-validation-hyperparameter-tuning
  - f-divergences-integral-probability-metrics
  - pca-dimensionality-reduction
  - t-sne-umap-manifold-learning
  - calibration-conformal-prediction
  - mutual-information-information-bottleneck
  - algorithm-correctness-loop-invariants-termination
  - reductions-p-np-computational-intractability
  - pac-learning-vc-dimension
- Batch 8:
  - multi-label-multi-output-learning
  - k-nearest-neighbors-knn
  - abstract-algebra-groups-symmetry-actions
  - gradient-boosted-trees-xgboost-lightgbm-catboost
  - complex-numbers-fourier-laplace-transforms
  - maximum-likelihood-map-estimation
  - batch-layer-group-rms-normalization
  - transfer-learning-fine-tuning-strategies
  - rate-distortion-theory
  - convex-duality-lagrangian-methods-kkt-conditions
  - string-matching-prefix-functions-rolling-hashes
  - tensorflow-keras
- Batch 9:
  - survival-analysis-cox-regression-kaplan-meier-hazard-models
  - dynamical-systems-theory-chaos
  - exponential-families-sufficient-statistics
  - variational-inference
  - measure-theory-probability-spaces
  - concentration-inequalities-hoeffding-bernstein-chernoff
  - matrix-decompositions-svd-qr-cholesky-lu
  - weight-initialization-xavier-kaiming-p
  - feature-selection-importance-shap-permutation-mutual-info
  - external-memory-algorithms-b-trees-i-o-complexity
  - testing-debugging-dependency-management
  - data-annotation-labeling-extended
- Batch 10:
  - gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars
  - k-means-hierarchical-clustering
  - numerical-pdes-grids-finite-elements-stability
  - naive-bayes-probabilistic-classifiers
  - non-convex-optimization-landscape
  - constrained-multi-objective-optimization
  - numerical-methods-finite-differences-quadrature-root-finding
  - algebra-functions-exponentials-logarithms
  - conditional-random-fields-crf
  - functional-analysis-rkhs
  - threads-concurrency-locks-deadlocks
  - computational-geometry-robust-predicates-convex-hulls

When these close, move them to "Closed".

## Not started (deferred)

- python-basics-types-control-flow-functions-modules
- partial-differential-equations-conservation-boundary-conditions
- recommender-systems-collaborative-filtering-matrix-factorization
- iterators-iterables-generators
- second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient
- decision-trees-random-forests
- random-variables-expectation-covariance
- backtracking-divide-and-conquer
- jax
- geometry-trigonometry-coordinate-reasoning
- trees-binary-search-trees
- anomaly-outlier-detection-isolation-forest-one-class-svm-lof
- eigenvalues-eigenvectors
- gaussian-mixture-models-gmm-em-algorithm
- object-oriented-programming-in-python
- dbscan-density-based-clustering
- disjoint-sets-union-find
- sets-logic-relations-proof-techniques
- binary-search-sorting-two-pointer-patterns
- experiment-tracking-tools-weights-biases-mlflow-neptune
- greedy-algorithms-exchange-arguments
- independent-component-analysis-ica
- vectors-matrices-tensor-operations
- random-matrix-theory
- feature-scaling-encoding-imputation
- real-analysis-sequences-modes-of-convergence
- category-theory-emerging-use-in-ml
- ensemble-methods-stacking
- hidden-markov-models-hmm
- graph-fundamentals-adjacency-laplacian-connectivity
- nlp-libraries
- optimal-transport-wasserstein-distance-sinkhorn
- imbalanced-learning-smote-cost-sensitive-learning

Lessons published after 2026-12-04, including the 19 rewrites and anything newer, were written under the new rule. They were not part of this scan.

## Shared follow-ups (not done)

- H2 headings: a 15-letter word ("hyperparameters", "counterexamples") breaks at 390/32. Use a smaller narrow-width size or `hyphens: auto`, keeping the heading IDs.
- `FileName.jsx`:
  - add break hints in long call-shaped code (after `(` `,` `=`);
  - `normaliseLessonBreaks` silently holds a `<wbr>` placed before `_` or inside camelCase. Document it or relax it.
- `lesson-flow.css` `.flow-readout` and `dsa-practice.css` `.dsa-practice` use `overflow-wrap: anywhere`; switch both to break-word.
- KaTeX display maths scrolls inside its own region at 390/32. This is allowed, but a policy should be written down.
- `--font-mono` is defined nowhere, so `var(--font-mono, monospace)` falls back to bare monospace in about 30 files.
- The downloads list renders its description as plain text. File names in it can break mid-name. Several new lessons reported long `.stdout.txt` names breaking mid-name at 390/32.
- Two lesson-scoped helpers were added in this pass and could become shared later:
  - `src/learn/components/lesson-labs/LessonTextBreaks.jsx` inserts `<wbr>` at natural break points; it is used by batch 9 lessons.
  - `src/learn/components/lesson-labs/labelClearance.js` (`useLabelClearance`) moves opted-in labels to a free slot near their own mark; it is used by eight batch 10 lessons. Known limit: its `data-clear-moved` marker can strip a transform that React later gives the same `<text>`, so keep rotated labels out of its selector.

## How to resume

- `tools/rule4.cjs <base> <outDir> [ids…]`: the scanner (real 32 px and 16 px Edge profiles, lab sweeps). It resumes from `outDir/results.jsonl`.
- `tools/agg.cjs` aggregates the results.
- `tools/labcross.cjs` sweeps lab states for label/stroke crossings.
- `tools/labcross-real.cjs` does the same, but ignores lines that pass under opaque label plates.
- `tools/cross.cjs` checks static crossings and honours clip paths.
- `fixer-brief.md` and `reviewer-brief.md` are the briefs used. They refer to a temporary scratchpad; point them at `tools/` here.

Lessons learned from reviews:
- Prefer hand-placed labels next to their own mark. Automatic placement tied labels to the wrong marks.
- Never make desktop drawings worse than HEAD.
- Halos are acceptable only over faint grid lines. Hatching and other fills count as marks.
- Never drop a label to pass a check. If no clear spot exists, use a leader or a key under the drawing.
- Automated scans miss grouping and legibility problems, so always look at the screenshots.
- Never put elements inside `Math` or `MathBlock` (they render "[object Object]").
- A card list made wider than its column by switching to break-word needs `grid-template-columns: minmax(0, 1fr)`.
- Data tables may scroll inside a labelled, focusable region.
- Closed rows are refreshed with `integrate.py touch`, or `mathtouch.py` for math rows (scratchpad tools).
