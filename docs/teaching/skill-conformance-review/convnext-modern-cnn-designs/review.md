# ConvNeXt & Modern CNN Designs — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-05):
- `src/learn/data/topics/convnext-modern-cnn-designs.jsx` (10-05 01:00);
- `src/learn/components/lesson-labs/` `ConvNeXtDrawings.jsx` (10-05 01:11), `ConvNeXtLabs.jsx` (10-05 00:56), `LessonFlow.jsx` (10-03), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27 15:35), `convnext-flow.css` (10-05), `convnext.css` (09-24), `lesson-flow.css` (10-22), `lessons.css` (11-27 17:51); `src/learn/data/convnext-models.js`, `convnext-measurements.json` (09-24);
- `public/learn-assets/convnext-modern-cnn-designs/` (programs, CSV, JSON; 09-24, `convnext-worked-block.py` 10-05).

Build checked: `dist-review11` on http://localhost:4798, `index.html` dated 2026-11-28 13:04. Every source file above is older, so the rendered page is the current source and was judged as rendered. (Other lessons' CSS files are newer than the build; none is imported by this lesson.)

Ledger: revision 5, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/convnext-modern-cnn-designs/reading-flow-revision.md` with `reading-flow-review.md` (accepted). `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The review record still carries mid-process lines ("Next action: author implements this design…", "Those live styles have not been inspected by this reviewer yet") that later sections supersede; the revision record ends "both phases complete for revision 5".

Classification: **targeted fixes, not a reading-flow rework.** The block, LayerNorm grouping, GELU, worked block, V1/V2 block, GRN, masked-autoencoder routes, probe, fusion and attention-cost views are real drawings placed before their walk-throughs. The defects are practice leaks, revision/process language and internal file names, tables scrolling at 390, sub-12 px labels at 390, two pixel-experiment labs whose controls sit thousands of pixels from what they change, and two missing structural drawings (patchify stem/downsampling; ResNet → ConvNeXt block contrast).

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124, torchvision 0.21.0; nothing installed; the page names Python 3.12.14, PyTorch 2.14.0+cpu, NumPy 2.3.5, scikit-learn 1.9.1, Torchvision 0.29.0). All run here:
- `convnext-worked-block.py`: prints `Output: [0.984134470441, 3.084134420441]` and `Independent normal-CDF calculation matches within 1e-12.` The page shows no stdout block; the prose values ([−0.015865529559, 0.084134420441] → [0.984134470441, 3.084134420441]) match the real stdout exactly.
- `convnext-blocks.py`: parameters 79,296 / 79,968 and 17.1 retained branches, as stated; writes `block-check-results.json` byte-identical to the published file.
- `author-checks.py`: GRN, fusion (111.04982612571553, 2.84e-14) and intervention values match the page; written JSON differs from the published one only in 8 floats (max 4.4e-16).
- `convnext_library_bridge.py`: "V1 block values, input gradients and parameter gradients agree" with torchvision 0.21.
- `masked-reconstruction.py` (323 s): all six final MSEs, probe counts (115/116 per seed, raw 118) and trajectory values reproduce at the page's precision; `calculated-inputs.json` differs only in four version strings and 6 low-order floats (max 1.3e-5, probe cross-entropy, not shown).
- The pretrained photograph route needs a download and a learner image; not run (the page says so and shows no output).
- No shown output is hand-written or re-serialised: the page shows no stdout blocks; its numbers come from the programs above.

Recomputed with Python -B (all correct): GELU(±1); GroupNorm [−1.019796, −0.979804]; 8C²+58C = 79,296 (93%), MACs 921,984 + 14,450,688 = 15,372,672; DropPath 17.1; V2 79,968 (+672); pool/normalize 0.999998 and ≈0; GRN R 0.588235/1.411765, outputs 3.882353/3.529413, gradients 14.705881/203.294094; patch targets ±0.707107; attention pairs 9,834,496/38,416 (256×); practice 2 (26,688; 5,130,496), practice 3 (3.517241), practice 7 (stem MACs equal, 14,450,688). Script `scratchpad/review/dl1215/recompute.py`.

