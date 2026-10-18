# Mutual Information & Information Bottleneck — revision 5 (improve, full mode)

Started 17 October 2026 under the lesson-authoring skill as updated on 10 October 2026. This record owns revision 5's research, coverage map, design, visual decisions, author checks and continuation. Revision 4 and earlier records in this folder remain history. Revision-4 topic-owned sources are copied with hashes to `original/revision-4/` (local rollback; the folder is matched by `.gitignore` line 70, as for Entropy).

## Starting state

Revision 4's content and runtime were installed in the canonical site with private reviews, but normal acceptance was never completed (`normal-integration-information/`). The topic was absent from `docs/teaching/deep-research-registry.json`, so this revision began with the full deep-dive pass. The directly preceding lesson, Entropy, was accepted as revision 4 on 17 October 2026; its notation is now binding here: binary entropy is **H₂(p)**, and h₂ is reserved for base-2 differential entropy.

### Assessment of the revision-4 lesson (whole reading path)

The mathematics and programmes were sound and carefully conditioned. The weaknesses were in representation and continuity:

1. **The basic object was never drawn (failure mode 3, 15).** Every joint law (§1–§4, §9) appeared as an HTML number table. Other "figures" were one-dimensional strips, tick rulers, centred lines of text ("Operation"), definition lists and flow diagrams whose nodes were labelled L0/R0 with the real names listed separately below. Figures M37, M38, M49, M50 and M51 were sentences in labelled boxes joined by curves. The field's canonical pictures were absent: the joint law as an area (mosaic) with its product-law reference, the two-variable information diagram, the channel diagram with crossed edges, the Markov chain Y–X–Z, a computation graph for the variational objective.
2. **Labs carried too many controls (failure mode 4).** The joint lab had a preset selector, two sliders, a row selector and a pair selector; the finite-update lab had five controls plus three buttons; the sampling lab five controls including a typed seed; the variational lab three sliders plus three buttons.
3. **Duplication of Entropy §6.** The 90%-agreement context bit, the (.675,.075;.125,.125) unequal-weighting error and the OR counterexample were re-taught at length although Entropy §6 already teaches all three; the chain rule H(X,Y)=H(X)+H(Y|X) was taught there and never reused here.
4. **Projection artefacts and author language (failure modes 11, 12).** 19 "File:"/"Output:" lines duplicated the code block's own filename; missing spaces (`section8`, `mass1/3`, `label0`, `is1−h₂`, `entropy1.365957321`, `beta2`, `An8×8`…); process wording reached learners ("this compact file does not independently calculate…", "preserved example", "fixture", "the explanatory zero-noise sentence appears here in prose rather than being printed…", "Its output belongs to the original finite 40-step run").
5. **Binary entropy written h₂** throughout, conflicting with the accepted Entropy convention.
6. **Cautions repeated** after many results (failure mode 7), e.g. three separate "not a certificate / not a proof of global optimum" sentences in §5–§6, and repeated "does not establish" lists in §7–§9.

## Research (deep-dive pass)

Canonical treatments read against the lesson, concept by concept:

