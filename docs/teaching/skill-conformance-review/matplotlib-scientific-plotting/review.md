# Matplotlib & Scientific Plotting — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The lesson matches each chart type to a question, uses real rendered output for every programme, and states the statistical limits correctly: what an SD bar means, density against count, the zero baseline, log scales. The coordinate lab (data → scale → position) is a good live drawing.

The material problems:
- **Unreadable charts at phone width.** The rendered charts are the lesson's main pictures. At 390 px their labels are 6–9 px, and the page tells the reader to enlarge and scroll sideways.
- **No real anatomy picture.** The Figure/Axes/Axis/Artist hierarchy is drawn as nested text boxes, not as a labelled plot and its object tree.
- **A fixture that cannot answer its question.** The histogram lab asks "Does a taller bin always contain more observations?", but no state it can reach shows the contrast.

Evidence: rendered page at http://localhost:4795/learn/topic/matplotlib-scientific-plotting.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Captured and inspected at each width:
  - `PlotOwnershipDiagram`;
  - three labs (coordinate, histogram, interval), which use the shared `Investigation` wrapper with SVG drawings;
  - nine `PlotOutput` charts (Matplotlib SVGs shown as `<img>`).
- **Lab sweep (390 px):**
  - coordinate: three mappings × two traced points;
  - histogram: two edge sets × count/density × each bin;
  - interval: SD/SEM × original/copied rows.

  Every state was also recomputed from `plotting-foundations-model.js`. No console errors and no raw tokens.
- **Code** (Windows CPython 3.12.8, NumPy 2.4.4, Matplotlib **3.10.7**; the lesson records 3.11.1): all 7 `plottingExamples` and both `plottingPracticeExamples` reproduce their printed output exactly. For the seven main charts, the text content of the regenerated SVGs matches the served `/learn-assets/plots/*.svg` exactly.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `PlottingFoundationsLabs.jsx`, `PlotOwnershipFigure.jsx` and `PlotOutput.jsx`: no findings.
- **Scratch:** `scratchpad/review/df/mpl/`.

Shared observations (not counted per topic):
- The labs use the shared `Investigation` wrapper.
- The histogram lab's "Exact bin values" table and the §1, §6 and §9 tables are wider than the column at 390 px.
- Code blocks scroll sideways at 390 px (10) and 768 px (3).

## Material findings
1. [E] The rendered charts are unreadable at phone width (failure modes 9 and 15; checklist item 5, "Does the caption ever apologize for the figure?"). Each Matplotlib SVG uses 11 px text in a 432–576 pt viewBox. `PlotOutput` (used only by this lesson) scales the image to the column, so at 390 px every tick label, axis label and legend entry renders at:
   - 11 × 348/504 ≈ **7.6 px** in `training-curves.svg`;
   - ≈ 8.9 px in the 432 pt charts;
   - ≈ **6.6 px** in `histogram-density.svg` and `linear-log.svg`.

   See `training-curve-390.png`. Next to 32 px prose this is about a fifth of the prose size. The page then apologises (`:34`): "Charts fit the screen initially. Use Enlarge chart and scroll horizontally to inspect small labels." These charts are the evidence the lesson teaches readers to make readable, and the lesson's own §9 says to "inspect the saved file for clipping, unreadable labels".

   Fix, for example:
   - generate each chart at a narrower `figsize` with larger `font.size` (e.g. 4.5 × 3 in at 14 pt), so that at 350 px the labels are at least 12 px; or
   - export a second narrow variant and choose it with `<picture>`/`srcset`.

   Then delete the "Enlarge chart… scroll horizontally" instruction.
2. [C] Figure/Axes/Axis/Artist is not drawn as a plot or a tree (failure modes 3 and 15). `PlotOwnershipDiagram` (`ownership-diagram-390.png`) is three nested bordered boxes:
   - "fig · Figure" with a code line;
   - "ax · Axes / One panel inside the canvas";
   - "ax.yaxis · Axis / y scale, ticks, label" beside a text glyph line "○ ─── ○ ─── ○", and "ax.xaxis · Axis".

   That is labelled text in boxes. The canonical picture for this topic is Matplotlib's "anatomy of a figure": an actual plot with callouts to title, axis label, major/minor ticks, tick labels, spines, line, markers, legend and grid, beside the containment tree Figure → Axes → (XAxis, YAxis → Ticks), Line2D, Text, Legend. Neither is drawn. Nor is a two-panel Figure, which §8 introduces ("Subplots(1, 2) returns an array of two Axes") and §10 relies on (`axes[0]`, `axes[1]`). See diagram gap 1.
