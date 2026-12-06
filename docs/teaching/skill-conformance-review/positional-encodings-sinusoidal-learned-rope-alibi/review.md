# Positional Encodings: Sinusoidal, Learned, RoPE, ALiBi — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/positional-encodings-sinusoidal-learned-rope-alibi.jsx`; `src/learn/components/lesson-labs/PositionalEncodingFlowLabs.jsx`, `PositionalEncodingFlowFigures.jsx` and their CSS; `public/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the page was judged as current source.

Ledger: revision 4, content and implementation complete; every recorded file hash matches. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The explanations are correct and the section order can stay, but the lesson stops about 40 times for a lab, most of which redraw a picture already shown, and nearly every drawing is cut off at every width.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, scikit-learn 1.7.2, transformers 5.5.4; nothing installed. The page names torch 2.14.0, scikit-learn 1.9.1, transformers 5.17.0.
- `rotary-linear-read.py`, `relative-position-operators.py`, `position_library_bridge.py`, `mechanism-calculations.py` and the inline cache programme (557) run. The quoted values reproduce.
- **The shown output block (561) is not the programme's real stdout.** See finding 5.
- `rotary-frequency-rules.py` stops here by design: it requires transformers 5.17.0. With only that version check removed in a scratch copy, all its comparisons pass on 5.5.4. It shows no output on the page.
- `author-calculations.py` runs in 103 s. Four of the five fits reproduce exactly. **The no-position model does not**: epoch 161, 37/60, F1 .610, against 107, 33/60, .528 on the page. See finding 6.

## Material findings

1. [C] **The same drawing is repeated for each slider.** The additive drawing appears 4 times, the rotary planes 4 times (two planes each), ALiBi 5, the cache table 9, the extension dials 3, the movement path 4 or more. Each copy adds one or two controls (`PositionalEncodingFlowLabs.jsx`). Fix: at most one lab per mechanism with the controls its question needs; keep the other questions as a sentence and a worked result.
2. [C] **Controls change drawings in other sections.** The copies share state, so more than 30 of 76 controls at 390 (and as many at 1280) change drawings and readouts more than a screen away, and the numbers printed beside those drawings become wrong. The lesson needs `PositionCaseReset` buttons to repair this. Inside their own lab, the rotary position and content sliders are 846–1164 px from the upper plane and the matrix coordinate slider 924–975 px from its table. Fix: separate state per lab, static worked figures, controls under the part they change; remove the reset buttons.
3. [E] **Drawings and tables scroll sideways at every width.** Drawings are 800–1060 px in a 350–760 px column, and each carries "↔ Scroll this drawing sideways; focus it and use arrow keys". The 16 × 32 code table is 6652 px wide, the width-32 code 2054, the T5 bucket table 1400. At 1280 the cache drawing hides the values and permission columns that its text explains. Fix: recompose for the column, stack panels, transpose or shorten tables; remove the scroll instruction.
4. [D] **Practice answers are on the page or in a lab** (lines 840–970). All eight need new numbers and new situations:
   - Practice 1: §6 "two different edits" (499) and the storage/ID labs (74–100).
   - Practice 2: `PositionExtensionLab` opens with the same q=[1,0], k=[0,1]; offsets 3 and 4 at pair 0 print −0.14112 and 0.7568.
   - Practice 3: the ALiBi labs reach slope .25 with keys 8 apart and print odds 0.135335; `mechanism-calculations.py` stores it as a practice answer.
   - Practice 4: both outputs, [1.035332, 1.297160] and [0.658520, 1.291697], are in the shown output (561), and the cache lab reaches them.
   - Practice 5: §4 (403) lists the repairs and the symmetry argument.
   - Practice 6: the four frequencies are at line 126; 63.75 and the 64→256 case are at 659 and 667 and in the interpolation lab; the missing evidence is at 631.
   - Practice 7: §8 (718) states the trap.
   - Practice 8: §9's drawing and text (818–822) use 0, 1, 20 seconds and 0.1 rad/s and print phase 2 and 0.0001 rad/ms.
