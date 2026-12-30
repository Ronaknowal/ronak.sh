# Neuroscience Experimental Design, Pseudoreplication and Statistical Power: record

## Author record

**Scope.** A new lesson, topic id `neuroscience-experimental-design-pseudoreplication-and-statistical-power`
(module computational-neuroscience, order 442). Design in `research.md` (stage 1, design
review round 12 in `design-review.md`, response and frozen plan at the end of `research.md`,
then the finals section). World: the darts club's new flights; the neural case: coated and
bare probes in rats, all simulated.

**Files.**
- Page: `src/learn/data/topics/expdesign.jsx`; drawings and labs in
  `src/learn/components/lesson-labs/expdesign-reading-flow/` (ExpdesignShared.jsx, a copy of
  the plasticity lesson's primitives with its own class prefix; ExpdesignFigures.jsx;
  ExpdesignLabs.jsx; xdes-reader.css); data module `src/learn/data/expdesign-results.js`
  (written by `make_results.py`).
- Programs and runs: `public/learn-code/expdesign/` (world.py, finals.py, study.py with its
  verbatim stdout, runs/, README.md, data-provenance.md).
- Manifest entry added to `src/learn/data/lesson-manifest.json` (one line, after the page
  file was in place). `neural-expansion.js` not touched; the catalogue prerequisite on the
  sampling lesson is the coordinator's.

**Finals.** Six parts plus an anchor, seeds 1400–1900 (see README). Processor time about 33.3
minutes against the original 20 (raised to 30, then 36, by the coordinator), including a
timing run of statsmodels stopped at the slot limit with no result. Two changes during the
finals, both before the affected results were seen and both approved: F5's fit by our numpy
profile REML instead of statsmodels; F5's agreement check replaced by a likelihood check after
the planned decision check failed in cell 0 (diagnosis in `pilots/f5check.py`; the failed
cell's numbers in `runs-record/`). Both are stated on the page (section 3, deeper part;
section 8) and in data-provenance.md.

**Success lines** (page section 8, `research.md` finals section): S1 failed in 1 of 18, S2 in 1
of 12, S3 in 3 (all ICC 0, foreseen), S4 in 1; S5 failed in one balanced setting under the first
rule (3.5 %) and for unequal cells, where it was replaced; S6
and S7 held. Findings that turned the design's answer: at an equal false-positive rate (a
limit) the hierarchical bootstrap keeps a settled lead at 3, 4 and 6 rats per arm and falls
behind at 12; the mixed model gains nothing. With unequal cells, the mixed model (between-animal
degrees of freedom) leads in 2 of 9 settings, both at ICC .05 (4 and 12 rats per arm). Both are printed in the opening, section 3 and
Readiness. No crossing exists between the two designs of section 5.

**Checks run.**
- `check_claims.py` (data module against a fresh build; exact values; study.py rerun
  byte for byte; sentences of the rendered page; success lines; practice leaks against page,
  drawing labels and every swept lab state).
- `check_page.mjs` at 1280/16, 390/32, 768/32, 1280/32, 390/16 and 768/16 (logs in the
  scratchpad, summary below): page overflow, equations that scroll, labels on lines or marks,
  marks outside drawings, smallest drawing label, NaN/undefined in text, every lab state
  (162 + 288 + 38 + 19 states), control-to-drawing gaps, keyboard focus.
- `node scripts/find-jsx-comma-text.mjs` on the changed .jsx files; `npm run check:content`.

**Open for the reviewer.**
- F1's first 12 cells checked statsmodels with the older failure rule (only "no number"
  counted as failed); their decision differences (at most 3.5 %) include fits that the later
  rule would have set aside. Not rerun, to stay inside the budget.
- The caption notes of the three labs stand after the readout (to keep controls within one
  screen of the drawing at 390 px with a 32 px font).

**Browser results (final build, 27 December 2026).** At all six sizes: no page overflow, no
equation scrolling, no label on a line or mark, no mark outside a drawing, no NaN/undefined
text, no console error, 0 new faults over 459 lab states each. Smallest drawing label 14.4 px
(16 px root), 14.8 px (390/32), 20.7 px (768/32, 1280/32). Largest gap from a control to the
bottom of the drawing it changes: 324 px at 390/32 (planner, shank-wobble buttons), against a
window of 844 px; the readouts sit directly under the controls. Every lab control takes
keyboard focus. `check_claims.py`: all claims hold (it reruns study.py and rebuilds the data
module). `npm run check:content` passed; `find-jsx-comma-text.mjs` clean.

