# Mathematics skill-conformance review

Independent review of all 57 Mathematics foundations topics against the current lesson-authoring skill, 18–19 October 2026, source as of commit 189457cd. Rubric: [RUBRIC.md](RUBRIC.md). Each topic record lists material findings, diagram and illustration gaps, minor findings and verified-clean items; a later **Corrections** section in the same record maps each finding to its fix and check.

Result: 54 topics need material improvements, 3 need minor improvements. Every number reviewers recomputed was correct; no false mathematical claim was found in most topics. The material findings recur across the module:

- practice answers already on the page (worked examples, captions, figure marks, programme output, reachable lab states);
- raw `_`, `^` or TeX notation and words run into numbers in rendered text;
- drawings that scroll or clip at 390 px and at 768 px with 200% text, and labels that stay small at that zoom;
- lab controls far below the drawing they change, too many controls, labs that break at control extremes;
- author/process language reaching learners;
- core ideas explained only in prose or tables where a drawing is needed.

Shared findings outside lesson scope: the reader keeps a fixed 280 px sidebar at 768 px (`learning-base.css` breakpoint 720 px), leaving about 411 px for the lesson; the shared code block's download link cannot wrap at 768 px with 200% text.

| # | Topic | Verdict | Material | Diagram gaps | Minor |
| --- | --- | --- | --- | --- | --- |
| 1 | [Vectors, Matrices & Tensor Operations](vectors-matrices-tensor-operations.md) | material improvements | 4 | 3 | 5 |
| 2 | [Matrix Decompositions (SVD, QR, Cholesky, LU)](matrix-decompositions-svd-qr-cholesky-lu.md) | material improvements | 4 | 4 | 9 |
| 3 | [Eigenvalues & Eigenvectors](eigenvalues-eigenvectors.md) | material improvements | 3 | 3 | 6 |
| 4 | [Matrix Calculus & Jacobians](matrix-calculus-jacobians.md) | material improvements | 4 | 2 | 5 |
| 5 | [Tensor Algebra & Einsum Notation](tensor-algebra-einsum-notation.md) | material improvements | 4 | 3 | 5 |
| 6 | [Randomized Linear Algebra](randomized-linear-algebra.md) | material improvements | 4 | 3 | 6 |
| 7 | [Multivariate Calculus & Gradients](multivariate-calculus-gradients.md) | material improvements | 3 | 3 | 5 |
| 8 | [Convex Optimization](convex-optimization.md) | material improvements | 4 | 3 | 6 |
| 9 | [Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS)](gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars.md) | material improvements | 10 | 5 | 9 |
| 10 | [Learning Rate Schedules (Cosine, Warmup, OneCycleLR)](learning-rate-schedules-cosine-warmup-onecyclelr.md) | material improvements | 3 | 4 | 8 |
| 11 | [Convex Duality & Lagrangian Methods (KKT Conditions)](convex-duality-lagrangian-methods-kkt-conditions.md) | material improvements | 4 | 2 | 8 |
| 12 | [Second-Order Methods (L-BFGS, K-FAC, Shampoo, Natural Gradient)](second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient.md) | material improvements | 3 | 2 | 6 |
| 13 | [Non-Convex Optimization Landscape](non-convex-optimization-landscape.md) | minor improvements | 3 | 1 | 7 |
| 14 | [Constrained & Multi-Objective Optimization](constrained-multi-objective-optimization.md) | material improvements | 3 | 2 | 8 |
| 15 | [Probability Distributions & Bayes' Theorem](probability-distributions-bayes-theorem.md) | material improvements | 3 | 2 | 4 |
| 16 | [Maximum Likelihood & MAP Estimation](maximum-likelihood-map-estimation.md) | material improvements | 2 | 2 | 6 |
| 17 | [Hypothesis Testing & Confidence Intervals](hypothesis-testing-confidence-intervals.md) | material improvements | 5 | 2 | 7 |
| 18 | [Bayesian Inference & Conjugate Priors](bayesian-inference-conjugate-priors.md) | material improvements | 3 | 2 | 7 |
| 19 | [Concentration Inequalities (Hoeffding, Bernstein, Chernoff)](concentration-inequalities-hoeffding-bernstein-chernoff.md) | material improvements | 4 | 2 | 4 |
| 20 | [Monte Carlo Methods & MCMC (Metropolis-Hastings, HMC, NUTS)](monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts.md) | material improvements | 4 | 2 | 4 |
| 21 | [Variational Inference](variational-inference.md) | material improvements | 6 | 6 | 4 |
| 22 | [Exponential Families & Sufficient Statistics](exponential-families-sufficient-statistics.md) | material improvements (narrow: one answer leak and two missing core drawings; the rest is minor) | 2 | 4 | 5 |
| 23 | [Measure Theory & Probability Spaces](measure-theory-probability-spaces.md) | material improvements (narrow: answer leaks; diagrams largely conform) | 2 | 3 | 4 |
| 24 | [Optimal Transport (Wasserstein Distance, Sinkhorn)](optimal-transport-wasserstein-distance-sinkhorn.md) | material improvements (narrow: practice answers reachable in labs; the drawings are among the strongest in the module) | 2 | 2 | 4 |
| 25 | [Causal Inference & Do-Calculus](causal-inference-do-calculus.md) | material improvements (fixes are narrow; the teaching and drawings are of reference quality) | 2 | 2 | 3 |
| 26 | [Entropy, Cross-Entropy & KL Divergence](entropy-cross-entropy-kl-divergence.md) | material improvements (teaching and drawings are of reference quality; the findings are leaks and notation) | 2 | 1 | 4 |
| 27 | [Mutual Information & Information Bottleneck](mutual-information-information-bottleneck.md) | material improvements | 3 | 2 | 3 |
| 28 | [Rate-Distortion Theory](rate-distortion-theory.md) | material improvements | 3 | 4 | 5 |
| 29 | [f-Divergences & Integral Probability Metrics](f-divergences-integral-probability-metrics.md) | material improvements (two focused repairs; the drawing coverage conforms) | 2 | 2 | 2 |
| 30 | [Graph Fundamentals (Adjacency, Laplacian, Connectivity)](graph-fundamentals-adjacency-laplacian-connectivity.md) | material improvements (two focused repairs; the figure set is strong) | 2 | 2 | 3 |
| 31 | [Spectral Graph Theory](spectral-graph-theory.md) | material improvements | 3 | 3 | 3 |
| 32 | [Combinatorial Optimization & Approximation Algorithms](combinatorial-optimization-approximation-algorithms.md) | material improvements | 3 | 2 | 3 |
| 33 | [Stochastic Processes (Markov Chains, Brownian Motion, Poisson)](stochastic-processes-markov-chains-brownian-motion-poisson.md) | material improvements | 4 | 2 | 5 |
| 34 | [Random Matrix Theory](random-matrix-theory.md) | material improvements | 5 | 4 | 5 |
| 35 | [Queueing Theory (M/M/1, M/G/1, Little's Law)](queueing-theory-m-m-1-m-g-1-little-s-law.md) | material improvements | 5 | 4 | 4 |
| 36 | [Dynamical Systems Theory & Chaos](dynamical-systems-theory-chaos.md) | material improvements (fixes are narrow; the drawings and teaching are close to reference quality) | 3 | 2 | 4 |
| 37 | [Itô Calculus & Stochastic Differential Equations](it-calculus-stochastic-differential-equations.md) | material improvements (two narrow practice-leak fixes; the teaching and drawings are of reference quality) | 2 | 2 | 6 |
| 38 | [Numerical Methods (Finite Differences, Quadrature, Root Finding)](numerical-methods-finite-differences-quadrature-root-finding.md) | material improvements | 2 | 2 | 6 |
| 39 | [Functional Analysis & RKHS](functional-analysis-rkhs.md) | material improvements (one narrow practice-leak fix; the teaching and drawings are of reference quality) | 1 | 3 | 6 |
| 40 | [Topology & Topological Data Analysis (TDA)](topology-topological-data-analysis-tda.md) | material improvements (the teaching and drawings are of reference quality; the fixes are to practice and one lab drawing) | 2 | 2 | 4 |
| 41 | [Category Theory (Emerging Use in ML)](category-theory-emerging-use-in-ml.md) | material improvements (three core operations lack a picture; the text, correctness and rendering otherwise conform) | 0 | 3 | 5 |
| 42 | [Differential Geometry & Riemannian Manifolds](differential-geometry-riemannian-manifolds.md) | minor improvements (the basic objects and every core idea are drawn; the remaining issues are small) | 0 | 0 | 5 |
| 43 | [Algebra, Functions, Exponentials & Logarithms](algebra-functions-exponentials-logarithms.md) | material improvements | 2 | 1 | 10 |
| 44 | [Sets, Logic, Relations & Proof Techniques](sets-logic-relations-proof-techniques.md) | material improvements | 2 | 4 | 9 |
| 45 | [Geometry, Trigonometry & Coordinate Reasoning](geometry-trigonometry-coordinate-reasoning.md) | material improvements | 5 | 6 | 8 |
| 46 | [Counting, Combinatorics & Mathematical Induction](counting-combinatorics-mathematical-induction.md) | material improvements | 4 | 8 | 6 |
| 47 | [Single-Variable Calculus: Limits, Derivatives & Integrals](single-variable-calculus-limits-derivatives-integrals.md) | material improvements | 3 | 6 | 5 |
| 48 | [Random Variables, Expectation & Covariance](random-variables-expectation-covariance.md) | material improvements | 4 | 4 | 6 |
| 49 | [Sampling, Measurement & Experimental Design](sampling-measurement-experimental-design.md) | material improvements | 5 | 4 | 9 |
| 50 | [Ordinary Differential Equations & Linear Systems](ordinary-differential-equations-linear-systems.md) | material improvements | 5 | 4 | 7 |
| 51 | [Complex Numbers, Fourier & Laplace Transforms](complex-numbers-fourier-laplace-transforms.md) | material improvements | 3 | 3 | 8 |
| 52 | [Conditioning, Stability & Numerical Analysis](conditioning-stability-numerical-analysis.md) | material improvements (narrow; the lesson otherwise conforms well) | 2 | 3 | 4 |
| 53 | [Decision Theory, Risk & Cost-Sensitive Decisions](decision-theory-risk-cost-sensitive-decisions.md) | minor improvements | 0 | 3 | 6 |
| 54 | [Real Analysis, Sequences & Modes of Convergence](real-analysis-sequences-modes-of-convergence.md) | material improvements | 5 | 4 | 4 |
| 55 | [Abstract Algebra, Groups, Symmetry & Actions](abstract-algebra-groups-symmetry-actions.md) | material improvements | 4 | 3 | 2 |
| 56 | [Partial Differential Equations, Conservation & Boundary Conditions](partial-differential-equations-conservation-boundary-conditions.md) | material improvements | 3 | 4 | 3 |
| 57 | [Numerical PDEs, Grids, Finite Elements & Stability](numerical-pdes-grids-finite-elements-stability.md) | material improvements | 4 | 4 | 4 |
