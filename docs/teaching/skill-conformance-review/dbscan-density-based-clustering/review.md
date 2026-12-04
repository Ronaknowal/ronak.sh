# DBSCAN & Density-Based Clustering — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/dbscan-density-based-clustering.jsx`;
- `src/learn/components/lesson-labs/dbscan-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

The lesson is very deep and its arithmetic is sound. It has 20 sections and 62 figures (D01–D62, 147 SVGs). It covers:
- closed self-counting rosters, core/border/noise roles, directed reachability and the shared-border order effect;
- a query-on-demand implementation, the core radius c_m and the sorted fourth-neighbour curve;
- unit versus metric changes, including Haversine and train-only standardization;
- an Iris report with coverage and populations, and the incompatible-interval proof;
- OPTICS as an indexed heap, cut extraction and the border exception, and corrected ξ extraction with predecessor correction;
- mutual reachability, the MST threshold proof and Prim, equal-event DSU, condensation, EOM, strengths and GLOSH;
- full DBCV with its convention differences, then weights, sparse graphs, halos and frozen queries.

Every number I recomputed agrees (`scratchpad/review/cml14/db/check.py`):
- √.8125 = .901388 and √2.125 = 1.457738;
- Haversine 2° = .0349066 rad = 222.39016 km;
- ring chords .517638 / .522934;
- DBCV left cores 370/139, 390/161, 270/37, 25974/1529;
- DBCV at s = 12: separator √130, V = .763076 / .635723, global .621688, conditional .699399;
- s = 6: global .366409. s = 2: −.041276. The equality point is s = 3.872406;
- practice A, B, I and P by hand;
- practice O (s = 3): global .052834, conditional .059438.

The problems are presentation, process language, practice leakage and the closure-bar items.

Evidence: http://localhost:4798/learn/topic/dbscan-density-based-clustering, a production build of the current source. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 1280×900, 768×1024 and 390×844. Scripts and outputs are in `scratchpad/review/cml14/` (`db/`).
- **`capture2.cjs`:** reports in `db/cap/report-<w>.json`, with figure screenshots and contact sheets `db/sheet390-*.png` and `db/s1280-*.png`. I looked at all 390 sheets and three 1280 sheets.
- **`ctrlgap.cjs`:** `control-gap-390.txt` and `control-gap-1280.txt` in this folder.
- **`sweep.cjs`:** 34 labs and 312 states at 390, including every select option and both ends of every number/range (`db/sweep/sweep-390.jsonl`).
- **`runon.py`:** output in `db/runon.txt`.
- **`errwhere.cjs`:** console errors while scrolling at 390 and 320.
- **Not counted (shared follow-ups):** NeuralTable 14 px inline code, MathBlock display equations scrolling at 390 (18 of them), and the LessonTable 40rem threshold.

## Material findings
1. [E] Topic tables scroll sideways at every width. The topic's own `Table` (`DbscanDrawingPrimitives.jsx:150`, `.db-scroll`) scrolls in:
   - 41 places at 1280;
   - 47 at 768;
   - 61 at 390.

   Examples at 1280:
   - "Selected software conventions are different calculations": 2026/745 px;
   - "Actual carried selected-owner departure …": 1496/745;
   - "Actual bottom-up comparison …": 1403/745;
   - "Inclusive intervals, then nonoverlapping …": 1292/745;
   - "Authoritative arrays and query counters" (D05/D09): 1028/745.

   The trail position table (ten IDs × positions, a NeuralTable in §1) is 1100 px wide at every width. This breaks the closure bar.

   Fix: let cells wrap, or transpose/split the wide tables, and use per-row cards below about 40em.
2. [C/E] Lab controls are more than one screen away from the drawing they change. I measured from the top of the nearest drawing above the control to the control (`control-gap-*.txt`). It exceeds one viewport in 24 of 34 labs at 1280 and 26 at 390. The worst at 390:

   | Lab | Control | Screens | Gap below drawing |
   | --- | --- | --- | --- |
   | D17 | Iris radius select | 7.95 | — |
   | D05 | trace Step | 4.18 | 2092 px, with the roster/queue/state tables between |
   | D10 | rank m | 3.56 | — |
   | D09 | on-demand Step | 3.47 | 1492 px |
   | D32 | ξ | 3.02 | — |
   | D11 | ε | 2.45 | — |
   | D57 | halo Step | 2.4 | — |
   | D29 | ξ trace Step | 2.38 | — |
   | D12 | ε | 2.1 | — |

   At 1280 the trail is drawn as a tall vertical ruler, so even simple labs such as D07 and D14 need 1.7 screens.

   Fix: put controls directly under the drawing and move the state tables below the controls. Give the trail a horizontal, short layout at desktop. For D17, draw the 150 IDs as a compact grid or a scatter rather than a two-column list.
3. [E] At 390 several core drawings shrink to fit, and their labels pile up.
   - The two 24-point ring figures (§1) have 42 and 46 label–label overlaps each. I0…O11 form an unreadable clump in a disk about a quarter of the column wide. See `ring-labels-clump-390-32px.png`.
   - The ring comparison in §8 has the same problem.
   - The P/Q/R/S/T disk: S and P overlap.
   - The B→I predecessor counterexample (§11): "DH" and "GG" are merged.
   - Condensed trees (§14–15): "ABC: 3DEFG: 4", "C Droot: 3" and "DDEFG: 3". See `condensed-tree-labels-collide-390-32px.png`.
   - The OPTICS distance axis: "0" and "10.6" overlap in the bar header.
   - Rank figures: "5 le0gth units".
   - Count bars: "m = 4" sits on the bar value "4".

   The scan also finds trail ID labels overlapping their neighbours at all widths (A|B, B|C, C|D, E|F, F|G, G|H in every trail drawing).

   Fix: recompose the rings and clouds for narrow columns with a larger plot, IDs on hover/focus plus a key table, or every third ID. Stagger the tree branch labels.
4. [E] SVG text is clipped at the drawing edge, because body overflow is hidden. At 390, 20 labs have text running outside the figure root. Cut text includes:
   - "Both links pass at equa…" and "Symmetric mutual edg…";
   - "I excluded from core-o…";
   - "[0, 6] overlap: skippe…";
   - "Root birth 0; root exclu…" and "width = live co…";
   - "Sorted IDs; fixed leng…";
   - "ocess → release → reu…";
   - "Closed [-2.75, …";
   - "Direct expansion: b attaches a" (D27);
   - "edge #10 → closing ∞: ↑" (D29/D32);
   - "Conditional; assigned n=8" (D53);
   - "Retained centre assignment".

   Fix: wrap these as HTML captions under the SVG, or size the text to the measured width.
5. [E] About 150 letter/digit run-ons come from missing spaces in learner text. They are in the source strings, for example `DbscanObservedFigures.jsx:51/56/69/110`, `DbscanSupportFigures.jsx:17/26`, and topic lines 269 and 297. Examples (full list in `runon.txt`):
   - "the common0–5 ruler", "radius stays1", "Self-inclusive rank4", "including self0", "by6371 km";
   - "Observed row0", "Species0", "ARI is1", "93 core rows,23 border", "minimum,138 are core,8 … assigned:146/150";
   - "The89 removed IDs", "these61", "declared150-row", "assigns61 of150", "all150", "minimum5";
   - "CC BY4.0", "including−1";
   - "has12 radius1 points and36 radius3", "is2", "ARI1";
   - "at3,6,9", "to9 … to8 … to7", "input ID1", "at(0,0)", "is8 … is10×.8";
   - "width is7 … to6", "strength.5", "approximately.763076", "Coverage is8/9", "weights1/−1/1 at radius.6/minimum2";
   - "labels0/0/−1", "count3 … minimum4", "Held-out(.1,.1) … and(9,9)";
   - "is4.9/3.1/1.5/.2";
   - "from 3 to7", "changes predecessor toU", "R1 remains".

   Fix: correct every string, then add a rendered-text check for `[a-z]\d` and `[a-z][.,(−]\d`.
6. [B] Revision, process and provenance wording reaches learners throughout. Examples:
   - "Retained original expected output:", "Recorded output for this new program:", "Original recorded stream:", "Output of the new reader of retained records";
   - "Actual once-executed output of this exact new source:", "Retained original expected output, preserved without a new execution";
   - "Recorded output of the preserved preceding source version; the focused current function checks are described in setup.md";
   - "Actual once-executed output of this unchanged template source with the helper versions identified in its execution receipt";
   - "The old output did not retain a full predecessor vector";
   - "Keep this file standalone: its original demonstration is top-level";
   - "The new toy calculation in section 6";
   - "the original controlled comparison; no fit ran for this display";
   - "Its demonstration was not run again";
   - "“Section 8” still names the incompatible-density example";
   - "Original code/expected pairs are preserved as original evidence";
   - "The video was not watched for this lesson";
   - "Full bodies were not accessible in the retained research";
   - "Supplied ring membership and neighbour links; this picture does not assert an executed density predicate";
   - "It was not executed in the present instructional environment".

   This is failure mode 12 and is against the closure bar.

   Fix: describe the subject instead. For example, "Output" / "Expected output (scikit-learn 1.9.1)", and "a constructed example" instead of "supplied/new/original". Remove execution-history and research-access notes from learner text. Keep provenance in SETUP.md.
7. [D] Practice answers are already on the page (failure modes 16 and 15):
   - **G** is answered in §7: m = 10 assigned-only ARI 1, 61/150 assigned, all-row .279191; m = 5 at .442099/.630934. It also appears in the `iris_density_analysis.py` output.
   - **K's** complete answer (raw cm features, ε = .5/m = 5): 117 core, 16 border, 17 noise, .886667, .735356, .520619, .607274. It is printed in the same §7 output.
   - **J** (10¹⁰ entries, 80 billion bytes): §19 says "At n=100,000, that is 10000000000 entries and 80000000000 eight-byte index bytes".
   - **M1** is printed by `optics_xi_extraction.py`: "M1 xi 0.2 size 7 intervals [(0, 8)] input labels [0, …]".
   - **M2** is printed there too: "M2 xi 0.8 size 4 intervals [(7, 10), (0, 10)] input labels [-1, -1, 0, -1, 0, …]".
   - **N's** total is printed: "N size2 areas [7.0, …" and §15's "the changed transfer total 24".
   - **O** is reachable in the D53 translation lab (s = 2–12, step .01). At s = 3 the lab prints separator √13, both signed scores, global .052834 and conditional .059438.
   - **F** is reachable in the D20 spacing lab: δ = .25 is in range, and the solution itself says "Set spacing 0.25 in the interval lab". §8's text states the general rule ε ≥ δ and ε < .375.
   - **C and L** repeat the body's own D→I→E and frozen-versus-refit statements.

   Fix:
   - Change G, J and K to different collections, sizes or settings.
   - Drop the M1/M2/N rows from the printed programme output, or change those tasks' operands.
   - Exclude s = 3 from the lab, or change O to a different translation and vertical offset.
   - Change F's spacing and starting position so the lab cannot reproduce it.
8. [D] Practice solutions cite lab features that do not exist:
   - **G:** "the Iris lab's snapshot comparison reports, on the 61 rows both settings retain, species agreement of about 0.848…". The Iris lab (D17) is a four-option select of saved standardized ε values. It has no snapshots and no common-row comparison.
   - **K:** "the Iris lab reproduces these when you switch to raw features". There is no raw-feature option.
   - **E:** "The metric lab reproduces both cases". The metric lab (D13) scales one coordinate of p/q. It has no five-row corner fixture and no radius change.

   The blueprint's interaction promise ("save comparison snapshots on common rows") is also unmet.

   Fix: either build the representation/snapshot comparison, or rewrite the solutions to use what is on the page.
9. [B/E] Internal figure IDs reach assistive technology. Every figure's accessible name is "D01 mechanism" … "D62 mechanism" (`DbscanDrawingPrimitives.jsx:12`). The practice intro also points to "Program 3" and "Section 8", labels that appear nowhere else on the page.

   Fix: use the figure's question or caption as its accessible name, and refer to programs by file name.

## Diagram and illustration gaps
1. **The fourth-neighbour (c₄) curve on real data.** It is currently drawn only for the ten-row trail, while outcome 3 and practice K ask the learner to "justify it from its neighbour-distance plot". The Iris section has no such plot. Proposed drawing in §7, beside the Iris report:
   - the sorted self-inclusive c₅ values for the 150 standardized rows;
   - horizontal cut lines at the four saved ε (.3/.5/.8/1);
   - the count of rows below each cut;
   - the noise IDs at ε = .8 (41/109/117/131) marked on the curve.
2. **A reachability plot of the Iris (multi-density) data.** OPTICS is currently shown only on constructed rows. Proposed drawing in §9/§10 (minor if the first gap is closed):
   - the actual Iris ordering with reachability bars coloured by the saved ε = .5 labels;
   - the ε = .5 cut drawn across, so the learner sees the method on the measured data the report uses.

## Minor findings
1. Console errors: `<rect> attribute width: A negative value` appears at 320 px (20 errors while scrolling), and thousands of times during element screenshots at 390. Some drawing computes widths from a padded measurement without clamping. Clamp to ≥ 0.
2. In §1, the "x = 0 | x axis" and "y = 0 | y axis" boxes overlap their axis captions at every width, and the axis lines pass through "x axis" and "y axis".
3. All 18 number inputs are bounded (min/max present); none is unbounded. Invalid typed values show an inline error and keep the last drawing.

## Verified clean
- Computed html font size is 32px at all three layouts, and there is no page-level horizontal overflow (scrollWidth equals clientWidth at 1280/768/390).
- No raw `_`/`^`/TeX in learner text; the "undefined/NaN/Infinity" hits are intended prose.
- The lab sweep: no literal undefined/NaN/null in any reached state, and no page errors.
- `node scripts/find-jsx-comma-text.mjs` on the topic and all 11 `dbscan-reading-flow` files: clean.
- Colour: blue/rose group hues, amber selection outline, and ● core / ○ border / × noise glyphs are declared once and kept across the trail, Iris and DBCV drawings. There is no green/olive decoration.
- Code blocks load. Displayed code matches downloads in the file index (spot-checked `dbscan_iris.py`).


## Corrections

Fixer: topic author, 2026-12-01. Checked on a fresh build (`dist-fix-dbscan`, port 7013) in Edge with a real 32 px default font (computed `html` 32px) at 390×844, 768×1024 and 1280×900. Evidence in this folder: `browser-check.json` (layout audit, per-control diff, lab sweeps, closure checks), `practice-compute.py` (recomputes every changed practice answer against scikit-learn) and `practice-check.py` (leak scan of the rendered page and every public program/output file).

Most changes sit in the topic's own drawing kit (`DbscanDrawingPrimitives.jsx`, `dbscan-reader.css`):
- `Figure` now renders drawing → controls → live readout (figcaption), and puts tables, strips and notes in an `after` block below.
- `Table` wraps cells and falls back to one labelled card per row when it still does not fit (measured with a ResizeObserver); tables longer than 14 rows show the first 12, a row count and a show-all button. `CellStrip` is bounded the same way.
- `LineDots`/`Trail` draw every ruler horizontally at all widths: points on one axis, ties stacked, labels spread along one row with slanted leaders (an optional second line carries counts), ticks underneath. The old tall vertical ruler is gone.
- `Plane` places point labels so they avoid other labels, points, drawn lines and the drawing edge; optional labels (rings) are dropped rather than piled.
- SVG text is .8rem (labels .75rem): 24 px at a 32 px root, 12 px at 16 px.

### Material findings
1. **Scrolling tables.** Every topic table, including the former NeuralTable trail table and file index, is the new wrapping/card `Table`. Audit at 390, 768 and 1280: no table, drawing or array is wider than its column; document scrollWidth equals the viewport.
2. **Controls far from drawings.** All 34 original labs plus the three new ones were recomposed so the changed drawings sit directly above their controls and tables follow the readout. Specific redesigns: the Iris grid is a 10×15 (narrow) or 15×10 grid of role glyphs (D17, D18); the rank strips are two distance rulers (D10); the reachability plot is a compact horizontal bar chart at every width; the condensed tree uses 2.4rem per λ unit; D33, D34, D35, D55 and D57 were redrawn compactly; legends moved above drawings. The trace stepper (D05/D09) sits directly under its trail. The §1 trail selector became its own lab (D63) after the trail is introduced, and the three height strips moved to their own lab (D65) in the subsection that explains them. Per-control markup diff (`ctrldiff`): every one of 38 controls changes a drawing, and the farthest changed drawing's top is at most 0.91 screens above the control at 390 and 0.83 at 1280 (D05's first Step changes only the queue strips; later steps change the trail). Reviewer-style nearest-drawing gap: max 0.94 (390), 0.67 (768), 0.77 (1280).
3. **Label pile-ups at 390.** Rings: optional, line-aware labels (D02 keeps every third inner ID and most outer IDs; D21 labels 0, 1, 12, 13 and a few others; the tables list all). Disk, predecessor and validity planes use the placement above. Condensed trees put branch names inside rectangles only when they fit and print exits under the departing column, so "ABC: 3DEFG: 4"-type collisions cannot occur. OPTICS axis values sit in the margin; count bars print IDs and counts in rows under the bars and the m label in the left margin. Smallest SVG label: 24.0 px at all three widths; no label–label overlap, no stroke through a label and no dot on a label in any default state (audit) or any of the 319 (390) and 299 (768) swept lab states.
4. **Clipped SVG text.** Sentence-length SVG text moved to HTML notes or readouts; remaining labels are clamped inside the drawing. Audit: no text outside its SVG or off screen at any width; closure `boxedge` reports no text crossing box edges.
5. **Run-ons.** All listed strings were corrected in the prose, captions, readouts and SVG labels ("ARI is 1", "CC BY 4.0", "including −1", "at 3, 6, 9 and 10", "B at (0,0)" …). The rendered-text scan now finds only tokens inside program output (`size4`, `Row0`, `minimum5`) and hyphenated math (`n − 1` style was used in prose).
6. **Process/provenance wording.** All output labels are now "Output:". Removed "retained/original/preserved/once-executed/preceding source version/new program/not watched/not accessible/not executed" phrasing from learner text and replaced it with descriptions of the subject. To make "Output:" honest, every program in `programs/` and `original-programs/` was rerun (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2); all 22 outputs matched the stored text byte for byte apart from a final newline. The resources section states this once; `SETUP.md` keeps the provenance detail.
7. **Practice leaks.** New numbers and new objects/contexts, answers recomputed in `practice-compute.py`:
   - C: nine river gauging stations at exact half-kilometre positions (shared border T).
   - F: buoys with dense spacing .25, a dense gap .75 and diffuse spacing .5; answer [0.5, 0.75). The spacing lab fixes the dense gap at .375, so it cannot reproduce this.
   - G: twelve birds with two given labelings; coverage, assigned-only and all-row ARI, and the common-ID comparison (no Iris numbers).
   - J: 30,000 rows with 12-byte entries: 9 × 10⁸ entries, 1.08 × 10¹⁰ bytes.
   - K: raw-centimetre Iris at ε = 0.4 cm, m = 4 (4 groups, 104 core, 21 border, 25 noise, ARI .684/.889), justified by a fourth-neighbour curve the learner draws; no page or output shows this setting.
   - L: a new frozen catalogue with two readings (one ambiguous lookup that merges on refit, one that agrees).
   - M1: a new nine-point configuration (P–X) at ξ = .25, size 7, with the uncorrected trap.
   - M2: a new eleven-pallet aisle graph at ξ = .5, size 4.
   - N: a new chain tree P–V at minimum 2 versus 3 (totals 30 and 24).
   - O: a geometry where F's core, not the raw C–F length, sets the separation (≈ 2.945, global ≈ −0.092). The translation lab's separation never falls below √10, so it cannot reach this.
   - The M1, M2 and N comparison rows were removed from `optics_xi_extraction.py` and `density_hierarchy.py`, which were rerun.
   - `practice-check.py`: the only phrase hits outside practice are benign: the trail coordinates in the standalone programs ("1.5, 1.75"), the word "catalogue", and F's all-points core 2.945 in the D47 core table, which the task needs as given data.
8. **Solutions citing missing lab features.** G, K and E no longer mention any lab; K points to the §7 curve as a model for the curve the learner draws.
9. **Accessible names.** Each figure is named by what it shows (a name table in the primitives). The practice intro no longer says "Program 3" or "Section 8".

### Diagram gaps
1. **Fifth-neighbour curve on the real Iris data: done (D64).** It sits in §7 after the saved-report paragraph, with a lead question and a walk-through. It plots the sorted self-inclusive fifth-neighbour distances of the 150 standardized rows, the four saved radii as dashed lines (ε = .8 amber), filled dots for rows core at .8, and the four noise rows 41, 109, 117, 131 as labelled crosses. A table gives the counts at or below each radius: 19, 93, 138 and 142, matching the saved core counts. The walk-through explains the 8 border rows above the .8 line (ID 15 is above ID 109 yet assigned). The same section's D16 now shows the actual standardizer state (four means and population scales computed from the 150 rows; checked against `StandardScaler`).
2. **Iris reachability plot: not done.** The review rated it minor once gap 1 is closed. Adding it would need a browser OPTICS run on 150 rows and another tall drawing in §9–10; left as a possible later addition.

### Minor findings
1. Negative rect widths: all computed widths go through `nonNegative`; no console errors at 390, 768 or 1280 or during the sweeps.
2. §1 axis boxes: the overlapping "x = 0 / x axis" mini-drawing was removed; the five rows are a cell strip and the plane carries the geometry.
3. Bounded number inputs: unchanged. The slider now sits above its number field so the drawing-to-control distance is shorter.
4. Raw subscripts in prose (x_p, c_m, λ_birth, λ_exit, λ_ref, I_C, I_D) now render as real subscripts or plain words.

### Checks run
- `node scripts/find-jsx-comma-text.mjs` on the topic and all 11 lab files: clean.
- Closure `wordbreak`: only breaks at existing hyphens ("non-steep", "fourth-neighbour" …). `boxedge`: clean. `arrowtext`: no stroke through any text at 1280, 390 or 768 in any button state (an earlier run caught one key label in Prim's drawing; it was moved below the line).
- Lab sweeps (every select option, both ends of every range, Step to the end): 35 labs, 319 states at 390 and 299 at 768, no issues and no console errors.

### Still open
- Shared follow-ups, unchanged: MathBlock display equations scroll inside their own box at 390. NeuralTable is no longer used by this topic.
- Iris reachability plot (diagram gap 2), as above.
- D05's first Step changes only the HTML queue strips, not the drawing.

## Closure

Independent closure review, 2026-12-01. I am neither the original reviewer nor the fixer. Production build dist-review20 on http://localhost:4799 (built 20:25; the last source edit was 00:25 the same day). Edge used a real 32 px default font (computed `html` 32px) at 1280, 768 and 390. Scratch is in `scratchpad/closure/db/` and `scratchpad/closure/cl4/db/`.

Evidence in this folder:
- `closure-control-diff-390.txt` and `closure-control-diff-1280.txt`, from `ctrldiffg.cjs`: each control is operated, every `.db-canvas` drawing's markup is diffed, and the distance to the nearest changed drawing is measured.
- `closure-d64-fifth-neighbour-curve-1280.png`.

**Verdict: ACCEPT.** Every material finding and diagram gap 1 is closed. The two open items are accepted as recorded. Minor items are listed below.

### Section bar
- **No scrolling.** No topic drawing or table scrolls at any width. The only scrollers are the shared KaTeX displays (18 at 390, 4 at 768 and 1280) and code `pre` blocks. Document width equals the viewport at all three widths.
- **Controls within one screen.** I operated all 109 controls at 390 and at 1280. None is more than one screen from the drawing it changes. The largest gaps are 494 px at 390 (Reset, duplicate-rows lab) and 293 px at 1280 (frozen-reference query).
  - 26 controls registered as changing no drawing, and I followed each one up:
    - **Reset buttons** pressed when their lab was already in its default state.
    - **Number fields.** The tool typed out-of-range halved values. `numtest.cjs` then typed each of the 18 number fields' max or min and pressed Enter, and every one changed its figure's drawing.
    - **D05's first Step.** This is the recorded open item.
- **No clipped text.** `textclip.cjs` at 390 and 1280, with every disclosure open, found 0 clipped words (body overflow is hidden). `pagescroll.cjs` at 390 found no element past the column.
- **No run-ons.** `runon.py` on the rendered text found 18 hits, all in programme output (`size4`, `scale1 1.414…`) or hyphenated math phrases ("radius-1 disk", "s−1", "3(x−3)"). None are learner-prose run-ons.
- **No revision wording.**
  - "Output:" labels all 22 programmes, and no "retained original expected output", "once-executed", "preserved preceding source" or "not watched/accessible" wording remains.
  - The remaining uses of "original", "supplied", "retained" and "unchanged" are in subject sense: original IDs or rows after weighting, the supplied tree/edges a lab takes as input, retained IDs/populations, unchanged geometry. I accept these.
  - The `original-programs/` folder name does not appear in rendered text.
- **No practice leaks.** `practice-check.py` on the rendered text reports only three hits outside practice: F's 1.5/1.75 trail coordinates in programmes, the word "catalogue", and F's 2.945. That 2.945 is D47's all-points core value, which O (not F) needs as given data. It is a stated input, not an answer: O asks for the separation and DBCV that follow from it. Its separation, 2.945464, is below the translation lab's minimum √10, so the lab cannot reach O.
- **No text outlines standing in for drawings.** The 390 contact sheets show real drawings: the role-glyph grid, the rulers, the rings, the condensed-tree rectangles, the reachability bars and the height strips.
- **Labels.** `minfont3` at 390: the smallest label is 24.0 px. No console errors at any width.

### Specific checks
- **Drawing kit.**
  - Tables wrap, or turn into cards, and show a 12-row excerpt with show-all.
  - Rulers are horizontal at every width, with slanted leaders where labels crowd (the D63 trail split, for example).
  - SVG text is .75–.8 rem.
- **Recomposed labs.**
  - The Iris role grid (D17/D18) is a 10 × 15 glyph grid with row ticks.
  - The reachability plots are compact horizontal bar charts with ID rows underneath.
  - Condensed trees are dashed rectangles with births and exits on a λ axis, with no pile-ups.
  - D10 shows two distance rulers. D33–35, D55 and D57 render compactly at 390.
  - At 390 the rings label every outer ID and keep every third inner ID.
  - The capture's four "line-through" flags at 390 (labels "7" and "3") are gridline/bar-edge contacts in the reachability drawings, not data strokes through text.
- **New labs.** D63 is the trail selector, D64 the Iris fifth-neighbour curve, and D65 the height strips. All render and respond.
- **D64 (spot-checked with scikit-learn 1.7.2).** On standardized Iris with self-inclusive fifth-neighbour distances, the counts at or below .3/.5/.8/1 are 19/93/138/142. DBSCAN(ε = .8, m = 5) gives exactly noise rows 41, 109, 117 and 131 and 138 core rows. All match the page.
- **Practice.**
  - `practice-compute.py` runs.
  - I recomputed K independently: raw cm, ε = .4, m = 4 gives 4 groups, 104 core, 21 border and 25 noise, with ARI .684108 over all rows and .888983 over assigned rows.
  - J: 30,000² = 9 × 10⁸ entries, × 12 bytes = 1.08 × 10¹⁰.
  - N's totals of 30 and 24 and O's global −.0924 match `practice-compute.py`.
  - F's 2.945 shown as given data in D47: judged acceptable (see above).
- **Programs (spot-checked).** I copied `programs/` to scratch and reran `optics_xi_extraction.py` and `density_hierarchy.py`. Both outputs are identical to the stored `.stdout.txt` apart from CR. Neither contains M1, M2 or N rows any more.
- **Accessible names.** Figures are named by content ("Trail roles at radius 1 and minimum 4", "Roles of all 150 Iris rows at four saved…"), and no D-ID remains.
- **JSX.** `find-jsx-comma-text.mjs` reports nothing.

### Open items judged
- **Iris reachability plot (diagram gap 2): accepted as not drawn.** The original review rated it minor once gap 1 was closed, and D64 now gives the real-data density picture for §7.
- **D05's first Step changes only the HTML queue strips: accepted.** Those strips are part of the same figure, directly above the controls, and every later Step changes the trail drawing.

### Remaining — minor
1. **Garbled accessible names.** A few figure names are built from an empty unit and read oddly: "Coordinate ruler in Labels show representatives…", "Coordinate ruler in The diamond q is…" and "Coordinate ruler in Converted length…". Fill in the unit or drop "in".
2. **D64's dashed radius lines are unlabelled in the drawing.** These are .3, .5, .8 (amber) and 1. The noise labels "41" and "117" sit well left of their crosses, aligned only by height (`closure-d64-fifth-neighbour-curve-1280.png`). Label the four cuts at the right edge and move the ID labels next to their crosses.
3. **Shared follow-up.** MathBlock equations still scroll inside their own box at 390.

### Corrections (closure minors)

Fixer: topic author, 2026-12-01. Rebuilt to `dist-fix-dbscan` on port 7013 and checked with a real 32 px default font.

1. **Coordinate-ruler names.** `Trail` now takes a separate `note` for explanatory text; `unit` only ever holds a unit. The three callers that passed sentences as units (D55 twice, D58) now pass them as notes. The name reads "Coordinate ruler in length units (the diamond q is the query; circles are the frozen reference); selected q, …". D14's unit is "converted length units". Scan of all 193 figure and drawing names at 1280: every figure has a name, no name is empty, and every "Coordinate ruler in …" name is followed by a unit.
2. **D64 labels.**
   - The four dashed radius lines are labelled in the drawing (amber for ε = 0.8). Each label is placed away from the curve: ε = 0.3 at the right, under its line; ε = 0.5 and ε = 0.8 at the left, above their lines; ε = 1 above its line at 45% of the width.
   - The noise labels are stacked beside their crosses, at the crosses' x: 131 just above its cross, then 117 and 41 each level with or just under their own cross, then 109.
   - The note under the drawing now refers to the in-drawing labels.
   - The layout audit (text overlap, text outside the drawing, strokes through text, dots on text) is clean for D64 and for every other figure at 390, 768 and 1280. The smallest label is 24 px.
   - Screenshots were inspected at all three widths.

Ledger proposal hashes refreshed.

### Closure recheck (minors), 2026-12-01

Independent recheck; I did not write the fixes. Production build dist-review24 on http://localhost:4796 (built 21:11; the last source edit, `DbscanObservedFigures.jsx`, was 21:05). Edge with its own profile and a real 32 px default font (computed `html` 32px) at 1280, 768 and 390. Scratch is in `scratchpad/closure/db2/` (`check.cjs`, `zoom.cjs`, `result.json`, `names.txt`).

**Verdict: ACCEPT.** Both closure minors are closed, and I found no regression.

1. **Accessible names: closed.** I dumped all 376 `aria-label` values (193 distinct). Every "Coordinate ruler in …" name is followed by a unit: "length units" or, for D14, "converted length units". Explanatory text now sits in parentheses after the unit, for example D55 "(labels show representative·weighted sum)" and "(labels show ID·signed sum)", and D58 "(the diamond q is the query; circles are the frozen reference)". No name is empty, and none contains undefined, null, NaN, empty parentheses or doubled separators. Every figure is named.
2. **D64: closed.**
   - The four dashed lines carry "ε = 0.3", "ε = 0.5", "ε = 0.8" (amber) and "ε = 1" inside the drawing at all three widths.
   - An automated box test (lines, dots and crosses against text boxes, text overlap, text outside the SVG) is clean at 1280 and 768.
   - At 390 it flagged one contact: the ε = 1 line, at 171 px, against the top of the "ε = 0.8" text box (168–199). That box includes the empty ascent above the glyphs. The baseline is 192, so the digits start about 4 px below the line. The 3× zoom (`closure-recheck-d64-390.png`) confirms no stroke touches the glyphs.
   - The noise labels 131, 117, 41 and 109 are stacked just left of their crosses, in the same top-to-bottom order. Each label's nearest cross is its own.
   - At 390, 131 sits about 18 px above its cross and 41 about 15 px below its cross, while 117 is level with its cross. It still reads unambiguously.
   - Labels are 24 px at every width.
   - Screenshots: `closure-recheck-d64-390.png` and `closure-recheck-d64-1280.png`.
3. **Regressions: none.**
   - Document width equals the viewport at 1280, 768 and 390.
   - The only horizontal scrollers are code `pre` blocks and the shared `neural-equation` math boxes. That is the recorded shared follow-up, not a topic defect. No topic drawing or table scrolls.
   - There are no console errors or page errors at any width.

Remaining: none for this topic. The shared MathBlock follow-up stands as recorded.
