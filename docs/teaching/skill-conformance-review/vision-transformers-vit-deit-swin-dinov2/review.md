# Vision Transformers: ViT, DeiT, Swin & DINOv2 — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/vision-transformers-vit-deit-swin-dinov2.jsx`; the `VisionTransformer*` figures and labs in `src/learn/components/lesson-labs/` that it imports, and their CSS; `public/learn-code/` and `public/learn-assets/vision-transformers-vit-deit-swin-dinov2/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. All topic sources are older. Only the shared `Code.jsx`, `LessonCodeDownloads.jsx` and `FileName.jsx` are newer; they change how code file names wrap.

Ledger: revision 4, complete; only the shared code components differ from their recorded hashes. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** This is the strongest of the four lessons in this batch: labels are readable and nothing scrolls at 768 or 1280. The shared wiring style, the repeated labs and the narrow layout still have to change throughout.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124, torchvision 0.21.0; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu, scikit-learn 1.9.1, torchvision 0.29.0.
- `vision-mechanisms.py`, `vision-operator-contracts.py`, `vision_library_bridge.py`, `dense-feature-head.py` and `author-checks.py` run. `mechanism-results.json` is byte-identical.
- `vision-study.py` runs in 163 s but **does not reproduce the distilled student**. Here it selects update 300, not 600, with test 1,651/1,797 and cross-entropy .28955; the page says 1,658 and .30758 (415). The CNN and plain ViT rows reproduce exactly. Do not regenerate this study here without updating the page, the saved models and every quoted number.
- `inspect-pretrained-features.py` was not run: it needs a local DINOv2 checkpoint.
- The `timm` example (537) downloads about 330 MB of weights and needs the reader's own `example.png`.
- The page shows no output blocks. The stage-shape line (223) is typed text, not output; see finding 8.

## Material findings

1. [E] **Damaged equation** (501): `\times` was written with one backslash, so it became a tab and the page shows "32imes3". Fix: double the backslash and rescan.
2. [C] **Wires share one track and imply wrong connections** in most drawings:
   - Pre-/post-normalization: the saved input x shares the left track with each operation's output, so x seems to feed "First operation output" and "Complete branch write".
   - Encoder: the saved bypass and the attention output share one track.
   - Three-view DINO drawing: student inputs and teacher outputs share the left track, and the lines run across the image pixels.
   - Moving averages: two arrows end in empty space beside "1.8" and "0.4".
   - Dense head: the inputs and the bias merge before the shared map.
   Fix: give each wire its own track, with one arrowhead at its real target.
3. [E] **Every drawing scrolls sideways at 390** (59 scrolling drawings or tables): drawings are fixed at 680 px in a 350 px column. Fix: recompose for a narrow column, keeping labels at 12 px or more.
4. [C] **Labs repeat drawings and change each other** (`VisionLessonProvider`): the window lab appears 6 times, DINO 7, the patch lab 4, the bias lab 4. 35 of 53 controls at 1280 change things more than a screen away, up to 16,800 px (33,800 px at 390). Several labs are only a "Restore" button with no drawing (59, 188, 199, 316, 371). Fix: one lab per question with its own state; put Restore inside it.
5. [C] **Controls too far from their own drawing**: pixel select and value, 1,261 px at 1280 and 1,821–1,985 at 390; teacher temperature, 1,914 and 2,456. Fix: put each control directly under what it changes.
6. [D] **Practice answers are on the page or in a lab** (557–683). Give each task new numbers and a new situation:
   - 2: uses the §1 map, whose null direction is given at line 82; the patch lab accepts [1,4,2,3] and prints the embedding.
   - 3: the 6×6 window lab with receiver (3,3) shows the same 16 coefficients of 1/16.
   - 5: line 131 gives the last part.
   - 6: line 328 gives the last part.
   - 9: lines 368–371 state what a common rotation preserves, and 352 draws the same three directions.
