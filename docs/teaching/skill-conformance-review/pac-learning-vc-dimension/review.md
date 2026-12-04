# PAC Learning & VC Dimension — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/pac-learning-vc-dimension.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/PacLabs.jsx`, `PacFigures.jsx`, `PacShared.jsx`, `PacIntuitionFigures.jsx`, `pac-labs.css`, `pac-intuition.css` (2026-09-24 to 2026-09-26);
- `src/learn/data/pac-examples.js`, `pac-models.js`, `pac-data.js`; downloads in `public/learn-assets/pac-learning/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28 01:10, `RunnableExample.jsx`; `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/pac-learning-vc-dimension/review.md`). `nextAction` says implemented and reviewed, user acceptance separate; `scope.json` marks it `implementation-stale`. `docs/teaching/CLASSICAL-FINAL-PAC-CALIBRATION-AUDIT.md` is the closed revision-1 audit. No unfinished plan or redesign for this topic exists in `docs/teaching/` (no `classical-ml-reading-flow/` folder).

Classification: **older revision that needs a reading-flow rework.**
- Three framed "Investigation N ·" lab cards (`.pac-investigation`: border, background, radius, H3 title, role banner, Reset) with preset walls.
- Investigations 1 and 2 have no drawing at all; their controls are all "far" by construction.
- Fixed-px SVG text (9 px, 11 px) and sage-green semantic colours.
- The mathematics, recomputed numbers and programmes are sound; presentation, labs and practice need rework.

Evidence: `scratchpad/review/cml19/pac/` (capture, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml19/rerun-report.json`, `scratchpad/review/cml19/rerun.out`. Screenshot in this folder: `two-levels-9px-clipped-390-32px.png`.

## Material findings

1. [D] Practice answers are reachable in labs or printed in the body.
   - **Practice 8** (target [.25, .75], add .26 vs .99): its solution says "Reproduce all three in investigation 3 by changing the target and then using the two preset buttons"; `PacLabs.jsx` has the preset "Move the target to [.25, .75]".
   - **Practice 3** (four interval points): "Investigation 2's 'translate everything by +2' button is exactly this check" (a preset); the count 11 for n = 4 is printed in the `interval_patterns.py` output ("4 5 11 16").
   - **Practice 4** is answered by §5 ("showing that one unfortunate point configuration cannot be shattered does not upper-bound the entire class's VC dimension", plus the full half-plane VC = 3 argument).
   - **Practice 7** is answered by §7 (vacuous radius paragraph), §10 (parameter count) and §8 (simulation does not prove).
   - **Practice 9**'s conclusion is the intro's "a model that fits all 80 training labels loses to one that does not" and §8's learning-curve paragraph.
   - Fix: remove practice references from labs and solutions; drop the [.25, .75] and +2 presets; rewrite 4, 7, 9 as transfer tasks on situations the body does not discuss (e.g. VC of a union of two thresholds, a different vacuous report, a different learning-curve table).
2. [C] Lab structure: three framed cards, preset walls, and two labs with no drawing.
   - `FiniteWorldLab` (Investigation 1) is LabelChoice radios, an ε field, observation buttons, three preset rows, a 16-row table, a "reveal" block and a second table: 23,178 px tall at 390 px (7,998 px at 1280), zero SVGs; 22 controls, none within one screen of a drawing (`pac/near-390.json`).
   - `WitnessLab` (Investigation 2) has a class select, coordinate fields, label radios, 6 presets and tables, zero SVGs; the points on the line and the witnessing interval/threshold are never drawn.
   - `BoundaryStripLab` (Investigation 3) has 21 controls (target endpoints, ε, up to 24 observation fields, mode select, seed, size, presets); 17 of 21 are more than one screen from its strip at 1280 px, all 21 at 390 px (max 7,974 px).
   - "Choosing one replaces any edits you have typed but not yet applied" and a "Use current values as …" button: a draft/apply step.
   - Fix: one question per local investigation directly under its drawing, unframed: (a) four input cells with target, seen set and fitted rule, one "draw an observation" control; (b) points on a line with a drag/toggle for labels and the witness drawn or the obstruction highlighted; (c) the interval strip with one "add observation" control. Remove the preset walls and the apply step.