- Cover & Thomas, *Elements of Information Theory*, 2nd ed., ch. 2 (joint/conditional entropy, MI, chain rules, the information diagram Fig. 2.2, data processing, sufficient statistics, Fano) and ch. 7 (channel capacity, BSC capacity 1−H₂(p), noisy-channel coding theorem).
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 8 (dependent random variables; the information-diagram bars; the warning that three-variable Venn diagrams mislead) and ch. 9–10 (channels, capacity).
- Polyanskiy & Wu, *Information Theory: From Coding to Learning* (2024), ch. 3 (MI as KL from the product law, measure-theoretic definition, infinite MI, data processing, variational characterizations).
- MIT 6.441 notes, ch. 2 (already cited).
- Original papers: Shannon 1948 (capacity); Tishby, Pereira & Bialek 1999 (IB, self-consistent equations); Alemi et al. 2017 (VIB bounds); Belghazi et al. 2018 (MINE); Oord, Li & Vinyals 2018 (CPC/InfoNCE); Poole et al. 2019 (variational bounds, log K ceiling); McAllester & Stratos 2020 (distribution-free limitation); Kraskov, Stögbauer & Grassberger 2004 (k-NN estimator); Ross 2014 (discrete–continuous MI); Williams & Beer 2010 (partial information decomposition).
- Current-practice debate (dated): Shwartz-Ziv & Tishby 2017 claimed a "compression phase"; Saxe et al., ICLR 2018 (OpenReview ry_WPG-A-) found compression depends on double-sided saturating activations and binning, not a general property, and not causally tied to generalization; Goldfeld et al., ICML 2019 (PMLR 97:2299–2308, fetched 17 Oct 2026) showed MI in deterministic networks is vacuous and binning estimates measure clustering.
- Library documentation fetched 17 Oct 2026 (scikit-learn 1.9.1 is the current stable page): `mutual_info_score(labels_true, labels_pred, *, contingency=None)` accepts a count contingency, returns nats; `mutual_info_classif(X, y, *, discrete_features='auto', n_neighbors=3, copy=True, random_state=None, n_jobs=None)` uses Kraskov/Ross k-NN estimators for continuous features, adds small noise to continuous variables to break ties (controlled by `random_state`), treats `'auto'` as False for dense X, returns nats, and **replaces negative estimates by zero**. SciPy `chi2_contingency(..., lambda_="log-likelihood")` computes the G statistic.

Seven-question answers per concept (problem, mechanism, why, failure, alternatives, implementation differences, current direction) were answered in revision-3/4 research (`research-r1.md`, `design-r2.md`) for MI, PMI, conditional MI, data processing, Fano, IB, the IB iteration, VIB, continuous MI and estimation. This pass rechecked them against the sources above. It adds answers for the concepts below that were missing.

New calculations checked while researching (system Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2):

- G statistic: for counts [[30,10],[10,30]], `chi2_contingency(..., correction=False, lambda_="log-likelihood")` gives G=20.929926, equal to 2N·Î = 2·80·.130812036 nats.
- Plug-in bias under independence, 4000 simulated tables each: mean Î = .0052 nats (2×2, N=100; approximation (A−1)(B−1)/2N = .005), .0476 (4×4, N=100; .045), .0123 (8×8, N=2000; .01225), but .2955 (8×8, N=100; .245) — the approximation itself needs adequate counts per cell.

### Misconceptions and where the lesson meets them

| Misconception | Where corrected |
| --- | --- |
| MI is the accuracy of a classifier | §1 inverted channel; §4 Fano |
| An observation always reduces uncertainty | §1 recall of Entropy's OR case |
| Zero correlation means no information | §3 Y=X² |
| Feature MIs add up to the pair's MI | §3 XOR; practice 5 |
| Conditioning always lowers MI / a three-circle Venn diagram works | §3 XOR vs common bit, interaction information |
| Processing (feature engineering) can create information | §4 data processing |
| A negative PMI makes MI negative | §2 |
| MI measures causation | §1, §3 |
| Plug-in MI > 0 shows dependence; ≈0 shows independence | §9 bias, shuffles, G test |
| A deterministic layer's "MI" is a meaningful finite number | §8 deeper: information-plane debate |
| An InfoNCE loss value is the MI | §9 critic objectives |
| A bigger normalized MI always means a better clustering | §9 API paragraph (chance adjustment) |

## Coverage map

**Present and correct (kept):** conditional entropy weighting; MI definition; PMI with signed terms; KL-from-product form; symmetry and bounds; I(X;X)=H(X); support/underflow rules; nonlinear dependence; deterministic groupings and sufficiency; XOR synergy; conditional MI and chain rule; common-bit counterexample; randomized encoders and the Markov condition; data processing with its exact gap; leakage by changed factorization; Bayes decoder and Fano; signal/nuisance; rate and relevance; the IB objective and its β convention; trivial regime β≤1; finite IB iteration, decoder normalization, Gibbs row update and stable log weights; free-energy derivation and block-descent guarantee; nonconvexity and the symmetric stationary start; array shapes; SciPy constrained row comparison; variational rate and relevance bounds; objective gap; λ=1/β; Gaussian VIB step with stable logits and autograd comparison; marginal versus conditional independence for privacy; continuous MI, Gaussian channel, unit invariance, singular law and infinite MI; plug-in estimation, shuffle diagnostic, unique-ID trap, train-only selection, scikit-learn routes, penguin coarsening and year-weighted conditional MI; InfoNCE sampling law and log K ceiling; DV/MINE rare-event sensitivity; distribution-free limitation; all 16 exercises.