7. [E] **Labels collide**: `Pixel vector 0–3` over `Patch 0–3…`; `d coords` runs out of every cell of the position grids; `Biases b` sits on the table border; `√2`, `A [1,0]` and `C [-1,0]` are crossed by the circle; arrows cross `Σ`, the row label 0 and the CLS loss label. Fix each and recheck every control value.
8. [E] **Internal file names** in code headers: `…-example-01.py`, `-02.txt`, `-05.py`, `-07.txt`, `-11.py`, `-12.txt`. The stage shapes (223) and shell commands (397, 543) sit in blocks labelled as text; show the shapes as a drawing or sentence and the commands as shell.
9. [B] **Process words reach the learner**: "retained" (more than 20 uses), "supplied", "declared", "recorded", "stipulated", "frozen", "owns", "no-writing program", "saved-state verifier", "Actual…" (106–111, 378–401, 432–491, 555, 697, drawing labels). Line 27 tells the learner how the labs were designed and lists ideas not yet taught. `provenance.md` and `experiment-contract.md` are authoring notes ("pending implementation inputs, not disposable scratch"). Rewrite for learners and rename `author-checks.py`.
10. [C] **Green is used** (498, `VisionTransformerFeatureFigures.jsx:5`): the patch-feature map colours PC2 green. Use a different encoding, for example three single-colour maps.
11. [E] **Run-ons**: "Its32-coordinate" (448), "1,200 training,300 validation" (391), "22.72%,16.76%" (503), "row 2,column 3" (436), "head0, receiver0", `÷ τteacher`, "After 1 reads". Fix spaces, subscripts and the plural.
12. [E] **Select options are clipped** at 390, 768 and 1280: "2: regular then shifted" (345 px in 281), "Allow wrap: diagnostic", "Teacher logits", "Running center".

## Diagram and illustration gaps

1. [Material] Swin's shifted windows (§4) — currently one grid followed by rows of "0.25"; the shifted partition is never drawn. Proposed: the same patch grid twice, with regular and then shifted window borders in colour, one receiver and its two-step reach, and the wrapped corner shown before and after masking.
2. [Material] The four models side by side (opening or §2) — currently never compared in one picture. Proposed: one image entering ViT, DeiT, Swin and DINOv2, showing what differs: plain grid, extra DIST token and teacher, windows and merging, and crops with no labels.
3. [Material] Swin's stages (223) — currently a line of text. Proposed: four grids drawn to scale, 56² to 7², getting wider as they shrink.

## Minor findings

1. Data tables stay at 14 px while body text doubles.
2. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: token and pair counts, the resolution table (17.56 to 659.78 billion MACs), patch examples, practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no `[object Object]`, undefined or NaN, including attributes and CSS-generated text; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Limit: the §7–8 drawings that appear after the saved model loads were judged from some captures and from source, not one by one.

Evidence: session scratchpad, `review/dl2427/vi/`. No images are kept in this folder.

## Corrections

2026-12-04. The order of ideas and most of the explanation are kept. All drawings and labs are new, in `src/learn/components/lesson-labs/vision-transformer-reading-flow/`.

### Material findings

1. Damaged equation: fixed; it now shows 32×3. The topic file has no tab or control characters.
2. Shared wires: calculations are now aligned rows of cells, with one arrow from each row to the next. Saved copies (encoder, pre-/post-normalization, block trace) each have their own cyan wire ending at the addition. The DINO views became a table of student and teacher views, the moving averages became number lines, and the dense head became three grids.
3. Sideways scrolling: drawings use the measured column width. No drawing or table scrolls at 390, 768 or 1280.
4. Repeated labs and shared state: 16 labs, one per question, each with its own state. Reset, where a lab has several settings, sits inside it. No control changes another section. The only thing shared is the downloaded model file.
5. Control distance: every control is within one screen of everything it changes, at 390, 768 and 1280 with a 32 px font.
6. Practice: tasks 2, 3, 5, 6 and 9 have new situations and numbers, and so do 7 and 8, whose answers were partly in §8. `practice-leak-check.mjs` recomputes the answers and searches the body, drawings, programs and lab texts.
7. Colliding labels: gone. Every lab was swept for text over text, lines, arrowheads or fills.
8. Code file names: all have learner-facing names. Stage shapes are a drawing, and commands are shell blocks.
9. Process words: rewritten in the prose, drawings and program notes. `provenance.md` and `experiment-contract.md` are replaced by `data-provenance.md`; `author-checks.py` is now `check-saved-model.py`; `vision-operator-contracts.py` is now `vision-objectives.py`.
10. Green: removed. The three principal components are three violet maps.
11. Run-ons: fixed.
12. Clipped lists: options are short, and every option fits at all three widths.

### Diagram gaps

1. Shifted windows: the same grid with regular and shifted borders, the reader's reach, then the rolled corner and its mask.
2. The four models side by side: at the opening.
3. Swin's stages: four blocks drawn to scale.

### Minor findings

1. Data tables now follow the reader's text size, and become cards when they do not fit.
2. Wide equations still scroll inside their own box (shared follow-up).

### Programs