3. [E] Narrow layout and text size at a real 32 px default font.
   - Page overflow at 390 px: scrollWidth 596 (206 px extra). Each lab's Reset button sits at x = 415 > 390 (`pac/textclip-390.txt`), and the inline code `default_rng(23).permutation(1372),` in the provenance callout runs to 596 px.
   - Two tables scroll sideways at 390 px: the ghost-sample row table (403 in 348) and the learning-curve table (365 in 348).
   - SVG text renders at 9 px (TwoLevels, Growth, GhostSample, BoundCurve, Simulation, LearningCurve, Sine) and 7.4–8.9 px in the boundary-strip lab, at every width (`pac/minfont.txt`, `pac/labelcheck-390.txt`: 82 page labels, 22 per lab state, below 12 px). `pac-labs.css` sets `font-size: 9px/11px` on SVG text.
   - `TwoLevelsFigure` is 290 px wide at every width and clips its right-hand "within ε" labels (`two-levels-9px-clipped-390-32px.png`).
   - Both lab select menus clip their selected option at all three widths: "One closed interval, including the empty positive region" (776 px text in 228–638 px), "Generated by the target — the realizable setting", "Typed by hand — consistency becomes a question" (`pac/selects.out`).
   - Fix: recompose the figures for narrow columns with ≥12 px labels (rem-based, not fixed px); widen TwoLevels; stack the two tables; let Reset wrap; break the long inline code; shorten the select options.
4. [C] Colour: sage green carries meaning, against the no-green/olive bar.
   - `pac-labs.css` uses `#8eb9a5` for threshold/train/d=1/logistic series, coverage band and meter fill, `#2e4a3c`/`#1b2a24` for positive dial halves and coverage fill, `#a5c7b5` focus outline, and green role/verdict/history rules. The TwoLevels "within ε" bars are sage green.
   - Fix: re-map to the module palette (blue/rose/violet/cyan/peach, amber focus) with the same semantics and update the swatches.
5. [B] Author and revision language reaches learners.
   - "the author ran 1,000 samples" (jsx:562); "the retained simulation" (jsx:129); "Here is exactly what it printed when this page's numbers were produced" (jsx:620); "A useful author or practitioner" (jsx:735).
   - The provenance callout: "checked directly in this page's conceptual-review evidence", "They do not alter the recorded simulation", "The retained numerical examples", "a byte-exact slice of it, pinned by SHA-256", "reproduces its recorded results file exactly" (jsx:861–867); "lifted byte for byte from the complete downloadable program" (jsx:509).
   - Intro: "Every investigation updates its topic-specific results from valid control changes, with no expected-answer input" (jsx:102) is process language.
   - Investigation 3's generator note: "the retained seed-41 experiment in figure 9"; the simulation figure's role line: "A retained simulation, NumPy default_rng seed 41".
   - Internal file names reach the page: the run-instruction and output code blocks of §8 are labelled `pac-learning-vc-dimension-example-07.txt`, `pac-learning-vc-dimension-example-08.sh` and `pac-learning-vc-dimension-output-09.txt` (rendered text, `pac/cap/text.txt`).
   - Fix: plain wording ("We ran 1,000 samples with seed …", "Running the program prints:", "the three short programs are excerpts of pac-calculations.py"); delete the review-evidence sentences; give the code blocks meaningful names (`run-windows.ps1`, `run.sh`, `banknote-learning-curves-output.txt`) or none.
6. [C] The core shattering example is a table, and one "figure" is a table.
   - The seven interval labellings of (.2, .5, .8) and the missing 101 are only a `LessonTable` (see gap 1).
   - `SauerExtensionFigure` is a `<figure>` wrapping a three-column text table with a border-block frame.

## Diagram and illustration gaps

1. Interval shattering on three points (§5) — currently a table of bit strings and witness intervals. Proposed drawing: eight small number lines with the three points as filled (1) / open (0) dots, the witnessing interval as a bracket above each, and the 101 row with the gap between brackets crossed out ("no single bracket").
2. The four-input finite world (§3, Investigation 1) — currently radios and tables. Proposed drawing: four input cells 0–3 with the target bit, the seen subset shaded, the fitted rule's bits below with wrong cells marked, and a risk bar (k/4) against ε.
3. Witness or obstruction (Investigation 2) — currently tables. Proposed drawing: points on a line (IDs A–C) with requested labels, the threshold or interval found drawn as a shaded region, or the separating negative point highlighted when infeasible.
4. ERM pays the radius twice (§4) — currently a three-line inequality. Proposed drawing: one risk axis with R(h_S), R̂(h_S), R̂(h*), R(h*) as marks and two r_K brackets, showing the 2r_K gap.

## Minor findings

1. "mulberry32" appears in learner text (a PRNG name with no explanation).
2. Install pins in the run instructions (numpy 2.3.5, scipy 1.18.1, scikit-learn 1.9.1) are newer than common local setups; the programmes also reproduce on older versions (see below), which the page could say.

