# Rule-4 scan of 160 published lessons (review.md item 16, rules added 2026-12-04)

Scanned 2026-12-11 against a production build of the working tree at commit 6ad43cb6 (clean tree), built into `dist-rule4` and served by `vite preview` on port 7183. Nothing in the repository was edited.

## Method

- **R1 (real font size):** two persistent Edge (Playwright `channel: msedge`) profiles whose `Default/Preferences` set `webkit.webprefs.default_font_size` to 32 and 16, with no injected CSS. Every lesson ran in sequence in one browser per profile: 390 px and 768 px with the 32 px profile (the root computed to 32 px on every page), and 1280 px with the 16 px profile as the control.
- **Mounting:** each page was stepped down one viewport at a time with instant scrolling until the height stopped changing. The site sets `scroll-behavior: smooth`, which made an earlier scroll loop stop after about 2,000 px, so the scan overrides it with `scroll-behavior: auto` on html and body. All lazy figures and code blocks mounted before scanning. The 768 px scan reuses the mounted 390 px page after a resize.
- **R2:** the effective size of every visible text run in `.reader-article`. For SVG this is the computed font size times the screen CTM scale. For HTML it is the computed size times any transform scale. Anything under 11.95 px is a hit. A hit counts as **R2** (drawing) when it sits in an svg, figure or lab/figure/viz/diagram-class container, or comes from a lab sweep. Other text under 12 px at a 32 px default is listed as **R2 other**. Hits at 1280/16 are only a control and are not counted.
- **Lab sweeps (390/32):** a lab is the outermost figure or lab/explorer/widget container (or else the section) around a visible control. Code, download, practice and quiz controls were excluded. The sweep tried every select option (8 per select at most: the first 4 and last 4), each range at its minimum, one-third, two-thirds and maximum, each checkbox or radio toggled, each button pressed (step, next or run-like buttons pressed 4 times), and typed `-123456.789` and `99999999` into text and number inputs. After each state, R2, R3 and R4 were rescanned inside the lab. Caps: 12–40 states per lab and 160 per lesson.
- **R3 mid-word:** HTML text nodes that wrap onto more than one line were checked word by word. A word is a run of two or more letters or digits, so breaks at hyphens, `_ . / :` and spaces cannot count. A word whose client rects fall on two lines is a hit, and the break position is shown as `|`. KaTeX and SVG text are excluded. When the word is wider than its whole line box and is code, the hit is listed as *code-forced* (allowed by item 16) and not counted. A forced break in non-code text still counts: almost all of these are table header cells that `overflow-wrap: anywhere` has squeezed below the word's width.
- **R3 box overrun:** HTML elements with a border or background whose own text runs more than 1.5 px past the box (scrolling `overflow: auto/scroll` boxes and code `pre` are excluded). Also SVG `<text>` whose centre lies in a sibling `<rect>` of label-box size (no wider than 3× and no taller than 3.5× the text) but whose glyph band spills more than 1.5 px past it.
- **R4:** visible text whose computed `font-family`, with quotes stripped, starts with `monospace`.

## False-positive filtering

