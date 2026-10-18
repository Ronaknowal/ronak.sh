# Entropy, Cross-Entropy & KL Divergence — revision 4 (improve, full mode)

Started 17 October 2026 under the lesson-authoring skill as updated on 10 October 2026. This record owns revision 4's research, coverage map, visual decisions, author checks and continuation. Revision 3 records in this folder stay as history; its sources are copied with hashes to `original/revision-3/`.

## Starting state

Revision 3 was installed in the canonical site but never accepted: the normal Reader check (`normal-integration-information/normal-reader-r1.json`) timed out waiting for `[data-mechanism=E46]`. The topic was absent from `docs/teaching/deep-research-registry.json`, so this revision began with the full deep-dive pass.

**E46 diagnosis.** Not a lesson fault. The normal-reader script used the `data-mechanism` attribute that other math lessons put on their figures; Entropy figures only carried `data-entropy-drawing`. Revision 4's `Figure` now carries both, and E46 is visible at all three tested layouts.

## Research (deep-dive pass)

Canonical treatments read against the lesson, concept by concept:

- Cover & Thomas, *Elements of Information Theory*, ch. 2 (entropy, KL, Gibbs/information inequality, chain rule, concavity) and ch. 5 (Kraft, McMillan, Shannon/Huffman bounds, block coding).
- MacKay, *Information Theory, Inference, and Learning Algorithms* (free PDF, checked reachable 17 Oct 2026), ch. 2, 4, 5: guessing-game intuition for surprisal, typical sets, symbol codes.
- Polyanskiy & Wu, *Information Theory: From Coding to Learning* (free draft, reachable): measure-theoretic KL, absolute continuity, variational forms.
- MIT 6.441 ch. 1 and 6 (already cited); Shannon 1948.
- Library documentation fetched 17 Oct 2026: PyTorch 2.14 is the current `stable` target (stable URLs redirect to 2.14). `CrossEntropyLoss`: raw logits; class-index (`long`) or probability (`float`) targets; weighted mean divides by the sum of weights of non-ignored targets; `label_smoothing` mixes with uniform; probability targets are **not validated**. `KLDivLoss`: `input` is log-probabilities, `target` probabilities (or log with `log_target=True`), pointwise `target*(log target − input)`; default `reduction='mean'` "doesn't return the true KL divergence value"; `batchmean` matches the definition. SciPy `entropy` unchanged.
- Current practice (dated): Hinton, Vinyals & Dean 2015 (distillation by soft targets, arXiv 1503.02531); Ouyang et al. 2022 (per-sample KL penalty against the SFT reference, arXiv 2203.02155); Gao et al. 2020, The Pile (bits per UTF-8 byte for tokenizer-independent comparison, arXiv 2101.00027).

Seven questions per concept were answered in the existing revision-3 research (`research-r1.md`, `research-r2.md`) for surprisal, entropy, prefix codes, cross-entropy/KL, bounds and direction, conditioning, log loss, continuous units and maximum entropy. This pass rechecked them against the sources above and found them correct; the gaps found are listed below.

### Misconceptions and where the lesson meets them

| Misconception | Where corrected |
| --- | --- |
| Entropy is an attainable one-symbol length | §3 rounding and block coding; practice 1, 11 |
| Every KL term is nonnegative | §4 signed contributions; practice 2 |
| Clipping log 0 preserves the score | §4 support table; practice 4 |
| KL is symmetric / a metric | §5 direction and triangle failure; practice 12 |
| Marginal entropy is the ideal loss when features exist | §6 conditional entropy; practice 5 |
| `kl_div(P, Q)` computes KL(P‖Q); default reduction is the KL | **new** §7 "Deeper: KL as a training term" |
| Softmax-then-cross_entropy is fine | §7 tensor contract; practice 13 |
| Perplexities are comparable across tokenizers | §7 perplexity (now with bits per byte) |
| Differential entropy is coordinate-invariant | §8; practice 8 |
| Finite KL from empirical point masses to a density | §8 deeper |
| Every exponential tilt maximizes Shannon entropy | §9 base weights |

## Coverage map

**Present and correct (kept):** surprisal and units; entropy as weighted price; concavity; prefix codes, decoder, Kraft, H ≤ L < H+1, block rate; cross-entropy and KL with signed terms and support rules; Gibbs bound proof; strict propriety; uniform maximum; Kraft-gap decomposition; direction and triangle failure; JS divergence; infinite-entropy tail; conditional entropy, chain rule, OR counterexample; likelihood and sequence factorization; stable logits and underflow; PyTorch tensor contract; accuracy versus log loss; perplexity; penguin held-out evaluation; log-likelihood-ratio evidence; differential entropy, binning, invariant KL, Normal KL, empirical-versus-density; constrained maximum entropy with KL certificate and base measures.