- `vision-study.py` was not run. Only its opening note changed, and its syntax tree is otherwise identical. Stored results are unchanged. The page gives their environment, and says that PyTorch 2.6.0 gives 1,651 instead of 1,658 for the third model.
- The other programs were run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, torchvision 0.21.0). Four outputs are now on the page, copied from those runs.
- `mechanism-results.json` was regenerated, because one fixture held a retired practice answer.
- The `timm` example and `inspect-pretrained-features.py` were not run, and the page says so.

### Left as it was

- The earlier `VisionTransformer*.jsx` components and their two stylesheets are no longer imported by any lesson. They were not deleted, because `scripts/check-vision-static-render.mjs` and `scripts/verify-vision-transformer-models.mjs` still read them.
- Those scripts and `docs/teaching/drafts/` still use the old program names.

## Closure

2026-12-05, round 1, independent. Build `dist-review133` on port 4796, started 2026-12-04 21:27:37; every topic source is older. **Verdict: not accepted. Seven small defects block.** All other original findings and all three diagram gaps are closed.

### Blocking

1. **Practice 9 can be read off the Gram lab.** Set features 0, 1 and 2 to 0°, 60° and 180°: "Current" prints the requested Gram matrix. Setting feature 1 to 300° then shows that it does not change, which is the last part. Fix: use features the lab cannot hold, such as three-number vectors, and keep the idea.
2. **Control distance** (one screen; 32 px font). These clickable cells and controls are too far from something they change. Fix by moving or reordering, not by removing:
   - Window reach, 390: a cell in either grid changes the other grid, 970–1,261 px away.
   - Relative bias: a window cell changes the lower calculation, 1,024 px away at 390 and 916 at 1280.
   - Attention head, 390: a weight cell changes the sentence (999) and the calculation (1,282).
   - Patch map: a PC1 cell changes the strips (939 at 390, 1,185 at 768, 1,077 at 1280) and the sentence (1,062 at 768, 954 at 1280).
   - Patch projection, 390: Reset is 887 px from feature 0.
   - Patch swap, 390: "Blue patch" is 858 px from the picture.
3. **Clipped lists** (original finding 12): in the window-reach lab at 390, "Reader" and "Source" show "(2, 2" without the closing bracket. Put them on separate rows there.
4. **Gram lab label lost**: turn all four features to 90° and label 3 disappears above the drawing and label 2 is cut, at every width. Leave room or stack sideways.
5. **Olive** (original finding 10): the third identity colour, `#e8cf8a`, tinted over black, gives olive cells (78, 70, 47) and (108, 96, 65). They are window C, corner c, bias-table C and the "5, 6" record. Use another hue.
6. **Incorrect new claim** (§6, registers): "Registers must be trained with the model; adding them to a finished checkpoint does nothing useful." Later work adds untrained registers at test time and redirects the outlier activations into them (Jiang et al. 2025, arXiv 2506.08010). Say that the registers paper trains them with the model, and that simply inserting untrained ones is not that method.
7. **Console errors** on some loads: a `<rect>` gets width −36.03, from `Bars` when its first measured width is small. Keep the bar span at 0 or more.

### Minor

- DINO view table: the pictures are not labelled A, B and C, although the cells say "A → B".
- Patch map: black numbers on mid violet have contrast of about 3.6. Switch to black only on lighter cells.
- Cosine drawing: the dashed arc touches the bracket of "[0.6, 0.8]".
- Gram lab at 390: "Difference²" breaks before the ².
- Student lab: with a temperature near 0.05 one step overshoots the target; one sentence could say so.
- §8 no longer says that the official DINOv2 code returns a `forward_features` dictionary while Transformers returns `last_hidden_state`. One clause would restore it.

### Checked

- Prose against the committed version: apart from the items above, no explanation, caveat or source was lost. All 42 links are kept.
- Programs: the four shown outputs reproduce exactly, `mechanism-results.json` is byte-identical, and `check-saved-model.py` passes. The "try it" grids behave as described: 9×12 agrees and 5×7 does not. Not run, as instructed: `vision-study.py`, the `timm` example and `inspect-pretrained-features.py`.
- Practice: all answers recomputed. Apart from practice 9, the matches in the labs (such as −2.2, 0.66 and 0.857) are isolated numbers and give nothing away.
- Labs: all 16 swept at 390, 768 and 1280 with a 32 px font, and at 1280 with 16 px. The relative-bias lab finished in full. The pixel lab was swept for 1,187 states at 390, which is 61 of its 64 pixels at every count. Gram was the only lab with a label fault.
- Drawings looked at with a 32 px font: all at 390, most at 768, and about a third at 1280; also most at 1280 with the normal font. The label script covered the rest. No page overflow; no table or drawing scrolls. CSS braces balance. All 25 ledger hashes match.

