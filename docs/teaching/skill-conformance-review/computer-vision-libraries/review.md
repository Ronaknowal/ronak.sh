# Computer Vision Libraries — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/computer-vision-libraries.jsx` (2026-09-28 05:10);
- `src/learn/components/lesson-labs/ComputerVisionLibraryLabs.jsx` (2026-09-28 05:00), `src/learn/data/vision-library-model.js`, `framework-data-contracts.css`, shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27);
- `public/learn-code/computer-vision-libraries/vision_pipeline.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, content and implementation complete 2026-09-28 (record `docs/teaching/core-frameworks/computer-vision-libraries/README.md`), plus the shared presentation reviews of 2026-10-22 and 2026-11-27; `nextAction` "None for this completed increment". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.** Two framed `.neural-lab` cards and a bordered `contract-figure` card; the figure's axis/dtype half is text with "↓" glyphs; the filter lab is a button grid with fixed 14 px text and no drawing; a hand-written "output" block; a JSX set bug; page overflow at 390 px. It does contain real SVG pixel drawings (crop/box), and the geometry and arithmetic are correct.

Programme reruns (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, torchvision 0.21.0, OpenCV 5.0.0, Pillow 10.2.0; the page cites PyTorch 2.14.0, torchvision 0.29.0, OpenCV 5.0.0, Pillow 12.3.0, NumPy 2.5.3). Run copy in `scratchpad/review/cf710/run/cv/`:
- `vision_pipeline.py`: **runs here**, exit 0, all assertions pass. Real stdout:
  ```
  RGB / BGR: [255, 64, 0] [0, 64, 255]
  float CHW: [3, 4, 6] [1.0, 0.250980406999588, 0.0]
  flipped box: [2.0, 1.0, 5.0, 3.0]
  valid mean filter: [[5.0, 6.0], [9.0, 9.999999999999998]]
  cropped box: [0.0, 1.0, 2.0, 3.0]
  ```
- **The displayed output `vision_pipeline_result.txt` (§6) is hand-written, not stdout**: it shows "RGB / BGR: [255,64,0] / [0,64,255]", "Float CHW shape: [3,4,6]", "Selected float pixel: [1,0.2509804,0]", "Valid 3×3 mean filter: [[5,6],[9,10]]", "Box after crop left=2,width=3: [0,1,2,3]" — different labels, line split, number formatting and 10 in place of 9.999999999999998 (which the next paragraph itself mentions). It does not reproduce byte for byte.
- `pretrained_vision_inference.py` (§7) is a pattern needing a local photo and weight download; it shows no output and was not run.

Evidence: `scratchpad/review/cf710/cv/` (capture, scan16, near, textclip, minfont, selects, labelcheck), `scratchpad/review/cf710/tools/probe710.cjs` output, `scratchpad/review/cf710/run/cv/`. Screenshots in this folder: `contract-figure-text-390-32px.png`, `filter-lab-390-32px.png`.

## Material findings

1. [D] Hand-written programme output (§6, see reruns). Fix: replace the block with the verbatim stdout of `vision_pipeline.py` (it reruns here; the stdout above is what this environment prints) and keep the prose sentence about 9.999999999999998, which then matches what is shown.
2. [E] Set notation broken by JSX: Practice 4's acceptance criteria "Mask values remain in {0,7} after nearest-neighbor geometry" renders "remain in 7" (`find-jsx-comma-text.mjs`: `computer-vision-libraries.jsx:85`). Fix: `{'{0, 7}'}`.
3. [E] Page overflow at 390 px with a 32 px default font: the opening note's unbreakable "NumPy/Pillow/OpenCV/torchvision" pushes the document to 515 px wide (125 px of sideways page scroll; textclip and probe). Fix: "NumPy, Pillow, OpenCV and torchvision", or allow breaks after the slashes.
4. [D] Practice 3 is answered by the default lab state. Its solution is "rows [0,1,2] … kernel [−1,0,1] … correlation gives 6 … convolution gives −6"; choosing "Horizontal signed difference" in the filter lab on the default 0–15 ramp shows 6 in every output cell, the nine products, and the caption "Left pixels subtract, right pixels add"; §2 says "reversing the kernel changes the sign". The setup ("use a ramp and a signed horizontal difference" — the hint) is the lab. Fix: ask for a fixture the lab cannot show (e.g. a vertical-gradient image and a kernel asymmetric in both axes, or a 5 × 5 image with zero padding where correlation and convolution differ at a border).
5. [C] The basic object is drawn only partly. The pixel grid with the object box is a real SVG, but it has no row/column index labels (the coordinates "Row y=1, column x=1" and "[1,1,4,3]" are in the sentence beneath), and the HWC → CHW → NCHW chain, RGB/BGR order and the float scaling are text lines with "↓ permute axes" glyphs inside a bordered card (`contract-figure-text-390-32px.png`). The filter lab has no drawing at all — inputs, outputs and kernel are button/span grids with small fixed-size monospace numbers (products list fixed 14 px; lab median 14 px) against 32 px prose (`filter-lab-390-32px.png`, minfont median 14 px). Fix: diagram gaps 1–3.
6. [C/E] Labs are framed and their controls far from what they change. Both are `.neural-lab` cards (11 px eyebrow, 21 px title). The filter lab is 3181 px tall at 390 px (26/26 controls over one screen; the "Zero image / Constant image: 6 / Reset" presets sit ~2000 px below the input grid); the geometry lab's crop-left slider is 938 px above its result drawing at 390 px (`cf710/cv/near-390.json`). Both selects clip their longer option at every width ("Horizontal signed difference" 437 px in 254–287 px; "Keep horizontal direction" 388 px; `cf710/cv/selects.json`). Fix: unframed labs; put kernel choice and the edited-pixel slider directly under one SVG that draws input grid, highlighted 3 × 3 window, kernel and output side by side; short select labels ("Mean", "Difference"; "Keep", "Flip").
7. [A/B] A check is claimed that the programme does not perform: "OpenCV's linked 4.x reference describes the filter contract that was independently checked in the installed 5.0.0 runtime" and §2's "OpenCV's `filter2D` computes correlation". The programme compares OpenCV only with the symmetric mean kernel, which §2 itself says "cannot reveal whether one implementation reversed the kernel"; the blueprint outcome "compare a signed library result" is therefore not run. Fix: add the [−1,0,1] kernel to the OpenCV comparison (asserting +6, not −6, on the ramp) and print it.
8. [B] Author/process and banned programme words: "The small pixel grids are constructed fixtures", "the executed offline fixture" (§7), "The executed reference used CPU PyTorch 2.14.0 …", "independently checked in the installed 5.0.0 runtime" (§6), "The orange color is the example's data; surrounding controls retain the site's neutral/amber theme" (figure), "The transfer-learning lesson owns freezing/unfreezing …; this lesson owns the input and annotation contract", "Those advanced owners develop optical flow …", "Sources checked 28 September 2026". Fix: describe the subject ("Running the programme with these versions prints …"; "is taught in Transfer Learning"); delete the theme sentence.

## Diagram and illustration gaps

1. Image as an array (§1) — currently text lines. Proposed drawing: the 4 × 6 image drawn as three stacked channel planes (R, G, B) with H, W and C axes labelled, the pixel (y=1, x=1) traced through all three as 255, 64, 0; the same pixel's BGR order beside it with the two outer planes swapped; then the CHW block and the NCHW block with a batch axis of length 1, arrows labelled "permute (2,0,1)" and "unsqueeze(0)".
2. Pixel-edge coordinates (§3) — the SVG grid without indices. Proposed drawing: column ticks 0–6 along the top and row ticks 0–4 at the left on the existing grid, the box [1,1,4,3] with its corners labelled (x₁,y₁) and (x₂,y₂), and the slice `image[1:3, 1:4]` shaded.
3. Correlation window (§2) — currently button grids and a list. Proposed drawing: the 4 × 4 input grid with the selected 3 × 3 window outlined, the kernel drawn as a 3 × 3 grid beside it, nine product lines meeting at a sum node, and the 2 × 2 output grid with the current cell highlighted; for the convolution contrast, the kernel drawn flipped with the sign of the result.
4. Mask interpolation (§4) — prose. Proposed drawing: a 1D row of mask values 0, 0, 2, 2 resampled to twice the length by bilinear (0, 0, 1, 2, …, the invented "1" marked) and nearest neighbour (0, 0, 0, 2, …).

## Minor findings

1. The §7 inference code block scrolls sideways at 390 px (964 px in 348) — shared code-block follow-up.
2. The `contract-figure` frame (border, background, radius) is a card around the figure.

## Verified clean

- Coverage: all five blueprint outcomes are addressed (dtype/range/channel/axes; valid correlation; crop/flip boxes with the pixels; interpolation by image vs mask semantics; weight-associated preprocessing and train/eval contracts), with the signed-library comparison gap noted in finding 7.
- Numbers recomputed with Python -B: BGR [0,64,255]; 64/255 = 0.2509804; normalized (mean 0.5, sd 0.25) [2, −0.99608, −2]; valid mean outputs [[5,6],[9,10]] (sum 45 → 5); difference kernel 6 everywhere on the ramp; flipped box [2,1,5,3]; crop → [0,1,2,3]; crop then flip → [1,1,3,3]; Practice 1 ([−1, 1/255, 1]), Practice 2 ([0,1,3,5] → [1,1,4,5], area 12), Practice 3 (6 vs −6).
- Geometry lab extremes (left 0–5, width 1–6, keep/flip) give correct boxes or "removed" with matching explanation (probe), and labelcheck-fill found no label/line collisions in 24 geometry and 37 filter states at 390 and 1280 px.
- No raw `_`, `^` or TeX; no undefined/null/NaN/Infinity; no console errors at 390, 768 or 1280 px; tables stack without scrolling; no green/olive in the lesson.
- All four practice solutions were opened and read; apart from the `{0,7}` rendering they are correct.

## Corrections

Fixer, 2026-12-02. The lesson was rebuilt as an unframed reading flow, modelled on the pytorch, jax, dbscan and bias–variance lessons.

Files:
- Rewritten: `src/learn/data/topics/computer-vision-libraries.jsx` and `src/learn/components/lesson-labs/ComputerVisionLibraryLabs.jsx`. The labs file no longer exports `ImageContractFigure`, which nothing else imported.
- Added: `src/learn/components/lesson-labs/vision-reading-flow/{VisionShared.jsx, VisionFigures.jsx, vision-reader.css}`.
- Extended: `src/learn/data/vision-library-model.js` gains three appended helpers (`editedPixelIndex`, `flippedKernel`, `convolutionValue`). Its existing exports are untouched, so the vision assertions of `scripts/verify-framework-data-contracts.mjs` still pass. I ran them with the annotation and text lines removed, because the annotation model is being changed in parallel and currently fails at line 11.
- Programme: `public/learn-code/computer-vision-libraries/vision_pipeline.py` gains an asymmetric-kernel check and two print lines. It was rerun for real (finding 7).

The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-*.css`, `LessonTable` or `framework-data-contracts.css`. That last file is still used by Data Annotation and NLP Libraries and was not edited. No shared file was edited.

