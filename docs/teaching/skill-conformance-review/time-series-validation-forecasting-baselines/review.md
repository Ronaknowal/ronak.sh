# Time-Series Validation & Forecasting Baselines — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/time-series-validation-forecasting-baselines.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/TimeSeriesLabs.jsx`, `TimeSeriesFigures.jsx`, `TimeSeriesShared.jsx`, `TimeSeriesIntuitionFigures.jsx`, `timeseries-labs.css`, `timeseries-intuition.css` (2026-09-24 to 2026-09-26);
- `src/learn/data/timeseries-examples.js`, `timeseries-models.js`, `timeseries-data.js` (2026-09-24); downloads in `public/learn-assets/time-series-validation/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/time-series-validation-forecasting-baselines/review.md`); `nextAction` says implemented and reviewed, user acceptance separate. `docs/teaching/CLASSICAL-FINAL-TIMESERIES-ENDTOEND-AUDIT.md` is a closed earlier audit and `docs/teaching/drafts/time-series-validation-forecasting-baselines/` holds the revision-1 packet. The only open item naming this topic is the outbound note `docs/teaching/topic-notes/arima-garch-classical-time-series.md` (material routed to the ARIMA lesson). No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Three framed "Investigation N —" cards (`.ts-investigation`: border, H3, Reset, role banner, note) with number-field editors and preset walls.
- A leftover graded answer surface in Investigation 2 ("You ticked / Missed / Wrongly included").
- Every drawing is a fixed 300-px SVG with 9–11 px text (`timeseries-labs.css`), so it ignores the reader's font size; sage green carries meaning.
- The forecasting content, the measured experiment and the programmes are sound; presentation, labs and practice need rework.

Programme reruns (Python 3.12.8, NumPy 2.4.4, pandas 2.3.3, scikit-learn 1.7.2, SciPy 1.16.2; the page pins 3.12.14 / 2.3.5 / 3.0.1 / 1.9.1):
- `baseline_rules.py`, `eligible_rows.py`, `baseline_loop.py` (the three displayed programmes): stdout identical to the shown "Expected result" byte for byte apart from the final newline the page drops.
- `forecast-experiments.py` (download; served file is CRLF, its LF form matches the pinned SHA-256): stdout identical apart from the final newline; the written `calculated-inputs.json` differs from `docs/teaching/drafts/time-series-validation-forecasting-baselines/calculated-inputs.json` only in its four version strings, every number is identical.
- So programme wording may be edited here and rerun.

