# f-Divergences & IPMs — reading-flow revision 2 (ledger revision 5)

**Revision numbering.** The delivery ledger counts this work as topic revision 5: revision 4 is the accepted complete content (`content-accepted-root-r1.json`) with implementation left in progress, and is preserved in `previousRevisions`. A new revision is opened rather than revision 4 resumed because this work changes that accepted content substantially (new sections and drawings D44–D56, corrected text). The `-r2` suffix on files in this folder numbers the second reading-flow manuscript/runtime round inside the topic folder (`runtime-private-r1/` was the first); it is not the ledger revision.

Reading-flow revision 2 under the lesson-authoring skill as updated 10 October 2026, improve mode, full delivery. Started 17 October 2026 from the accepted complete content (`content-accepted-root-r1.json`, manuscript `content-prepared/manuscript-complete-r1.md`, visual specifications `content-prepared/visual-specifications-r1.md`) and the partial private runtime (`runtime-private-r1/`, drawings D01–D43 written, only syntax-checked). The canonical site still served the older revision-1 lesson (`DivergenceIpmLabs.jsx`).

Rollback copy of every published topic-owned file, with SHA-256 sums: `original/revision-1/` (ignored by Git; Git HEAD also holds those bytes).

## Sources and how the lesson is now produced

- Content source: `reading-flow-manuscript-r2.md` (the accepted r1 manuscript plus the changes listed below).
- Reader projection: `convert-manuscript-r2.py` writes `src/learn/components/lesson-labs/DivergenceReadingLesson.jsx`. It stops if any displayed programme or output block differs from its file in `public/learn-assets/divergences/`, so the code shown is the code downloaded.
- Drawings: `DivergenceReadingDrawings.jsx` dispatches D01–D56 to `DivergenceRatioDrawings.jsx` (D01–D12 and the live ratio lab D56), `DivergenceObserverDrawings.jsx` (D13–D27), `DivergenceKernelDrawings.jsx` (D28–D35), `DivergenceSamplingDrawings.jsx` (D36–D43), `DivergenceCriticDrawings.jsx` (D44–D48, D54, D55) and `DivergenceApplicationDrawings.jsx` (D49–D53). Shared figure/control elements: `DivergenceReadingElements.jsx`, `divergence-reading.css`. Models: `src/learn/data/divergence-reading-models.js` (reuses the revision-1 `divergence-ipm-models.js`), Iris coordinates `src/learn/data/divergences-iris-data.js`.
- The topic entry `src/learn/data/topics/f-divergences-integral-probability-metrics.jsx` now loads the reading lesson. `DivergenceIpmLabs.jsx`, `divergence-ipm-examples.js` and `divergences-mechanism-program.js` are no longer imported by the lesson; they are kept because two older verifier scripts still import them.

Labs keep the topic's own `fd-*` controls instead of `FlowSlider`/`FlowChoice`: the investigations need text-list and weight editing with last-valid-state feedback, which the shared flow controls do not provide. The lesson root opts into `lesson-flow` and imports `lesson-flow.css`, so the shared no-frame figure defaults apply. No shared reader file was changed.

## Deep-dive research (full pass; the topic was absent from the registry)

Canonical treatments compared with the lesson: Polyanskiy and Wu, *Information Theory* ch. 7 (f-divergences, data processing, joint range, local behaviour, variational forms); Gretton et al. 2012, *A Kernel Two-Sample Test* (MMD, witness, biased/unbiased estimators, tests); Muandet et al. 2017, kernel mean embedding review (characteristic kernels, embeddings); Nguyen, Wainwright and Jordan 2010 (conjugate lower bound); Nowozin et al. 2016 f-GAN; Goodfellow et al. 2014 (optimal discriminator/JS); Arjovsky et al. 2017 (WGAN, singular supports); Sejdinovic et al. 2013 (energy distance ≡ MMD); Bińkowski et al. 2018 (KID, FID bias); Belghazi et al. 2018 (MINE, Donsker–Varadhan); Canonne 2022 (Pinsker vs Bretagnolle–Huber). arXiv identifiers for the four new references were checked against the arXiv API on 17 October 2026.

