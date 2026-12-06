# Modern Hopfield Networks — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/modern-hopfield-networks.jsx`; `src/learn/components/lesson-labs/HopfieldFlowFigures.jsx`, `HopfieldLabs.jsx`, `HopfieldDigitLab.jsx`, `HopfieldPrimitives.jsx`, `hopfield-memory-labs.css`; `public/learn-code/modern-hopfield-networks/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review134` on http://localhost:4798, started 2026-12-04 21:42. No source of this topic is newer.

Classification: **reading-flow rework, limited to the four large labs.** The section order, the prose and the fixed drawings can stay with targeted fixes.

## Programme reruns

`associative_memory.py` and `digit_memory.py` both run (Python 3.12, nothing installed). `digit-results.json` is byte-identical and every quoted count reproduces.

## Material findings

1. [A] **A worked number does not match its inputs** (255). The page gives memories [[1,0],[0,1],[−1,0]] and the read [0.168881, 0.435588]. That read belongs to a third memory of [−1, 0.5], which is what the programme uses. The memories on the page give [0.146725, 0.297987]. Fix: write [−1, 0.5].
2. [E] **Bar values read as the next row's** (`Bars` in `HopfieldPrimitives.jsx`). Each number sits under its bar and touches the next label, so 0.9893616 appears to belong to "class 2" instead of class 1. This affects every bar drawing, including the digit results. Put the number at the end of its own bar.
3. [C] **Four labs are far too large.** The binary lab is about 8,000 px tall at 1280, the continuous lab 10,000, the association lab 7,500 and the digit lab 14,000. Each holds six or more questions, with save, reset and add/remove buttons. Split each into small labs with their own state, one to three controls, placed where the question comes up. Drop the save-and-compare tools.
4. [C] **Controls too far from what they change**: 31 of 116 controls at 1280 and 36 of 116 at 390 have a gap over one screen. Examples at 1280: flip cue 5,883, cue x 7,270, β 4,363, query x 5,486, one digit pixel 13,134. Splitting the labs fixes this.
5. [C] **Long coordinate tables interrupt the reading.** Every line plot is followed by a table of all its points. Three of them have over 120 rows (two repeated-read plots and the upper bound). Remove them; the labelled curves are enough.
6. [C] **Curve labels are joined by long lines around the plot** (`MemoryPlot`). The lines cross the last axis number and look like more data. In the repeated-read plots three of them run beside the staircase. Label each curve next to itself.
7. [D] **Practice answers are in a lab or on the page.** Give these tasks new numbers or new situations:
   - 1 (565): the binary lab starts from this cue, and flipping two stored cells gives this pattern.
   - 2 (581): the continuous lab reaches this cue and β, and prints both reads.
   - 3 (597): line 265 states the answer.
   - 4 (613): line 267 states it, and the association lab tells the learner to try it.
   - 5 (629): lines 323 and 407 state it.
   - 6 (645): line 409 says high β "cannot repair a wrong score ordering".
   - 7 (661): line 389 states the same conclusion.
   - 9 (693): line 523 states the missing condition.
8. [E] **Lines through labels**: "distance √5"; "feature 1", "feature 2" and one "−0.25" in the network; "same 16×64 Wₑ" and "200 pixel rows" in the digit model; "reshape" in the tabular drawing; "M1" and "M2" in the memory planes.
9. [E] **Model choices are clipped at 390**: all three need 434–526 px and have 306.
10. [B] **A list is separated from its sentence** (495–501). "For a concrete parity task, store the four triples" is followed by a new question and a drawing, and only then by the triples. The sentence at 134 is also cut from its table by a second introduction.
11. [B] **Process words reach the learner**: "Blank cue null" and "null case"; "the retained programs call this batch size B" (249); "declared", "bounded trace", "frozen geometry"; "the video itself was not reviewed here" and "were not executed for this lesson" (731). `data-provenance.md` says "content phase only". "source3748" needs a space.

## Diagram and illustration gaps

None material. The stored pattern, network, votes, energy, continuous read, key/value split and digit model are each drawn at first use.

## Minor findings

1. The same blue means "supplied input" and "negative". State the switch once, or use another colour for inputs.
2. The four-cell key "1 2 / 3 4" would be clearer as small numbers inside the cells.
3. Numbers in the digit grid stay at 11 px with a 32 px font.
4. Captions describe pixels ("Both axes use 65 pixels per coordinate"; "The full 260-pixel bar").
5. Counts follow the browser's locale grouping, so 256,000,000 may print differently from the prose.
6. Twenty-four tables scroll sideways at 390 px.
7. Practice 8 can stay: the margin lab is fixed at 100 memories.

## Verified clean

- Recomputed: binary recall in both visit orders, energies 0 and −1.5, the continuous reads and energies, fixed point 0.9575, key/value read 6.279694, the gradient step, both margin bounds, parity energies, practice answers.
- All links resolve; `find-jsx-comma-text.mjs` prints nothing; no undefined, NaN or Infinity, including each model choice; no console error; no page overflow and no drawing scrolling sideways at 390, 768 or 1280 with a real 32 px font.

Evidence: session scratchpad, `review/dl3133/mh/`. No images are kept in this folder.