3. [C] The histogram lab's fixture cannot show what its question promises (fixture check, `visuals-and-labs.md`). The lab asks "Does a taller bin always contain more observations?" and its note says "With unequal bin widths, area is the quantity that recovers relative frequency". In every reachable state, height order equals count order:
   - edges 0/3/6/10 density: 0.1667 (3 obs) > 0.0833 (2) > 0.0556 (1);
   - edges 0/2/10 density: 0.0833 (1) < 0.1042 (5);
   - counts mode: height is the count.

   So the learner never sees a taller bin holding fewer observations. Fix: add an edge set with a narrow sparse bin beside a wide dense one. For example, edges 0, 1.5, 2.5, 10 give a [1.5, 2.5) bin with 2 observations, density 2/(6 × 1) = 0.333, which is taller than the [2.5, 10] bin with 3 observations (3/(6 × 7.5) = 0.067). Verify the contrast before keeping it.
4. [E] Fixed-px text in topic-owned figure styling (`scientific-concept-visuals.css` `.sci-figure-boundary > code` 12 px, `.sci-axes-boundary > span` 12 px, `.sci-plot-parts` 12 px, `.sci-artist-part small` 11 px, captions 13 px). `PlotOwnershipDiagram` stays at 11–16 px inside 32 px prose. "Also here: text, legend and other Artists" is 11 px at 390 px, below the bar.

## Diagram and illustration gaps
1. **Anatomy and object tree (§2, material).** Proposed: two linked drawings that replace `PlotOwnershipDiagram`.
   - **(a) The anatomy.** The real training-curve plot (the four epochs, two series) with leader lines to:
     - Figure (whole canvas edge);
     - Axes (plot area);
     - title;
     - y-axis label "Cross-entropy loss";
     - a major tick and its tick label "0.6";
     - the left spine;
     - Line2D "Training";
     - a marker;
     - legend;
     - annotation arrow.

     Each callout carries the code that controls it (`ax.set_title`, `ax.set_xticks`, `ax.legend`, `ax.annotate`).
   - **(b) The containment tree:** `fig` → `ax` → {`ax.xaxis` → ticks, `ax.yaxis` → ticks, `Line2D ×2`, `Text` (title), `Legend`, `Annotation`}. Nodes use the same colours as the callouts in (a), so the reader can find each tree node on the plot.
   - **(c) Second state:** `fig, axes = plt.subplots(2, 1, sharex=True)`, showing one Figure with two Axes nodes (`axes[0]`, `axes[1]`) and the shared x axis drawn as one link. This is the layout the residual practice uses.

   Draw these as SVG at the reading width. Labels must be at least 12 px at 390 px.
2. **Bar baseline distortion (§3).** "Starting at 9 would make lengths of 1 and 11 look elevenfold different" is prose. Proposed: the North/South bars drawn twice at the same height, once from 0 (lengths 10 : 20) and once from 9 (visible lengths 1 : 11), with the hidden part of each bar shown hatched below the cut. Minor.
3. **Errorbar arguments as distances (§6).** "Yerr supplies nonnegative distances from each centre… absolute endpoints are not error magnitudes" is prose. Proposed: one point at 12 with `yerr=[[1],[3]]` drawn as arrows of length 1 down and 3 up. A crossed-out version passes endpoints `[[11],[15]]`, producing a bar from 1 to 27. Minor.
4. **imshow orientation (§7).** The confusion matrix output exists, but `origin='upper'` versus `'lower'` and the row/column → y/x mapping are prose. Proposed: the 2 × 2 array `[[8,2],[1,9]]` with index labels, drawn as `imshow(origin='upper')` (row 0 on top) and `origin='lower'` (row 0 at bottom), with the cell for `counts[0, 1] = 2` traced in both. Minor.

## Minor findings
1. [C] Green in data marks and figure styling:
   - unselected histogram bars `#384b3d`;
   - the coordinate lab's unselected dot `#83b292`;
   - the interval lab's copied-row dots `#7fa68d` (`PlottingFoundationsLabs.jsx`);
   - the Axes box in `PlotOwnershipDiagram` (`.sci-axes-boundary` `#768f7b`, `#131c16`, `#bfd5bd`).

   Use the neutral/amber palette, with a distinct non-green hue where identity matters, such as copied rows.
