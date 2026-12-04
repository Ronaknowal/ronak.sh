import { Code, CodeBlock, H2, H3, Prose } from "../../components/content";
import { Checkpoint, LessonIntro, LessonTable, Sources } from "../../components/lesson-labs/LessonElements";
import PythonExample from "../../components/lesson-labs/PythonExample";
import PlotOutput from "../../components/lesson-labs/PlotOutput";
import { plottingExamples } from "../plotting-examples.js";
import { plottingPracticeExamples } from "../plotting-practice-examples.js";
import { PlotCoordinateLab, PlotHistogramLab, PlotIntervalLab } from "../../components/lesson-labs/PlottingFoundationsLabs";
import { BarBaselineFigure, ErrorbarDistanceFigure, ImshowOriginFigure, PlotAnatomyFigure, PlotObjectTreeLab } from "../../components/lesson-labs/PlottingFigures.jsx";
import { LearningResources } from "../../components/lesson-labs/LessonInvestigation.jsx";

export default {
  title: "Matplotlib & Scientific Plotting",
  readTime: "~40 min read + 90 min practice",
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot">
    <LessonIntro prerequisites="Python functions, NumPy arrays and reductions; the Pandas report is useful but not required."
      sections={[["1-ask-a-question-before-drawing", "Choose a chart"], ["2-build-and-read-a-training-curve", "First figure"], ["3-compare-categories-without-distorting-magnitude", "Bars"], ["4-preserve-pairs-in-relationship-plots", "Scatter"], ["5-show-a-distribution-not-just-an-average", "Distributions"], ["6-say-what-your-error-bars-mean", "Uncertainty"], ["7-make-matrix-orientation-and-colour-explicit", "Heatmaps"], ["8-understand-what-a-scale-changes", "Scales"], ["9-export-and-test-the-figure", "Export"], ["10-practise-a-complete-report", "Practise"]]}>
      Turn a verified table into evidence someone can read. Build real figures, explore how each one is put together, and diagnose a proposed model with a residual plot. Connect each encoding choice to the question it answers.
    </LessonIntro>
    <H2>1. Ask a question before drawing</H2>
    <Prose>The first example uses a model-learning experiment, but you do not need an ML course to read it. An epoch is one pass through the training data. Loss is a numerical error score: for this score, lower is better. Training loss measures fit to the data used to adjust the model; validation loss uses separate data to help choose a version. Generalisation means performing well on new data. Here these are simply two measured series indexed by training pass.</Prose>
    <Prose>Imagine reviewing an experiment: training loss keeps falling, validation loss stops improving, and latency differs between configurations. A spreadsheet contains every number, but a chart can reveal the trend or variation much faster. First decide what the reader should compare. A plotting library cannot decide whether your join, measurement unit or denominator was correct.</Prose>
    <LessonTable caption="Match the visual encoding to the question" headers={["Question", "Starting method", "Why / limitation"]} rows={[
      ["How does loss change with epoch?", "ax.plot", "Connect ordered observations; a line implies an order."],
      ["Which region has more revenue?", "ax.bar or ax.barh", "Compare lengths from a meaningful zero baseline."],
      ["Do payload size and latency vary together?", "ax.scatter", "Each point is one paired observation; no causal claim follows."],
      ["How spread out are latencies?", "ax.hist, ax.ecdf, ax.boxplot", "Show distribution shape or quantiles rather than only a mean."],
      ["How variable are repeated runs?", "ax.errorbar / ax.fill_between", "Supply and label what the interval represents."],
      ["Where are errors in a two-dimensional table?", "ax.imshow", "Map values to colour with a stated scale and orientation."],
    ]} />
    <Prose>Each example contains its data, runs independently and saves the SVG chart shown below it. The charts on this page came from Python 3.12 with NumPy 2.4.4 and Matplotlib 3.10.7. To reproduce them exactly, install those versions with this terminal command; other recent versions print the same numbers, though fonts and spacing can differ slightly.</Prose>
    <CodeBlock language="bash">{`python -m pip install matplotlib==3.10.7 numpy==2.4.4`}</CodeBlock>
    <Prose>Run examples in a scratch folder: savefig overwrites an existing file of the same name. The examples save and close figures so they also work without an interactive window. To experiment locally, put <Code>plt.show()</Code> before close; in a notebook, use an appropriate display backend. A backend is the renderer/display connection, not a different dataset. Each chart's caption states its numerical result, so the picture is never the only way to read it.</Prose>

    <H2>2. Build and read a training curve</H2>
    <Prose>Before writing plotting code, learn the names of the parts you will change. The drawing below is the training-curve chart built in this section, with each part labelled by the Matplotlib object that draws it. Its lines are grey so that the four colours can name kinds of object.</Prose>
    <PlotAnatomyFigure />
    <Prose>Start at the outside. The dashed border is the <strong>Figure</strong>, the whole canvas that <Code>fig.savefig</Code> writes to a file. Inside it, the shaded panel is an <strong>Axes</strong>: one plotting area with its own data coordinates, framed by its spines. The Axes owns two <strong>Axis</strong> objects, <Code>ax.xaxis</Code> and <Code>ax.yaxis</Code>; each manages a scale, its ticks, the tick labels and the axis label. Everything else drawn in the panel is an <strong>Artist</strong> added to that Axes: two Line2D lines with their markers, the title text, the legend and the annotation arrow. Figure, Axes and Axis are Artists too: “Artist” is the family name for anything Matplotlib can draw.</Prose>
    <Prose><Code>fig, ax = plt.subplots()</Code> creates one Figure containing one Axes and returns both. Methods called on <Code>ax</Code>, such as <Code>ax.plot</Code> or <Code>ax.set_xticks</Code>, change that panel. This explicit style avoids drawing on whichever pyplot panel happens to be current.</Prose>
    <Prose>The same objects form a tree: each object owns the ones drawn inside it. Which objects does one call to <Code>plt.subplots</Code> create, and what changes when it asks for two panels? Switch between the two calls under the tree.</Prose>
    <PlotObjectTreeLab />
    <Prose>With two panels, <Code>axes</Code> is an array, and <Code>axes[0]</Code> and <Code>axes[1]</Code> each own their own Axis objects and Artists. The dashed link between the two x Axis nodes is what <Code>sharex=True</Code> adds: one set of x limits for both panels. The residual exercise at the end of this lesson uses exactly this two-panel layout.</Prose>
    <H3>From a value to a position</H3>
    <Prose>A chart involves three distinct things: the measurements, the rule mapping them to positions, and the visible marks. A plotting library can change the last two while the first stays identical. The y Axis holds that rule: its limits and its scale decide where a value lands.</Prose>
    <Prose>A base-10 logarithm answers “which power of 10 gives this value?” Thus log₁₀ 1 = 0, log₁₀ 10 = 1 and log₁₀ 100 = 2. On a logarithmic scale, 1→10 and 10→100 occupy equal distances because both are tenfold changes.</Prose>
    <Prose>Measurement A is 10 ms and B is 20 ms. Can a point move without its measurement changing? Trace A or B, then change the y-axis mapping under the drawing and watch the dot while the source value stays fixed.</Prose>
    <PlotCoordinateLab />
    <Prose>Zooming to 9–21 ms moves both dots and stretches the gap between them, and the log scale puts 10 and 20 closer than the linear scale did, yet the readout's source value never changes. Read the tick labels before judging a shape. Now build the real chart from the anatomy drawing.</Prose>
    <PythonExample example={plottingExamples.curves}><Prose>Argmin returns position 2, so indexing epoch gives epoch 3. Validation loss then rises from 0.61 to 0.66 while training loss falls from 0.48 to 0.39. This is a reason to investigate generalisation, not proof of one cause from four observations.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.curves} alt="Training loss decreases from 1.10 to 0.39. Validation reaches 0.61 at epoch 3, then rises to 0.66.">Squares and a dashed line distinguish validation even without colour. The arrow marks the selected point.</PlotOutput>
    <H3>Read the code as a hierarchy</H3>
    <Prose>Figsize is in inches, not pixels: 4.5 × 3.6 inches is 324 × 259 points in the saved SVG. Constrained layout allocates room for labels at render time. The format strings o- and s-- combine marker and line style. Label supplies legend text; legend() creates the legend. Set_xticks makes the four epochs explicit. Annotate uses data coordinates for both the arrow target and the text position here.</Prose>
    <Prose>The shape check makes the one-loss-per-epoch assumption visible. Plot connects points in supplied order; it does not sort x for you. Sort paired x/y values together when chronological order is needed, never each column independently. Missing values can create gaps; filling a missing measurement with zero invents an event that may never have happened.</Prose>
    <Checkpoint prompt="Why not choose epoch 4 because its training loss is smallest?">
      <Prose>Training loss measures fit to optimisation data. Checkpoint selection here uses validation loss, lowest at epoch 3. Repeated validation-based decisions also adapt to validation data; reserve independent test data for final evaluation rather than selection.</Prose>
    </Checkpoint>

    <H2>3. Compare categories without distorting magnitude</H2>
    <Prose>Which region earned more accepted revenue, and by how much? A bar's length encodes its value, so the bars below start at zero and carry their exact values as labels.</Prose>
    <PythonExample example={plottingExamples.bars}><Prose>This is the accepted Pandas report: North contributes 10 cents and South 20. These small numbers are teaching data, not a real business estimate. Values are already aggregated; bar does not group or sum transactions.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.bars} alt="Zero-baseline bars show North at 10 cents and South at 20 cents; total 30 cents.">Direct labels make the comparison exact; the y-axis includes zero.</PlotOutput>
    <Prose>Readers compare bar lengths, so the baseline matters. The drawing below shows the same two values on one scale, once with the y axis starting at 0 and once starting at 9.</Prose>
    <BarBaselineFigure />
    <Prose>From 0, the bars are 10 and 20 units long: South's bar is twice North's, as the values are. From 9, the hatched lower 9 units of each bar are cut off, leaving visible lengths of 1 and 11, so South looks eleven times larger although the values differ twofold. A zoomed line or dot plot can reveal small changes if its scale is conspicuous; “every chart must start at zero” is too broad, but every bar chart should. For long category labels, use barh. For grouped bars, define positions and offsets and label the groups.</Prose>
    <Prose>Check the denominator and exclusions before writing the title. These are accepted paid orders, not every raw row. Revenue does not imply twice as many customers. Explain that in a caption instead of expecting readers to reconstruct the cleaning pipeline.</Prose>

    <H2>4. Preserve pairs in relationship plots</H2>
    <Prose>Do larger payloads take longer? Each request gives one (size, latency) pair, and a scatter plot keeps every pair together as one point instead of summarising the columns separately.</Prose>
    <PythonExample example={plottingExamples.scatter}><Prose>The third payload is larger than the second but slightly faster. Scatter preserves that exception. Connecting points adds a path with no measurement meaning unless the observations really are a sequence.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.scatter} alt="Payload-latency pairs: (1,9), (2,13), (3,12), (4,20), (5,25), in MB and ms.">The association is visible; other variables could influence both size and time.</PlotOutput>
    <Prose>Scatter's s specifies marker area in points squared, not radius or data units. Alpha controls transparency. Overlap can hide sample count; smaller markers, transparency, hexbin or a two-dimensional histogram may help large datasets. Colour can encode a measurement with a colourbar, but should not carry every distinction alone.</Prose>

    <H2>5. Show a distribution, not just an average</H2>
    <Prose>A histogram groups observations into bins and draws one rectangle per bin. Six request latencies are 1, 2, 2, 3, 7 and 9 ms; n above a rectangle is its observation count. With count heights, a rectangle's height is that count. With density heights, height is count ÷ (total × width), so a rectangle's area, not its height, is the fraction of the sample it holds.</Prose>
    <Prose>Does a taller bin always contain more observations? Start with the edges 0, 3, 6, 10, then choose 0, 1.5, 2.5, 10 with density heights and compare the middle bin with the wide last one.</Prose>
    <PlotHistogramLab />
    <Prose>With edges 0, 1.5, 2.5, 10, the middle bin holds 2 observations in 1 ms, so its density is 2 ÷ (6 × 1) ≈ 0.333 per ms. The last bin holds 3 observations spread over 7.5 ms: 3 ÷ (6 × 7.5) ≈ 0.067 per ms. The taller rectangle holds fewer observations. Multiply each height by its width and the areas, 2/6 and 3/6, recover the fractions. Switch back to count heights and the order flips, because height is then the count itself.</Prose>
    <PythonExample example={plottingExamples.histogram}><Prose>The bins are [0,3), [3,6) and [6,10], with the last right endpoint included. Therefore 3 belongs to the second bin. Counts are 3, 1 and 2. Unequal widths make counts versus densities especially important.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.histogram} alt="Upper panel: counts 3, 1, 2 across bins of width 3, 3, 4. Lower panel: densities approximately 0.1667, 0.0556, 0.0833, whose areas sum to one.">The first density is 3 / (6 × 3) = 1/6 per millisecond. Its area is one half: three of six observations.</PlotOutput>
    <Prose>Hist returns heights, edges and patches; underscores ignore results we do not need. Density=True normalises area, not the sum of heights. Density can exceed 1 for narrow intervals without being an invalid probability. Counts and density answer different questions, so change the y-axis label too.</Prose>
    <Prose>Too few bins hide structure; too many turn a small sample into noise. Compare plausible widths and retain raw observations where practical. Values outside supplied bin edges are not counted: compare counts.sum with the intended population. Ecdf answers “what fraction is at or below x?” without bins. Boxplot summarises quartiles and whiskers; whiskers are not automatically minimum/maximum or confidence intervals. Violin plots add a density estimate whose shape depends on smoothing.</Prose>
    <Checkpoint prompt="Use two bins with edges 0, 5 and 10 for the same six latencies. What are the two density heights, and do they add to 1?">
      <Prose>The first bin holds 1, 2, 2 and 3; the second holds 7 and 9. Both bins are 5 ms wide, so the heights are 4 ÷ (6 × 5) ≈ 0.133 and 2 ÷ (6 × 5) ≈ 0.067 per ms. They add to 0.2, not 1. Multiply each by its 5 ms width: 0.667 + 0.333 = 1. Heights have units 1/ms; height × width is the dimensionless fraction.</Prose>
    </Checkpoint>

    <H2>6. Say what your error bars mean</H2>
    <Prose>Three runs produced 10, 12 and 14 ms. Their mean is 12. Deviations are −2, 0 and 2; squaring gives 4, 0 and 4. The sample standard deviation (SD) is √((4 + 0 + 4) / (3 − 1)) = 2 ms: the spread of the runs. The standard error of the mean (SEM) is SD ÷ √n = 2 ÷ √3 ≈ 1.155 ms: an estimate of how much the mean itself would vary under independent sampling.</Prose>
    <Prose>Same points, same mean: why does the interval shrink when the bar switches from SD to SEM, and what happens when the same rows are copied? Change the two settings under the drawing.</Prose>
    <PlotIntervalLab />
    <Prose>The dots never move; only the definition of the bar changes. Copying the rows doubles n, so the computed SEM shrinks from 1.155 to 0.730 ms although no new run was made. A bar is only as meaningful as its label and the independence of the rows behind it.</Prose>
    <PythonExample example={plottingExamples.uncertainty}><Prose>A's runs are 10, 12, 14: mean 12, sample SD 2. B's are 13, 14, 15: mean 14, SD 1. Ddof=1 divides squared-deviation sums by n−1 for sample variance. Individual points reveal how little data supports the summaries.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.uncertainty} alt="A: run values 10,12,14 and mean 12 ± SD 2. B: 13,14,15 and mean 14 ± SD 1.">The bars show run-to-run spread, not a 95% confidence interval or significance test.</PlotOutput>
    <Prose>Yerr supplies nonnegative distances from each centre, not the endpoints of the bar. The drawing below shows one point at 12 whose interval should run from 11 to 15, passed to errorbar two ways.</Prose>
    <ErrorbarDistanceFigure />
    <Prose>Under <Code>yerr=[[1], [3]]</Code>, the first row is the distance below and the second the distance above, so the bar runs from 12 − 1 = 11 to 12 + 3 = 15. Under <Code>yerr=[[11], [15]]</Code>, the endpoints were passed as if they were distances, and Matplotlib draws from 12 − 11 = 1 to 12 + 15 = 27 without complaint. Errorbar draws what you supply, without estimating its statistical meaning. Fill_between(x, lower, upper) shows a band over ordered x values; smooth rendering does not validate interval assumptions.</Prose>
    <LessonTable caption="Intervals support different statements" headers={["Quantity", "Interpretation", "Needed context"]} rows={[
      ["Standard deviation", "Spread of measurements or run summaries", "Observation unit, sample size, ddof."],
      ["Standard error", "Estimated variability of a mean under a sampling model", "Dependence and estimator."],
      ["Confidence interval", "Interval from a repeated-sampling procedure", "Method, level and assumptions."],
      ["Quantile range", "Specified portion of a distribution", "Which quantiles and population."],
    ]} />
    <Prose>If runs are paired by seed or dataset, analyse paired differences when appropriate. Overlap alone is not a general hypothesis test. For construction, see the <a href="/learn/topic/hypothesis-testing-confidence-intervals">confidence-interval lesson</a>; here we communicate an already-defined quantity.</Prose>

    <H2>7. Make matrix orientation and colour explicit</H2>
    <Prose>Where does a classifier make its mistakes? A confusion matrix counts each (true class, predicted class) pair in a two-dimensional array, and imshow draws that array as coloured cells.</Prose>
    <PythonExample example={plottingExamples.heatmap}><Prose>Rows are true class; columns are predicted class. Eight true negatives and nine true positives give 17 correct classifications out of 20. Swapping the axis labels would swap the interpretation of the off-diagonal errors.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.heatmap} alt="Confusion table with true classes in rows and predictions in columns: [[8,2],[1,9]]. Colour range zero to ten.">The counts can be read independently of colour.</PlotOutput>
    <Prose>Imshow maps a two-dimensional scalar array to colour: the column index becomes x and the row index becomes y. Which way y runs depends on origin. The drawing below shows the same array with both settings and traces the cell <Code>counts[0, 1]</Code>, which holds 2.</Prose>
    <ImshowOriginFigure />
    <Prose>With <Code>origin='upper'</Code>, imshow's default, row 0 is drawn at the top, as in a printed matrix, and y increases downward. With <Code>origin='lower'</Code>, row 0 is at the bottom, as on a graph whose y axis increases upward. The traced cell stays in column 1 in both drawings; only its row position changes. Interpolation='nearest' avoids smoothing discrete counts. Fixed vmin/vmax support comparison across figures; auto-scaling each table can make different magnitudes look identical. The colourbar ties colours to values and units.</Prose>
    <Prose>Use sequential colours for ordered magnitudes and a diverging map with a meaningful centre for signed departures. Category IDs should not appear continuous. Default cell coordinates are column/row indices; extent can supply physical bounds when those match the geometry. Aspect determines the displayed x/y unit ratio, not the values. Counts and row-normalised proportions answer different questions: label which is shown.</Prose>

    <H2>8. Understand what a scale changes</H2>
    <Prose>An error that shrinks tenfold at every iteration is hard to read on an ordinary axis: after two steps it sits almost on zero. The programme plots the same four values twice, on a linear and on a logarithmic y axis, in two stacked panels.</Prose>
    <PythonExample example={plottingExamples.scales}><Prose>Each error is one tenth of the previous value. A log axis spaces equal ratios equally, producing a straight declining line. Only the position mapping changes, not the source values. Set_yticks writes the tick values as plain decimals.</Prose></PythonExample>
    <PlotOutput example={plottingExamples.scales} alt="Errors 1, 0.1, 0.01, 0.001 fall in a sharp curve on the linear axis of the upper panel and are equally spaced on the log axis of the lower panel.">Log scaling separates the small values. Read the ticks, not just the slope.</PlotOutput>
    <Prose>Ordinary log scales cannot represent zero or negative values. Do not silently replace them with tiny positives; decide whether they are invalid, censored, or need another scale. Symlog supports signed values with a specified linear region near zero. Limits crop the view rather than filter source data; disclose zooms that exclude observations.</Prose>
    <Prose><Code>plt.subplots(2, 1)</Code> returns an array of two Axes stacked vertically; <Code>(1, 2)</Code> would place them side by side. Squeeze=False keeps a two-dimensional array even for one panel; axes.flat is convenient for iterating a grid. Share axes only for compatible quantities. Separate aligned panels are often clearer than unrelated dual y-axes whose scaling can manufacture visual agreement.</Prose>

    <H2>9. Export and test the figure</H2>
    <Prose>The examples deliberately set dark styling and save the Figure object. Library functions should use local rc_context settings or accept a caller's Axes instead of unexpectedly changing global preferences. Return Figure/Axes so callers choose whether to show, save or close.</Prose>
    <LessonTable caption="Export choices affect the deliverable" headers={["Choice", "Effect", "Check"]} rows={[
      ["SVG / PDF", "Usually vector text and paths; some artists can be rasterised", "Fonts in the actual viewer."],
      ["PNG + dpi", "Inches × dpi gives nominal pixel dimensions", "Text at final display size."],
      ["bbox_inches='tight'", "Crops to content bounds", "Final pixel dimensions can change."],
      ["facecolor / transparent", "Exported background", "Contrast on its destination page."],
      ["plt.close(fig)", "Releases pyplot's figure registration", "Close saved figures in loops."],
    ]} />
    <Prose>Text size is set in points, but the reader sees it at whatever width the image is displayed. The charts here are 4.5 inches (324 points) wide with 13-point text; shown in a 340-pixel phone column, that text is about 13.6 pixels high. A 7-inch chart with 11-point text shown at the same width would be about 7.4 pixels: unreadable. Choose figsize and font size for the narrowest place the figure will appear.</Prose>
    <Prose>Test numbers before pixels: pairing, series count, finite inputs, histogram totals, units, interval definition and limits. Then inspect the saved file for clipping, unreadable labels and legend overlap. Pixel snapshots can change with fonts or renderers; they complement numerical checks.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>10. Practise a complete report</H2>
    <div className="lesson-exercise" data-lesson-exercise=""><H3>A chart can help find what the model misses</H3>
    <Prose>A residual is an observed value minus its predicted value. Plotting only observations and predictions can hide small systematic departures on a wide axis. In this invented experiment, a proposed model predicts response = 1 + input. A second panel gives those departures their own scale while retaining the same x positions.</Prose>
    <PythonExample example={plottingPracticeExamples.residual}><Prose>Positive residuals mean underprediction; negative ones mean overprediction. The last observation is two units above the proposed model. A mean residual of 0.4 alone hides where this happens. The pattern suggests checking the model and measurement process; five invented points do not prove a scientific cause or validate a replacement model.</Prose></PythonExample>
    <PlotOutput example={plottingPracticeExamples.residual} alt="Observed values versus a straight-line prediction, with residuals 0, -0.5, 0, 0.5 and 2 in an aligned lower panel.">The zero reference line means exact agreement. Both panels preserve observation pairing.</PlotOutput>
    <Checkpoint prompt="Change revenue to North 10 and South 60 cents. What else must change?">
      <Prose>Total becomes 70; South is six times North. Update the title and y limit, for example to 72. Leaving ylim at 24 clips the bar. Keep zero and the accepted-order policy.</Prose>
    </Checkpoint>
    <Checkpoint prompt="Add latency 10 without changing the histogram edges. Predict the counts and density area.">
      <Prose>The last bin includes 10, giving [3, 1, 3]. Divide each count by 7 times its width; areas still sum to 1. A value of 11 would be excluded by the supplied edges.</Prose>
    </Checkpoint>
    <Checkpoint prompt="Build a two-panel report: training/validation curves and regional revenue. What makes it ready?">
      <Prose>Use separate Axes without sharing y: loss and cents are different units. Include line labels, integer epochs, zero-baseline bars and exclusions. Save before closing, inspect the export and check that plotted arrays match the source examples.</Prose>
    </Checkpoint></div>
    <div className="lesson-exercise" data-lesson-exercise=""><H3>Independent investigation: localize a timing discrepancy</H3>
    <Prose>At distances 1, 2, 3 and 4 m, measured times are 2, 4, 7 and 8 ms. A proposed prediction is twice the distance. Before writing code, find the residuals and the distance with the largest absolute discrepancy. Build aligned measured/predicted and residual panels, label units, include a zero residual line, and export a readable figure. Keep distance/time pairs together.</Prose>
    <details><summary>Hint: share x, not the meaning of y</summary><Prose>The top panel contains actual times; the lower contains their differences from prediction. Both use milliseconds but answer different questions. Compute measured − predicted once, then plot that array; absolute values are only needed to find the largest discrepancy.</Prose></details>
    <details><summary>Worked solution and expected result</summary><PythonExample example={plottingPracticeExamples.transfer}/><PlotOutput example={plottingPracticeExamples.transfer} alt="A distance/time report with a single positive residual of 1 ms at distance 3 m.">Investigate the discrepancy at 3 m instead of silently deleting that observation.</PlotOutput></details>
    <Checkpoint prompt="Change the final measured time from 8 to 10 ms. What should change in the chart and conclusion?">
      <Prose>Residuals become 0, 0, 1, 2; the largest is now at 4 m. Recompute the array and annotation, inspect the limits, and explain the new pattern. Changing only the caption disconnects the story from the marks.</Prose>
    </Checkpoint>
    <Prose>This covers a core plotting workflow; animation, maps, 3D and statistical model checking have deeper owners. Next in this module, <a href="/learn/topic/reproducible-notebooks-experiment-structure">Reproducible Notebooks &amp; Experiment Structure</a> makes the inputs, execution state and environment behind a figure inspectable and rerunnable. Documentation and Git follow with public contracts and change history. The reader's named Next link follows the selected topics on your route.</Prose></div></section>
    <Sources alternatives={<LearningResources>
      <li><a href="https://www.youtube.com/watch?v=6gdNUDs6QPc">Benjamin Root &amp; Hannah Aizenman — Anatomy of Matplotlib, SciPy 2018</a> · A beginner video workshop on plot types, vocabulary and the object hierarchy. Follow the <a href="https://github.com/matplotlib/AnatomyOfMatplotlib">companion notebooks</a> after the coordinate investigation. The recording is older; check current APIs and layout options against the reference links.</li>
      <li><a href="https://matplotlib.org/stable/users/explain/quick_start.html">Matplotlib quick-start article</a> · A written guide to Figure/Axes/Artist ownership and common plots; useful when translating an intended picture into code.</li>
    </LearningResources>}>
      <li><a href="https://matplotlib.org/stable/users/explain/quick_start.html">Figure, Axes and explicit plotting</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hist.html">Histogram bins and density</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.errorbar.html">Error-bar distances and shapes</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.imshow.html">Images and coordinates</a></li>
      <li><a href="https://matplotlib.org/stable/users/explain/colors/colormaps.html">Choosing colour scales</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.figure.Figure.savefig.html">Saving a Figure</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.scatter.html">Scatter marker sizes and colour arguments</a></li>
      <li><a href="https://matplotlib.org/stable/users/explain/axes/axes_scales.html">Linear, logarithmic and symmetric-log scales</a></li>
      <li><a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.subplots.html">Subplot grids and squeeze behaviour</a></li>
    </Sources>
  </div>,
};