## Corrections

2026-12-05. The four large labs were replaced by small ones. Section order, prose order and the fixed drawings stay.

Material findings:

1. Wrong example: the third memory is now [−1, 0.5], and the read is [0.168881, 0.435588].
2. Bars: every number is at the end of its own bar.
3. Large labs: there are now 15 small labs, each with its own state, placed where its question comes up. They cover votes, recall, interference, moving a stored row, the first read, the energy path, sensitivity, keys and values, class sums, β on real digits, three geometries, editing a digit, the score gap, storage and age. The save-and-compare, reset and add/remove tools are gone. Three drawings that a lab would have repeated (votes, energy landscape, keys and values) became the labs themselves.
4. Control distance: see the final check below.
5. Coordinate tables: removed. The table of 200 memory weights stays, sorted, with five rows shown and a button for the rest.
6. Curve labels: printed next to their curves. The lines around the plots are gone.
7. Practices: 1 to 7 and 9 are new tasks with new numbers or situations. 8 stays. 10 only lost some wording. `practice-check.mjs` recomputes the numeric answers and looks for every answer in the text, drawings, programs, result files and swept lab states.
8. Lines through labels: all listed labels moved. Memories in a plane are now named in a key below the drawing.
9. Clipped model choices: now buttons that wrap.
10. Separated sentences: the parity triples stand in their own sentence before the drawing, and the 64-sign experiment has one introduction.
11. Process words: removed. `data-provenance.md` is rewritten for learners.

Minors: the colour switch is stated once at the start of §3; cells are numbered inside; digit grid numbers grow with the font; captions no longer describe pixels; counts use one fixed format; no table scrolls sideways; the long capacity equation is split in two.

Practice 7 uses one new measurement: the error of the average stored image on the 1,797 test images, 0.0737. It is computed in `practice-check.mjs` from the data files.

Both programs are unchanged.

Not changed: `HopfieldFigures.jsx` is an old file that no page imports. It no longer matches `HopfieldPrimitives.jsx` and can be deleted together with the old scripts `check-hopfield-render.mjs` and `generate-hopfield-lesson.mjs`, which are its only users. `verify-hopfield-reading-flow.cjs` and `verify-hopfield-reading-flow-geometry.cjs` describe the old labs.

Final check with a real 32 px default font: 15 labs and 123 controls. The largest gap from a control to what it changes is 791 px at 390, 867 px at 768 and 867 px at 1280, and no control changes another lab. All labs were swept at 390 px (about 2,950 states) and no label is crossed, overlapped or cut off. At 768 and 1280 the starting state and the slider ends were checked. Nothing scrolls sideways at 390 except code blocks, and there were no console errors.

## Closure

2026-12-05, round 1. Independent reviewer. **Verdict: ACCEPT.** No blocking defects.

Build: `dist-review137` on port 4797, started 02:07:49. Every topic source is older.

Findings: all 11 material findings and all seven minors are closed.

- **Worked example.** With [−1, 0.5] the read is [0.168881, 0.435588].
- **Labs.** The 15 small labs keep the questions of the four large ones. What went was save-and-compare, reset and adding or removing rows; nothing needed for learning was lost. Each starting state matches its controls and no control changes another lab.
- **Lab text.** Recomputed the claims about visit order, interference, duplicated memories, summed classes and both digit stories. All hold.
- **Raw-pixel β lab.** The image is read as an 8 at every β from 1 to 256, so the text's reason (raw pixels compare digits poorly) is right.
- **Practice.** `practice-check.mjs` recomputes the numeric answers for 1 to 4 and 6 to 9; I read solutions 1 to 9 in the page and 10 in the source. 7: 0.0737 reproduces from the data files, and the question asks only for a comparison, so the learner does not need the number. 9: the bound follows from the upper curve in §3, and the script tests it on 20,000 random cases. No answer was found in the text, drawings, programs, result files or the lab states swept at 1280.
- **Labels.** Swept about 3,000 lab states at each of 390, 768 and 1280 px with a real 32 px font: no label crossed, overlapped, outside its drawing or under 12 px. The checker was tested with a line drawn through a label. Fills behind labels were checked by eye. Not every combination of controls was swept, nor every cell of the digit editor.
- **Controls.** 123 controls at each width. The largest gap is 867 px at 768 and at 1280, and every gap at 390 is under 844 px.
- **Page.** No page overflow, no words split, no console errors. Only code blocks scroll sideways. 1280 px with a 16 px font is styled correctly. CSS braces balance.
- **Programs.** `associative_memory.py` runs; its results file differs from the stored one in one rounding error (0 against 2.8e−17). `digit_memory.py` was not run again, because it is unchanged since the review ran it.
- **Hashes.** All 21 in `ledger-row-proposal.json` match.

Minor, none blocking:

1. Digit editor: the selected cell has a white outline and starts on a white cell, so it cannot be seen.
2. Class lab: the key says "cue", while the text and the controls say "query".
3. At 390 px the cards of the first table print "What counts as success?:" with both marks.
4. The β lab could say that this image is read as an 8 at every β.
5. A comment in `associative_memory.py` says "an original parity memory".

Evidence: session scratchpad, `closure/mh137/`.