**Missing or outdated (added in revision 4):**

- Name **Gibbs' inequality** at the KL bound (§5).
- **McMillan**: the Kraft bound holds for all uniquely decodable codes (§5 deeper).
- **h₂ was used before definition** in §6; now defined at the coin in §2.
- **Gradient of softmax cross-entropy**, Q − target (§7), with computed numbers; links to Loss Functions for training dynamics rather than duplicating it.
- **`label_smoothing`** as a soft target and the **weighted-mean denominator** (§7), from current docs.
- **KL as a training term** (§7 deeper): soft CE = H(P) + KL(P‖Q); distillation; `kl_div` argument order and `batchmean`; reverse-direction KL penalty in RLHF. New programme `entropy_kl_torch.py`.
- **Bits per byte** for tokenizer-independent comparison (§7 perplexity).
- Further learning: MacKay; technical references: Polyanskiy–Wu, KLDivLoss, Hinton et al., Ouyang et al., Gao et al.

**Deliberately excluded (with reason):**

- AEP/typical sets: pointed to through MacKay ch. 4; its natural home is Rate–Distortion's achievability argument. No lesson rewrite of that topic was authorized; recorded here for its author.
- Rényi/Tsallis entropies, f-divergence family, Pinsker: owned by *f-Divergences & IPMs*, already linked.
- Mutual information and data processing: next lesson, already bridged.
- Arithmetic/ANS coding: a compression-systems topic; the lesson states that framing and finite precision change real compressors.
- Temperature scaling in distillation (T² factor): owned by the LLM distillation lesson, linked.

## Presentation and visual decisions (visual specification for revision 4)

The 46 drawings were already real drawings (strips, trees, rulers, simplex, flow paths) in reading order; their teaching content is unchanged. Revision 4 changes:

- `Figure` drops the visible bold title, the "E01" mechanism chip and the top/bottom rules (card chrome; learner-visible process ids). The title becomes the figure's accessible name; each figure's lead sentence already names what to look at.
- Lab control rows lose their separating rule and sit directly under the visual.
- E30 (stable logits): controls reduced from up to eight (three score editors, shift, target type, target class or soft-target editor, extreme preset, reset) to one score-vector editor, the shift slider, the observed class and reset. The eight-column table that repeated the drawn flow paths was removed. Soft targets remain taught in E26, §7 prose and both PyTorch programmes; the extreme case remains E31's subject.
- E43–E45 slider label "Feasible-slice fraction — stage N" (author jargon) became "Position along the feasible slice, from its first endpoint (0) to its second (1)".
- Table scroll hints now appear only when a table actually overflows (previously printed under every table at every width).
- No new drawing for the gradient or KL-training additions: the gradient reuses E30's class paths in prose with computed values, and the KL programme's printed rows are the representation. Recorded reason: both are short algebraic consequences of figures already on the page.

## Text repairs

- 13 duplicated filename headings and 10 repeated "output is retained from its earlier verified execution" notes removed; environment notes reduced to dependencies only.
- About 70 missing spaces from the earlier projection fixed (`section6`, `MIT6.441`, `produce(…)`, `0and2`, `PalmerStationLTER`, …).
- A literal `<a id="information-library-py"></a>` string that rendered as text replaced by a real anchor, so the §4 link to the library programme works.
- Author/process language removed (failure mode 12): "executed in the retained verification", "assessed for fit; the entire recording has not been reviewed", "identify their actual SciPy 1.18.1 execution environment", "stage N".
- Cautions consolidated (failure mode 7): nine redundant hedges removed or turned into positive statements, e.g. the block-rate sentence now cites n=4 .550925.
- Table captions that repeated section headings replaced by descriptive captions.

## Failure-mode check (SKILL.md 1–15)

1 figure-before-walkthrough and no cards: chrome removed; order unchanged and correct. 2 terms before taught: h₂ fixed; new gradient and KL text use only §4–§7 terms. 3 basic object drawn: yes (strips, code tree, simplex). 4 lab controls: E30 reduced; others 1–4 controls. 5 dropped conditions: none removed; stability and support conditions retained. 6 colour meaning: A–D identity hues unchanged. 7 repeated cautions: consolidated. 8 claims without artifacts: see checks below. 9 labels at 390 / 768 @ 200%: checked for page overflow; selected images inspected. 10 frozen receipts: no old verifier rerun; new receipts under `runtime-author-r4/`. 11 duplicated bridges: changed sections reread. 12 author language: removed and browser-checked. 13 prose numbers: all new numbers computed (below). 14 stale build: checks wait for the new subsection's text before asserting. 15 text-box figures: none added.