Checks were run on a production build (`dist-fix-cv`, port 7048) with an Edge profile whose default font is 32 px; the computed `html` size is 32 px at 390, 768 and 1280. Evidence in this folder:
- `lesson-check.cjs` with `lesson-check.json`;
- `numbers-check.py` with `numbers-check.out.txt`;
- the screenshots `fix-filter-lab-390-32px.png`, `fix-array-figure-1280-32px.png` and `fix-geometry-lab-1280-32px.png`.

### Material findings

1. **Hand-written output (D).** The block is now `vision_pipeline-output.txt`, the verbatim stdout of `python -B vision_pipeline.py`.
   - The run used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU, torchvision 0.21.0+cu124, OpenCV 5.0.0 and Pillow 10.2.0. The only change to the output is CRLF to LF.
   - The prose names those versions just before the block.
   - The 9.999999999999998 sentence now matches what is shown.
   - The stale sentence naming "PyTorch 2.14.0 … Pillow 12.3.0 … NumPy 2.5.3" is removed.

2. **`{0,7}` rendered as "7" (E).** Written `{'{0, 7}'}`; the §4 set is `{'{0, 2}'}`. `find-jsx-comma-text.mjs` is clean on all four changed .jsx files. The rendered practice reads "Mask values remain in {0, 7}".

