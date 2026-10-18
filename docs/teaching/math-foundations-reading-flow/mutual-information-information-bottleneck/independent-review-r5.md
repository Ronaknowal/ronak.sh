# Mutual Information & Information Bottleneck — independent review of revision 5

Reviewer: independent agent (stage 4), 17 October 2026. Read-only on lesson source. I did not author this revision.

## Source reviewed

| File | MD5 |
| --- | --- |
| `src/learn/components/lesson-labs/InformationReadingLesson.jsx` | 684306693a70acf91792cc8564e01c00 |
| `src/learn/components/lesson-labs/InformationDrawingKit.jsx` (untracked) | bc98a9748927190c871bf775e429c6b6 |
| `src/learn/components/lesson-labs/InformationFiniteDrawings.jsx` | dc958c6348fa8b3e759228803485098c |
| `src/learn/components/lesson-labs/InformationBottleneckDrawings.jsx` | 381832d51a9f1be3cbc92878a52b4b5c |
| `src/learn/components/lesson-labs/InformationVariationalDrawings.jsx` | 4755a8639e28df54ee4fedff303fe608 |
| `src/learn/components/lesson-labs/InformationEstimationDrawings.jsx` | 171d5473d0744981b45fd0003a19738c |
| `src/learn/components/lesson-labs/InformationReadingPrimitives.jsx` | a74020d933097771bacc6faf9e193e85 |
| `public/learn-assets/mutual-information/mi_gtest.py` | ac979c6e50b4136142ce1454e201aa93 |

Also read: the topic entry file, `InformationReadingDrawings.jsx`, `InformationReadingState.jsx`, `information-reading-models.js`, every programme and stdout under `public/learn-assets/mutual-information/`, the author record `reading-flow-revision.md` and `runtime-author-r5/`. Line numbers below refer to `InformationReadingLesson.jsx` unless another file is named.

## What I ran

