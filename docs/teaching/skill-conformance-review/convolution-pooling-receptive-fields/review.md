# Convolution, Pooling & Receptive Fields — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/convolution-pooling-receptive-fields.jsx` (2026-10-04 19:25);
- `src/learn/components/lesson-labs/` `ConvolutionFoundationFigures.jsx` (10-04 19:08), `ConvolutionLabs.jsx` (10-04 19:14), `ConvolutionOperatorIntuition.jsx` (10-03), `LessonFlow.jsx` (10-03), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `public/learn-code/convolution-pooling-receptive-fields/` (`convolution-experiments.py`, `convolution_pullbacks.py`, `calculated-inputs.json`, `data-provenance.md`, `digits-400.csv`; all 09-24).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is the current source and the source was judged as rendered.

Ledger: revision 6, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/convolution-pooling-receptive-fields/reading-flow-revision.md`, with `reading-flow-review.md` and its closure (1 material, 10 minor, all closed; D1 "restore free pixel/weight editing" declined). `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign** is recorded; the record's open concerns (SVG text does not grow; "dense (dashed)" label close to the CNN curve) remain visible (findings 4, 6).

Classification: **targeted fixes, not a reading-flow rework.** The lesson already reads picture → walk-through → equation → code, and its core objects (window on cells, kernel, feature map, dense-versus-local wiring, channel stack, padding/stride, pooling windows, receptive growth, pipeline) are drawn. The defects are layout (drawings that scroll or overflow, labels below 12 px, controls far below tall stacked figures), practice tasks reachable in labs, revision language, and two pictures that are still missing (gradient routes through pooling and the transposed-convolution scatter).

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12(.14), NumPy 2.3.5, PyTorch 2.14.0 CPU, scikit-learn 1.9.1):
- `conv2d_from_scratch.py` (§2, shown output titled "Output (Python 3.12, NumPy 2.3.5, PyTorch 2.14.0 CPU)"): stdout is **byte-identical** to the shown block (the block omits only the final newline).
- The §4 append (`conv2d_from_scratch-geometry.py`, run after the §2 file): last line **byte-identical** to the shown output, including `max difference 4.440892098500626e-16`.
- §3 `conv1d` snippet: runs; prints loss 2.5, gradients [1, −4] and [−2, 3, −1], updated [0.9, −0.6], new loss 1.5300000000000002 — matches the prose (no output block shown).
- `convolution-experiments.py`: runs (126 s). Its stdout is not shown on the page. All twelve final development values reproduce the page table to the printed precision (e.g. dense seed 1 0.07949 / 117, CNN max seed 3 0.05194 / 119, global-average seed 3 0.17901 / 113). The written `calculated-inputs.json` differs from the published file only in the four version strings and 55 low-order float digits (max 2.0 × 10⁻⁸ in saved probabilities): not byte-identical, but no page number changes.
- `convolution_pullbacks.py`: runs; prints "dense valid convolution, overlapping pooling and adaptive pooling values/pullbacks agree".
- No shown output on this page is hand-written or re-serialised.

Recomputed with Python -B (all correct): the §1 map [[0,5],[0,−2]] and the centre-3 map [[2,5],[−2,0]]; channel A [[4,7],[2,1]] and B [[3,3],[2,2]]; the receptive-field table (r 3,4,8,10,18,46; j 1,2,2,4,4,4; a 0.5,1,1,2,2,16); 1,898 parameters and 23,680 MACs; dense 2,410 / 2,368; practice 1, 3, 6 (width 10, r = 11, a = 0.5, holes at ±2) and 9 (4,608 vs 656, ratio 7.02). Script `scratchpad/review/dl0811/recompute.py`.

Evidence: `scratchpad/review/dl0811/conv/` (`cap/` at 1280/768 and `cap390/` at 390 with a real 32 px default font, html font-size 32px; `scan.json`, `runall.out` with textclip, minfont, labelcheck), `scratchpad/review/dl0811/run/conv/`. Screenshots in this folder are listed under the findings.

## Material findings

1. [D] **Practice tasks are reproduced by reachable lab states.**
   - **Practice 4 (width 10, kernel 4, asymmetric padding):** the §4 ruler lab with "4 taps" and padding "1, 2" or "2, 1" prints "the first window's centre is at 1" / "at 0" — the requested first centres (the centres do not depend on width 8 vs 10), and §4's prose already says "a four-wide kernel can use left 1/right 2 or left 2/right 1; both preserve width but align outputs differently".
   - **Practice 5 (max-pool gradient on [3,1,4]):** the pooling-routes lab's input sliders (−4…5, step 0.5) reach exactly [3,1,4] and print the gradient [1,0,1].
   - **Practice 8 (Cᵀ[1,1]):** the scatter lab's g₀, g₁ sliders (−4…4) reach [1,1] and print [1,0,−1]; §9's prose also states the constant-shift reason ("A constant added to every element of x disappears under this difference filter").
   - **Practice 7 (equal accuracy, different CE):** §7 already says "a few confident mistakes can raise cross-entropy even with similar counts".
   - Fix: change the tasks so no lab can reach them — e.g. practice 4 with kernel 6 and stride 2; practice 5 on a size-3, stride-2 max pool with a tie; practice 8 on a three-tap filter [1, −2, 1]; practice 7 with a CE drop while accuracy falls.
2. [E] **Drawings scroll sideways and one overflows the page.**
   - At 390 px the page itself is 430 px wide (overflow 40 px): the padding figure's dashed pad cells (`cf-cell cf-pad`) extend past the viewport (textclip lists seven "0" cells at x = 410).
   - At **1280** and 768 the dilation ruler (`cl-ruler-scroll` 818/760), the receptive-trace ruler (1,766/760) and the adaptive-pooling bins (`conv-bin-scroll` 836/760) scroll sideways; at 390 so do the edge-maps grids (`cf-grid-scroll` 473 and 414/350), the dilation-holes ruler (670/350), the coverage grid (`cl-grid-scroll` 513/350) and three tables (500/350).
   - Evidence: `padding-figure-overflows-390-32px.png` (the seventh padded column is cut off), `ruler-scrolls-1280-32px.png`, `receptive-trace-scrolls-1280-32px.png`, `scan.json`, `cap390/report-390.json`. Fix: wrap the rulers onto two rows (or draw cells at 1.6 em and fold the 32-wide trace into four rows of eight with the traced interval bracketed), draw the bins lab as a 5-column grid that fits, recompose the edge maps to show one map at a time below 40 em, and keep the padded 7×7 grid inside the column.
