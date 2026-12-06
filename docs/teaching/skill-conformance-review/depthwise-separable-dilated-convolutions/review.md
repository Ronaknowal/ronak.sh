# Depthwise Separable & Dilated Convolutions — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/depthwise-separable-dilated-convolutions.jsx` (2026-10-04 23:43);
- `src/learn/components/lesson-labs/` `DepthwiseDrawings.jsx`, `DepthwiseFlowFigures.jsx` (10-04 23:43), `DepthwiseConvolutionLabs.jsx` (10-04 23:34), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `public/learn-code/depthwise-separable-dilated-convolutions/` (`separable-convolution.py`, `separable-library-parity.py` (10-04), `author-checks.py`, `context-blocks.py`, `convolution-factorization.py`, `calculated-inputs.json`, `author-check-results.json`, `block-check-results.json`, `digit-inference.json`, `data-provenance.md`, `digits-400.csv` (09-24/09-26)).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is the current source and the source was judged as rendered.

Ledger: revision 7, both phases complete (2026-10-04, build blocker closed 2026-10-05); record `docs/teaching/deep-learning-beginner/depthwise-separable-dilated-convolutions/drawings-revision.md` (drawings-and-flow revision after the user found this lesson weaker than its neighbours; independent review and closure recorded). `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign** is open; the record's "accepted limits" (SVG labels do not grow with text size; the unused `DepthwiseIntuitionFigures.jsx` remains) are what now fail the narrow bar (finding 2).

Classification: **targeted fixes plus a narrow-layout recomposition of the SVG drawings; not a reading-flow rework.** The 2026-10-04 revision gave the lesson real drawings for every core object (two-channel tensor anatomy for standard and separable convolution, the gradient circuit, group wiring, channel shuffle, dilated kernels on a grid, gridding, intervals, block shapes, output stride, ASPP branches and footprint, SVD matrix and spectrum) in the right reading order. What fails now is the current bar: almost every SVG drawing renders labels at 7.5–10.7 px at 390 with a 32 px font, the practice set is largely answered in the body, raw underscore subscripts reach learners, and revision words are attached to programmes.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page says "Our saved calculations ran with PyTorch 2.14.0+cpu"):
- `separable-convolution.py`: runs; prints filtered [[−1,−1],[1,1]], outputs [−3,−3], loss 8, dD [−8,−16,8,0], dP [4,−4], db [−4], updated outputs −1.9824 / −1.9424 — every number the prose states. No output block is shown.
- `separable-library-parity.py`: runs; "maximum absolute errors: forward=0, dx=0, dD=0, dP=0, db=0, update=2.220e-16" and −1.9424, matching the prose.
- `author-checks.py`: runs; the written `author-check-results.json` is **byte-identical** to the published file.
- `context-blocks.py`: runs; the written `block-check-results.json` is **byte-identical**; shapes 2×8×8×8 and 2×4×8×8 as stated.
- `convolution-factorization.py`: runs (79 s). Its printed rows reproduce the §6 accuracy table exactly (e.g. seed 2 dilation 2: 116 → 56/96/112/116). The written `calculated-inputs.json` differs from the published one in the four version strings and 5,200 low-order float digits (max 1.3 × 10⁻⁵); dense and rank-4 CE 0.128695 / 0.137114 and singular-value shares 40/68/91% reproduce. The rank-9 maximum logit change is 1.91 × 10⁻⁵ here against the page's "about 1.72 × 10⁻⁵ in this float32 execution" (environment-dependent, stated as such).
- §4 grouped-PyTorch snippet: prints `torch.Size([1, 6, 7, 7]) torch.Size([1, 5, 7, 7])` and `True`, as the prose says (no output block shown).
- No shown output on this page is hand-written or re-serialised.

Recomputed with Python -B (all correct): 73,728 vs 8,768 weights, 14,450,688 vs 1,718,528 MACs, ratio 0.119; g = 4 keeps 18,432; MobileNet V2 14,016 weights, 2,747,136 and 1,589,952 MACs; reachable sets 2,2,2 → 7 (49/169), 1,2,4 → 15, 1,4 → 9 of 11, 1,2,5 → 17, 1,2,9 → 21 of 25; r′ = 19; hard-swish(−2) = −1/3; practice 1 ([6, −1.5] → 2.5), 2 (3,456 vs 1,056), 8, 9, 10. Script `scratchpad/review/dl0811/recompute.py`.

Evidence: `scratchpad/review/dl0811/dw/` (`cap/` at 1280/390/768 with a real 32 px default font, html font-size 32px; `scan.json`, `runall.out` with minfont and labelcheck), `scratchpad/review/dl0811/run/dw/`. Screenshots in this folder: `tensor-anatomy-9px-labels-390-32px.png`, `gradient-route-raw-underscores-1280-32px.png`, `lanes-lab-controls-below-1280-32px.png`.

## Material findings

1. [D] **Most practice tasks are answered in the body.**
   - **Practice 4** (incoming width 7, jump 2, kernel 3, dilation 3, stride 2): §3's "Receptive field, jump and actual coverage" works exactly this case ("Take an incoming width 7 and jump 2. A three-tap layer with dilation 3 … width 19. A new stride 2 makes neighboring output centers four original positions apart").
   - **Practice 3** (rates 1 and 4): §3 states "rates 1 and 4 miss offsets −2 and 2", the coverage table lists "1, 4 | 11 | 9", and the interval figure draws rate 4 after rate 1 with "missing −2 and 2".
   - **Practice 7** (four layers, largest gap-free reach): the deeper box says "Choosing the largest permitted rate each time gives rates 1, 3, 9, 27, … and bounding widths 3, 9, 27, 81".
   - **Practice 9** (MACs per value read): §2's arithmetic-intensity paragraph gives the same calculation for 64 → 128 ("each output value takes 9×64 = 576 MACs … reused by all 128 output channels … memory-bound").
   - **Practice 5** (next compression experiment): §6 ends "A sensible next experiment would fine-tune the compressed model using training data only, predeclare its update budget, then use development…".
   - **Practice 6** (image-summary branch and a swap): §5 says "Two spatial arrangements with the same channel means give the same image-summary vector".
   - **Practice 8** (second part, groups that never mix): §2 explains the blind spot and both fixes.
   - Fix: replace with changed cases: practice 4 with a stride-2 *then* dilated layer (jump changes before the dilation); practice 3 with rates 2 and 3 on a finite 9-wide map; practice 7 with five layers on a 32-wide map with padding; practice 9 for a grouped 1×1 layer; practice 5 for a different intervention (data-aware SVD); practice 6 with a channel-shuffle permutation question; and delete or rephrase the body sentences that state each answer.
2. [E] **Drawing labels far below 12 px at 390 with a 32 px font (narrow bar).** minfont at 390: tensor anatomy 9.6 px (11 of 13 labels below 12), dense channel figure 9.7 px (33/33), separable anatomy 9.2 px (13/15), gradient circuit 8.7 px (25/26), group wiring 7.5 px (30/30), channel shuffle 8.6 px (39/39), dilated kernels 10.5 px, receptive interval 10.1 px, number-line intervals 10.7 px (26/26), block shapes 10.3 px (25/26), sign expansion 9.7 px, output stride 9.2 px, ASPP branches 10.2 px, SVD spectrum 10.4 px. Even at 1280 the anatomy (11.0 px), group wiring (10.1 px) and shuffle (10.3 px) labels are below 12. Evidence: `tensor-anatomy-9px-labels-390-32px.png`, `runall.out`. Fix: give each SVG a narrow composition below about 40 em (stack the two outputs of the tensor anatomy vertically, draw group wiring and shuffle as columns, split the block-shape pair into two drawings) and size label text from root text so it stays ≥ 12 px; then recheck the "left of the dashed line / right of the line" wording against the stacked layout.
3. [E] **Raw underscores and braces in learner text and drawings.** Prose: "D_A filters channel A", "z_A and z_B", "P_A and P_B", "Let x_c(i,j) be input channel c … z_c … y_o … D_c(u,v) … P_o,c … b_o", "k × k × C_in × C_out", "truncation leaves squared Frobenius error Σ_{r>m}σ_r²" (literal braces). Drawings and lab text: the gradient circuit labels "D_A = [1, −1]", "∂L/∂D_A", "z_A", "P_A = 2", "∂L/∂P_B = −4"; the lanes lab "Multiply each patch by D_A = [1, −1]", "pointwise weight P_A = 2". Evidence: `gradient-route-raw-underscores-1280-32px.png`. Fix: use `InlineMath` in prose and Unicode/`<tspan baseline-shift>` subscripts in SVG (D_A → D_A as a real subscript), and typeset Σ_{r>m} σ_r².
4. [C/E] **Lab controls far from what they change.** At 1280 with 32 px text the lanes lab is 1,946 px tall (2,754 px at 390) with its two sliders under the whole stack, about 1,500 px below channel A and 800 px below channel B's cells; the context lab is 2,349 px (2,890 at 390); the stencil lab 1,636 px and the boundary lab 1,445 px also put their controls more than a screen below the strip or grid they change. Evidence: `lanes-lab-controls-below-1280-32px.png`, `scan.json`. Fix: put "First value of channel B" and "Pointwise weight for B" directly under channel B's lane; draw the two lanes side by side above 60 em; in the context and stencil labs place the controls directly under the strip.
5. [E] **Tables and a value grid scroll sideways.** At 390: the 64 → 128 cost table (500/350), the three-dilation table (400/350), the serial-rates table (400/350), the six-run accuracy table (700/350, also 700/691 at 768) and the whole-model cost table (360/350); the SVD value matrix (`dd-value-scroll` 765/350, and 765/691 at 768) scrolls at 390 and 768. Fix: card layouts below 40 em; draw the 12 × 9 matrix with smaller cells or as two 12 × 5 halves on narrow screens.
6. [E] **Lines and marks over labels.** The ASPP footprint's grid lines run through "rate 6" and "rate 12" and "rate 18 (outside)" sits outside the drawing; the hard-swish plot's curves cross the "−2" and "−1" tick labels and a filled marker covers "−2"; the interval figure's "no gaps" and "missing −2 and 2" collide with the "5" tick label and run outside at 390. Fix: place labels on an opaque pad outside the grid, move tick labels below the axis away from the curves, and put the verdicts on their own line under each number line.
7. [B] **Revision and author words attached to programmes, files and outputs.** File and link: `author-checks.py` ("The complete direct-loop reference and checks", "Read the direct-loop spatial operator and verification program"), whose docstring says "…calculations for the manuscript"; `author-check-results.json`. Prose: "Now change fixtures to test the equivalence", "all forward/gradient maximum differences were zero for this fixture", "The saved program puts the retained right singular vectors…", "beside the supplied CSV", heading "Results from the actual CPU run", "Neither experiment was run here, so the page does not supply imagined recovery curves", "Their grouping, dilation and ASPP contracts were checked on 4 October 2026. Our saved calculations ran with PyTorch 2.14.0+cpu". `data-provenance.md`: "The UCI record inspected on 13 September 2026", "author-checks.py independently reconstructs…", "Exact fixtures and operator checks", "The programs and results above are content-author calculations". Fix: rename `author-checks.py` → e.g. `direct-loop-reference.py` (and its results file), describe the subject ("for this example", "the program", "Results"), drop the process sentences, rewrite the provenance file for learners.

## Diagram and illustration gaps

1. **Depthwise lanes (§1 lab)** — the lab after the tensor anatomy is mostly formatted text: sentence boxes "Multiply each patch by D_A = [1, −1], then sum", "↓ read only this channel", "Add contributions at the same position". Proposed drawing: the two one-row strips as cyan cells, each two-tap amber filter drawn on the outlined pair with "×1 ×−1" under the cells, a violet filtered strip per lane, amber P_A/P_B on two wires into one Σ node and the violet output strip [−3, −3]; the two sliders under lane B. This matches the dense-channel figure just above it, which is already drawn this way.

## Minor findings

1. [B] "Follow the drawing from left to right", "Left of the dashed line … Right of the line" are true at every width today only because the figure shrinks instead of stacking; after the narrow recomposition (finding 2) name the parts ("the depthwise stage", "the 1×1 stage").
2. [C] The unused `DepthwiseIntuitionFigures.jsx` is still in the source tree (record's accepted limit); remove it or record why it stays.
3. [B] The PyTorch reference link is to 2.12 documentation while the saved calculations name 2.14 and the local check used 2.6; align the cited version.
4. [E] KaTeX displays and code blocks scroll at 390/768/1280 (known shared follow-up; not blocking).
5. [E] The block-shape drawing's ⊕ circle outline is reported as crossing its glyph (harmless at rendered size).

## Verified clean

- No page overflow, no console errors, no TeX source strings other than finding 3, no literal undefined/null/NaN/Infinity at 390/768/1280 (html font-size 32px confirmed); textclip finds no clipped HTML text.
- `node scripts/find-jsx-comma-text.mjs` reports nothing; the JSX run-on scan finds only attribute lines.
- Lab reach: no lab state reproduces a practice task (practice 1's inputs are not reachable in the lanes lab; the coverage lab's three rates have minimum 1, so practices 3 and 7 are not reachable as stated; the boundary lab is 8 × 8, not practice 10's 17 × 17).
- Colour roles follow the module vocabulary (cyan supplied, amber learned, violet computed, orange dashed backward, white traced outline); green is only shared chrome.
- Every practice solution was opened and read; all arithmetic recomputes.

## Corrections

Fixer, 2026-12-03. Scope: targeted fixes; structure, reading order and every drawn object kept.

Files changed:
- the topic entry, `DepthwiseDrawings.jsx`, `DepthwiseFlowFigures.jsx`, `DepthwiseConvolutionLabs.jsx`, `depthwise-drawings.css` and `depthwise-flow.css`;
- in `public/learn-code/depthwise-separable-dilated-convolutions/`: the renamed reference program, its results file and `data-provenance.md`.

Evidence: `scratchpad/fix-dl11/` (`minfont.txt`, `final/`, `sweep-390.txt`, `sweep-1280.txt`, `shots390/`). Check script: `practice-leak-check.py` in this folder (34 checks, 0 failures). Also in this folder: `fix-separable-anatomy-390-32px.png`, `fix-lanes-lab-390-32px.png` and `fix-lab-sweep-390.json` (a grid sweep of all seven labs at 390, 1,759 states, 0 issues; the 768 and 1280 sweeps are also clean).

### Material findings

1. **Practice leaks: fixed.** Each leaked task has a new setup and object; `practice-leak-check.py` recomputes every answer.
   - **P3** uses rates 3 and 7. Answer: 9 reachable offsets and 12 holes; the order does not matter; adding a rate-1 layer reaches −11…11, and that repair is unique.
     - The coverage lab's maximum rate is now 6.
     - No reachable lab state shows the {3, 7} set or −11…11 (all 216 triples, rows after 1, 2 and 3 layers).
   - **P4** puts a stride-2 layer and a dilation-2 layer in both orders, from r = 3 and j = 1. Answer: 5/2 → 13/2 one way and 7/1 → 9/2 the other.
     - §3's worked example (7 and 2 with dilation 3 → 19 and 4) stays as teaching.
   - **P5** is now a data-aware rank-two factorization experiment. Removed from §6:
     - "A sensible next experiment would fine-tune…";
     - "Another would compare…";
     - "Neither experiment was run here…";
     - "Use training/calibration data…".
   - **P6** is a ShuffleNet shuffle of 12 channels in 3 groups. Answer: 0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11, and every next group mixes all three previous groups. §2's 8-channel example gives the opposite outcome.
   - **P7** uses three five-tap layers. Answer: rates 1, 5 and 25 reach −62…62, which is 125 = 5³ offsets; on a 32-wide map, 18 of 32 positions put all four outer taps in padding.
     - Removed §3's "Choosing the largest permitted rate … 1, 3, 9, 27 … widths 3, 9, 27, 81" and the place-value sentence.
     - The body now states only the rule d ≤ 2S + 1 and S → S + d.
   - **P8**: the second part is replaced. It now asks how many input channels one output channel reads (64, 8, 1).
   - **P9** is a grouped 1×1 layer, 96 → 96. Answer: 96, 12 and 1 MACs per value read, the last for a depthwise 3×3.
   - The phrase scan covers the body, the lab source, the programs, their results and the provenance file.
2. **Narrow bar: fixed.**
   - Every SVG is at most 336 units wide, with 13-unit labels (subscripts 12), drawn at 1× to 1.3× its natural size.
   - **Panel figures** draw each panel as its own SVG in a wrapping row, so the panels stack at 390. These are: dense channels, group wiring, shuffle, dilated kernels, gridding, block shapes and sign expansion.
   - **The tensor anatomy figures** now run top to bottom: inputs → slices or D filters → Σ → outputs.
   - **Recomposed for the 336 width:** the gradient circuit, interval lines, receptive field, output stride, ASPP, footprint and SVD figures.
   - All drawing labels have a dark halo.
   - **minfont result** (real 32 px default font): smallest label 12.5 px at 390 and 13.7 px at 768 and 1280. No figure or lab has text under 12 px.
   - **Prose:** "left/right of the dashed line", "left to right", "middle drawing" and "beside … column" now read "Above the dashed line … Below it", "top to bottom", "the groups 2 drawing" and "each drawing".
3. **Raw underscores: fixed.**
   - **Prose uses KaTeX** for: D_A, z_A and P_A; x_c(i,j), z_c, y_o, D_c(u,v), P_{o,c}, b_o and g_o; the C_in/C_out expressions; b_D and b_P; Σ_{r>m}σ_r²; x_c; and O(NH_out W_out C m(K+O)).
   - **SVG labels use real subscripts** (`<tspan baseline-shift>`).
   - Prose writes σ₁ and σ₉, and `sliding_window_view` is set as code.
   - **Rendered-text scan:** no raw `_`, `^` or TeX remains, and no literal undefined, null, NaN or Infinity.
4. **Controls far from drawings: fixed.**
   - Every lab now reads drawing → controls → readout → table.
   - The lanes, gradient, rank, stencil, coverage, boundary and context labs each draw an SVG directly above their controls. The boundary lattice is now an SVG.
   - The largest drawing-to-control distance at 32 px is 632 px at 390 and 502 px at 1280, so every control sits within one screen.
5. **Scrolling tables and matrix: fixed.**
   - All topic tables use a local `DwTable`: a normal table while it fits, labelled cards otherwise. This covers the cost, three-dilation, serial-rate, six-run, whole-model, digit-score and context-route tables.
   - The 12 × 9 SVD matrix splits into three 12 × 3 kernel-row blocks when nine columns do not fit.
   - **Side effect, also fixed:** dropping the `NeuralTable` import had dropped `neural-lesson-elements.css`, and display equations then overflowed the page. That CSS is now imported directly, so the equations get their own scroll containers back (shared minor 4, unchanged).
6. **Lines and marks over labels: fixed.**
   - The ASPP footprint labels moved to a legend below the map, and nothing is drawn outside the figure.
   - Hard-swish: the x-tick labels sit 34 units below the axis, the −1 y-tick is gone, and the curve label sits above the axis.
   - Each interval verdict has its own line under its number line.
   - The grid sweep checks every label against strokes, other labels and the drawing edge in every lab state and figure: 0 issues at 390 and 1280.
7. **Revision and author words: fixed.**
   - **Programme rename:** `author-checks.py` → `direct-loop-reference.py` and `author-check-results.json` → `direct-loop-reference-results.json`. Only the docstring and the output file name changed.
     - Rerun here: stdout is byte-identical to the old program's rerun, and the written JSON is byte-identical to the published results file.
     - The link now reads "direct-loop reference program", with the code-block title "The direct-loop spatial operator and its comparisons".
   - **Removed from prose:**
     - "fixture(s)", "saved/retained" and "beside the supplied CSV";
     - the heading "Results from the actual CPU run", now "Results", with the old anchor kept as a hidden span;
     - "Neither experiment was run here…";
     - the sentence about checking contracts on 4 October 2026, now "The results on this page were computed with PyTorch 2.14.0+cpu".
   - **Lab strings:** "Retained patterns" → "Patterns kept", "original digit" → "labelled digit", "Original kernel" → "Dense kernel", "Saved weights…" → "The model weights…".
   - **Rank-9 sentence:** it now names its environment and says other library versions change the last digits.
   - **`data-provenance.md`** is rewritten for learners. It drops the packet, phase-two, "content-author calculations" and "inspected on" notes and the old-practice list, and uses the new file names. It states the 1.91 × 10⁻⁵ value from the reviewer's PyTorch 2.6 rerun as an environment difference.
   - **Remaining subject uses, kept on purpose:** "original image / original-input units" (receptive-field coordinates), "unchanged linear head" and the stable heading "What is saved".

### Diagram gap

1. **Depthwise lanes: drawn.**
   - The two input strips are cyan cells. Under each outlined pair, the two-tap amber filter is written as ×1 ×−1 for A and ×0.5 ×1 for B, and the D label sits on the arrow.
   - Each lane has a violet filtered strip with its first cell traced.
   - Amber P_A and P_B wires run into one Σ node, which feeds the violet output strip.
   - The lanes sit side by side, the sliders are directly below, and the arithmetic is in the readout. The sentence boxes are gone.
   - Slider steps are now 1 and 0.5, so every reachable value fits its cell.

### Minor findings

1. **Left/right wording:** fixed with finding 2.
2. **`DepthwiseIntuitionFigures.jsx`:** kept. Nothing renders it, but historical scripts outside this topic's files still name it or its CSS (`generate-depthwise-convolution-lesson.mjs`, `verify-structure-learning-intuition.mjs`).
3. **PyTorch reference:** both links now point to the stable Conv2d documentation, and the text names the version the results were computed with (2.14.0+cpu).
4. **KaTeX display scrolling:** unchanged (shared follow-up).
5. **⊕ glyph:** now drawn as a circle with plus strokes.

### Other checks (final build, 32 px default font)

- Page overflow is 0 at 390, 768 and 1280 (`final/scan.out`). The only scrollers are KaTeX display equations, a shared follow-up.
- `labelcheck-fill` reports 0 issues at 390 and at 1280 (579 texts, all figures and labs).
- `b2-arrowtext`: no stroke passes through any text.
- `textclip`: no clipped text at 390 or 768.
- `b2-wordbreak` reports only line breaks at hyphens in prose (no mid-word breaks).
- `b2-boxedge` reports only KaTeX glyphs inside practice solutions; these were present before this change and are not box drawings.
- `node scripts/find-jsx-comma-text.mjs` on all four changed .jsx files: clean.

### Still open

- **Historical verifiers still use the old file names.** `scripts/verify-depthwise-convolution-native.py`, `verify-depthwise-convolution-models.mjs` and `verify-depthwise-reading-flow.mjs` read `author-check-results.json` or `author-checks.py`. They are shared scripts outside this topic's scope, so the integrator should repoint or retire them.

## Closure

Closure reviewer, 2026-12-03 (independent; did not write the fixes). **Verdict: not accepted. Five material defects remain; two minor.**

Build checked: `dist-review97` on http://localhost:4797, build started 07:54:34. Every topic source is older: the topic entry 07:27:16, the lesson-labs files and CSS 07:05:01 at the latest, and the public files 06:35:47. The dist copies of `direct-loop-reference.py`, its results file and `data-provenance.md` are byte-identical to `public/`. Every check used Edge with a real 32 px default font (html font-size 32px confirmed) and a DIRECT load of the topic URL. Evidence is in `scratchpad/closure/dl11/`.

### Material defects remaining

1. **Broken inline math introduced by the fix (topic line 42).** The new KaTeX strings `"3\times3\times C_{\rm in}"` and `"C_{\rm in}"` use single backslashes inside JS strings. `\t` becomes a TAB and `\r` becomes a CR, so the page renders "3imes3imesC" with subscript "min", and "C" with subscript "min". The KaTeX annotation is `3<TAB>imes3<TAB>imes C_{<CR>m in}`. Evidence: `shots2/w390-sharing-paragraph.png` and `escapes.py` (no other odd-backslash escapes exist in the topic's four .jsx files). Fix: `3\\times3\\times C_{\\rm in}` and `C_{\\rm in}`.
2. **`direct-loop-reference.py` still computes and writes a "practice" block** (source lines 187–191; the results JSON key `practice`). The page links this program and shows it in full.
   - The block gives practice 2's answers: `dense16_24_weights: 3456` and `ci16_co24_m2_weights: 1056`, computed as `9*16*24` and `16*2*(9+24)`.
   - It also gives the answers to retired tasks: `rf_r7_j2_k3_d3_s2` 19/4, and `maximum_dense_bound_four_layers` 81, the old "3, 9, 27, 81" answer.
   - It hard-codes `hard_swish_neg2: -2/3`. The correct value is h(−2) = −2·ReLU6(1)/6 = −1/3, which the page and the hard-swish drawing state.
   - Fix: delete the whole `practice` entry, rerun, and publish the regenerated JSON. Stdout does not print the block, so it stays unchanged. Rerunning is allowed under the bar.
3. **Internal example file names reach learners.** The three unnamed `CodeBlock`s render as `depthwise-separable-dilated-convolutions-example-03.py`, `-example-06.txt` and `-example-08.py`. These are the §4 grouped-equivalence program (topic line 278), the run command (448) and the SVD excerpt (454). The names appear in each block's title and in the downloads list at 390, 768 and 1280. Fix: give each block a `filename`, e.g. `grouped-equivalence-check.py`, `run-factorization.txt` and `svd-factor-excerpt.py`.
4. **Revision word attached to a run (topic line 469).** The page says "about 1.72 × 10⁻⁵ in the **recorded** float32 run (PyTorch 2.14.0, CPU)". Fix: e.g. "in calculated-inputs.json (PyTorch 2.14.0, CPU)".
5. **Practice 8 is partly answered in the body.** The block-shapes drawing (`DepthwiseDrawings.jsx` line 279) labels the ResNet bottleneck's "3×3 standard 36,864 weights". That is 9 × 64 × 64, exactly practice 8's groups-1 count for the same 3×3, 64 → 64 layer. The label was already there before this fix and both earlier passes missed it. Fix: change practice 8's width, e.g. 3×3, 48 → 48 with groups 1, 8 and 48: 20,736, 2,592 and 432 weights, reading 48, 6 and 1 channels.

### Minor

1. Topic line 283 reads "The complete direct-loop reference program … also implement grouping". The rename left a plural verb; it should be "implements".
2. Historical verifiers (`scripts/verify-depthwise-*`) still name `author-check*` files. These are outside the topic, as the fixer recorded. Also unchanged: KaTeX display and code-block scrolling, the shared follow-up.

### Confirmed closed

**Practices: recomputed** with Python -B (`leak.py`).
- P1 gives [6, −1.5], then 2.5. P2 gives 3,456 and 1,056.
- P3 reaches 9 offsets {−10, −7, −4, −3, 0, 3, 4, 7, 10}. The 12 holes are ±1, ±2, ±5, ±6, ±8 and ±9. The order does not matter. Adding rate 1 reaches −11…11, and it is the only single added rate that does.
- P4 gives 5/2 → 13/2 one way and 7/1 → 9/2 the other.
- P6 orders the channels 0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11, and every group mixes all three groups.
- P7 uses rates 1, 5 and 25 to reach −62…62, 125 offsets. A brute force over all rate triples up to 30 confirms 125 is the maximum. 18 of 32 positions put all four outer taps in padding.
- P8 gives 36,864, 4,608 and 576 weights. P9 gives 96, 12 and 1 MACs per value read. P10 gives 1 of 9 taps, and the largest rate is 8.
- The fixer's `practice-leak-check.py` passes 34/34. It crashes on a cp1252 console; run it with `PYTHONIOENCODING=utf-8`.

**Leak search, body and labs.** The body no longer states 1, 3, 9, 27, the 3/7 sets, the 5-tap schedule, the 12-channel shuffle, the grouped 1×1 counts or the data-aware experiment. Only the general rules remain (three-tap d ≤ 2S + 1, the 8-channel shuffle, the 64→128 intensity example). The search covered 6,441 distinct lab-state texts from the full sweep, plus the digit and kernel labs. Number hits are coincidental: for example, the coverage state "rates 6, 4, 1: bound −11 to 11, holes at −8, 8" is not P3's set, and the lab's rates are capped at 6. Outside defects 2 and 5, nothing gives a practice setup or answer.

**Programmes**, rerun in `run/` on Python 3.12.8, NumPy 2.4.4 and torch 2.6.0:
- **Rename.** An AST diff against `git show HEAD:…/author-checks.py`, with docstrings masked, finds one change, the output file name constant. The docstring is the only other difference (`astdiff.out`).
- **Direct-loop reference.** The new and old programs print byte-identical stdout (1,218 bytes). The written `direct-loop-reference-results.json` is byte-identical to the published file, and equal to HEAD's `author-check-results.json` apart from line endings.
- **Other programmes.** `separable-convolution.py`, `separable-library-parity.py` (maximum update error 2.220e-16, −1.9424) and `context-blocks.py` (byte-identical `block-check-results.json`) reproduce the prose. The §4 snippet prints `torch.Size([1, 6, 7, 7]) torch.Size([1, 5, 7, 7])` and `True`.
- **`convolution-factorization.py`** (2 min 9 s) reproduces the six-run table exactly. The written JSON differs from the published one only in the four version strings and 5,200 float leaves (maximum 1.34e-5).
- **Rank-9 attribution is honest.** The published `calculated-inputs.json` writes its environment from `torch.__version__` (2.14.0+cpu), and its rank-9 maximum is 1.71661376953125e-5, so "about 1.72 × 10⁻⁵" is right. Here, with torch 2.6, the value is 1.9073e-5, matching the 1.91 × 10⁻⁵ in `data-provenance.md`.
- **Provenance and links.** I checked every figure in `data-provenance.md` against both JSON files (parameters, MACs, counts, cross-entropies, edits and context values). All internal links return the real files. Nothing in `src` or `public` for this topic references `author-check*`, and the old URLs now fall back to the app shell.

**Drawings.**
- **Narrow bar.** At 390 the smallest label is 12.50 px (separable anatomy, gradient circuit, lanes lab, gradient lab and SVD spectrum). It is 13.75 px at 768 and 1280.
- **labelcheck-fill.** It reports zero issues on all 42 drawings at 390, 768 and 1280, covering strokes and fills over labels, overlap, labels outside the drawing and labels under 12 px.
- **Full grid sweep at 390,** every slider step, with labelcheck, lab overflow and clipped text in each state: 0 issues in all of them.
  - Lanes: 169 states. Gradient: 2,525. Rank: 81. Stencil: 1,872. Coverage: 216. Boundary: 512. Context: 1,066.
  - Kernel lab: 96 states. Digit lab: 48 states.
- **Exact values.** The lanes and gradient values match a hand recomputation: [−1, −1] and [1, 1] give −3; L = 8; ∂D_A = [−8, −16]; ∂D_B = [8, 0]. The SVD matrix rounds the published weights exactly, and σ and both patterns match (`svdcheck.py`); the kept shares are 40, 68 and 91%. The ASPP rate-18 taps sit two cells outside the 33 × 33 map, and h(−2) = −1/3 with its minimum −0.375 at x = −1.5.
- **Recompositions.** The tensor anatomies run top to bottom. The SVD matrix splits into three 12×3 blocks at 390. ASPP has a legend under the map. The hard-swish ticks are clear of both curves. Each interval verdict sits on its own line. Screenshots are in `shots2/`.

**Layout.**
- Page overflow is 0 at all widths, and no console errors appeared. The only sideways scrollers are KaTeX displays and `pre` blocks.
- Every topic table switches to cards when it does not fit (6 tables at 390), with no overflow and no split words.
- The largest drawing-to-control gap is 632 px at 390 for the coverage lab, 636 px for the kernel lab, and 502 px at 1280. All are under one screen (`ctrl-390.json`, `ctrl-1280.json`).
- **`neural-lesson-elements.css` still applies.** All 45 `.neural-*` rules are present on a direct load, as in the pre-fix build (`dist-review11`, :4798). The computed margin, padding, line-height and font of all 49 `li` and `.neural-*` elements common to both builds are identical.

**Text.**
- No raw `_`, `^` or TeX remains in prose, SVG text or aria. The only underscores are in code identifiers.
- No literal undefined, null, NaN or Infinity appears, and the only control bytes are KaTeX's internal ones, apart from defect 1.
- No left/right wording remains for stacked panels.
- The JSX comma scan and both line-break run-on scans are clean.
- Revision words: only defect 4. Every other hit has its plain meaning ("original image" coordinates, "unchanged linear head", "What is saved").

## Corrections (closure round 2)

Fixer, 2026-12-03. Build `dist-fix-dl11` served on http://localhost:7067 and checked on a DIRECT load of the topic URL with Edge and a real 32 px default font, at 390, 768 and 1280 px. Evidence is in `scratchpad/fix-dl11/final/`, plus the screenshots `fix-r2-context-lab-390-32px.png`, `fix-r2-digits-lab-390-32px.png` and `fix-r2-kernel-lab-390-32px.png` in this folder (`r2check-*.json`, `ctrlall-*.txt`, `labelcheck-r2-*.txt`, `minfont-r2.txt`) and in this folder.

### Material defects

1. **Broken inline math (topic line 42).** Every TeX backslash in that string is now doubled: `3\\times3\\times C_{\\rm in}` and `C_{\\rm in}`. I scanned the topic, the three Depthwise lesson-labs files and the data module for odd-backslash escapes (`\t`, `\r`, `\f`, `\b`, `\v` and `\n` before a TeX word). None remain, and no control bytes either. The scan is now a permanent part of `practice-leak-check.py`. On the rendered page, all 203 KaTeX nodes are free of "imes", "rac", "m{" and control characters at all three widths, with no `.katex-error`. The sharing paragraph now reads "3×3×C<sub>in</sub>".
2. **Practice block in `direct-loop-reference.py`.** I deleted the whole `practice` entry (old lines 187–191), including the wrong `hard_swish_neg2 = −2/3`, and reran the programme with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on the CPU.
   - Stdout is byte-identical to the previous run.
   - The regenerated `direct-loop-reference-results.json` equals the previous file minus the `practice` key, and is now published.
   - `data-provenance.md` now states that environment honestly: "The published copy of that file was written with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on the CPU; every value in it is identical to the one written by the run with PyTorch 2.14.0."
   - The leak check asserts that no programme or result file contains "practice", `hard_swish_neg2`, 19/4 or any practice answer number.
   - The dist copy is byte-identical to `public/`. Ledger hashes are regenerated (below). The historical `scripts/verify-depthwise-*` pins are outside this topic's files and remain the shared follow-up already recorded.
3. **Internal example file names.** The three CodeBlocks now carry learner-facing names: `grouped-equivalence-check.py` (§4), `run-factorization.txt` and `svd-factor-excerpt.py` (§6). The rendered code headers show exactly those names, and no `-example-NN` name appears anywhere in the rendered page at any width.
4. **Revision word at line 469.** It now reads "in calculated-inputs.json (float32, PyTorch 2.14.0, CPU)".
5. **Practice 8 leak.** Practice 8 is now "A 3×3 layer maps 48 channels to 48. Count its weights with groups 1, 8 and 48 …".
   - The hint and solution are recomputed: 20,736, 2,592 and 432 weights, reading 48, 6 and 1 input channels. Groups 48 is depthwise.
   - The block-shapes drawing keeps its 64-channel "36,864" label, which no longer answers anything.
   - `practice-leak-check.py` now treats drawing labels as body text. It scans the topic body outside section 8, all three lesson-labs files, the data module and every public programme, result and provenance file.
   - It checks every practice's answer numbers (3,456, 1,056, 20,736, 2,592, 432, 9,216, 1,152, 864) with digit-boundary matching, so 18,432 is not a hit, plus every answer phrase.
   - It sweeps every reachable state of the lanes lab (13 × 13) and the coverage lab (6³ rate triples, after one, two and three layers).
   - It fixes an error in the round-1 version: the old script cut the body at the first "8. Practice on changed problems", which is the table-of-contents entry, so it had scanned almost nothing. It now cuts at the practice `<section>` and resumes at section 9.
   - Result: 81 checks, 0 failures. The remaining body hits from the wider scan were reviewed and are not answers. "calibration/error slices" in §7 is unrelated to practice 5. "Multiplier two" in the §4 equivalence test is a test setup, not practice 2's counts. ASPP "rate 12" sits on a 33 × 33 map, where all nine taps stay inside, while practice 10 uses 17 × 17.

### Minor

1. Line 283 now reads "also implements grouping".
2. The historical verifiers and KaTeX/`pre` scrolling remain the shared follow-ups recorded earlier.

### Further fixes found while applying the appended brief rules

- **Mid-word splits from the restored `.neural-lesson { overflow-wrap: anywhere }`.** At 390, "Batch/Layer/Group/RMS" and "broadcasts/upsamples" split inside "RMS" and "upsamples". I added `<wbr />` after the slash in every letter/letter slash compound of the topic's prose and table headers (27 places; code, math and links untouched). The rendered scan now finds 0 mid-word splits at 390, 768 and 1280.
- **Control distance to every changed part.** A new per-control measure (`ctrlall.cjs`) operates each of the 92 controls and measures the distance to every leaf element whose content changed: drawings, readouts, tables and the digit grid. It found three over-one-screen cases at 390:
  - **Context lab.** Its five-row card table ended 2,262 px below the sliders. The table is gone. Each route's value and contribution are now drawn under that route in the drawing ("value 13, adds 3.9"), and the readout states the projection as the sum of the five contributions.
  - **Digit lab.** The pixel slider sat 1,334 px below the image it edits, and the 10-row score table ran 3,700 px below it. The image and the class-score bars now sit side by side at every width, with the legend in one sentence above them. This also fixes a distortion: at 390 the pixel buttons had been stretched to 17 × 44 px by the button minimum height, so the digit was drawn tall and thin. They are now square, 24 px at 390 and 56 px at 1280. The scale moved into the readout. The table is replaced by exact per-class values in each score row's accessible name, and the readout gives the labelled-class logits to four decimals. The following prose sentence was updated to match.
  - **Kernel lab.** Its three stacked HTML grids put the first grid 873 px from the input-channel slider. The three kernels are now one compact drawing, side by side (dense, rebuilt P·D, difference). Values show to two decimals, with ≈0 for nonzero values under 0.005 in size, and exact four-decimal values sit in the drawing's accessible name. The colour key sentence moved above the drawing.
  - **After the changes,** the farthest changed element is 632 px at 390 (coverage lab, screen 844) and 528 px at 1280 (screen 900). The only controls that change nothing are those already selected by default (m = 1 and pixel 0, 0).
- **Kernel and digit sweeps.**
  - Kernel lab: all 384 input × output × m states keep every value inside its cell, and the smallest label is 13.5 px at 390.
  - Digit lab: every m × intensity state keeps the bars inside their tracks, with no lab overflow and no bad words.
  - labelcheck-fill reports 0 issues on all 43 drawings at 390 and 1280. Every drawing label is at least 12.5 px at 390 (minfont). The full grid sweep of all slider labs at 390 also reports 0 issues, including 246 states of the context lab with its value lines.
- **Re-checks.**
  - Page overflow is 0 and there are no page errors at 390, 768 and 1280.
  - `node scripts/find-jsx-comma-text.mjs` is clean on the topic and the labs file.
  - Rendered text has no raw `_`, `^`, braces or TeX, and none of the words undefined, null, NaN or Infinity. The revision-word hits are plain uses only: "original image" coordinates and "earlier positions" for causal padding.

## Closure recheck (round 2)

Closure reviewer, 2026-12-04 (independent; did not write the fixes). **Verdict: ACCEPT.** All five material defects from the first closure are closed, and I found no regression. Two minor notes remain.

Build checked: `dist-review102` on http://localhost:4793, build started 2026-12-03 21:50:09. Every topic source is older (latest: `depthwise-flow.css`, 21:19:45), and the dist copies of all 11 public files are byte-identical to `public/`. Every browser check was a DIRECT load in Edge with a real 32 px default font. Evidence is in `scratchpad/closure/dl11r2/`.

### Listed items

1. **TeX (line 42): closed.** No odd-backslash escapes or control bytes in the topic, the Depthwise lab files or the data module. All 203 KaTeX nodes are free of `.katex-error`, "imes" and "rac" at 390, 768 and 1280.
2. **`direct-loop-reference.py`: closed.**
   - An AST diff against HEAD's `author-checks.py` shows only the `practice` entry removed and the output file renamed. The docstring also differs.
   - My rerun (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, run on the CPU) wrote a JSON byte-identical to the published file. Stdout matches the round-1 run and HEAD's programme; no stdout file is published.
   - The JSON equals HEAD's results minus `practice`, so the provenance note's environment statement is accurate.
   - No public file contains "practice", `hard_swish_neg2` or a practice answer.
3. **File names: closed.** The page shows `grouped-equivalence-check.py`, `run-factorization.txt` and `svd-factor-excerpt.py`. No `-example-NN` name remains. The §4 snippet still prints its stated shapes and `True`.
4. **Line 469 and practice 8: closed.** The rank-9 maximum in `calculated-inputs.json` is 1.7166 × 10⁻⁵. Practice 8 recomputes to 20,736, 2,592 and 432 weights, reading 48, 6 and 1 channels.
5. **Leak check of all ten practices: clean.** `leak2.py` recomputes every answer, then searches the body, drawing labels, accessible names, lab states, programmes, results, provenance note and lab sources. I read every hit, and all are coincidental (for example the coverage lab's rates stop at 6, so practice 3's rates 3 and 7 are unreachable).
6. **Mid-word splits and overflow: closed.** Page overflow is 0 at all three widths. No prose or table word splits. At 390 the remaining splits are a long code identifier and a long file name that cannot fit on one line, plus minor note 1.
7. **Redesigned labs: correct and legible.**
   - Context lab: all 1,066 states match an independent calculation.
   - Kernel lab: all 384 states match the stored weights and an independent SVD truncation (largest difference 5 × 10⁻⁷), including the two-decimal cells, "≈0" and the accessible names.
   - Digit lab: 11 states (four multipliers, seven pixel edits) match a PyTorch forward pass to four decimals. The image and bars sit side by side, and the pixels are 24 px squares at 390. The prose after the lab matches it.
   - Label check: 0 issues over 305 context and 384 kernel states at each of 390, 768 and 1280. The smallest label in these two labs is 13.54 px.
   - Control distance, under the 2026-12-04 gap rule: the largest gap from any control to anything it changes is 775 px at 390 (screen 844) and 745 px at 1280 (screen 900), both in the boundary lab.
8. **Regressions: none.** 41 other drawings have 0 label issues at each width, with a smallest label of 12.50 px at 390. The JSX comma and run-on scans are clean. Process-word and "older/newer" hits all have their plain meaning. There are no page errors.
9. **Ledger: correct.** All 23 revision-8 content hashes match the raw bytes. The `implementation.reviewedFiles` list is still the October one, so 9 of its 45 entries are out of date. Refresh it when the implementation phase is closed.

### Minor (do not block)

1. **Shared reader header.** At 390 px with a 32 px font the page title breaks as "Convolution / s". The title is 64 px with `overflow-wrap: anywhere`, so this is a shared style, not this topic. Fix: a smaller title size at narrow widths.
2. The stale `reviewedFiles` entries in item 9.

### Coverage limits

- The full grid sweep of the six unchanged labs was not repeated: those runs crashed or hung. For their leak check I reused the 5,375 states collected in the first closure, after confirming that each lab's current default drawing is among them.
- The context lab's 1,066 states were checked numerically but not text-searched for leaks. Its labels follow one fixed template, which I read.
- The page-wide word-split scan ran before the two lazy labs (digit and kernel) had mounted. I checked those two for splits from the 390 px screenshots.
- Gaps were measured with each slider at both ends and its default, from every choice-button state. In the digit lab that covered six selected pixels for each multiplier.
- The digit lab's numbers were checked in the 11 states above, not in every reachable image.