Time-sensitive checks on 17 October 2026: the SciPy reference page (v1.18.0) for `permutation_test` states that `n_resamples=np.inf` enumerates each distinct partition exactly once for independent samples, and that the add-one style conservative p-value applies to randomized tests; the scikit-learn 1.9.1 `rbf_kernel` page states `exp(-gamma‖x−y‖²)` with default `gamma=1/n_features` and row-array shapes. All 14 programmes were rerun with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2 and reproduce every recorded output byte for byte; the lesson's setup note now names that stack instead of the earlier, no-longer-available environment.

### Coverage map

Present and correct (kept): definition with convex generator and f(1)=0; nonnegativity by Jensen with the strict-convexity condition for separation and the affine counterexample; affine freedom f+c(t−1); six named generators with their normalizations (half-normalized H² and JS stated); support conventions via f∞ and the dominating-measure definition, absolute continuity; data processing with a shared channel and when it is strict; joint convexity for paired mixtures; TV as event supremum, optimal two-point classification accuracy (1+TV)/2, loss-range bound; Pinsker with natural logs; metric properties (KL directional, JS and H² unrooted fail the triangle inequality, √JS, H, TV metrics) with the explicit counterexample; IPM definition, need for a size constraint, pseudometric versus metric, closure under negation; bounded/linear/Lipschitz classes; 1-D W₁ by summation by parts with a constructed optimal critic; feature-moment blindness; disjoint atoms and geometric versus overlap comparisons; observation coarsening; feature maps, Cauchy–Schwarz, kernels and PSD Gram matrices, RKHS reproducing property, MMD as mean-embedding norm with existence conditions; characteristic kernels (Gaussian on ℝᵈ); bandwidth and scale effects; MMD at moving atoms with stable `expm1`; biased versus unbiased estimator and the exact bias term; exact permutation tests, ties, complete-selection rule, exchangeability limits; blockwise exact computation; Fenchel conjugate bound and KL conjugate; shift sensitivity; sample overfitting of critics; optimal GAN discriminator and −ln4+2JS; importance weights and χ² variance; local χ² curvature; rare costly omissions; marginals versus couplings; descriptive Iris comparison; fourteen practice tasks with complete solutions.