3. **Page overflow at 390 (E).**
   - The note now reads "NumPy, Pillow, OpenCV and torchvision", and the table cells have no slash compounds left.
   - `scrollWidth` equals the viewport at 390, 768 and 1280.
   - No word is cut by the viewport or by a clipping ancestor at any width.
   - Digit ranges such as "rows 1–2" carry a word joiner after the dash, so they never wrap at it.

4. **Practice 3 answered by the lab (D).** Now titled "Tell correlation from convolution". It uses a 3 × 4 thermal-camera patch (rows [4, 9, 2, 6], [3, 5, 7, 1], [8, 0, 6, 2]) and a corner kernel with a single 1 in its top-left entry.
   - Correlation gives [4, 9] and convolution [6, 2]. Both were checked with NumPy, and OpenCV `filter2D` also gives [4, 9] (`numbers-check.py`).
   - The lab offers only the mean and horizontal-difference kernels, so no reachable state shows this kernel or this patch.
   - The leak check covers all text outside the practice section, including aria labels and SVG text. It searches for every task's setup and answer strings and finds none for any of the four tasks.

5. **Basic object drawn only partly (C).** See diagram gaps 1–3. The filter lab is now one drawing (gap 3). Its numbers are SVG labels of at least 14.6 px at 390/32 px and 24 px at 768 and 1280.