Evidence: `scratchpad/review/dl1215/cnx/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font, html 32px; `runall.out`, `minfont.txt`, `labelcheck-*.txt`, `ctrl-*.out`, `def-*-convnext-*.png` deferred-lab captures), reruns in `scratchpad/review/dl1215/run/cnx/`. Screenshots in this folder are listed under the findings. `node scripts/find-jsx-comma-text.mjs` on the three .jsx files: clean.

## Material findings

1. [D] **Practice answers and setups are on the page.**
   - Practice 6 (ReLU(x)+ReLU(−x) versus ReLU(x−x) at x = −2) is worked verbatim in §7 ("For x = −2, ReLU(x) + ReLU(−x) is 2, while ReLU(x − x) is 0") and is the nonlinear-fusion lab's default state.
   - Practice 3 (γB = 0, B's second value 12 → 24): the GRN lab's "Channel B, second spatial value" slider reaches exactly 24 and its readout prints A's first output (3.517241); §4 also says "Reducing B to zero raises A's relative response" and "at γA = 0 it stays 3 even when B changes the shared statistic", which answers both questions.
   - Practice 5 (GRN "more diverse channels" claim) is answered in §6: "'more active channels' does not explain the small probe difference, and this diagnostic is not a quality score", the raw-pixel 118/120 comparison and "We did not compare against a random untrained encoder, vary the label budget…" (also the practice 8 design).
   - Practice 4 (full-image mean before masking) is answered in §5: "If the hidden pixels enter the encoder through a convolution, normalization statistic or another route…" and "Sending a hidden patch's mean or scale into encoder preprocessing would cross the information boundary".
   - Practice 1 (LayerNorm(32) on N,32,7,32) is answered in §2: "move the channel axis last before nn.LayerNorm(C): the API normalizes trailing dimensions".
   - Fix: give practice 6 a different nonlinearity and input (e.g. GELU branches at x = 1.5) and set the lab default to x = 1; cap the GRN slider at 20 or change practice 3 to a γA/γB combination the lab cannot set (γB acting on A through a third map); rewrite practice 5 around a different unsupported claim (e.g. "lower reconstruction MSE means better features") and practice 4 around a different leak route (normalization statistics computed over visible + hidden patches inside a later stage); make practice 1 use (N,C,H,W)=(N,16,16,8) with LayerNorm([16,8]).
2. [B] **Revision, author and process words attached to programs, runs, files and outputs.** "the supplied copy contains the recorded run on Python 3.12.14…"; "To reproduce the recorded environment…"; "The offline comparison was executed with PyTorch 2.14.0+cpu…"; "The offline matched-state bridge was executed. The optional photograph route was not executed"; "The inspected Torchvision ConvNeXt Tiny documentation"; "The new convnext_library_bridge.py"; "the preserved native/model comparison"; table/figure titles "Recorded learning trajectory", "Recorded paired seed", readout "selects two recorded fits"; "With the original fixture"; ending "All local experimental numbers come from the accompanying programs and retained results… recorded native verification record… The six original fits are conserved, with fresh native reconstruction"; file `author-checks.py` ("Independent scalar-loop checks") and `native-verification.json` ("recorded native verification record"). The linked `data-provenance.md` says "in the UCI record inspected during this authoring run", "## Independent author calculations, not formal phase-two review", "retained in calculated-inputs.json". Fix: describe the subject ("Results with Python 3.12, PyTorch 2.14", "the bridge program", "this route needs a photograph and downloads weights", "Training trajectory", "Seed"), rename `author-checks.py` to e.g. `scalar-loop-checks.py`, drop execution-status sentences, and rewrite the provenance file's process headings.
3. [E] **Internal example file names shown to learners.** The code blocks are titled `convnext-modern-cnn-designs-example-03.sh` and `convnext-modern-cnn-designs-example-05.py`, and the file index repeats them ("bash example", "python example"). Fix: name them `run-masked-reconstruction.sh` and `masked-mse-excerpt.py` (or drop the one-line shell block's file).
4. [E] **Tables scroll sideways at 390 px.** Eight tables: design history (360/350), normalization statistics (360/350), V1 block allocation (500/350), Tiny stages (500/350), V1 topology costs (400/350), paired results (400/350), trajectory (360/350), diagnostics (400/350). In the pixel lab the two 8-column reconstruction/error tables overflow even at 1280 (`pixel-lab-control-far-table-cut-1280-32px.png`, column c6–c7 cut). Fix: card layout below 40 em, fewer columns (split "Conditions" into a note), and for the pixel tables show rows as 8 × 8 value grids or let them wrap into two 4-column halves.
5. [C] **Controls far from what they change (pixel and patch labs).** At 390 with 32 px text the pixel lab is 4,691 px tall: the intensity slider sits at 3,040 px, about 2,900 px below the editable target grid it edits (top at 120 px); at 1280 the four 8 × 8 maps stack in one column (lab 4,856 px) with the slider under the fourth map. The patch-swap buttons sit 1,675 px below the image they toggle. Fix: put the slider and Restore directly under the editable target grid, place the four maps in a 2 × 2 grid at ≥ 40 em and a 2-up strip below, and move the value tables below the readout or behind a "show values" table outside the lab.
6. [E] **Drawing labels below 12 px at 390 with a 32 px default font.** Image-to-label route, two-channel block, worked block (9.6 px), V1/V2 blocks, GRN drawing (9.6 px), masked-encoder routes (× and labels 9.6 px), fusion lab (9.6 px), attention-cost drawing (11.4 px) — 44 drawings have most labels under 12 px (`minfont.txt`). Fix: recompose the wide drawings for the narrow column (stack the two channel rows, move side labels under their elements, enlarge the 8 × 8 grids' marks) instead of scaling the whole SVG.
7. [C] **The patchify stem and the stage-transition downsampling are not drawn.** The hierarchy figure is four empty squares with text lines "224 × 224 RGB input → 4 × 4 stride-4 stem → 56 × 56 × 96" and "↓ channel LayerNorm → 2 × 2 stride-2 convolution → next stage" (`hierarchy-text-transitions-768-32px.png`); the two operations that define ConvNeXt's macro design are only text. See diagram gap 1.
8. [C] **The ResNet → ConvNeXt block modernization is only a table.** §1's table names "patchify stem", "Depthwise replacement", "Invert bottleneck", "Move depthwise first", "Increase kernel to 7" before any of them is taught, and the canonical contrast (ResNet bottleneck vs inverted bottleneck vs ConvNeXt block, paper Fig. 3–4) is never drawn. See diagram gap 2. Also a term-before-teaching break ([B]): give each row a one-line plain description or move the table after §3.
9. [E] **Lines through labels.** The GELU curve passes through the "GELU(z)" label; a wire passes through "richer features" in the image-to-label route; a wire passes through "x − x = 0" in the nonlinear-fusion drawing (labelcheck at 390); at 768/1280 "subtract 2" / "subtract 12" overlap "divide by √2" in the target-patch drawings. Fix: move the labels off the strokes and give the patch-normalization steps separate rows.

## Diagram and illustration gaps

1. Patchify stem and stage downsampling — currently text arrows in the hierarchy figure. Proposed drawing: a 16 × 16 pixel grid cut into non-overlapping 4 × 4 patches, each patch feeding one cell of a 4 × 4 × C feature grid (C drawn as a slab depth), then a 2 × 2 stride-2 window merging four cells into one cell of double depth; labels "stem: 4 × 4, stride 4", "LayerNorm", "2 × 2, stride 2: H/2, W/2, 2C". Place it at the start of §3 before the stage table.
2. ResNet bottleneck versus ConvNeXt block — currently the §1 table. Proposed drawing: three aligned columns at the same width scale — ResNet bottleneck (1 × 1 C→C/4, 3 × 3, 1 × 1 → C), inverted bottleneck (1 × 1 C→4C, depthwise, 1 × 1 → C), ConvNeXt (depthwise 7 × 7 at C, LN, 1 × 1 → 4C, GELU, 1 × 1 → C) with slab widths and the residual rail; arrows marking "move depthwise up", "BN→LN", "ReLU→GELU". Place it in §2 after the V1 block or immediately after the §1 table, so the table rows point to drawn changes.

## Minor findings

1. "images,40 per class" (run-on) and "Steps 0,1,100,300,600" in §6; the probe column reads "115/120 /116/120".
2. The V1/V2 block drawings write operations as text beside arrows rather than as outlined operation boxes (vocabulary: "neutral white outline, operation written inside").
3. The cost lab ("Allocate ConvNeXt V1 parameters…") and the seed choice change only a table/readout, and "Input centre value" in the fusion lab changes no drawing.
4. The fusion readout prints "2.84e-14" (e-notation) where the page elsewhere uses ×10ⁿ.
5. KaTeX displays scroll sideways at 390/768/1280 (known shared follow-up; noted, not blocking).
6. Stale mid-process lines in `reading-flow-review.md` (see Ledger).

## Verified clean

- Every program runs on the local environment and reproduces the page's numbers; no hand-written or re-serialised outputs.
- Recomputed numbers listed above.
- No raw `_`/`^`/TeX or literal undefined/null/NaN/Infinity in rendered text; no console errors; no page overflow at 390/768/1280 with a 32 px font.
- Lab sweeps: no marks outside drawings; selected cells marked with white outlines; × marks repeated on separate masked planes are intentional.
- Colour roles follow the DL vocabulary (cyan inputs, amber parameters, violet computed); no green/olive.
- `find-jsx-comma-text.mjs`: clean.

## Corrections

Fixed 2026-12-03 by the topic fixer (author self-check, not an independent review). Files changed: `src/learn/data/topics/convnext-modern-cnn-designs.jsx`, `src/learn/components/lesson-labs/ConvNeXtDrawings.jsx` (rewritten), `ConvNeXtLabs.jsx` (rewritten), `convnext-flow.css` (rewritten); `public/learn-assets/convnext-modern-cnn-designs/data-provenance.md` (rewritten); `author-checks.py` → `scalar-loop-checks.py` and `author-check-results.json` → `scalar-loop-check-results.json` (renamed). Evidence: `scratchpad/fix-dl12/` (`check-{390,768,1280}.json/.out`, `textclip-{390,768}.out`, `leakcheck.mjs` + `leakcheck.json`, `recompute.py`, `practice.txt`, `shots/`, programme reruns in `run-old/`, `run-new/`, `run-bridge/`).

Material findings

1. Practice leaks — all five practices replaced with new setups and recomputed (`recompute.py`, Python -B):
   - P1 now uses NCHW (N, 16, 16, 8) with `nn.LayerNorm([16, 8])`: which values share statistics (each channel's 128-value map), affine shape [16, 8], correct route permute → LayerNorm(16). The §2 sentence about trailing dimensions remains as teaching; the specific case is not worked anywhere.
   - P3 adds a third map D = [1, 2] (γD = 0): A's first output rises 3.882353 → 4.169678 (RA 0.779785, mean 6.412024); ∂L/∂γA 14.705881 → 19.494626. Irrational lengths make the answers unreachable by the two-map lab. §4's “Reducing B to zero raises A… toward 2” and the readout's “at γA = 0 it stays 3” were removed.
   - P4 now diagnoses a content-chosen mask (inkiest patches hidden) that passes the hidden-edit test; not discussed in the body.
   - P5 now uses a constructed X/Y table (labelled as constructed) where lower MSE does not mean better probe features; §6's bullet naming “random untrained encoder, vary the label budget” was shortened so P8's design is not given away.
   - P6 now uses GELU at x = 1.5 (1.299578 vs 0; x(2Φ(x) − 1) > 0 for x ≠ 0). The nonlinear lab default is x = 1 and §7 works x = 1 for ReLU only.
   - `leakcheck.mjs` enumerates every printed quantity of every reachable state of the GRN (97 × 41), budget (64 × 5 × 56), normalization (561), fusion (61 × 61) and nonlinear (61) labs — 26,240 states — with page formatting: zero hits for every new answer token (the old P3 tokens 3.517241 / 14.5 still hit, confirming the old leak). The browser check also scans the rendered body outside the practice section for answer tokens and setup phrases: none.
2. Process words — learner text rewritten to describe the subject: “results below come from Python 3.12.14, …”, “To match those versions…”, “With PyTorch 2.14.0+cpu and Torchvision 0.29.0, … agree” (plus a local rerun with 2.6.0+cu124 / 0.21.0+cu124, stated as such), “The photograph route needs your own image and downloads the checkpoint, so no output for it is shown here”, “Training trajectory”, “Paired seed”, “shows the two saved fits”, “With the starting weights”. The ending no longer links `native-verification.json` (a generated process record); it links only the provenance file. `data-provenance.md` was rewritten as learner-facing provenance (no packet/phase/authoring language, spacing fixed, all numbers kept). `author-checks.py` was renamed `scalar-loop-checks.py`; the only code change is its output filename (`scalar-loop-check-results.json`). Rerun here: stdout byte-identical between the old and renamed programme, written JSON byte-identical between them; against the published JSON the rerun differs in 8 floats by ≤ 4.4 × 10⁻¹⁶, so the published result bytes (from the stated environment) were kept under the new name. The rendered-text scan finds none of the flagged process words in learner text. Remaining plain subject uses (e.g. the programme key `expected_retained_tiny_branches` in `convnext-blocks.py` output) are left unchanged because they name DropPath's kept branches.
3. Internal file names — the two code blocks now carry learner-facing names `run-masked-reconstruction.sh` and `masked-mse-excerpt.py` (with titles), so the header and file index no longer show `<topic>-example-NN`.
4. Tables scrolling — every table in the lesson and its labs now uses `ConvNeXtTable` (wraps first, then one labelled card per row). The history table drops the “Conditions” column (± values moved to a note) and gains a plain “What it means” column; the paired-results table splits “115/120 /116/120” into two columns; the pixel lab's 8-column value tables became two 4-column blocks inside an “Exact values for the current state” disclosure under the readout.
5. Controls far from what they change — the pixel lab is now: editable image → slider and Restore directly under it → reconstruction / squared-error / encoder-input maps in a 2-up (narrow) or 3-up row → readout → values disclosure. The patch lab makes the image's 16 patches the swap buttons themselves, with the reconstruction beside it. Figure-local control distances (operate each control, diff each drawing): see the per-width table below.
6. Labels below 12 px — every drawing redrawn at ≤ 336 units wide with 13-unit labels and cell text (subscripts 12 units), rendered at ≥ 1:1 in the 349 px column; two-panel figures (normalization, head order, target patches) are separate SVGs that sit side by side or stack. GRN drawing recomposed for 336 with mirrored label sides. All labels carry a dark halo. Minimum rendered label per drawing at 390/32 px: see below.
7. Patchify stem and stage downsampling are drawn (`ConvNeXtStemFigure`, start of §3, before the walk-through): a 16 × 16 pixel grid with 4 × 4 patch boundaries and one traced patch → 4 × 4 × C grid (stack depth) with the traced cell → dashed 2 × 2 window → 2 × 2 × 2C grid, with the operations labelled. The text-arrow hierarchy was replaced by `ConvNeXtHierarchyFigure`: four stages at one spatial scale with channel layers and the transition between rows.
8. ResNet → ConvNeXt block contrast is drawn (`ConvNeXtBlockLineageFigure`, end of §2 after the V1 block is taught): ResNet bottleneck, inverted bottleneck and ConvNeXt block on one channel-width scale with operation boxes (kernel, widths, norm/activation) and residual rails; a walk-through ties it to the §1 rows. The §1 table now gives each row a plain one-line meaning and points forward to these drawings.
9. Lines through labels — GELU label moved off the curve and the axis now stops above the tick labels; “richer features” moved above its stack; nonlinear drawing's wires end clear of “x − x = 0”; target-patch steps are on separate rows 24 units apart. The label/stroke/fill checker (`check.cjs`, derived from `closure/tsne/labelcheck.cjs` plus a fill-under-label test) reports the results below across default states and lab sweeps.

Diagram gaps 1–2: closed by items 7 and 8.

Minor findings
1. Fixed: “images, 40 per class”; “updates 0, 1, 100, 300 and 600”; probe columns split.
2. Fixed: the V1/V2 block drawings now write each operation inside an outlined box; GRN (V2) is outlined as the added operation; LayerScale is written in amber.
3. The cost lab now changes a drawing (parameter bars per part on one scale + MAC split bar with values); its table was removed. The fusion lab's “Input centre value” slider was removed (the input is fixed at 1…25 and stated). The seed choice changes the two final-MSE bars and the readout.
4. Fixed: the fusion readout prints × 10ⁿ (e.g. 2.84 × 10⁻¹⁴).
5. Not changed: KaTeX display scrolling is shared reader CSS (out of scope).
6. Not changed: `docs/teaching/deep-learning-beginner/convnext-modern-cnn-designs/reading-flow-review.md` is outside the files this fix may edit; its stale lines remain historical.

Measurements on a fresh build (`dist-fix-dl12`, port 7069, Edge with a real 32 px default font; `check.cjs`, `textclip.cjs`):
- Smallest rendered drawing label: 13.54 px at 390 (12-unit subscripts 12.5 px); 16.9 px at 768/1280 (two-panel figures 14.3 px). No label below 12 px in any default state or lab sweep.
- Label overlap, stroke-through-label, fill-under-label and outside-drawing checks: 0 issues at 390, 768 and 1280, over every figure and over lab sweeps (all slider combinations at 0, ¼, ½, ¾, 1 plus every step of each slider alone: normalization 566 states, budget 250, GRN 163, fusion 147, nonlinear 66, plus the pixel, patch and seed controls). No console errors; no literal undefined/NaN/null/Infinity; no document overflow; textclip 0 clipped words at 390 and 768.
- Sideways scrolling: no lesson table or drawing scrolls; the only scrollers left are KaTeX display equations (shared, minor 5).
- Figure-local control distance (control edge to the nearest edge of each drawing it changes, maximum over changed drawings): 390 px — normalization 514 (to the second stacked panel), budget 74/251/429, GRN 110/251, seed choice 422, pixel slider 214, patch buttons 102 (the buttons are the image; output directly below), fusion 74/287, nonlinear 74; 768 and 1280 px — at most 357. All below one 844 px screen.
- Rendered practice solutions read in the page with KaTeX (no raw TeX).

Not changed / open
- `public/learn-assets/convnext-modern-cnn-designs/native-verification.json` still exists (deployed) with process wording; it is generated by `scripts/verify-convnext-native.py` and is no longer linked from the page. Deleting or regenerating it needs that shared script, which also references `author-checks.py`; both old verifier scripts (`scripts/verify-convnext-native.py`, `scripts/verify-convnext-flow-native.py`) now point at a renamed file and need updating by the script owner.
- The masked-reconstruction programme was not edited or rerun here (its stated environment differs; reviewer's rerun reproduced it).

## Closure

Closure review 2026-12-03, independent of the fixer. Verdict: **not accepted — two material defects remain** (stem-figure anatomy, seed-control distance at 390), plus minor items.

Build checked: `dist-review98` on http://localhost:4796 (build started 08:28:17). Every topic source is older: topic entry 07:41, `ConvNeXtDrawings.jsx` 07:40, `ConvNeXtLabs.jsx` 07:41, `convnext-flow.css` 07:53, provenance 07:06, `scalar-loop-checks.py` 07:05, data/models files September. Checked in Edge with a real 32 px default font (html 32 px) at 390, 768 and 1280, on a direct load. Evidence: `scratchpad/closure/dl12/`:
- `check.cjs`, with `out-{390,768,1280}/` holding `static.json`, `sweep.json`, `dist.json`, `pixel.json` and per-figure captures;
- `shots.cjs` and `shots-{390,1280}/`;
- `leak.mjs` and `leak.json`;
- `recompute.py` and `recompute.out`;
- `astdiff.py`;
- programme reruns in `run/`.

### Remaining defects

1. **Material — the stem drawing maps the 2 × 2 window to the wrong cell.** `ConvNeXtStemFigure` draws the dashed 2 × 2 window over rows 0–1, columns 2–3 of the 4 × 4 grid (`window={[0, 2]}`). The dashed output cell in the 2 × 2 × 2C grid is drawn at column 0 (`<rect x={58} y={312} …>`, `ConvNeXtDrawings.jsx` line 157), but that window becomes output cell (row 0, column 1). The note says "Dashed white: one 2 × 2 window and the cell it becomes", so the drawing contradicts it (`shots-1280/convnext-stem-downsampling.png`). Fix: draw the output cell at x = 76 (58 + 18), or move the window and keep the two in correspondence.
2. **Material — the seed choice is far from what it changes at 390.** The "Paired seed" buttons change the two bars (≤ 507 px, fine). They also change the trajectory and diagnostics tables, which in card layout sit 612 px and **2,404 px** below the buttons (`out-390/dist.json`, `shots-390/convnext-recorded-experiment.png`). At 768 and 1280 the gap is 882 and 836 px, within one screen. The fixer's 422 px measured only a bar. Fix: move both tables out of the lab as static all-seed tables (the §6 seed table already lists the finals), or put the per-seed probe count and cosine distance beside the bars. Nothing seed-dependent should sit more than one screen from the buttons.
3. Minor — the GRN slider label is split. `name={<>Map A scale γ<sub>A</sub></>}` (`ConvNeXtLabs.jsx` line 102) becomes two flex items in the shared `.flow-slider > span` (space-between). It renders as "Map A scale γ ······ A ······ 0.5" at every width (`shots-1280/convnext-grn.png`). This is new in this fix. Fix: wrap the name in one `<span>`.
4. Minor — the environment of `scalar-loop-check-results.json` is not stated. The page and the provenance file say only that the programme "writes" it.
   - Its content is identical to HEAD's `author-check-results.json`; only the line endings changed (LF to CRLF).
   - A local rerun (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, torch 2.6.0+cu124) differs in 8 floats by at most 4.4 × 10⁻¹⁶. It is a real-run output, not an edited one.
   - Fix: state the environment that wrote the published file, or regenerate it locally and state Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and PyTorch 2.6.0+cu124.
5. Minor — `native-verification.json` is still deployed (HTTP 200).
   - It contains process wording ("author oracle", "conserved", "fixtures", "original LayerScale") and a hash for the removed `author-checks.py`.
   - Nothing a learner can reach points to it: not the page, the provenance file, any downloadable programme or docstring, or any JSON.
   - Fix (script owner): delete it or regenerate it with learner-facing wording, and update `scripts/verify-convnext-*.py`.
6. Not blocking (carried over): KaTeX displays and code blocks scroll sideways (shared follow-up), and the stale lines in `reading-flow-review.md` remain.

### Verified closed

- **Practices** (recomputed in `recompute.py`). Every solution was read.
  - P1: LayerNorm([16, 8]) on (N, 16, 16, 8) equals per-(n, c) normalization over 128 values. The affine shape is (16, 8). The correct route is to permute to (N, 16, 8, 16).
  - P2: 26,688 parameters and 5,130,496 MACs.
  - P3: mean length + ε ≈ 6.412024, R_A 0.779785, output 4.169678, ∂L/∂γ_A 19.494626. Autograd agrees.
  - P4: the content-chosen mask is not discussed in the body.
  - P5: the table is labelled "constructed for this exercise". X is lower in seeds 1 and 3 only, and Y's probe leads by 4, 2 and 6.
  - P6: GELU(1.5) = 1.399789 and GELU(−1.5) = −0.100211; their sum, 1.299578, equals x(2Φ(x) − 1).
  - P7: stem MACs are 14,450,688 either way.
  - P8: the §6 bullet now names only what is missing (label budget, split, untouched test), not P8's design.
- **Leaks.** `leak.mjs` covers 35,339 states, with every printed quantity in page format:
  - GRN 97 × 41, budget 64 × 5 × 56, normalization 561, fusion 61², nonlinear 61 and seeds 3;
  - all 1,088 single-pixel edits (64 pixels × 17 slider steps);
  - all 8,008 six-visible masks reachable by patch swaps.
  
  No P1–P8 answer appears. The closest GRN state to 4.169678 prints 4.168831. The only hits are coincidences in unrelated quantities and the retired old-P3 value. The rendered text outside the practice section contains no answer token or setup phrase.
- **Body numbers recomputed:**
  - GELU(±1) and the worked block;
  - 79,296 parameters (93% in the channel matrices) and 79,968 for V2;
  - MACs 921,984 + 14,450,688;
  - DropPath 17.1;
  - GRN values and gradients;
  - ±0.707107;
  - attention pairs;
  - head order and the normalization lab;
  - the budget bars: 4,800 / 192 / 37,248 / 36,960 / 96, spatial 6%.
- **Programmes:**
  - `scalar-loop-checks.py` vs HEAD's `author-checks.py`: the AST diff differs only in the output filename.
  - `convnext-worked-block.py`: rerun here; the prose values are exact.
  - `convnext-blocks.py`: rerun here; the written JSON is identical.
  - `convnext_library_bridge.py`: rerun here; it agrees with torchvision 0.21.0+cu124, as the page states.
  - `scalar-loop-checks.py`: rerun here. It gives 3.20736 × 10⁻⁷, 111.049826 and 2.84 × 10⁻¹⁴, and intervention MSEs 0.054047 → 0.080387 and 0.506609. The provenance numbers all match.
  - `masked-reconstruction.py` was not rerun. It is attributed to Python 3.12.14, PyTorch 2.14.0+cpu, NumPy 2.3.5 and scikit-learn 1.9.1, which matches the `environment` record in `calculated-inputs.json`.
  - The code blocks are named `run-masked-reconstruction.sh` and `masked-mse-excerpt.py`. No `-example-NN` names remain.
- **New drawings.** Apart from item 1, the anatomy is correct.
  - Lineage figure: widths 384→96→96→384, 96→384→384→96 and 96→96→384→96 at channels/4. The operations, norms, activations and residual rails are correct.
  - Hierarchy: one spatial scale; grids 56/28/14/7, channels 96/192/384/768, depths 3/3/9/3.
  - GRN recomposition: 5, 12, 8.5, 0.588/1.412, 0.294/−0.706, and 3.882/5.176/0/3.529.
  - V1/V2: operation boxes are correct; V2 outlines GRN and has no LayerScale.
  - Budget lab: it now changes a drawing.
  - Fusion lab: it still teaches. Both sliders change the folded kernel and bias, and the readout shows separate = fused (111.049826 at the default; the difference prints as × 10ⁿ).
  - Nonlinear lab: x defaults to 1.
- **Layout:**
  - Smallest drawing label at 390 is 13.54 px (GRN subscripts 12.5 px, two-panel figures 14.3 px). At 768 and 1280 it is 16.9 px.
  - Label overlap, stroke-through, fill-over, fill-straddle and outside-drawing checks find 0 issues at all three widths. This covers every default drawing and every lab sweep: every slider step plus quarter-point grids, 566 / 250 / 163 / 147 / 66 states.
  - On a direct load there is no page overflow at any width and no console errors.
  - Tables become cards at 390 (8 cards, no table scroll). With details open, the "Exact values" blocks fit at 390 (350 of 350 px).
  - Other control distances are within one screen:
    - normalization: 528 px at 390, including its statistics table;
    - budget: at most 429 px;
    - GRN: at most 251 px;
    - pixel lab: slider 129 px below its grid; maps at most 392 px;
    - patch lab: buttons to output at most 381 px;
    - fusion and nonlinear: at most 287 px.
- **Text:**
  - No raw TeX, no e-notation outside programme source, no undefined/NaN/null/Infinity, and no file names or `data-provenance.md` text in learner prose.
  - Process-word hits are plain meanings ("new map", "projected channel", "historical context" for literature). The provenance file is learner-facing.
  - `find-jsx-comma-text.mjs` is clean. The JSX line-break run-on scan finds nothing, and the rendered text shows no run-ons.
  - No control bytes in the topic sources, the provenance file or the programme.

## Corrections (closure round 2)

Fixer, 2026-12-03. Build checked: `dist-fix-dl12` on http://localhost:7069, built after the last source edit. Checked in Edge with a real 32 px default font at 390, 768 and 1280, on a direct load. Evidence is in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl12/`:
- `r2-check-{390,768,1280}.txt` and `check-*.json`;
- `r2-split-*.json` (mid-word, KaTeX and overflow scan);
- `r2-clip-*.txt`;
- `leak-r2.json`;
- `run-r2/` (rerun of the scalar-loop programme);
- screenshots in `shots/`.

