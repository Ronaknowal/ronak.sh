# Clustering Evaluation & Validation: Silhouette, ARI, NMI — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree (the topic files are unmodified in the working tree):
- `src/learn/data/topics/clustering-evaluation-validation-silhouette-ari-nmi.jsx`;
- `src/learn/components/lesson-labs/clustering-evaluation-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

The lesson opens on a real decision. Iris k=2 has the cleaner silhouette (.681 versus .553) and k=3 has the better species ARI (.540 versus .730). It then builds each measure from its objects:
- a specimen and its measured row;
- the hard-partition and ID-alignment contract;
- silhouette as the own-group mean against the closest whole foreign group mean, traced on six points with the near-point counterexample;
- scale invariance;
- ARI from the pair board and contingency cells with the fixed-margin null;
- entropy, MI, NMI conventions and AMI with the exact hypergeometric expectation;
- purity, homogeneity/completeness and Fowlkes–Mallows;
- the real Iris rescoring under four rulers;
- rejection coverage;
- stability with co-assignment support;
- gap/reference distributions, cophenetic fidelity, chunked and subset silhouettes;
- a frozen fit/select/report protocol.

Every blueprint outcome is taught, and the drawings are real objects: flower and feature row, scatter, coordinate rulers with distance fans, pair boards, contingency cells, co-assignment matrices and a dendrogram. The problems are practice leaks (7 of 18), a missing canonical silhouette plot, process wording, and narrow-width overflow from unbreakable formulas plus wide arrays.

Numbers I recomputed with scikit-learn 1.7.2 and Python `-B` agree:
- six-point silhouettes .8125/.857143/.75 with mean .806548, and .459394 after C moves;
- the near-point case b=4, s=.5;
- P2 (RI 3/7, ARI −1/6, AMI −.129745);
- P3 (ARI 0, AMI 0);
- P4 (.68 and .2);
- P7 (costs 4, 70, 39.25);
- P10's expected cell MI .0287110715 and table .1148442860;
- P12 (5, 3, √2);
- P14 (9/11);
- P16 (√3/2).

Evidence. Server: http://localhost:4798. Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml13/`.
- **Stats** (`capture.cjs`, output in `ce/cap/report.json` and `ce/cap/text.txt`): 364 SVGs and 42 figures. No console errors at any width. The SVG label/stroke scan found no overlaps at any width.
- **Lab sweep** (`sweep.cjs` at 390, output in `ce/sweep/sweep-390.jsonl`):
  - 15 investigations (`.ce-lab`), each with at most four controls;
  - every select option, both ends of every range, and min/max/0/tiny for every number input (all have min and max);
  - every action button, including repeated Double;
  - no issues, no console errors.
  - The "undefined" hits are the intended "silhouette undefined for k=1"-type statements.
- **Overflow** (`textwide2.cjs`, 390): see finding 3.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all reading-flow `.jsx` files is clean.
- **Not counted:** the shared `neural-equation`/MathBlock panning (12 at 390) and the 14 px NeuralTable inline code.

## Material findings
1. [D] Seven practice tasks are answered by worked examples in the body:
   - **P1** ("a=2; foreign distances 1,9,11 to R and 4,4 to S"). This is §3's near-point example exactly (focal 0, own −1/−3, R 1/9/11, S −4/4 → "b=min(7,4)=4 gives s=.5"), with the same table D07.
   - **P2** (U=00001111 versus V=00110011). §6 prints "the cross fixture gives the balanced expectation .114844285962 bit and AMI −.129744726", and the §5 board names the "cross 00110011" case.
   - **P9** (H(U)=1, H(V)=2, I=1). The §6 normalizer table lists exactly arithmetic 2/3, geometric 1/sqrt(2), minimum 1 and maximum 1/2 for these values.
   - **P10** (a=b=4, n=8, r=1 versus r=3). §6 gives "at r=1 … −1/8 bit; at r=3 … ≈.219360938 bit … expected cell information .0287110714904 bit … 4×that=.114844285962 bit".
   - **P14** (subset 1/2/7/8). §11 works it: "Inside the subset, a=|2−1|=1 and b=(|2−7|+|2−8|)/2=5.5, giving s=4.5/5.5=9/11".
   - **P15** (Gap .10/.42/.46/.44, s .03/.08/.06/.07). §11's table and prose use these identical numbers and conclude "stop at 2".
   - **P16** (distances [1,3,2] versus joined [1,2,2]). §11 derives "correlation is sqrt(3)/2≈.866025" from the same vectors.

   Fix: give each task new operands and keep the body examples. For example:
   - P1: own 2,4; R 1,10,13; S 3,5.
   - P2: a 3/3/2 versus 2/2/2/2 cross.
   - P9: H(U)=1.5, H(V)=2, I=1.
   - P10: a=5, b=3, n=8.
   - P14: subset 0/2/7/9.
   - P15: a gap sequence whose earliest pass is k=3.
   - P16: four points, or average linkage.
