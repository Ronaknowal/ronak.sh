# ML Problem Formulation, Baselines & Data Leakage — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/ml-problem-formulation-baselines-data-leakage.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/FormulationLabs.jsx`, `FormulationFigures.jsx`, `FormulationShared.jsx`, `FormulationIntuitionFigures.jsx`, `formulation-labs.css`, `formulation-intuition.css` (2026-09-24 to 2026-09-26);
- `src/learn/data/formulation-examples.js`, `formulation-models.js`, `formulation-data.js`; downloads in `public/learn-assets/problem-formulation/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28), so the rendered page is current and the source was judged as rendered.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/ml-problem-formulation-baselines-data-leakage/review.md`). `nextAction` says implemented and reviewed, user acceptance separate; `scope.json` marks it `implementation-stale`. `docs/teaching/CLASSICAL-FINAL-RADEMACHER-FORMULATION-AUDIT.md` is the closed revision-1 audit; `docs/teaching/drafts/ml-problem-formulation-baselines-data-leakage/` holds the revision-1 packet. No unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.**
- Two framed "Investigation N ·" lab cards (`.formulation-investigation`) with record editors and a capacity table.
- One "figure" is sentences in boxes (`SelectiveLabelsFigure`).
- Fixed-px SVG text (8.5–10 px) and sage-green semantic colours.
- The framing, the measured experiment and the leakage taxonomy are sound; presentation, labs and practice need rework.