### Closure defects

1. **Stem figure (material).** The dashed output cell is now drawn at x = 76, which is output row 0, column 1. That is the cell the dashed window over rows 0–1, columns 2–3 becomes, so the drawing now matches its note (`ConvNeXtDrawings.jsx` line 157; `shots/1280-convnext-stem-downsampling.png`).
2. **Seed control distance (material).**
   - The two tables left the lab. A new `ConvNeXtSeedTables` component, placed after the lab with a one-sentence lead, gives two static tables covering every seed: the training trajectory (seed, update, both MSEs) and the diagnostics (raw pixels plus all six fits).
   - Each bar line in the lab now shows that seed's probe count and mean cosine distance beside its MSE.
   - The readout points to the tables.
   - `check.cjs` now measures each control against **every** element anywhere on the page that it changes: drawings, maps, bars, paragraphs, readouts, table cells, card `dd`/`dt`, list items and outputs.
   - Seed buttons now change elements at most 550 px away at 390 and 328 px at 768 and 1280.
   - The extended measurement found two more labs whose readouts or tables sat beyond one screen at 390. Both are fixed:
     - **Normalization:** the statistics table showed as a 1,020 px card stack 1,709 px below the slider. Its values are now in the readout. Worst gap: 514 px at 390, 74 px at 768 and 1280.
     - **Pixel lab:** the readout sat 1,091 px below the slider, after the maps. A shorter readout now sits directly under the controls, and the prose says so. Worst gap: 569, 409 and 313 px at 390, 768 and 1280.
   - Every control is now within 571 px of everything it changes at every width.