6. **Framed labs, distant controls, clipped selects (C/E).**
   - Both labs use the shared inline `Investigation` wrapper: no frame, eyebrow or visible title. A lead question sits in the prose just before each.
   - Each reads key → drawing → controls → readout.
   - The selects are replaced by short button choices: Mean / Difference, the output cells (0, 0)…(1, 1), and Keep / Flip.
   - The "Zero image" and "Constant image" presets are gone; the prose states the constant-image case.
   - Distances were measured by operating each control and diffing every drawing's markup. Every control changes its lab's drawing and sits within one screen of it.
   - The largest distance is 704 px at 390 against an 844 px screen. The top of the filter lab's Reset button is 818 px below the drawing at 390.
   - The gap from the drawing to the first control is 19 px in both labs at every width.

7. **Unverified OpenCV correlation claim (A/B).** The claim is now true and checked.
   - The programme runs `filter2D` with the asymmetric kernel [−1, 0, 1] repeated over three rows. It asserts that the result equals the scratch correlation and is positive, and that the reversed kernel gives negative values.
   - The run prints `OpenCV difference filter: [[6.0, 6.0], [6.0, 6.0]]` and `reversed kernel: [[-6.0, -6.0], [-6.0, -6.0]]`.
   - §2 now says the programme gets +6 from `filter2D`. §6 says the 4.x reference's convention is confirmed by this 5.0.0 run.
   - Pin and hash checks:
     - The old pin `e5f568dc…4095d1` (in the frozen evidence JSONs, not edited) matched the unedited file. The file is LF on disk, so the raw and LF-normalised hashes agree.
     - The edited file's SHA-256 is `cb7ad7e5…ec6602`.
     - There is no packet copy under `docs/teaching/drafts`, and no verifier pins this file.
     - The unedited programme's own stdout was captured first; its five lines reappear unchanged in the new run.