- Excluded before scoring: text that is `display:none`, `visibility:hidden` or `opacity:0`; text inside a closed `<details>`; and visually hidden text (`clip`, `clip-path: inset(50%)`, or an absolutely positioned 1–2 px box, which is how sr-only classes work here). Also excluded: `.katex-mathml`, `<title>`/`<desc>`, KaTeX internals for R2 and R3, SVG text for R3 (it cannot wrap), intentionally scrolling code (`pre` with `white-space: pre`, overflow auto) and scroll containers for box overruns.
- The first box-overrun pass flagged labels lying inside large shaded *regions* (for example a point label in the algebra plot's x ≤ 0 band). The rule was tightened to label-sized rects, and the scan was rerun from scratch.
- The R3 "forced" heuristic first treated table headers such as `Likeliho|od` as unavoidable. The screenshots show they are not: the column is only that narrow because `overflow-wrap: anywhere` lowers the min-content width. Only *code* tokens longer than their line are exempt.
- `ui-monospace, monospace` was tested directly: it computes to the full 32 px, not 13 px, so it is reported for information and not counted as R4.
- Screenshots of a sample of hits were inspected (under `shots/`, named `<id>-<width>-<rule>-n.png` or `<id>-lab<k>-<rule>.png`). Every one sampled was a real defect:
  - tiny axis ticks in convex-optimization (about 7 px);
  - decision-theory tree labels;
  - `square_composition.p|y` in abstract-algebra;
  - `Likeliho|od` in a bayesian-inference table header;
  - "Scores 1/2/3" spilling out of their boxes in causal-inference;
  - the entropy lab's `Y=0: 0.125` boxes overlapping at `unequal`;
  - gradient-variants values spilling out of their cells;
  - counting-combinatorics tuples in bare `monospace` at 13 px;
  - the dynamic-programming history column clipping its labels.

  Some screenshots are partly covered by the sticky site header; this does not affect the measurements.
- Remaining limits: lab sweeps sample states and are not exhaustive. Controls outside a recognised lab container still scan in their default state. Typed-input states and lab hits at 768 px were not swept. Box overrun only checks text against its *own* box, not against strokes.

## Totals

- Lessons scanned: 160 of 160
- Clean on all four rules: **49**
- Lessons with real hits: **111**
  - R2 drawing labels < 12 px at 390/32 (incl. lab states): 22
  - R2 other (non-drawing text < 12 px at 32 px default): 2
  - R3 mid-word breaks: 103
  - R3 box overruns: 12
  - R4 bare monospace: 6
- Script errors: none

Counts are distinct (rule, element path, text) findings, merged across widths and lab states.

## Lessons with hits

| Lesson | R2 | R2 other | R3 | R3 box | R4 | Worst examples |
|---|---:|---:|---:|---:|---:|---|
| convex-optimization | 528 |  | 22 |  |  | R2: "x−1" 6.9px; "square" 6.9px / R3: `0¦97561`; `existenc¦e` |
| topology-topological-data-analysis-tda | 303 |  | 18 |  |  | R2: "B" 8.9px; "f" 9.9px / R3: `D¦TMRipsComplex`; `dimen¦sional` |
| randomized-linear-algebra | 289 |  | 19 |  |  | R2: "σ₁²" 5.7px; "σ₂²" 5.7px / R3: `05733¦3333`; `19933333¦3` |
| matrix-calculus-jacobians | 139 |  | 4 | 4 |  | R2: "0" 10.5px; "1.5" 10.5px / R3: `ze¦ro`; `z¦ero` / R3box: "-0.083333" +3.6px; "-0.083333" +3.6px |
| ordinary-differential-equations-linear-systems | 128 |  | 9 |  |  | R2: "m" 10.9px; "1 kg" 10.9px / R3: `capacit¦y`; `co¦nductance` |
| tensor-algebra-einsum-notation | 105 |  | 11 |  |  | R2: "Front face: slice b = 0 " 10px; "Shaded, with dashed hidd" 10px / R3: `resha¦pe`; `β¦B` |
| monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts |  |  | 84 |  |  | R3: `grou¦ps`; `r¦²` |
| regularization-l1-l2-elastic-net-dropout |  |  | 2 |  | 70 | R3: `storag¦e`; `ElasticNe¦t` / R4: "−2" 10.3px; "w₁" 10.3px |
| combinatorial-optimization-approximation-algorithms | 2 |  | 67 |  |  | R2: "A" 10.8px; "B" 10.8px / R3: `Interpret¦ation`; `Resourc¦e` |
| multi-label-multi-output-learning |  |  | 65 |  |  | R3: `00¦0`; `Energ¦y` |
| survival-analysis-cox-regression-kaplan-meier-hazard-models |  |  | 62 |  |  | R3: `consta¦nt`; `al¦pha` |
| hypothesis-testing-confidence-intervals | 1 |  | 1 |  | 44 | R2: "new" 10.3px / R3: `sample¦s` / R4: "new" 10.3px; "old" 14.3px |
| learning-rate-schedules-cosine-warmup-onecyclelr | 25 |  | 21 |  |  | R2: "read" 9.8px; "write" 9.8px / R3: `03¦4645`; `injec¦tion` |
| backpropagation-automatic-differentiation |  |  | 25 |  | 19 | R3: `783326909¦6274834`; `891207360¦0614354` / R4: "neuron ends" 13.6px; "input x" 14.6px |
| anomaly-outlier-detection-isolation-forest-one-class-svm-lof |  |  | 39 |  |  | R3: `EulerCons¦tant`; `8¦41` |
| decision-theory-risk-cost-sensitive-decisions | 34 |  | 3 |  |  | R2: "r" 9.8px; "fit" 11px / R3: `Fa¦lse`; `TunedThresholdClassi¦fierCV` |
| spectral-graph-theory | 34 |  | 3 |  |  | R2: "0" 9.2px; "1" 9.2px / R3: `064¦516`; `m²Σ¦dᵢ` |
| gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars |  |  | 34 | 2 |  | R3: `retenti¦on`; `Profi¦le` / R3box: "−0.5187" +6.1px; "−0.3338" +6.1px |
| conditioning-stability-numerical-analysis | 27 |  | 5 |  |  | R2: "f" 9.5px; "1 (exactly)" 11.8px / R3: `float6¦4`; `store¦d` |
| non-negative-matrix-factorization-nmf |  |  | 26 | 4 |  | R3: `p¦y`; `am¦ounts` / R3box: "-1" +10.3px; "0" +3.9px |
| probability-distributions-bayes-theorem |  |  | 28 |  |  | R3: `00¦99`; `04¦9787` |
| k-nearest-neighbors-knn |  |  | 22 |  |  | R3: `4065635¦6982`; `3542837¦80649` |
| k-means-hierarchical-clustering |  |  | 20 |  |  | R3: `l¦loyd`; `StandardSca¦ler` |
| dynamical-systems-theory-chaos | 1 |  | 18 |  |  | R2: "−41t/3" 11.5px / R3: `eigenval¦ues`; `immediat¦ely` |
| causal-inference-do-calculus |  |  | 14 | 3 |  | R3: `p¦y`; `separat¦ion` / R3box: "Scores 3" +5.5px; "Scores 2" +5.3px |
| eigenvalues-eigenvectors |  |  | 17 |  |  | R3: `0¦78210`; `4¦00` |
| random-matrix-theory |  |  | 16 |  |  | R3: `Covarianc¦e`; `correlatio¦n` |
| stochastic-processes-markov-chains-brownian-motion-poisson |  |  | 16 |  |  | R3: `Sunn¦y`; `counterexam¦ple` |
| partial-differential-equations-conservation-boundary-conditions |  |  | 13 | 2 |  | R3: `balan¦ce`; `mo¦des` / R3box: "x=0.5" +42.7px; "t=0.1" +36.4px |
| clustering-evaluation-validation-silhouette-ari-nmi |  |  | 15 |  |  | R3: `refer¦ence`; `p¦y` |
| abstract-algebra-groups-symmetry-actions |  |  | 14 |  |  | R3: `p¦y`; `operatio¦n` |
| entropy-cross-entropy-kl-divergence |  |  | 8 | 6 |  | R3: `12¦5`; `8¦75` / R3box: "Y=0: 0.0825" +38.7px; "Y=1: 0.2475" +34.7px |
| exponential-families-sufficient-statistics |  |  | 14 |  |  | R3: `101¦0`; `4464¦75` |
| numerical-pdes-grids-finite-elements-stability |  |  | 14 |  |  | R3: `def¦ect`; `1¦6384` |
| recommender-systems-collaborative-filtering-matrix-factorization |  |  | 14 |  |  | R3: `6¦p²`; `7071067¦8` |
| gaussian-mixture-models-gmm-em-algorithm |  |  | 14 |  |  | R3: `9996646¦50`; `8807970¦78` |
| feature-scaling-encoding-imputation |  |  | 14 |  |  | R3: `e¦mpty`; `featu¦res` |
| counting-combinatorics-mathematical-induction | 3 |  |  |  | 10 | R2: "⇅ complement" 11.7px; "A∩B∩C" 11.7px / R4: "(" 13px; "(" 13px |
| python-basics-types-control-flow-functions-modules | 13 |  |  |  |  | R2: "list A" 11px; "0" 11px |
| vectors-matrices-tensor-operations | 11 |  | 1 |  |  | R2: "−4" 10.1px; "−2" 10.1px / R3: `elementwis¦e` |
| cross-validation-hyperparameter-tuning |  |  | 12 |  |  | R3: `pred¦ictions`; `fro¦m` |
| gradient-boosted-trees-xgboost-lightgbm-catboost |  |  | 11 |  |  | R3: `me¦thod`; `objecti¦ve` |
| naive-bayes-probabilistic-classifiers |  | 1 | 10 |  |  | R2o: "j" 10.9px / R3: `meet¦ing`; `lo¦g` |
| variational-inference |  |  | 11 |  |  | R3: `l¦og`; `p¦y` |
| f-divergences-integral-probability-metrics |  | 2 | 8 |  |  | R2o: "P" 11.7px; "Q" 11.7px / R3: `322¦857`; `05¦3435` |
| queueing-theory-m-m-1-m-g-1-little-s-law |  |  | 9 | 1 |  | R3: `00019662705047555¦332`; `99¦81` / R3box: "residual" +3.3px |
| dynamic-programming-states-transitions-optimization | 1 |  | 2 | 6 |  | R2: "empty" 11.7px / R3: `st¦art`; `algebrai¦c` / R3box: "9 · available" +71.2px; "9 · blocked" +61.8px |
| object-oriented-programming-in-python |  |  | 9 |  |  | R3: `mor¦ning`; `FahrenheitMorningL¦og` |
| non-convex-optimization-landscape |  |  | 7 |  |  | R3: `coefficien¦tⱼ`; `regres¦sion` |
| second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient |  |  | 7 |  |  | R3: `p¦y`; `retaine¦d` |
| dbscan-density-based-clustering |  |  | 7 |  |  | R3: `computatio¦n`; `exi¦t` |
| bayesian-inference-conjugate-priors |  |  | 5 | 1 |  | R3: `1430000¦000000`; `Likeliho¦od` / R3box: "word of length 10" +3.7px |
| support-vector-machines-svm |  |  | 6 |  |  | R3: `42010¦3448276`; `one¦s` |
| pca-dimensionality-reduction |  |  | 6 |  |  | R3: `varia¦nces`; `residu¦al` |
| maximum-likelihood-map-estimation |  |  | 5 |  |  | R3: `unconstr¦ained`; `mode¦l` |
| measure-theory-probability-spaces |  |  | 4 | 1 |  | R3: `p¦y`; `s¦elected` / R3box: "+∞" +13.1px |
| sampling-measurement-experimental-design |  |  |  | 5 |  | R3box: "10,12,14,16" +21.8px; "Normalized ratio" +21.6px |
| concentration-inequalities-hoeffding-bernstein-chernoff |  |  | 4 |  |  | R3: `threshol¦d`; `02459¦253` |
| constrained-multi-objective-optimization |  |  | 4 |  |  | R3: `minim¦ize`; `nonnegat¦ive` |
| decision-trees-random-forests |  |  | 4 |  |  | R3: `117187¦5`; `margi¦n` |
| ensemble-methods-stacking |  |  | 4 |  |  | R3: `sh¦ape`; `Pipelin¦e` |
| pandas-data-wrangling-joins-grouping |  |  | 4 |  |  | R3: `Fal¦se`; `co¦erce` |
| t-sne-umap-manifold-learning |  |  | 4 |  |  | R3: `r¦ows`; `referenc¦e` |
| batch-layer-group-rms-normalization |  |  | 4 |  |  | R3: `e¦val`; `n¦o` |
| complex-numbers-fourier-laplace-transforms | 2 |  | 1 |  |  | R2: "K" 10.2px; "m" 10.2px / R3: `si¦n` |
| iterators-iterables-generators | 3 |  |  |  |  | R2: "SUSPENDED" 11.3px; "CLOSED" 11.3px |
| matrix-decompositions-svd-qr-cholesky-lu |  |  | 3 |  |  | R3: `00¦2116818020x`; `scr¦atch` |
| numerical-methods-finite-differences-quadrature-root-finding |  |  | 3 |  |  | R3: `00¦5745098`; `07031¦25` |
| random-variables-expectation-covariance |  |  | 3 |  |  | R3: `acCo¦v`; `Realizati¦on` |
| real-analysis-sequences-modes-of-convergence | 3 |  |  |  |  | R2: "16" 10.1px; "4" 11.8px |
| sets-logic-relations-proof-techniques |  |  | 3 |  |  | R3: `i¦ses`; `c¦lu` |
| hidden-markov-models-hmm |  |  | 3 |  |  | R3: `viter¦bi`; `algorit¦hm` |
| gaussian-processes-gp |  |  | 3 |  |  | R3: `GaussianProcessRegresso¦r`; `hyperparameter¦s` |
| calibration-conformal-prediction |  |  | 3 |  |  | R3: `F¦rozenEstimator`; `pi¦peline` |
| weight-initialization-xavier-kaiming-p |  |  | 3 |  |  | R3: `libra¦ry`; `construct¦ion` |
| algebra-functions-exponentials-logarithms |  |  | 2 |  |  | R3: `denominat¦or`; `do¦main` |
| backtracking-divide-and-conquer |  |  | 2 |  |  | R3: `uncho¦ose`; `bes¦t` |
| binary-search-sorting-two-pointer-patterns |  |  | 2 |  |  | R3: `signe¦d`; `emp¦ty` |
| category-theory-emerging-use-in-ml | 2 |  |  |  |  | R2: "A" 11.2px; "B" 11.2px |
| disjoint-sets-union-find |  |  | 1 | 1 |  | R3: `compressio¦n` / R3box: "child 2 → 0, old size 2 " +15.7px |
| external-memory-algorithms-b-trees-i-o-complexity |  |  | 1 |  | 1 | R3: `successo¦r` / R4: "N = 16 records B = 4" 14px |
| graph-fundamentals-adjacency-laplacian-connectivity |  |  | 2 |  |  | R3: `elimin¦ate`; `elimin¦ate` |
| multivariate-calculus-gradients |  |  | 2 |  |  | R3: `p¦y`; `counterexample¦s` |
| mutual-information-information-bottleneck |  |  | 2 |  |  | R3: `No¦ne`; `a¦uto` |
| rate-distortion-theory |  |  | 2 |  |  | R3: `0000000001110001111¦11111`; `p¦y` |
| feature-selection-importance-shap-permutation-mutual-info |  |  | 2 |  |  | R3: `probabilit¦y`; `cla¦sses` |
| conditional-random-fields-crf |  |  | 2 |  |  | R3: `attribu¦te`; `le¦ft` |
| jax |  |  | 2 |  |  | R3: `l¦oss`; `train¦ing` |
| experiment-tracking-tools-weights-biases-mlflow-neptune |  |  | 2 |  |  | R3: `p¦y`; `bri¦dge` |
| nlp-libraries |  |  | 2 |  |  | R3: `stri¦ct`; `p¦retrained` |
| agent-workflow-frameworks-crewai-autogen-langgraph |  |  | 2 |  |  | R3: `am¦ount`; `s¦tate` |
| algorithm-correctness-loop-invariants-termination |  |  | 1 |  |  | R3: `unprocesse¦d` |
| computational-geometry-robust-predicates-convex-hulls |  |  |  |  | 1 | R4: "u = B − A = (6, 2) v" 13.3px |
| convex-duality-lagrangian-methods-kkt-conditions |  |  | 1 |  |  | R3: `recov¦ered` |
| functional-analysis-rkhs |  |  | 1 |  |  | R3: `475¦059` |
| geometry-trigonometry-coordinate-reasoning |  |  | 1 |  |  | R3: `P¦ᵧ` |
| greedy-algorithms-exchange-arguments |  |  | 1 |  |  | R3: `denominat¦or` |
| optimal-transport-wasserstein-distance-sinkhorn |  |  | 1 |  |  | R3: `57413158¦6` |
| persistent-data-structures-structural-sharing-versioned-queries |  |  | 1 |  |  | R3: `p¦y` |
| reductions-p-np-computational-intractability |  |  | 1 |  |  | R3: `backtrackin¦g` |
| string-matching-prefix-functions-rolling-hashes |  |  | 1 |  |  | R3: `normalizatio¦n` |
| testing-debugging-dependency-management |  |  | 1 |  |  | R3: `reading¦s` |
| threads-concurrency-locks-deadlocks |  |  | 1 |  |  | R3: `extensi¦on` |
| trees-binary-search-trees |  |  | 1 |  |  | R3: `successo¦r` |
| independent-component-analysis-ica |  |  | 1 |  |  | R3: `e¦ncephalo` |
| imbalanced-learning-smote-cost-sensitive-learning |  |  | 1 |  |  | R3: `evaluati¦on` |
| bayesian-networks-causal-graphical-models |  |  | 1 |  |  | R3: `DiscreteBayesianNetw¦ork` |
| pac-learning-vc-dimension |  |  | 1 |  |  | R3: `permu¦tation` |
| transfer-learning-fine-tuning-strategies | 1 |  |  |  |  | R2: "ψ" 10.9px |
| tensorflow-keras |  |  | 1 |  |  | R3: `tra¦ining` |
| data-annotation-labeling-extended |  |  | 1 |  |  | R3: `p¦y` |

## Clean lessons (49)

arrays-strings-hash-maps, bash-scripting-command-line-automation, code-documentation-type-hints-api-design, complexity-analysis-recursion, decorators-context-managers, differential-geometry-riemannian-manifolds, git-github-collaborative-version-control, graphs-representations-bfs-dfs, hashing-collision-resolution-amortized-analysis, heaps-priority-queues-tries, it-calculus-stochastic-differential-equations, linear-logistic-regression, linked-lists-stacks-queues, linux-basics-filesystems-processes, matplotlib-scientific-plotting, network-flow-minimum-cuts-bipartite-matching, numpy-arrays-broadcasting-vectorization, os-processes-virtual-memory-isolation, randomized-algorithms-sampling-error-guarantees, reproducible-notebooks-experiment-structure, scientific-file-formats-schemas-reliable-data-i-o, segment-trees-fenwick-trees-range-queries, shortest-paths-spanning-trees-topological-ordering, single-variable-calculus-limits-derivatives-integrals, sql-relational-data-transactions-for-ml, bias-variance-tradeoff-learning-curves, automl-neural-architecture-search-nas, semi-supervised-learning-label-propagation-self-training-co-training, active-learning, evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae, rademacher-complexity-generalization-bounds, ml-problem-formulation-baselines-data-leakage, time-series-validation-forecasting-baselines, end-to-end-supervised-learning-error-analysis, perceptrons-neurons-activation-functions, residual-connections-skip-connections, pytorch, training-acceleration, llm-fine-tuning-platforms, data-processing-loading, data-annotation-labeling, computer-vision-libraries, visualization, gpu-accelerated-computing, vector-databases, llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm, llm-application-frameworks-langchain-llamaindex-haystack, tensor-shapes-autograd-graphs-device-boundaries, dataset-loaders-checkpoints-exact-resume-contracts

## Informational (not counted)

- R2 at 1280/16 control: 91 lessons have text < 12 px at a 16 px default (expected for fixed-px labels; they become real only if still < 12 at 390/32).
- R3 code-forced (a code token longer than its whole line, broken where it cannot fit alone, which item 16 allows): 29 lessons.
- `ui-monospace, monospace` stacks: 22 lessons. Measured in this Edge build with a 32 px profile: `ui-monospace, monospace` computes to 32 px while bare `monospace` computes to 13 px, so these are not R4 sizing failures (on Windows they render in the fallback monospace face).