## Verified clean

- Numbers recomputed with Python -B: 161.42 → 162; r_K = 0.08311291 (K = 25), 0.06073615 (single), 0.06919170 (K = 3); practice 2 radius 0.0665680; 16e⁻¹ = 5.886071, 16e⁻⁶ = 0.039660; VC radius 2.183518 (n = 100) and 0.095858 (n = 100,000); Sauer sum 79,375,496; realizable sizes 482, 1,124, 2,568; two-strip bound 7.01053×10⁻⁵.
- Programme reruns on Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2 (SciPy 1.16.2): `interval_patterns.py`, `finite_world.py`, `interval_risk.py`, `pac-calculations.py`, `banknote-learning-curves.py` all print the shown output byte for byte (the shown blocks omit the final newline), and both written files (`checked-results.json`, `banknote-learning-curve-results.json`) are byte-identical to the repository copies. Download sources match their SHA-256 after CRLF normalisation.
- `node scripts/find-jsx-comma-text.mjs`: no findings.
- No raw `_`/`^`/TeX and no literal undefined/NaN/Infinity in rendered text ("exact null" is prose); no console errors; no label overlaps or strokes through labels found by the label check.
- Coverage of the blueprint outcomes (two randomness levels, realizable/agnostic contracts, union bound, uniform convergence, shattering, growth, Sauer, VC bound, vacuity, lower-bound intuition, SRM budget) is present and correct.

## Corrections

Fixer, 2026-12-02. Reading-flow rework of the whole topic, modelled on the DBSCAN and bias–variance rebuilds. Source paths are kept (`PacShared.jsx`, `PacFigures.jsx`, `PacLabs.jsx`, `pac-labs.css`, all rewritten); `PacIntuitionFigures.jsx` and `pac-intuition.css` are removed and their two drawings live in `PacFigures.jsx`. Built to `dist-fix-pac`, served on 7033, checked with a real 32 px default font (Edge persistent profile) at 390, 768 and 1280. Evidence: `scratchpad/fix-pac/results/` and `scratchpad/fix-pac/shots3-1280/`, `shots3-390/` (one PNG per figure and lab); leak check `practice-leak-check.cjs` in this folder.

### Material findings

1. **Practice answers reachable (D).** Practices 3, 4, 7, 8 and 9 rewritten with new numbers and new contexts; hints and solutions recomputed (Python -B and `pac-models.js`):
   - 3: six moisture sensors on a pipe, unions of at most two intervals: 1 + 21 + 35 = 57 producible labellings, the 7 three-run patterns listed, reflection x ↦ 15 − x keeps the count. Nothing on the page prints 57 or the list; the `interval_patterns.py` output (up to n = 5) and the growth table give only one-interval counts.
   - 4: thresholds in either direction (VC = 2), a right conclusion from one triple turned into a complete argument. The body states only that two-direction thresholds are a different class; the witness lab offers increasing thresholds only.
   - 7: a 2⁴⁰ lookup family on 12 held-out examples, radius 1.144093 (vacuous), and a true claim to recognise (48 examples halve it exactly, 0.572046).
   - 8: target [.15, .55], sample [.05, .2, .45, .6, .8]: fit [.2, .45], risk .15; adding .16 gives .11, adding .9 keeps .15; under density 1.6 on [0, .5] and .4 on (.5, 1] the risk is .18. The strip lab's target is fixed at [.3, .7], so no lab state reaches it.
   - 9: a constructed spam-filter table (1-nearest neighbour against logistic regression, 200 development messages) whose conclusion differs from the banknote one (the perfect-fit procedure ends slightly better, by an unreliable 2/200).
   - Practice references removed from every lab and solution; the [.25, .75], +2 and every other preset are gone.
   - `practice-leak-check.cjs` searches the rendered body, all SVG text and aria labels, plus all 48 witness-lab select combinations and five strip-lab additions, for each answer and setup phrase: no hits (`results/leak.json`).
2. **Lab structure (C).** Three framed cards replaced by four inline labs (shared `Investigation`, title visually hidden, lead question in the prose before each), each drawing → 1–3 controls → live readout:
   - Four-input world (§3): drawn cells for target, times seen, returned rule (rose where wrong) and a k/4 risk bar against ε; controls Draw one observation / Start another sample / Reset.
   - Exact failure probability (§3): log plot of (1/2)ⁿ against 16·exp(−n/4) with an amber n marker; one n slider.
   - Witness or obstruction (§5): A, B, C on a line with requested labels, the interval or threshold drawn as a violet bracket, or the forced region as a dashed rose bracket with the trapped negative ringed; selects for labels, class and B's position.
   - Interval strip (§8): target, ε/2 strips, missed pieces and fit in labelled lanes; a next-observation slider (marked on the drawing) + Add + Reset.
   - No presets, no draft/apply step, no tables repeating the drawing. Drawing-to-controls gap 0.02 screens for every lab and every figure with controls at 1280 and 390 (`results/ctrlgap-*.txt`).