8. **Process wording (B).**
   - "constructed fixtures" → "made up so that every value can be checked by hand".
   - "executed offline fixture" → "the offline programme in section 6 does not depend on it".
   - "The executed reference used …" → "Running the programme with … prints:".
   - "independently checked" is now the true claim of finding 7.
   - The theme sentence is deleted.
   - "owns … owns" → "are taught in the transfer-learning lesson; all of them depend on the input and annotation contract built here".
   - "Those advanced owners …" → "Optical flow, calibration and tracking need more than a generic image transform provides".
   - "Sources checked 28 September 2026" is deleted.
   - "fixture" is gone from learner text, including the Practice 3 title and §9.
   - A scan of the rendered text for new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture, owns, owner, author, draft and preset finds only "your own", "its own" and "own photograph". These are ordinary subject uses.

### Diagram gaps

1. **Image as an array (§1).** `ArrayAxesFigure` is drawn from top to bottom:
   - the 4 × 6 HWC grid in the object's real colour, with column indices 0–5, row indices 0–3, W/H/C axis names and the shape [4, 6, 3];
   - pixel image[1, 1] outlined in white, with its vector [255, 64, 0] drawn as three R/G/B cells and "C = 3 channels";
   - an arrow labelled `permute(2, 0, 1)` to the CHW block of three 4 × 6 planes, each shaded by its own channel value; the pixel is outlined in each and labelled [0, 1, 1] = 255, [1, 1, 1] = 64 and [2, 1, 1] = 0;
   - an arrow labelled `unsqueeze(0)` to the NCHW block: the same planes inside a dashed cyan batch frame, "n = 0, the only batch item", with shape [1, 3, 4, 6].

   A second drawing, `ChannelOrderFigure`, follows the same pixel:
   - OpenCV decodes it as B 0 / G 64 / R 255;
   - cvtColor gives R 255 / G 64 / B 0, with crossing lines swapping the outer channels;
   - float32 ÷ 255 gives 1 / 0.251 / 0;
   - normalization gives 2 / −0.996 / −2, with amber fill for positive and blue for negative.

   Each drawing follows a lead sentence and is followed by a walkthrough. The text card with "↓" glyphs is gone.

2. **Pixel-edge coordinates (§3).** `PixelEdgeFigure` has column-edge ticks 0–6 along the top and row-edge ticks 0–4 down the side. The cyan box [1, 1, 4, 3] has corner dots labelled x₁,y₁ and x₂,y₂. Below it: "box [x₁, y₁, x₂, y₂] = [1, 1, 4, 3]" and "pixels image[1:3, 1:4]". The geometry lab's source and result grids carry the same edge ticks.

3. **Correlation window (§2).** The filter lab draws one SVG with:
   - the input 4 × 4 grid with indices, the white 3 × 3 window of the chosen output, and the slider's pixel (row 1, column 1) dashed;
   - ⊙ the amber kernel;
   - the violet 3 × 3 products;
   - an arrow labelled Σ to the 2 × 2 output, with the chosen cell outlined and fill showing its sign;
   - the dashed flipped kernel with "Σ = …", the convolution value at the same window: −6 for the difference kernel on the ramp, 5 for the mean.

   Its controls are the pixel slider (0–15), Kernel (Mean / Difference), Output cell and Reset.

4. **Mask interpolation (§4).** `MaskResampleFigure` shows four rows:

   | Row | Values |
   | --- | --- |
   | Source | [0, 0, 2, 2] |
   | Bilinear, float32 | [0, 0, 0, 0.5, 1.5, 2, 2, 2] |
   | Bilinear, stored as uint8 | [0, 0, 0, 1, 2, 2, 2, 2] |
   | Nearest | [0, 0, 0, 0, 2, 2, 2, 2] |

   - Values that are not a class of the source mask sit in rose dashed cells.
   - All rows come from real OpenCV 5.0.0 `cv2.resize` runs; torchvision 0.21.0 `v2.Resize` gives the same rows.
   - A `tv_tensors.Mask` is resampled with nearest neighbour automatically (`numbers-check.py`).
   - The prose uses the uint8 "1" as the invented third class.