- **Programmes.** All 16 output-bearing programmes, rerun from a scratch copy (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2, PyTorch present). Every stdout matches its published file. `practice-solutions.py` imports and exposes `checked_information`, `conditional_information`, `gibbs_row`, `bayes_error`, `paired_counts`, `entropy`.
- **Independent recomputation** (`scratchpad/mi-review/check.py`, my own NumPy code, not the lesson's helpers) of the prose numbers: H₂(.2), H₂(.1), H₂(.26) and the DPI loss .357751; the unequal rows (.721928, .601747, .120181); capacity points .104818/.236114/.278072; PMI ±; the A OR B values; H₂(1/3) and .251629; the §6 codeword masses, decoder, distortions .126510/.716453, R/T/J at t=0 and the free-energy parts −.113492/1.593013/.273732/.060124 (total 1.813378); the Gibbs row 4/7; the M36 rate gap .321928; Fano 1.442774; the InfoNCE, rare-event and Gaussian values; practice 1, 8 and 10; G p-value 4.76×10⁻⁶. All agree to the stated precision.
- **Lab samples** from the lesson's `sampledInformation` (node): first samples .068262 (4×4, N=100) and .460927 (8×8, N=100) match; 8×8 at N=2000 gives .011989, so "shrinks towards zero" holds.
- **Build and browser.** `vite build --outDir dist-mi-review`: success. Generated files under `src/learn/data/generated/` were unchanged by my build (hashes compared). Served with `vite preview` on 127.0.0.1:5845 after confirming no listener on the port. Edge via Playwright. Freshness check: M53 present and "Interaction information" in the page text. All 53 figures captured at 1280, 390 and 768 px with 32 px root: page overflow 0, no page or console errors at any layout. Lab script drove 26 non-default states through the real controls at all three layouts, with no errors: M03 unequal/inverted/empty-row/equal-rows; M12 B and both; M16 encoder .5 and label .5; M25 noisy S at β=12, β=0, keep both at β=.5; M31 t=40 and β=.5 at t=10; M35 both extremes; M41 σ=0/.05/4; M42 scale 1 and σ=0; M44 8 categories at N=20 and 2000, a new sample, 2 categories; M45 shuffle 20; M48 2009 grouped. I opened about 45 individual images: most desktop figures, phone M16/M27/M38/M41/M44, 768/200% M03/M23/M27/M34/M37, and the lab states listed in the findings. Afterwards I stopped the server, confirmed the port was free and deleted `dist-mi-review`. Captures and scripts are in the session scratchpad (`mi-review/shots`, `mi-review/labs`) and are disposable.

## Findings

### Material

**1. Rendering: M27 and M37 break apart at 768 px with 200% text.** (`InformationDrawingKit.jsx` Graph, lines 100–127; `InformationBottleneckDrawings.jsx:37`; `InformationVariationalDrawings.jsx:23–29`.)
Evidence (`tablet200-M27.png`, `tablet200-M37.png`):
- In M27, Graph switches to its vertical layout but keeps all four input nodes in one row. Each node is about 90 px wide. The arithmetic sub-labels then wrap one or two tokens per line (".25 / × / (.8, / .2) = / .2 / to / Z0,"), the node tops are misaligned, and "X=00" touches its border.
- In M37, expressions break mid-formula ("ℓ = / uz + / v", "μ = aS + bN + / c", "σ = / exp(d)"), and "observed Y" overflows its node. The ε edge passes through the σ node, the μ→KL edge runs behind the z node, and the "×λ" edge label is gone.

The author record says the narrow graph figures, M37 included, were inspected at 768/200%. These captures contradict that (failure modes 8 and 9). Phone (390 px) M27 is fine.
Fix: in vertical mode, wrap a column's nodes onto several rows (or one per row) when a node would be narrower than about 8 rem. Keep formula labels unbroken (`white-space: nowrap` with the node allowed to grow, or a smaller minimum column count). Route edges around nodes rather than through them. Then reinspect every Graph figure at 768/200%.

**2. Rendering and learning: in M38 the KL derivative appears to flow through ℓ and z at desktop width.** (`InformationVariationalDrawings.jsx:34`.)
Evidence (`desktop-M38.png` and a 2× crop): the dashed lavender λ·KL→μ edge runs in the same band as the amber CE→ℓ→z path. It passes behind ℓ and z, and its "λμ" label sits under ℓ. The amber z→μ "× 1" edge merges into it, so only one arrowhead reaches μ. This figure exists to separate the prediction path from the KL path (lines 417–419), and at 1280 px it merges them. The phone layout is clear.
Fix: put λ·KL in a column beside μ and d, or below them, so its two edges are short and separate. Alternatively offset the edges and keep both arrowheads into μ.

**3. Learning: the M03 area-reading rule fails in the state the prose sends the learner to.** (Lines 46 and 54; `InformationFiniteDrawings.jsx:21–31`.)
Line 46 teaches: "The part it covers beyond the bars … is the average reduction in uncertainty", i.e. MI. Line 54 then directs the learner to P(X=1)=.25, P(Y=1|X=0)=.1, P(Y=1|X=1)=.5. In that state the X1 bar (width 1) sticks out past the dashed H(Y)=.721928 rectangle (`labs/*-M03-unequal.png`). The uncovered area is .75×(.721928−.468996)=.189699 and the protruding area is .25×(1−.721928)=.069518. MI is their difference, .120181, not the uncovered area. A reader who applies the taught rule reads .19. This is also exactly the "an observation can raise uncertainty" case that line 56 recalls from Entropy.
Fix: one or two sentences at line 54. For example: "The X1 bar now sticks out past the rectangle: seeing X1 raises the uncertainty about Y. MI is the uncovered area minus the protruding area, .189699 − .069518 = .120181." Then link this to the OR recall in the next paragraph.

### Minor — correctness and notation

**4. Interaction-information sign and the Venn sentence** (line 152). The lesson's definition I(A;Y|B) − I(A;Y) is the McGill/Jakulin sign (XOR +1). The co-information or I-measure used for Venn diagrams (Yeung, Bell 2003, MacKay's warning) has the opposite sign, so XOR is −1 there. The sentence "its centre region to be +1 in one case and −1 in the other, which no area can be" is also loose. +1 is an acceptable area; the impossibility is the negative value, and in the Venn convention it is XOR that gives −1.
Fix: "In a three-circle picture the centre would be I(A;Y) − I(A;Y|B), which is −1 bit for XOR, a negative area. Sources use both sign conventions, so check which one a paper uses." Practice 5 (line 621) is consistent with the lesson's own sign and needs no change.

**5. Base-2 differential entropy is written h, not h₂** (lines 440, 446, 456). Examples: "h(N(0, v)) = ½ log₂(2πev)" and "Both h(Z) and h(Z|X) grow by log₂ 10". Entropy revision 4 reserves h₂ for base-2 differential entropy. Use h₂ wherever the base is 2. The generic identity on line 440 can keep h.