2. [C] The canonical sorted silhouette plot is never drawn, though §3 promises it and a blueprint outcome asks for it.
   - §3 says "A silhouette plot keeps the individual signed bars, sorted within their groups, along with group sizes and the mean".
   - The blueprint outcome reads "read a sorted silhouette plot as a distribution with named weighting".
   - The only per-observation bar figure (D25) draws all 150 Iris bars "in original ID order", in six strips of 25 IDs (`d25-silhouette-bars-in-id-order-1280-32px.png`). There is no sorting anywhere in the reading-flow figures (`grep sort` finds none).
   - In ID order the negative versicolor/virginica subgroup is scattered across strips, so the "negative subgroup that one scalar can hide" is not visible as a block.

   Fix: see diagram gap 1.
3. [E] The page overflows at 390, and contingency/profile arrays scroll at every width.
   - **390 overflow.** `scrollWidth` is 445 px (522 px with solutions open). `textwide2.cjs` names unbreakable prose tokens:
     - "B=3(1−4.5)²+3(8−4.5)²=73.5." (§4);
     - "choose(column_size,2)=12" and "E[TN]=28−24+36/7=64/7," (§5);
     - "(2/8)log₂((8×2)/(4×2))=1/4" and "(3/8)log₂(3/2)≈.219360938" (§6);
     - "2(−.125+.219360938)=.188721876" and "ARI=(4−36/7)/(12−36/7)=−1/6." (P10/P2 solutions);
     - "raw4/scaled4/pca2/white2,", "invalid/nonfinite/duplicate", "s=.5sqrt(1.5)=.612372436.", "sqrt((1−m/n)s_sample²/m),".
   - **Arrays.** At 1280, 35 `ce-scroll` arrays scroll, including:
     - the "Exact per-ID profile values" arrays (6181 and 6152 px);
     - four "Literal fan membership and metric edge sums" tables (3736 px);
     - the "Unordered pairs only" boards (1234 px);
     - the singleton contingency (1476 px).
   - Fix: put the long equalities in `InlineMath`/`MathBlock`, or break them at "=" with spaces. Add break opportunities in slash lists. Present the per-ID profile as the sorted silhouette plot (gap 1) with a download for the exact values. Stack the fan tables per ID below the em breakpoint.
4. [B] Process and internal names reach learners.
   - **Fit names.** These appear 37 times in the rendered text: "Candidate raw4 membership", "Recorded raw4/k2 candidate membership", "raw4-k2, sizes 53/97…", "scaled4-k3", "pca2", "white2". They are first used in §1 before any explanation, with "raw4" glossed only later.
   - **Figure IDs.** "D08's read-only exception strips show…" (§3) names a figure ID the page does not display.
   - **Process wording:** "Run the two small original distance/pair programs" (route); "The six original examples show recorded September stdout for their exact preserved sources. New numerical demonstrations use…"; "Actual new instructional output in Python 3.12.14…"; "Retained predecessor support"; "the preserved Iris experiment".
   - **Control descriptions.** The prose describes each lab's controls by count ("Select an ID, choose C's bin L/R, or Reset: three controls"; "Change C's coordinate in [−20,20] or Reset2").

   Fix: name the fits in plain words on first use ("k-means with 2 groups on the raw four cm measurements"), then use a short defined label. Refer to drawings by content. Drop the original/new/preserved/September history and the control counting.