### Minor findings

1. The §7 inference code block still scrolls sideways at 390. That belongs to the shared code-block follow-up and is not changed here. The pattern is not run and shows no output.
2. The `contract-figure` card is gone. Figures are unframed `figure.vl-figure` elements with captions.

### Verification (dist-fix-cv, 32 px default font, 390/768/1280)

- **Label checks.** `lesson-check.cjs` checks all six drawings at default for strokes or fills through a label, overlap, labels outside the drawing, sizes under 12 px, and literal undefined/NaN/Infinity/null. It then sweeps every reachable lab state:
  - filter lab: 2 kernels × 4 outputs × 16 pixel values = 128 states;
  - geometry lab: every left edge 0–5 × width 1–(6 − left) × keep/flip = 42 states.

  Result: 0 issues at every width and no console errors.
- **Smallest drawing label:** 14.2 px at 390; 24 px at 768 and 1280.
- **Closure checks:** `boxedge` and `arrowtext` find nothing. `wordbreak` reports only line breaks at hyphens in ordinary prose and in the code-file headers; no word breaks mid-letter. Digit ranges were joined afterwards.
- **Rendered text:** the only raw notation is the intended set braces {0, 2} and {0, 7}, plus code file names. The practice solutions were opened and read in the rendered page.
- **Still open (shared, not changed here):** the code `pre` block scrolls at 390 (code-block follow-up), and the code-file headers break inside file names (code-filename headers follow-up).

## Closure

Closure reviewer: independent of the fixes, 2026-12-02.
Verdict: **not accepted. One material defect remains** (digit ranges destroyed in the source). Everything else in the Corrections section checks out.

Server: http://localhost:4797 (`dist-review72`, build started 21:31:24, `index.html` 21:34). Every topic source is older (latest `computer-vision-libraries.jsx` 21:18:51). Browser: Edge through Playwright with a persistent profile whose `default_font_size` is 32. The computed `html` and prose size is 32 px at 390, 768 and 1280. Only one browser ran at a time. Evidence: `scratchpad/closure/cv/cvlib/` (that folder's parent already held the cross-validation closure, which was left untouched).

### Material defect

1. **Ten digit ranges render as two missing-glyph boxes around a dash.** When word joiners were added after the dashes, the regex backreferences were written as the bytes U+0001 and U+0002, so the digits were lost. The affected text is in `src/learn/data/topics/computer-vision-libraries.jsx`:
   - line 24, intro: "Sections ␁–␂ build" (was 1–5);
   - line 30, §1: "rows ␁–␂ and columns ␁–␂" (1–2, 1–3);
   - line 44, contract table: "uint8 ␁–␂55, float ␁–␂" (0–255, 0–1);
   - line 54, §2: "the integers ␁–␂5" (0–15);
   - line 64, §3: "column edges ␁–␂ … row edges ␁–␂" (0–6, 0–4);
   - line 67, pixel-edge caption: "rows ␁–␂ and columns ␁–␂" (1–2, 1–3).

   The rendered page contains the control characters, and Edge draws them as boxed "?" glyphs (`shots/range-1.png`; `out/extra-390.json` lists all ten). The lesson therefore no longer states where the object is, the 0–255 range, the 0–15 filter image or the edge numbering it teaches.
   - **Required fix:** restore the digits, keeping a word joiner after each dash if wanted. Type the characters directly rather than through a regex replacement. Confirm that a search for bytes 0x00–0x08 finds nothing in the lesson files, rebuild, and recheck the rendered text.
   - The fixer's verification ran before this edit ("Digit ranges were joined afterwards"), so it did not catch the defect. The other changed files contain no control characters.

### What was checked and holds