**6. "MI is the quantity both theorems measure"** (line 107). Only the channel-coding theorem is named; the rate–distortion theorem is not. Suggested wording: "…MI is the quantity measured by both the channel-coding theorem and the rate–distortion theorem developed there."

**7. Information-plane fairness (optional)** (line 471). The block is accurate. For balance, it could note that Shwartz-Ziv and Tishby (2017) was a preprint, and that its authors disputed Saxe et al.'s conclusions in the ICLR 2018 OpenReview discussion. That would keep the account from reading as one-sided.

### Minor — learning experience and colour

**8. Colour overloads.** On the author's open item about §5 encoder hues, my judgement is that the reuse does **not** mislead by itself. In M24, M25 and M26 every encoder mark carries its written name and a distinct shape, and M25's table names them again. The real cost is in the surrounding overloads, which deserve a local sentence or a recolour:
- In M24 and M25, lavender means "keep both" and coral means "noisy S". These come immediately after M23, where lavender and coral are the codewords Z0 and Z1.
- **M21** colours the remaining uncertainty H(Y|Z) lavender, beside lavender Y2 nodes in the same figure. Elsewhere the lesson's own encoding is grey for remaining uncertainty and lavender for MI (M03, M53, M13, M16). This one is worth fixing: make H(Y|Z) grey.
- In M16, "kept" and "lost" are lavender and coral in the same figure as the lavender Z0 and coral Z1 nodes.
- In M53, H(X) and H(Y) are amber and blue, the Y0 and Y1 hues.

Suggested fix: add one sentence at line 243 ("colours in the next three figures name encoders, not labels or codewords"), and recolour M21's H(Y|Z) bar neutral.

**9. Strip and kit palettes disagree for codeword 3** (`InformationReadingPrimitives.jsx` Strip: `[lavender, coral, neutral, blue]`; kit `codeColors[3]='#a3a39d'`). In M23 "keep both", the Z3 node is a grey diamond while its "labels inside Z3" strip has a blue border and blue ◇. Import `codeColors` into Strip.

**10. M13 prose promises stacked bars the figure does not draw** (line 146). The prose says "revealing B first gives 0 bits, then A adds 1, the same total as revealing the pair". The figure shows three separate rows (B alone, A added once B is known, A alone), with no B-then-A stack and no pair total. Stack I(B;Y)+I(A;Y|B) on one row next to I((A,B);Y)=1.

**11. M32 and M36 axis ends look like data.** The padded axis ends (−.213492 and 1.913378 bits) sit near the real F = 1.813378, and neither J nor F is written on the bar. Use round ticks and label the J and F totals.

**12. M55 cannot show its "close match" cases.** On the linear 0–.32 nat axis, 2×2/N=100 and 8×8/N=2000 render as slivers, and the 4×4 approximation bar is unlabelled. The adjacent sentence (line 521) cites exactly these as close matches. Plot simulated ÷ approximation, or give the small cases their own panel, and write the values.

**13. Narrow bars lose their values** with no fallback label outside the bar: the noisy-S T bar in M24 (.173254); "kept" in M16 at 390 px; ∂/∂a and ∂/∂u in M38 at 390 px.

**14. Mixed number formats.** Strip keys and Table cells use `number()` and print "0.8415419", "-0.5930132" and "0.2780719" (leading zero, ASCII hyphen, 7 digits) in M25, M31, M33 and M35. The prose and the kit use ".841542" and "−". Use `short` in Strip and Table.

**15. M03 at the P(X=1)=0 boundary** (after the inverted settings). The two zero-width Stacks segments overprint "H(Y|X) = 0" and "I(X;Y) = 0" into an illegible blob, and the reference label collides with the axis zero to read "H(Y) = 00" (kit lines 47 and 91). Offset zero-segment labels, and suppress the axis "0" when the reference is 0.

**16. M41 at σ=0 names the wrong variable.** The original-units figure says "Z′ equals 1 exactly" (`InformationVariationalDrawings.jsx:47` hardcodes Z′). Use the `c` variable.

**17. Smaller presentation points:**
- M18 repeats M11's component exactly (line 191). That is acceptable as a recall, but the prose asks the reader to compare the label laws of the merged inputs, which are shown only as node sub-labels.
- M54's prose quotes MI at P(X=1)=.1 and .3, but only the capacity point is marked; mark both.
- M25's plotted points carry no text labels (M26 does).
- Dashed Key swatches (M35 gaps, M45 "observed sample") render as near-white outlines, so their lavender, coral and amber are not perceptible.
- In M34 at 768/200%, the title "p(z,y) = massᵀ · p(y|x) [2×2]" is clipped. At all widths the slab names "Y0" and "Y0 terms" are crossed by the back-slab edges.
- In M44 at 390 px with 8 categories and N=20, the thin X0 row's label crowds the X1 row.