5. [D] **Hand-edited programme output** (line 561). The shown second row of `learned slots 2,0` is indented by 18 spaces; NumPy prints one. Fix: replace the block with the verbatim stdout of a real run.
6. [A] **A false statement about reproducibility** (line 525). "Last-digit results can vary with a different numerical environment" is wrong: one of five models selected a different epoch and classified 37 rather than 33 test records here. Fix: say that the training path and the counts can change between environments, and name the environment beside the table.
7. [E] **Lines and fills cross labels** (`PositionalEncodingFlowFigures.jsx`): `B · ID 1`, `C · ID 2` on the journeys (39); `0.3333` over `1 marked item / 3 legal items` (60); `query ID × pair frequency`, `key ID × pair frequency` (107); `coordinate 0–3` in every rotary plane, at all slider values (120); the stem-weight arrow through `−0.111207` and an arrowhead on `15 logits…` (273); `Selected patch…` and `phase input` (339); `Unrotated dot masses` on the next line (325). The last gradient row of `PositionEmbeddingGradientDrawing` (205) is cut at the bottom edge.
8. [B] **Process words and code names reach the learner.** "fixture", "retained", "frozen", "declared", "supplied", "recorded" (22, 34, 92, 136, 162, 210, 235, 241, 301, 367, 421, 465, 485, 521, 525, 529, 535, 555, 559, 587, 655, 732, 740, 978, 980), and in labs "The retained clock", "declared teaching fixtures", "change from the frozen original case", "row 0…5", `pi`, `baseScaled`, `yarn`, `ζ^(gap/512)`. `data-provenance.md` is an authoring note ("pending teaching inputs", "frozen Transformer Block packet"). Rewrite it and rename `author-calculations.py`.
9. [E] **Text errors and file names**: "Pairr then has" (682); "Macro-F 1" (485); `D_blk`, `(0,d_k/2)` typed raw (285, 808, 812); code headers `…-example-03.sh`, `-04.py`, `-05.txt`. Fix each; give every block a learner-facing name.

## Diagram and illustration gaps

1. [Material] The sinusoidal code across positions (§2, line 142) — currently a 512-number table 6652 px wide. Proposed: the canonical picture, a position × dimension heat map beside three or four labelled waves, fast to slow, with one position traced through both.
2. [Material] Where each method acts (§1 or the start of §2) — currently the closing table (800). Proposed: one attention head drawn once with three marked entry points: added to the input row (learned, sinusoidal), turning Q and K (RoPE), added to the score (ALiBi, T5). Repeat it small at the start of each section.

## Minor findings

1. The first ALiBi readout names keys 0 and 1 in every copy, whatever is selected elsewhere.
2. Table captions repeat the section heading.
3. The YaRN ramp plot has no label for where the two rules agree.
4. Wide KaTeX displays scroll inside their own box (known shared follow-up).
5. The distance tool also reported thousands of pixels inside the two clock labs; the capture shows the sliders directly under the dials, so this was not counted.

## Verified clean

- Recomputed: rotations, dot products, ALiBi shares, T5 buckets, wavelengths, YaRN factor, linear read, parameter counts, cache bytes and practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a real 32 px default font; no drawing label below 12 px; no clipped select option.

Evidence: measurements and captures are in the session scratchpad, `review/dl2023/pe/`. No images are kept in this folder.

## Corrections

Fixed 2026-12-04 (reading-flow rework). The drawings and labs are new files in `src/learn/components/lesson-labs/position-reading-flow/`. The two old `PositionalEncodingFlow*` files had no other importer and were removed.

**Material findings**

1. Repeated drawings: about 40 labs are now 16, each with its own drawing and question. The removed questions stay as a sentence with a worked result.
2. Cross-section changes: every lab owns its state, and the reset buttons are gone. The sweep operates each control and compares every drawing and readout on the page; none changes outside its own lab. All control gaps are under one viewport.
3. Sideways scrolling: drawings are laid out at the measured column width and stack when they do not fit. Tables wrap, then become cards. The scroll instruction is gone.
4. Practices: all eight are new situations with recomputed answers. `practice-leak-check.py` compares them with the body, all swept lab states and the public files. Its remaining matches are unrelated quantities that round to the same digits (for example a share of 0.524).
5. Programme output: every shown output block is the verbatim stdout of a run in Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0.
6. Reproducibility claim: the five models were retrained here. The page table, quoted changes, saved weights and browser models all come from that run. The text states its environment and says that counts can change, using the epoch 107 and 33/60 result from the PyTorch 2.14.0 run as the example.
7. Labels: redrawn. The sweep checks strokes, fills, arrowheads, overlaps and edges.
8. Process words removed. `data-provenance.md` is rewritten for learners. `author-calculations.py` is now `movement-position-study.py`, and `mechanism-calculations.py` is now `position-formula-checks.py` without stored practice answers.
9. Text errors fixed; every code block has a learner-facing file name.