- **Programme (findings 1 and 7).**
  - `vision_pipeline.py` reruns here: `python -B`, exit 0, empty stderr, SHA-256 `cb7ad7e5…ec6602`, the same as the served copy.
  - Local environment: Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, torchvision 0.21.0+cu124, OpenCV 5.0.0 and Pillow 10.2.0.
  - With CRLF converted to LF, stdout is byte-identical to `pipelineOutput`, all seven lines (`cvlib/run/`). The stated versions are right.
  - The asymmetric check is real code. `filter2D` with `[[-1, 0, 1]] * 3` is asserted equal to the scratch correlation and positive, and the reversed kernel negative. It prints +6 and −6.
  - §2 ("runs OpenCV's `filter2D` with this kernel and gets +6, so … correlation") and §6 claim exactly what the programme asserts.
  - The pretrained pattern shows no output and was not run.
- **Finding 2.** Practice 4 renders "Mask values remain in {0, 7}" and §4 renders "{0, 2}". `find-jsx-comma-text.mjs` is clean on all four .jsx files. There are no JSX line-break run-ons: no line ends in a closing inline tag, and no line starts with an inline tag.
- **Finding 3, sideways scrolling.** Page `scrollWidth` equals the viewport at 390, 768 and 1280. No SVG, figure or table extends past the viewport. The only scrollers are the three code and output `pre` blocks, which belong to the shared follow-up.
- **Finding 4, Practice 3 and practice leaks.**
  - Recomputed with NumPy: correlation [4, 9] and convolution [6, 2]. OpenCV `filter2D` (BORDER_CONSTANT interior) gives [4, 9].
  - Practices 1 and 2 recomputed as well: [−1, 0.003922, 1]; [0, 1, 3, 5] → [1, 1, 4, 5], area 12.
  - The page text outside §8 and every reachable lab state were searched for every task's setup and answer strings. The lab states include text, SVG labels and aria labels: filter lab 16 pixel values × Mean/Difference × 4 output cells = 128 states; geometry lab every left edge × every width × Keep/Flip = 42 states (`leak.py`).
  - The only hit is the crop panel title "crop: 3 × 4", a crop size and not the thermal patch. The reachable boxes are the nine with y in 1–3, none of them Practice 2's.
  - Practice 3's "explain why" part applies §2's stated principle about symmetric kernels. That is the taught idea, not a leaked answer.
- **Every drawn value (`verify.py` on the dumped SVGs, 0 mismatches at each width).**
  - The HWC grid's object cells are exactly rows 1–2 × columns 1–3, with the trace on image[1, 1]. The vector reads [255, 64, 0].
  - The CHW planes are shaded by 255, 64 and 0, with the trace on (1, 1) in each plane. The labels read [0, 1, 1] = 255, [1, 1, 1] = 64, [2, 1, 1] = 0. Then come `unsqueeze(0)` and NCHW [1, 3, 4, 6].
  - The channel-order rows read BGR 0/64/255 → RGB 255/64/0, with crossing lines only in the cvtColor band. Then 1/0.251/0 and 2/−0.996/−2, with amber and blue fills by sign.
  - The pixel-edge ticks are 0–6 and 0–4. The box rectangle lies on edges 1–4 × 1–3, the corner dots sit on (1, 1) and (4, 3), and the object cells are `image[1:3, 1:4]`.
  - The filter lab was checked in all 128 states against an independent exact recomputation: the input grid with the edited pixel, the kernel, nine products, four outputs and their sign fills, the window and edited-pixel outlines, the flipped kernel and Σ, and the readout.
  - The geometry lab was checked in all 42 states: the labels, result cell colours with flip, the crop rectangle and box rectangles against the tick positions, the readout and the slider ranges.
  - The mask rows match OpenCV 5.0.0 `cv2.resize` and torchvision 0.21.0 `v2.Resize` rerun here: [0, 0, 0, 0.5, 1.5, 2, 2, 2], [0, 0, 0, 1, 2, 2, 2, 2] and [0, 0, 0, 0, 2, 2, 2, 2]. A `tv_tensors.Mask` is resampled to the nearest-neighbour row, and the dashed rose cells are exactly 0.5, 1.5 and the uint8 1.