## Closure (round 1, 27 December 2026)

**Verdict: BLOCKING DEFECTS (10).** Build dist-review-expdesign (start 01:58:13) is newer than every topic source. Evidence: scratchpad/closure/xdes/ (shots-390-32, parts-390-32, parts-768-32, parts-1280-16, rerun/f5c0.txt, f5check.out).

Checked and in order: ledger-row-proposal.json hashes (25/25 match); study.py rerun byte for byte; F5 cell 0 rerun in a scratch copy reproduces +.028 ± .023 exactly; pilots/f5check.py rerun reproduces the 8 disagreements (7 statsmodels fits with llf inf, z 0 or nan; the eighth −2293.579 against −2293.806); practices 2 and 3 recomputed (2.65, 23%, 36; .303, 28 per arm at .813, ceiling .342); lab 1 cannot reach design effect 2.65 or 23%; labs cannot be set to practice 2 or 3; the failed F5 check, its replacement, the 3.1 × 10⁻⁷ anchor and "a better likelihood is not a correct false-positive rate" are on the page; the matched-rate column carries "a limit" in its heading; no "none beat it" anywhere; section 5 has no crossing and the claim holds analytically (within design has larger noncentrality and more df at every wobble); N17 border kept (drawer and literature linked out, ARRIVE 1b only); sampling and hypothesis-testing lessons linked, not re-taught. No page overflow, no scrolling table/equation/drawing at 390/32, 768/32, 1280/16; largest control gap 284 / 277 / 179 px against 844 / 1024 / 900; smallest drawing label 14.8 px at 390/32; no console errors; CSS braces balanced; process-word and run-on scans clean; find-jsx-comma-text clean. Not done by me: a 1280/32 pass and my own per-state label sweep (the author's 459-state sweep stands).

### Blocking
1. **Practice 1 leaks.** Section 1's table row 2 (drug per slice, slices alternated by a coin: the slice, the rat a block, cells) is practice 1's answer. Change the practice to a design not in the table (or drop the row) and add practices 1 and 5 to the leak check.
2. **Practice 6 leaks.** Section 7 uses the same five rats per arm and −7 to 15 µV interval and gives the answer (compatible with nothing and a lot; equivalence test with a bound fixed in advance). Change the body example or the practice.
3. **Practice 2 solution, "not 59".** Left over from the old ICC .1, 25-cell version (200/3.4). Must read: the number of mice (8), not 36.
4. **Line 5 failed in a balanced setting too and is not printed as failed.** F1 3 rats, 50 cells, ICC 0: 3.5% > 2% (first rule, 85 fits). Section 8 row 5 and the section 3 deeper part must say failed, with the rule label.
5. **"keeps its rate between 3.7% and 6.4% in every simulated setting" (opening) is false.** The unequal-cells table has 2.9% and 7.0%. Restrict to the 18 balanced settings or widen; Readiness "whose false-positive rate held" needs the same qualification (line 1 failed once; 7.0% at 12 rats, ICC .5 with unequal cells).
6. **Route sentence:** "deeper parts in sections 4 and 5"; both are in section 3.
7. **"mixed model read against a normal curve is above 5% at three and six rats per arm"** is false at ICC 0 (4.0, 3.5, 3.8, 3.3%) and leaves out 12 rats (up to 7.2%). Reword: above 5% wherever ICC > 0.
8. **N3 border (round 16):** say that the threshold is 6 × the MAD scaled to a standard deviation (MAD ÷ 0.6745), as N3's program does. Section 6 says "six times the noise level". Fix data-provenance.md too.
9. **The F5 lead: records against page.** research.md (finals) and this record's author section say "only at 12 rats, ICC .05". The page computes 2 of 9 (4 rats: +.028 ± .023; 12 rats: +.039 ± .023), and my rerun confirms 4 rats. Correct the records. Readiness should name ICC .05 at 4 and 12 rats (not settled at 6). The reason "when cells per rat differ a lot" was not varied: mark it as what the weighting leads one to expect, or drop it.
10. **"differed in at most 0.6%"** (section 3 deeper, last six F1 settings): the raw value is 0.61%. Print 0.61% (or "at most 0.7%").

### Minor
- README: finals.py now has the later statsmodels failure rule, so rerunning F1 does not reproduce the check columns of its first 12 settings. Say so in the F1 row.
- Section 3 deeper: 383 of 1,200 fits were set aside in the last six settings. At 12 rats, 50 cells, ICC 0 only 16 of 200 were usable. State the thinnest coverage.
- "+0 ± 0" in the F2 sentence: use one format.
- "can be trusted at its own rule only with more rats than that": at 12 rats it was still 7.6%. Say it was above 5% at every count tested.
- Opening ".105 to between .163 and .645": .105 is the split design at wobble 0 (.088 at 20).
- data-provenance.md: "also set aside fits with an infinite likelihood". The later rule also set aside non-converged fits.
- xdes-reader.css header comment names the plasticity lesson.
- Trap lab: the mean ticks are small and the dashed one is faint.
- Planner prints "28 animals in all" and ".342" in some states. These coincide with practice 3's numbers (28 per arm, about 0.34) in another world. It is not a leak, but you could avoid it.
- check_claims.py does not check practices 1 and 5, or lines 4 and 5.

## Corrections (after closure round 1, 27 December 2026)

No simulation was run again; every number comes from the saved runs.

Blocking:
1. **Practice 1** now uses culture wells on four plates (the well is the unit, the plate a
   block), a design that is not in section 1's table. check_claims.py checks practice 1's and
   practice 5's answer phrases against the body, the drawing labels and every lab state.
2. **Practice 6:** the body example is gone. Section 7 now says only that a result that is not
   significant is not evidence of no effect, and points to the hypothesis-testing lesson,
   section 5. "−7 to 15 µV", "two one-sided" and "±5 µV" are checked as leaks.
3. **Practice 2's solution** now reads "the number of mice, 8, not 36".
4. **Line 5** is printed as failed in section 8: 3.5% under the first rule at 3 rats per arm,
   50 cells, ICC 0, then 0.61% under the later rule, then the replacement for unequal cells.
   The section 3 deeper part says "failed" with the rule label and the 85 failed fits. The
   paragraph under the table says line 5 failed twice, and that the balanced disagreements
   were not examined one by one.
5. **Opening:** the 3.7% to 6.4% range is limited to "all 18 settings with equal cells per
   rat", with the range for unequal cells beside it (2.9% to 7.0%). Readiness now reads
   "stayed near 5% in our balanced runs (outside the band in one of 18 settings)".
6. **Route sentence:** the deeper parts are in section 3.
7. **Mixed model on a normal curve:** "above 5% wherever the ICC is above 0, up to 13.9%,
   and below it at ICC 0".
8. **Threshold:** section 6 and data-provenance.md now say six times the noise level, the
   median absolute deviation of the filtered trace divided by 0.6745.
9. **F5 lead:** research.md (finals section) and this record now say 2 of 9 settings, both at
   ICC .05 (4 rats +.028 ± .023, 12 rats +.039 ± .023). Readiness names ICC .05 at 4 and 12
   rats per arm, not settled elsewhere. The sentence about very unequal counts is now marked
   as what the weighting leads one to expect, untested.
10. **0.61%** is printed with two decimals (section 3 deeper part and line 5).

Minor:
- README's F1 row says that finals.py now holds the later failure rule, so a rerun
  reproduces every rate but not the check columns of the first 12 settings.
- Section 3 deeper part: 383 of 1,200 fits set aside; the thinnest setting kept 16 of 200.
- Intervals use one format: ".000 ± .000", never "+0 ± 0".
- Bootstrap: "stayed above 5% at every number of rats tested (15.3% at 3, 13.0% at 4, 9.0%
  at 6, 7.6% at 12)".