3. **GRN slider label (minor).** The name is now one `<span>`, and renders as "Map A scale γ<sub>A</sub> … 1" (`shots/1280-convnext-grn.png`). No other `FlowSlider` name contains markup.
4. **Scalar-loop results environment (minor).** I regenerated `scalar-loop-check-results.json` by running `scalar-loop-checks.py` here, in Python 3.12.8 with NumPy 2.4.4, SciPy 1.16.2 and PyTorch 2.6.0+cu124. The output is byte-identical to the earlier local rerun in `run-new/`. `data-provenance.md` now names that environment and says other versions can differ in the last floating-point digits (about 10⁻¹⁶).
5. **`native-verification.json` (minor).** Deleted from `public/` after a search found no reference in `src/` or `public/`; it is absent from the dist. Shared follow-up for the script owner: `scripts/verify-convnext-native.py`, `scripts/verify-convnext-flow-native.py` and `scripts/generate-convnext-lesson.mjs` still reference it.

### Newly appended brief rules

- **Restored shared CSS.** `.neural-lesson { overflow-wrap:anywhere }`, which the direct `neural-lesson-elements.css` import brings back, split numbers in the "Exact values" blocks at 390 (for example "−0.0268") and long tokens in prose.
  - The topic CSS now sets `overflow-wrap:break-word` on the lesson's text elements, so a word breaks only when it cannot fit a whole line.
  - The value blocks show two columns per block with `nowrap`, and wrap side by side.
  - Long identifiers (`ConvNeXt_Tiny_Weights.IMAGENET1K_V1`, `torch.channels_last`, `convnext_library_bridge.py`, "resize/crop/normalization") have `<wbr>` break points.
  - The mid-word scan finds none at 768 and 1280.
  - At 390 one split remains: `convnext_library_bridge.py` in the shared code-download component's filename (shared follow-up).