3. **Narrow layout and text size (E).** All drawings now lay out in CSS px at the measured column width with labels sized max(13 px, min(0.75 rem, width/24)) and a dark halo; smallest rendered drawing label 12.0 px (a subscript) at 390/32 px, every other ≥ 14.6 px (`results/minfont.txt` from the earlier pass; label sizes unchanged since). No page overflow (scrollWidth = clientWidth at 390, 768, 1280); the only clipped words are the visually hidden lab kicker/title of the shared wrapper (`results/textclip-*.json`). Topic tables wrap, then become labelled cards; the 15-row learning-curve table shows a 12-row excerpt with show-all. Reset buttons wrap inside the control row. The provenance code is now inline `Code` that wraps. Select options shortened; none clips at 390/768/1280 (`results/selects.txt`). The two-levels drawing spans the column.
4. **Colour (C).** Sage green removed everywhere. Module palette with declared roles in `PacShared.jsx`: blue = target / label 1, open neutral square = label 0, violet = fitted rule / separator / witness, rose = where a rule is wrong / over ε, cyan = ε/2 strips and threshold count, peach = ghost sample and 2ⁿ, amber = focus and ε. Keys are drawn swatches with the same marks.
5. **Author and revision language (B).** Every quoted sentence rewritten or removed (author ran, retained simulation, exactly what it printed, author or practitioner, the provenance callout's review-evidence and byte-slice sentences, the intro's process sentence, the generator note, the simulation role line, mulberry32). Code blocks named `run-windows.ps1`, `run.sh`, `banknote-learning-curves-output.txt`. `ATTRIBUTION.txt` rewritten without the repository path or packet language. The `pac-calculations.py` docstring of `halfplane_patterns` ("evidence for fixtures … The manuscript supplies …") reworded in both copies (served and packet, byte-identical); the programme was rerun here: stdout matches the recorded output and `checked-results.json` is byte-identical; `banknote-learning-curves.py` was also rerun (stdout and JSON identical). The LF-normalised SHA pin was updated from 33bad8e4… (confirmed to match the unedited file) to ca8e444c… in `pac-examples.js` and `scripts/verify-pac-examples.py`. Rendered-text scan: no author/revision words, no "witness"/"supplied" (`results/textscan.txt`).
6. **Shattering as a table; figure as a table (C).** The interval table is replaced by the eight-number-line drawing (gap 1). `SauerExtensionFigure` is now a drawn prefix tree (four prefix boxes, edges to their full patterns, `no 101` dashed rose, +1 on prefixes extending both ways).

### Diagram gaps

1. Interval shattering on three points: `IntervalShatterFigure`, eight lines A B C with filled/open marks, violet bracket per realizable labelling with its interval, and 101 with a dashed rose bracket and B ringed; placed before its walkthrough.
2. Four-input world: the first lab above, preceded by `EliminationFigure`, now a drawing of the sixteen rules as 4-cell chips with wrong cells in rose, survivors and the returned rule outlined, stepped by observation.
3. Witness or obstruction: the witness lab above.
4. ERM pays the radius twice: `ErmRadiusFigure`, three lanes on one risk axis (best h*, chosen h_S, limit) with R and R̂ marks, two r_K brackets and the 2r_K guarantee; illustrative values .12/.15/.10/.17 with r_K = 0.083113, consistent with every inequality.

### Minor findings

1. mulberry32 no longer appears; the browser draw generator is unnamed and only used by the four-input lab.
2. The run instructions keep the pins of the recorded run and state that both programmes reproduce byte for byte on Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2 (rerun here).

### Checks on the final build