2. [E] Histogram lab at 390 px: the y-tick "0.0" and x-tick "0" touch at the origin (`histogram-lab-390.png`). The interval lab's "Time (ms)" axis title runs to the SVG's bottom edge (flagged as outside its box at 390 px).
3. [D] The two practice charts are not produced by the displayed code. The served `residual-diagnostic.svg` and `residual-practice.svg` contain `<text>` labels, so they were exported with `svg.fonttype: none`. The displayed practice programmes do not set that, unlike the main examples' `plot()` wrapper, and running them gives path-only text. §9 states "These images were generated from the displayed code" (`:105`). Either add the rcParams to the displayed practice code or regenerate the assets from it.
4. [B] Process language reaches learners:
   - "Examples were checked with Python 3.12.14, NumPy 2.3.5 and Matplotlib 3.11.1… These pins identify a tested snapshot" (`:31`);
   - "These images were generated from the displayed code, not drawn separately to resemble its output" (`:105`);
   - the lab notes "This bounded model illustrates…";
   - the caption prefix "Rendered Python output." on every chart.
5. [B] §3, §4, §7 and §8 open directly with a programme, and §5 and §6 open directly with a lab, with no question or lead sentence. Add one sentence naming what the reader should compare before each.
6. [B] The section index has six entries and omits §3 (bars), §4 (scatter), §7 (heatmap) and §8 (scales).
7. [C] The coordinate lab ends with an `nt-flow` strip ("Figure / Axes + Axis / Artist") repeating the ownership diagram as boxed words. Remove it, or replace it with the anatomy drawing's highlighted Axes once gap 1 exists. The histogram lab's "Exact bin values" table repeats the drawing.
8. [D] The §5 checkpoint "Does adding the density heights give the probability of falling in any bin?" is answered just above it. The chart's caption says "Its area is one half"; its alt text says the densities "integrate to one"; the lab readout prints "Area = height × width". It is an in-body check, so not a practice leak, but it tests recall, not reasoning. Change it to a new edge set.

## Verified clean
- All nine programmes reproduce their printed output. The seven main served charts carry the same text as charts regenerated from the displayed code.
- Recomputed:
  - argmin epoch 3;
  - histogram counts 3/1/2 and densities 1/6, 1/18 and 1/12, with areas summing to 1;
  - adding latency 10 gives [3, 1, 3] over 7;
  - SD 2 and 1, SEM 2/√3 ≈ 1.155;
  - copied rows give SD 1.789 and SEM 0.730;
  - confusion 17/20;
  - revenue 10/60 gives total 70 at six times;
  - residuals [0, −0.5, 0, 0.5, 2] with mean 0.4;
  - transfer residuals [0, 0, 1, 0] and then [0, 0, 1, 2];
  - coordinate fractions 0.333/0.667, 0.083/0.917 and 0.5/0.651.
- Library statements checked:
  - scatter `s` in points²;
  - the `hist` last-edge inclusion;
  - `density=True` normalising area;
  - `yerr` as distances;
  - `origin='upper'`;
  - `squeeze=False`;
  - log scales and nonpositive values;
  - `bbox_inches='tight'`;
  - `plt.close` releasing pyplot's reference;
  - `ax.ecdf` (Matplotlib ≥ 3.8).
- Every blueprint outcome is taught. No raw TeX, no console errors, no JSX comma-text defects, no page overflow. The independent distance/time investigation uses its own data, and its result is only inside the solution disclosure.

## Corrections

Fixed 2026-11-27 by the topic author (not an independent review). Evidence in `corrections/` beside this record: `browser-check.json` (its script `browser-check.cjs`: Edge persistent profile with `default_font_size` 32; html font confirmed 32px at 1280×900, 390×844 and 768×1024; every select/button state of every lab), `plot-regeneration.json` (`regenerate-plots.mjs`), `corrections-check.json` (`check-corrections.mjs`), and four screenshots. The build was served from a private dist on port 5976, since removed.