## Author checks actually run (17 October 2026)

- **Native programmes.** All 13 existing programmes were rerun in a scratch copy with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and PyTorch 2.6.0+cu124. Every stdout matched the published `.stdout.txt` apart from line endings. The new `entropy_kl_torch.py` was run, and its values were checked independently in plain Python (row KLs .141113/.358298, batchmean .249705, mean .083235, gradient (.166813, −.082690, −.084124)). Its stdout file contains only stdout; PyTorch 2.6 also printed a deprecation warning about `reduction='mean'` to stderr. No `__pycache__` was written under `public/`.
- **Prose numbers added.** Softmax of (1000,998,996) gives Q=(.866813,.117310,.015876) and a gradient of (.866813,.117310,−.984124), which sums to zero. The n=4 block rate of .550925 comes from programme output.
- **Build.** `vite build --outDir dist-entropy` succeeded twice (before and after the final presentation fixes). The directory has since been removed.
- **Browser.** Edge via Playwright on a private preview at 127.0.0.1:5791, with no other listener on the port. Script: `runtime-author-r4/entropy-browser-r4.cjs`; results: `runtime-author-r4/browser-results.json`; 39/39 checks pass, with no page or console errors. Coverage: desktop 1280, phone 390, and 768 at 32 px root font. At each layout the run checked that the new subsection renders, that E46 is visible, that there is no literal anchor text, no visible mechanism ids, no process phrases and no page overflow, that all 46 figures are present without title banners, and that the new programme's source and output load. E30 was checked for its default, extreme, shift and observed-class states, its malformed draft and reset. E06 was checked with the keyboard slider, and 135 keyboard-focusable scroll regions were counted.
- **Images.** 138 figure screenshots were captured. Eight were opened and inspected; they are retained in `runtime-author-r4/`. The other 130 were captured but **not individually inspected** by the author.

## Open findings and limits

- At 768 px with 200% text, the E44 entropy plot is horizontally scrollable. The figure's minimum width is in rem, so it doubles at that size. This was already accepted in revision 3's review (ER2), but a reviewer should judge it.
- FlowPath values print a hyphen-minus (`-2`) rather than the true minus used in prose. This predates revision 4 and is cosmetic.
- PyTorch execution used 2.6. The lesson links the 2.14 documentation, whose `kl_div`/`cross_entropy` contracts match what 2.6 executed.
- No independent review yet. Author checks are not independent review.

## Correction pass after independent review (stage 5, 17 October 2026)

The review is in [independent-review-r4.md](independent-review-r4.md) and lists 19 findings. Two corrections to this record's earlier claims:

- **Drawing scroll at 768/200%.** At 768 px with 200% text, drawing-level horizontal scroll affected 27 of 46 figures, not "only E44". After this pass, 26 of 48 figures still scroll in that state: E02 E04 E07 E11 E15 E16 E17 E18 E19 E23 E24 E25 E27 E28 E33 E34 E47 E35 E37 E38 E39 E40 E41 E44 E45 E46. No figure scrolls at 1280 or 390, and page-level overflow is 0 at every layout. The cause is the deliberate rem-based minimum drawing width: SVG labels keep the reader's chosen text size instead of shrinking. The reference lesson behaves the same way (26 of 53).
- **Missing spaces.** About a dozen remained after the first repair, so "about 70 fixed" overstated the result.