## Diagram and illustration gaps
1. A sorted silhouette plot (material; see finding 2). Currently there are bars in ID order, plus prose. Proposed drawing, placed at D25 in §8 and as a miniature in §3 after the six-point table:
   - for each candidate (raw4-k2 and raw4-k3, or the §8 rulers), one horizontal bar per specimen;
   - bars grouped by candidate bin, sorted descending within each bin, and coloured by bin with the D02 hues;
   - a zero line, a dashed line at the observation mean and the equal-group mean, and each bin's size labelled at its block;
   - the selected ID keeping its amber outline in the sorted order.

   The §3 miniature (six objects, L/R, before and after moving C) would show C's bar flipping to −.75 at the bottom of R's block.
2. One-line silhouette geometry (minor). The six objects at 0, 1, 2, 7, 8, 9 are drawn as six separate ruler rows ("A coordinate 0 … distance to C 2"). The distances read well, but the reader never sees all six on one shared line with C's own and foreign distance spans. Add one strip with all six points and two brackets, "a(C)=1.5" over A/B and "b(C)=6" over D/E/F, above the per-row fan.

## Minor findings
1. Missing spaces in about 40 places ("ARI1/8", "Reset2", "means2.5/5", "coordinates0/1/2/7/8/9", "section7", "C has a1.5/b6/s.75", "step.25").
2. Three reference titles render with literal asterisks ("*Data Mining and Machine Learning*", "*Comparing Partitions*", "*Information Theoretic Measures for Clusterings Comparison*"). Raw subscripts appear in "Let n_ij be the cell size, a_i its row margin, b_j its column margin" (§6) and "U_A,…,U_F" (§3).
3. NeuralTable captions repeat the section heading (for example "1. Two groups look cleaner…" on three different tables).
4. Figure `aria-label`s begin with the internal ID ("D25: …"), so screen readers hear the ID.

## Verified clean
- The hard-partition contract and ID alignment come first. Silhouette is computed from distances to members, not centers. The near point versus nearest group distinction is drawn, and the k bounds and singleton convention are stated.
- The ARI chance baseline is tied to its fixed margins, and AMI expectations belong to margins rather than a score name. Purity rewards fragmentation; stability fractions carry support.
- The frozen fit/select/report protocol keeps three disjoint ID roles. Scratch and scikit-learn routes are both shown.
- The 15 investigations are compact, have at most four controls each and sit under their drawings. There were no console errors, no non-finite readouts and no label collisions at any swept state or width.
- Tasks P3–P8, P11–P13, P17 and P18 change numbers or context and were not found on the page.

## Corrections

Fixer: topic author, 2026-11-28. Checked on a fresh build (`dist-fix-clev`, port 7012) in Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900. Results are in `browser-check.json`; the practice recomputation and leak scan is `practice-check.py`.

### Material findings
1. **Practice leaks (P1, P2, P9, P10, P14, P15, P16).** Each task now has new numbers and a new context, and the hints and solutions were recomputed with scikit-learn 1.7.2 and SciPy 1.16.2:
   - P1: an ink sample, own 2 and 4, R 1/10/13, S 3/5. Answer b = 4, s = .25.
   - P2: twelve respondents, 6/6 regions against three bins of four. RI 5/11, ARI −4/29, MI 0, AMI ≈ −.1334.
   - P9: soil classes 8/4/4 refined into 4/4/2/2/2/2. NMI .75, .775, 1 and .6.
   - P10: seed packets with a = 5, b = 3. Cells −.1134 and .2543; table MI .1589; cell expectation .0275; table expectation .1234.
   - P14: delivery stops at 0, 2, 3 | 8, 9, 12, subset {0, 3, 9, 12}. Full .7, subset .6.
   - P15: a Gap sequence whose earliest pass is k = 3, while the maximum is at 4; the truncated case is unresolved.
   - P16: four buoys under single linkage. Cophenetic vector [1, 2, 4, 2, 4, 4], r = 83/√8533 ≈ .8985.

   The review's "verified clean" list missed five more leaks, which are also fixed:
   - P3 (singleton purity) was answered by the D22/D23 text and the program output. It now uses three groups of four.
   - P4's exact setup and answer (90/10, .68/.2) were printed in D08. The D08 aggregate is now 80/20 (.66/.3).
   - P5 repeated the §9 numbers. It is now 400 rows at .38 against 260 rows at .61.
   - P12 was answered in §4. It now uses (5, 12) with variances 25 and 36.
   - P13 repeated the D31 runs. It now has six runs, giving 3/4.
   - P17 was answered by the §8 sentence. It now asks about the three identical 2-group fits (standardized, two-PC, whitened). Their mutual ARI of 1 was verified from the stored labels.

   `practice-check.py` scans the rendered body (practice removed), the aria-labels, every public output file and the L1b coordinate range. The only phrase hits are digit substrings inside scatter coordinates.