3. [E] **Drawing labels below 12 px at 390 with a 32 px font, and lines through labels.** The shared-update figure's labels are 8.7–9.5 px (14 of 18 below 12), the 1×1 channel-mix figure 10.7–11.7 px (12 of 15), the groups figure 11.3 px, the recorded-runs plot 9.8 px (11 of 17). In the channel-mix figure the crossing wires run through "wA1 = −1" and "wB0 = 2" at every input value (labelcheck at 390 and 1280). Evidence: `channel-mix-labels-on-wires-1280-32px.png`, `shared-update-9px-labels-390-32px.png`, `runall.out`. Fix: give these SVGs a narrow layout (vertical stacking or a larger viewBox scale) so labels stay ≥ 12 px, and put crossing-wire labels at the wire ends, away from the crossing, with a background pad.
4. [C/E] **Controls far from what they change.** At 1280 with 32 px text the channel-stack lab is one column 2,157 px tall with the A/B switch at the bottom, under the output grids but 1,800 px below the kernel slices it swaps; the pooling-routes lab is 1,940 px with its three input sliders below both pooling columns; the receptive-growth lab is 1,776 px. Fix: put the output-channel switch directly above the kernel slices, and in the pooling lab put the input sliders directly under the inputs row (or make the input cells themselves steppers).
5. [B] **Revision and author words attached to programmes, runs and files.** "The author executed it on Python 3.12.14, PyTorch 2.14.0+cpu"; "Our CPU fixture on [2,2,1]"; "includes the direct NumPy operation, tensor fixtures, twelve training runs"; "These are the downloadable program's recorded results"; lab title "Recorded training runs from the downloadable program" and "Loading the recorded measurements…"; "The retained program's `direct_conv2d`"; "our float64 fixture matches"; references: "The official 2017 syllabus and video description were checked; the full video was not watched for this draft", "The abstract was reviewed; the specific experiment results here come from our retained calculation". Files: `convolution-experiments.py` defines `fixtures()`; `data-provenance.md` says "reproducing every decoded value in the retained record exactly … The original prepared packet remains retained as historical authoring input" and "Later additions reran only fixtures(), preserving recorded fitted outputs". Fix: describe the subject ("The program was run with…", "On CPU, [2,2,1] gives…", "results after 400 updates"), delete the reading-status sentences from the references, rename `fixtures()`, and rewrite the provenance file for learners.

## Diagram and illustration gaps

1. **Gradient routes through pooling (§5)** — currently three rows of numbered boxes; the "routes" are only described. Proposed drawing: inputs [1, 4, 3] as cyan cells, the two max outputs as violet cells, and orange dashed arrows from each output back to its winner (both into the middle cell, labelled "+1" each), a second panel with average pooling splitting each arrow into two "+0.5" arrows; the input sliders sit directly under the inputs.
2. **Transposed convolution as a scatter (§9)** — the scatter lab lists footprints as text rows ("Footprint of g0 = 2: g0 × [1, −1] placed…"). Proposed drawing: the two output-side values g₀, g₁ above a three-cell input row, each drawn as an amber footprint [1, −1] spanning two cells with arrows, overlapping in the middle cell where a "+" shows the sum −5; the matrix Cᵀ beside it with the same colours.

## Minor findings

