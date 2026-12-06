# Landmark Architectures: LeNet, AlexNet, VGG, ResNet & EfficientNet — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet.jsx` (2026-10-04 14:05);
- `src/learn/components/lesson-labs/` `LandmarkAnatomyFigures.jsx` (10-04 14:18), `LandmarkArchitectureLabs.jsx` (10-04 14:03), `LandmarkFamilyIntuition.jsx` (10-03), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `public/learn-assets/landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet/` (`architecture-experiments.py`, `landmark_builders.py`, `calculated-inputs.json`, `native-verification.json`, `recorded-feature-maps.json`, `data-provenance.md`, `digits-400.csv`; 09-24/09-26).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is the current source and the source was judged as rendered.

Ledger: revision 6, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet/reading-flow-revision.md`, with `reading-flow-review.md` (no material gaps, nine minor) and its closure. `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The record's "Remaining issues" (SVG text does not grow; the diagram key's middle row is dense) remain; its line "The independent review has not yet been run" is stale (the review and closure follow it in the same file).

Classification: **targeted fixes, not a reading-flow rework.** Every family is drawn as a real block diagram in one consistent vocabulary (operation boxes, C × H × W chips, ⊕/‖/⊗ merges, skip rails), each before its walk-through, and the anatomy, composition and contrast jobs are covered (small classifier, LeNet, AlexNet, VGG, Inception, ResNet, depthwise, SE, MBConv, scaling, route families, CAM). The defects are: practice leaks, revision language, tables scrolling at 390, collided/overflowing plot labels, controls far below tall stacked drawings, and the SE excitation drawn as a formula line.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124, torchvision 0.21.0; nothing installed; the page names Python 3.12.14, PyTorch 2.14.0+cpu, torchvision 0.29.0, NumPy 2.3.5, scikit-learn 1.9.1):
- §9 class-map program (shown "Output:" block `[[ 2.  3.]\n [-2.  5.]]\n2.5 2.5`): stdout **byte-identical** (the block omits only the final newline).
- `architecture-experiments.py`: runs (217 s). Its stdout is not shown on the page. All twelve final development values reproduce the §8 table (e.g. plain 116/115/112, CE 0.1180/0.2325/0.3061; parallel 119/117/115; inverted 116/112/117, CE 0.1971/0.3331/0.0928). The written `calculated-inputs.json` differs from the published file only in the four version strings and 111 low-order float digits (max 5.7 × 10⁻⁶ in saved logits); not byte-identical, no page number changes.
- `landmark_builders.py --family vgg16`: prints `vgg16 138357544 (1, 1000)`, matching the page. `--family resnet18 --compare` and `--family efficientnet_b0 --compare`: "matched-state max difference 0.0" with torchvision 0.21, matching the page's "maximum absolute logit difference 0" (VGG/AlexNet compare runs were not repeated: they allocate two full models; the page says to run them individually).
- The pretrained ResNet-18 photograph example downloads weights and needs a local photograph; not run (the page says so and shows no output).
- No shown output on this page is hand-written or re-serialised.

Recomputed with Python -B (all correct): 576 × 128 = 73,728 weights and 14,450,688 MACs; VGG trunk 14,714,688, head 123,642,856, total 138,357,544, Adam storage 1,644,232,704 bytes; Inception naive 387,072 / reduced 163,328 (× 784 = 303,464,448 MACs); bottleneck 69,632; projection block 230,144; depthwise 8,768 and 1,718,528 MACs (8.41×); compound 1.92027, 2.108304, 3.687437; the scaling readout (224 → 296 px); practice 1 (43,911 / 903), 2 (25,600 / 36,864), 4 (map [[−1,0],[4,−1]], score 0 → −1), 8 (10,080 + 6,480 + 5,050 + 9,680 = 31,290). Script `scratchpad/review/dl0811/recompute.py`.

