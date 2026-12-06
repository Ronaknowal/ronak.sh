# Mixture-of-Experts Transformers (MoE) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/mixture-of-experts-transformers-moe.jsx`; the `MoeFlow*`, `MoeMechanismFigures` and `MoeDeepFigures` files in `src/learn/components/lesson-labs/` and their CSS; `public/learn-code/` and `public/learn-assets/mixture-of-experts-transformers-moe/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. All topic sources are older. Only the shared `Code.jsx`, `LessonCodeDownloads.jsx` and `FileName.jsx` are newer; they change how code file names wrap.

Ledger: revision 4, complete; only the shared code components differ from their recorded hashes. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The order of ideas and most prose can stay. The drawings and labs must be redesigned.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu.
- `moe-routing-dispatch.py` and `moe_calculations.py` run and their checks pass. `calculated-inputs.json` differs only in last digits.
- `moe_study.py` runs in 123 s. All twelve selected updates and correct counts match the page; saved losses and weights differ by less than 1e-6.
- The page shows no output blocks, so nothing is hand-written or re-serialised.

## Material findings

1. [E] **Drawings scroll sideways at every width**: 58 scrolling drawings or tables at 1280 and 768, 68 at 390, up to 1,940 px wide. At 1280 the Transformer position, the router scores and gates, the capacity slots, the expert matching, the loss curves and the soft-slot drawing are all cut off. The note "If the whole drawing does not fit…" is repeated above most lab drawings. Fix: recompose for the column, stack panels, remove the note.
2. [C] **Wires imply wrong connections**:
   - Mixture drawings (80, 86, 103): one wire drops from expert 0's products, runs through expert 1's gate box and joins expert 1's product line; only that one wire reaches Σ.
   - Capacity drawings (173, 198–208): routes to experts 1, 2 and 3 share one vertical track, so a token's E1 slot seems to go to E2 and E3.
   - Selection bias (355): each original score's wire crosses its neighbours' tracks.
   - Expert bank (32): the input wire runs through the up-map.
   Fix: give each wire its own track, with one arrowhead at its real target.
3. [C] **Labs repeat drawings and change each other** (`MoeFlowProvider`). The router-score drawing appears in 5 labs, the capacity drawing in 6, the budget drawing in 4; the image model is split over 16 labs. 19 of 117 controls change things more than a screen away, up to 30,300 px at 1280 and 41,600 px at 390. Fix: one lab per question with its own state and only the controls it needs.
4. [C] **Controls too far from something they change in their own lab** (1280 / 390): loss direction 2,149 / 2,483 px; clean score 1,500 / 1,620 and noise scale 1,658 / 1,814; the recorded-run select 2,135 / 2,375; bytes per component 923 at 390. Fix: put each control directly under what it changes.
5. [A] **Numbers follow the reader's locale**: `toLocaleString()` has no locale (`MoeFlowLabs.jsx:146–147`, `MoeFlowSystemsFigures.jsx:242–244`). On this machine the page shows "1,15,200 parameters" and "4,62,720 bytes", unlike the prose. Use `toLocaleString('en-US')`.
6. [D] **Practice answers are on the page or in a lab** (521–649). Give each task new numbers and a new situation:
   - 1 and 2: the routing lab can be set to three experts, masses 2, 5, 3 and these returns, and shows both outputs and the derivatives. Line 128 also gives the one-expert answer.
   - 4: line 164 states the overwrite bug; the routing lab reaches gates .25 and .75 with these vectors.
   - 5: the budget lab accepts all these values and also shows the doubled-experts alternative.
   - 6: lines 53 and 439–449 give the answer.
   - 7: line 261 works the same shift, and the objective lab shows it.
   - 8: line 244 states the answer.
   - 10: lines 489–495 state both parts.
   - 11: lines 195 and 351 state the answer, and 193 draws it.
7. [E] **Lines cross labels**: 37 cases at default, 4 more at slider ends. Examples: `E0–E2: separately stored maps`, `down map`, `scalar J`, `q: stopped count fractions`, `P: probability means`, `after −max`, `complete input credit`, `The teacher has no update…`. Fix: route lines around labels and recheck every control value.
8. [B] **Process words reach the learner**: "supplied", "retained", "preserved five-token… fixture", "declared", "executed", "original" for a revision, "owns", "no-writer grouped dispatcher", "Complete executed…", "The new complete programme" (15, 29, 102, 145, 197, 371, 386, 423, 461–475, drawing labels). "The recordings were not watched for this manuscript" (655). `data-provenance.md` opens "Research/write phase" and calls itself "This packet". Model IDs `moe_001_17`, `dense_17` are shown as names. Rewrite for learners.
9. [E] **Internal file name** in a code header: `…-example-01.sh`.
10. [E] **Select options are clipped at 390**: "Divide by positive surviving mass" (508 px in 281), "Sum of both coordinates", "Positive exp(h) mass", "Keep original slot gates". Shorten them.

## Diagram and illustration gaps

1. [Material] One complete MoE layer (§1–2) — currently split over an expert, a bank, a router and a mixture drawing, most of them cut off. Proposed: several tokens entering a router, each lit up on its two chosen experts, with the other experts dimmed and the weighted results returning to the same token. Place it before the arithmetic.
2. [Material] Dense FFN versus MoE in the same Transformer block (§1) — currently one cropped block without a comparison. Proposed: two blocks side by side, differing only in the FFN, with stored and used parameters shaded.

## Minor findings

1. The stored-bank drawing marks selected experts with a small tick only; shade them.
2. Data tables stay at 14 px while body text doubles.
3. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: both mixtures, score derivatives, balance counterexample .88275, total objective 1.219125, parameter and work counts, practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no `[object Object]`, undefined or NaN, including attributes and CSS-generated text; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Limit: the 16 image-model labs in §8 were judged from some captures and from source, not one by one.