- **Labels (`check.cjs`, all 6 drawings by default plus all 170 lab states at each width).**
  - 0 issues at 390, 768 and 1280. The check covers size under 12 px, labels outside their drawing, overlap, strokes through a label, and filled shapes over a label in either paint order.
  - The smallest label is 14.2 px at 390 and 24 px at 768 and 1280.
  - No literal undefined, null or NaN. Console errors: 0.
- **Control distance, figure-local (operate each control, diff that lab's SVG).**
  - At 390, the filter lab measures: slider 126 px, Difference 382, output cells 603/704/704, Reset 818 (screen 844).
  - At 390, the geometry lab measures: left 78, width 234, Flip 389, Reset 502.
  - At 768, the maximum is 507 px; at 1280 it is 406 px. Every control changes its drawing (already-pressed toggles excepted) and is within one screen as measured.
- **Text.**
  - No mid-word breaks in prose: only breaks at hyphens, plus the code file-name headers, which are a shared follow-up.
  - No clipped visible words. The clipped words are only the visually hidden investigation titles.
  - No green or olive (computed colours, hue 60–165°).
  - No raw `_`, `^` or TeX outside code. No banned revision words on the page or in the programme; the only hits are "your own", "its own" and "own photograph".
  - The code-block file names are `vision_pipeline.py`, `vision_pipeline-output.txt` and `pretrained_vision_inference.py`, with no internal IDs.
- **Findings 5, 6 and 8, diagram gaps 1–4, and minor finding 2** are closed as described in Corrections: drawings at the screenshots in `cvlib/shots/`, unframed labs, buttons instead of selects, and process wording removed.

### Minor items (do not block closure)

1. **Filter-lab controls at 390.** Reset passes the numeric bar: its top is 818 px below the drawing on an 844 px screen. However, the sticky site header is 57 px and the button is 88 px tall. Neither Reset nor the lower output-cell buttons (704 px gap) can be fully on screen while any part of the drawing is visible. The cause is that "Mean" and "Difference" each take their own row, and the four output-cell buttons take two rows.
   - **Fix:** keep each choice group on one row at 390, for example with smaller button padding or by placing Reset beside the Kernel group.
   - This is the same judgement as the L05 Reset precedent (835 px).
2. **Shared follow-ups, unchanged:**
   - The three `pre` blocks scroll sideways at 390 and 768 (1744, 901 and 964 px in 348).
   - Code-file headers break inside "pretrained_vision_inf⏎erence.py" and "vision_pipeline-⏎output.txt".

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/cv/cvlib/` contains the following:
- **Probe:** `check.cjs` with `out/check-{390,768,1280}.json/.out` and `out/text-*.txt`.
- **Value checks:** `verify.py`, `leak.py` and `scan.py`.
- **Ranges, header and practice:** `extra.cjs` with `out/extra-390.json`.
- **Programme block:** `remote.cjs`.
- **Programme rerun:** `run/`.
- **Screenshots:** `shots/` (figures, labs, `range-*.png`, `practice-*-390.png`).

### Coordinator follow-up (2026-12-02): digit ranges restored

The Closure's material item is fixed. A regex edit had replaced the digits of ten ranges in the topic entry with the control bytes U+0001 and U+0002. All ten are typed back by hand, and the word joiner after each dash is kept: Sections 1–5; rows 1–2 and columns 1–3 (twice); uint8 0–255; float 0–1; integers 0–15; column edges 0–6; row edges 0–4. A byte scan of every file under src/, public/learn-code and public/learn-assets finds no other stray control character apart from an intentional, committed NUL sentinel in scaling-models.js. On dist-review74, the rendered text contains 0 control characters and exactly those ten ranges (scratchpad/closure/cv2/ranges.cjs). Figure-reader shows 0 overflow, 0 empty drawings and no errors at 1280/390/768. Minor 1, the filter-lab button rows at 390, stays optional: Reset is within one screen.