2. **No sorted silhouette plot.** Added `SilhouettePlot`: one horizontal bar per object, sorted descending within each group, groups stacked, a zero line, a dashed observation mean and a dotted equal-group mean. Each block is labelled with its size and mean, uses the scatter's group hue, and the selected ID gets an amber outline and pointer. It is used in four places:
   - **§3, D08 (moved before the first lab):** before and after C moves. C's −.75 bar sits at the bottom of R's block, and the prose walks through the picture.
   - **§8, D25:** replaces the 150 ID-order strips with the raw-cm 2-group and 3-group plots, followed by a walkthrough.
   - **L4a:** beside the scatter for any stored fit. Standardized, 3 groups shows the two negative bars as a block.
   - **L1a:** for the six objects.

   The 6181 px exact-value array is replaced by a "Download the exact values (CSV)" button with visible status feedback.
3. **Overflow and scrolling arrays.**
   - Long prose equalities now have spaces. Slash lists are reworded, and 16–17 digit floats in prose are rounded (the full values remain in the program output).
   - Every topic table, including the former NeuralTables, is a local `EvalTable`/`Matrix`. It wraps first and, if it still does not fit (measured with a ResizeObserver), shows one labelled card per row. The wide-table cases from the review are fixed:
     - The pair board is now an upper-triangle SVG of TP/FN/FP/TN tiles.
     - The fan-membership ID lists are bounded excerpts with a count and a "Show all" button. So are the 90/30/30 report ID rails.
     - D28's 100-ID rail is a coverage strip drawing.
   - The equations keep their own local scroll (known shared follow-up). `position:relative` on `.neural-equation` stops hidden KaTeX MathML widening the document.
   - Result: document scrollWidth equals the viewport at all three widths. No words go past the column, no text is clipped, no topic drawing or table scrolls, and there are no console errors.
4. **Process and internal names.**
   - Fits are introduced in plain words ("raw-cm 2-group fit", "standardized, 3 groups"). Representation names are raw cm, standardized, two PCs and whitened two PCs, in tables, titles, selects and readouts. The program's short names appear once, defined, in code font.
   - "D08's …" is now a description of the drawing.
   - Figure `aria-label`s no longer start with the internal ID. Labs are named by their question.
   - All original/new/preserved/predecessor/September/projected wording is removed. I reran all 15 Python programs (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2). Every output is byte-identical apart from line endings, including the Gap output (the current shape-aware source) and the two former "projections". A single provenance sentence now states this.
   - The previously unrecorded KMeans calling example was run; its output is quoted.
   - The setup guide was rewritten: correct versions, working links to `iris.csv` and `data-provenance.md`, no process history.
   - Prose that counted controls is replaced by what to try and what to notice.

### Diagram gaps
1. Sorted silhouette plot: done (see finding 2).
2. One-line silhouette geometry: `LineFan` draws all objects on one shared line. Distance arcs run from the selected object (solid inside its group, dashed to foreign groups), and brackets mark the own mean a and the closest foreign mean b. It sits above the per-row fan in D06. Labs L1a–L1c use it in place of the six-row ruler, so their controls sit under the drawing. The arithmetic arrays follow the readout.

### Minor findings
1. Missing spaces: fixed throughout the prose, captions, SVG and HTML drawing labels, and lab readouts (for example "ARI 1/8", "k = 2", "ID 0", "run 1"). The rendered-text scan of run-on letter+digit tokens now finds only legitimate names: PC1/PC2, float64, U0/V1 bin names, and "ID0" inside an aria-label.
2. Literal asterisks are replaced by `<em>`. n<sub>ij</sub>, a<sub>i</sub>, b<sub>j</sub>, λ<sub>j</sub>, W<sub>k</sub>, W*<sub>kb</sub>, μ<sub>g</sub>, X<sub>c</sub> and others now render as real subscripts. The U_A…U_F sentence was rewritten.
3. Table captions now describe each table instead of repeating the section heading.
4. Figure aria-labels drop the ID (see finding 4).