**Missing or outdated (added in revision 5):**

- **Joint entropy and the two-variable information diagram** (§2): I = H(X)+H(Y)−H(X,Y), reusing Entropy §6's chain rule; the canonical aligned-bar picture.
- **Channel view and capacity** (§2 deeper): C = max over input laws of I(X;Y); the binary symmetric channel's capacity 1−H₂(ε) at a fair input, read off the §1 lab; the coding theorem stated with its meaning; Rate–Distortion named as its counterpart.
- **Information gain** in decision trees is MI on a node's training law (§1, link to Decision Trees).
- **Interaction information** and its sign (§3): +1 bit for XOR, −1 bit for the common bit; partial information decomposition as the research direction (Williams & Beer 2010).
- **G test** (§9 deeper): G = 2N·Î in nats, its χ² reference with (A−1)(B−1) degrees of freedom, the bias approximation and where it fails. New programme `mi_gtest.py`.
- **Estimator names and defaults** (§9): Kraskov/Ross k-NN with `n_neighbors=3`, added tie-breaking noise, negative estimates clipped to zero; normalized versus chance-adjusted MI for clustering (link to Clustering Evaluation).
- **Information-plane debate** (§8 deeper, dated): Shwartz-Ziv & Tishby 2017, Saxe et al. 2018, Goldfeld et al. 2019.
- Further learning: MacKay ch. 8; Kraskov et al. 2004; Saxe et al. 2018.

**Deliberately excluded (with reason):**