- Opening: split arms .088 to .105 against both arms per rat .163 to .645.
- data-provenance.md: the later rule also set aside fits that did not converge.
- xdes-reader.css header names this lesson.
- Trap lab: mean ticks are longer and thicker; the dashed tick is lighter.
- Practice 3 now uses an effect of 11 µV. The answers become .36 at 8 per arm, 23 per arm
  for 80% (an odd number, which the planner's even totals never print) and a ceiling of .40.
  So no planner state shows a number that matches it.
- check_claims.py checks lines 4 and 5, the F5 lead count, the scaled MAD and the practice-2
  wording.

Checks: rebuilt on port 7714. `check_claims.py`: all claims hold. Browser runs at 1280/16
(above), and 390/32, 768/32, 1280/32, 390/16 and 768/16 (below). Ledger row re-hashed.
Browser, all six sizes on the rebuilt page: the opening has no faults; 459 lab states per size
with 0 new faults; no console errors. Smallest drawing label is 14.4 px (16 px root) and 14.8
px (390/32). Largest gap from a control to its drawing is 325 px (768/32 and 1280/32, against
1024 and 900 px windows) and 324 px at 390/32. `npm run check:content` passed.

## Closure recheck (round 2, 27 December 2026)

**Verdict: ACCEPT.** The build (start 02:51:57) is newer than every changed source. All 25 hashes in ledger-row-proposal.json match the files.

All ten blocking items are closed on the rendered page (390/32 text and element captures in scratchpad/closure/xdes/r2-390-32):
1. Practice 1 now uses culture wells on plates. Its answer phrases (24 wells, 360, plate) are not in the body. Its arithmetic is right: 6 wells per plate, 12 × 30 = 360 cells per arm.
2. The −7 to 15 µV example is gone from section 7, and the paragraph still reads coherently (it points to Hypothesis Testing, section 5). No practice-6 phrase is in the body.
3. Practice 2 now says "8, not 36".
4. Line 5 is printed as failed in section 8, and in the section 3 deeper part with the rule label and the 85 failed fits. The 0.61 % is printed in both places.
5. The opening's range is limited to the 18 equal-cell settings, with 2.9 to 7.0 % for unequal cells beside it. Readiness is qualified.
6. The route sentence now points to section 3.
7. The normal-curve sentence is corrected.
8. Section 6 and data-provenance.md both state the MAD ÷ 0.6745 threshold.
9. research.md and the page agree on 2 of 9, and the untested reason is marked as an expectation.
10. 0.61 % is printed with two decimals.

Practice 3 (effect 11 µV) recomputed: power .355 → "about 0.36", 23 per arm at .807, ceiling .401, δ 1.70 and 1.83. All correct. The planner prints only even totals, so it can never show 23; none of the new answers appears in the body. The minors are fixed as stated in Corrections.

No regressions: no overflow, no scrolling equations or tables, largest control gap 284 px against an 844 px window, no console errors, jsx-comma scan clean, CSS braces balanced.

Minor, does not block:
- The F2 sentence prints ".000 ± .000" at 3 rats but "+.000 ± .000" at 6 rats. Use one sign style.
- Section 8: "the disagreements we examined came from statsmodels fits that had not really converged" holds for 7 of 8. In the eighth, our fit reached the higher likelihood. Say "7 of 8".

## Corrections (after closure recheck round 2, 27 December 2026)
- F2 sentence: an interval that rounds to zero is printed without a sign (".000 ± .000"); any
  other interval keeps its sign ("+.001 ± .001").
- Section 8: "For unequal cells, 7 of the 8 disagreements we examined came from statsmodels
  fits that had not really converged, and in the eighth our fit reached the higher
  likelihood."
Nothing else changed. Rebuilt on 7714. Rendered files saved again from 1280/16: no faults at
the opening state, 0 new faults in 459 lab states, no console errors. `check_claims.py`: all
claims hold. `npm run check:content` passed. Ledger row re-hashed.

## Diagrams added (27 December 2026)

Owner's request for drawings of what the lesson explains (visual audit, section 10, and the rule "Draw everything the topic explains"). All new figures are in `ExpdesignFigures.jsx` and keep the page's colours (blue coated or treated, amber bare, neutral the animal and everything else); outlines are paths, so labels can sit beside them under the page's layout check. Each has an accessible description, a caption that says what to notice and a walk-through paragraph in `expdesign.jsx`; no number, claim, source mark, link, result, practice or code output changed. The paragraph that opens section 2 was split after its first sentence to place the drawing.

- **UnitsFigure** (audit 10.1), section 1 after the unit table: four small designs, each with "assigned" and "measured": a water bottle on a cage of rats (cage; rats, cells), one probe per rat (rat; cells), two shanks per rat (shank; cells; block: the rat), a coin per trial (trial; spikes).
- **RatsFigure** (audit 10.2), section 2 after "Cells of one rat share that rat’s implant depth, its tissue response and its day of surgery.": six rats' cells drawn around the rat averages that `study.py` prints on the page (coated 121.6, 56.8, 72.5; bare 110, 73.2, 111.5 µV) [ours]; below, the same cells pooled as the cell-level test treats them. The cells' scatter is a drawing.
- **BootstrapFigure** (extra), section 3 after the list of heavier analyses: one draw of the hierarchical bootstrap in one arm, rats drawn with replacement (rat 2 twice, rat 1 left out), then cells within each drawn rat.
- **TrapSpaceFigure** (audit 10.4, lower value), section 6 before the trap lab: an electrode tip with cells around it, the ring of cells clearing the threshold at a 12 µV floor and the wider ring at 9 µV, with the page's exact means (116.3 and 98.5 µV) [ours]; the caption says positions are a drawing, the means come from the lognormal amplitudes.
- **PlanFigure** (audit 10.3), section 7 after the list of what a plan states: a timeline from the dated plan through the coin, the implant, blind recording, counting at the written threshold and the planned test, with the salmon line after which data exist and the fork into confirmatory and exploratory.

Checks: built with `build-one-lesson.mjs`; every new figure looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. One fault found and fixed: at 768/32 the RatsFigure heading touched the "160" axis label. rendered-page.txt and rendered-labels.txt re-rendered at 1280/16 (the width at which the tables render as tables, as the checker expects) from this build; `check_claims.py`: all claims hold. `check_page.mjs` at 390/32, 768/32, 1280/16, 390/16, 768/16 and 1280/32: opening state clean after the fix, 459 lab states with no new fault each, no console errors. Practice answers checked against the new labels, captions and walk-throughs.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Built alone with `build-one-lesson.mjs` (port 7762), page read in order. UnitsFigure, RatsFigure, BootstrapFigure, TrapSpaceFigure and PlanFigure looked at in screenshots at 390/32, 768/32 and 1280/16. `check_page.mjs` at those three sizes: opening state clean, 459 lab states with no new fault, no console errors. `check_claims.py`, on text, labels and lab states rendered freshly from this build at 1280/16 (a scratch copy of the script pointed at them): all claims hold, including the practice-5 give-away check. `git diff` of `expdesign.jsx`: additions only, plus the split of the paragraph that opens section 2; no number, source mark, link, result, practice or program output changed.

Each figure checked:
- UnitsFigure: each design marks assigned against measured; blue marks the treated thing.
- RatsFigure: rat averages 121.6, 56.8, 72.5 and 110, 73.2, 111.5 µV are exactly study.py's printed output; the scatter is declared a drawing [ours].
- BootstrapFigure: rats drawn with replacement (rat 1 out, rat 2 twice), then cells with replacement, as the page's description of Saravanan and colleagues says.
- TrapSpaceFigure: 116.3 and 98.5 µV come from the lab's own values; positions are declared a drawing.
- PlanFigure: plan → coin → implant → (data line) → blind recording → written threshold → planned test → confirmatory or exploratory, matching section 7.

Each is placed where its idea is explained and has a walk-through that names its parts.

**Verdict: ACCEPT.**

Optional: in UnitsFigure's shank row the rat is an unlabelled ellipse, and its "block: the rat" line nearly touches the next row's title at 768/32. A small "rat" label and a few px more gap would help.

Still only in words (optional): section 3's unequal cells per rat, where a mixed model weights rat averages by their precision. Two rats with 2 and 80 cells, drawn with error bars of different widths, would show why. Section 4's power as the chance that the noncentral t passes the line: CeilingFigure draws the ceiling, not the two distributions and the critical value.

## After the diagram review (27 December 2026, author)

The owner wants everything drawn, so the two ideas the review found still only in words now have drawings, each with a walk-through paragraph. No number or claim changed.

- **PowerFigure**, section 4 right after the paragraph that defines the noncentral t and the ceiling, before CeilingFigure. It shows the animal-means t for 3 rats per arm and 20 cells, at section 4's choices (15 µV, animal SD 20, cell SD 40) [choice]:
  - the curve under no effect, with its two tails past the dashed ±2.78 lines (5%, 4 degrees of freedom);
  - the curve under the coating, shifted by δ ≈ 0.84;
  - its shaded part past the line, labelled with the page's exact power at that setting, .101 [ours].
  The caption says the effect curve is drawn as a shifted t, while the number is the exact noncentral value.
- **WeightsFigure**, in "When rats give different numbers of cells", after its first paragraph. One arm of four rats with 3, 12, 40 and 80 cells:
  - the plain average gives each rat 25%;
  - precision weights at animal SD 20 and cell SD 40 µV give 14%, 25%, 30% and 31% [ours].
  The caption says the table below used other settings.
- Optional, done: in UnitsFigure the shank row's ellipse is a little smaller and labelled "one rat" below it.

Checks: rebuilt; the new and changed figures looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at 1280/16, 390/32 and 768/32: opening state clean, 459 lab states with no new fault, no console errors (at 768/32 the first run found WeightsFigure's "25%" on "31%"; the rows were spaced further apart and all three sizes rerun clean). rendered-page.txt and rendered-labels.txt re-rendered at 1280/16; `check_claims.py`: all claims hold, and no practice answer in the new labels.

## Diagram recheck (27 December 2026, reviewer)

Scope: the two new drawings and the UnitsFigure label. Rebuilt alone (port 7762). PowerFigure, WeightsFigure and UnitsFigure looked at at 390/32, 768/32 and 1280/16. `check_page.mjs` at the three sizes: opening state clean, 459 lab states with no new fault, no console errors. `check_claims.py`, on text, labels and lab states freshly rendered at 1280/16 (scratch copy): all claims hold, including the practice give-away checks.

Numbers recomputed:
- PowerFigure: δ = 15 / √(2 (20² + 40²/20) / 3) = 15 / √320 = 0.8385, printed as δ ≈ 0.84. t(0.975, 4) = 2.776, drawn as ±2.78. Exact noncentral-t power (scipy, df 4, both tails) = 0.1006, and the figure prints .101, read from the page's own `atCells(3, 20)`.
- WeightsFigure: weights 1/(20² + 40²/n) for n = 3, 12, 40, 80 give 14.1, 24.7, 29.9 and 31.3%, printed as 14, 25, 30 and 31%. The plain average gives 25% each.

Both drawings are placed where their idea is explained and have walk-throughs. The captions mark them [choice] and [ours] and say the table used other settings. UnitsFigure's "one rat" label is in, and the rows no longer touch.

No regressions found. **Verdict: ACCEPT.**

## Full drawing and source pass (30 December 2026, author, batch p7)

Drawing plan written in research.md ("Drawing plan (full pass, Dec 2026)"). Changes:
- **Added DartsFigure** in the opening: the dart as a real object (point, barrel, shaft, flights; new blue, old amber) and the board with ten darts per player round each player's aim, one distance drawn as the outcome. Walk-through paragraph added after it.
- **Added TraceFigure** in section 6: the same six spikes on a bare (floor 12 µV, threshold −72 µV) and a coated trace (9 µV, −54 µV); three against six counted. Walk-through traces the case and gives the means of the drawn spikes, 121 and 92 µV [ours, from the drawn sizes]; check_claims recomputes both from the figure's source.
- **TreeFigure redrawn** with rats (Rodent) and neurons (Pyramidal), read left to right; walk-through changed from rows to columns.
- **UnitsFigure**: two rows added (drug per slice, treated mother), so all designs of the table are drawn; walk-through, caption and aria-label updated.
- TrapSpaceFigure's walk-through now starts with why far cells give small spikes.
- Redraw-F drawings checked (ShanksFigure, UnitsFigure, TrapSpaceFigure): orientation and landmarks correct (dorsal rat brain bulbs forward; apical dendrites to the pia; shanks from the surface), labels end on their parts.

Sources (research.md, "Sources re-read by the ladder"):
- Lazic 2010 read in full: the page now prints 2 of 17 (12%) and 5 of 14 (36%) with their different denominators and the single-issue caveat; "abstract only" removed. check_claims checks the counts and the sentence.
- Button 2013: median power 21% over 49 meta-analyses and 730 studies added, as summarised by Nord et al. 2017, with Nord's caveat that power clusters by subfield. Nord 2017 added to Technical references.
- Aarts 2014 stays UNAVAILABLE; kept named, note says what the full text would have checked; link to the repository record.
- 10 bare [source] tags replaced with named, linked [source: …] marks (9 on the page, 1 in the bootstrap caption); every Technical-reference entry now has an id and a link.
No number, result, program or practice changed.

- check_page.mjs: lab-state re-checks now test only that lab's own drawings against that lab's own opening faults; the opening state still tests every drawing. No test removed or loosened. Final run on the final build: opening state [] at 390/32 and 1280/16, new lab faults 0, console errors 0.
