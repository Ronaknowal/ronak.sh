# Anomaly & Outlier Detection (Isolation Forest, One-Class SVM, LOF) — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/anomaly-outlier-detection-isolation-forest-one-class-svm-lof.jsx`;
- `src/learn/components/lesson-labs/anomaly-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

The lesson has 19 sections, 70 figures/labs, 95 SVGs and 24 practice tasks (A–X). It covers:
- observation, reference and response; fit/score/threshold separation; causal exact-hour features with a train-only scaler;
- first-cut isolation intervals, c(m) correction, sample-normalized scores, exact gap-weighted expectation, path-before-exponent forest averaging, and an indexed forest with a library-tree reconstruction;
- neighbour-owned reach, lrd, LOF and the two-hop bound; training versus novelty identity; blocked retrieval;
- the RBF support boundary, the ν-normalized dual, ρ cases, pair updates and certificates;
- base-rate precision and budgets; the NAB machine-temperature stream with a chronological protocol and four saved detectors; episodes and drift.

Every number I recomputed agrees (`scratchpad/review/cml14/an/check.py`):

| Quantity | Value |
| --- | --- |
| c(4), c(5) | 13/6, 77/30 |
| 2^(−1/c(5)) | .763336 |
| 2^(−18/13) | .3829916 |
| score-of-mean vs mean-of-scores | .527383 / .554602 |
| C(8,3)/C(10,3) | 7/15 |
| Six-row LOF radii | [2,1,2,8,4,8] |
| lrd | [2/3, ½, 2/3, ⅙, ⅛, ⅙] |
| Training factors | 7/8, 4/3, … |
| LOF(Q4), LOF(Q17), LOF(Q6), novelty LOF(Q1) | 35/24, 35/32, 21/8, 7/8 |
| ρ = (1+e⁻⁴)/2, g(0) | .509158, −.141278 |
| Precision 80/1079, 800/1790 | .074143, .446927 |
| Task I | 90/339.5 = .265096 |
| OCSV/baseline outside-window ratio | 7913/445 = 17.782 |

Evidence: http://localhost:4798/learn/topic/anomaly-outlier-detection-isolation-forest-one-class-svm-lof, a production build of the current source. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 1280×900, 768×1024 and 390×844. Scripts and outputs are in `scratchpad/review/cml14/` (`an/`).
- **`capture2.cjs`:** `an/cap/report-<w>.json`; 172 figure shots and contact sheets `an/sheet390-*.png` at 390.
- **`scan.cjs`:** `an/scan-390.txt`.
- **`ctrlgap.cjs`:** `control-gap-*.txt` in this folder.
- **`sweep.cjs`:** 61 labs and 512 states at 390, covering every select option and min/max (or ±10⁶, 0, −10⁻⁶ where no min/max exists) for every number input (`an/sweep/`).
- **`probe.cjs`:** targeted literal checks.
- **`minfont3.cjs`:** `an/minfont-390.txt`. The minimum visible label is 24 px; nothing is below 12 px.
- **`runon.py`:** `an/runon.txt`.
- **Not counted (shared follow-ups):** NeuralTable 14 px inline code, MathBlock equations panning at 390, and the LessonTable 40rem threshold.

## Material findings
1. [E] Drawings and tables scroll sideways at every width.
   - **Drawings:** 28 drawings are fixed at 1280 px and sit in `.an-scroll` panes, so they pan even at 1280 (1280/745 px), at 768 and at 390 (1280/335). At 390 the learner sees about a quarter of each drawing. Examples:
     - "A sensor on the machine samples 40…";
     - "Constructed varying and stuck traces" (only the first half hour of the three-hour trace is visible: `fixed-1280px-drawing-pans-at-390-32px.png`);
     - "Constructed density versus supplied assessment";
     - "Recorded clock positions…";
     - "Reference level and second feature with both cut lines";
     - the original/rotated cut planes;
     - "Q points to P2…";
     - all the "Actual weighted kernel curves" panels;
     - the coefficient-column and objective drawings.
   - **Tables:** the topic's table wrapper scrolls in 111 places at 1280 (118 at 768, 128 at 390). Examples:
     - "Current certificate anatomy": 2184 px;
     - "Complete reference geometry and cached densities": 1922 px, four times;
     - "U1 supplies and receives local support": 1904;
     - "All eight fitted trees": 1833;
     - the ρ-operand tables: 1825 / 1711 / 1565;
     - "Duplicate and tie routes": 1730.

   Fix:
   - Size every SVG to the measured column (viewBox plus width 100%), recomposing at narrow widths rather than fixing 1280 px.
   - Let table cells wrap, or split and transpose wide tables (per-row cards below about 40em).
2. [C/E] Lab controls are far from their drawings. From the top of the nearest drawing to the first control, 45 of 53 labs exceed one viewport at 390 and 42 at 1280 (`control-gap-*.txt`). Worst at 390:

   | Lab | Screens | Gap |
   | --- | --- | --- |
   | Distance block size b | 5.47 | 4326 px |
   | LOF query Q | 4.75 | 3718 px |
   | Common calibration quantile | 4.25 | 3296 px |
   | Trees included | 4.1 | 3170 px |
   | Recorded feature-row index | 4.03 | 2877 px |
   | Reference count n | 3.29 | — |
   | Reviewed-update row | 3.02 | — |
   | Trailing intervals | 2.99 | — |

   Tables, step lists and explanatory blocks sit between each drawing and its control.

   Fix: put the control directly under the drawing it changes, and move the operand tables below it.
3. [E] Lab states print literal `undefined`:
   - "Trailing half-hour intervals" = 0 (and the ±10⁶ entries) gives "Selected trailing-window varying range=undefined" (`trailing-intervals-0-prints-undefined-390.png`).
   - "Requested sample ψ" = 0 gives "Actual sample ψ=min(5,0)=0 / undefined / undefined" (`sample-psi-0-prints-undefined-390.png`).

   All 98 number inputs (69 distinct labels) lack `min`/`max` attributes. Many advertise ranges such as "−1000000 to 1000000" in text, and the sweep drove all of them to ±10⁶, 0 and −10⁻⁶. Only these two produced invalid output; the full list is in the sweep jsonl.

   Fix: give each input real min/max/step, and refuse values below each one's stated minimum with the existing inline-error pattern.
4. [D] Most practice tasks are already answered on the page. That is 17 of 24 (failure modes 15 and 16), and the blueprint promised "changed tasks".
   - **C:** the four refs 0,1,2,3, Q=2, cap 2 are the §6 D15/D16 walk-through: h=3 with c(4)=13/6.
   - **E:** "Q6 instead gives reaches 4/5, lrd 2/9, factor 21/8=2.625" in §10, and the Query Q lab reaches it.
   - **F:** §11 states 4/3 versus 7/8 and the coordinate-0 equality, and the lab shows both.
   - **G:** §13: "Anchors ±2 with γ=.25 … midpoint residual remains −.141278378".
   - **I:** the `score_policy.py` output prints "90.0 249.5 339.5 0.265095729", and the prevalence lab reaches it.
   - **K:** §3 uses the same 40/41/42/45 values, the removed 00:05 and the duplicate 44.
   - **L:** §7 D23 is the same F0…F3 forest: .554601508696, with tree A alone as the null.
   - **M:** §8 states the constant five-row case scores .5.
   - **N:** §7 gives "N10 with rare IDs 8,9 … 0.466667", and the programme prints "rare-pair omission: 0.4666666666666667".
   - **P:** §11 gives "Two duplicate coordinates among [0,0,2,3] … Four identical rows … factor 1".
   - **Q:** §12 gives "For n=10000,b=16,k=20,d=4 … 1.28MB, versus 800MB … 1.6MB each".
   - **R:** the §15 pair lab default is α=(.2,.3,.5), C=.6, pair 0/2: interval [−.1,.4], δ=.1, .26→.251.
   - **S:** the §14 table row "ν=1 all-capped convention".
   - **T:** the §16 body traces τ2/τ4/top-1 with costs 14 and 12.
   - **U:** the §17 body gives every number (445/577/7913/6699, 17.782).
   - **V:** the `event_policy.py` output prints "A gap 5 {… episodes 2 …} B gap 15 {…}".
   - **X:** the q=.975 table in §17 (D64 default) lists 2170/1134/1036, 5632/1369/4263, ….

   Fix: change each task's operands and context so that neither the body, programme output nor reachable lab states contain the answer. Keep the worked examples as worked examples.
5. [E] About 150 letter/digit run-ons from missing spaces reach learners, in prose, captions and SVG labels. Examples:
   - "at7", "cut at6", "cut at.5", "in(4,10)", "For m0 or1";
   - "depth cap3", "seed7/ψ3 IDs9,6,7", "N10 with rare IDs8,9", "Q10, ψ4, cap2";
   - "Actualψ4 has c4", "reaches[2,3]", "result is-.1", "to-.7 makes it+.1";
   - "n10000,b16,k20,d4", "rtol1e−10", "index0…12", "windows3…5 and9…11";
   - "leaf4: depth2, population2", "all20634", "A has2 episodes; B has3";
   - "row0 / level40", "rise40→50", "Actual45° rotated";
   - "notσ", "givingg(0)", "subtractsρ", "selectsnone", "baselinelevel-only", "scaledlevel/change", "Population width100000";
   - in further learning: "Chapter1", "pages1–34", "ICDM2008", "Algorithms1–3", "SIGMOD2000", "Figure2", "Proposition4", "scikit-learn1.9.1", "retrieved11September2026".

   Full list in `an/runon.txt`.
6. [B] Internal figure IDs and process/revision language reach learners.
   - **Figure IDs:** 13 visible D-numbers. Examples:
     - "Cut editing … belong to D15's selected-node cut editor; D16 has no cut field";
     - "Other query identities belong to D21's separate investigation. D22 never borrows the four-row witness";
     - "Same D15 first-feature tree";
     - "D23 supplies the reachable sample-normalized counterpart";
     - "D38's all-identical comparison";
     - "In D47 …";
     - "D55's dense drawing has only n/b controls";
     - "The common quantile is inherited from D64";
     - "Figure2's directed radius floor motivates D31; the drawn figures in this lesson are original".
   - **Process wording:**
     - "The displayed streams are saved earlier executions … not fresh executions of every downloadable successor";
     - "Its exact result is included in the preserved helper output below";
     - "This valid-case stream is the preserved earlier driver output … The following new small program supplies…";
     - "The displayed driver stream is an earlier recorded run; the atomic publication change is not claimed as a new solver or library execution";
     - "It is the preserved original run, not a new execution under today's environment";
     - "Historical original fit";
     - "These are actual saved nodes from a new narrowly scoped four-row ordinary forest … The original teaching-driver streams remain historical";
     - "The new causal helper prints these separate states";
     - "the full video was not watched";
     - "were inspected";
     - "New complete core imported by its driver";
     - "Complete historical program; preserved output" (the file index).

   Fix: name figures by their content or question. Describe outputs as "Output (scikit-learn 1.9.1)". Move execution history and source-inspection notes to SETUP/provenance.

## Diagram and illustration gaps
1. **The fitted detectors on the real data's feature space.** The real stream is currently drawn only as time lanes. The learner never sees how the three detectors divide the two-feature (level z, hour-change z) space they were fitted on. Proposed drawing in §17, after the protocol figure:
   - an equal-aspect scatter of the 885 reference rows (blue), the calibration rows (plum) and a thinned sample of later rows (neutral), with window rows outlined;
   - the selected row from the existing feature-row control marked as a diamond;
   - for each detector, the q=.975 boundary from the saved thresholds drawn as a contour, in small multiples labelled IF / OCSV / LOF, plus the baseline's level band.

   This makes "9661 versus 2170 alerts" visible as geometry.
2. **A 2-D canonical picture for One-Class SVM and LOF (minor).** The kernel boundary and LOF are currently 1-D curves and number lines, plus a two-point feature plane. Proposed drawing:
   - a small 2-D reference cloud with two densities;
   - the RBF support contour (solid, g=0) and support vectors (ringed);
   - the LOF reach discs for one query and its two neighbours;
   - all drawn on the same axes once, after §13.

## Minor findings
1. The opening anatomy drawing at 390 clips "Sensor" at the right edge ("Sen…"). It is part of the fixed-width problem in finding 1.
2. Label overlaps in the LOF/isolation number lines: "P2"/"P3" print as "PR2" at 390 where P2=2.3 and P3=8.1 sit close at the fixed scale, and the ratio ruler prints "0.45‌83333" with overlapped digits. Sweep labs 27–36 each have 2–5 text overlaps.
3. In §10 the visible heading "10. Build directed reach…" and in §16 "16. Match a mechanism…" are repeated as table captions, so each heading appears twice in reading order. The heading string occurs twice in the topic source.
4. About 56 paragraphs open with a bold lowercase lead clause, for example:
   - "the selected neighbours have their own neighbourhoods.";
   - "a feature chooses the direction of a cut.";
   - "stopping does not always isolate one row.";
   - "compare distance with the neighbour's radius.".

   The source has 92 `<Prose>{""}<strong>` leads. They read as sentence fragments starting in lower case. Capitalize them, or fold them into the sentence.

## Verified clean
- Computed html is 32px at all three layouts, and there is no page-level horizontal overflow (scrollWidth = 390 at 390).
- No raw `_`/`^`/TeX in learner text; "undefined/null" in prose are intended statements.
- No console errors or page errors at any layout or in the sweep.
- `node scripts/find-jsx-comma-text.mjs` on the topic and all 12 `anomaly-reading-flow` .jsx files: clean.
- The colour mapping (blue reference, plum query/calibration, amber focus/selection, hatched annotation windows) is declared and kept from the constructed examples to the NAB lanes. There is no green/olive.
- Units and timezone for NAB are never invented. Annotations are kept out of fitting and thresholding throughout.

## Corrections

Fixer pass, 2026-11-30 to 2026-12-01, against the working tree (topic entry, `src/learn/components/lesson-labs/anomaly-reading-flow/*`, `public/learn-code/anomaly-outlier-detection-isolation-forest-one-class-svm-lof/`). Evidence: `fix-results.json` and two screenshots of the new detector figure in this folder; scripts and raw outputs in `scratchpad/fix-anom/`; the production build was served from `dist-fix-anom` on port 7015 with an Edge profile whose default font size is 32 px.

### Material findings
1. **Drawings and tables scroll (fixed).** The `.an-scroll` panes and the 40rem/60rem SVG sizing are gone. A new `Drawing` primitive measures its column and lays every drawing out for a logical width V ≤ 640 that keeps a 16-unit label at 13 CSS px or more; each drawing was rewritten against V, and wide compositions recompose for narrow columns (sensor-to-record anatomy, before/after mass columns, chronological periods, kernel support labels, query-Gram row, duplicate-mean flow). The fixed 960-unit raw-data drawings were replaced by a responsive dataflow and a period diagram; the text-only "raw update arrows" SVG was dropped because its table states the same operands. `Table` now wraps cells, measures without in-word breaking, falls back to labelled per-row cards when columns cannot fit, and shows a 12-row excerpt with a row count and a show-all button for longer tables; the two shared `NeuralTable` uses were replaced by this topic table. Result (`check-390.json`, `check-1280.json`): 0 horizontal scrollers outside code blocks and display equations at 390, 768 and 1280 (the 17 literal-word hits are prose statements such as "lrd is undefined" and "a useful null"), page width equals the viewport, and the smallest rendered drawing label at 390/32 px is 13.0 px (`minfont-390.txt`, 0 labels under 12 px).
2. **Control distance (fixed).** `Figure` now renders drawing(s), the first control row, the live readout, then tables and notes; every lab was reordered so its controls sit directly under the drawing they change, and long legends moved below the controls. Static anatomy in the action-threshold figure became its own figure. Cross-figure controls were removed: the saved-score quantile is now local to each figure that uses it (the time-lane and window figures use a stated fixed q = .975). `ctrl.cjs` (gap from first picture to control row, and per-control distance to the nearest drawing whose markup changes): 390 px max gap 738 px, 0 labs over one screen; 1280 px max gap 550 px, 0 over. After a first run showed the one-class certificate's ν field and step buttons 889–1306 px from the coefficient bars, they moved into a row directly under the bars; the final run has 0 controls more than one screen from the drawing they change at 390, 768 and 1280.
3. **Literal `undefined` (fixed).** `fmt` returns "—" for missing values and tables print "—" for empty cells; the trailing-interval readout now says "Choose 1 to 6 trailing intervals" and the sample figure draws no ruler for an empty sample. All 98 number inputs are `type="number"` with real `min`/`max`/`step` attributes (e.g. τ −1…2, offset −2…2, LOF query −50…80, the overflow example ±1e308 by design), validated by the existing inline-error pattern. The light sweep (`sweep.cjs`, every select option and both ends plus 0 and −1e−6 for every input, 63 labs at 390) found no literal undefined/NaN/Infinity/null, no unbounded input, no console error; its only flags were brackets drawn below the line drawing, caused by a closure bug in `Line` (fixed) and one axis caption on the feature-plane baseline (raised).
4. **Practice leaks (fixed).** Tasks C, E, F, G, I, K, L, M, N, P, Q, R, S, T, U, V and X have new operands and contexts (vibration fixture, bearing references 0, 2, 3, 10, 13, 16, three kernel anchors, two operating modes, pressure gauge, five-row two-tree forest, a never-cut feature, 3-of-12 rare regime, duplicates 5, 5, 5, 9, n = 50000 retrieval, a new Gram for the pair step, three capped RBF coefficients, F1–F6 tie queue, IF-versus-LOF at q = .95, new episode axis, typed helper thresholds). Every answer was recomputed (`scratchpad/fix-anom/tasks.py`; X with the shipped helper's `evaluate`). None of their fixtures is reachable from a lab's fixed values and control ranges (the LOF, kernel, certificate, pair, episode and policy labs use other fixtures). `leakcheck.py` in this folder checks each task's answers and setup phrases against the body, all recorded outputs and lab source: no leaks.
5. **Run-ons (fixed).** Prose, captions, labels and readouts were rewritten with spaces around values ("cap 2", "ψ = 4", "Q = 17", "lies in [2, 3]", "notσ" → "not σ", "Chapter 1", "ICDM 2008", "11 September 2026"); component strings were rewritten wholesale. A scan of the source text (`runon2.py`) leaves only formula notation such as c(5)=77/30 and code-style expressions.
6. **Figure IDs and process wording (fixed).** No D-number remains in learner text; figures are named by what they show ("the cut-path figure above", "the two-tree example from §7"). Output labels read "Recorded output", and the new programme's output names its library version; the "preserved/historical/earlier run/inspected/not watched/new program" sentences were removed or rewritten as subject statements. Spec-style walkthrough sentences ("Draw…", "Keep … visible", "should highlight") were rewritten as descriptions of the figure.

### Diagram gaps
1. **Fitted detectors on the real feature space (added).** New figure after the original protocol output in §17: four small multiples (Isolation Forest, One-Class SVM, LOF novelty, level-only baseline) on equal-unit level z / hour-change z axes with the 885 reference rows (blue), 1152 calibration rows (plum), every tenth later row (grey) and window rows ringed; amber shading and outline mark where each score exceeds its own τ from one shared calibration quantile q (local control, default .975), with live alert counts per panel and a walkthrough. Grid scores come from the new `detector_regions.py`, which refits the original three detectors and checks them against every saved calibration and later score (max difference 1.8e−15 with scikit-learn 1.7.2, stated on the page), then writes `detector-regions.json`.
2. **2-D canonical OCSVM/LOF picture (not added).** Minor; the new real-data figure shows both detectors' 2-D accepted regions, which covers most of the teaching job. Recorded as open.

### Minor findings
1. "Sensor" clip: fixed by the recomposed anatomy drawing.
2. Number-line label overlaps: `Line` now places labels in collision-free rows with leader lines, puts the query label beside its diamond away from the threshold, separates bracket, threshold and end-value bands, and splits the end values onto two lines when they would overlap. `check-*.json` text-overlap counts are 0 at 390; a 1280 overlap in the mass-transfer drawing was fixed.
3. Duplicated headings: the two table captions that repeated section headings are now descriptive captions.
4. Bold lowercase leads: 58 were moved in front of their figure as capitalized lead sentences; where the following paragraph switched fixture, the switch moved into the lead.

### Remaining limits
- Line breaks at hyphens in compounds ("one-hour", "k-distance") and inside the dataset filename and commit hash are reported by the strict word-break script; they are normal hyphenation or unbreakable code values, not mid-word splits.
- The full wordbreak/boxedge/arrowtext campaign crashed the browser tab once when run at all three widths in one process; the scripts were rerun one width at a time (see `wb390.out`, `boxedge390.out`, `arrowtext390.out`).

## Closure

Closure reviewer (independent), 2026-12-01. Server: http://localhost:4797, serving `dist-review22`. It was built at 20:43, after the last source edit (`OneClassCertificate.jsx`, 20:35), and the served bundle is the built one. Edge persistent profile with a 32 px default font; computed `html` is 32px. Scripts and outputs are in `scratchpad/closure/anom2/`. Earlier partial outputs from this closure are in `scratchpad/closure/anom/`.

Verdict: **not closed — 4 material items remain.** Most of the record is closed. The leaks, the sideways scrolling, `undefined`, the figure IDs and the narrow font bar are fixed, and the new detector-region figure is real and reproducible. What remains is a stroke-through-label defect in the shared `Line` primitive and some axes, one far control, one mark drawn outside its drawing, and revision words in §17.

### Checked and closed
- **Practice leaks:** none (finding 4). Tasks C, E, G, I, N and R recompute.
- **§17 refit:** `detector_regions.py` reproduces the saved scores (max 1.78e−15). The four-panel figure renders at 1280 and 390, and its counts at q = .975 match the prose (`shots/fig-shared_calibration_rule_-1280.png`).
- **Scrolling and overflow (finding 1):**
  - Page overflow is 0 at 390, 768 and 1280, and there are no console errors.
  - The only sideways scrollers are code `pre` frames and display equations. These are shared and not counted.
  - `textclip.cjs`: 0 cut words at 768 and 1280. At 390 the only cut text is G0 and G2 in the D21 weight strip, cut by 1–2 px (see minor 5).
- **Tables:** the card fallback works. "All eight fitted trees" shows a 12-row excerpt with "Show all 32 rows" and toggles back (`shots/excerpt-390.png`).
- **Smallest label (minfont):** 13.0 px at 390, 768 and 1280, with 0 labels under 12 px (`minfont-768-1280.txt`; 390 from `../anom/minfont.txt`).
- **Boxes:** `boxedge.cjs` at 768 and 1280 finds no text crossing box edges.
- **Literal undefined (finding 3):**
  - Light sweep at 390 (`sweep-390.out`, 62 labs): every select option, and each number input at min, max, 0, min−1 and max+1.
  - Result: no literal undefined/NaN/Infinity/null, and no page errors. This includes trailing intervals 0 and requested ψ 0.
  - All 101 inputs are `type=number` with real ranges.
- **Text checks:** `find-jsx-comma-text.mjs` on the topic and all lab .jsx is clean. Figure IDs are gone, and the bold lowercase leads and duplicated headings are fixed.
- **Recomposed drawings at 390:** the anatomy, coefficient columns, period dataflow, duplicate-mean, query-Gram and protocol drawings read correctly (`shots/svg0-390.png`, `shots/fig-*-390.png`).
- **Control distance (`ctrl2.cjs`, own-figure diff):** at 1280, D18 is the only control over one screen (`ctrl2-1280.out`). At 390, every control sits under its drawing except the items below (`ctrl2-390.out`).

### Remaining material
1. **[E] Lines and leader strokes run through labels.** Confirmed by screenshot and by `arrowtext.cjs` at 768 and 1280 (`arrowtext-768.out`, `arrowtext-1280.out`, `probeall-390.json`, `probeall-1280.json`).
   - **`Line` leader lines.** When labels stack for coincident or near points, the leader from an upper-row label runs straight through every label below it. Examples:
     - the constant reference P0–P4 at 7 (`shots/svg24-390.png`);
     - the factor ruler ε0 / Base / εfix (`shots/svg52-390.png`);
     - the all-identical U0–U3 (`shots/svg53-390.png`);
     - R0/R1 above ρ (`shots/svg62-390.png`);
     - R6/R7 (`shots/svg27-390.png`);
     - the same pattern in the U0/U1/U2 strips, the A/D lines and L221/L222.

     At 390 it also clips P0/P2 in the first-cut lines.
   - **Axes and grid lines through labels:**
     - the context drawing: the 90 grid line runs through both "Q" labels (`shots/z-svg2.png`);
     - the two-feature cut plane: the y-axis runs through "A" (`shots/z-svg16.png`);
     - the feature-space separator: the axes run through "Q" and "w", and the dashed separator through "R0" (`shots/z-svg55.png`).
   - **Protocol drawing at 768/1280:** the dashed plum annotation leader runs through "Saved-score report" (`shots/svg79-1280.png`).

   Fix:
   - In `Line`, end each leader below the lowest label of its stack. For exactly coincident points, label the stack once ("P0–P4") or fan the labels sideways.
   - Offset the axis-anchored labels off the axis and grid lines, or give them a background halo.
   - Route the annotation leader around the report label.
2. **[C] D18 control is far from the drawing it changes.** In the corrected-path figure, the "Depth cap" field changes only the "Corrected path" drawing at the bottom of the figure. The operand table sits between them, so the distance is 2872–5245 px at 390 (it grows with the cap) and 2911 px at 1280 (`ctrl2-*.json`, `ctrltest.cjs`). Fix: put the corrected-path drawing directly under the controls, above the table.
3. **[C/E] D29 mark drawn outside its drawing.** In the editable reference-coordinate figure, at "Selected reference coordinate" = 60 the plum query bracket runs past the right edge of the drawing, which clips it (173…456 against a 370 px drawing). The sweep also flags −50. See `shots/state-L25-2=60-390.png`. Fix: clamp the bracket to the plotted domain, or extend the domain to cover the field's full range.
4. **[B/E] Revision words and a run-on in §17.** In the topic file:
   - line 1055: "The whole original experiment and output.";
   - line 1059: "The complete original main follows… RBF One-Class SVMγ=.5/ν=.05", which also contains the run-on "SVMγ";
   - line 1079: "refits the three original detectors";
   - line 1089: "The grid evaluation is the only new computation".

   Fix: name the subject instead, for example:
   - "The complete experiment program follows";
   - "RBF One-Class SVM with γ = .5, ν = .05";
   - "refits the three detectors on the reference rows";
   - "Only the grid scores are computed here; thresholds still come from the saved calibration scores."

### Minor (record or fix; do not block on their own)
1. **Version note.** The setup records scikit-learn 1.9.1 / Python 3.12.14, but the `detector_regions` output is labelled 1.7.2 / 3.12.8, and nothing on the page explains why. The label is faithful to the run. Add one sentence saying this refit ran under 1.7.2 and reproduces the 1.9.1 saved scores to 1.8e−15.
2. **Word choices in labels and setup.** "Install the supplied requirements" (line 109) could read "Install `requirements.txt`". The visible `originals/` path prefix in file labels reads as revision language. Consider renaming it, for example to `experiment/`.
3. **D22 readout.** It prints the run-on "Cut2 must be strictly inside (3, 12)" (`anomaly-models.mjs:52`; use "Cut 2"). Also, setting a valid cut 1 = 3 removes the drawing because the inactive cut 2 no longer fits. Consider clamping or ignoring the inactive cuts.
4. **SVG 16 axis captions.** At 1280 the two captions "level → (0 to 12)" and "second feature ↑ (0 to 2)" touch.
5. **D21 weight strip.** At 390, G0, G1 and G2 are jammed into segments narrower than their labels and cut by 1–2 px (`shots/weightstrip-390.png`). Label the narrow segments outside the strip, or with leaders.
6. **Duplicate-mean drawing.** It has a floating "−" beside the dashed prior line. Write the subtraction out, as in "94.282 − 95.645 = −1.363".
7. **Reset buttons at 390.** Some sit just beyond one screen from their drawing because the fields stack at 32 px text:
   - D15: 866 px;
   - D29: 887 px;
   - D58: 898 px;
   - D22: 1381 px.

   D24's "Sample size ψ" field is 871 px from the drawing below it. Optional: place Reset beside the first field.
8. **Diagram gap 2 (2-D OCSVM/LOF picture).** Still not drawn. It is accepted as minor and recorded open, since the §17 panels now show both detectors' 2-D regions.

### Corrections (closure round 2)

Fixer, 2026-12-01. Rebuilt `dist-fix-anom`, served on port 7015 with the 32 px Edge profile. The reviewer's `probe.cjs` and `ctrl2.cjs` (figure-local control diff) were copied with only the port and profile changed; outputs are in `scratchpad/fix-anom/r2/`.

1. **Lines through labels (fixed).**
   - `Line` no longer stacks labels in rows. Labels sit in one row in coordinate order and spread sideways, so straight leaders cannot cross another label. Coincident dots share one label ("P0–P4", "R0, R1", "Base, ε0"). The label size shrinks only when a row would not fit, and never below 13 px.
   - The context drawing now uses short axis ticks instead of full-width grid lines, and its "Q" labels sit above their diamonds.
   - The two-feature cut plane puts point labels up and to the right of their dots, and its two axis captions are further apart.
   - The feature-space drawing moves "R0" off the separator and "w" below its segment. It places "Q" at the first of eight candidate offsets that crosses no axis, separator, w segment or the w label.
   - The protocol drawing's annotation leader now starts after its caption and rises at the right edge of the later column, clear of "Saved-score report".
   - All drawing labels get a dark halo (`paint-order: stroke`).
   - `probe.cjs` over all 106 SVGs finds 0 strokes through labels at 390, 768 and 1280.
2. **D18 (fixed).** The corrected-path drawing now sits directly under the controls, above the node tree and operand table.
3. **D29 (fixed).** `Line` widens its domain to cover every value, query, threshold and bracket it draws, and clamps brackets to the axis. At 60 and −50 the radius bracket stays inside the drawing. The light sweep at 390 (63 labs, both ends of every input) reports no mark outside any drawing.
4. **§17 wording (fixed).** The text now reads:
   - "The temperature experiment: one fixed reference, three fitted detectors and one saved-score threshold rule";
   - "The complete experiment program follows … an RBF One-Class SVM with γ = .5 and ν = .05";
   - "refits the three detectors on the reference rows";
   - "Only the grid scores are computed here; thresholds still come from the saved calibration scores."

Minor:
- **Version note:** added. The refit ran under Python 3.12.8 / scikit-learn 1.7.2 and reproduces the saved 1.9.1 scores to within 1.8e−15.
- **Setup wording:** it now says "Install `requirements.txt`". The `originals/` folder name is kept: it is a published download path that the programs read from (stable URLs).
- **D22:** "Cut 2" now has its space. The drawing stays visible for the valid part of the path when a later cut no longer fits its parent interval; the field shows the inline error.
- **Weight strip:** only segments wide enough carry their name. A line under the strip lists every segment with its weight.
- **Duplicate-mean drawing:** the floating "−" is gone. The subtraction is written out as "change = a − b = c".
- **Reset placement:** Reset now comes first in each control row, beside the first field.
  - D24 puts its selected-coordinate line before the controls.
  - D44 puts the query-Gram row before the controls.
  - `ctrl2.cjs`: 0 controls more than one screen from the drawing they change at 390 (largest 840 px) and at 1280 (largest 543 px).
- **Re-checks at 390:** smallest label, page overflow and literal words were re-run after this round (`check.cjs`, `minfont.cjs`). Results are in `scratchpad/fix-anom/minfont2.txt` and `check-390.json`.

### Closure recheck (round 2), 2026-12-01

Closure reviewer (independent). Server: http://localhost:4796, serving `dist-review27`. It was built at 22:21, after the last lesson edits (topic .jsx 21:48, lab components 22:02), and the served bundle is the built one. Same 32 px Edge profile as before. Scripts and outputs are in `scratchpad/closure/anom3/`; the scripts are from `anom2/`, repointed to 4796.

Verdict: **ACCEPT.** All four material items from the closure are closed, no regressions were found, and the remaining notes are minor.

1. **Labels (closed).**
   - `probe.cjs` over all 106 SVGs, at 390, 768 and 1280, finds 0 line or path strokes through any label (`probeall-*.json`).
   - Screenshots confirm the stacked cases now carry one-row labels: "P0–P4", "U0–U3", "R0, R1", "Base, ε0" / "εfix", "R6 R7 R9" (`shots/sheet390.png`).
   - The fixed drawings:
     - the context drawing uses short ticks, with "Q" above its diamond;
     - the cut-plane labels sit up and right of their dots, and the two captions are separated (`shots/svg16-1280.png`);
     - the feature-space "Q", "w" and "R0" sit clear of the axes and the separator (`shots/svg55-1280.png`);
     - the protocol leader rises at the right edge, clear of "Saved-score report" (`shots/svg79-1280.png`).
2. **D18 (closed).** The corrected-path drawing now sits directly under the readout, at 1379–1597 px from the figure top, with the controls ending at 946 (`layout-D18.out`).
3. **D29 (closed).** At 60 and −50 the radius bracket and every mark stay inside the drawing; the domain widens to −2…96 and −102…31 (`shots/state-LD29-2=60-390.png`, `shots/state-LD29-2=-50-390.png`). The light sweep reports no element outside any figure.
4. **§17 wording (closed).** No "original"/"new" is attached to the experiment, programs or detectors. The run-on now reads "RBF One-Class SVM with γ = .5 and ν = .05", and the version sentence is present.

**Minors:**
- **Fixed:**
  - "Install `requirements.txt`".
  - D22 now says "Cut 2", and at cut 1 = 3 the valid partial path stays drawn with the inline error (`shots/state-LD22-0=3-390.png`).
  - The weight strip names only the wide segments and lists them all beneath (`shots/weightstrip-390.png`).
  - The duplicate-mean drawing writes "change = 94.282 − 95.645 = −1.363" (`shots/svg78-1280.png`).
- **`originals/` folder name:** acceptable. It is a published download path the programs read. The only prose use left is the setup line "keep the originals beside their CSV/JSON inputs", which names those files.
- **Control distance (`ctrl2.cjs`, figure-local):** 0 controls over one screen at 390 (largest 840 px: D29's coordinate field) and at 1280 (largest 434 px).

**Regression checks:**
- **Page:** overflow 0 at all three widths.
- **textclip:** 0 cut words at 390, 768 and 1280 (`textclip2-*.out`). The visually hidden card-mode table headers are excluded; on the first pass they were reported as clipped, but they are screen-reader-only.
- **minfont:** 13.0 px minimum at 390, 768 and 1280, with 0 labels under 12 px (`minfont.txt`).
- **Light sweep at 390** (`sweep-390.out`; 62 labs at min, max, 0, min−1 and max+1):
  - no literal undefined/NaN/Infinity/null;
  - no page errors;
  - no drawn mark outside a figure.
  - Its only flag is the D37 card table measuring 12 px wider than the figure at k = 5. Nothing visible is cut (checked in round 1).
- **Table excerpt:** the 12-row excerpt with "Show all 32 rows" still works.

**Remaining minor (non-blocking):**
- In D29 at P1 = 60, one-row labels spread far from their dots, so the "P4" label sits directly above P1's ringed dot. Only the thin leaders disambiguate it.
- The D29 readout prints "-50" with a hyphen-minus.
- Diagram gap 2 (2-D OCSVM/LOF picture) stays recorded open as minor.