**Diagram gaps**

1. §2 has four labelled waves above a position × dimension heat map, with one position traced through both.
2. §1 ends with one attention head and its three entry points. A small strip repeats it in §§2–4.

**Hand-path direction** (added on request): both drawings of the recorded path now put small y at the top, so the class 4 path turns anticlockwise as its name says. The axes, sliders, text and data notes say that y is measured from the top. There are no drag handles. Model inputs and results are unchanged.

**Minor**: 1–3 fixed. 4 (wide display equations scroll in their own box) is the known shared follow-up. 5 no longer applies.

**Not run**: `rotary-frequency-rules.py` needs Transformers 5.17.0. It is unchanged, shows no output, and the page says it stops on other versions.

## Closure (round 1, 2026-12-04)

Verdict: **not accepted — one blocking defect.** Independent reviewer. Build: `dist-review128` on http://localhost:4797, started 19:57:19; every topic source is older.

**Blocking**

1. §1, `PermutationFigure` (`PositionFigures.jsx` lines 37–47) and the text below it: the outputs 7.068 and 7.457 come from a softmax without the √d_k division, but the formula printed just below divides by √d_k. With d_k = 2 that formula gives 6.813 and 7.021. The earlier text said that the drawing uses no scaling; the rework removed that sentence. Fix: either say under the drawing that it leaves out the √d_k division, or apply the division and update the numbers.

**Minor (do not block)**

1. `ScoreMatrixLab` calls 2.42 a "score", while the worked example reserves "attention score" for the value after dividing by √4. "Dot products" would be clearer.
2. The YaRN ramp plot does not name its horizontal axis (pair), and the ALiBi slope plot does not name its vertical axis (odds factor).
3. ALiBi slope plot with 8 heads: the end labels of heads 1 and 2 are in the opposite order to their curves, which both end at about 0.
4. At 390 px with a 32 px font the heading "Offset j − i" breaks inside the formula.
5. `scripts/check-position-conventions.mjs` still expects the removed clock lab and fails. No workflow or package script runs it.

**Earlier findings**: material 1–9 and both diagram gaps are closed. Minors 1 and 2 are closed; minor 3 is closed except for the axis name above.

**Checked**

- Labs: 16, each with its own state. Comparing the old and new text sentence by sentence, the removed labs' questions remain as worked sentences. The only useful loss is the scaling note above.
- Models: all five were retrained here (Python 3.12.8, PyTorch 2.6.0). Stdout equals the shown output, and all eight JSON files written by the study and the formula checks are byte-identical to the public files. The page table, quoted changes, weights drawn in §6 and browser results agree with them.
- Other programmes: `positions-and-cache.py`, `rotary-linear-read.py` and `relative-position-operators.py` print exactly the shown output; `position_library_bridge.py` passes. The four shown listings equal the public files. `rotary-frequency-rules.py` was not run (it needs Transformers 5.17.0) and shows no output.
- Hand path: small y is at the top in both drawings; the class 4 path goes right, over the top, left, which is anticlockwise.
- Practices: all eight answers recomputed and correct. Leak check against the body and every number printed in the lab sweep: only unrelated values that round to the same digits.
- Lab sweeps with a real 32 px default font: 390 (about 3,200 states), 768 and 1280 (about 2,100 each). No label overlap, line or fill over a label, clipped label or invalid value. The checker was tested with a line drawn through a label.
- Coverage limit: at 390 every step of each slider was visited up to 260 steps; longer sliders were sampled. At 768 and 1280 the limit was 60 steps. Joint settings were sampled.
- All drawings looked at in captures at 390, 768 and 1280. No page overflow on direct load, no drawing or table scrolls, no console errors. Largest control gap: 810 of 844 px at 390, 691 px at 768 and 1280.
- The 28 file hashes of the current revision in `ledger-row-proposal.json` match. `find-jsx-comma-text.mjs` prints nothing.

Evidence: session scratchpad `closure/dl22/`.

## Coordinator follow-up (2026-12-04)

The text under the first attention drawing says again that it leaves out the division by √2. Minors 1 and 2 are corrected: the four-row lab says "dot products", and the YaRN and ALiBi plots name their axes. Checked on `dist-review130` at 390 and 1280 with a 32 px default font: no overlaps, page overflow or page errors. Minors 3 to 5 are left as they are.