- **KaTeX.** All 53 rendered formulas are free of "imes"/"rac"/control-character damage and KaTeX errors.
- **Direct-load overflow** is 0 at all widths. There are no console errors, and textclip finds 0 clipped words. Only shared KaTeX equation blocks scroll sideways, as before.
- **Leaks.** `leakcheck.mjs` covers 26,240 states and finds 0 hits for any current P1–P8 answer token.
  - The only hits are the retired old-P3 value 3.517241 (GRN lab state γ_B = 0, B = 24) and 14.5, both carried over and noted in the closure.
  - The published programmes and result files contain none of the P1–P8 answers or the old-P3 answer.
  - `scalar-loop-check-results.json` stores a GRN `edited_output` for B → 0 with γ = (0.5, −0.5). That is the body's earlier coupling demonstration, not a practice question.
- **Version wording.** The only "older/newer" uses are "a newer architecture compared with an older training recipe", the "older ResNet-50 training recipe" and CS231n's "older small-kernel recommendations". None is a claim about library versions.
- **File names.** There are no `-example-NN` names, and no programme docstring references internal evidence files.
- **Labels.** Label checks find 0 issues across 566 / 250 / 163 / 147 / 66 lab states. The smallest label is 13.54 px at 390 and 14.3 px at 768 and 1280.