### Lab layout (section closure conditions)
Each lab now runs drawing → controls → live readout → tables and arrays (`after` slot). Specific changes:
- L2a/L2b: the SVG pair board comes first.
- L3a: a compact SVG conditional tree.
- L3b: an SVG overlap-count chart.
- L4b: only the fan scatter comes first.
- L5a–L5d: `LineRun` one-line drawings of each weighted run, with copies as dots, centers as × and dashed boundaries.

The largest drawing-to-controls gap (closure metric) is 0.94 screens at 390 (L4a), 0.67 at 768 and 0.72 at 1280. L4c has no drawing, only weight arrays and mean bars.

Other checks:
- Full lab sweep at 390: no issues.
- `arrowtext` and `boxedge`: clean.
- `wordbreak` reports only line breaks at existing hyphens.
- Smallest SVG label: 14.2 px at 390, 13.4 px at 768 and 14.8 px at 1280.

### Still open
- Shared follow-ups, not changed here: MathBlock equations scroll inside their own box at 390, and NeuralTable inline code is 14 px. NeuralTable is no longer used by this topic.
- Hyphenated words such as "full-comparator" can wrap at their hyphen at 390. This is ordinary hyphen breaking, not a mid-word break.

## Closure

Independent closure review, 2026-11-30. I am neither the original reviewer nor the fixer. Production build dist-review15 on http://localhost:4797 (built 22:04; the topic sources were last edited on 2026-11-28 at 15:35 at the latest). I used a fresh Edge persistent profile with a real 32 px default font (computed `html` 32px) at 1280, 768 and 390. Scratch is in `scratchpad/closure/ce/`.

Retained evidence:
- `closure-per-control-gap-390.txt` and `closure-per-control-gap-1280.txt`: for every control in every `.ce-lab`, the vertical gap to the nearest drawing in that lab, in 844 px screens;
- `closure-l2b-controls-below-board-390.png`.

**Verdict: not closed, narrowly.** All original findings and both diagram gaps are closed. One part of the section bar still fails: two labs at 390 have controls more than one screen below their drawing when measured per control.

### Closed
1. **Practice leaks.** `practice-check.py` passes: all numbers recompute, and L1b has no state that reproduces P1 or P14. I recomputed a sample with Python -B and scikit-learn 1.7.2:
   - P1: a = 3, b = min(8, 4) = 4, s = .25.
   - P2: RI 5/11, ARI −4/29, MI 0, AMI −.13338.
   - P14 (the stop at 3): full s = (20/3 − 2)/(20/3) = .7; subset (3, 0 | 9, 12) s = 4.5/7.5 = .6.
   - P16: SciPy single linkage gives cophenetic [1, 2, 4, 2, 4, 4] and r = .898519, which is 83/√(161·53).
2. **Sorted silhouette plot.**
   - §3 shows two plots. The L/R plot has 6 bars, observation mean .807. In the "C moved to R" plot, C's −.75 bar sits at the bottom of R's block with an amber outline and pointer; the observation mean is .459 and the equal-group mean .553.
   - §8 shows the raw-cm 2-group and 3-group plots.
   - L1a and L4a use the same plot.
   - Every bar is sorted within its group and labelled with its size and mean. There is a zero line, a dashed observation mean and a dotted equal-group mean.
3. **CSV download.** The 6181 px array is gone. "Download the exact values (CSV)" is present instead.
4. **Pair-board triangle and coverage strip.**
   - At 390, L2b's upper triangle of TP/FN/FP/TN tiles is readable, with the selected pair outlined.
   - The 100-ID coverage strip draws Method A (IDs 1–100, mean .45) against Method B (IDs 1–60, mean .70), with ticks at 1, 60 and 100.