### Material findings
1. **Charts unreadable at phone width: fixed.** Every chart is now produced at 4.5 in wide (324 pt) with `font.size` 13 and `axes.titlesize` 13. The two side-by-side charts (`histogram-density`, `linear-log`) are now `subplots(2, 1)` stacks. Titles and labels were shortened to fit. The log axis now has plain decimal ticks (`set_yticks(error, ...)`), because the mathtext exponents were 9.1 pt. `regenerate-plots.mjs` runs each displayed programme, checks its printed output exactly, and copies the saved SVG to `public/learn-assets/plots/`. It found the smallest SVG text in every chart to be 13 pt. In the browser at 390/32 every chart renders at 14.0 px minimum (residual practice: 13.0 px), at 768 at 27.7 px, and at 1280 at 30.5 px (`charts-390.png`). `PlotOutput` lost the "Enlarge chart" toggle, the horizontal scroll box and the "Open full-size chart" link. It now shows the image unframed, capped at 30em. The §1 apology sentence was deleted. A §9 paragraph now teaches the rule: choose figsize and font size for the narrowest display.
2. **No anatomy picture or object tree: fixed.** `PlotOwnershipDiagram` and its file `PlotOwnershipFigure.jsx` were removed. They are replaced by `PlottingFigures.jsx`:
   - `PlotAnatomyFigure` (§2, before the walk-through). It draws the training-curve chart (four epochs, both series, title, legend, annotation) with leader lines to Figure, Axes, spine, y and x Axis brackets, major tick, tick label, Line2D, marker, legend, annotation and title. There are four colours, one per object kind. Below it, an HTML key gives the code that controls each kind.
   - `PlotObjectTreeLab`: the containment tree in the same colours, with two states. `plt.subplots()` shows fig → ax → xaxis/yaxis (→ ticks), spines, Line2D ×2, Text, Legend, Annotation. `plt.subplots(2, 1, sharex=True)` shows axes[0] and axes[1], each with its own Axis objects, and the shared x limits drawn as one dashed link, plus a thumbnail canvas. Library behaviour was run, not stated from memory: separate XAxis objects, limits follow, and the upper panel's tick labels hidden. The prose links this state to the residual exercise.
3. **Histogram fixture could not show its contrast: fixed.** Added the edge set 0, 1.5, 2.5, 10 (`histogramEdges.narrow`). Its density heights are 0.111, 0.333 and 0.067 for counts 1, 2 and 3, so the taller middle bin holds fewer observations than the last bin. `check-corrections.mjs` confirms this contrast against NumPy. It also confirms that neither original edge set shows it (the null case). The prose before the lab tells the reader to try it, and the prose after explains it.
4. **Fixed-px figure text: fixed.** The topic no longer uses `scientific-concept-visuals.css` (that shared file is untouched). The new `plotting-figures.css` sets SVG text in user units on 360-unit drawings capped at 30em. Its selectors outrank the shared `.lesson-lab svg text {22px}` phone rule, which would otherwise enlarge the tree's labels into collisions. Key code uses a named mono font at 0.85em. Smallest rendered label at 390/32: anatomy 13.1 px, tree 13.1, bar baseline 13.1, errorbar and imshow figures 12.6, labs 13.6.

### Diagram gaps
1. Anatomy, object tree and two-panel state: drawn (material finding 2).
2. Bar baseline (§3): `BarBaselineFigure` shows North and South twice on one scale, from 0 (lengths 10 : 20) and from 9 (visible 1 : 11), with the hidden part of each bar hatched.
3. Errorbar distances (§6): `ErrorbarDistanceFigure` places a point at 12 with `yerr=[[1], [3]]` (bar 11 to 15) beside `yerr=[[11], [15]]` (bar 1 to 27). Both bars were confirmed with Matplotlib.
4. imshow orientation (§7): `ImshowOriginFigure` shows `[[8, 2], [1, 9]]` with `origin='upper'` and with `'lower'`, with `counts[0, 1] = 2` traced in both. The default origin and row placement were checked with Matplotlib.

### Minor findings
1. **Green: fixed.**
   - Unselected histogram bars are now neutral `#3d3a33`.
   - The coordinate lab's unselected dot is now neutral `#a9a395`.
   - Copied rows are hollow blue (`#8fb8ff`) circles labelled "copies".
   - The practice charts' default teal is replaced by explicit cyan, grey and amber.
2. **Origin collision and axis title at the edge: fixed.** The histogram has a drawn y axis with nice ticks: integer counts, and densities in steps of 0.05 or 0.1. The x labels moved, and close edge labels are staggered. The interval SVG is taller, so "Time (ms)" sits inside it. The browser sweep found no text overlaps, strokes through text or text outside its SVG in any state.
3. **Practice charts not produced by the displayed code: fixed.** The displayed practice programmes now set `svg.fonttype: none` and font size through `plt.rc_context`, and the served SVGs are regenerated from that exact code. The transfer legend moved so it covers no data.
4. **Process language: removed.**
   - The version line now reads as reproduction guidance with the versions actually used (Python 3.12.8, NumPy 2.4.4, Matplotlib 3.10.7). The install pins match.
   - Removed the §9 "generated from the displayed code" sentence, the "bounded model" lab note and the "Rendered Python output." caption prefix.