- Total correlation and multivariate information measures beyond interaction information: specialist; noted as further reading.
- Proof of the noisy-channel coding theorem, typical sets: Rate–Distortion owns the operational coding argument (Entropy's record routes AEP there).
- Mutual information for feature selection algorithms (mRMR, CMIM): owned by Feature Selection & Importance, already linked.
- Contrastive training (augmentations, temperature, SimCLR/CLIP): owned by the contrastive-learning lesson; the topic note for it remains.
- Deep-network IB training recipes beyond one VIB step: Variational Inference and the deep-learning modules.

## Design: reading flow and figures

The section order and all numbered exercises are kept. Each figure is redrawn from its teaching job. A shared topic-owned drawing kit (`InformationDrawingKit.jsx`) supplies five drawings, all sized from the measured container width and root font so labels keep the reader's text size:

- **Mosaic** — the joint law as a unit area. Rows have height p(x); each row is split by p(y|x); cell area is p(x,y). Y keeps its identity hue everywhere (Y0 amber, Y1 blue, Y2 lavender), with names written in or beside the cells. A dashed vertical line marks p(Y=0): under independence every row would split exactly there.
- **InfoBars** — the two-variable information diagram as aligned bars on one bit scale: H(X) from the left, H(Y) from the right, H(X,Y) spanning both, the overlap I(X;Y).
- **Graph** — named nodes in reflowing HTML columns, joined by measured SVG curves with probability labels. It replaces the L0/R0 Flow everywhere (channels, groupings, encoders, the Markov chain, Fano trees, computation graphs, candidate sets).
- **Bars/Stack** — horizontal bars and stacked decompositions on declared common scales (chain-rule orders, rate and relevance, free energy, variational gaps).
- **CellGrid** — arrays as cell grids with axis names and sizes, for the shape walk-through.

Labs, with their one question each:

| Lab | Question | Controls |
| --- | --- | --- |
| §1 joint law (M03) | How does weighting each row's remaining uncertainty give H(Y|X), and MI the gap? | P(X=1), P(Y=1|X=0), P(Y=1|X=1), reset |
| §3 XOR (M12) | Which grouping of the same law reveals the label? | revealed feature, reset |
| §4 processing (M16) | How much of the label information survives a second noisy channel? | label error, encoder error, reset |
| §5 plane (M25) | How does β price fixed (R,T) points? | encoder, β, (noise only for the noisy encoder), reset |
| §6 iteration (M31) | What does one complete update change? | update index, β, reset |
| §7 bounds (M35) | How do auxiliary choices move the bounds while true values stay fixed? | reference P(Z=1), decoder error, reset |
| §8 Gaussian (M41/M42) | How does noise set information; why do units not? | σ slider (M41), σ and unit scale (M42), reset |
| §9 sampling (M44/M45) | What does a finite independent sample show? | categories, observations, new sample (M44); shuffle index (M45), reset |
| §9 penguins (M48) | What does coarsening lose; what does year selection change? | island grouping, year, reset |

Removed figure: M04 (the OR partition is Entropy's E28; MI now refers back by name and gives the information value). New figures: M53 (information diagram, §2), M54 (capacity curve, §2 deeper), M55 (G-test reference, §9 deeper). M08's term table is replaced by M53's role and a short derivation; its boundary rules move to prose.

Colour meanings (math visual vocabulary): Y identity hues amber/blue/lavender; codewords Z0 lavender circle, Z1 coral diamond (kept from revision 4); amber outline for the selected object; dashed lines for the product/independent reference and comparisons; neutral for fixed reference objects. Information quantities: H(Y|X) and remaining uncertainty neutral grey; I(X;Y) lavender; lost information coral.

## What changed in the lesson text

- §1 now opens from Entropy §6 by name and link and no longer re-teaches its weighting error or OR example: the unequal rows become a lab setting with new values (H(Y)=.721928, MI=.120181), and the OR case is recalled with its information value. Information gain in decision trees is named as the same quantity.
- §2 adds joint entropy, I = H(X)+H(Y)−H(X,Y) via Entropy's chain rule, the information diagram (M53) and the deeper channel-capacity block (M54).
- §3 adds interaction information (+1/−1 bit) and its consequence for three-variable Venn diagrams, with partial information decomposition as research.
- §6 numbers stated for the first time in prose: distortions .126510 / .716453 nats (input 00 against Z0/Z1); free-energy parts −.113492, 1.593013, .273732, .060124, total 1.813378 bits.
- §7 states the variational lab's matched starting point and the M36 gap values (−.241689, .267168; .321928 + 3 × .062309).
- §8 adds the deeper information-plane block.
- §9 states the lab's first-sample values (.068262 bits for 4 × 4, N=100; .460927 for 8 × 8), adds estimator names and defaults, clipping, normalized versus adjusted MI, the G-test block with `mi_gtest.py`, and a fully worked declared InfoNCE example (scores 6, 1, 2, 1; loss .736966 bits; bound 1.263034) and rare-event DV example (2.474132, log .905889, miss probability .605006).
- Process wording, duplicated filename lines, missing spaces and h₂ for binary entropy were removed throughout; exercises 2, 5 and 14 were adjusted (A OR B naming, the interaction value, the G statistic).
- Removed figure M04 (Entropy's E28 owns it) and M08's term table; legacy unreferenced files `MutualInformationLabs.jsx`, `mutual-information-labs.css`, `mutual-information-examples.js` and `mutual-information-mechanism-program.js` remain untouched (they were already unimported before this revision) and are candidates for a separate cleanup.

Learner-facing title, ID, route and section numbering are unchanged; read time is now "~115 min read + 3 h practice".

## Failure-mode check (SKILL.md 1–15)

1 Figures sit after a one-line lead and before their walk-through; no card chrome (Figure has no title or frame). 2 New terms (joint entropy, capacity, interaction information, G statistic) are defined where first used; no lab control precedes its idea. 3 The joint law is drawn as a mosaic at first use and reused throughout; channels, the Markov chain, encoders, Fano trees and computation graphs are drawn as graphs. 4 Labs reduced as tabled above (largest is three sliders plus reset). 5 Conditions kept: support and absolute continuity, Markov premise, positive-start iteration, sampling experiment for InfoNCE, adequate counts for the χ² reference. 6 Y identity hues and codeword hues are stable across views; encoder identities in §5 use their own labelled shapes (they are a different entity type, as in revision 4); gradient signs use lavender/coral rather than the label hues. 7 Hedging phrases: 8 across 218 paragraphs (`scan.py`). 8 Every claim below has an artifact in `runtime-author-r5/`. 9 All 53 figures captured at 1280, 390 and 768 with 32 px root; see below. 10 No older verifier was rerun; new receipts only. 11 Every changed section was reread after editing; no duplicated bridges found. 12 Author/process phrases scanned (`scan.py`); "from-scratch programme" is the only remaining use of "scratch". 13 Every new number was computed from the lesson's model code (`numbers.mjs`) or programme output; one guessed pair of distortion values (.207/.632) was caught this way and replaced by the computed .126510/.716453. 14 Checks ran against a fresh private production build whose new figures (M53–M55) do not exist in the old lesson; no other listener held the port. 15 No text-box figures remain: M37, M38, M49, M50 and M51 are now a computation graph, backward-path graph and gradient bars, a candidate graph with score bars, a bound scale, and an expectation bar.

## Author checks actually run (17 October 2026)

- **Native programmes.** All 15 output-bearing programmes were rerun in a scratch copy with system Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2 and PyTorch 2.6.0+cu124: every stdout matches its published `.stdout.txt` apart from a trailing newline. `practice-solutions.py` imports cleanly and exposes its six helpers. The new `mi_gtest.py` was written for this revision and its output saved: G = 2N·MI = 20.929926, p ≈ 4.76 × 10⁻⁶, and simulated bias means .005188/.047176/.294185/.012344 nats against approximations .005/.045/.245/.01225. No `__pycache__` under `public/`.
- **Model numbers.** `runtime-author-r5/numbers.mjs` imports the lesson's own model modules and prints every value the new figures and prose state (information diagram, unequal rows, capacity points, free energy, 40-update results, variational gaps and lab ranges, sample MIs, critic examples). The lab ranges were chosen from it: U ≤ 1.015037 and −.178462 ≤ L ≤ .173254 for the allowed controls, inside the fixed plot window.
- **Build.** `vite build --outDir dist-mutual-information` succeeded (final build after the last CSS change); the directory was removed afterwards. Building regenerates `src/learn/data/generated/navigation.js`, which now carries the new read time; the file was already modified in the working tree and the change is the deterministic generator output.
- **Browser (Edge via Playwright, private preview on 127.0.0.1:5831).** `shoot.cjs` captured all 53 figures at 1280, 390 and 768 px with 32 px root text: page overflow 0 and no page or console errors at every layout (`*-report.json`). Internal horizontal scroll occurs only inside data tables (M25, M48 at 390; M25, M29, M31, M38, M45, M48 at 768/200%). `labs.cjs` drove every lab through its real controls — sliders by keyboard (Home/ArrowRight), selects and buttons — and checked the live readouts against computed values: 26/26 checks pass at each of 1280, 390 and 768/200% (`labs-*.json`).
- **Images inspected.** All 53 desktop figures were opened during development (most individually, ten through one contact sheet), then phone and 768/200% sets through contact sheets, with individual inspection of M03, M17, M21, M38, M44, M47, M48 and the narrow graph figures (M15, M19, M23, M27, M37, M47), plus the lab states M03 (unequal, inverted, empty row), M35 mismatched, M42 at scale 10, M44 eight categories and M48 2009 grouped. Defects found and fixed this way: clipped profile at 768/200%, overlapping independence labels, repeated mid-word breaks in code-name nodes, negative SVG widths at first measure, crossing edge labels in channel and Fano trees, low-contrast guess outlines, overflowing cell numbers, missing equation scrolling (an import removed with an unused component had supplied it), and a duplicated-colour codeword. Seventeen representative images are retained in `runtime-author-r5/images/`; the rest were disposable.

## Open findings and limits

- The sticky reader header overlaps the top of some element screenshots; this is a capture artefact of scrolling figures into view, not page content.
- Encoder identities in §5 reuse amber and blue (also the Y0/Y1 hues) with distinct shapes and written names, inherited from revision 4; a reviewer should judge whether this needs a separate palette.
- scikit-learn executed locally is 1.7.2; the lesson's API statements were checked against the 1.9.1 documentation, whose signatures and behaviour match what ran.
- No independent review yet. Author checks are not independent review.

## Correction round after independent review (17 October 2026)

The [independent review](independent-review-r5.md) found 3 material and 14 minor findings and no material correctness error. The author agent that began these corrections was stopped by a session interruption. A replacement author resumed from the files on disk and checked every finding against the current source, without relying on memory of what had been edited. Several corrections were already present; the rest were made in this round.

| # | Finding | Resolution | Check |
| --- | --- | --- | --- |
| 1 | M27/M37 broke at 768/200% | `Graph` now takes a node sub-label as an explicit list of unbroken lines, and its width estimate counts every column's widest node. In a scroll region, columns size to their content. M37 is restructured so each layer fits 12.8 rem (μ and σ carry their formulas as sub-lines; ε sits between them) and no edge skips a layer: the prediction graph has λ·KL as its own node with the ×λ edge, and Y is named on the CE node. M27's arithmetic splits at "=" onto two lines. | Every graph at three layouts (`graphmodes.cjs`): 0 overlapping nodes and 0 wrapped labels. M37 at 768/200% is vertical with no scroll. M27 at 768/200% needs about 15 rem against 12.8 available, so it stays in a labelled sideways-scroll region with every label intact. This is the only material residue and is recorded honestly. |
| 1 | Author record claimed 768/200% graph inspection | The earlier claim was inaccurate; this round inspected tablet200 M27 and M37 individually. | Screenshots below. |
| 2 | M38 KL edge behind ℓ and z | λ·KL is its own last column, so its edges to μ and d are short and separate; both arrowheads reach μ. | desktop and phone M38 inspected. |
| 3 | M03 area rule failed in the unequal state | The prose at the unequal-rows step now says the X1 bar sticks out, coloured coral, and gives MI = .189699 − .069518 = .120181. The drawing shades the lavender gap and coral excess, and the caption names both. | M03 unequal state inspected at three layouts; readout .120181. |
| 4 | Interaction sign and Venn sentence | Both conventions are named; co-information is the Venn centre and is −1 bit for XOR, a negative area. | Text reread. |
| 5 | h vs h₂ | Base-2 statements use h₂ and cite Entropy section 8; the generic identity keeps h. | grep. |
| 6 | "both theorems" | Names the channel-coding and rate–distortion theorems. | Text. |
| 7 | Information-plane balance | Preprint status and the authors' dispute in the review discussion added. | Text. |
| 8 | Colour overloads | Sentence before M24 says the colours and shapes in the next three figures name encoders. M21's H(Y\|Z) is neutral. The lavender/coral reuse in M16 and M24–M25 is covered by that sentence and the written names. | M21, M24 inspected. |
| 9 | Strip vs kit palette | Strip imports `codeColors`. | Source. |
| 10 | M13 promised stacked bars | One row stacks I(B;Y) + I(A;Y\|B) with total 1, beside the dashed pair row. | Source. |
| 11 | M32/M36 axis ends | Round ticks; J and F totals written on the rows. | Source. |
| 12 | M55 small cases | Plotted as simulated ÷ approximation with each ratio written and a dashed ratio-1 line. | Source. |
| 13 | Narrow bars lose values | A last segment that cannot hold its text is labelled outside the bar (M24 noisy-S T .173254; M38 ∂/∂a and ∂/∂u at 390 inspected). In M16 at 390 px the "kept" segment is not last; its value .173254 is stated in the readout directly below and named in the key, so no extra label is added. | phone M16, M38; desktop M24. |
| 14 | Mixed number formats | Strip and Table now receive `short`-formatted values; no figure calls `number()`. | grep. |
| 15 | M03 boundary overprint | Zero-width segments get their own label line, and the axis "0" is suppressed when the reference would collide. | M03 at P(X=1)=0 inspected. |
| 16 | M41 at σ=0 | The zero-noise sentence uses the current variable (Z or Z′). | Source. |
| 17 | Smaller points | M54 marks .104818 and .236114. M25's points carry text labels, and noisy S was nudged right of "constant". Dashed key swatches have a tinted fill and 2 px border. M34 and SlabStack titles, including the front/behind names, moved into reflowing HTML above the drawing, so they no longer clip at 768/200% or cross back-slab edges. The M44 X0 row label uses a smaller size at 8 categories, N=20. M18 remains a deliberate recall of M11; its label laws stay as node sub-labels. | M25, M34, M44 inspected. |

Checks run in this round: `vite build --outDir dist-mutual-information` (three rebuilds, all succeeded). Private preview on 127.0.0.1:5831 after confirming the port was free. Edge/Playwright captures of 21 figures at 1280, 390 and 768/200%, with page overflow 0 and no page or console errors at every layout. Lab states: M03 unequal and boundary, and M44 at 8 categories with N=20 on a phone. The graph-mode/overlap/wrap scan covered all 29 graphs at three layouts. Generated files were byte-identical after the builds, and the server was stopped and its port confirmed free. Images individually opened: tablet200 M27 and M37 (before and after), desktop M37, M38, M24, M25, M19, M03 unequal and boundary, phone M38, M16 and M44, and tablet200 M34. No new numbers were introduced in this round; the stated values are those the reviewer recomputed. No programme changed.

## Second correction round after reviewer closure (17 October 2026)

The reviewer's closure did not accept the first round. M27's codewords were off-screen at 768/200%. New finding N1: the first-round Graph change made nine figures scroll sideways and hid key nodes. N2: zero-value labels overprinted row names. N3: outside-bar labels clipped and lost minus signs. All four are now resolved.

- **Graph layout (N1, M27).** A graph is drawn left to right only when its columns fit by estimate and by measurement; otherwise it is drawn top to bottom. In that layout a layer too wide for one line wraps onto several rows instead of scrolling. Nodes stack their label and sub-lines vertically, so a node is only as wide as its widest line. Edges keep their S-curve unless it would pass through another node. Such an edge leaves into the gap after its node and runs along a free channel. It then arrives at the target from the side, at mid-height, so it cannot be read as coming from the node above. If a sibling stands in the way, it arrives from the front through the gap before the target instead. A sideways scroll region remains only for a vertical layout whose measured width still exceeds the box; none of the 29 graphs needs one.
- **Figure-specific changes.**
  - M21, M41, M43, M49 and M52 move long node text into sub-lines, so each layer fits on one row at 12.8 rem.
  - M27 is drawn as bars on one scale when its box is narrower than 22 rem: each input's .25 splits into lavender and coral masses, and the two "collects" rows give Z0 .475 and Z1 .525. The prose before and after M27 no longer says "graph" or "edge".
  - M47 is drawn as two separate chains ending in the same .130812-nats node when its box is narrower than 26 rem.
- **Stacks (N2, N3).**
  - Each row has a note line under its bar for every zero value and for any total or end label that has no room beside the bar. Note lines wrap to the drawing width.
  - Ticks closer than 2.4 rem are dropped, and a middle tick yields to the end-anchored final tick with its unit.
  - M55's row names are the table sizes alone; the simulated and approximate values are the row's note.
- **Automated check.** `runtime-author-r5/check-drawing-layout.cjs` runs at 1280, 390 and 768/200% and reports:
  - any graph that scrolls;
  - any node outside its visible box;
  - any edge passing through a node other than its ends;
  - any edge label covering a node or leaving the box;
  - any bar-chart label leaving its drawing or overlapping another;
  - page overflow and console errors.

  Final run: no problem at any layout, with 29 graphs and 20–21 bar charts per layout (`runtime-author-r5/drawing-layout-report.json`).
- **Inspected images** (in `runtime-author-r5/correction/`):
  - a 768/200% sheet of M21, M41, M43, M46, M47, M49 and M52;
  - M27 at all three layouts;
  - M47 on a phone;
  - M13, M36, M32 and M55 at all three layouts;
  - M03 in its P(X=1)=0 boundary state at all three layouts;
  - a desktop regression sheet of M05, M15, M16, M19, M21 and M23;
  - M37 and M38.
- **Housekeeping.** Builds were to `dist-mutual-information` on 127.0.0.1:5831, and generated files were byte-identical afterwards. No number, programme or teaching claim changed in this round apart from the M27 wording.

## Next action

Reviewer closure of the second correction round, then coordinator integration. The earlier stage-4 note follows for history: independent review of revision 5 (stage 4). Reviewer reading list: this record; `InformationReadingLesson.jsx` (whole lesson; especially §1–§2 rewrites, §2 capacity block, §3 interaction information, §8 information-plane block, §9 estimator, G-test and critic paragraphs); `InformationDrawingKit.jsx` (Mosaic, InfoBars, Stacks, Graph, CellGrid, SlabStack); the four figure files; `public/learn-assets/mutual-information/mi_gtest.py`; the evidence in `runtime-author-r5/`.