- Label/stroke/fill checker (`labelcheck-fill.cjs`) and the independent `labelcheck.cjs` on every SVG plus every lab and figure control state at 390, 768, 1280: 0 issues, 0 console errors (`results/labelcheck*-*.txt`).
- Grid sweep (`scratchpad/fix-pac/gridcheck.cjs`): witness lab 48 select combinations, strip lab slider at 0, ¼, ½, ¾, 1 each with Add, failure-probability n = 0…24, four-input lab two full 24-draw streams: 73 states per width, 0 issues at 390, 768, 1280.
- `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: no findings.
- Screenshots looked at for every figure and lab at 1280 and 390 (`shots3-*`).

### Still open / shared

- Historical verifiers `scripts/verify-pac-browser.cjs`, `verify-pac-models.mjs`, `falsify-pac-guards.mjs`, `verify-structure-learning-intuition.mjs` and `verify-classical-final-pac-calibration.cjs` assert the removed revision's markup and files; they are records of that revision and were not rerun or edited.
- `checked-results.json` keeps its `practice` block keyed to the removed practice numbers (output keys of a programme whose results are pinned); no learner-facing page reads them.

## Closure

Closure reviewer (independent), 2026-12-02. Build `dist-review58` on http://localhost:4797 (build started 17:47:40; every topic source, `PacLabs/PacFigures/PacShared.jsx`, `pac-labs.css`, `pac-examples.js` and `verify-pac-examples.py` are dated 17:46:33, the served assets earlier, so the page is current). Real 32 px default font (Edge persistent profile) at 390, 768 and 1280. Evidence: `scratchpad/closure/pac/` (`check.cjs`, `run{390,768,1280}.out`, `check-*.json`, `states-*.txt`, `text-*.txt`, `textcontent-1280.txt`, `leak.py`/`leak.out`, `practice.py`, `progcheck.py`, `models.mjs`, `gaps.cjs`, `run/` reruns, `shots/`).

**Verdict: not closed — 4 material defects remain (all introduced by the rework), plus minor items.**

### Checked and clean

- Original material findings 1–6 and diagram gaps 1–4: closed. Framed cards and preset walls gone; four inline labs plus drawn shattering lines, elimination grid, ERM risk axis and Sauer prefix tree; no sage green; no author/process sentences from the original list; code blocks named `run-windows.ps1`, `run.sh`, `banknote-learning-curves-output.txt`; mulberry32 gone; minor 2 (older versions note) present.
- Practice answers recomputed with Python -B (`practice.py`): P3 57 = 1 + 21 + 35, the 7 three-run strings, reversal-invariant; P4 two-direction thresholds 4/4 on two points, 6/8 on three, 010 missing; P7 1.144093 and 0.572046 (ratio exactly 2); P8 [.2, .45], .15, .11, .15, density case .18 (density integrates to 1); P9 .15/.16, .145, .24→.15, .19→.16; P2 0.0665680; P6 .23/.24. All match the solutions.
- Leak scan (own script, not the fixer's): page textContent outside the practice section plus every driven lab state at all three widths — four-input world 4 streams × 25 draws, failure probability n = 0…24, witness 48 combinations, strip slider 0…1 in 0.05 steps, adds at 0/¼/½/¾/1, 20 dense near-edge adds and 18 negatives — no practice answer or setup phrase. The fixer's `practice-leak-check.cjs` never drove the four-input or failure-probability labs and omitted the P8 fitted interval from its needles; my run covers both. Strip target is fixed at [.3, .7]; witness lab offers increasing thresholds only.
- Drawn statistics (`models.mjs`): shattering lines 7/8 with 101 obstructed by B; elimination 16→8→4→2 survivors, returned 0100 wrong only at input 2; ERM values .12/.15/.10/.17 satisfy every inequality with r_K = 0.083113 and ceiling .286 inside the 0–.3 axis; Sauer tree 4 + 3 = 7; growth table equals 1 + n(n+1)/2 = Sauer d = 2; ghost 37 of 256 and 11 on training; candidate band lowest 131/500, gap .010 < 2r; witness counts 7 and 4 at every B position. Learning-curve rows equal the real `banknote-learning-curves.py` output row for row; simulation rows equal `checked-results.json`.
- Programmes: served `pac-calculations.py` = packet copy = dist copy; AST equal to `git show HEAD:` modulo docstrings (not equal including them: docstring-only edit). Rerun here (Python 3.12.8): both stdouts equal the shown/pinned outputs (plus final newline); `checked-results.json` and `banknote-learning-curve-results.json` byte-identical to the packet copies. LF SHA ca8e444c… matches `pac-examples.js`, `verify-pac-examples.py` and ATTRIBUTION; HEAD file LF SHA was 33bad8e4…. ATTRIBUTION wording clean.
- Layout: no page overflow, no drawing/table sideways scroll, no clipped words at 390/768/1280 (KaTeX displays at 390 and code blocks scroll: known shared follow-up). Label checker (stroke/fill over labels, overlap, outside, small, literals) on 37 SVGs and 268 driven states per width: 0 issues. Smallest label 12.0 px (the K subscript) at 390/32, others ≥ 14.6 px. Every control within one screen of its drawing (max span 0.94 screens at 390). Witness selects never clip. `find-jsx-comma-text.mjs`: no findings. No console errors.

### Remaining defects

Material:
1. **Run-on drawing labels in the four-input lab, every width.** `PacLabs.jsx:66`: the header labels "input 0 … input 3" are wider than a cell and sit edge to edge (measured gaps 0 / −0.3 / 0 px at 390, 0 at 768 and 1280), reading "input 0input 1input 2input 3" (`shots/zoom-390-world-head.png`). Fix: print only 0 1 2 3 over the cells with "input" once in the gutter, or size cells so labels keep a visible gap.
2. **Strip figure caption contradicts the drawing and the lab.** `PacLabs.jsx:306` says "Here neither strip holds an observation", but .35 and .65 lie on the strips' inner edges and the lab's readout for the same six points says "Left strip hit, right strip hit" (risk exactly ε = .1). Fix the caption (both closed strips are hit at their inner edges, so risk ≤ ε holds with equality) or make the two agree by convention.
3. **False stated statistic, §8.** jsx:317 "by n = 200 the whole bar sits an order of magnitude below the amber ε line": the 95th percentile is 0.0235 against ε = 0.1 (4.3×). Fix, e.g. "the whole bar sits several times below ε; the median is twelve times below".
4. **Revision word on outputs.** jsx:338 "The pinned versions are the ones the recorded results came from" and `PacFigures.jsx:621` caption "The recorded summary." Reword ("the versions that produced the results files", "Summary of the 1,000 draws at each n").

Minor:
- Key swatches differ from drawn marks: ERM sample risk keyed as a square, drawn as a violet ring; simulation "mean (diamond)" keyed as a dot; margin figure .55 keyed as a rose square, drawn as a rose ring.
- jsx:144 "That is the only way a bad rule survives" after a figure whose surviving wrong rule 0100 has risk exactly .25 = ε (not "bad" by the §3 definition, and the readout says 0 rules above .25). Say "a wrong rule".
- Strip lab extreme state (18 observations at .01–.19): tick labels stack into a 17-row staircase far from their marks; readable, but consider merging or capping label rows.
- `checked-results.json` (written by the downloadable program) keeps a `practice` block containing practice 2's radius (`k12_n800_delta002`) and keys for removed practices; the program also names its result dict `fixtures`. Not on the page; fix when the shared verifier follow-up regenerates the pins.
- The witness lab's aria-label says "Witness drawn in violet" (mathematical sense), so the correction's "no witness in rendered text" claim is not literally true.
- Shared, not blocking: KaTeX displays and code blocks scrolling at 390; stale `verify-pac-*` / `falsify-pac-guards` scripts.


## Corrections (closure round 2)

Fixer, 2026-12-02. Rebuilt into `dist-fix-pac`, served on 7033, checked with the 32 px Edge profile at 390, 768 and 1280. Evidence: `scratchpad/fix-pac/results-r2/` and `scratchpad/fix-pac/shots4-1280/`, `shots4-390/`; programme rerun in `scratchpad/fix-pac/rerun2/`.

Material:

1. **Four-input lab header run-on.** The cells are now headed 0 1 2 3 only, with "input" once in the gutter (`PacLabs.jsx`). Same-baseline label gaps were measured by `scratchpad/fix-pac/gaps.cjs` (`results-r2/gaps-*.txt`). The four-input drawing is not among the six tightest drawings at any width, so its gap is at least 23.9 px at 390, 20.4 px at 768 and 34.5 px at 1280. The smallest gap page-wide is 12.1 px, in the elimination grid at 390.
2. **Strip edge convention.** Both views use one convention: the strips are closed intervals, and an observation on an edge counts.
   - The figure caption now says .35 and .65 sit on the strips' inner edges, both strips are hit, and the risk equals ε exactly. It gives the bound min(1, 2(1 − ε/2)ⁿ) = 1 at n = 6 as the value before the sample was drawn.
   - The lab readout states the same convention beside "Left strip hit, right strip hit". It uses the same closed test, `from ≤ x ≤ to`.
3. **§8 statistic.** The sentence now reads: "by n = 200 the whole bar lies below the amber ε line: its 95th percentile, 0.0235, is about four times smaller than ε = .1, and its median, 0.0083, about twelve times smaller". The ratios are 4.25 and 12.07 from `pac-data.js`.
4. **"recorded".** Both instances are reworded: "The pinned versions are the ones that produced the results files" and "Summary of the 1,000 draws at each n. …". A rendered-text rescan finds no "recorded" (`results-r2/textscan.txt`).

Minor:

- **Key swatches.** The key now draws the same marks as the figures: a violet ring for sample risk (ERM), a blue diamond for the mean (simulation) and a rose ring for .55 (margin). `Key` in `PacShared.jsx` gained `ring` and `diamond` marks.
- **"wrong rule".** §3 now says "That is the only way a wrong rule survives".
- **Strip lab staircase.** Coordinate labels use at most three rows. A value with no room is left unlabelled on the drawing, and the readout now lists every observation.
- **`pac-calculations.py` changes.** The dict `fixtures` is renamed `checks`, and the stale `practice` block is removed. The packet and served copies are byte-identical.
  - I reran it for real here (Python 3.12.8): stdout is byte-identical to the previous run and to the shown output. `checked-results.json` differs only by the removed `practice` key, and the packet copy was replaced with the rerun file.
  - The LF pin ca8e444c… is replaced by 9b4a5577… in `pac-examples.js`, `scripts/verify-pac-examples.py` and `ATTRIBUTION.txt`. `pac-examples.js` holds no code string from the edited driver lines.
  - Two historical verifiers read the removed key and were not edited: `scripts/verify-pac-data.py` (lines 526–533, which rebuild the `practice` block) and `scripts/verify-pac-models.mjs` (lines 458 and 635–637, which read `recorded.practice.*`). Both will fail against the regenerated results until they are retired or updated.
- **Witness wording.** My round-1 claim of no "witness" in rendered text was too broad. The lab's aria-label still says "Witness drawn in violet", in its mathematical sense; the round-1 scan covered visible text only.
- **Leak check.** `practice-leak-check.cjs` now also drives the failure-probability lab (n = 0…24) and three draw streams of the four-input lab, and includes the P8 fitted interval [.2, .45] among its needles.

Checks on the final build: see the list appended below.
- Label/stroke/fill checker and the independent label checker on every SVG and every lab and figure control state: 0 issues and 0 console errors at 390, 768 and 1280 (`results-r2/labelcheck*-*.txt`).
- Grid sweep: 73 states per width, 0 issues (`results-r2/grid-*.txt`).
- Layout: no page overflow and no visible clipped words (`results-r2/textclip-*.json`); no select clips (`results-r2/selects.txt`); every lab and every figure with controls has a 0.02-screen drawing-to-controls gap (`results-r2/ctrlgap-*.txt`).
- Text and leaks: the leak check over 176,638 searched characters, including the four-input and failure-probability labs, finds no hits (`results-r2/leak.json`). The rendered-text scan finds no literals and no "recorded"; its remaining word matches are the subject word "evidence" and "Start another sample".
- `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: no findings.