5. **One-line distance drawing.** All six objects (A 0 … F 9) sit on one line. C's own arcs are solid and its foreign arcs dashed, with brackets marking "own mean a(C) = 1.5" and "closest foreign mean b(C) = 6". It appears above D06's fan and in L1a–L1c.
6. **New lab pictures.**
   - L3a is a conditional tree: draw an ID → V0–V3 at 1/4 each → U0/U1. The capture flagged its two-line box text as overlapping; that is a false positive.
   - L3b is an overlap chart.
   - L5a–L5d are one-line runs, with copies shown as dots, centers as × and dashed boundaries. At 768 their staggered labels ("A 0 ×3" over "B 1 ×3") are flagged by the box scan, but they sit on separate rows and do not collide visually.
7. **No scrolling or clipping.**
   - No topic drawing or table scrolls at any width. The only scrollers are the shared KaTeX displays: 12 at 390 and 4 at 768/1280.
   - `pagescroll.cjs` at 390 and 1280 with every disclosure open: document width equals the viewport, scrollX stays 0, and no element runs past the column. Nothing is clipped.
   - `minfont3` at 390: the smallest label is 14.2 px.
8. **Run-ons and naming.**
   - The rendered letter+digit scan finds only formula notation (k−1, B−1, subscripted x₃ flattened by innerText) and the defined short program names.
   - raw4, scaled4, pca2 and white2 appear once, defined in plain words ("raw cm, standardized, two PCs and whitened two PCs").
9. **Process wording.**
   - No original, new, preserved, predecessor, September or D-ID wording remains.
   - "retained" now appears only in its subject sense (retained components, the retained-ID set).
10. **Programs (spot-checked).** I copied the public sources to scratch and reran two programs:
    - `information_scores.py`: stdout is identical to the recorded file, ignoring CR.
    - `silhouette_dense_reference.py`: identical apart from the final newline.
11. **JSX.** `find-jsx-comma-text.mjs` on the topic and the reading-flow `.jsx` files reports nothing.
12. **Console.** No console errors at any width.

### L4c (no drawing) — accepted
Its weight array and the two mean bars (ID 0 own .85596 and closest foreign 3.22025) are the picture the control changes. The "Common squared weight factor" field and Reset sit directly beneath them.

The same holds for L2c (rename). Its stacked contingency cards are what "Rename 0→7 and 1→3" changes, and the button follows them directly.

### Remaining — material
1. **[C/E] At 390, two labs have controls more than one screen below their drawing**, measured per control with `ctrlgap3d.cjs`:
   - **L2b, "How does moving identified members change the pair board?"** The gap from the board's bottom edge is 0.85 screens to "Candidate bin for D", 1.04 to "Candidate bin for E" and 1.16 to Reset. Between them sit a caption paragraph, the TP/TN/FP/FN array and the expected-TP line (`closure-l2b-controls-below-board-390.png`).
   - **L4b, "Can a changed ruler alter neighborhoods without altering membership?"** The gaps are 0.87 to "Petal-width weight", 1.05 to "Specimen ID" and 1.18 to Reset.
   - **Borderline.** L3b's "Overlap r" is at exactly 1.00. L2a's Reset is at 0.97.
   - **At 1280** every control is within 0.82 screens (L3b), so 1280 passes.
   - **Fix.** Move the caption sentence and the TP/TN/FP/FN array in L2b below the controls, into the `after` slot, as the corrections did for the other labs. In L4b, put the select row directly under the scatter. Re-measure per control at 390.

### Remaining — minor
1. **Misleading file names.** The file index still lists `internal_indices.py.projected-output.txt` and `clustering_report_template.py.projected-output.txt`. The corrections say these are now real recorded outputs, so the "projected" file names are misleading. Rename them to `.stdout.txt`.
2. **File names breaking at 390.** At 390, the break scan finds only file names in links breaking where they cannot fit (for example "…chunked.p|y"). No prose word breaks mid-word.
3. **Shared follow-ups.** MathBlock equations still scroll inside their own box at 390, and the NeuralTable follow-up is unchanged. The topic no longer uses NeuralTable.

### Corrections (closure round 2)

Fixer, 2026-11-30. Fresh build `dist-fix-clev` on port 7012, Edge with a real 32 px default font.