## Verified clean

- **Definitions and identities with their conditions:**
  - MI as H(Y)−H(Y|X), as KL from the product law, and as H(X)+H(Y)−H(X,Y) via Entropy's chain rule; Gibbs ⇒ MI ≥ 0 with equality iff independence.
  - Symmetry; bounds 0 ≤ I ≤ min(H(X), H(Y)) for discrete variables; I(X;X)=H(X); I(X;f(X))=H(f(X)).
  - Zero-cell, underflow and no-epsilon rules.
  - Conditional MI as weighted slice KL, and the chain rule.
  - Markov factorization p(x,y)q(z|x) and the DPI with its exact gap I(Y;X|Z); equality iff I(Y;X|Z)=0; sufficiency; leakage stated as a broken premise.
  - Fano with log₂(K−1) and the binary equality case.
- **Bottleneck:** IB Lagrangian J = R − βT with β the relevance weight, plus the convention warning; trivial regime β ≤ 1; equal-J lines of slope 1/β; Gibbs update in nats; log-sum-exp shift; free-energy decomposition and block-descent argument; nonconvexity and the symmetric stationary start.
- **Variational:** U ≥ R and L ≤ T with their gaps; J̃ − J = G_r + βG_s; λ = 1/β for β > 0; Gaussian KL formula and VIB gradients (checked by hand: ∂/∂d of the KL is σ² − 1).
- **Continuous:** continuous MI via measures; Gaussian channel ½log₂(1+1/σ²); invariance under invertible rescaling; infinite MI for a singular law; sign(X) = 1 bit.
- **Channel capacity:** BSC capacity 1 − H₂(ε) at a fair input, with the coding-theorem statement and its direction.
- **Information gain** stated as MI under the node's training law.
- **G test:** G = 2N·MI in nats, χ² with (A−1)(B−1) degrees of freedom when expected counts are adequate, mean ≈ df/(2N), the Yates `correction=False` caveat, and SciPy G = 20.929926.
- **scikit-learn statements** match the current documentation: `mutual_info_score(..., contingency=)` takes counts and returns nats; `mutual_info_classif` and `mutual_info_regression` use k-NN (Kraskov/Ross) with `n_neighbors=3`, `discrete_features='auto'` is False for dense X, tie-breaking noise is controlled by `random_state`, and negative estimates are clipped to zero. NMI versus AMI is stated correctly; the lesson makes no average_method claim, so there is nothing to check there.
- **Critic bounds:** InfoNCE sampling law and I ≥ log K − L_K ≤ log K; DV/MINE bound with its rare-event example; McAllester–Stratos O(log N).
- **Information-plane debate:** the claims attributed to Saxe 2018 and Goldfeld 2019 are accurate.
- **Numbers and code:** every number in prose, figure labels and solutions that I checked (listed under "What I ran"); displayed code is byte-identical to the downloadable files (the Payload component fetches the same assets), and outputs reproduce.
- **Prerequisite links:** Entropy anchors `#6-predict-with-the-information-you-have` and `#5-prove-the-bound-and-respect-the-direction` match Entropy's H2 ids. Entropy's 90% context, (.675, .075; .125, .125) rows, A OR B example, H₂ notation and penguins all exist where MI says they do. Variational Inference `#6-differentiate-an-expectation` exists. The decision-trees, feature-selection, clustering-evaluation and rate-distortion topic files exist.
- **Learning experience:**
  - The opening, route and prerequisites sit together. Each section is bridged from the last. New terms (joint entropy, capacity, interaction information, G statistic, predictive distortion) are defined at first use.
  - Figures precede their walk-throughs, have no card chrome, and are real drawings (mosaics, information diagram, channel and Markov graphs, Fano trees, cell grids, slabs, contours).
  - Lab controls are minimal and each acts on taught ideas (noise-S slider only when noisy S is selected). Labs open on the worked example and have no prediction UI.
  - Each Deeper block is marked where it begins. Practice changes numbers and contexts and gives exact values to reproduce.
  - I found no author or process language, duplicated bridge sentences or empty headings. A scan for glued tokens found only code and URL fragments.

## Disposition

Findings 1–3 should be closed before acceptance: two rendering defects that break teaching figures, and one reading rule contradicted by the lab's own directed state. Findings 4–17 are small, local repairs. After fixing, reinspect every Graph figure at 768/200%, M38 at 1280, and M03 in the unequal and boundary states.