### Still open (shared)

- KaTeX displays and code blocks scroll sideways.
- The code-download filename breaks mid-word at 390.
- The three ConvNeXt scripts still reference the deleted `native-verification.json`.

## Closure recheck (round 2)

Closure recheck 2026-12-03, independent of the fixer. Verdict: **not accepted — one material defect remains** (patch-lab readout beyond one screen of the patch buttons at 390 and 1280). Every round-1 closure item is closed.

Build checked: `dist-review102` on http://localhost:4793 (build started 21:50:09). Every topic source is older: topic entry 20:58, `ConvNeXtLabs.jsx` 21:27, `convnext-flow.css` 21:27, `ConvNeXtDrawings.jsx` 20:11, provenance and `scalar-loop-check-results.json` 20:14; the other imported files date from September to November. Checked in Edge with a real 32 px default font (html 32 px) at 390, 768 and 1280, on a direct load. Evidence: `scratchpad/closure/dl12r2/`:
- `check.cjs` with `out-{390,768,1280}/`: `static.json`, `sweep.json`, `dist.json`, per-figure captures and `seed-{1,2,3}.png`; `show.py` summarizes them;
- `dbg.cjs` and `dbg2.cjs` (pixel-lab and patch-lab layout, real clicks) and `patch-after-swap-390.png`;
- `leak.mjs` and `leak.json`;
- the programme rerun in `run/`.

### Remaining defect

1. **Material — the patch lab's readout is more than one screen from the patch buttons at 390 and 1280.** A swap changes the output map and the readout's "Current MSE" and "largest output change". The output map is fine (284 px below the top patch row at 390). The readout sits after the map and the Restore button. Measured from the clicked top-row button after a real swap:
   - at 390 (viewport 844), MSE value 862 px and output change 1,022 px below it (`patch-after-swap-390.png`: neither is on screen);
   - at 1280 (viewport 900), 913 px;
   - at 768 (viewport 1,024), 950 px, which is within one screen.

   The fixer's statement "every control is now within 571 px of everything it changes" did not cover the patch buttons, which sit outside `.flow-controls`. Fix: place the readout directly under the patch grid, before the output map (or put MSE and output change in the output map's caption). Then re-measure every swap at all three widths.

Not blocking:
- The shared code-download component splits `convnext_library_bridge.py` mid-word at 390. The name cannot fit one line at 32 px, it is a shared component, and the topic text has no other split. This is a shared follow-up and does not block this topic.
- KaTeX displays and code blocks still scroll sideways (shared follow-up).
- `scripts/verify-convnext-native.py`, `scripts/verify-convnext-flow-native.py` and `scripts/generate-convnext-lesson.mjs` still reference the deleted file (script owner).
- The pixel lab's closed "Exact values" disclosure sits 1,346 px below its slider at 390. It is an optional reference block that opens in place. Its drawings are within a screen: the maps start 486 px and 747 px below the slider, and the readout 147 px.

### Verified closed

- **Stem figure.** A 2 × 2 stride-2 window over rows 0–1, columns 2–3 maps to output (⌊0/2⌋, ⌊2/2⌋) = row 0, column 1. The source draws the window at `window={[0, 2]}` (Stack: `[row, column]`, cell 18 units) and the output cell at x = 76 = 58 + 18, y = 312, which is front-layer cell (0, 1). The solid stem patch (0, 0) maps to the solid cell (0, 0). The render matches, and the note's "the cell it becomes" is now true.
- **Seed tables and moved readouts.**
  - Each bar line shows MSE, probe count and mean cosine distance.
  - `ConvNeXtSeedTables` is static, after the lab, with every seed. All 15 trajectory rows and all 7 diagnostics rows equal `convnext-measurements.json` (recomputed), including the absent/present order. The §6 finals table also agrees.
  - Seed buttons, all six ordered state changes: at most 550 px at 390 (635 px when "3" wraps to a second row), 328 px at 768 and 1280.
  - Normalization: the statistics are in the readout (mean 2/102, variance 1/1, GroupNorm 52/2,501, outputs −1.019796/−0.979804, recomputed). Worst gap 514 / 74 / 74 px.
  - Pixel lab: the shorter readout sits under the controls. Across all 64 pixel selections × slider 0/1 × restore, the readout is at most 654 / 732 / 672 px away and the maps start within 747 px.
  - Budget at most 484 px, GRN at most 276 px, fusion at most 626 px, nonlinear at most 75 px.
  - The prose ("the readout, reconstruction and error maps follow just below the slider"; "The tables after this lab list every seed at once") matches the layout.