1. **Controls more than one screen below their drawing (390).** Every lab now runs drawing, controls, live readout, then the supporting text and tables.
   - **L2a and L2b:** `PairBoard` gained a `part` prop. The tile board alone is the drawing; the key sentence, the TP/TN/FP/FN array and the expected-TP line move below the readout. In L2a the U/S bins follow them; in L2b the cells follow them.
   - **L4b:** the fan scatter is drawn without its long title and coordinate paragraph, so the weight field, the "Specimen ID" field and Reset sit directly under it. The own/foreign mean bars, the explanatory sentence, the arrays and the member table move below.
   - **L3b:** the derived-cells matrix moves below; the overlap chart is the drawing.
   - **L3a:** for margin, the H(U)/H(V)/MI bars move below the tree.

   Measured per control, from the bottom of the lowest drawing above the controls to the control's bottom edge (`fix2-per-control-gap-390.txt`, `fix2-per-control-gap-1280.txt`):
   - largest at 390: 0.63 screens (L4b Reset, L1b Reset);
   - L2b: 0.20, 0.39 and 0.51;
   - L3b "Overlap r": 0.57;
   - L2a Reset: 0.32;
   - largest at 1280: 0.66.

   Other checks on this build:
   - The full lab sweep at 390 found no issues and no console errors.
   - At 390, page width equals the viewport, no text runs past the column, no text is clipped, and the smallest drawing label is 14.2 px.
2. **Misleading file names.** `internal_indices.py.projected-output.txt` is now `internal_indices.py.stdout.txt`, and `clustering_report_template.py.projected-output.txt` is now `clustering_report_template.py.stdout.txt`.
   - The two output blocks and the file index point to the new names, and both URLs serve.
   - No other current reference existed. Historical records under `docs/teaching/classical-ml-reading-flow/` were left unchanged.
   - Ledger proposal hashes were refreshed at the same revision (5).
3. **File names breaking at 390 (minor 2).** Left as is. These are link texts wrapping where a name cannot fit the column, which is the intended `overflow-wrap:anywhere` behaviour; no prose word breaks mid-word.

### Closure recheck (2026-11-30)

Independent reviewer. Production build dist-review17 on http://localhost:4797, built at 23:05. Edge used a real 32 px default font (computed `html` 32px). Evidence is in `recheck-per-control-gap-390.txt` and `recheck-per-control-gap-1280.txt`; the other outputs are in `scratchpad/closure/ce/r2/`.

**Verdict: ACCEPT.** The remaining material finding is closed, and nothing regressed.

**Control distances — closed.** I measured each control in each `.ce-lab` against the nearest drawing in that lab, using `ctrlgap3d.cjs` (control top to drawing bottom, 844 px screens).
- **At 390:**
  - the largest gap is 0.53 screens (L1b Reset and L4b Reset);
  - L2b: D 0.10, E 0.29, Reset 0.41. The key sentence, the TP/TN/FP/FN array and the expected-TP line now follow the controls.
  - L4b: weight 0.23, Specimen ID 0.41, Reset 0.53. The select row now sits under the scatter.
  - L3b: "Overlap r" 0.48.
  - L2a: Reset 0.23.
- **At 1280:** the largest gap is 0.56 (L4a Specimen ID).
- **No drawing:** L2c (rename) and L4c (common weight factor) have no SVG drawing. As judged in the previous closure, each control sits directly under the cards or bars it changes.

**Output renames — closed.**
- `internal_indices.py.stdout.txt` serves (200, 191 bytes) and so does `clustering_report_template.py.stdout.txt` (200, 1200 bytes).
- The topic's two output blocks reference the new names (`RemoteCodeBlock filename=…stdout.txt`), and no "projected" name remains in `src/learn`. The old URL now returns only the SPA fallback page.
- I reran `internal_indices.py` from a scratch copy. Its output matches the served file, apart from CR and the final newline.

**No regressions.**
- No topic drawing or table scrolls at 390, 768 or 1280; only the shared KaTeX displays do (12 at 390, 4 elsewhere).
- At 390 with every disclosure open, document width equals the viewport and no element runs past the column.
- The smallest drawing label at 390 is 14.2 px.

**Remaining minors.** The shared MathBlock panning and file-name link wrapping at 390 remain shared or intended. Nothing remains for this topic.