Evidence: `scratchpad/review/cml19/form/` (capture, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml19/rerun-report.json`. Screenshot in this folder: `timeline-lab-tiny-labels-390-32px.png`.

## Material findings

1. [D] Practice answers are reachable in labs or printed in the body.
   - **Practice 7** (seven-day window, signup day 18, snapshot day 20, event on day 19) is the §2 table verbatim: "18 · No event yet · Unresolved: days 21–25 are still in the future" and "18 · Event on day 19, reliably recorded by day 20 · Positive".
   - **Practice 6** (costs 3 and 9, p = .2): §4 already computes it ("With common costs 3 and 9, probabilities .6, .4 and .2 give benefits 4.2, 1.8 and −.6"), and the solution says "Figure 3's middle setting is this exact case".
   - **Practice 4** (capacity 25): "Investigation 2 lets you inspect exactly this change" — the capacity field (1–100) reaches it and prints precision and recall.
   - **Practice 2** (post-delivery field with disjoint parcels) mirrors §5 ("Its validation rows can be entirely separate from training and still contain the wrong information for the intended cutoff").
   - **Practice 8** (propensity vs increment) repeats the §8 uplift figure's mechanism with new numbers — acceptable as transfer, but its last sentence repeats the body.
   - Fix: remove the lab and figure references from solutions; set 4 at a capacity outside the lab's reach or on a different ranking; change 6's costs and probability; replace 7 with a different window/snapshot (e.g. a 30-day window with right-censoring at the snapshot); rewrite 2 on a different post-outcome field.
2. [C] Lab structure: framed cards and editors far from their drawings.
   - `.formulation-investigation` has a border, background, H3 title, role banner and Reset.
   - `TimelineLab` (Investigation 1) edits entity, cutoff, maximum age, and each record's arrival and value (8+ fields) above the timeline.
   - `CapacityLab` (Investigation 2) has a rank-source select, capacity, a ranking-window control and in/out swap buttons per row.
   - `CapacityLab` has no drawing at all (a ranked table with swap buttons): 23 controls, none within one screen of a drawing. In `TimelineLab` 19 of 20 controls at 390 px (14 at 1280) are more than one screen from the timeline (max 7,854 px). Both labs are about 18,200 px tall at 390 px (`form/runall.out`).
   - Fix: one question per local investigation directly under its drawing: drag the cutoff along the timeline (1); move the capacity line down the ranked list (2). Drop the per-record value fields and the swap-row editor.
3. [B] Author and revision language, concentrated in the provenance callout and sources.
   - "each one's bytes are lifted from the frozen content packet's manuscript, pinned by SHA-256 … The output blocks are captured standard output, not transcriptions … rewrites the 168,884-byte results file it was originally recorded from, byte for byte" (jsx:701–710).
   - "checked separately by the author verifier"; "The retained fixtures … the same definitions the verifiers use" (jsx:711–713).
   - "The retained calculation inputs …"; "The attribution file separates raw source facts, derived features and author calculations" (jsx:443–446); "the recorded calculation used versions …" (jsx:418); "The recorded validation set" (jsx:425); "retained variable description"; "The supplied subset"; "two original hypothetical customer groups" (jsx:525).
   - Sources: "The core text and section structure were inspected", "The relevant text and code were read", "the change record was inspected, and no Feast installation was executed", "The packet preserves … the full subscription-paper text was not reviewed".
   - Fix: plain learner wording ("Running the program with these versions prints …", "the validation set", "the variable description"); delete the review-process sentences.
4. [C] `SelectiveLabelsFigure` is sentences in bordered boxes ("1,000 produced parts" over two text columns), not a drawing. See gap 1.
5. [C] Colour: sage green carries meaning. `formulation-labs.css` uses `#8eb9a5` for arrows, waiting lines, training cells (`#1d2a24`), the fitted partition (`#2e4a3c`), preprocessing lineage, "not called" uplift cells and arrival marks, plus green role/verdict/history rules. Fix: re-map to the module palette with the same semantics.
6. [A] The calculation programme's "byte for byte" claim does not hold here. `formulation-calculations.py` on Python 3.12.8, NumPy 2.4.4, pandas 2.3.3, scikit-learn 1.7.2 writes a `calculated-inputs.json` that differs from the repository copy in its recorded versions and in last-digit floats (e.g. `0.06858709065807415` vs `…417`). The page asserts it "rewrites the … results file … byte for byte" without saying this holds only on the stated versions. Fix: say "on the stated versions" or round the stored probabilities.

7. [E] Narrow layout and text size at a real 32 px default font.
   - Page overflow at 390 px (51 px extra): each lab's Reset sits at x = 415 (`form/textclip-390.txt`).
   - The eligibility table in Investigation 1 scrolls sideways at 390 px (269 in 245).
   - SVG text is 7–9.5 px in every figure and in the timeline lab (`form/minfont.txt`: e.g. 12 of 13 labels at 7.0 px in the lab timeline; record labels "A·e1·v1" unreadable, `timeline-lab-tiny-labels-390-32px.png`); `formulation-labs.css` sets 8.5/9.5/10 px.
   - Lines run through "0.4617 ⊘" in the results figure and "+0.35" in the uplift figure at all widths (capture `issues`).
   - The rank-source select clips all three options at all widths ("the model that includes final call duration": 581 px text in 228–268 px; `form/selects.out`).
   - Fix: recompose the figures and the timeline for narrow columns with ≥12 px labels; move the two crossed labels; shorten the select options; stack the table.

## Diagram and illustration gaps

1. Selective labels (§8) — currently text boxes. Proposed drawing: 1,000 parts as a 40×25 dot grid, the 100 inspected outlined, 20 of them filled as defective, the 900 uninspected hatched as "unknown", with the 2%–92% bracket beside it.
2. The proxy-target trade (§2) — currently a table. Proposed drawing: two 100-cell grids (current rule, click-focused variant) with clicked cells outlined and useful clicked cells filled, 40/30 vs 60/20.
3. Mean vs median constant baseline (§4) — prose. Proposed drawing: targets 1, 2, 12 on a line, candidate constants 2 and 5 with absolute and squared distances drawn, totals 11/14 and 101/74.

## Minor findings

1. "Feast's July 2026 merged change" ties the text to a date; state the version or PR instead.

## Verified clean

- Programme reruns on Python 3.12.8, NumPy 2.4.4, pandas 2.3.3, scikit-learn 1.7.2: `latest_known.py` and `pre_call_experiment.py` print the shown output byte for byte (shown blocks omit the final newline). `formulation-calculations.py` runs and matches its stated SHA-256 after CRLF normalisation; its output file differs (finding 6).
- Spot recomputations with Python -B: threshold 3/12 = .25; at p = .2 acting 2.4 vs waiting 1.8; benefits 4.2, 1.8, −.6; median/mean totals 11/14 and 101/74; majority 90% accuracy, recall 0.
- `node scripts/find-jsx-comma-text.mjs`: no findings.
- Coverage of the blueprint outcomes (decision/prediction/outcome contract, unit and label maturity, three clocks, as-known reconstruction, baselines matched to loss, capacity metrics, measured leakage contrast, leakage taxonomy, lineage, uplift, selective labels, asymmetric loss) is present and correct.

## Corrections

Fixer, 2026-12-02. Reading-flow rework of the topic entry and all four lesson-lab files, modelled on the bias–variance and DBSCAN rebuilds. Every drawing is now laid out at its measured column width in CSS pixels (`Canvas` in `FormulationShared.jsx`), labels 13 px or larger, scaling with the reader's font, on their own rows with a dark halo. Evidence: `scratchpad/fix-mpf/` (`c1280.json`, `c390.json`, `c768.json`, `check.cjs`, `shots/`, `ast-check.txt`, `calc-json-compare.txt`).

Material findings
1. Practice leaks. Practice 7 has a fresh setup (30-day cancellation window, 5-day recording delay, day-60 and day-58 snapshots) that matches nothing in the body table or the label-window drawing. Practice 6 now uses a fraud-review context with costs 4 and 6 at p = .35 (threshold .4, review 2.6 against wait 2.1); the threshold drawing holds the false-positive cost at 3, so it cannot reach these costs, and the reference to "Figure 3's middle setting" is gone. Practice 4 now asks about capacity 150 and the constant prior at the same capacity; the capacity lab stops at 100, and "Investigation 2 lets you inspect exactly this change" is gone. Practice 2 is rewritten on a loan model whose input is the count of collection letters. Practice 8 now has three groups (E, F, G), a choose-two capacity and the randomized-holdout question, with no sentence repeated from §8. Practice 1's "same steps as investigation 1" line is removed; its records are not reachable in the timeline lab (lab values 10/20/12/99 are fixed).
2. Lab structure. Both labs use the shared inline `Investigation` (kicker and title visually hidden) with a lead question in the prose before each. Timeline lab: drawing (one lane per record: event dot, arrival diamond, dashed delay, admitted-age band, amber cutoff, selected lane outlined), then three sliders (cutoff, A·event 4 arrival, maximum age), live readout, then a four-row eligibility table. Per-record value and arrival editors, presets and the second drawing are gone. Capacity lab: a new drawing of the first 100 ranked validation opportunities (filled where the customer subscribed) with the amber capacity line, then a ranking select and a capacity slider, a readout, and a three-row comparison table. Swap/drop/take buttons, the window control and the presets are gone. Every control is under 0.65 screen from the drawing it changes at 390/32 and under 0.5 at 1280/32 (`c390.json`, `c1280.json`, `labs[].controls`); drawing-to-control gap 19 px.
3. Author and process language. The provenance callout, the §5 provenance paragraphs and the sources are rewritten in plain learner wording ("prints the output shown with …", "the validation set", "the provider's variable description"); every review-process sentence is deleted. A rendered-prose scan for new/original/unchanged/retained/preserved/supplied/accepted/fixture/packet/verifier/author finds only subject uses of "earlier" (e.g. "earlier contacts"). `ATTRIBUTION.txt` is rewritten without repository paths, verifier names or packet notes. `formulation-calculations.py`: docstring and one comment ("Original … fixture") reworded; the module never reads `__doc__` and its AST minus the docstring is identical (`ast-check.txt`); a real rerun here prints byte-identical stdout and writes the same JSON as before the edit. Packet copy `docs/teaching/drafts/.../author-calculations.py` is byte-identical to the served copy; LF pin in `formulation-examples.js` updated from 7a5f3493… (confirmed against the unedited file) to 77a5cd01….
4. `SelectiveLabelsFigure` is now a drawing: 1,000 parts as dots (40×25, or 25×40 in narrow columns), the 100 inspected in the top rows (20 filled rose as defective, 80 cyan rings), 900 grey unknown dots, and a 0–1,000 scale with the 20–920 (2%–92%) bracket labelled.
5. Colour. No green or olive remains. Declared mapping in `FormulationShared.jsx`: fit/candidate/acting blue, validation/arrival cyan, positive outcome/defect rose, reserved/unavailable peach dashed, waiting/feedback/untreated violet dashed, cutoff/threshold/capacity amber, baseline/unknown grey.
6. "Byte for byte" claim. The page now says the calculation program writes the 168,884-byte results file exactly with Python 3.12.14, NumPy 2.3.5, pandas 3.0.1 and scikit-learn 1.9.1, and that other versions record their own version numbers and can differ in the last digit of some stored probabilities without changing any number shown. Checked here: 204 float leaves differ, max absolute difference 1.1e-16, all integer lists (splits, rankings) identical, versions differ (`calc-json-compare.txt`). The two shown programs rerun here print the shown output exactly (CRLF and final newline aside).
7. Narrow layout. No page overflow at 390/768/1280 with a 32 px font (`textclip` sw = viewport). Reset buttons sit in the control rows. Tables use the wrap-then-cards `Table`. All drawing labels are ≥13.5 px at 390/32 (`minfont`). The two crossed labels are gone: the results drawing has no gridlines inside the plot and values sit beyond bar ends; the uplift increment label sits on its own bracket row. The rank select options are "candidate model", "constant prior", "with call duration" and fit at every width (`selects`). The two display equations that panned at 390/32 are split over lines.

Diagram gaps
1. Selective labels: drawn as above (§8).
2. Proxy trade: `ProxyGridFigure`, two 10×10 grids (current rule 40 clicked / 30 useful; click-focused variant 60 / 20), side by side when wide, stacked when narrow.
3. Mean vs median: `ConstantBaselineFigure`, targets 1, 2, 12 on a number line with constants 2 and 5, each target's distance drawn and labelled |d| and d², totals 11/101 and 14/74, placed before the walkthrough.
Also added: a label-window drawing in §2 (three signups' seven-day windows against the day-20 snapshot); the unit split drawn as two stacked panels instead of a toggle; the threshold figure is a one-slider drawing; the flow, partition/availability, results (with each procedure's actual ranked top 50), lineage and uplift drawings are redrawn.

Minor
1. Feast is cited as pull request 6617, without a date.

Checks: label/stroke/fill/overlap/outside/small-text check on every SVG and on every lab state as a grid (every select option × each slider at 0, ¼, ½, ¾, 1: 126 timeline states, 16 capacity states, 6 threshold states) at 390/32, 768/32 and 1280/16, default states at 1280/32, all on the production build (`dist-fix-mpf`, port 7036): 0 issues, 0 page overflow, 0 clipped words, 0 console errors. The maximum-age slider shows no markup change when the per-control probe moves it from its start (9) to 12, because the admitted band already starts at 0; it changes the drawing below 5, which the grid covers; textclip, select widths, rendered TeX/`undefined`/`NaN` scan, letter–digit run-ons, `node scripts/find-jsx-comma-text.mjs` (clean) and a JSX line-break run-on scan. Screenshots of every figure at 390/32 in `scratchpad/fix-mpf/shots/`.

Open
- The revision-1 verifiers `scripts/verify-formulation-models.mjs`, `verify-formulation-sources.py`, `verify-formulation-browser.cjs` and `verify-formulation-examples.py` read the old component source, classes and programme pin; they will fail against this rework and need retiring or rewriting (outside this topic's files). `formulation-examples.js` is marked as generated by `verify-formulation-examples.py`; its calculations pin was updated by hand.
- `formulation-models.js` still exports the old viewBox geometry helpers, now unused by the page.

## Closure

Closure reviewer (independent), 2026-12-02. Verdict: **ACCEPT**. Every material finding, diagram gap and minor finding is closed. Two minor items remain and do not block (below).

Build: `dist-review55` on http://localhost:4794, build started 10:28:10. Every topic source is older: the topic entry 10:16:57, `FormulationFigures.jsx` 10:16:38, the other lab files 09:54–10:15, `formulation-examples.js` 10:05, `formulation-calculations.py` 10:05, `ATTRIBUTION.txt` 10:15. Evidence: `scratchpad/closure/mpf/` (`mpfcheck-{390,768,1280}.{out,json}`, `text-{closed,open}-*.txt`, `shots-390.out`, `shots/`, `practice-recompute.txt`, `ranks.out`, `calc-compare.txt`, `runhead/`, `runnew/`, `shown/`).

What I checked
- Practice answers, recomputed with Python -B:
  - P7: Y negative at day 60 (window 26–55, delay 5) and unresolved at day 58; X unresolved; Z positive at both snapshots.
  - P6: threshold 2/5; review 13/5 = 2.6 against wait 21/10 = 2.1; do not review.
  - P4: re-split independently with seeds 53/54 and ranked with `lexsort`. Candidate 30/150 gives precision .2 and recall 1/3; prior 22/150; capacity 50 gives 20 and 6.
  - P8: by propensity E, G (increment .08); by increment F, E (.38).
  - P1 and P3 are unchanged and correct.
- Practice leaks:
  - None of these setups appears in the body (P7 30 days, 5-day delay, days 60/58; P6 costs 4/6, p = .35; P4 capacity 150; P2 collection letters; P8 groups E/F/G). The uplift figure's "+.35" is group B's increment, not P6's probability.
  - No lab state reaches them. The capacity slider is limited to 1–100. The threshold slider takes integers 1–15 with the false-positive cost fixed at 3, so it cannot reach costs 4/6 or a .4 threshold (that needs 4.5). The timeline lab's records are fixed (10/20/12/99).
  - I collected every readout over the full grids: 176, 321 and 26 states at each width.
- Drawn statistics, exact from source and render:
  - Selective labels: 1,000 dots, the first 100 inspected, every fifth of those (20) rose, bracket 20–920 = 2%–92%.
  - Proxy grids: 40/30 and 60/20.
  - Constant baseline: targets 1, 2, 12; totals 11/101 at c = 2 and 14/74 at c = 5.
  - Results figure: the top-50 lists, the top-100 lists used by the capacity lab and the full rankings from `formulation-data.js` equal the programme's `rankedSourceRows` for all three procedures (top-50 positives 6/20/26).
- `formulation-calculations.py`:
  - The diff against `git show HEAD:` touches only the docstring and one comment. The AST with docstrings removed is identical, and the module never reads `__doc__`.
  - HEAD and edited copies rerun here (Python 3.12.8, NumPy 2.4.4, pandas 2.3.3, scikit-learn 1.7.2) give identical stdout and identical JSON.
  - Against the stored 168,884-byte results file (SHA d694b654…), 204 float leaves differ, by at most 1.1e-16. The only other differences are the three version strings. The page wording is therefore exactly true.
  - The LF-normalised SHA of the served file is 77a5cd01…, which matches the pin in `formulation-examples.js`. The drafts copy is byte-identical to the served file.
  - The two shown programmes print their shown output byte for byte here (CRLF and the final newline aside).
- Author and process wording: I scanned the rendered page with details open, the shown code, `ATTRIBUTION.txt` and the calculation program. Every remaining hit is plain meaning: "inspected" parts, "recorded" outcomes, "historical" records, "revised" rule, the "original source row index" tie rule.
- JSX line-break run-ons and the comma scan:
  - Source scan: every hit is an attribute continuation; there are no text run-ons.
  - Rendered letter/digit/punctuation scan: clean.
  - `node scripts/find-jsx-comma-text.mjs`: clean.
- Narrow bar and layout at 390/768/1280 with a real 32 px font:
  - No page overflow and no drawing or table scrolls. Only the three code blocks scroll, which is the known shared follow-up.
  - The five display equations fit at 390 (350/350).
  - Minimum SVG label is 13.5 px at 390, 24 px at 768 and 1280.
  - labelcheck-fill reports 0 issues on every SVG and on every lab grid state.
  - The three select options fit at 390 (largest 269 px in 274).
  - The only clipped words are the visually hidden investigation kicker and title.
  - No console errors. No undefined, NaN, Infinity or null in any lab state or typed input.
- Control-to-drawing distance, per control: the largest is 0.98 screen at 390 (timeline Reset), 0.57 at 768 and 0.65 at 1280. All are within one screen.
- Per-control probes: every control changes its drawing, except the maximum-age slider moved 9→10 at cutoff 5. That is expected, because the admitted band already starts at 0; it changes at 0 and at 12.
- Rendered drawings: I viewed every figure at 390/32 (`shots/390-*.png`).

Remaining (minor, non-blocking)
1. `FormulationShared.jsx:225`, `NumberSlider`. Reset does not clear an invalid typed draft when the reset value equals the current value. For example: type `1e309` into the cutoff field, press Reset, and the field keeps `1e309` and its "Type a whole number…" alert. Fix: give the field a reset key, or clear the draft and error when Reset is pressed.
2. The served program writes a top-level key `policyFixtures`, a test-jargon word in its output. Separately, `formulation-examples.js` keeps the generator header ("frozen manuscript", "lifted byte for byte") and a `calculations.question` that says "recorded results"; neither is rendered. Rename the key to `policyExamples` only together with a rerun on the stated versions. Rewrite the unrendered strings when the stale `verify-formulation-*` scripts are retired (the known shared follow-up).

### Coordinator follow-up (2026-12-02): Reset and typed values

Minor 1 from the Closure is fixed. Each lab or figure that uses `NumberSlider` now counts its resets and passes that count into the field's `key`, so Reset remounts the typed field even when the reset value is unchanged. This applies to the timeline lab (cutoff, arrival, maximum age), the capacity lab and the threshold figure. On dist-review56 (build started 17:26:12), typing `1e309` into each of the five fields marks it invalid; Reset then restores the default value (5, 8, 9, 50, 9) with `aria-invalid="false"` and no alert, and there are no page errors (scratchpad/closure/mpf2/reset.cjs). `find-jsx-comma-text` is clean. Minor 2 (`policyFixtures` key and unrendered strings in formulation-examples.js) stays with the shared follow-up for the stale verify-formulation-* scripts.