Evidence: `scratchpad/review/cml20/ts/` (capture at 390/1280 and a separate 768 rerun in `ts/cap768/`, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml20/rerun-report.json`, `rerun.out`, `run/ts-*`. Screenshots in this folder: `continuation-figure-9px-390-32px.png`, `investigation-2-grading-residue-1280-32px.png`.

## Material findings

1. [C] Lab structure: three framed cards, preset walls and editors far from their drawings.
   - `.ts-investigation` is a bordered section with an H3 title, a Reset button in the header, a role banner ("A constructed six-day operating cycle…") and a note.
   - Investigation 1 has 12 number fields (six history values, four outcomes) plus three more and a 5-button preset row ("The starting cycle", "Change the fifth value to 18", "Add 5 to every value", "A falling history…", "Ask for eight horizons"); Investigation 2 has 4 presets; Investigation 3 has 5 presets, two replacement selects, a checkbox and a "saved ridge" toggle. Every lab also has "Use current values as comparison baseline".
   - At a 32 px default font, 35 of 47 controls at 390 px and 29 at 1280 px are more than one screen from the drawing they change (`ts/runall.out`); lab heights 11,541–16,521 px at 390 px; maximum control distance 10,451 px (Investigation 3).
   - Fix: one question per local investigation, unframed, controls directly under the drawing: (1) one history cell and the horizon, showing the donor arrow; (2) cutoff and delay over the row clock; (3) origin and season length over the real 14-day window. Drop the editor grids, preset rows and baseline buttons.
2. [B/C] A graded answer surface remains in Investigation 2. The question asks the learner to "tick the complete set of offered origins … Tick nothing and choose 'none qualify' if that is your answer", but no tick boxes exist; the result block prints "Committed inputs / Eligible set 6, 7 / You ticked none / Missed 6, 7 / Wrongly included none" (`TimeSeriesLabs.jsx:266–270, 417–430`). This is a check gate with grading vocabulary and an instruction the page cannot satisfy. Fix: delete the question's ticking instruction and the `ts-reveal` block; state the eligible set as the live result.
3. [D] Practice answers are on the page or reachable in a lab.
   - **Practice 2** (history 3, 9, 6, 4, 10, 8, period 3, five horizons, add 2 to the donor) is fully reachable in Investigation 1: six editable history values, season length 3, five horizons, "horizon to inspect" 5 shows the donor and the forecasts.
   - **Practice 4** (errors 0, 0, 4, 4 vs 2, 2, 2, 2): §4 works the same numbers — "horizon one's two errors are 0 and 0, and horizon two's are 4 and 4 … √((0+0+16+16)/4)=√8≈2.828" — which is A's RMSE.
   - **Practice 7** (latest eligible origin for a three-day sum at cutoff 20): the §7 table "At issue day 20 … Direct three-day target · 17 · 20" is the answer.
   - **Practice 1** (origins 4–10, h 3, delay 1, cutoffs 10 and 12) is partly reachable: Investigation 2 at cutoff 10 / 12, h 3, d 1 shows the eligible origins 6 and 6–8 of the answer.
   - **Practice 6**: the answer's repair ("Build the intended daily calendar and distinguish an absent report from a recorded zero … causal fill") is §3's paragraph "Reindex to the intended calendar, distinguish a missing report from zero events, and choose a causal fill".
   - **Practice 3**: the relabelling repair ("evaluate the procedure as an updated one-day forecast issued each evening") is §3's "legitimate if we issue and update a one-day forecast each evening".
   - Fix: give 1, 2, 4 and 7 numbers and setups outside the labs' reachable states and different from the body's worked numbers (e.g. P2 with period 4 on an eight-value history, beyond Investigation 1's six cells); rewrite 3 and 6 as transfer to situations the body does not discuss (e.g. a weekly report with a missing holiday week).
4. [E] Drawings are fixed 300-px SVGs with 8.7–11 px text at every width.
   - `timeseries-labs.css:46–55` sets 11 px, 9 px and 9 px axis titles; the SVGs do not scale with the column (300 px wide at 390, 768 and 1280).
   - minfont at 390 px with a 32 px default font (prose 23 px): every SVG figure is under the 12 px bar — 30/31 labels in Figure 1, 21/22 in Investigation 1's strip, 16/17 in Figure 2, 30/31 in Figure 3, all axis labels in Figures 4–5 and Investigation 3 (`ts/minfont.txt`). At 1280 px the same drawings print 9 px labels beside 32 px prose (`continuation-figure-9px-390-32px.png`).
   - Investigation 1: the column number "6" and the "origin" label overlap at every state (`labelcheck-fill-ts-390/1280.json`).
   - Fix: recompose each figure for the column with labels at ≥ 12 px (and scaling with the reader's font); separate the "origin" label from the last history index.
5. [E] Sideways scrolling, overflow and clipped selects at a 32 px default font.
   - Nine tables scroll sideways at 768 and 1280 px, including the Figure 1 lane table (890 in 689–758), Investigation 1's rule table (1329 in 636–705), Investigation 2's row table (1213 in 636–705), the final per-horizon table (1268 in 689–758) and Investigation 3's two forecast tables (1144 and 925 in 636–705) (`ts/scan.json`).
   - Page overflow 51 px at 390 px: each investigation's header Reset button sits at x = 415 (`ts/textclip-390.txt`).
   - Investigation 3's selects clip their option text at every width: 53 of 67 options at 390 px, 38 at 1280 px, e.g. "2011-12-31 · Saturday · index 364" (449 px of text in 228 px), "1 day — this is the naive rule", "2011-12-18 (2,431)" (`ts/selects.out`).
   - Fix: stack or narrow the tables; let the header wrap; shorten the options (date and weekday only; drop "index 364").
6. [C] Colour: sage green carries meaning. `#8eb9a5` is the naive series, the origin-cell stroke, the prediction-fed arrow and the axis titles; `#23312b`/`#4e6a5c`/`#1b2a24` are the observed cells and known bands; `#2b3a33`/`#5d7c6c` the training band (25 green paint hits, `ts/scan.json`). Fix: re-map to the module palette (blue/rose/violet/cyan/peach) with the same semantics.
7. [B] Author and revision language reaches the learner.
   - "Measured results from the author experiment on the served dataset" (Figure 5 note); "The author calculation used Python 3.12.14 …" (jsx:547); "complete author program", "checked by the author verifier", "byte-exact slices of frozen sources — two functions lifted from the author program … one block lifted whole out of this lesson's own manuscript — each pinned by SHA-256", "a fresh run reproduces its recorded results file exactly", "The original live constructed fixtures" (jsx:772–785).
   - "They are retained in the source" (jsx:463); "retained with this lesson" (jsx:817–818); "Exact constructed fixtures" (Callout); intro "Every investigation updates its topic-specific results from valid control changes, with no expected-answer input"; Investigation 1 note "Horizons past the supplied outcomes".
   - Fix: plain wording ("Running the program with these versions prints …", "the downloadable program", "the small examples on this page"); drop the SHA/extraction paragraph.
8. [E] Run-on text in the Practice 2 solution: "Changing it to 12produces 4, 12, 8, 4, 12" (jsx:579–580: `{asInput(...)}` ends the line, "produces" starts the next). Fix: add `{' '}`.

## Diagram and illustration gaps

1. Origin-indexed versus target-indexed rolling windows (§3 "Rolling statistics must face backward from the actual origin") — currently prose and a one-line code block, although the section says off-by-one mistakes come from switching conventions. Proposed drawing: one daily strip with origin s, two aligned bracket rows — "origin-indexed: y(s−6)…y(s) predicts y(s+1)" and "target-indexed: shift(1).rolling(7) for target day s+1" — showing they select the same seven cells, plus a third row with a centered window reaching past s, marked as unavailable.
2. Overlapping labels and joint-vector maturity (§7 table "At issue day 20 …" and "Overlap is not one problem") — currently a table and a numbered list. Proposed drawing: day axis 13–21 with cutoff at 20; label windows for a direct one-day row (s = 19), a three-day sum (s = 17, and s = 18 overlapping it on days 19–20), and the seven-day joint vector at s = 13 (complete) and s = 14 (seventh coordinate on day 21, hatched).

## Minor findings

1. "the label-arrival clock of investigations 2" (Callout) — stray plural.
2. The same final MAE prints differently in two places: the §5 table shows naive 1750.13 / 1172.63 and seasonal 1698.63, the programme output 1750.12 / 1172.62 / 1698.62 (exact .125 ties: `toFixed` rounds up, `np.round` to even). Fix: say the programme rounds half to even, or print the table from the same rounding.
3. Investigation 3's origin options and lab text expose internal array indices ("index 364"); the dates and weekdays suffice.
4. Figure 5's chart has no in-drawing series labels; the legend sits in HTML below the plot and the dashed naive line relies on sage.
5. Practices 7 and 8 have no hint.
6. A mean-absolute-scaled-error picture (training naive differences |y(i) − y(i−m)| as bars with their mean marked as the scale q) would help §7's scaled-error paragraph and Practice 8; nice to have.

## Verified clean

- Coverage: all 21 blueprint outcomes are taught (three clocks, notation, four baselines and the seasonal index, eligibility inequality, delay and feature snapshot, splitter gap, recursive vs updated, equal-MAE protocol error, rolling origin with per-horizon fits, expanding vs sliding, locked policy vs frozen model, MAE/RMSE by horizon and pooling, nonmonotone curve and weekday confounding, development/final selection, aggregate winner losing horizons and the horizon-7 tie, future-outcome edits, MASE denominator, three overlap mechanisms).
- Numbers recomputed with Python -B: toy mean 15.6667, drift slope 2.4, MAEs 5/5/0/11; recursion 24, 26, 28, 30 vs updated 24, 14, 24, 14 (both MAE 10); changed continuation MAE 2 vs 0.5; √8 ≈ 2.828; 0.9⁷ ≈ 0.4783; 2a, 2a², 2a³ for a = .8 and 1.2; Practice 1 (4–6; 4–8), 2 (4, 10, 8, 4, 10 → 4, 12, 8, 4, 12), 4, 8 (5/3, 0.9); path coverage 3/10 and 9/10; "loses at three of seven horizons" (h4, h5, h7) and the h7 naive = seasonal tie (1362.44).
- `node scripts/find-jsx-comma-text.mjs` on the topic and its five lab/figure files: no hits.
- Rendered text: no raw `_`, `^` or TeX; the single "undefined" is the prose about a zero MASE scale. No console errors at 390, 768 or 1280 px.
- The real experiment is honest: declared selection on development origins, locked final replay, no confidence band over 112 dependent forecasts.
- All eight practice solutions were opened and read; they are correct.

## Corrections

Fixer pass, 2026-12-02. Every figure and lab was reworked for reading flow; prose, practice and one programme docstring were edited. The page was built to `dist-fix-ts` and checked on port 7037 with an Edge profile whose default font is 32 px (prose 23 px). Evidence is `leakcheck.cjs` and `fix-results.json` in this folder; screenshots and raw tool outputs are in the session scratchpad `fix-ts/`.

Files changed:
- the topic entry;
- `TimeSeriesShared.jsx`, `TimeSeriesLabs.jsx` and `TimeSeriesFigures.jsx` (rewritten);
- `timeseries-labs.css` and `timeseries-intuition.css` (rewritten);
- `forecast-experiments.py` (served and packet copies, still byte-identical) and `ATTRIBUTION.txt`;
- the programme pin in `src/learn/data/timeseries-examples.js` and `scripts/verify-timeseries-examples.py`.

### Material findings

1. **Lab structure.** Fixed.
   - Removed: the framed "Investigation N" cards, the 12-field editor grid, every preset row, the counterfactual edit controls and every "Use current values as comparison baseline" button.
   - Labs now use the shared inline `Investigation` wrapper, with the title visually hidden. Each has a lead question in the prose just before it, then key, drawing, 1–3 controls, live readout and table.
   - Seasonal donor: horizon h (1–8), season length m (1–6) and the value at position 5 (0–40), with the donor arrow drawn.
   - Eligible rows: cutoff (10–16) and reporting delay (0–3), over the row clock.
   - Real request: Saturday origin and season length (1/7/14), over the real 14-day window. The drawing now also shows the 7 forecasts, naive and the recorded outcomes.
   - The continuation and rolling-origin figures had button rows above their drawings. They became inline labs with their controls below the drawing: one select, and window plus horizon slider plus rehearsals slider.
   - `ctrldiffg` diffs each control against the drawing it changes. At 390 and 1280 px with the 32 px font: 11 controls, 0 more than one screen away, 0 that change no drawing.
   - `ctrlgap2` largest gap from drawing to controls: 0.35 screen.
2. **Graded answer surface.** Fixed. Deleted: the ticking instruction, the `ts-reveal` block ("You ticked / Missed / Wrongly included") and the "Committed inputs" panel. The eligible set is now a live readout, for example "Eligible origins: 6, 7 (2 of 7)". When no origin qualifies, the readout gives the cutoff the earliest origin would need.
3. **Practice leaks.** Fixed with new numbers and contexts, all computed in the topic from `baselineForecasts`, `errorSummary` and `splitterGap`:
   - P1: an hourly sensor, six hours ahead, two-hour delay, origins 20–30, cutoffs 33 and 36. Answers 20–25 and 20–28.
   - P2: eight-value history 5, 8, 2, 7, 6, 9, 3, 8 with a four-step cycle and six horizons. Adding 3 at position 6 changes horizons 2 and 6. The lab has only six history cells, so this history is unreachable there.
   - P3: a hospital census forecast issued at 06:00 on Monday.
   - P4: A is 0, 0, 0, 6 and B is 1.5 four times. Both have MAE 1.5; RMSE is 3 against 1.5.
   - P6: a weekly table missing holiday week 7, with last-week and four-weeks-ago features.
   - P7: a five-day sum reported two days late, cutoff 30. Latest origin 23, overlap on days 25–28, gap of at least 6.
   - `leakcheck.cjs` searched the page outside the practice section (prose, captions, tables, SVG text, programme output) and 2,148 lab states (every select option × every slider value) for each answer and distinctive setup phrase. It found no hits. One first-run match, "5/3" inside "4.5/3", was a false positive; I tightened that pattern.
4. **Fixed 300-px drawings with 9 px text.** Fixed.
   - Every drawing is laid out at its measured column width, following the bias–variance `Canvas` pattern. Labels are max(13 px, min(0.75 rem, width/24)) and carry a dark halo.
   - `minfont` at 390 px with the 32 px font: smallest drawing label 14.6 px, 0 labels under 12 px in all 13 figures and labs.
   - The "origin" label now sits in the empty columns right of the history row, clear of index 6.
5. **Sideways scrolling, overflow and clipped selects.** Fixed.
   - All topic tables use a new `Table`: cells wrap first, then each row becomes a labelled card. Document `scrollWidth` equals the viewport at 390, 768 and 1280.
   - Reset sits in the wrapping control row.
   - Options are short, for example "2011-12-31 Sat" and "1 day (naive)". The select check (`selects.cjs`, pointed at lesson-lab selects) covered 43 options at 390, 768 and 1280. The only clip it found was "sliding, last 90 rows" at 390, now "sliding, 90 rows".
   - `textclip` reports only the shared wrapper's visually hidden kicker and title, which are meant to be hidden.
6. **Sage green.** Fixed; no green or olive remains. Colour roles are declared in `TimeSeriesShared.jsx`, and every key repeats them with a shape or dash:
   - blue: history;
   - neutral hatching: not yet observed;
   - light neutral: issue time and cutoff;
   - amber: target and focus;
   - dashed rose: a late label or an illegal input;
   - violet: a prediction fed forward;
   - cyan: an observed outcome fed forward;
   - methods: naive peach squares, seasonal violet triangles, ridge cyan dots.
7. **Author and revision language.** Fixed.
   - Removed or reworded on the page: "author experiment / calculation / program / verifier", the byte-exact / SHA-256 extraction paragraph, "original live constructed fixtures", "retained in the source", "retained with this lesson", "Exact constructed fixtures", the intro sentence about expected-answer input, and "supplied outcomes".
   - A rendered-prose scan also found subject uses of "earlier", "unchanged" and "original"; I reworded those too. One remains: the shared rule description "the value one season earlier in the observed history" in `timeseries-models.js`, a time-ordering use I left unchanged.
   - The linked `ATTRIBUTION.txt` lost its packet path, its "Ownership" paragraph and "author program".
   - Programme docstring: "Content-author calculations…" became "Every calculation behind the lesson's measured numbers…". The comment "Original recursion example" became "Recursion example".
   - I reran the programme here (Python 3.12.8) before and after the edit. Stdout and `calculated-inputs.json` are byte-identical between the two runs, and stdout equals the shown expected output apart from the final newline.
   - The old LF-normalised pin `dd2ac9ff…` matched the unedited file. The new pin `c7872d63…` replaces it in `timeseries-examples.js` and `verify-timeseries-examples.py`.
8. **Run-on "to 12produces".** Fixed: the new Practice 2 solution text renders with its spaces. A source scan for JSX line-break joins found two more run-ons, "origin tneeds" in §3 and "the731" in the closing Callout; both are fixed with `{' '}`.

### Diagram gaps

1. **Origin-indexed versus target-indexed rolling windows.** Added Figure 3 before the walkthrough and the `past_week_mean.py` line. It is one strip of days, s−7…s+3, with three rows:
   - the row stored at s reads s−6…s;
   - the same forecast stored at s+1 with `shift(1).rolling(7)` reads the same seven cells;
   - a centred window reaches s+1…s+3, hatched rose as not yet observed, with the target outlined.
2. **Overlap and joint-vector maturity.** Added Figure 6 before the §7 table. Days 13–21, with the cutoff at the end of day 20:
   - a one-day row at s = 19;
   - three-day sums at s = 17 and s = 18, which share days 19–20;
   - seven-day vectors at s = 13 (complete) and s = 14 (day 21 hatched).

### Minor findings

1. "investigations 2" is gone; that Callout was rewritten.
2. The per-horizon final table rounds half to even, like NumPy (`fixedEven`), and the prose after the baseline programme says so. 1750.125 now prints as 1750.12 in both places.
3. No internal indices appear in options or lab text; options show dates and weekdays only.
4. **Figure 5 series labels: partly fixed.** The key now sits directly above the plot, with colour, dash and mark shape, and the shared h7 point is ringed. I did not put labels inside the plot: at 390 px the three series are within about 15 px of each other at most horizons, so labels there would collide with the lines.
5. Practices 7 and 8 have hints.
6. Added Figure 7, the scaled-error scale. History 6, 9, 7, 12, 10 gives naive misses 3, 2, 5, 2, drawn as bars with q = 3 dashed. It uses a different history from Practice 8's.

### Other changes

- §5's prose development and final tables duplicated the figure tables, so I removed them. The comparison toggle became two static figures: Figure 4 (development) and Figure 5 (final), each followed by its own tables.
- The two unlabelled code blocks now have learner-facing file names: `past_week_mean.py` and `setup-and-run.sh`.
- The path-coverage figure lost its border band. Its misses are now drawn in rose.

### Checks

| Check | Widths | Result |
| --- | --- | --- |
| `labelcheck-fill.cjs` plus a grid sweep (every select × each slider at 0, ¼, ½, ¾, 1; ends; typed extremes): strokes and fills against labels, label overlap, labels under 12 px, labels outside the drawing | 390, 768, 1280 | 0 issues: 61 SVGs and 5 labs, 410 states per width, 0 console errors |
| `closure/tsne/labelcheck.cjs` | 390, 768, 1280 | 0 issues on the page's 61 SVGs |
| `find-jsx-comma-text.mjs` on the topic and its `.jsx` files | n/a | no hits |
| Rendered text, practice solutions opened | 390, 768, 1280 | no raw `_`, `^` or TeX; "undefined" appears only in the two MASE sentences about a zero scale |

### Still open

None from this record. Shared follow-ups (`LessonTable` threshold, code-filename headers) were left alone as instructed.

## Closure

Closure review, 2026-12-02, by an independent reviewer who did not write the fixes. Build `dist-review65` on http://localhost:4797 (build started 19:03:31; `index.html` 19:05). No file under `src/` or `public/learn-assets/time-series-validation/` is newer than 19:03:31; the newest topic source is the topic entry at 18:46. The served page is therefore current. Checks used an Edge persistent profile with `default_font_size` 32 (prose 23.04 px). Evidence is in the session scratchpad `closure/ts/`: `sweep.cjs` and `sweep-{390,768,1280}.out/.json`, `readouts-*-lab*.json`, `verify_labs.py`, `shots.cjs` with `shots-*.json` and `shots-*/`, `probe.cjs` with `p1280.txt`, `astcmp.py`, `run/`.

**Verdict: not accepted. One material item and one minor item remain.** Every other finding, diagram gap and minor item in this record is closed.

### What was checked

- **Practice answers were recomputed with Python -B.** All match the page:
  - P1: s+8≤33 gives 20–25; s+8≤36 gives 20–28.
  - P2: the forecasts are 6, 9, 3, 8, 6, 9. The donor index is 8−4+(5 mod 4)=5, the sixth value, 9. Changing it to 12 gives 6, 12, 3, 8, 6, 12, so horizons 2 and 6 move.
  - P4: both MAEs are 1.5; the RMSEs are √(36/4)=3 and 1.5.
  - P6: week 8's previous-row lag reads week 6. The four-row lag reads weeks 3, 4 and 5 for weeks 8, 9 and 10, where weeks 4, 5 and 6 are correct.
  - P7: arrival is s+7≤30, so s ≤ 23. The sums at origins 23 and 24 share days 25–28, and g ≥ 5+2−1 = 6.
  - P8: the scale is 5/3, the scaled error 0.9, and a constant history gives a scale of 0.
  - Transfer: P3 (hospital census) and P6 (weekly table missing a week) use situations the body does not discuss. The repair concepts they test are the ones the body teaches.
- **Leak sweep: every reachable value of every control, at 390, 768 and 1280.** This is my own `sweep.cjs`, not the fixer's script. It covered 2,148 states per width:
  - seasonal donor: h 1–8 × m 1–6 × position-5 value 0–40 (1,968 states);
  - eligibility: cutoff 10–16 × delay 0–3 (28);
  - continuation: 2 states;
  - rolling origin: 2 windows × h 1–7 × rehearsals 1–3 (42);
  - real week: 36 Saturdays × season length 1/7/14 (108).
  - Each state's lab text, SVG text and aria-labels were searched for every practice answer and setup phrase. There were no hits.
  - The fixer's `leakcheck.cjs` already enumerated every integer slider step and every select option, so its coverage was sound. Its needle list was narrow, and mine adds P2's "6, 9, 3, 8", "horizons 2 and 6", "36/4", "s + 7" and "0.9". Neither script can reach P1, P2 or P7: the labs' ranges (cutoff ≤ 16, six history cells, horizon 3) exclude those setups.
- **Every lab readout was recomputed independently, state by state** (`verify_labs.py` against the CSV), with 0 mismatches:
  - donor index, MAE values and the mean/drift rows (1,968 states);
  - eligible sets, the latest s and feature windows s−d−2…s−d, plus the "would need a cutoff" text;
  - rows used, eligible pools and the per-horizon boundary table;
  - all 108 real-week states: every forecast, recorded value, error, copied-from date and the aria list.
- **Drawn statistics were checked.**
  - Figure 2 (features 0–6, target 11, arrival 13 > 12) is correct.
  - Figure 3: origin-indexed s−6…s and target-indexed `shift(1).rolling(7)` both read s−6…s. The centred window reads s−3…s+3, with s+1…s+3, including the target, hatched.
  - Figure 6: 19→20; 17→18–20; 18→19–21 sharing 19–20; 13→14–20 complete; 14→15–21 with day 21 hatched. These match the §7 table.
  - Figure 7: |9−6|, |7−9|, |12−7| and |10−12| are 3, 2, 5 and 2, so q = 3 and 4.5/3 = 1.5.
  - Figure 4 and both development tables match `calculated-inputs.json`.
  - The Figure 5 per-horizon table rounds half to even and equals the `baseline_loop.py` output (1750.125→1750.12, 1172.625→1172.62, 1698.625→1698.62, 931.875→931.88). The lowest-per-horizon column is correct, including the h7 tie at 1362.44.
  - "Position 617 of 617" (first final origin 616) and "616 fits = 504 + 112" are correct.
  - Real weeks: 2011-12-31 gives 1042.57 against 789.57, and 2012-01-07 gives 978.00 against 1466.71.
- **Programme `forecast-experiments.py` was checked.**
  - The diff against `git show HEAD:` is the docstring and one comment. Stripped of docstrings, the AST is identical (`astcmp.py`).
  - A rerun here (Python 3.12.8) gives stdout equal to the shown expected output apart from the final newline.
  - `calculated-inputs.json` differs from the packet copy only in its four version strings.
  - Served and packet copies are byte-identical. Their LF SHA-256 is `c7872d63…`, the value in `timeseries-examples.js:114` and `scripts/verify-timeseries-examples.py:64`, and the served bytes equal `public/`.
  - The three displayed programmes are unchanged from HEAD.
- **Wording was checked.**
  - No graded, ticking, preset or "Practice N" surface remains.
  - The rendered-text scan for revision and author words finds only plain time or statistical uses: "historical", "recorded rentals", "one season earlier in the observed history" (plain time meaning, acceptable), "revised every minute" and "frozen-model assessment".
  - "Inspected horizon" names the lab's selected cell, not a programme or run, and is acceptable.
  - The JSX line-break scan of the topic and the four time-series component files finds no text joins, and `find-jsx-comma-text.mjs` reports no hits. Rendered text reads "to 12 produces", "origin t needs" and "the 731-row".
- **Layout was checked at 390, 768 and 1280 with every reachable state.**
  - Labels are at least 14.58 px at 390 and 24.0 px at 768 and 1280.
  - The labelcheck-fill CHECK found 0 strokes or fills through labels, 0 overlaps and 0 labels outside their drawing, over 61 SVGs and all 2,148 lab states at each width.
  - No element scrolls sideways and the page does not overflow.
  - All 43 select options fit at every width.
  - Every control sits within 0.97 screen of its drawing, measured from the drawing's top to the control's bottom.
  - There are 0 console errors.
  - The only green paint is the shared site chrome ("Published" badge, "Mark as complete"); the topic uses none.
- **Figure 5's key above the plot is adequate.** Each entry repeats colour, dash and mark shape, and the key sits directly above the plot at every width. At 390 px the three series lie within a few pixels of each other at h4–h6, so labels inside the plot would collide. The ring marks the shared h7 point. Accepted as closed.

### Remaining items

1. **Material: "fixture" in the downloadable programme.** `public/learn-assets/time-series-validation/forecast-experiments.py` lines 98 and 195 (and the packet copy) define and call `def toy_fixtures():`. The closure bar bans revision and test vocabulary attached to programmes, including names. Required fix:
   - rename it (for example `toy_examples`) in both copies;
   - rerun and confirm stdout and `calculated-inputs.json` are unchanged (the JSON key `"toy"` does not depend on the function name);
   - update the LF pin in `timeseries-examples.js` and `verify-timeseries-examples.py`;
   - in the same pass, reword the unrendered `experiments.title` and `question` in `timeseries-examples.js` ("author experiment", "constructed fixtures", "recorded results file"). They are not shown on the page today, but they are the next thing a future `Program` wrapper would print.
2. **Minor: the real-week lab's gap sentence disagrees with the rounded scores in 14 of 72 seasonal states.** The gap is rounded from the unrounded difference, so it can differ by one from the difference of the two printed scores. Example: 2011-12-31 with season length 14 prints "MAE 1,285 … naive: 790 … worse … by 496", but 1,285 − 790 = 495. Other cases are 385/7, 406/7, 420/7, 420/14, 441/14, 448/7, 455/7, 455/14, 462/7, 462/14, 497/7, 518/7 and 525/14. Location: `TimeSeriesLabs.jsx` `ForecastRequestLab` readout. Required fix: compute the gap from the two rounded values, or print all three to one decimal.


## Corrections (closure round 2)

Fixer, 2026-12-02. Rebuilt into `dist-fix-ts` and checked on port 7037 with the 32 px Edge profile.

1. **Material: `toy_fixtures` in the programme.** Renamed to `toy_examples` at the definition and the call, in both `public/learn-assets/time-series-validation/forecast-experiments.py` and the packet copy; the two copies are still byte-identical, and no other file in the repo uses the name.
   - Rerun here (Python 3.12.8), before and after the rename: stdout and `calculated-inputs.json` are byte-identical.
   - Against the packet's `calculated-inputs.json` the output differs only in the four version strings.
   - Stdout, with line endings normalised, equals the shown expected output apart from the final newline.
   - The old LF pin `c7872d63…` matched the file before the edit and was the only pin besides the record of round 1 in `fix-results.json`. It is replaced by `ee47cfc0…` (ee47cfc09c85573c6fd95f99ba4333d72a8ea74c582479e812a702e15817da43) in `src/learn/data/timeseries-examples.js` and `scripts/verify-timeseries-examples.py`.
   - In the same file, `experiments.title` is now "The complete experiment behind every measured number on this page". `experiments.question` now says "the small constructed examples" and "Does a fresh run write the same results file?".
2. **Minor: rounded readout gap.** The gap now comes from the two printed, rounded scores (`shownGap`), so the three numbers always agree; if the rounded scores were equal, the readout would say "by less than one rental a day".
   - Browser check (`readout.cjs`) over all 108 origin × season states: 0 mismatches. That covers the 72 seasonal-versus-naive states plus the 36 season-1 states, which coincide with naive.
   - The example from the closure finding (origin 2011-12-31, season 14) now reads 1,285 against 790, a gap of 495.

Rerun sweeps on the new build:

| Check | Widths | Result |
| --- | --- | --- |
| `labelcheck-fill.cjs` with the grid sweep | 390, 768, 1280 | 0 issues on 61 SVGs and 5 labs; 0 console errors |
| `ctrldiffg` | 390 | 11 controls, 0 over one screen |
| Select check | 390, 768, 1280 | 43 options, 0 clipped, 0 run-ons |
| Rendered text | 390, 768, 1280 | no raw TeX; no page overflow |

### Coordinator verification (2026-12-02): closure round 2

Checked on dist-review66 (build started 19:46:01). The diff to `forecast-experiments.py` against HEAD is exactly four lines: docstring, `toy_fixtures` → `toy_examples` at definition and call, and one comment. The served and packet copies are byte-identical, and the LF-normalised SHA-256 ee47cfc0… appears in `timeseries-examples.js` and `scripts/verify-timeseries-examples.py`. A coordinator rerun (Python 3.12.8, NumPy 2.4.4, isolated) exits 0 with empty stderr, and its stdout equals `experiments.expected` exactly (12,527 characters, final newline aside). The real-week readout check over all 108 origin × season states on this build finds 0 mismatches between the printed gap and the two printed scores (scratchpad/closure/ts2/readout.cjs). Figure-reader on this build shows 0 overflow, 0 empty drawings and no errors at 1280/390/768. Both Closure items are closed.