## Closure (correction round, 17 October 2026)

**Verdict: not accepted.** Most findings are closed. The fixes to Graph and Stacks introduced three new rendering regressions; finding 15 is only half fixed, and its remaining half has the same cause as N2.

### Source and checks

Corrected source, MD5:

| File | MD5 |
| --- | --- |
| `InformationReadingLesson.jsx` | 7266aff6c1539ef91c144bc7b0798858 |
| `InformationDrawingKit.jsx` | c86a2d40a467105d119a7384466ae845 |
| `InformationFiniteDrawings.jsx` | 6c5615fb65c82669e4779ce76738a21c |
| `InformationBottleneckDrawings.jsx` | 8c0a1e354c9aace12ee710bee0714e16 |
| `InformationVariationalDrawings.jsx` | cc99b6f95bf9eb34a5f006bb37018296 |
| `InformationEstimationDrawings.jsx` | 6c13b947246f81a2c68dcb8c91ddbdf6 |
| `InformationReadingPrimitives.jsx` | 5c656f0d89a0a9f21b7a3f0ffe6f4753 |

Checks:
- **Build:** a fresh `vite build --outDir dist-mi-review` succeeded, and the generated files were byte-identical afterwards.
- **Server:** I confirmed no listener on 5845, then served the build on 127.0.0.1:5845.
- **Captures:** all 53 figures plus the same 26 lab states at 1280, 390 and 768@200%. Page overflow was 0, with no page or console errors.
- **Scroll scan:** a separate scan listed every non-table horizontal scroll region at each layout.
- **Cleanup:** I stopped the server, killed the leftover node process, confirmed port 5845 had no listener and deleted `dist-mi-review`.

### Closed

| Finding | How it is closed |
| --- | --- |
| 1, M37 | Rebuilt as two layered graphs. It fits at 768@200% with unbroken formulas and λ·KL as its own node. |
| 2 | M38 has λ·KL in its own column, its two edges are separate and both arrowheads reach μ (desktop and phone). |
| 3 | The M03 unequal state draws a lavender gap and a coral excess, and the prose gives .189699 − .069518 = .120181. |
| 4–7 | The text is corrected (both sign conventions with the Venn sentence, h₂, both theorems, the preprint and the dispute). |
| 8 | The encoder-colour sentence is in place before M24, and M21's H(Y\|Z) is neutral. |
| 9 | Strip now imports `codeColors`. |
| 11 | Round ticks and written J/F totals are present, but see N3. |
| 12 | M55 is drawn as ratios and is readable at all layouts. |
| 14 | Number formats are consistent: no `number()` in figures, and the M25 table shows .531004 and −.593013. |
| 16 | M41 at σ=0 now names the right variable. |
| 17 | Done: M54 marks .104818 and .236114; M25 points are labelled; M34 titles moved to HTML. |
| 15, partly | The colliding "H(Y) = 00" label is fixed (the overprint remains; see N2). |

### Kept items

- **M16 "kept" segment without a value at 390 px.** Acceptable: the value is in the readout directly below.
- **M18 as a recall of M11.** Acceptable.
- **M27 residue.** Not acceptable as it stands. At 768@200% its codewords (Z0 .475, Z1 .525), which are the figure's result, are entirely off-screen. It is also one instance of N1 below, not an isolated case.

### New or unclosed findings

**N1 (material): the Graph change turns earlier fitting figures into sideways scrolls.**
- **Where:** at 768@200%, nine figures now scroll: M21, M23, M27, M41, M43, M46, M47, M49 and M52. M47 also scrolls at 390 px. In the first round none of these scrolled.
- **What is hidden:** the hidden parts are often the figure's point: M47's second route (`mutual_info_classif`), M52's "x̂ = 1 / wrong when X=−1", and M21's "E=1 wrong" and Y2.
- **Evidence:** `shots2/tablet200-M47.png`, `tablet200-M52.png`, `tablet200-M21.png` and the scroll scan.
- **Fix:** when a column cannot fit, let the vertical layout wrap that column's nodes onto several rows (for example two inputs per row in M27). Keep formula labels unbroken.