Evidence: session scratchpad, `closure/vit133/`.

## Corrections (closure round 1)

2026-12-05. All seven blocking items and all six minors are fixed.

1. Practice 9 now uses features with three numbers, which the Gram lab cannot hold. The answers were recomputed. The old solution said that equal Gram matrices allow changes of shape; that was wrong, and it now says they differ only by turning or mirroring the whole set. `practice-leak-check.mjs` is updated.
2. Control distance: controls were reordered, rows tightened and some drawings made slightly smaller. Every control, drawing cells included, is within one screen of what it changes at 390, 768 and 1280 with a 32 px font. The largest gaps are 788 of 844, 850 of 1024 and 857 of 900. No control was removed. Two readouts are shorter: the even split of 1/17 is now in the text, and the relative-bias readout no longer repeats that the weights add to 1.
3. "Reader" and "Source" are on separate rows at 390 and no list is clipped.
4. Gram lab: labels of features that point the same way now sit side by side around the circle.
5. The third identity colour is orange (`#ff8a5c`).
6. Registers: the claim is replaced, and the later method (arXiv 2506.08010) is linked. The paper itself was not opened here; the wording follows the review.
7. `Bars` never gets a negative span. No console errors on any load.

Minors: the DINO views are labelled A, B and C; text on violet cells has contrast of about 4.5 or more; the arc no longer touches "[0.6, 0.8]"; "Difference²" is now "Squared difference"; the student lab text mentions overshooting; section 8 tells `forward_features` from `last_hidden_state`.

Checked on a full build: gaps for all 16 labs, label sweeps of the seven changed labs at the three widths (no faults; the window-reach sweep hit its time limit at 390 and 1280), and screenshots. After that build, one spacing rule for the stacked window-reach and attention-head labs was tightened; it was checked at 390 by adding the new stylesheet to the built page. No programme was changed or run.

## Closure recheck (round 2)

2026-12-05, independent. Build `dist-review138` on port 4794, started 08:20:48. Every topic source is older; the newest is `vit-reader.css` at 08:17:46. **Verdict: accepted.**

### Listed items

1. **Registers sentence.** I read the abstract of arXiv 2506.08010 (Jiang, Dravid, Efros and Gandelsman, "Vision Transformers Don't Need Trained Registers"). It says the earlier fix retrains the model with learned registers. The new method moves the high-norm activations from a few "register neurons" into one extra untrained token in a model that is already trained. The lesson says the registers paper trains them with the model, that inserting untrained ones is not that method, and that later work adds untrained registers to a finished model and moves the unusually large activations into them. This matches the abstract. Closed.
2. **Stacked-lab spacing at 768 and 1280.** I looked at the window-reach and attention-head labs at 390, 768 and 1280 with a 32 px font, and at 1280 with 16 px. Side by side at 768 and 1280, the two drawings sit level, with the controls and readout below. The tighter stacked rule only applies below 600 px. The labs show no overlap, clipping or overflow. The control-distance script ran on all 16 labs at all three widths, and every gap is within one screen. For the attention-head lab, the largest gap is 721 of 1,024 at 768 and 758 of 900 at 1280. Closed.
3. **Window-reach label sweep.** I swept every reachable state at 390, 768 and 1280 with a 32 px font, in runs of 216 states. That covers both window sides, every shift, one and two reads, all 36 readers and all 36 sources: 12,960 states per width. The checks found no small, overlapping or outside labels, no strokes, arrowheads or fills over labels, no clipped selected options, no literal values and no lab overflow. The attention-head lab was also swept again at 768 and 1280: 545 states plus 300 random states each, no issues. Closed.

### Regressions

- No page overflow. No console errors.
- CSS braces balance (61/61). `find-jsx-comma-text.mjs` finds nothing.
- `practice-leak-check.mjs` recomputes the answers and finds nothing.
- All 25 current file hashes in `ledger-row-proposal.json` match the raw bytes.
- As instructed, `vision-study.py`, the `timm` example and `inspect-pretrained-features.py` were not run.
- The "Skip to content" box in the element screenshots is a capture artefact. On the page it sits at top −100 px, without focus.

Evidence: session scratchpad, `closure/vit138/` (`reach*.log`, `head*.log`, `gaps.log`, screenshots).