| # | Resolution | Check |
| --- | --- | --- |
| 1 | The gradient sentence now says the target coordinate keeps a gradient near −1. Squared error after softmax multiplies by the Jacobian, which vanishes at saturation. | Reread; claim matches the reviewer's derivation |
| 2 | Binary entropy is **H₂(p)** throughout (§2, §6, practice 5), matching the E07/E28 labels and E06's axis "H₂(p), bits". h₂ stays base-2 differential entropy, and §8 states the convention: the subscript names the base in both. | grep: no h₂(p) binary uses remain |
| 3 | E34 now draws models A and B: ten correct-label bars, a dashed geometric mean, and reciprocal perplexities 1.807453 and 2.532164. It follows the perplexity definition and has its own walk-through. The pooled-sentence picture is a new figure, E47, placed at the token-pooling sentence with a walk-through (2.459603 against 1.859141). Practice 6 now uses different numbers: 2 tokens/1 nat and 6 tokens/9 nats, giving 3.490343 against 3.065205. | All values recomputed; desktop-E34 and E47 inspected |
| 4 | Denominator: class-index targets with weights divide by the summed weights; probability targets divide by N. | Matches the 2.14 docs |
| 5 | Now says "classic soft-target distillation", with a clause on on-policy reverse/mixed variants. Adds `log_target=True` and the advice to pass `reduction` explicitly. | Reread |
| 6 | Derivative line added. E30's return paths now show Q. A new drawing, E48, after the equation shows Q, T and signed Q−T bars. | desktop-E48 inspected; values (.866813, .117310, −.984124) |
| 7 | The shared normalizer is neutral (no class colour or shape). Class paths fit three per row on desktop. A full strip redraw of E30 was not done: E48 now supplies the quantitative bars. On phone the controls stay below the paths, per the lab rule that controls sit under their visual. | phone-E30 inspected |
| 8 | "Deeper: KL as a training term" moved to the end of §7, before the evidence branch, with a bridge sentence. | Order checked in source |
| 9 | E35 caption rewritten; "fixture" replaced by "example" (4 places); the §9 mean-editor bridge rewritten. | Browser process-phrase check passes |
| 10 | Interface notes moved from §9 prose into E45's caption. | Reread |
| 11 | Two leads before E44 merged into one. | Reread |
| 12 | The E19 lead names P=(.8,.2) and says why two outcomes make the loss a curve. | Reread |
| 13 | E09 status: realized length per symbol; fixed code "2 bits per symbol (N bits for this message)". | Source |
| 14 | The remaining joins fixed (16 edits). Check script `runtime-author-r4/check-prose-spacing.py`: its remaining hits are URLs and code only. | Script run |
| 15 | E27 row labels sit beside their rows; large cells are labelled with Y and joint mass, and contrast was fixed on the lower row. | desktop-E27 inspected |
| 16 | E05/E06 rectangles and curve use a smaller minimum width, so the E06 marker is visible at all layouts (browser check). Each figure prints at most one drawing-scroll hint, at its top. Remaining scroll is recorded above. | tablet-200-E06 inspected; per-figure hint check passes |
| 17 | Phone table minimum width is `min(22rem,100%)`, and the hint shows only for more than 8 px of overflow. | Browser check passes (0 false hints); phone-E22 inspected |
| 18 | Control rows now wrap inline (flex) instead of stacking one per row. Drafts already apply on Enter. | desktop-E27 shows the inline row |
| 19 | This section corrects the overstatements. | — |

Checks for this pass: one private build; Edge preview on 127.0.0.1:5791, with nothing listening on the port beforehand. 48/48 browser checks pass at 1280, 390 and 768/32 px root, with no page or console errors (`runtime-author-r4/correction/browser-results.json`). Seven correction screenshots were inspected and retained in `runtime-author-r4/correction/`. Programmes are unchanged, so the earlier native evidence still applies. The server was stopped and `dist-entropy` removed.

### Closure follow-up (N1, N2)

The reviewer closed 18 of 19 findings; the "Closure r4" section of the review has the detail.

**N1.** The finding-8 move had carried the heading "Confidence changes what accuracy cannot see" along with the KL block, leaving it empty above "Deeper: price differences…". It is now back immediately before "Give two models exactly the same ten binary test cases". §7 now reads: logits → stable calculation → gradient (E48) → underflow → PyTorch contract → *Confidence…* (E33, evaluation programme, perplexity, E34, E47) → *Score a small observed dataset* → *Deeper: KL as a training term*, whose "Return now from evaluation to training" bridge now follows evaluation → *Deeper: price differences…*. I reread §7 start to finish and also spaced three joined notations (`Σ_k e^`, `max_j z_j`, `8 ln .6`).

**N2.** E47 now labels sentence 1, with an amber bracket under its zero-loss token, and labels its vertical quantity as "token loss, nats".

The single-drawing scroll hint now reads "its labels" rather than "their labels".

**Checks.** One private build on 127.0.0.1:5791, with nothing listening on the port beforehand; script and results are in `runtime-author-r4/closure/`.

- 19/19 checks pass at 1280, 390 and 768/32 px root, with no page or console errors.
- The §7 heading order matches the intended order, and no heading is directly followed by another.
- Every in-page anchor resolves, and §7's index link `#7-compute-and-interpret-log-loss` resolves. The shared index lists H2 sections only; H3 subsections carry no ids, as before.
- Page overflow is 0 at every layout.

All six closure screenshots were opened: the §7 heading area and E47 at each layout. E47 scrolls inside the drawing at 768/200%, with its single hint, as already recorded. The server was stopped and `dist-entropy` removed.

## Next action

Reviewer confirmation of N1/N2 against the corrected source. Then the coordinator owns normal integration and the ledger implementation closure.