Missing or outdated, added in revision 2:
- **Bretagnolle–Huber inequality** next to Pinsker, with the reason it matters (Pinsker's ceiling exceeds one for KL ≥ 2) and a new drawing D55.
- **Donsker–Varadhan representation**, its shift invariance, DV ≥ Fenchel for every critic, and its role in MINE with mini-batch bias, as a marked deeper subsection with a new drawing D54. Values checked: DV=.208473 for the shifted optimum c=±.5 versus Fenchel .059752/.101942; scaled critic a=.5 gives .160407 for every offset.
- **Median heuristic** for bandwidth as a common default, with the honest limit; the default pooled lists have median pairwise distance 2.
- **Energy distance** as an MMD with a distance-induced kernel.
- **KID and FID** in the generator-evaluation application: KID as unbiased squared MMD with the cubic kernel on Inception features; FID's estimator bias and sample-size dependence (Bińkowski et al. 2018).
- Learner-facing process wording removed ("preserved output", "retained output", "planned destination", "recorded executions"); the outdated environment line replaced.
- Opening split into summary, prerequisites and route for the shared opening.

Deliberately left out: Rényi divergences and the general f-divergence joint range (named in further learning; a separate depth); Le Cam/Assouad lower-bound methods (statistics lesson territory); sliced and entropic transport (Optimal Transport owns them); training of neural critics and GANs (GAN Fundamentals, a later lesson); conditional mean embeddings and kernel operators (Functional Analysis/RKHS and further learning).

### Misconceptions the lesson addresses

Every convex generator separates laws; a negative KL row means a negative total; a small TV implies a small KL; KL or JS are metrics; zero linear-mean gap means equal laws; any similarity is a valid kernel; a characteristic kernel guarantees small-sample power; the unbiased MMD² must be nonnegative and can be square-rooted; diagonal exclusion means deleting equal values; picking the best of several bandwidths and reporting its p-value is a valid test; a critic's training objective is a population lower bound; unconstrained network scores give W₁; matched marginals mean matched reconstructions; `gamma=sigma`.

## Checks run in this revision

- Programmes: 14 of 14 rerun in a scratch copy; outputs identical to their `.stdout.txt` files. No `__pycache__` under `public/`.
- Every new number in prose and the new drawings was computed by `check-new-numbers-r2.py` (in this folder): Pinsker .322857, Bretagnolle–Huber .433794 and .929873 (KL=2), Pinsker 1 at KL=2; Fenchel/DV values above; median pairwise distance 2.
- Projection: 29 displayed programme/output blocks equal their files.
- Production build into `dist-f-divergences` succeeded on the first assembled source and again on the final source. In between, builds were blocked for a while by another topic's in-progress file (`dynamical-systems-theory-chaos.jsx` importing a component not yet written), so inspection used a private dev server.
- Browser: see the browser section below.

## Browser and visual review

Production build `dist-f-divergences`, served on 127.0.0.1:5833 after checking the port was free; Edge through Playwright. Earlier inspection used a private dev server with file watching disabled (`vite.fdiv.mjs` in the session scratchpad), because other authors' parallel builds kept reloading a watching server.

- Capture of all 55 drawings at 1280 px, 390 px and 768 px with 200% root text: none missing, no page or console errors, page-level horizontal overflow 0 at every layout. Drawings that scroll inside their own region (always a wide exact-data table, with a hint shown only when it actually overflows): D29 at 1280; D07, D08, D29, D32, D38, D45, D50 at 390; 21 drawings at 768/200% (listed in `runtime-author-r2/capture-report.json`). No SVG scrolls.
- SVG label geometry check (`fdiv-label-bounds.cjs`): every SVG text box lies inside its figure and no two labels overlap, at all three layouts. The first run found 41 problems, almost all in the newly drawn D44–D55, which were fixed by moving long annotations into wrapped HTML keys.
- Interaction check (`fdiv-interact.cjs`), desktop and phone: 44/44 passed — ratio lab support removal (∞ forward KL, finite JS), invalid weight feedback and reset; event-rule toggle; keyboard slope edit; exact-zero atoms; invalid and valid sample-list edits; witness query; estimator edit and reset to U = −0.864664717; permutation inspection; keyboard critic offset (gap .148721, with D46 following and its a ≠ 1 note); Iris petal/mm/self-comparison/reset values 1.7166120981, 0 and 0.6622804839; no page errors.
- Rendered-text scan for joined words and numbers: none left (remaining hits are the code names `expm1` and `mmd2`). All 29 programme panels load their files when scrolled into view; the opening summary, prerequisites (in the shared compass) and route render; endings carry practice, further-learning, references and next roles; no process wording found.
- Screenshots opened and inspected: every desktop drawing D01–D55 at least once; phone D03, D13, D48, D55 and the phone Iris and critic labs; 768/200% D04, D52, D54. Retained subset: `runtime-author-r2/`.

Visual problems found by looking and fixed in this revision: over 60 missing spaces in drawing text (for example `ratio1`, `weights4/9 and5/9`, `isφ`); law colours used for non-law roles (generator curves and ratio points, Pinsker curves, pair and stage bars in D11, D12, D16, slope lines in D19, coefficient arrows in D27 and D30, bandwidth curves in D34, score points, block lines and the estimator bar); hyphen-minus in printed values; `5.55e-17` roundoff shown instead of 0; a table-scroll note printed under every table; the select control's accessible name including all of its options; D22 printing `(0−−2)`; D37 not marking the reused-index diagonal cells; D44's intercept lying outside its axis; D48's label running off the drawing; D52's low-contrast cells; Iris duplicate-count numerals overlapping, replaced by rings.

The colour rule is now stated to the learner in section 1: amber circles belong to P (or a sample drawn from P), cyan squares to Q, and violet or light lines draw everything else. Local exceptions keep their own explanation (D40 colours the current permutation group; D45 colours P-weighted rewards and Q-weighted penalties).

## Corrections after independent review (stage 5)

The independent review is [independent-review-r5.md](independent-review-r5.md): no material correctness errors; material findings R1, L1, L2, L3; minor C1–C4, L4–L8, R2–R4. The corrections were made in two sittings: the first author was stopped mid-way when the session ended (manuscript, converter, programmes and most drawing files had been edited), and a second author inspected that on-disk state, verified it and finished the remaining items. Each finding and its resolution:

| Finding | Resolution |
| --- | --- |
| R1 converter reuses the paragraph before a table as its caption | The manuscript now gives every table an explicit `Table: …` line; `convert-manuscript-r2.py` stops if a table has none, and stops if any sentence of eight or more words would be rendered twice (prose, list items and table captions). Rerunning the converter reproduces the current `DivergenceReadingLesson.jsx` byte for byte. |
| L1 visual-specification sentences reach learners | All nine sentences removed or rewritten as statements about the mathematics (rendered-text scan for "must not", "must refer", "secretly", "remains accessible", "silently", "masquerade", "immutable sample" is empty). |
| L2 "generators"/"critic" before definition in section 5 | The sentence now speaks of generative models whose samples lie on lower-dimensional sets and points forward to section 8; "critic" is not used before section 8. |
| L3 long phone labs with controls far from their drawing | D07 is now a static support-case figure; the live ratio lab is the new D56, with compact one-row weight editors directly under the law columns and the contribution bars directly below them (phone height 2,712 → about 1,430 px). D18 and D40 use the same compact editors. D40's typed "exact allocation index" box duplicated its slider and was removed; slider plus previous/next remain. |
| C1 NWJ unnamed; critic domain; α-family | Section 8 names the NWJ bound, states that the critic must take values where f* is finite with the TV example (critic in [−½,½]), and labels the D54 comparison "NWJ (Fenchel) versus Donsker–Varadhan". Section 2 names the α-divergence family and its KL, reverse-KL and Hellinger members. |
| C2 MINE "corrects" the bias | Now: MINE reduces the gradient bias with a moving-average denominator; the plug-in estimate stays biased. |
| C3 energy distance and FID conditions | Energy distance needs finite first moments and equals twice the squared MMD for the distance-induced kernel; FID is named as the Fréchet (2-Wasserstein) distance between fitted Gaussians with a link to Optimal Transport; KID's averaging over random subsets is stated. |
| C4 library-bridge pins | The docstring of `mmd-library-bridge.py` now names the stack actually run (NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2). |
| L4 W₁ re-derived without link | Linked to Optimal Transport's cumulative-gap formula, with the new contribution (constructing the attaining critic) marked and the φ symbol change noted. |
| L5 H clash, P≪Q, rate–distortion link | Section 2's table says H is the Hellinger distance, not the entropy H of the earlier lesson; P≪Q is defined in words where first used in the first pass; Rate–Distortion Theory is linked. |
| L6 colour wording | "Blue square" wording now says cyan; D04's chord uses a light neutral line, not Q's cyan. Violet (#baa4e8) is declared locally and matches Entropy; adding it to the shared `visual-vocabulary.md` is left to the coordinator (shared module file). |
| L7 helper shown five times | The helper is now one public module, `fdiv_comparisons.py`, shown once; `fdiv_events`, `fdiv_support`, `fdiv_variational`, `fdiv_weights` and `fdiv_stress` import it. All 14 output-bearing programmes reproduce their recorded output byte for byte after the change. |
| L8 lab wording slips | D35 refers to the earlier atom experiment; D34's control reads "Locality bandwidth σ" and the extra Gaussian-similarity button is gone; D28 prints a distance only for the Gaussian kernel; the prose says removing Q's support at A renormalises Q's other weights; D49 no longer refers to "each column below". |
| R2 table captions clipped at 768/200% | Captions render above the table, outside its scrolling region (checked on D40 at 768/200%). |
| R3 D17 label collision | δ₀ and δ₁ labels are offset away from the arc and legs (checked at 390 and 768/200%). |
| R4 D53 same-sample view | The axes keep one domain in every state, and in the same-sample state Q's smaller squares sit inside P's circles so both stay visible. |

Checks for the corrections (17 October 2026):

- Programmes: all 14 output-bearing programmes rerun in a scratch copy, outputs identical; no `__pycache__` under `public/`. `check-new-numbers-r2.py` passes.
- Converter rerun: output identical to the current lesson source (56 drawings, 30 programme panels).
- Fresh production build `dist-f-divergences` (built twice, after the last edit), served on 127.0.0.1:5833 after checking the port was free: all 56 figures visible at 1280, 390 and 768/200%; no page or console errors; page-level horizontal overflow 0. The only repeated sentences in rendered text are figure keys and scale lines shared by linked figures, not prose.
- States driven and screenshots opened: phone D56 default and Q-support removed (total ∞), phone D18, 768/200% D40 caption and phone D40 at allocation 2, 768/200% D17, desktop and phone D53 including the same-sample state. The server was stopped, the port confirmed free and the build directory deleted.

### Reviewer closure findings N1 and N2

The reviewer confirmed closure of every original finding and raised two new ones:

| Finding | Resolution |
| --- | --- |
| N1 (material) an invalid entry's error text squeezed into its quarter-width cell in `CompactEdits` (D56, D18, D40): broken mid-word at 768/200%, stretched inputs at 390 | `CompactEdits` now collects each field's error and shows it on its own full-width line below the grid. The input keeps `aria-invalid` and `aria-describedby` pointing at that line. The message names the field by its full label ("P weight at −3", not "−3"). Range messages print true minus signs (`numeric` in `divergence-reading-models.js`). |
| N2 (minor) the TV conjugate f*(s)=s on [−½,½], +∞ otherwise, holds only if f extends to all reals | Section 8 now states the conjugate on the lesson's domain t≥0, f*(s)=max(s,−½) for s≤½ and +∞ for s>½ (checked numerically). It explains that critic values below −½ cost the same as −½ but score less under P, so the critic can be restricted to [−½,½], where f*(s)=s. |

Rechecked on a fresh `dist-f-divergences` build served on 127.0.0.1:5833. In D56, D18 and D40 at 390 px and at 768 px with 200% text, typing an invalid entry gives:

- a full-width error line (350 px and 411 px, equal to the grid width), with no mid-word breaks;
- inputs of equal width (82 px and 91 px);
- `aria-describedby` resolving to the error;
- the error clearing on a valid entry.

The screenshots were opened. A full pass shows all 56 figures visible at all three layouts, with no page errors and no page overflow. The converter reran with its checks passing. The server was stopped, the port confirmed free and the build directory deleted.

## Open findings and limits

- Independent review findings, including N1 and N2, are resolved by the author as above; reviewer confirmation of N1 and N2 is pending.
- Several Lipschitz/observer, kernel and sampling figures from the private runtime are long (a figure plus its exact table and controls). They render correctly; a reviewer may judge some exact tables better collapsed or shortened.
- 21 drawings scroll inside an exact-data table at 768 px with 200% text. The page itself never scrolls sideways.
- Shared reader: no change was needed or made.
- Publication metadata: the topic entry's read time changed to `~120 min read + 3 h practice`; `src/learn/data/generated/navigation.js` and related generated files pick this up from the topic entry when the learning artifacts are regenerated (every build regenerates them).
- `DivergenceIpmLabs.jsx`, `divergence-ipm-examples.js` and `divergences-mechanism-program.js` are no longer used by the lesson but are still imported by `scripts/review-divergence-ipm-independent.mjs` and `scripts/verify-divergence-ipm-models.mjs`; they are kept for those historical verifiers.
- The rollback folder `original/revision-1/` is ignored by Git (the `/docs/teaching/**/original/` rule); Git HEAD holds the same bytes.