## Closure recheck (2026-12-02)

Closure reviewer (independent). Build `dist-review61` on http://localhost:4796 (build started 18:28:54; every topic source, `PacLabs/PacFigures/PacShared.jsx`, `pac-examples.js`, `verify-pac-examples.py`, `ATTRIBUTION.txt` and `pac-calculations.py` are dated 18:06–18:07, so the page is current). Real 32 px default font (Edge persistent profile) at 390, 768 and 1280. Evidence: `scratchpad/closure/pac2/` (`check.cjs`, `run{390,768,1280}.out`, `check-*.json`, `states-*.txt`, `text-*.txt`, `textcontent-1280.txt`, `code-1280.txt`, `strip.cjs`/`strip.out`, `leak.py`/`leak.out`, `progcheck.py`, `run/` reruns, `shots/`).

**Verdict: ACCEPT.** All four round-1 closure defects and the minor items are closed; no regressions.

### Closure items

1. Four-input header: the row reads `input 0 1 2 3` with "input" in the gutter. Measured gaps (px) input→0, 0→1, 1→2, 2→3: 50.8 / 52.5 / 52.3 / 52.5 at 390; 83 / 96.3 / 96.3 / 96.3 at 768; 91.3 / 105.9 ×3 at 1280 (`strip.out`, `shots/*-world.png`).
2. Strip edge convention: the caption says the strips are closed, .35 and .65 sit on the inner edges, both strips are hit, and the risk equals ε exactly. The readout says the same, and the code tests `from ≤ x ≤ to`. Slider values are rounded with `toFixed`, so edge values are exact. I drove the lab through .35, .34, .36, .3, .29, .66, .64, .7, .71, .65, .5, .31 and .69 at every width. I also reset and added each of the 101 slider values 0…1 one at a time. Every readout's risk equals (min positive − .3) + (.7 − max positive), every hit flag matches the closed-interval rule, and "meets" holds whenever both strips are hit. All 3 × (14 + 101) states pass. The lab starts with .35 and .65, so an "empty" strip is not reachable there; the figure caption covers that case.
3. §8 statistic: from the rerun `checked-results.json`, n = 200 has quantiles 0.0019966 / 0.0082816 / 0.0235424 and 0 failures. Then ε/q95 = 4.248 and ε/median = 12.075, which match the stated 0.0235, 0.0083, "about four" and "about twelve". The figure table shows the same 0.0020 / 0.0083 / 0.0235.
4. Banned words: no "recorded", "original", "retained", "supplied", "historical", "projected", "author", "manuscript", "fixture", "inspected", "accepted" or "packet" in the rendered text, textContent, SVG text, code blocks or any driven lab state. `ATTRIBUTION.txt` is also clean. "recorded" remains only in source comments and in the `question` fields of the two download-only entries in `pac-examples.js`, which are not rendered (checked: neither question text appears on the page). "Witness drawn in violet" in the witness lab's aria-label uses the mathematical sense, as already noted.