Evidence: `scratchpad/review/dl0811/land/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font, html font-size 32px; `scan.json`, `runall.out` with minfont and labelcheck), `scratchpad/review/dl0811/run/land/`. Screenshots in this folder are listed under the findings.

## Material findings

1. [D] **Practice answers and setup are printed in the body.**
   - **Practice 2 (5×5 versus 32 → 64 → 32):** the §3 table "Equal support does not imply equal computation" has the row "Two 3 × 3, C → 2C → C | 36C²", and the prose before it says the saving is not automatic "when the intermediate width changes". With C = 32 that row is the answer 36,864 > 25,600.
   - **Practice 5 (benchmark curve):** §3 already uses the same setup ("one CNN … 18.2% validation top-5 error; five CNNs … the seven-network submission involving extra pretraining has 15.3% test error. These are different evaluation setups. Do not place 16.4 on a graph labeled 'the winning single model'").
   - **Practice 1 (head budget):** the §5 construction check ("replace VGG's original head with global averaging and a seven-class linear layer … 3,591 head parameters") is the same calculation with 512 instead of 128 channels.
   - Fix: practice 2 with a different intermediate pattern (e.g. three 3×3 layers with a 1×1 reduction) not tabulated; practice 5 with a different trap (e.g. a speed chart that mixes batch sizes and precisions); change the construction check to a different head (e.g. 2×2 adaptive pooling) so practice 1 is new.
2. [E] **Tables scroll sideways at 390 px.** Five tables: "Three different budgets" (373/350), "Equal support…" (360/350), the twofold-budget allocation (600/350), the four-body results (500/350) and the comparison lab's checkpoint table (600/350). Fix: card layout below 40 em, or split columns (e.g. the results table into "cost" and "seed results" tables).
3. [E] **The development-curve plot's end labels collide and leave the drawing.** At 1280 the "Plain" and "Residual" end labels overlap for seed 3, "Parallel branches" and "Inverted with gate" overlap "Plain" and are drawn outside the SVG; at 390 the end labels are 10.7 px. Evidence: `comparison-labels-collide-1280-32px.png`, `runall.out` labelcheck. Fix: place end labels with collision avoidance (offset by value order, leader lines), shorten to "Parallel"/"Inverted", and give the plot a right margin wide enough for the longest label.
4. [C/E] **Controls far from what they change.** At 1280 with 32 px text, the selectable small-network drawing is 2,347 px tall and its "Body in the middle slot" choice sits under the whole stack, about 1,200 px below the body it swaps; the MBConv/bottleneck drawing (1,946 px), the class-score lab (1,764 px, sliders ≈ 1,000 px below feature B's grid) and the SE lab (1,497 px) also put their controls more than a screen from the element they change. Fix: place the body choice directly above the body slot; in the score lab put the two sliders under feature B; in the MBConv figure place the two variants side by side at ≥ 60 em and the switch above them otherwise.
5. [B] **Revision and author words attached to programmes, runs, files and outputs.** "The recorded run used Python 3.12.14…"; "in the recorded environment"; "the complete supplied program", "loads the supplied data", "The supplied subset"; "were checked for this bridge on 22 September 2026"; "it was not executed here: no external photograph or pretrained weights were downloaded. The offline matched-state construction comparisons above were executed"; links "Executed construction, boundary and environment checks", "Execution evidence and limits", "Complete measured experiment record", "retained numerical outputs"; references "The relevant slide content and the creator's video description were reviewed; no claim of watching the complete video…", "the AlexNet, VGG and ResNet pages were read for this revision"; lab titles "Recorded development curves…", readout "Markers are recorded checkpoints". The linked `data-provenance.md` says "The website now exposes the stated computations, recorded results and deferred feature-map/code…", "already retained in the preceding convolution packet", "manuscript reports all seeds", "author-checks.py separately counts…", "Results are retained in author-check-results.json". Fix: describe the subject ("Results with Python 3.12, PyTorch 2.14", "the program", "this example needs a photograph and downloads weights"), drop reading-status sentences from the references, rename the links ("Construction checks", "Measured results (JSON)"), and rewrite the provenance file for learners.

6. [E] **Raw underscore subscripts in learner prose.** Mathematical symbols are set as code with literal underscores: "a dense `k × k` convolution with `C_in` input and `C_out` output channels", "At `H_out × W_out` output positions", "`9 C_in C_mid + 9 C_mid C_out` must be compared with `25 C_in C_out`", "Let `A_c(h,w)` be the final map", "let `w_kc,b_k` be the weights", "Then `z_k=b_k+mean(M_k)`" — while the adjacent displayed equations typeset the same symbols. Fix: use `InlineMath` for every symbol (C_in → C_{\rm in}, A_c(h,w), w_{kc}, z_k = b_k + mean(M_k)).

## Diagram and illustration gaps

1. **SE excitation (§5)** — step 3 of `SqueezeExciteFigure` is a formula line ("hidden h = max(a − b, 0) = 1, then g = sigmoid([h, −h])"). Proposed drawing: the two squeezed values s_A = 2, s_B = 1 as violet circles, amber weights on two wires into one hidden unit h (ReLU box), two amber wires out to two sigmoid boxes, gates 0.731/0.269 as violet bars that then multiply the channel grids (⊗). This also makes "channel B's level sets channel A's gate" visible as a wire.

## Minor findings

1. [E] The AlexNet stride figure's labels are 11.3 px at 390 (below the 12 px bar); scale the narrow layout.
2. [C] The compound-scaling drawing's input squares are 30–50 px at 1280; the resolution change (224 → 296) is hard to see. Draw the squares at a scale where the ratio is visible.
3. [B] The record's "Remaining issues" still says "The independent review has not yet been run" although the closure follows; update the record.
4. [E] KaTeX displays and code blocks scroll at 390/768/1280 (known shared follow-up; not blocking).
5. [B] Torchvision 0.29 / torch 2.14 statements (e.g. `inception3a` has 155,136 weights; matched-state comparisons) describe newer releases than the local check; ResNet-18 and EfficientNet-B0 matched-state comparisons do reproduce with torchvision 0.21.

## Verified clean

- No page overflow, no console errors, no raw `_`/`^`/TeX and no literal undefined/null/NaN/Infinity at 390/768/1280 (html font-size 32px confirmed); textclip finds no clipped text.
- `node scripts/find-jsx-comma-text.mjs` reports nothing; the JSX run-on scan finds only attribute lines.
- All block-diagram labels are ≥ 21.8 px at 390 except the two items in findings 3 and minor 1.
- Colour roles follow the module vocabulary and the closure ruling (cyan supplied chips, violet computed, amber learned counts, white selected outline, SE value grids amber/blue with numbers). Green is only shared chrome.
- Every practice solution was opened and read; all arithmetic recomputes.
- Data flows top to bottom in every block drawing and the lead sentences say so; no left/right wording for stacked panels.

## Corrections

Fixed on 2026-12-03 (uncommitted, not staged). Each item below names what changed; evidence paths follow.

**Material findings**

1. **Practice answers in the body.** The §3 row "Two 3 × 3, C → 2C → C | 36C²" is gone (table renamed "Equal support at equal width"). Practice 1 is now a plant-disease head (80 channels, 6 × 6, 12 classes: 34,572 flattened versus 972 pooled). Practice 2 is now a 7 × 7, 40 → 40 layer (78,400) against Route A (12,400) and Route B (179,200). Practice 5 is now a speed chart (P, Q, R) in which only "P dominates R" is supported. The §5 construction check now uses AdaptiveAvgPool2d(2) + Linear(512·2·2, 20) = 40,980 head parameters, which is not a practice calculation. `leak-check.py` (in this folder) searches every practice's answers and setup phrases in the body, every reachable lab state (231 per width, 693 total), `data-provenance.md` and `calculated-inputs.json`.
2. **Tables scroll sideways.** All lesson tables use a new `LandmarkTable` (in `LandmarkArchitectureLabs.jsx`) that switches to labelled cards whenever the table would be wider than its column. At 390 px all ten tables render as cards. Page overflow and scrollers are 0 at 390/768/1280.
3. **Curve end labels.** `LearningPlot` uses a 380 × 262 viewBox and short names (Plain, Residual, Parallel, Inverted), with an axis title. `placeEndLabels` clamps each label to the plot first, then separates labels (22-unit gap, back-propagating on overflow) and draws leaders. Chart text is 14 px with a dark halo. labelcheck and labelcheck-fill report 0 issues at 390/768/1280 in every state (all seeds × checkpoints).
4. **Controls far from what they change.** These drawings are now static, so they have no controls: Inception (naive and reduced side by side), ResNet (three blocks), MBConv versus bottleneck (a pair) and the four §8 bodies (a grid with their costs). The prose is reworded to match. The SE controls sit directly under the step-1 grids. Score-lab sliders sit under the feature maps. The compound-scaling slider comes first. Measured figure-local from each control to every element it changes, at 390/768/1280 with 32 px text, all 35 changing controls are within one screen (largest distances 834/761/761 px). The 4 "ctrl>screen" entries are already-selected options that change nothing.
5. **Revision and author words.** Programme, run and reference wording now describes the subject ("Results with Python 3.12, PyTorch 2.14…"). Reading-status sentences are gone. The links are renamed "Construction checks, versions and limits", "Data, versions and limits" (both → `data-provenance.md`) and "Measured results (JSON)". `native-verification.json` is no longer linked. Lab titles and readouts no longer say "recorded" or "supplied". `data-provenance.md` is rewritten for learners: it has no author/process notes, practice answers or internal file names. Every code block has a learner-facing file name (`resnet18_photo.py`, `run-experiment.txt`, `residual_excerpt.py`, `training_loop.py`, `class_map.py`, `class_map_output.txt`). Subject uses of "unchanged" were reworded as well. A rendered-text scan for new/original/earlier/retained/preserved/witness/supplied/accepted/fixture/recorded finds only subject uses ("new channels", "earlier patterns").
6. **Raw underscore subscripts.** C_in, C_out, H_out × W_out, the C_mid comparison, A_c(h,w), w_{kc}, b_k, z_k = b_k + mean(M_k), and the compound-scaling exponents/constraint (α^φ…, αβ²γ² ≈ 2) are all set with InlineMath.

**Diagram gap**

- **SE excitation.** The new `ExciteNetwork` SVG shows the squeezed means as violet circles, amber ±1 weights on wires into a ReLU unit, two sigmoid boxes and gate bars, then ⊗ into the channel grids. Steps are "1 · Feature maps U", "2 · Squeeze to means, excite to gates" and "3 · Scale (⊗) by the gates". The prose refers to steps 2 and 3.

**Minor findings**

1. The AlexNet stride figure uses a 330 × 132 viewBox. Minimum label size at 390 is now ≥ 12 px (sweep labelIssues 0).
2. The compound-scaling input squares are drawn at 4.5 rem × resolution ratio, so 224 → 296 is visible.
3. The "Remaining issues" line in `reading-flow-revision.md` no longer says the review has not been run.
4. The KaTeX/code-block scroll is unchanged: it is a shared reader follow-up (shared CSS is out of scope).
5. Version statements were checked: "(Torchvision 0.21 and 0.29)" is attached to inception3a = 155,136 (verified locally on 0.21). A sentence states that the ResNet-18 and EfficientNet-B0 matched-state comparisons reproduce on 0.21. The reconstruction error is shown as 5.72 × 10⁻⁶ (verified).

**Word breaks:** the wordbreak checker showed mid-word splits at 768 px, caused by the reader's inherited `overflow-wrap: anywhere`. They were in the SE gate tiles ("1.462", "0.269"), in code inside the version table (`resnet18`, `efficientnet_b0`) and in a 65-character inline code expression in practice 8. Fixes: the tiles now size to their content (`minmax(2.2rem, max-content)`, nowrap). Table code is nowrap, so a table too narrow for it switches to cards. The practice now names `p.numel()`, `features[3][1]` and `efficientnet_b0()` separately. A 390 px probe also found more splits. Three code-header file names were shortened to fit (`resnet18_photo.py`, `residual_excerpt.py`, `training_loop.py`). The Inception pool label now reads "1 × 1 conv, 192 → 32, + ReLU", in line with the other branches. Solution arithmetic now has spaces around its operators so it wraps between terms. `requires_grad = False` is spaced the same way. `nn.AdaptiveAvgPool2d(2)` has a break opportunity after `nn.`. The probe (`fix-dl10/wbprobe.cjs`, which ignores hyphens) now reports only breaks after en dashes ("B1–B7", "§§3–4", "0–16"). Those are normal line-break opportunities.

**Other changes:** "Original 8" → "Input 8" (family intuition). "VGG-16's own head" bar label. The DiagramKey says "A cyan chip enters the drawing from outside".

**Open items (not fixed here)**

- `scripts/verify-landmark-flow.mjs` and `scripts/verify-landmark-architecture-native.py` still pin the old lesson text and the old 3,591-parameter head. They need re-pinning by whoever owns the verifiers (no verifier was edited).
- `architecture-experiments.py` and its `calculated-inputs.json` still contain a `changed_practice` block. That block holds the retired answers 25,600, 903 and 43,911, plus a `shape_fixtures` key name. Removing it changes programme logic and its result file. A local rerun (torch 2.6, sklearn 1.7) reproduces the final metrics but differs from the shipped file at about 6 × 10⁻⁶ in 111 values, so the stated environment (torch 2.14, sklearn 1.9.1) cannot be reproduced byte for byte here. Recommendation: drop `changed_practice`, rename `shape_fixtures` → `shape_examples`, and rerun in the stated environment. No current practice answer appears in either file.
- `native-verification.json` keeps author wording but is no longer linked from the lesson.
- Leak-check residuals are coincidences: "60,000" is LeNet's historical parameter count and also practice 7's MAC limit, and the "^" is the KaTeX hat glyph in ŷ.
- KaTeX/code horizontal scroll: shared follow-up (minor 4).

**Evidence** (scratch, `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl10`): `s390.json`, `s768.json`, `s1280.json` with `-text.json`/`-states.json` (sweeps: over 0, scrollers 0, labelIssues 0, svgDefault 0, errors 0, 231 states per width). Also `leak.out`, `sweep*.log`, and the reviewer checkers (labelcheck, labelcheck-fill, textclip, boxedge, arrowtext, wordbreak, minfont) run on `dist-fix-dl10` at port 7068 with a 32 px default font. The `rerun0/` directory holds the local programme rerun.

## Closure

Closure review, round 1, 2026-12-03, by an independent closure reviewer who did not write the fixes.
**Verdict: not accepted. Five material defects remain (M1–M5 below).**

**Build checked.** `dist-review104` on http://localhost:4794, build started at 22:17:44. Every topic source, CSS file, data file and public asset is older (the newest are the topic `.jsx` at 21:54:29 and `landmark-anatomy-data.json` at 21:53:17). Every check used a direct load of the topic URL in Edge with a real 32 px default font (html 32px, body text 23.04px) at 390, 768 and 1280.

### What was checked

- **Browser sweep (`check.cjs`), at each width:**
  - page overflow, sideways scrollers, mid-word splits and clipped text;
  - SVG labels with labelcheck-fill (size, outside, overlap, stroke or fill over text), with arrowheads treated as obstacles;
  - every lab driven through every reachable state, 232 per width: LeNet 7 boxes, composition 9 cells, head 2 × 14, SE 2 × 17, scaling 4 × 4, comparison 3 × 3 × 2, score 9 × 13, saved maps 2;
  - for each control, the distance to the farthest element it changes.
- **HTML drawings (`htmloverlap.cjs`):** text overlap, borders through text and text outside the figure. 0 issues at every width.
- **Skip-rail placement:** `rail.cjs`.
- **Screenshots:** in `shots/`.
- **Leak check (`leak.py`).** I recomputed every practice answer:
  - P1: 34,572 and 972.
  - P2: 78,400; Route A 12,400 (6.32× fewer); Route B 179,200 (2.29× more).
  - P3: 1,152 and 73,728.
  - P4: [[−1,0],[4,−1]], score 0 → −1.
  - P5: only "P dominates R".
  - P7: parallel and inverted qualify.
  - P8: 10,080 + 6,480 + 5,050 + 9,680 = 31,290 (depthwise 6,000).

  I searched for these answers in:
  - the body with every details element open, SVG text and aria labels;
  - every lab state at all three widths;
  - `architecture-experiments.py`, `landmark_builders.py`, `data-provenance.md` and `native-verification.json`;
  - the numbers and keys of `calculated-inputs.json` and `recorded-feature-maps.json`.

  I opened and read every solution.
- **JSX comma check:** `node scripts/find-jsx-comma-text.mjs` on the four topic `.jsx` files reports nothing.
- **Source scans:** nothing for JSX line-break run-ons, control bytes, TeX outside `InlineMath`/`MathBlock`, or older/newer/unchanged wording. Every TeX hit is inside a math component. The only zero-width spaces in the rendered text are KaTeX's own. `nn.<wbr />AdaptiveAvgPool2d` copies cleanly.
- **§9 class-map program:** rerun from the rendered code. Its stdout is byte-identical to the shown output, apart from the final newline.
- **Ledger:** all 17 `content.files` raw-byte SHA-256 values in `ledger-row-proposal.json` match the working tree.

### Closed

- **Finding 1 (practice leaks).** No current practice answer or distinctive setup appears in the body, drawings, lab states, provenance or JSON. I judged the residuals as follows; none is a leak:
  - "60,000" is LeNet's exact trainable count (156 + 12 + 1,516 + 32 + 48,120 + 10,164). It says nothing about which candidates fall under a 60,000-MAC limit.
  - "73,728" in §3 (576 × 128 weights) is a different quantity from practice 3's MAC count.
  - The score lab's B weight of −0.5 cannot reproduce practice 4, because A's weight and the bias are fixed at 2 and 0.5.
- **Finding 2 (tables).** No table scrolls at any width. At 390 every lesson table renders as cards. No token splits inside a table cell or card at 390, 768 or 1280, in any state.
- **Finding 3 (curve labels).** 0 label issues in all 18 states at every width. End labels are at least 12.9 px at 390.
- **Finding 6 (subscripts).** Every symbol is typeset. The rendered text has no raw `_`, `^` or TeX.
- **SE diagram gap.** `ExciteNetwork` matches `channelContext` exactly: h = ReLU(mean_A − mean_B), gates sigmoid(h) and sigmoid(−h), wires +1/−1 in and +1/−1 out. Checked states:
  - default (means 2 and 1): h = 1, gates 0.7311/0.2689;
  - uneven A with B = 0: h = 2, gates 0.8808/0.1192, A × gate = 3.523 and 1.762;
  - B = 4: h = 0, gates 0.5/0.5.

  No label collides in any of the 34 states.
- **Inception.** The pool branch reads "1 × 1 conv, 192 → 32, + ReLU" (6,144 weights). The totals 387,072 and 163,328 recompute, and so does torchvision's `inception3a` count of 155,136.
- **Code file names** are learner-facing: `resnet18_photo.py`, `residual_excerpt.py`, `training_loop.py`, `run-experiment.txt`, `class_map.py`, `class_map_output.txt`.
- **Process words.** The rendered page has none, including "unchanged". "historical", "newer recipe", "projected skip" and "inspected on development rows" are subject uses.
- **Minors 1, 2, 3 and 5.** Closed. Stride labels are 14.85 px at 390, and the 5.72 × 10⁻⁶ figure recomputes from the published JSON.

### Remaining material defects

**M1. `native-verification.json` is still public.**
- *Where:* it sits in `public/learn-assets/…/` and in `dist-review104`, is served with HTTP 200, and is listed in the ledger's content files. Unlinked public files are still deployed.
- *Content:*
  - author and process wording: "conserved packet value; producer/data bytes unchanged", "recorded in the design", "full producer was executed separately22September";
  - run-on words: "Allfive", "has3591head", "batch2x7output", "both64and96", "within8e-6", "StandaloneCAMcode", "both2.5score", "pairedforward";
  - the retired 3,591 head count.
- *Fix:*
  1. Delete the file from `public/`.
  2. Make `scripts/verify-landmark-architecture-native.py` write its result under `docs/teaching/deep-learning-beginner/landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet/`. Line 104 currently writes it into the asset folder.
  3. Drop it from the ledger's file list.

**M2. `changed_practice` and `shape_fixtures` in the downloadable program and its "Measured results (JSON)".**
- *Problem:* the published block is named "changed_practice" and holds retired answers (25,600, 903, 43,911 and 18,432), and one key is named "fixtures". This is revision and process language attached to a programme and its output, so it is not acceptable to learners.
- *Constraint:* the JSON must not be hand-edited.
- *Minimal acceptable fix:*
  1. In `architecture-experiments.py`, delete `changed_practice`, rename `shape_fixtures` to `shape_examples`, and change the docstring "per supplied batch" to "per input batch".
  2. Do a real local rerun and publish its `calculated-inputs.json` verbatim.
  3. From the same run, regenerate everything derived from it: `recorded-feature-maps.json` (renamed, e.g. `saved-feature-maps.json`; see m2) and `src/learn/data/landmark-architecture-measurements.json`.
  4. Restate the environment on the page (the §8 sentence "The results below come from …") and in `data-provenance.md`. Recompute the 5.72 × 10⁻⁶ figure.
  5. Confirm every displayed value, then rerun the verifiers.
- *Why the saved maps must come from the same run:* I compared the fixer's rerun (`fix-dl10/rerun0`, torch 2.6) with the published file.
  - All final metrics, checkpoint correct counts and cross-entropies agree at the 6 dp that the §8 table shows.
  - However, 53 of the 160 saved seed-1 logits differ at 6 dp, and the §9 lab prints the parallel model's logits and probabilities at 6 dp.
  - So the saved-map file cannot be kept from the 2.14 run.
- A rerun in the stated environment, if one is available, is equally acceptable.

**M3. Controls more than one screen from what they change.**
I measured to the farthest changed element. The fixer's 834/761/761 figures are distances to the nearest one.
- *SE figure:* the "0, 4, 2, 2" choice rewrites the readout. The readout's top is 944 px below the choice at 1280 (viewport 900) and 1,018 px below at 390 (viewport 844).
- *Comparison lab:* the seed and body choices rewrite the checkpoint table. At 390 the table starts 1,072 px below the seed buttons. As 12 cards it also runs about 7,500 px (390) and 5,000 px (1280) below the controls.
- *Saved-maps lab:* the specimen choice rewrites the ten-logit table. At 390 it starts 1,068 px below the choice. It ends about 3,270 px (390) and 1,330 px (1280) below.
- *Fix:*
  - SE: put the readout directly under the controls, or move the controls so that step 1, step 3 and the readout all fall within one screen.
  - Comparison: move the checkpoint table out of the lab as a static table of all 12 fits, or link the JSON and keep only a compact final-value line in the lab.
  - Saved maps: render both specimens' logits as static tables outside the lab, or keep only the chosen and compared classes in the readout.

**M4. Mid-number splits in the score lab at 390.**
- *Where:* the "w × feature B" map and the class map. Numbers split inside the value whenever B's weight is ±0.5, ±1.5 or ±2.5: "−2.|5", "−0.|5", "−17|.5", "12.|5", "10.|5". There are 12 such cases; `shots/w390-score-7-m2.5.png` shows cell 7 with weight −2.5.
- *Fix:* give `.landmark-grid` cells the same treatment as the SE tiles (nowrap, `minmax(…, max-content)` columns), or use a smaller font at narrow widths.

**M5. Skip rails fall below the branch at 390.**
- *Where:* all seven skip blocks wrap their dashed rail under the last branch box: the three ResNet blocks, MBConv and the bottleneck, and the two skip bodies in §8 (`rail.cjs`, `shots/crop-w390-14.png`). At 768 and 1280 the rails stay beside the branch.
- *Problem:* the skip then reads as a step after the branch. That contradicts the key ("a route that skips around the boxes beside it") and §4 ("the skip is the dashed rail beside it").
- *Fix:* keep the rail beside the branch at every width, for example with a non-wrapping two-column grid, a narrow rail column and smaller rail text.

### Minor

- **m1.** The shared reader header splits "Architectur|es:" at 390. This is a shared component, not topic source.
- **m2.** The file name `recorded-feature-maps.json` carries "recorded". The page does not link it, but anyone can fetch it. Rename it during the M2 regeneration.
- **m3.** The comparison readout prints "0.118", dropping the trailing zero, where §8 and the provenance print 0.1180. Use fixed 4 dp.
- **m4.** The Inception channel strip draws 64/128/32/192 (and 64/128/32/32) as equal-width cells. The strip shrinks to its content, so the `flex: c` ratios never apply. Give the strip a width.
- **m5.** The DenseNet rows wrap at 390 (and the last row wraps at 768), while the caption says "to its left".
- **m6.** KaTeX displays and code blocks scroll at every width. This is a shared follow-up.
- **m7.** As the fixer notes, `scripts/verify-landmark-flow.mjs` and `verify-landmark-architecture-native.py` still pin the old text. Re-pin them before integration. After the fixes, recompute the ledger proposal: M1 removes a listed file and M2 changes three.

**Evidence:** `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dl10/`
- `check.cjs` with `check-{390,768,1280}.out` and `.json`
- `htmloverlap.cjs` and `htmloverlap.out`
- `rail.cjs`
- `shots.cjs` and `shots/`
- `leak.py`
- `class_map.py` with `class_map_run.txt`

## Corrections (closure round 2)

Fixed on 2026-12-03 (uncommitted, not staged).

**M1. `native-verification.json` is no longer public.**
- The file is deleted from `public/learn-assets/…/`. In the rebuilt dist its URL falls through to the site's HTML page.
- `scripts/verify-landmark-architecture-native.py` now writes it to `docs/teaching/deep-learning-beginner/landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet/native-verification.json`. Its report strings no longer run words together.
- Its retired 3,591 check is re-pinned to the §5 construction: `AdaptiveAvgPool2d(2)` + `Linear(512·2·2, 20)` = 40,980 head parameters, with a batch 2 × 20 output at 64 and 96 px.
- It is dropped from the ledger's file list.

**M2. Real local rerun; the published programme and its outputs come from one run.**
- `architecture-experiments.py` changes:
  - the `changed_practice` block is deleted;
  - `shape_fixtures` is renamed `shape_examples`;
  - "per supplied batch" now reads "per input batch".
- It was rerun unmodified in a clean scratch folder (`fix-dl10/rerun1/`) with Python 3.12.8, torch 2.6.0+cu124 (CPU, one thread), NumPy 2.4.4 and scikit-learn 1.7.2. Its `calculated-inputs.json` is published byte for byte (`cmp` identical).
- The packet copies in `docs/teaching/drafts/<id>/` (`architecture-experiments.py`, `calculated-inputs.json`) were updated to the same bytes, so the verifiers' identity checks hold.
- From the same file, the derivation in `scripts/generate-landmark-architecture-lesson.mjs` (lines 16–18) regenerated two files: `src/learn/data/landmark-architecture-measurements.json` and the seed-1 maps, renamed `saved-feature-maps.json` (m2). Before the rerun, I confirmed that this derivation reproduces the previous two files byte for byte (`fix-dl10/derive.mjs`). `recorded-feature-maps.json` is deleted.
- The lab now fetches `saved-feature-maps.json`. The flow, models and browser verifiers point at the new name.
- Every shown value was checked against the new run at its displayed precision:
  - All checkpoint correct counts are identical, and every cross-entropy is identical at 6 dp. So the §8 table (4 dp), the plot and the comparison readout are unchanged.
  - The specimens are still sources 251 and 379, with the same actual and predicted classes in all four models.
  - The seed-1 logits change at the 6th decimal (5–8 of 10 per specimen), but no probability changes at 6 dp. The page reads both straight from the new file.
  - The largest float32 reconstruction error (`cam_reconstruction_max_error`) is still 5.7220458984375 × 10⁻⁶, so "5.72 × 10⁻⁶" stands. The verifier's float64 scalar-loop maximum is 7.10 × 10⁻⁶, within its 8 × 10⁻⁶ bound.
- The §8 sentence now reads "Python 3.12.8, PyTorch 2.6.0, NumPy 2.4.4 and scikit-learn 1.7.2, run on the CPU with one thread". `data-provenance.md` says the same and names the 2.6.0+cu124 build.
- The published programme and `calculated-inputs.json` now contain no `changed_practice` or `fixture` key and none of 25,600, 903, 43,911 or 18,432 as a practice block.

**M3. Controls within one screen of every part they change.** I re-measured with the closure reviewer's `check.cjs`, which measures to the farthest changed element and covers every button, slider step and clickable cell.
- **SE:** the controls and a one-line readout now sit directly under the step-2 network, between step 1 and step 3. The case explanation became a static caption after step 3, so it no longer changes with the controls. The prose lead was updated.
- **Comparison lab:** the checkpoint table is removed from the lab. The readout gives the final development and training counts with cross-entropy at fixed 4 dp (m3: "0.1180"). The §8 table above already lists every fit's final development results.
- **Saved-maps lab:** the ten-logit table now sits outside the lab, as one static table that shows both saved images' logits and probabilities side by side. The specimen choice changes only the drawing and the readout.
- Results (largest distance from any control to the farthest part it changes): 793 px at 390 (viewport 844: the saved-maps specimen choice), 729 px at 768 (viewport 1,024) and 729 px at 1280 (viewport 900: the score lab's cell slider). The SE controls reach at most 755, 619 and 619 px.

**M4. Score-lab tiles.** `.landmark-grid` cells are nowrap, with content-sized columns (`minmax(min-content, 1fr)`) and `font-size: min(.9rem, 5vw)`. No number splits at any width in any of the 117 score states.

**M5. Skip rails.** `.la-skipblock` is now a non-wrapping two-column grid (`minmax(0, 3fr) minmax(min-content, 1fr)`). The rail text scales down at narrow widths (`min(.78rem, 4.4vw)`) and never breaks inside a word. `rail.cjs` reports all seven rails beside their branch at 390, 768 and 1280.

**Minor**
- m1: the "Architectur|es:" split is in the shared reader header (shared CSS and title), which this topic does not control. Left as a shared follow-up.
- m2: renamed to `saved-feature-maps.json` (see M2).
- m3: the comparison readout prints cross-entropy with `toFixed(4)`.
- m4: the Inception channel strip has `width: 100%`, so the `flex: c` ratios apply. The 32-channel cell keeps a minimum width that fits its label.
- m5: the DenseNet caption now reads "every layer reads all the groups that come before it in its row". That is true whether or not the row wraps.
- m6: KaTeX scroll is shared; left.
- m7: verifiers rerun and re-pinned:
  - `verify-landmark-architecture-native.py` passes (above).
  - `verify-landmark-flow.mjs` is re-pinned to the current design and passes 14 checks, including the 90 checks of `verify-landmark-beginner.py`. The re-pinned checks: Inception drawn twice; ResNet prose order; the cyan-chip key; eight practice tasks instead of the old practice bytes; measurements and saved maps derived exactly from the published run; anatomy data differing from the protected copy only in the pool label.
  - `verify-landmark-architecture-models.mjs` and `verify-landmark-independent.py` pass.
- Also fixed: a practice-4 solution token split after a comma at 1280. It is now spaced as `[[-1, 0], [4, -1]]`, and `leak-check.py` knows both forms. `leak-check.py` now also scans `saved-feature-maps.json` and both downloadable programs.

**Checks on the final build** (`dist-fix-dl10`, port 7068, 32 px default font, direct load): 
- `check.cjs` at 390/768/1280: page overflow 0, console errors 0, nothing wider than the viewport, no arrowhead or clipped text, and 0 label issues in every state of all 8 labs (233 states per width). Mid-word splits: none at 768 or 1280. At 390 the only one is the shared header's "Architectur|es:" (m1). No splits inside open practice solutions.
- `htmloverlap.cjs`: 0 issues at each width.
- `rail.cjs`: all seven rails sit beside their branch at every width.
- My sweeps (231 states per width): over 0, scrollers 0, labelIssues 0, errors 0.
- `leak-check.py`: the only hits are "60,000" (LeNet's parameter count; a coincidence the closure accepted) and the KaTeX hat glyph.

**Evidence:** `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl10/`
- `rerun1/`: the run's stdout, stderr and output.
- `derive.mjs`
- `rv/check-{390,768,1280}.out`, `rv/rail.out` and `rv/htmloverlap-{390,768,1280}.out`: the closure reviewer's checkers, retargeted to port 7068.
- `s{390,768,1280}*.json` and `leak.out`

## Closure recheck (round 2)

Closure recheck, round 2, 2026-12-04, by an independent closure reviewer who did not write the fixes.
**Verdict: not accepted. One material defect remains (M3: control distances). M1, M2, M4 and M5 are closed. Four minor items are open (m4 and three new ones).**

**Build checked.** `dist-review108` on http://localhost:4796. Its build started at 00:10:52 on 2026-12-04. Every topic source, CSS file, data file and public asset is older; the newest is the topic `.jsx` at 23:47:35 on 2026-12-03. All browser checks used a direct load in Edge with a real 32 px default font (html 32px, body text 23.04px).

### Closed

**M1. `native-verification.json`.**
- The file is gone from `public/learn-assets/…/` and from `dist-review108`. Its URL now returns the site's HTML page, and so does the URL of `recorded-feature-maps.json`.
- `scripts/verify-landmark-architecture-native.py` writes it only to `docs/teaching/deep-learning-beginner/<id>/native-verification.json`, a gitignored folder.
- The head check is re-pinned to 40,980, which is correct: `AdaptiveAvgPool2d(2)` + `Linear(512 × 2 × 2, 20)` gives 2,048 × 20 + 20 = 40,980. This matches the §5 construction check.
- Its report strings no longer run words together.
- It is no longer in the ledger's `content.files`. It appears only in `previousRevisions`, which is history.

**M2. `architecture-experiments.py` and its outputs.**
- *Programme changes.* An AST diff against HEAD shows exactly three changes and nothing else:
  - the docstring now reads "per input batch";
  - the dict key `shape_fixtures` is now `shape_examples`;
  - the `changed_practice` entry is deleted.
- *Rerun.* I reran it unmodified in a scratch folder with Python 3.12.8, torch 2.6.0+cu124 (CPU, 1 thread), NumPy 2.4.4 and scikit-learn 1.7.2, using `python -B -I`.
  - Its `calculated-inputs.json` is byte-identical to the published file (SHA-256 `51591ae6…`), so there are no nondeterministic differences.
  - Its stdout is identical to the fixer's `rerun1`.
  - The `docs/teaching/drafts/<id>/` copies are byte-identical to the published programme and JSON.
- *Derived files.* I applied the derivation independently to my run. Both `landmark-architecture-measurements.json` and `saved-feature-maps.json` are byte-identical to the published files.
- *Old file name.* `recorded-feature-maps.json` is gone from `public/` and the dist. No source, script, public file or the leak checker uses it as a live path, with two exceptions: historical snapshots under `docs/`, and the gated generator noted in n2 below.
- *Displayed values.* Every shown value matches the new run at its displayed precision:
  - the §8 table: all 12 correct counts, every cross-entropy at 4 dp, parameters and MACs;
  - the comparison readout in all 9 states, including "0.1180";
  - the saved-maps readout: map mean + bias and logit at 6 dp, probability at 4 dp, and all 8 class-map cells at 5 dp;
  - all 40 entries of the static ten-logit table;
  - "5.72 × 10⁻⁶", which is the largest `cam_reconstruction_max_error`, 5.7220458984375e−6.
- *Environment wording.* The §8 sentence and `data-provenance.md` state the environment truthfully. I also reran `landmark_builders.py --compare` for ResNet-18 and EfficientNet-B0 here. Both give a maximum difference of 0.0, as the provenance now says.
- *No practice answers.* The programme, `calculated-inputs.json` and `saved-feature-maps.json` contain no retired or current practice answer. The leak check covered their numbers and keys.

**M4. Score tiles.** I checked every cell × weight state (117 states) at 360, 390, 768 and 1280. No tile or title splits a number and none is clipped. The smallest font is 18.0 px at 360 and 19.5 px at 390.

**M5. Skip rails.** I swept the width from 360 to 1280 in 10 px steps.
- All seven rails stay beside their branch at every width.
- The branch content never runs into the rail.
- Rail text is at least 15.1 px (at 360) and is never clipped.
- The only line break inside rail text is at the hyphen of "12-channel" in the §8 rails, which is an ordinary hyphen break.

**Minors closed**
- m2: the saved-maps file is renamed.
- m3: the comparison readout prints "0.1180".
- m5: the DenseNet caption ("in its row") is true whether or not the rows wrap. They wrap at 360 and 390, and the last row wraps at 768.
- m7, verifiers:
  - I ran all four, backing up and restoring the evidence files they rewrite, and every one passes. `verify-landmark-flow.mjs` reports 14 checks plus the 90 torchvision count checks; it needs `LANDMARK_PYTHON` set to a Python with torch, because its default path, `scratch/dl-library-tools`, does not exist. `verify-landmark-architecture-native.py`, `verify-landmark-architecture-models.mjs` and `verify-landmark-independent.py` also pass.
  - The re-pinning does not hollow them out. The flow verifier now proves that the measurements and saved maps derive byte for byte from the published run, and that the anatomy data differs from the protected copy only in the pool label.
  - One check is weaker: the exact practice-section bytes became "eight numbered tasks". Pinning a hash of the new practice section would restore it.

### Remaining material defect

**M3. Controls are still more than one usable screen from the parts they change.**
- *How I measured (`ctrl3.cjs`).* A MutationObserver records every text node, added node and attribute that each control changes. I swept every value of the control under every option or end of the other controls. The span runs from the topmost to the bottommost edge of the control together with everything it changed, and I compared it with the viewport height minus the 57 px sticky header.
- *Why the fixer's numbers differ.* The fixer's 793, 729 and 729 px came from `check.cjs`'s `worstGap`. That value is the gap to the nearest edge of the changed element, not the span to its farthest edge. The round-1 tool reported the same quantity.

| Figure | 390 (limit 787) | 768 (limit 967) | 1280 (limit 843) |
|---|---|---|---|
| Saved maps: specimen choice | 1,715 | 1,071 | 1,071 |
| Score lab: weight slider / cell slider | 1,595 / 1,442 | 1,292 / 1,209 | 1,292 / 1,209 |
| SE: B slider / A-pattern choice | 1,449 / 1,441 | 1,259 / 1,251 | 1,259 / 1,251 |
| Comparison: seed and body choices | 1,267 | 904 (ok) | 904 |
| Head lab | 1,205 | 795 (ok) | 795 (ok) |
| Compound scaling | 1,191 | 824 (ok) | 824 (ok) |
| LeNet boxes, composition cells | ≤ 699 (ok) | ≤ 523 (ok) | ≤ 523 (ok) |

Sample geometry at 1280 (`geom-1280.out`):
- *Score lab:* the sliders sit at y 258–517. The Feature B map they change starts at y 0, and the readout's second score ends near y 1,209.
- *SE:* the controls sit at y 726–959. They change step 1's channel B tiles at y 75 and step 3's tiles down to y 1,383.
- *Saved maps:* the choice sits at y 585. It changes the input picture and both maps from y 0, and readout values down to y ≈ 1,070.

*Required fix:* every control must have all the parts it changes within one usable screen at 390, 768 and 1280.
- *SE:* put step 1 and step 3 beside the excitation network, or beside each other with the network, and keep the controls with the readout between them. At 390, shrink the tiles and the network so that step 1's top and step 3's bottom both fit.
- *Score lab:* put the two sliders beside the feature maps. Lay out the weighted maps and the class map in one row, and move the readout directly under the sliders.
- *Saved maps:* put the specimen choice above the input/map row. Shorten the readout to the changing values; the static sentences can become a caption outside the lab.
- *Comparison, head and scaling at 390:* shorten the readouts by moving their static sentences into captions, and make the seed buttons a single row.

### Minor

- **m4 (still open): the Inception strip is not proportional at narrow widths.**
  - *Cause:* `.la-strip > span { min-width: 2.2rem }` is 70.4 px at a 32 px root.
  - *At 360 and 390:* the naive strip draws 64 and 32 at the same 70.4 px width, and 128 at only 72–84 px.
  - *At 768 and 1280:* the 32-channel cell is still about 25 % wider than its share (2.20 px per channel against 1.6–1.8).
  - *Fix:* use exact proportional widths with no min-width. Put the numbers under the strip, or on leaders, when a cell is too narrow for its label.
- **n1: the practice-4 matrix still breaks inside a row.**
  - *Where:* `[[-1, 0], [4, -1]]` breaks as "[[-1, 0], [4," / "-1]]" at 1280 and as "[[-1," / "0], [4, -1]]" at 390 (`shots/p4-1280.png`).
  - *Also:* it uses hyphen-minus, while the prompt uses "−".
  - *Fix:* make the code element nowrap, or use non-breaking spaces, and use "−" consistently.
- **n2: stale names in the gated generator.**
  - *Where:* `scripts/generate-landmark-architecture-lesson.mjs` (behind `--reproduce-revision-4`).
    - Line 18 still writes `public/…/recorded-feature-maps.json`.
    - Line 44 still links `native-verification.json` from the asset folder.
  - *Risk:* if the generator is run, it would recreate the deleted public name and a dead link.
  - *Fix:* rename the output on line 18 to `saved-feature-maps.json` and drop the link. Then re-pin `verify-landmark-architecture-models.mjs`, which hashes this file.
- **n3: the ten-logit table drops trailing zeros.**
  - *Examples:* "−34.19865", "−15.04953", "0.00077" and "0.01645" appear next to six-decimal values. Probabilities below 5 × 10⁻⁷ print as "0".
  - *Fix:* use fixed 6 dp in both columns, and print "< 0.000001" for a positive probability that rounds to zero, as m3 did for the readout.
- **Not blocking, carried over:**
  - m1: the shared header splits "Architectur|es:".
  - m6: KaTeX displays and code blocks scroll sideways.
  - The §8 table prints "116 /115 /112", with a space before the slash but not after. It is unchanged from HEAD and the numbers are separated, but "116 / 115 / 112" would read better.

### Regressions checked (none found)

- *`check.cjs` at 390, 768 and 1280:*
  - page overflow 0, console errors 0, nothing wider than the viewport, nothing clipped;
  - no arrowhead over text;
  - 0 SVG label issues in all 233 lab states per width;
  - the smallest SVG label is 12.89 px at 390;
  - every table is card-based or fits.
- *Mid-word splits:* only the shared header's split at 390 (m1). There are none in open practice solutions.
- *`htmloverlap.cjs`:* 0 issues at each width.
- *Leak check (`leak.py`):* it covered every practice, P1–P8, in the body with details open, SVG text, aria labels, every lab state, the ten-logit table, the programme, `data-provenance.md` and both JSON files. The only hits are the residuals accepted in round 1: LeNet's "60,000" and the score lab's −0.5 B weight.
- *`node scripts/find-jsx-comma-text.mjs` on the four topic `.jsx` files:* clean.
- *Source scan (`srcscan.py`) found none of:* JSX line-break run-ons, control bytes, single-backslash TeX in JS strings, process words in learner text, or "older/newer" version wording. "newer recipe", "historical" and "projected skip" are subject uses.
- *Readouts:* no number runs into another number.

### Ledger

Revision 7 lists 16 `content.files`. The raw-byte SHA-256 of all 16 matches the working tree. `native-verification.json` and `recorded-feature-maps.json` appear only in `previousRevisions`.

### Verifier evidence rewrites (noted, not judged)

- **`docs/teaching/evidence/landmark-architecture-native.json`:** consistent with the new run.
  - It records the environment 3.12.8 / 2.6.0+cu124 / NumPy 2.4.4 / scikit-learn 1.7.2.
  - It hashes `calculated-inputs.json` as `51591ae6…` and includes the 40,980 check.
  - My rerun of the verifier produced identical bytes.
- **`landmark-architectures-independent-native.json`:** consistent with the new run.
  - It records torch 2.6.0+cu124.
  - The CAM maximum changed only at about 10⁻¹⁷ (7.099608431815341e−6), as the 6th-decimal logit changes would cause.
  - My rerun produced identical bytes.
  - However, `verify-landmark-independent.py` was not re-pinned. The file still reports "Executed seven-class GAP head exercise … 3,591 head parameters" and the run-ons "No12-fit rerun" and "complete16-block". It is internal only.
- **`landmark-architecture-author.json` and `author-checks-flow.json`:** consistent with the new data, but stale against the final sources.
  - They pin the topic `.jsx` at `f998330f…`. That source was edited at 23:47, after the verifier ran at 23:09, and is now `c64efb1b…`.
  - `author-checks-flow.json` also pins pre-edit hashes for `LandmarkAnatomyFigures.jsx` and `landmark-anatomy.css`.
  - My reruns pass against the current sources.

**Evidence:** `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dl10r2/`
- `rerun/`: the experiment rerun.
- `astdiff.py` and `astdiff.out`.
- `derive.cjs`.
- `ctrl3.cjs` and `ctrl3-{390,768,1280}.out`.
- `geom.cjs` and `geom-{390,1280}.out`.
- `check.cjs` with `check-{390,768,1280}.out` and `.json`.
- `htmloverlap.out`.
- `misc.cjs` and `misc.out`: rails, tiles, strips, the table and practice 4.
- `p4shot.cjs`.
- `leak.py`.
- `srcscan.py`.
- `evrun/`: verifier outputs.
- `shots/`.

## Corrections (closure round 3)

Fixed on 2026-12-04. The far-edge version of M3 was withdrawn, so this round applies the single gap rule at the end of the fix brief: the gap from a control to the nearest edge of each thing it changes, against the full viewport height.

**Correction to the round-2 section above.** It called the 793/729/729 px figures distances to the "farthest part". They are gaps to the nearest edge of each changed part; the largest such gap is reported.

**Labs changed**
- **SE:** one column again (steps 1, 2, 3), then the controls and the full state-dependent readout, which is restored. The network drawing is shorter, and its weight labels no longer touch the wires.
- **Score lab:** the sliders and readout sit beside the feature maps when the column is wide. The weighted maps and the class activation map share a row where they fit.
- **Comparison:** the checkpoint data removed in round 2 is back, as a static "Every measured checkpoint for all 12 fits" table that opens on demand (72 rows, cross-entropy at 6 dp).
- **Saved maps and head lab:** readouts hold only the values that change; the fixed explanations are notes below.
- **Compound scaling:** back to its round-2 drawing and readout.
- The smaller buttons, labels and readouts I had introduced only to save height are removed. They made text about 12.5 px for readers with a normal 16 px font.

**Minors**
- **m4:** the Inception strip cells are exactly proportional, with the channel counts underneath.
- **n1:** the practice-4 matrix does not wrap and uses "−".
- **n2:** the gated generator writes `saved-feature-maps.json` and no longer links `native-verification.json`.
- **n3:** the logit table shows fixed 6 dp, and "< 0.000001" for a positive probability that rounds to zero.
- The §8 table reads "116 / 115 / 112".
- **Verifiers:** `verify-landmark-flow.mjs` pins a hash of the practice section. `verify-landmark-independent.py` checks the 40,980 head instead of the retired 3,591, and its run-on words are fixed. All four verifiers ran last, on the final sources, and pass.

**Checks on the final build** (32 px default font, direct load, 390/768/1280)
- `check.cjs`: page overflow 0, console errors 0, 0 label issues in all 8 labs, nothing clipped. No control exceeds the gap rule; the largest gaps are 839, 740 and 740 px (limits 844, 1,024 and 900). The 390 figure is close to its limit.
- My sweeps: 231 states per width, 0 label issues.
- Screenshots at 16 px and 32 px were viewed. They exposed two defects the checkers had not reported (clipped SE tiles at 1280, and a weight label on a wire); both are fixed.
- `htmloverlap.cjs`, `textclip.cjs` and `leak-check.py` ran on the build before the last one, which differs only by a 4-unit shift of the SE drawing's viewBox. They found nothing new: only the accepted "60,000" coincidence and the KaTeX hat glyph.
- Still open and shared: the reader header splits "Architectur|es:" at 390, and KaTeX and code blocks scroll sideways.

## Closure recheck (round 3)

Closure recheck, 2026-12-04, by an independent closure reviewer who did not write the fixes.
**Verdict: ACCEPT.** M3's far-edge version is withdrawn; under the current gap rule nothing is open.

**Build checked.** `dist-review112` on http://localhost:4796 (build started 12:30:08). All 16 ledger files are older. Edge, 32 px default font, direct load, at 390, 768 and 1280.

**Round-2 minors, all closed**
- m4: the Inception strip cells are exactly proportional (64/128/32/192 draw at 53.8/107.7/26.9/161.5 px at 390). The counts are underneath.
- n1: the practice-4 matrix stays on one line at 360, 390, 768 and 1280 and uses "−".
- n2: the gated generator writes `saved-feature-maps.json` and no longer mentions `native-verification.json`.
- n3: the logit table shows 6 dp and "< 0.000001".
- Verifiers: the pinned practice-section hash matches the source, and `verify-landmark-independent.py` checks 40,980. I read these pins and recomputed the hash; I did not rerun the four verifiers.

**Changed labs**
- *Labels:* `check.cjs` found 0 issues in every lab state at each width. `htmloverlap.cjs` found 0.
- *Gaps:* the largest are 839 px (SE) and 838 px (score lab) at 390, against a limit of 844. I swept all 151 states of those two labs.
- *Comparison table:* all 72 rows match `landmark-architecture-measurements.json`. It opens without overflow.
- *Screenshots:* I viewed the SE, score and saved-maps labs at 390 and 1280, the comparison lab at 390 and 1280, and the head lab, Inception strip and open table at 390. Nothing useful was lost.

**Other checks**
- Page overflow 0 and console errors 0.
- Leaks: only the residuals accepted earlier ("60,000" and the score lab's −0.5 weight).
- `find-jsx-comma-text.mjs` is clean.
- All 16 ledger-proposal SHA-256 hashes match.

**Minor (not blocking)**
- The SE and score-lab gaps at 390 are within 6 px of the limit, so any added line there would break it.
- Shared: the header splits "Architectur|es:" at 390; KaTeX displays and code blocks scroll sideways.

**Evidence:** `scratchpad/closure/r112b/lm/` (`check-*.out`, `misc.log`, `segap.cjs`, `tabcheck.py`, `shots/`), `r112b/hash112.py` and `r112b/pins.py`.