5. **Missing lead sentences: fixed.** §3, §4, §7 and §8 each open with the question before the programme. §5 and §6 state their lab questions in prose before the labs, as does the coordinate lab, whose explanatory paragraphs moved out of the lab into the prose. Each lab ends with a sentence saying what it showed.
6. **Section index: fixed.** It now lists all ten sections, and every anchor resolves in the rendered page.
7. **Repetition: fixed.** The coordinate lab's `nt-flow` strip and the histogram lab's "Exact bin values" table were removed. Controls now sit under each drawing in all labs.
8. **§5 checkpoint tested recall: fixed.** It now asks for the density heights with edges 0, 5 and 10 (heights 0.133 and 0.067, sum 0.2, areas sum to 1). Lab states cannot reach these edges. The leak scan covers all practice answers and setup phrases against the body, figures, labs, programme output and every lab state, and finds none.

### Still open
- `browser-check.json` reports `word-broken:Loss` at every width. This is a false positive from the rotated y-axis label in the anatomy drawing.
- The legacy repository verifiers (`scripts/verify-next-three.mjs`, `scripts/verify-programming-batch-three.mjs`) need the `scratch/lesson-tools` Python environment and were not run. The chart objects they assert on (`axes[0].patches`, `axes[1]` log scale, residual y label containing "Residual") are preserved. Their histogram fixture loop covers only the `three` and `two` edge sets.
- `scripts/reorganize-runtime-sources.mjs`, a one-time migration, still names the deleted `PlotOwnershipFigure.jsx`.
- The now-unused `.sci-plot-ownership` rules in the shared `scientific-concept-visuals.css` were left in place.

## Closure

Closure reviewed: 2026-11-27, by the original reviewer, on the closure server http://localhost:4799. That server is a build of `dist-review3` at 17:13, after the last plotting source edit at 17:02. Verdict: **ACCEPT**.

**Checks run.** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Scratch: `scratchpad/closure/df3/mp/`.
- **Material 1 (chart readability).** At 390 px the nine charts render at full column width (`closure-training-chart-390.png`), with tick and axis labels at about 14 px. The enlarge/scroll instruction and toggle are gone, and there is no page overflow at any width.
  - All seven main programmes and both practice programmes reproduce their printed output (Python 3.12.8, NumPy 2.4.4, Matplotlib 3.10.7).
  - The regenerated SVGs carry exactly the same text as every served `/learn-assets/plots/*.svg`, now 324 pt wide. That also closes minor 3 (practice charts not produced by the displayed code).
- **Material 2 (anatomy and tree).** `PlotAnatomyFigure` (`closure-anatomy-390.png`) is a real chart with labelled leader lines to title, legend, annotation, Axes, Line2D, marker, spine, major tick, tick label and both Axis brackets, plus a colour-matched code key. The object-tree lab shows both states, `plt.subplots()` and `plt.subplots(2, 1, sharex=True)`.
- **Material 3 (histogram fixture).** The new edges 0 / 1.5 / 2.5 / 10 give densities 0.111 / 0.333 / 0.067 for counts 1 / 2 / 3, recomputed. The taller middle bin holds fewer observations, so the lab now shows its contrast.
- **Material 4 (text size).** Smallest drawing or lab text is 12.6–13.6 px at 390 px.
- **Gaps 2–4:** drawn and checked.
  - Bar baseline: one scale (about 7.4 px per unit in both panels), lengths 10 : 20 against 1 : 11, with the cut-off part hatched.
  - Errorbar: 11–15 against 1–27.
  - imshow: `counts[0, 1] = 2` traced under both origins.
- **Minors:**
  - no greenish hex in the topic CSS, components, programme colours or served SVGs (viridis remains only as the confusion matrix's declared magnitude scale);
  - histogram axis and ticks are clear of the origin; the x-tick strokes end 1.5 px inside the label line box, which is not a visible overlap;
  - process wording removed;
  - lead sentences added;
  - ten-entry section index;
  - duplicate strip and table removed;
  - the new §5 checkpoint (edges 0, 5, 10 → 0.133 and 0.067) recomputes and is not reachable from the lab.
- **Label checks:**
  - boxedge: none;
  - wordbreak: only the rotated y-axis "Loss" (false positive, as the fixer recorded);
  - arrowtext: only the visually hidden lab titles;
  - the capture's path-near-text hits are the anatomy leader lines meeting their labels by design.
- **Lab sweep (390 px):** nothing outside a lab box, no raw tokens, no console errors.
- **JSX:** the comma-text check finds nothing.

Remaining: none.