Minor items:
- Key swatches: the ERM key shows a violet ring for sample risk, the simulation key a blue diamond for the mean, and the margin key a rose ring for .55. Each matches its drawn marks at 1280 and 390 (`shots/*-key-*.png`).
- §3 now says "That is the only way a wrong rule survives".
- Label cap: I packed 18 observations near the left end (.01–.18), the right end (.82–.99) and the middle (.40–.57). The drawing uses exactly 3 label rows at every width, unlabelled values are listed in the readout (24 observations), and the label checker reports 0 issues (`shots/*-strip-crowd-*.png`).
- Leak check: the fixer's `practice-leak-check.cjs` now drives all four labs and includes the [.2, .45] needle. My own scan (`leak.py`) also finds no practice answer or setup phrase in the body or in any driven state. The remaining matches are false positives: a DOI fragment, rule-chip bit runs, the general "lookup table", 1.668971/1.686388, and strip coordinates .18/.19 that are observations, not the P8 answer. The fixed target [.3, .7] and the starting points .35/.65 keep risk ≤ .1, so P8's .15/.11/[.2, .45] cannot be reached.

### Programme

- `pac-calculations.py`: the diff against HEAD is the docstring rewording, the rename `fixtures` → `checks` and the removal of the `practice` block. Nothing else changed.
- Rerun here (Python 3.12.8): stdout is byte-identical to the round-1 run and to the `expected` string in `pac-examples.js` (plus the final newline). The rerun `checked-results.json` is byte-identical to the packet copy, and its only difference from the round-1 file is the removed `practice` key; all 11 other keys are equal. `banknote-learning-curves.py` stdout and JSON are identical, and the curve output is shown verbatim on the page.
- LF SHA-256 9b4a5577…e48e appears in `pac-examples.js`, `scripts/verify-pac-examples.py` and `ATTRIBUTION.txt`.
- The served file (HTTP from 4796), `public/`, `dist-review61/` and the packet copy are byte-identical.