Evidence: session scratchpad, `review/dl2427/mo/`. No images are kept in this folder.

## Corrections

2026-12-04. The order of ideas is unchanged. All drawings and labs are new, in `src/learn/components/lesson-labs/mixture-of-experts-reading-flow/`.

### Material findings

1. **Sideways scrolling.** Every drawing is sized to its column, and tables become cards when they do not fit. The scrolling note is gone.
2. **Wires.** Mixtures and capacity are shown as aligned cells, with no wires to misread. Where a drawing has wires, each runs to one target.
3. **Repeated and shared labs.** 18 labs replace 40, one per question, each with its own state. The shared provider is gone. The 16 image labs are now static steps that follow one patch, and four labs: attention, any patch at any step, image edits, and mixture changes.
4. **Control distance.** Every control sits under its drawing. Measured gaps are below.
5. **Locale.** All numbers use `en-US`.
6. **Practice.** Questions 1, 2, 4–8, 10 and 11 have new situations and numbers. Questions 3, 9 and 12 were checked and kept. `practice-check.mjs` recomputes the answers.
7. **Lines over labels.** Checked in every swept lab state.
8. **Process words.** Rewritten in the lesson, programs and `data-provenance.md`. Runs have readable names.
9. **File name.** The command block is `run-the-study.sh`.
10. **Selects.** Three remain, with short options that take the full row. The rest are buttons or sliders.

### Diagram gaps

1. Section 1 opens with the whole layer: three tokens, each lighting two of the same four experts.
2. Section 1 compares the dense and MoE blocks side by side, with stored and run counts.

### Minors

Chosen experts are filled, tables scale with the text, and the equations that overflowed are split.

### Also changed

- The old histogram of one digit's routes never appeared, because it read a field that does not exist. It works now.
- `moe_study.py` wrote a fixed Python version into its results. It now records the real one.
- `moe_calculations.py` and `moe-routing-dispatch.py` have plainer names and comments. `calculated-inputs.json` comes from a real run here.
- `moe-image-trace.json` holds the numbers of the followed patch. `make-image-trace.mjs` writes it from the saved model.

Programs: all three ran here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0). `moe_study.py` kept the same updates and correct counts as the page. Its losses differ by less than 0.000001.

The earlier `MoeFlow*`, `MoeDeep*` and `MoeMechanism*` files are no longer imported. They were left in place.

Final check with a real 32 px default font at 390, 768 and 1280 px, and 16 px at 390: 18 labs and 59 drawings, about 2,200 lab states at 390 px. No label was crossed, overlapped, cut off or below 12 px. Nothing scrolls sideways except code, and there were no console errors. The largest control gap is 765 px at 390 and 704 px at the other widths.

## Closure

2026-12-04, round 1. Verdict: **not accepted: one material defect, a small fix.** Build checked: `dist-review131` on http://localhost:4796. Every topic source is older than the build start.

### Blocking

1. **SwiGLU drawing (§6, `SwigluFigure` in `MoeSystemFigures.jsx`).** The numbers under `down map` are [1.462, −3.523]. That is the product of the two branches (0.731 × 2, 1.762 × −2), so the down map seems to do nothing. No map values are given, so a learner cannot check the step. Fix: print the product between × and `down map`, then print the real output of a stated down map. If the down map is meant to be the identity, the text must say so.

### Findings from the review

All ten material findings, both diagram gaps and the minors are closed.

- Sideways scrolling: only code blocks scroll. There is no page overflow on a direct load at 390, 768 or 1280 with a real 32 px font.
- Labels: every drawing and 8,100 lab states were swept at 390 and again at 1280. At 768 the starting state was checked. No label is crossed, overlapped, outside its drawing or below 12 px.
- Control gaps: at most 765 px at 390, and 704 px at 768 and 1280. No lab changes another lab.
- Practice: all twelve answers were recomputed. None appears in the text, drawings, programs, result files or any swept lab state. The routing-capacity lab can print "4 of 10 requests" and two lost tokens, but only for a different case (five tokens), so it does not answer question 3.
- Programs: all three ran here. `moe_calculations.py` reproduces `calculated-inputs.json` byte for byte. Neither the page nor the labs read that file, so the renamed key cannot break them. `moe_study.py` keeps the same updates and correct counts, and its losses differ by less than 0.000001.
- The controls removed on purpose cost no learning. The drawings, the attention lab and the budget lab still answer those questions.
- All 21 current hashes in `ledger-row-proposal.json` match the raw bytes.

### Minor

1. At 390 px with a 32 px font, three words joined by a slash break in the middle: `assignment/probability` (§5), and `dispatch/communication` and `seeds/configurations` (solution 12). Write them with "and" or "or".
2. §8 asks the reader to empty patch 0, but that patch holds almost no ink, so the probability only moves from 0.951716 to 0.951941. Say that this is the point, or choose another patch.
3. In the bias lab, a few exact ties go to the higher expert number because of rounding. Example: biases 0.1 for expert 1 and 0.2 for expert 2. Round the totals before ranking.
4. Solution 9 and question 9 say "original affinities"; "affinities without biases" is clearer.

Evidence: session scratchpad, `closure/moe/`.

## Coordinator follow-up (2026-12-04)

The SwiGLU drawing now shows the product [1.462, −3.523] before the down map and [−2.061, 4.985] after it, and the text says what each of the three maps does. Minors 1, 2 and 4 are corrected. Checked on `dist-review133` at 390 and 1280 with a 32 px default font: no overlaps, clipping, page overflow or page errors.