1. [C] The §7 pipeline at 1280 with 32 px text collapses into a 690-px-wide single column with tensor squares 20–60 px wide and a blank input square; the digit itself is not drawn in it. Draw the input square as the actual 8×8 digit and scale stacks to the column.
2. [E] In the recorded-runs plot the end labels "CNN max pool" and "dense (dashed)" sit on top of each other where the curves meet (the record's own open concern; `scratchpad/review/dl0811/shots/convolution--Recorded_training_runs-1280.png`), and its labels are 9.8 px at 390. The plot and the saved-maps viewer also do not load until scrolled near; at load the readout says "The recorded measurements load when this part of the page is on screen" (also revision wording, finding 5).
3. [D] §10's "Changed-input task" for adaptive pooling prints its own answer in the same paragraph; label it a worked example or move the answer into a disclosure.
4. [E] KaTeX displays and code blocks scroll at 390/768/1280 (known shared follow-up; not blocking).
5. [B] PyTorch 2.14 documentation links and the 2.14 `padding="same"` statement describe a newer library than the local check (torch 2.6); not rerun at that version.

## Verified clean

- No console errors, no raw `_`/`^`/TeX and no literal undefined/null/NaN/Infinity at 390/768/1280 (html font-size 32px confirmed).
- `node scripts/find-jsx-comma-text.mjs` reports nothing; the JSX run-on scan finds only attribute lines.
- Every practice solution (one "Worked solutions" disclosure for all nine) was opened and read; all arithmetic recomputes.
- Colour roles follow the module vocabulary (cyan supplied, amber learned, violet computed, orange gradients, white traced outline); value grids use amber/blue with printed numbers. Green on the page is only the shared "published"/"Mark as complete" chrome.
- The FlowCheck at §1 (centre pixel 3) is a check question with a disclosure, not a graded gate; its answer agrees with the lab readout (closure L1 holds).
- No left/right wording for stacked panels.


## Corrections

Fixer pass, 2026-12-03. Files changed: the topic entry, `ConvolutionFoundationFigures.jsx`, `ConvolutionLabs.jsx`, `ConvolutionOperatorIntuition.jsx`, the three `convolution-*.css` files, a source comment in `src/learn/data/convolution-foundations.js`, and `public/learn-code/convolution-pooling-receptive-fields/data-provenance.md`. Programmes and `calculated-inputs.json` are byte-unchanged. Leak check: `practice-leakcheck.mjs` in this folder. Evidence: `scratchpad/fix-dl09/out/`.

### Material findings

1. **Practice leaks — fixed.** Each leaking task has a new setup and context, and its hints and solutions were recomputed with Python -B and torch 2.6 (`scratchpad/fix-dl09/practice.py`).
   - P4 is now a 12-sample sensor track with a six-tap kernel. It asks for the two width-preserving pads (2,3) and (3,2) and for which samples output 4 reads: 2–7 (centre 5) or 1–6 (centre 4). The ruler lab only offers width 8 with kernels of 3 or 4 taps.
   - P5's second part is now a size-3, stride-2 max pool on [4,1,4,2,3] with a tie. Outputs are [4,4]. Valid gradients are [1,0,1,0,0] and [0,0,2,0,0]; PyTorch 2.6 on CPU returns the first. The pooling lab has three inputs, size 2 and stride 1.
   - P7 is now "accuracy falls 117→114 while CE falls 0.15→0.09". The §7 sentence about confident mistakes was cut to "they can rank runs differently". The pair matches no saved run.
   - P8 is now a curvature filter [1,−2,1] on four samples: Cᵀ[2,1] = [2,−3,0,1], and the null directions are constants and ramps (example outputs [5,−5]). The §9 prose no longer gives the constant-shift reason.
   - P9 is now 16 input and 48 output channels: 6,912 weights for the full 3×3 layer against 912 for depthwise plus 1×1, a ratio of about 7.58.
   - `practice-leakcheck.mjs` covers every practice (P1, P2, P4–P8 lab states and the body phrases for all nine). It enumerates every reachable state and every printed value: 111 ruler, 6,859 pooling and 289 scatter states, plus every saved checkpoint. It also scans the body before §11. Result: no practice leaks.
   - Minor 3: §10's adaptive-pooling task is now a "Worked example" whose result sits in a disclosure.
2. **Sideways scrolling and overflow — fixed.**
   - Value grids (`cf-grid`, `cl-grid`) shrink their tracks to the column (minmax(0, …)), and every scroll wrapper is gone.
   - The padding figure fits 7×7 inside the column at 390.
   - The edge-maps figure shows the input and one map, with a Kernel switch directly under it.
   - The rulers (dilation, holes) are equal-width grids. The 32-pixel receptive trace folds into rows of 8, or 16 in a column of 700 px or more.
   - The adaptive-pooling bins are a 5-column grid with a heading line per bin.
   - The three tables use a topic-local `ConvTable` that becomes one labelled card per row below 640 px.
   - Display equations were overflowing the page by 712 px at 390 once the `NeuralTable` import was removed, because that import was the only thing loading `neural-lesson-elements.css`. The topic now imports that stylesheet directly, and topic CSS also gives `.neural-equation` its own scroll region. The three two-part equations are split onto lines with `gathered`.
   - Result on `dist-fix-dl09` with a 32 px default font: page overflow is 0 at 390, 768 and 1280. The only sideways scrollers are KaTeX display equations: twelve at 390 (shared follow-up, minor 4), one at 768 and none at 1280. No drawing, table or array scrolls. textclip finds 0 clipped words at 390, 768 and 1280.
3. **Small labels and wires through labels — fixed.**
   - SVG text is 19 viewBox units (16 for groups, 17 for the plot) and drawings have em max-widths.
   - Channel mix is redrawn planar: the two channel values sit in the middle with A on one side and B on the other, so no wire crosses another. Weight labels ("×4", "×−1") sit 30% along each wire on its outer side, and wires stop at the node edges.
   - Shared update: wire labels sit beside each output node (w₀ on its left, w₁ on its right). The backward view shows only the contribution number, with a legend line below.
   - The recorded-runs plot uses an HTML legend instead of end labels, which removes the "CNN max pool"/"dense (dashed)" overlap (minor 2).
   - All drawing labels have a dark halo.
   - Result: minfont3 at 390, 768 and 1280 reports no drawing label below 12 px. At 390 the smallest labels are channel mix 16.6, shared update 16.6, groups 19.6 and the plot 16.6, and the HTML grids and rulers are clamped at 12. labelcheck-fill (390, 768, 1280) and the closure labelcheck (390, 1280) find 0 issues on every lab state. A dedicated sweep (`poolsweep.cjs`) finds 0 issues in 882 states at 390 and at 1280: pooling inputs on an 8-value grid that covers every winner pattern and the longest values, every scatter g₀ and g₁ step, and every channel-mix integer pair. boxedge and arrowtext find no hits. wordbreak finds no split words other than ordinary hyphen breaks ("cross-entropy", "max-pool"); the "Output" label and the backward legend no longer break mid-word.
4. **Controls far from what they change — fixed.**
   - Channel stack: compact cells keep each input and kernel slice side by side, and the output-channel switch sits between the kernel slices and the output grids.
   - Pooling routes: two compact SVG panels, with the input sliders directly under them.
   - Receptive growth: small cells put all three panels in one row at 1280, and the per-panel notes moved into one legend.
   - Saved maps: the controls sit between the input/map row and the kernel/gradient row.
   - Result: ctrldiffg, figure-local, measures both the nearest and the farthest drawing that each control changes. Of 148 controls, none is over one screen at 390 (screen 844; farthest 818, from an output cell to the channel-stack input grid) or at 1280 (screen 900; farthest 797). The six "changed no drawing" entries are buttons already selected in the default state.
5. **Revision and author wording — fixed in learner text; one identifier left as it is.**
   - Prose changes: "The results below come from running it with…"; "small exact checks of each mechanism"; "On CPU, PyTorch's max pool on [2,2,1] gives…"; "The experiment program's direct_conv2d"; "in the experiment program's float64 check…"; "keeps the spatial-tap loops".
   - The lab is now titled "Training runs saved by the downloadable program", and the loading text is "Loading the saved training results…".
   - The reading-status sentences are gone from the references, and the "new/original/earlier/unchanged/supplied" wording is rephrased throughout.
   - A rendered-text scan of the page finds none of the revision or process words.
   - All seven code blocks carry learner-facing file names (for example `shared_filter_update.py`, `setup-and-run.ps1`).
   - `data-provenance.md` is rewritten for learners, without the packet history, deferred-work section or process notes.
   - **Not changed:** the identifier `fixtures()` and the `fixtures` key in `calculated-inputs.json`. Renaming them changes programme code and its written output. The programme's stated environment (torch 2.14, scikit-learn 1.9.1) is not available here, and the reviewer's local rerun is not byte-identical (version strings and 55 low-order float digits). Under the brief's programme rules this stays open until the programme can be rerun in its own environment. The provenance file names the function plainly as holding the mechanism checks.

### Diagram gaps

1. **Gradient routes through pooling — drawn.** For max and for average pooling, the drawing shows cyan input cells and violet output cells. Orange dashed arrows run from each output to the inputs it pays, labelled +1 for max or +0.5 for each split, and the received totals appear in orange above the inputs. The sliders sit directly below.
2. **Transposed convolution as a scatter — drawn.**
   - The drawing is column addition: g₀'s and g₁'s amber footprints sit under the input positions they reach (solid for g₀, dashed for g₁).
   - The overlapped middle column is tinted, and the sum row Cᵀg is drawn in violet.
   - Beside it, the matrix Cᵀ uses the same solid and dashed column outlines.
   - The readout states the middle sum, for example −2 + (−3) = −5.

### Minor findings

1. The pipeline's input is now the actual 8×8 digit drawn as ink, and the stacks are sized in em so they scale with the text.
2. Fixed (see 3 and 5). The plot still loads when it comes near the viewport; the placeholder now reads "Loading the saved training results…".
3. Fixed (see 1).
4. Display equations and code blocks: equations now scroll inside their own region, not the page, and three equations were split onto lines. Long equations still scroll at 390/32 px. This is a shared reader follow-up.
5. Not changed. The PyTorch 2.14 links and the `padding="same"` statement describe the programme's stated environment.


## Closure

Closure review, round 1, 2026-12-03. Independent closure reviewer. Verdict: **not accepted. Two material defects and three minor defects remain.**

Build checked: `dist-review100` on http://localhost:4796. The build started at 21:11:20, and `index.html` is dated 21:14. Every topic source is older (the topic entry was last changed at 11:23 and the labs at 08:51), so the page matches the source. Tests used a real 32 px default font (Edge profile, html 32px) at 390, 768 and 1280, each with a direct load. Evidence is in `scratchpad/closure/dl09/`: `page-*.out/json`, `sweep-*.out/json`, `ctrl-*.out/json`, `arrowhead.cjs`, `shots/` and `shots2/`.

### Remaining defects

1. **Material: table cells break numbers and words mid-token at 768 and 1280 (`ConvTable`, `convolution-foundations.css` lines 129–131).** The card layout only switches on at a container width of 640 px or less. The column is 691–760 px wide at 32 px text, so the tables stay as five-column tables. `overflow-wrap: anywhere` then splits cell contents:
   - "Inp/ut", "Stri/de" and "Outp/ut" in the output-size table;
   - r = "1/0", "1/8" and "4/6" in the receptive-field table;
   - "2,41/0", "1,89/8", "0.086/47", "0.101/53", "0.137/42" and "Para/mete/rs" in the results table.

   Evidence: `shots2/w1280-table1..3.png`; `page-768.json` and `page-1280.json` (`tables[].split`). **Required fix:** set the card breakpoint in em, roughly `@container (max-width: 45em)`, so that 32 px text gets cards. Drop `overflow-wrap: anywhere` from table cells, or use `break-word`, so that a number never splits. Then confirm at 768 and 1280 that no number or header word breaks.
2. **Material: `fixtures()` reaches learners (finding 5, open item).**
   - It appears in the full programme that the page renders through `RemoteCodeBlock` ("Read the complete convolution and digit experiment program", `def fixtures():` at line 64).
   - It is in the download, together with the local name `contrast_fixtures`.
   - `data-provenance.md` names "The program's `fixtures()` function (and the `fixtures` key in `calculated-inputs.json`)".
   - `fixtures` is the JSON key, and `pool_original` is also a key.
   - "fixture" is on the banned list for programmes, files and linked docs.

   **Minimal acceptable fix:**
   - Rename `fixtures()` to `mechanism_checks()` and `contrast_fixtures` to `contrast_cases`. Optionally rename `pool_original` to `pool_unshifted`.
   - Write the result under the key `mechanism_checks`.
   - Regenerate `calculated-inputs.json` with a real run. A hand-renamed key is not acceptable.
   - Nothing on the page reads that key. The earlier local rerun (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6) reproduced every page number. If the stated environment cannot be used, publish the local run's output and restate the environment in `data-provenance.md` and in the setup block's pins to match that run. Then confirm that every shown table and readout value is unchanged.
   - Update the provenance sentence to name `mechanism_checks()`.
3. **Minor: the influence-profile axis puts its "0" label about 40 px off offset 0 at 390 and 1280 (`ConvolutionLabs.jsx` line 167, `.cl-axis` in `convolution-labs.css` line 61).** The `justify-content: space-between` rule centres "0" between the unequal "offset −20" and "+20" labels. As a result, the symmetric peak appears left of zero (`shots2/w390-influence.png`, `shots/w1280-22.png`). This was there before the fix pass, but it is a glyph off its coordinate. **Fix:** position the three labels absolutely: 0 %, 50 % with `translateX(-50%)`, and 100 %.
4. **Minor: in the average-pool route drawing, the "+0.5" label for window 1 → input 2 sits 0.8–1.1 px from its arrowhead at 390 and 1280.** It is the same in all 6,859 states (`arrowhead.cjs`, `shots2/zoom-avg-right.png`). **Fix:** move that label 6–8 viewBox units right or down, or place it at t = 0.5.
5. **Minor: practice 5's solution says "PyTorch 2.6 on CPU returns the first".** The page's stated environment is PyTorch 2.14 everywhere else, so the older version stands out. **Fix:** state the tie rule without the version, consistent with the §5 [2,2,1] example, or verify it under the stated version.

### Verified closed

- **Practice leaks (material 1).**
  - I opened and read every practice and solution, and I recomputed P4, P5, P7, P8 and P9 with Python -B and torch 2.6:
    - P4: pads (2,3) and (3,2); output 4 reads samples 2–7, centre 5, or 1–6, centre 4.
    - P5: outputs [4,4]; gradients [1,0,1,0,0] or [0,0,2,0,0]; torch returns the first.
    - P8: Cᵀ[2,1] = [2,−3,0,1]; rank 2; [2,0,3,1], [5,3,6,4] and [2,1,5,4] all give [5,−5].
    - P9: 6,912 against 912, ratio 7.58.
  - I ran my own leak check. It enumerated every state of every lab (`sweep-390.json`: 6,859 pooling states, 289 scatter, 4,000 influence, 120 saved-maps, 24 recorded-run and 111 geometry states, plus all the others) and grepped the body, drawing labels, the programmes and `data-provenance.md` for each answer. No setup or answer is reproduced.
  - The P7 pair (117 at CE 0.15, then 114 at CE 0.09) matches no saved checkpoint.
  - The adaptive-pooling task is now a worked example inside a disclosure.
  - There are no "Practice N" presets and no graded gates.
- **Overflow (material 2).**
  - Page overflow is 0 at 390, 768 and 1280 on a direct load.
  - No drawing or table scrolls. The only sideways scrollers are KaTeX equations inside `.neural-equation` (12 at 390, one at 768, none at 1280) and code blocks, which are the known shared follow-up.
  - The `neural-lesson-elements.css` import works: the equation regions get their scroll styles.
  - Below 640 px the tables become labelled cards.
  - textclip finds 0 clipped words at all three widths.
- **Labels (material 3, minor 2).**
  - The labelcheck-fill CHECK ran on every reachable state of every lab at 390 and 1280. Pooling, scatter, channel mix and shared update were swept at every slider step.
  - It found no overlaps, no strokes or fills over labels, no labels outside their drawing and no SVG label under 12 px. The smallest are pooling at 16.6 px and 15.5 px at 768. HTML grid text is at least 12 px, including the saved maps.
  - The only arrowhead finding is minor item 4 above.
  - The HTML legend removes the old end-label overlap.
- **Controls (material 4).** Each control was swept per control and figure-local, using every choice button, both ends of each slider and the drawing-cell buttons: 151 controls. The edge-to-edge gap to every changed drawing is within one screen at 390 (largest 818 against 844) and at 1280 (largest 797 against 900).
- **Process wording (material 5).**
  - The rendered text, drawing labels and aria labels contain no revision or process words. The remaining hits have their plain meaning, for example "historical UCI partition" and "development evidence".
  - `data-provenance.md` reads for learners, apart from item 2.
  - All seven code-block file names are learner-facing: `conv2d_from_scratch.py`, `conv2d_from_scratch-output.txt`, `shared_filter_update.py`, `conv2d_from_scratch-geometry.py`, `conv2d_from_scratch-geometry-output.txt`, `convolution-experiments-DigitCNN-excerpt.py` and `setup-and-run.ps1`.
- **New drawings.**
  - The max and average routes match the maths in every state checked:
    - [1,4,3] gives [0,2,0] and [0.5,1,0.5];
    - [5,−4,5] gives [1,0,1] with winners at the ends;
    - the tie readout uses the first index.
  - The column-addition scatter gives Cᵀg = [g₀, g₁−g₀, −g₁] (for example [2,−5,3] and [−3.5,4,−0.5]). The Cᵀ matrix is [[1,0],[−1,1],[0,−1]], and ⟨Cx,g⟩ = ⟨x,Cᵀg⟩ = −7.
  - The shared-update backward view checks out: contributions −2/−6 and 3/2, ∂L/∂x = [−2,3,−1], w′ = [0.9,−0.6] and loss 1.53.
  - Channel mix at (4,−4) gives A = 21 and B = 4.
- **Regressions.**
  - `find-jsx-comma-text.mjs` reports nothing on the four .jsx files, and the line-break run-on scan finds nothing.
  - There are no control bytes in the sources. The only U+200B characters come from KaTeX.
  - There is no raw TeX, `_` or `^` outside code and maths, no undefined, NaN or negative zero in any lab state, and no console errors.
- **Ledger.** I recomputed all 19 current-row raw-byte SHA-256 hashes in `ledger-row-proposal.json`, and all match.

## Corrections (closure round 2)

Fixer pass, 2026-12-03. Files changed in this round:
- the topic entry;
- `ConvolutionLabs.jsx`, `convolution-labs.css` and `convolution-foundations.css`;
- `public/learn-code/convolution-pooling-receptive-fields/` `convolution-experiments.py`, `calculated-inputs.json` and `data-provenance.md`;
- the matching programme and JSON copies in `docs/teaching/drafts/convolution-pooling-receptive-fields/`, kept byte-identical to the public ones.

Evidence is in `scratchpad/fix-dl09/out/`: `final2.out`, `tokbreak-*.txt`, `json-compare.txt`, `jsonsweep-old.json`, `jsonsweep-new.json` and `experiment-stdout.txt`.

1. **Table cells split tokens — fixed.**
   - `ConvTable` now turns into cards at `@container (max-width: 45em)`. With 32 px text, all three tables are labelled cards at 390, 768 and 1280.
   - Table cells use `overflow-wrap: break-word` instead of `anywhere`.
   - The topic root also overrides the shared `.neural-lesson { overflow-wrap: anywhere }` and `:where(.reader-article code)` rules with `break-word`. Text therefore breaks only at real break opportunities, and a token longer than a whole line still breaks rather than overflowing.
   - Two inline code expressions in the §3 hint broke at `*(` even at 1280. They now have spaces around their operators.
   - A whole-page token scan (`tokbreak.cjs`: every text token in `main`, all disclosures open, lazy figures loaded) finds no mid-token break in any table, number, readout or prose word at 768 or 1280. See the results line for the 390 count.
   - At 390 the remaining splits are tokens wider than the whole column at 32 px: file names such as `convolution_pullbacks.py`, long inline code such as `torch.nn.functional.adaptive_avg_pool1d`, and the word "Convolution," in the shared page title. These can only break or overflow.
   - The other breaks are ordinary breaks after a hyphen or slash.
2. **`fixtures()` reaches learners — fixed with a real rerun.**
   - Renames: `fixtures()` is now `mechanism_checks()`, the output key is `mechanism_checks`, and `pool_original` is now `pool_unshifted`.
   - The `contrast_fixtures` block is removed rather than renamed. It computed practice answers: P1's diagonal-filter outputs, P2's channel outputs and P6's offset union. The brief does not allow programmes to store practice answers.
   - `calculated-inputs.json` comes from an actual run of the edited program here: Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, PyTorch 2.6.0 (CUDA 12.4 build, run on the CPU, one thread). Its `versions` entry records these versions.
   - Against the earlier file, the mechanism checks and every training trace, map, kernel, gradient, split and parameter count are identical, apart from the renamed and removed keys.
   - The only differences are 55 saved class probabilities: the largest absolute change is 2.0 × 10⁻⁸ and the largest relative change 9.5 × 10⁻⁶ (`json-compare.txt`).
   - The page does not read the mechanism key. Both labs that load the file were swept through every state, once with the old file and once with the new one: 24 recorded-run states and 120 saved-map states, comparing all text, aria labels, titles and SVG text. The output is identical in all 144 states.
   - The stated environment is now this run everywhere it appears:
     - `data-provenance.md` (with a note that other library versions can change the last digits of very small probabilities);
     - the setup block pins (`numpy==2.4.4 scikit-learn==1.7.2 torch==2.6.0`);
     - the sentence about which run produced the results;
     - the `conv2d_from_scratch` output title. Both §2 snippets were rerun here, and their output matches the shown text exactly.
     - the PyTorch documentation and source links, now 2.6 / v2.6.0, all checked to resolve;
     - "In PyTorch 2.6, `padding="same"` supports stride one", checked under 2.6.
   - The provenance sentence names `mechanism_checks()`. The DigitCNN excerpt is still verbatim in the program.
3. **Influence-profile axis — fixed.** The three labels are absolutely positioned: at 0 %, centred at 50 %, and at 100 %. `axisprobe.cjs` checked every depth from 1 to 20 at 390, 768 and 1280. The largest offset between a label and its bar is 0.05 px, and no labels overlap.
4. **Average-pool "+0.5" near the arrowhead — fixed.** The window 1 → input 2 label now sits at t = 0.5. `arrowhead2.cjs` treats each arrowhead triangle as an obstacle and sweeps 512 input states (a grid that covers every winner pattern) at 390 and 1280. No label comes within 4 px of any arrowhead.
5. **Practice 5 version — fixed.** The solution no longer names a version. It now says that PyTorch's CPU max pool sends each tied window's gradient to its earliest maximum, as in the §5 [2,2,1] example.

Rerun results on a fresh `dist-fix-dl09` with a 32 px default font:
- Page overflow is 0 at 390, 768 and 1280. The only sideways scrollers are KaTeX equations: 12 at 390, 1 at 768, none at 1280.
- The tokbreak scan finds 0 mid-token breaks at 768 and at 1280. At 390 it finds 15, all tokens wider than the column, as listed under item 1.
- No drawing label is under 12 px.
- labelcheck-fill (390, 768, 1280) and labelcheck (390, 1280) report 0 issues.
- poolsweep reports 0 issues in 882 states at 390 and at 1280.
- arrowhead2 reports 0 labels within 4 px of an arrowhead in 512 states at 390 and at 1280.
- axisprobe reports a largest offset of 0.05 px at 390, 768 and 1280.
- ctrldiffg checks 148 controls (every button, including the clickable grid cells, and every slider) figure-local. None is over one screen at 390 or 1280.
- textclip finds 0 clipped words. wordbreak, boxedge and arrowtext are clean. The rendered-text scan finds 0 revision words, 0 raw or undefined values and 0 run-ons.
- `practice-leakcheck.mjs` still reports no practice leaks. The new programme and JSON contain none of the practice setups or answers.

Not changed:
- The topic verifiers `scripts/verify-convolution-beginner.mjs` and `verify-convolution-models.mjs` assert that the published programme files are unchanged from HEAD, and that the programme ran under torch 2.14. They are not in CI. They now fail on that check by design and need their pins updated at integration.
- `docs/teaching/drafts/.../data-provenance.md` is the packet's own record and was left as it is.


## Closure recheck (round 2)

Closure recheck, round 2, 2026-12-04. Independent closure reviewer. Verdict: **not accepted. One material defect and two minor defects remain.** The five round-1 items are closed. The remaining material defect comes from the control-distance bar dated 2026-12-03 (ConvNeXt r3 note in the fix brief). It measures each control to the farthest edge of every part it changes, against the viewport minus the 57 px sticky header.

Build checked: `dist-review107` on http://localhost:4797. The build started at 23:43:12 on 2026-12-03, and `index.html` is dated 23:47:59. Every topic source is older: the topic entry was last changed at 22:55, the labs and CSS at 22:27–22:44, and the public programme, JSON and provenance at 22:29. Tests used a real 32 px default font (Edge profile, html 32px) at 390, 768 and 1280, each on a direct load. Evidence is in `scratchpad/closure/dl09r2/`: `page-*.out/json`, `ctrl-*.out/json`, `arrow-*.out/json`, `axis.out`, `readouts-390.*`, `astdiff.py`, `jsoncmp.py`, `leak.py`, `snips.py`, `rerun/` and `shots/`.

### Remaining defects

1. **Material: 91 of 151 controls at 390 do not fit one usable screen with the farthest edge of what they change. The same is true of 13 at 768 and 44 at 1280.**
   - Tool: `ctrl.cjs`. It operates every button (including clickable grid cells) and every slider at both ends. It then diffs every attribute and every text node in `main`. Each changed text node counts as its own target. A change inside a drawing counts the whole drawing.
   - The measured span runs from the control to the farthest edge of each target, in either direction. The limit is the usable height: 787 px at 390, 967 at 768 and 843 at 1280.
   - Worst span per lab at 390:
     - `receptive-growth`: 1,356, 34 of 34 controls over. The layer-1 and layer-2 cells are far from the readout values below them.
     - `padding-stride-2d`: 1,163. Padding "1" reaches the top of the padded-input grid.
     - `convolution-receptive`: 1,162, 6 of 6 over. The layer buttons are far from the end of the readout and from the top of the ruler.
     - `convolution-geometry`: 1,101. The kernel buttons are far from the sampled-positions list at the end of the readout.
     - `convolution-anatomy`: 1,086. The "Centre pixel" slider is far from the top of the input grid.
     - `convolution-channels-stack`: 1,039, 10 of 10 over.
     - `convolution-coverage`: 1,036.
     - `convolution-pooling`: 987. The input 1 and input 2 sliders are far from the top of the route drawings.
     - `edge-maps`: 856. 20 map cells are far from the top of the input grid or the end of the readout.
   - Worst span at 768 and at 1280:
     - `padding-stride-2d`: 1,223;
     - `convolution-anatomy`: 1,086;
     - `convolution-coverage`: 1,043;
     - `edge-maps`: 997;
     - at 1280 only, `receptive-growth` 893 and `convolution-channels-stack` 874.
   - Cause: with 32 px text the 760 px column falls below the `34rem` and `620px` container breakpoints, so every grid stacks even at 1280. For example, `shots/w1280-convolution-anatomy.png` is 1,417 px tall, and `shots/w1280-padding-stride-2d.png` is 1,357 px tall with the Padding and Stride buttons below both grids.
   - The fixer's `ctrldiffg` measured the nearest edge against the whole viewport, so it reported none of these.
   - **Required fix:** recompose these labs so that every control reaches the farthest edge of every part it changes within the usable height at each width. Ways to do that:
     - put the input and output grids side by side with smaller cells;
     - place the sliders or buttons between the grid they change and the readout;
     - replace a long readout that a cell rewrites with a compact status line beside or directly above the grid.

     Then rerun a farthest-edge measurement at 390, 768 and 1280.
2. **Minor: topic-controlled code tokens still split at an arbitrary character at 390.** I re-ran the token scan on the whole page with all 9 disclosures open. It found no mid-token break at 768 or 1280, which closes round-1 item 1 for numbers, header words and prose. At 390 there are 15 breaks, matching the fixer's list, and each token is wider than its column (`page-390.out`, token width against block width). Not all of them are unavoidable:
   - **Can be fixed with ordinary spaces:**
     - `nn.Conv2d(1,8,3,padding=1)` in §7 (topic line 265; 445 px in a 350 px column). Write it as `nn.Conv2d(1, 8, 3, padding=1)`, and likewise `pool(first, 2)`, which also matches the table's spelling.
     - `row:row+stride*OH:stride` (line 419). Write it as `row : row + stride*OH : stride`, as was already done for the §3 hint.
   - **Can be fixed with `<wbr>` at `.`, `_` or `(`:**
     - `torch.nn.functional.adaptive_avg_pool1d` (line 427, 668 px);
     - `nn.Conv2d(in_channels=2,` (line 105);
     - the inline code `conv2d_from_scratch.py`;
     - the Windows interpreter path (line 273);
     - the four topic-authored `convolution_pullbacks.py` links and code spans.

     These currently break as, for example, "convolution_pullbac|ks.py".
   - **Shared follow-ups, not blocking:**
     - the CodeBlock file-name spans and the download-list file names (`conv2d_from_scratch.py`, `shared_filter_update.py`, `convolution_pullbacks.py`), which belong to the shared component;
     - the shared H1 "Convolution," (356 px in a 350 px column).
   - Also minor: the "d-th" text in the "Change the implementation: add a dilation argument" exercise breaks between "-" and "th" after the inline maths. Wrapping the maths and "-th" in a nowrap span fixes it.
3. **Minor: the topic verifiers still describe the previous environment.** These are coordinator items.
   - `scripts/verify-convolution-models.mjs` still passes, but its report string hard-codes `torch: '2.14.0+cpu'`, Python 3.12.14 and "fixtures".
   - `scripts/verify-convolution-beginner.mjs` fails. Its scratch interpreter `scratch/lesson-tools/Scripts/python.exe` is missing, and its check that the programmes are unchanged from HEAD now fails by design.
   - Update both at integration.

### Verified closed

- **Round-1 item 1: tables and token breaks.**
  - `ConvTable` switches to cards at `@container (max-width: 45em)`, and its cells use `overflow-wrap: break-word; word-break: normal`.
  - `convolution-labs.css` line 115 overrides the shared `anywhere` rule for the lesson root and for non-`pre` code.
  - All three tables render as labelled cards at all three widths.
  - No number, header word or prose word breaks at 768 or 1280. Remaining tokens at 390 are covered by item 2.
- **Round-1 item 2: renames, rerun and environment.**
  - An AST comparison against `git show HEAD` (`astdiff.py`) matches exactly once three changes are applied: `fixtures` is renamed to `mechanism_checks` (function, call and output key), `pool_original` is renamed to `pool_unshifted`, and the `contrast_fixtures` block and its `contrasts=` entry are removed. Nothing else changed.
  - The draft copies are byte-identical to the public ones.
  - Local rerun with Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2 and torch 2.6.0+cu124 on CPU, under `python -I`: `calculated-inputs.json` is **byte-identical** to the published file (SHA-256 a710ce50…), and stdout is identical to the fixer's run. No floats differed in my run.
  - Against HEAD, the only value differences are 55 saved class probabilities in `experiment/fits[*]/visual_rows`, at most 1.96 × 10⁻⁸ apart. All 9 rows keep their prediction and their 3-decimal maximum probability, which is the only form the page shows. No other experiment or mechanism value changed.
  - The §2 snippet, the §2 snippet with the geometry check appended, and `shared_filter_update.py` all reproduce their shown outputs exactly. The DigitCNN excerpt is verbatim in the programme.
  - The environment is stated consistently in every place I checked:
    - `data-provenance.md`;
    - the setup pins (`numpy==2.4.4 scikit-learn==1.7.2 torch==2.6.0`);
    - the results sentence (3.12.8 / 2.4.4 / 1.7.2 / 2.6.0, one CPU thread);
    - the output title "Python 3.12, NumPy 2.4.4, PyTorch 2.6.0 CPU";
    - "In PyTorch 2.6, padding="same"".
  - Every PyTorch docs link points to `/docs/2.6/`, and the source link points to `v2.6.0`.
  - No "2.14" remains in the topic. The only "older" is about external NVIDIA benchmarks, which is its plain meaning.
  - `leak.py` searched for every practice setup and answer, normalized, in the body (practice removed, disclosures open), the SVG text and aria labels, both programmes, the JSON and `data-provenance.md`. Nothing matched. The two JSON hits, "6912" and "7.58", are digits inside unrelated float values.
  - The 6,859 / 289 / 111 / 81 / 35-state `practice-leakcheck.mjs` also reports no leaks.
- **Round-1 item 3: axis labels.** At every depth from 1 to 20 at 390, 768 and 1280 (`axis.cjs`):
  - "offset −d" starts at the first bar's left edge;
  - "0" is centred on the middle bar, within 0.05 px;
  - "+d" ends at the last bar's right edge;
  - the narrowest gap between labels is 37.9 px.
- **Round-1 item 4: average-pool "+0.5".** The label sits at t = 0.5. `arrow.cjs` swept all 6,859 slider states at 390 and 1280, with every arrowhead triangle treated as an obstacle for every label in both drawings. No label comes within 4 px of an arrowhead. The closest gradient label is 9.0 px from an arrowhead and 6.0 px from a shaft.
- **Round-1 item 5: practice 5.** The solution reads "PyTorch's CPU max pool returns the first, sending each tied window's gradient to its earliest maximum, as in the §5 [2,2,1] example", with no version. Torch 2.6 gives [4,4] with gradient [1,0,1,0,0] for [4,1,4,2,3], and [1,1,0] for [2,2,1].
- **Regressions.**
  - Direct-load page overflow is 0 at all three widths, before and after opening the disclosures. The only sideways scrollers are KaTeX displays (12 at 390, 1 at 768) and code `pre` blocks, which are the shared follow-up. No drawing or table is wider than the column.
  - The smallest SVG label is 16.6 px at 390 and 15.5 px at 768. No lab HTML text is under 12 px.
  - The labelcheck-fill CHECK finds no issues in any SVG at the default state at all three widths.
  - No console errors.
  - `find-jsx-comma-text.mjs` reports nothing on the four .jsx files. The line-break run-on scan finds nothing.
  - No control bytes, U+200B or U+FFFD appear in any topic source, programme or provenance file, and no TeX command appears in a JS string outside maths.
  - The rendered text contains no literal undefined, NaN, null or Infinity and no negative zero.
  - The process-word scan of the rendered text, aria labels, programmes, provenance and JSON keys finds only plain meanings ("historical UCI partition", "development evidence", "unshifted counts", "new model outputs").
  - `readouts.cjs` read 447 lab states: every button, and every slider step from the default state. It found no number running into another number and no letter–digit run-on.
  - Every practice and solution was opened and read.
- **Ledger.** Revision 7 lists 19 files, and all 19 raw-byte SHA-256 hashes match the current files.

## Corrections (closure round 3)

Fixer pass, 2026-12-04. The far-edge control rule used in the round-2 recheck was withdrawn, so most labs are as they were in round 2. Evidence is in `scratchpad/fix-dl09/out/`: `all3.out`, `last3.out`, `last4.out` and `gap2.txt`.

1. **Labs that changed.**
   - **Anatomy of one convolution output:** input, kernel and output sit in one row when they fit. In a narrow column, kernel and output go side by side under the input.
   - **Two kernels on a real 7:** the digit and its map sit side by side when they fit.
   - **Padding and stride:** input and output sit side by side when they fit. In a narrow column the two switches sit between the input and the output.
   - **One output channel reads every input channel:** the choice label is "Output" instead of "Output channel", so A and B share a row at 390, and the kernel labels wrap less.
   - Cell sizes have a pixel minimum, so the first three also read well at the normal 16 px font.
   - Every other lab keeps its round-2 drawing, controls and readout.
2. **Code tokens at 390 px — fixed where the topic controls them.**
   - Spaces were added in `nn.Conv2d(1, 8, 3, padding=1)`, `pool(first, 2)` and `row : row + stride*OH : stride`.
   - `<wbr>` break points were added in `nn.Conv2d(in_channels=2, …`, `conv2d_from_scratch.py`, the Windows interpreter path, `torch.nn.functional.adaptive_avg_pool1d`, and the topic's own `convolution_pullbacks.py` link, command and download link.
   - "d-th" stays together.
   - Six breaks remain at 390, all in shared parts: the page title, and the file names and download link of the shared code block.
3. **Checks.** On the final build with a 32 px default font at 390, 768 and 1280:
   - All 146 controls pass the gap rule. The largest gap is 815 px of 844 at 390, and 735 px at 768 and 1280.
   - Page overflow is 0, no text is clipped, and no token breaks mid-word at 768 or 1280.
   - The practice-leak check finds no leaks.

   The longer sweeps ran on the builds just before it, which differ only in the channel lab's spacing and its "Output" label:
   - label, font-size, arrowhead, axis and 882-state pooling sweeps: 0 issues;
   - box-edge and stroke-through-text checks: 0 issues. The word-break check finds only the hyphen break in "max-pool";
   - rendered-text scan: 0 revision words and 0 run-ons.

## Closure recheck (round 3)

2026-12-04, independent closure reviewer. Build `dist-review113` (port 4797, started 12:56:24; the newest topic source is 12:44:36). Edge with a real 32 px default font at 390, 768 and 1280.

**Verdict: ACCEPT.** No blocking defects.

- **Withdrawn item:** the round-2 far-edge defect no longer applies.
- **Code wrapping:** closed. The page has 6 mid-token breaks at 390, all in the page title, code-block file names and download links, and none at 768 or 1280. A word diff against the round-2 topic shows only spaces, `<wbr>` and the "d-th" wrapper changed.
- **Changed labs** (anatomy, edge maps, padding and stride, channel lab): screenshots at all three widths are coherent and legible. The removed panel notes were moved into the legends, and no control or drawing was lost.
- **Regressions:** direct-load page overflow is 0 and there are no console errors. Label checks at the default state find nothing. `find-jsx-comma-text.mjs` is clean.
- **Practice leaks:** `practice-leakcheck.mjs` and the rendered-text search for all nine practices find none.
- **Ledger:** 19 of 19 hashes match.

### Minor

- **Saved-maps lab, control distance.** The Digit buttons are more than a screen from the "Predicted digit …" readout they change: up to 1,520 px of 844 at 390, and 906 px of 900 at 1280 (768 passes). The lab is unchanged in this round. The fixer's 146-control sweep and the round-2 sweep did not include it, because it had not loaded. So "all 146 controls pass" does not cover it. Fix: move the first readout sentence directly above or below the controls.

Evidence: `scratchpad/closure/r113/conv/` (`gap-*`, `page-*`, `sheet-*.png`).

## Coordinator follow-up (2026-12-04)

The round-3 recheck's minor is fixed in the saved-maps lab (`ConvolutionLabs.jsx`): the predicted digit is stated directly under the controls, the fixed explanation is a note at the end, and the gradient drawing comes before the kernel. Checked on dist-review117 with a 32 px default font: the Digit buttons are at most 748 px from anything they change at 390 (limit 844), 476 px at 768 and 1280; no overflow or errors. The 1,245 px figure printed for the fourth grid is the kernel, which the Digit buttons do not change.

`scripts/verify-convolution-models.mjs` (environment note) and `scripts/verify-convolution-beginner.mjs` (two reworded text anchors) were updated; both pass.