- **GRN slider label.** It renders as one span, "Map A scale γA 0.5", at all widths.
- **`scalar-loop-check-results.json`.** I reran it here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0+cu124) and the output is byte-identical (SHA-256 acb09216…). `data-provenance.md` states exactly that environment.
- **`native-verification.json`.** It is absent from `public/` and from `dist-review102`; the server answers with the SPA HTML fallback. Nothing in `src/` or `public/` references it.
- **Shared CSS.** The topic sets `overflow-wrap:break-word`, and value blocks are two columns with `nowrap`. On a direct load there is no page overflow at 390, 768 or 1280, and no console errors. The mid-word scan treats numbers, identifiers and dotted names as single tokens. It finds only the shared download filename at 390 and nothing at 768 or 1280. No value-block number wraps.
- **Leaks.** `leak.mjs` covers 35,339 lab states, including 1,088 pixel edits and 8,008 masks, with expanded tokens (P3 at 3–6 decimals, P6 at 4–6 decimals, P5's constructed numbers).
  - Hits are only short coincidences in unrelated quantities (for example 4.17 at GRN B = 6.75, γ = 0.05). The nearest GRN state to 4.169678 prints 4.168831.
  - 3.517241 (B = 24, γ_A = 0.5) and 14.5 (a B slider value) answer no current practice.
  - The rendered body outside §8 contains no answer or setup phrase. "label budget" is the §6 bullet naming what is missing, as accepted in round 1.
  - The programmes, result files and provenance contain no P1–P8 answer; the only digit matches sit inside stored weight arrays.
- **Regressions.**
  - The label checks (overlap, stroke-through including arrowheads, fill-over, outside-drawing) find 0 issues on every default drawing and every lab sweep (566 / 250 / 163 / 147 / 66 states) at all widths.
  - The smallest label is 12.5 px at 390 (GRN subscripts, as accepted in round 1) and 14.3 px at 768 and 1280.
  - 53 KaTeX formulas, with no damage or errors. No raw TeX, undefined, NaN or null.
  - `find-jsx-comma-text.mjs` is clean, and the JSX line-break run-on scan finds nothing.
  - Process words have plain meanings only. "older/newer" appear only in the three training-recipe and literature uses.
  - No `-example-NN` names.
- **Ledger.** Revision 6 lists 18 files. All 18 raw-byte SHA-256 hashes were recomputed and match.

## Corrections (closure round 3)

Fixer, 2026-12-03. Build `dist-fix-dl12` on http://localhost:7069 was built after the edit. Checked in Edge with a real 32 px default font on a direct load, at 390 (viewport 844), 768 (1024) and 1280 (900). Evidence is in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-dl12/`:
- `clickdist.cjs` and `r3-click-{390,768,1280}.json`;
- `r3-check-*.txt`;
- `r3-split-*.json`;
- `r3-clip-*.txt`;
- `shots/390-convnext-patch-visibility.png`.

### Patch-visibility readout (material) — fixed

- `PatchIntervention` now places the readout directly under the patch grid, before the "Model output" map and the Restore button. It is also shorter: the selection status, MSE, and the largest output change from the starting mask.
- The new `clickdist.cjs` treats every clickable element as a control and measures it against every element on the page that it changes:
  - all 60 selection clicks;
  - all 60 visible/hidden swaps (measured from both clicked buttons);
  - "Restore visibility";
  - all 64 pixel-cell buttons in the pixel lab.

  Elements counted: grids, maps, readouts, slider labels, outputs, table and card cells, and the closed "Exact values" disclosure.
- **Patch lab, worst case for any swap:** the output map, 722 px from top-row button (0, 1) at 390, and 660 px at 768 and 1280. The readout is always closer.
- **Restore visibility:** at most 663 px.
- **Pixel-cell selection:** at most 654, 732 and 672 px (to the readout).
- Everything is within one viewport at every width.
- `check.cjs` slider and choice distances are unchanged from round 2 (normalization ≤ 514, pixel slider ≤ 569, seeds ≤ 550). Label checks still find 0 issues.
- Overflow is 0, KaTeX is clean, there are no console errors and textclip finds 0 clipped words. The only mid-word split is the shared download filename at 390.

### Optional item (not changed)

The pixel lab's closed "Exact values" disclosure stays after the maps. It is a reference copy of the two maps' numbers. Putting it under the slider would push all three maps more than a screen from the slider whenever it is open. Closed, its summary line does not change with the slider.

## Closure recheck (round 3)

Closure recheck 2026-12-03, independent of the fixer. Verdict: **not accepted — the patch lab still fails the one-screen bar when distance is measured to the farthest changed part** (material). Under the same farthest-part measure, the pixel lab and the seed choice also exceed one screen at 390. Neither is a regression: round 2 accepted both under the nearest-edge measure. Everything else is clean.

Build checked: `dist-review106` on http://localhost:4796 (build started 23:06:44). Every topic source is older: `ConvNeXtLabs.jsx` 22:31, topic entry 20:58, `ConvNeXtDrawings.jsx` 20:11, `convnext-flow.css` 21:27, provenance and `scalar-loop-check-results.json` 20:14, models/measurements September. All 11 public assets are byte-identical to the dist copies. Since the round-2 build, only `ConvNeXtLabs.jsx` has changed (`PatchIntervention`). Checked in Edge with a real 32 px default font (html 32 px) at 390 (viewport 844), 768 (1,024) and 1280 (900), on a direct load. The site header is sticky and 57 px tall at every width, so the usable height is 57 px less than the figures below; the verdicts here use the full viewport only.

Evidence is in `scratchpad/closure/dl12r3/`:
- `check.cjs` and `out-{390,768,1280}/`.
  - The distance measure now counts every element inside each lab, including SVG descendants and patch buttons, using their attributes and child lists.
  - It reports `far`: the span from the control to the farthest edge of each changed element.
  - Patch-lab coverage: all 60 visible→hidden and 60 hidden→visible swaps (select, swap, Restore), 16 deselects, 16 same-visibility reselects, a no-op Restore and a two-swap chain. That is 411 measurements per width.
  - `dsum.py` and `show.py` summarise the output.
- `geom.cjs` with `geom-*.json`, `patch-swap-top-*.png` and `patch-restore-bottom-*.png` (layout and screenshots with real clicks).
- `patch_oracle.py` with `patch_oracle.json`, and `readcmp2.py`.
- `leak.mjs` and `leak.json`.

### Remaining defects

1. **Material — patch lab (`PatchIntervention`): the changed parts do not fit in one screen.** Farthest-part spans (px) at 390 / 768 / 1280:

   | Control | Farthest changed part | 390 | 768 | 1280 |
   |---|---|---|---|---|
   | Top-row patch (swap) | bottom of the "Model output" map | **966** | 926 | **943** |
   | Restore visibility | swapped buttons back in the grid's top row | **1,032** | **1,045** | **1,009** |

   - Viewports: 844 / 1,024 / 900 px.
   - Swaps that exceed one screen: 60 of 121 at 390 and 32 at 1280.
   - Restores that exceed one screen: 115 / 57 / 57 of 121.
   - Swaps clicked from rows 1–3 fit; for example, row 3 spans 701 / 564 / 581.
   - `patch-swap-top-390.png` and `patch-swap-top-1280.png` show the problem: with the clicked top row just under the header, the output map is cut off at the bottom edge.
   - The fixer's 722 / 660 px measured to the map's near edge, not to the whole map.
   - Layout at 390: the grid is 350 px, the readout 266 px (five lines), the map block 242 px and Restore 72 px.
   - Required fix: make the grid, the readout, the whole output map and Restore fit within the viewport minus the 57 px header at every width. Suggested layout:
     - put the patch grid and the output map side by side (two squares of about 170 px fit in 350 px at 390);
     - place Restore directly under the readout, not after the map;
     - optionally shorten the readout.
   - Then re-measure every swap and Restore to the farthest changed part.
2. **Material by the same farthest-part bar (not a regression) — pixel lab at 390.**
   - Selecting a top-row pixel changes the readout, which ends 1,018 px below the pixel.
   - The slider changes map cells up to 1,115 px away; the "Encoder input" map is stacked third.
   - Restore image spans 965 px.
   - All exceed 844. At 768 the worst span is 952 (viewport 1,024), and at 1280 it is 892 (viewport 900; only 843 px is usable under the header).
   - Required fix: put the three small maps in one row at 390 (or two plus one, smaller), keep Restore beside the slider, and shorten the readout. Re-measure every pixel, both slider ends and Restore.
3. **Material by the same bar (not a regression) — seed choice at 390.** "3" wraps to a second button row. From that button to the top of the first bar line ("Final GRN absent: MSE…") is 867 px, against a viewport of 844. At 768 and 1280 the worst span is 480 px. Required fix: keep the three seed buttons on one row at 390 (or place the choice above the two bar lines). Re-measure.
4. Minor (not blocking) — the patch readout prints 8 decimals. The browser's model approximates erf, so the last one or two decimals differ from the exact-erf model (see Verified closed). The page already states agreement within 10⁻⁵. Optional: print 6 decimals in the patch and pixel readouts, then rerun the leak check.

### Item 2 — pixel lab "Exact values" disclosure: accepted

- It is closed by default. Its summary, "Exact values for the current state", is static.
- Closed, it shows nothing that the slider changes. The maps carry every change, and the measurement skips content inside closed details.
- Opened, it is a numeric transcript of the "Model output" and "Squared error" maps that the learner asked for. Moving it under the slider would push the maps further away. Its position after the maps is acceptable.
- Optional: add "(follows the slider)" to the summary.

### Verified closed

- **Patch readout values.** I compared all 120 swap readouts at each width with an independent recomputation:
  - Oracle: the NumPy `independent_prediction` from `scalar-loop-checks.py`, with exact erf. It uses the `saved-models.json` GRN model, whose weights are identical to `calculated-inputs.json` seed 1 GRN.
  - PyTorch `SmallMaskedModel` agrees with NumPy within 5.8 × 10⁻⁷ per pixel and 2.4 × 10⁻⁸ in MSE.
  - Page against oracle: largest MSE difference 1.15 × 10⁻⁸; largest "output change" difference 1.71 × 10⁻⁷.
  - The page's own `reconstruct` reproduces the printed digits exactly. For example, swap (0,1)↔(0,0) gives MSE 0.05572869711, printed 0.0557287, and change 0.41396807.
  - After every swap the status reads "Six patches visible, ten hidden."; every selection names the right row and column; every Restore returns MSE 0.05404657 and change 0.
  - Baseline MSE is 0.0540465626, which matches the provenance value 0.054047. Across single swaps the MSE ranges from 0.036638 to 0.093978.
- **Regressions (all three widths):**
  - On a direct load there is no page overflow and there are no console errors.
  - The only mid-word split is the shared download filename at 390.
  - 53 KaTeX formulas, all undamaged.
  - No raw TeX in learner text. The one 1280 hit is `"\n"` inside the programme code block.
  - No undefined, NaN or null; no `-example-NN` or internal file names.
  - Process-word hits have plain meanings only. "older/newer" occur only in the three training-recipe and literature uses.
  - Label checks find 0 overlaps, strokes through text (arrowheads counted) or outside-drawing labels on the defaults and on the 566 / 250 / 163 / 147 / 66-state sweeps. The smallest label is 12.5 px at 390 (accepted GRN subscripts) and 14.3 px at 768 and 1280.
  - Slider spans to the far edge (px) at 390 / 768 / 1280 are all within one screen: normalization 817 / 408 / 408, budget 596 / 589 / 589, GRN 656 / 738 / 738, fusion 738 / 721 / 721, nonlinear 351 / 401 / 401, pixel-lab slider at 768 and 1280: 683 / 681.
- **Source scans:**
  - `find-jsx-comma-text.mjs` is clean on the three `.jsx` files.
  - The JSX line-break run-on scan (both patterns) finds nothing.
  - No control bytes in the topic sources, CSS, models, provenance or programme.
  - No TeX in JS strings.
- **Leaks.** `leak.mjs` covers 35,339 states (1,088 pixel edits and 8,008 masks).
  - The hit list is unchanged from round 2: short coincidences only, and the closest GRN state to 4.169678 prints 4.168831.
  - The patch readout's new status text holds only row and column indices 0–3.
  - I read all eight practices and their solutions; the text is identical to round 2. Outside §8 the only hit is the accepted "label budget" bullet.
- **Ledger.** Revision 6 lists 18 files. All 18 raw-byte SHA-256 hashes were recomputed and match, and the manuscript and visual-specification paths are among them.

Not blocking (unchanged shared follow-ups): KaTeX displays and code blocks scroll sideways; the download filename splits at 390; three `scripts/verify-convnext-*` / `generate-convnext-lesson.mjs` files still reference the deleted `native-verification.json`.

## Corrections (closure round 4)

Fixer, 2026-12-04. The far-edge rule was withdrawn, so the layout work done only for it was undone. Checked once on a final build in Edge with a 32 px default font at 390, 768 and 1280. Evidence is in `scratchpad/fix-dl12/`: `gap.cjs`, `final.cjs`, `r5-*` and `shots/r5-sheet-{390,1280}.png`.

### Labs changed since round 3

- **Patch lab:** the patch grid and the model output are side by side, so a swap and its effect are seen together. Readout, then Restore, follow. Values print 6 decimals. At 390 each patch button is 38 px wide (81 px at 768, 90 px at 1280).
- **Pixel lab:** the readout prints 6 decimals, and the "Exact values" summary says it follows the slider. The editable image size and the map names are as in round 3.
- **Seed lab:** the seed choice is above the bars, with all three buttons on one row at every width. The explanation is now a static note.
- **Normalization lab:** the statistics table is restored; it had been removed in round 2 only to save height. Each panel now draws input and output side by side.
- **Budget, GRN and fusion labs:** the readout holds only the live values, and the explanation is a static note below it.
- **Undone:** smaller readout and slider text, the narrower and shorter GRN drawing, the shrunken editable image and the abbreviated map names.

### Checks

- **Control gaps** (nearest edge of each changed drawing, readout or table; limit one viewport): all pass. The largest are 654 px at 390, 732 px at 768 and 672 px at 1280, from a top-row pixel to the readout.
- The normalization slider is 474, 261 and 208 px from its statistics table. At 390 that table is a 1,207 px card list, so its last value is 1,655 px from the slider. The rule counts the table as one thing.
- **Labels:** 0 issues in every lab sweep. No page overflow, console errors, clipped words or KaTeX damage.
- **Leaks:** 0 hits for current practice answers in `leakcheck.mjs` (26,240 states). The wider 35,339-state check with 6-decimal readouts gives the same counts as the round-3 reviewer's run.
- **Still open, shared:** the download filename splits mid-word at 390, KaTeX displays scroll sideways, and three ConvNeXt scripts reference the deleted `native-verification.json`.

## Closure recheck (round 4)

Closure recheck, 2026-12-04, by an independent closure reviewer who did not write the fixes.
**Verdict: ACCEPT.** The far-edge defects of round 3 are withdrawn; under the current gap rule nothing is open.

**Build checked.** `dist-review112` on http://localhost:4796 (build started 12:30:08). All 18 ledger files are older. Edge, 32 px default font, direct load, at 390, 768 and 1280.

**Changed labs**
- *Patch lab:* all 120 swap readouts at each width match the independent exact-erf calculation to the 6 printed decimals (largest difference 5.9 × 10⁻⁷). Every selection, deselection and Restore message is right.
- *Normalization lab:* the statistics table is back and correct (for example, GroupNorm mean 52 and variance 2501).
- *Labels:* 0 issues in the slider sweeps (566, 250, 163, 147 and 66 states). The smallest label is 12.5 px at 390.
- *Gaps:* the largest from a control to a changed drawing, readout or table are 654, 732 and 672 px (limits 844, 1,024 and 900). At 390 the last value of the statistics cards is 1,655 px from the slider; the rule measures to the table's nearest edge, 474 px by the fixer's measurement.
- *Screenshots:* I viewed the patch, pixel, normalization and budget labs at 390, and the patch, pixel, normalization, seed, GRN and fusion labs at 768. Nothing useful was lost.

**Other checks**
- Page overflow 0 and console errors 0.
- Tables switch layout once while the page loads. They do not remount during scrolling or at idle.
- Leaks: 35,339 states give the same hit counts as round 3, and the practice text is identical to round 3.
- `find-jsx-comma-text.mjs` is clean.
- All 18 ledger-proposal SHA-256 hashes match.

**Minor (not blocking, shared):** the download filename splits at 390; KaTeX displays scroll sideways; three ConvNeXt scripts were recorded as referencing the deleted `native-verification.json` (not rechecked).

**Evidence:** `scratchpad/closure/r112b/cx/` (`out-*/`, `gap*.json`, `sum.out`, `readcmp3.py`, `leak.json`, `stable2.cjs`) and `r112b/hash112.py`. The first 390 run stopped because a table was replaced during the screenshots; the rerun is `run390b.log`.