**N2 (material, includes the rest of finding 15): zero-value segment labels overprint row names.**
- **M13, every width:** "I(B;Y) = 0" sits on top of "reveal B, then A", and "I(A;Y) = 0" on top of "A alone". The tick labels "1" and "1.2" collide, and at 768@200% "total 1" is clipped.
- **M03 at P(X=1)=0:** "H(Y|X) = 0" and "I(X;Y) = 0" still print on top of each other.
- **Fix:** give each zero label its own line below the bar, or append "= 0" to the row name. Skip a tick that falls within about 2 rem of another.

**N3 (material): value labels written outside a bar clip at narrow widths and lose the minus sign.**
- **M36 at 768@200%:** the true J reads ".241689" instead of −.241689.
- **M32:** J reads "113492" at 390 px and "492" at 768@200%; "F = 1.813378" is clipped; the ticks "2" and "2.5" collide.
- **Fix:** reserve room for outside labels in the Stacks scale (left padding for negative values, right padding for totals), or move the value onto the row-name line.

After these fixes, rerun the scroll scan and reinspect M13, M21, M27, M32, M36, M47, M52 and M03 in its boundary state at all three layouts.

### Closure, second correction round (17 October 2026)

**Verdict: accepted.** N1, N2 and N3 are closed, and so are the M27 residue and the rest of finding 15. I found nothing newly broken.

#### Source and checks

Source checked, MD5:

| File | MD5 |
| --- | --- |
| `InformationReadingLesson.jsx` | 9613175e8565963a159d6d695590a761 |
| `InformationDrawingKit.jsx` | 1fc7a2715ddd5ec7e5183c637c8dcd54 |
| `InformationFiniteDrawings.jsx` | b7208a6eab418f8e79708a39146d3b55 |
| `InformationBottleneckDrawings.jsx` | 2693765b839f52d433059b399bbfebb6 |
| `InformationVariationalDrawings.jsx` | 138165d909c31f60b653e46dc4333331 |
| `InformationEstimationDrawings.jsx` | 587b5f29810ce905eb39eebf1b9b4f69 |
| `InformationReadingPrimitives.jsx` | 5c656f0d89a0a9f21b7a3f0ffe6f4753 (unchanged) |

Checks:
- **Build:** a fresh `vite build --outDir dist-mi-review` succeeded, and the generated files were byte-identical afterwards.
- **Server:** I confirmed port 5845 had no listener, then served the build on 127.0.0.1:5845.
- **Author's layout check:** I ran the author's `check-drawing-layout.cjs` myself. It reported 29 graphs and 20–21 bar charts per layout, 0 problems, page overflow 0 and no errors at 1280, 390 and 768@200%.
- **My scroll scan:** no non-table horizontal scroll region at any of the three layouts.
- **Captures:** all 53 figures plus the 26 lab states at all three layouts. Page overflow was 0, with no page or console errors, and no label lies outside its figure.
- **Cleanup:** I stopped the server, killed its node process, confirmed port 5845 had no listener and deleted `dist-mi-review`.

#### What I looked at

- **The nine graphs at 768@200%:**
  - M21 fits, and the H₂(Pₑ) + Pₑ log₂(K−1) bound labels are on a note line.
  - M23 fits.
  - M41's graph stacks.
  - M43 shows its quantizer as stacked arrows.
  - M46 uses orthogonal routing. Its bundled tracks are dense but traceable, and every label is visible.
  - M47 is two chains, each ending at .130812 nats.
  - M49 wraps candidate Y₃ to a second row.
  - M52 shows both x̂ = −1 and x̂ = 1 with their "wrong when" notes.
- **M27:** at 768@200% it is drawn as bars, and "Z0 collects .475" and "Z1 collects .525" are always visible. The desktop graph is unchanged.
- **M13, every width:** row names and zero labels are separated ("I(B;Y) = 0 · total 1", "I(A;Y) = 0"), and the ticks no longer collide.
- **M03 at P(X=1)=0:** reads "H(Y|X) = 0 · I(X;Y) = 0" and "H(Y) = 0", with nothing overprinted.
- **M36 at 768@200%:** reads "J = −.241689", with the minus sign shown.
- **M32 at 390:** reads "J = −.113492" and "F = 1.813378", with the ticks clear.
- **Also checked:** desktop M27, phone M23 (the Z3 strip is now grey) and the earlier-accepted figures in the capture set. No regressions.

#### Still open, not blocking

- In M27's narrow-width bars, two segments too narrow for text (.075 and .05) carry no label. Their values are in each row's heading.
- In M49, the Y₁ and Y₂ score segments are unlabelled. Their scores are shown on the candidate nodes.

The earlier dispositions stand: the M16 "kept" value in the readout and M18 as a recall of M11 are both acceptable.