### Regression pass (390 / 768 / 1280, 32 px)

- No page overflow, no drawing or table scrolling sideways, no clipped visible words. KaTeX displays at 390 and code blocks scroll: known shared follow-up. The only element overflows are the visually hidden lab kicker/title (`nt-lab-label`).
- Label checker (small text, outside, overlap, stroke or fill over a label, literals, raw TeX): 0 issues on 37 SVGs and on 268 driven states per width. The states cover the two-levels, elimination, band and curves figure controls; four-input 4 streams × 25 draws; failure probability n = 0…24; witness 48 combinations; and strip slider 0…1 in 0.05 steps, plus quarter adds, dense near-edge adds and 18 negatives. The single-add sweep in steps of 0.01 also passes.
- Smallest label is 12.0 px, the K subscript at 390; every other label is ≥ 14.6 px. Every control is within one screen of its drawing (largest span 0.94 screens, curves at 390). No select clips. No console errors.
- `find-jsx-comma-text.mjs`: no findings. The JSX tag line-break scan (`runon.py`) has no tag findings, and its "expr then word" hits are attribute lines. The rendered-text run-on scan finds only code and hash fragments.
- Practice section text is unchanged since round 1, so the round-1 recompute stands. The diff against round 1 changes only the four closure items and the strip readout.

### Remaining (not blocking)

- Shared follow-up: `scripts/verify-pac-data.py` and `verify-pac-models.mjs` read the removed `practice` block, and the older `verify-pac-*` / `falsify-pac-guards` scripts are stale. KaTeX displays and code blocks scroll at 390.
