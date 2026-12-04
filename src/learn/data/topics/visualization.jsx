import { Prose, H2, H3, CodeBlock } from "../../components/content";
import {
  LessonIntro,
  Sources,
} from "../../components/lesson-labs/LessonElements.jsx";
import RemoteCodeBlock from "../../components/content/RemoteCodeBlock.jsx";
import {
  ObservationToMarkFigure,
  HistogramMeaningLab,
  PixelScaleFigure,
  ScaleMeaningLab,
  TruncatedBarsFigure,
  IntervalsFigure,
  WineDistributionFigure,
} from "../../components/lesson-labs/VisualizationLabs.jsx";
import { Table } from "../../components/lesson-labs/visualization-reading-flow/VizShared.jsx";

export default {
  title: "Visualization",
  readTime: "~40 min read + plotting workflow and practice",
  content: () => (
    <div className="lesson-pilot vz-lesson">
      <LessonIntro
        prerequisites="Python arrays, a mean, proportions and units. The NumPy lesson supplies array operations; uncertainty is distinguished here and developed in the statistics lessons."
        exampleKind="Python + SVG"
      >
        Follow one question from observations to a figure somebody else can
        inspect, and learn what each plotting decision preserves or hides.
      </LessonIntro>
      <Prose opening="route">
        Sections 1–5 build the visual and statistical mechanism; sections 6–7
        run scratch and ordinary plotting routes on real Wine measurements, and
        section 8 covers export and scale. The two live investigations use
        small constructed examples, so every mark can be checked by hand.
      </Prose>
      <Prose>
        You have the same measurements in two figures. One looks like two
        distinct populations; the other looks like a single mound. Nothing was
        added to the data. Only the histogram bins changed. A visualization is a
        sequence of decisions that turns data into visible evidence. Learning
        the plotting API is useful; learning what each decision preserves or
        hides is what makes the figure trustworthy.
      </Prose>
      <Prose>
        Our practical question is whether recorded alcohol measurements differ
        across three cultivar labels in the UCI Wine dataset. We will display
        observations and distribution summaries, not train a classifier or claim
        that cultivar alone causes a chemical difference. The final programs
        carry the data identity, the chosen bins, the normalization and the
        meaning of every interval alongside their output.
      </Prose>
      <H2>1. Decide which question a mark should answer</H2>
      <Prose>
        Start with the unit of observation: one row is one measured wine. “How
        much?”, “how does it vary?”, “which values occur together?” and “how
        does it change over ordered time?” are different questions. A chart
        chooses a representation for one of them. Connecting unrelated wines
        with a line invents an order; plotting only their average removes the
        variability we wanted to inspect.
      </Prose>
      <Prose>
        Take the second question for alcohol. Every bar of a histogram is built
        from three things you can point to: observations, a statistic computed
        from them, and a mark that displays the statistic. Follow one wine
        through all three.
      </Prose>
      <ObservationToMarkFigure />
      <Prose>
        The strip at the top holds the observations: eight of the 178 rows, each
        with its <code>row_id</code> and alcohol value. Row 1 has alcohol 13.2.
        The arrow drops it onto an alcohol axis whose ticks are the bin edges,
        every 0.5 from 10.5 to 15.5. It lands between 13 and 13.5, so it adds one
        to that bin’s count; rows 2 and 4 land in the same bin, and the other
        five rows land in [14, 14.5). The statistic is that count over all 178
        rows: 35. The mark is the amber rectangle. Its left and right sides sit
        on the bin edges, so its width is 0.5, and its height is the count
        divided by n × width, 35 / (178 × 0.5) ≈ 0.393. Height times width,
        0.393 × 0.5 ≈ 0.197, is the fraction of the sample in that bin: 35/178.
      </Prose>
      <Prose>
        Change any of the three and the picture changes meaning. A different
        rule for the statistic, such as raw counts instead of count / (n ×
        width), gives the same rectangle a different height. A library may
        aggregate repeated x values before drawing a line or add a confidence
        interval by default. That operation can be useful, but it is part of
        your analysis: read the estimator and interval settings rather than
        treating the picture as a neutral view of raw rows. The question also
        decides the mark:
      </Prose>
      <Table
        caption="Choose the comparison before the chart"
        headings={["Question", "Useful mark", "Contract to preserve"]}
        rows={[
          [
            "Compare category amounts",
            "Bars or dots on a shared axis",
            "Bar lengths start at a meaningful zero; dots compare positions.",
          ],
          [
            "Inspect a distribution",
            "Histogram, ECDF, boxplot with points",
            "Bin and quantile conventions, sample sizes and outliers.",
          ],
          [
            "Inspect two measurements together",
            "Scatterplot",
            "One point per observation; units and overlap.",
          ],
          [
            "Track an ordered process",
            "Line plus observation markers",
            "Actual time or order, missing intervals and irregular spacing.",
          ],
          [
            "Inspect a matrix",
            "Heatmap plus a colour key",
            "Cell semantics, common normalization and missing cells.",
          ],
        ]}
      />
      <Prose>
        Position on a common scale makes close differences easier to inspect
        than an arbitrary area or three-dimensional volume. A bubble whose
        radius doubles has four times the area, so an area encoding needs radius
        proportional to the square root of the quantity. A three-dimensional bar
        adds perspective without adding data. Use an extra visual dimension only
        when it carries a needed variable.
      </Prose>
      <H2>2. Build a histogram from counts, widths and area</H2>
      <Prose>
        Now take eight constructed measurements small enough to check by hand:
        [1, 1, 2, 2, 3, 4, 7, 8]. Use the edges [0, 2, 4, 8], so the last bin is twice as wide
        as the others. Intervals are closed on the left and open on the right,
        except that the final right edge is included, so every observation
        belongs to exactly one bin.
      </Prose>
      <Prose>
        What does each rectangle&apos;s height mean when the widths differ? The
        drawing below shows the eight values as dots, each coloured by the bin
        that contains it, then the same bins drawn twice on one x axis: heights as
        counts, and heights as densities. Move the eighth observation or switch
        to equal widths.
      </Prose>
      <HistogramMeaningLab />
      <Prose>
        At the start, the dots at 2 sit exactly on an edge; the small arrows
        under them point into [2, 4), the bin that contains them, and the 8
        belongs to the last bin because its right edge is included. The counts
        are [2, 3, 3], but the widths are [2, 2, 4]. If heights equal counts,
        rectangle areas become [4, 6, 12]: the widest bin looks twice as large
        as the middle bin despite containing the same number of observations.
        For unequal-width bins, use a density height: count divided by the
        number of included observations and by the bin width. Here the heights
        are [0.125, 0.1875, 0.09375], and the areas 2/8, 3/8 and 3/8 sum to one.
        Switch to equal widths and the two panels take the same shape.
      </Prose>
      <Prose>
        A density height is not a probability. The probability mass represented
        by a bin is height × width. Its units are inverse measurement units, and
        a narrow bin can legitimately have density greater than one. A count
        histogram with equal widths answers how many observations fall in each
        interval; a density histogram makes areas comparable even when widths
        differ. Always name which quantity is on the y axis.
      </Prose>
      <H3>What a different binning actually changes</H3>
      <Prose>
        Changing edges reassigns observations. It can expose structure or create
        a misleading appearance from a small sample. Inspect more than one
        defensible width and origin, and show the sample size. A smooth density
        curve also makes a choice: its bandwidth controls how much neighbouring
        observations blend. It can extend beyond physically meaningful values.
        When binning is the main concern, an empirical cumulative distribution
        offers another view: at x it reports the fraction of observations at or
        below x, with no bins to choose.
      </Prose>
      <Prose>
        If a display range excludes observations, record how many. The scratch
        function&apos;s density normalizes over included observations, matching
        the NumPy histogram contract. That conditional view differs from
        silently claiming to show the full sample. The half-unit Wine edges in
        section 6 cover all 178 rows; the lab above always includes its eight
        values.
      </Prose>
      <H2>3. A scale translates a number into a position</H2>
      <Prose>
        Suppose a horizontal plotting region begins at pixel 40 and ends at
        pixel 440, and the data range is [0, 100]. Where does the value 25 go?
      </Prose>
      <PixelScaleFigure />
      <Prose>
        Start at pixel 40, then travel one quarter of the 400-pixel width: 25 is
        a quarter of the way from 0 to 100, so it lands at 40 + 100 = 140. In
        general, position = first pixel + (value − data minimum) / (data
        maximum − data minimum) × pixel width. SVG y coordinates increase downward, so the
        vertical pixel range is reversed when larger values should appear
        higher.
      </Prose>
      <Prose>
        That rule gives equal space to equal differences. A logarithmic axis
        replaces the difference by a ratio. Where does the same value sit on
        each kind of axis, when both run from 1 to 100?
      </Prose>
      <ScaleMeaningLab />
      <Prose>
        At 10 the two markers part company: the linear axis puts 10 just 9/99
        of the way along, the logarithmic axis halfway, because 1→10 and
        10→100 are both a factor of ten. Equal ratios occupy equal distances,
        so the ticks 1, 2, 5, 10, 20, 50 and 100 spread across the whole
        logarithmic axis, while on the linear axis 1, 2 and 5 would all sit in
        its first 5%. The tick labels stay in the
        data's own units; you have changed the coordinate mapping, not secretly
        replaced the measurement by its logarithm. Ordinary logarithms require
        positive values. Zeros and negative residuals need another declared
        representation, not a tiny invented replacement.
      </Prose>
      <Prose>
        A bar adds one more rule: its length runs from a baseline. The drawing
        shows the amounts 100 and 110 as bars from two different baselines.
      </Prose>
      <TruncatedBarsFigure />
      <Prose>
        From 0, the lengths are 100 and 110 and the bars look nearly equal,
        which is honest: 110 is 10% more than 100. From 99, the lengths are 1
        and 11, and the second bar looks eleven times larger. Bar length is read
        as amount, so a bar chart needs its zero. When the small difference is
        the point, show the values as positions on a focused axis instead of as
        truncated lengths. A line plot need not always start at zero, but its
        limits must still be clear.
      </Prose>
      <Prose>
        Aspect ratio changes the apparent steepness of a trend. For geometry
        where a circle must remain circular or distance in the same physical
        units matters, use equal axis scaling. For alcohol versus colour
        intensity, the units differ; choose a readable layout and label both
        units. Two panels intended for direct comparison should share a scale
        unless their differing scales are conspicuous and justified.
      </Prose>
      <H2>4. Show what the summary leaves out</H2>
      <Prose>
        Two groups can have the same mean and very different observations.
        Values [4, 4, 4, 4] and [1, 1, 7, 7] both average 4; only the second is spread
        out. Draw the points or a distribution when that spread matters.
        Overplotting creates another failure: ten identical points can look like
        one. Transparency, a count-based two-dimensional bin, or explicitly
        labelled jitter can reveal multiplicity. Jitter changes the displayed
        position and must not be mistaken for a new measurement.
      </Prose>
      <Prose>
        An error bar has the same problem in a smaller space: a bracket around a
        mean can describe three different things. Here are ten constructed
        measurements with all three drawn around the same mean.
      </Prose>
      <IntervalsFigure />
      <Prose>
        Read the brackets from top to bottom. The first is the mean ± one sample
        standard deviation, 6 ± 2.211: it describes the observed values, and
        eight of these ten lie inside it. The second is a 95%
        confidence interval for the mean. Its half-width is a t quantile times
        the standard error SD/√n: 2.262 × 2.211/√10 ≈ 1.58, so it runs from 4.42
        to 7.58. It is narrower because averaging ten values cancels much of
        their variation, and it says nothing about where single values lie. The
        third is a 95% prediction interval for one new measurement, 2.262 ×
        2.211 × √(1 + 1/10) ≈ 5.25 on either side, from 0.75 to 11.25: wider than
        the spread, because a new value carries its own variation plus the
        uncertainty in the mean. Both 95% intervals assume independent draws
        from one roughly normal population; the SD bracket assumes nothing. A
        percentile interval, the range enclosing a stated fraction of the
        observed values, is a fourth display and also describes values, not a
        parameter.
      </Prose>
      <Prose>
        So a bracket needs a caption that says which of these it is. The Wine
        program in section 6 shows mean ± one sample standard deviation and
        labels it as spread. It does not infer a population confidence interval
        from an unspecified sampling design. Repeated runs of one fixed dataset
        introduce another unit: an interval across random seeds measures run
        variability under that experiment, not automatically uncertainty across
        new people, instruments or sites. The{" "}
        <a href="/learn/topic/sampling-measurement-experimental-design">
          sampling lesson
        </a>{" "}
        and the{" "}
        <a href="/learn/topic/hypothesis-testing-confidence-intervals">
          confidence interval lesson
        </a>{" "}
        develop the sampling assumptions behind these intervals.
      </Prose>
      <Prose>
        Use colour for a reason. Unordered cultivar labels need distinguishable
        categories, not a rainbow suggesting rank. A nonnegative magnitude uses
        a sequential scale; a signed difference can use a diverging scale
        centred at its meaningful zero. Keep missingness distinct from a
        measured zero. Supplement colour with symbols, line styles, direct labels
        or an exact table, so the interpretation survives greyscale and
        different colour perception.
      </Prose>
      <H2>5. Own the transformation, then use the plotting engine</H2>
      <Prose>
        Our scratch route handles two operations: assign observations to explicit
        bins, then map data coordinates to drawing coordinates. It does not
        attempt to rebuild text layout, fonts and every interactive renderer.
        The same count and density arrays go into an SVG written from rectangles
        and into Matplotlib. Matching the numerical representation first is more
        informative than judging whether two screenshots look similar.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/visualization/visualization_pipeline.py"
        filename="visualization_pipeline.py"
        title="Complete histogram, coordinate mapping and real-data figure workflow"
      />
      <Prose>
        <code>bisect_right</code> finds the bin boundary in logarithmic time for
        arbitrary sorted edges. A special final-edge rule keeps the last interval
        closed. With n observations and k bins, this implementation uses
        O(n log k) time and O(k) additional count storage. For uniform bins, a
        careful arithmetic index or an optimized NumPy histogram can do the
        repeated assignment efficiently; use the tested library path for large
        arrays. The explicit reference remains useful for weights, boundary
        conventions and diagnostics.
      </Prose>
      <Prose>
        The SVG function applies the section 3 scale formula to each bin&apos;s
        left and right edges and density height. Rectangle width is the
        transformed interval width, not an arbitrary fixed number. Reversing the
        y pixel range puts zero at the bottom. It writes actual tick values and
        units. The Matplotlib route delegates rendering to{" "}
        <code>Axes.stairs</code>, which draws our exact edges and densities.
        This is the bridge between the two routes: the same statistic, rendered
        twice.
      </Prose>
      <H2>6. Run a real question on an inspectable dataset</H2>
      <Prose>
        Download the{" "}
        <a
          href="/learn-assets/neural-training-diagnostics-reproducible-experiments/wine.csv"
          download
        >
          Wine CSV
        </a>
        : 178 samples, 13 chemical measurements and three cultivar labels. UCI
        attributes the dataset to Stefan Aeberhard and M. Forina and distributes
        it under CC BY 4.0. The file uses labels 0, 1, 2. This observational
        collection supports exploratory comparisons within its source setting;
        it is not a wine-quality score or a representative survey of every
        wine.
      </Prose>
      <CodeBlock
        language="bash"
        filename="run_visualization.sh"
      >{`python -m pip install numpy matplotlib
python visualization_pipeline.py --data wine.csv --output figures`}</CodeBlock>
      <Prose>
        The first exported figure is the manually mapped full-sample histogram.
        The two-panel Matplotlib figure compares cultivar distributions on
        identical edges and then shows their means with sample-spread bars.
        Normalizing each cultivar to area 1 allows shape comparison despite
        group counts 59, 71 and 48. It removes absolute count information from
        height; the legend keeps n visible. The separate JSON file keeps counts,
        edges, group summaries, package versions and the CSV digest. Do the
        three cultivars differ in alcohol? The drawing below overlays their
        density outlines on one axis, from the counts in that JSON file.
      </Prose>
      <WineDistributionFigure />
      <Prose>
        The outlines and the table use the counts{" "}
        <code>visualization_<wbr />pipeline.py</code> writes to{" "}
        <code>figure-<wbr />data.json</code> (run with NumPy 2.3.5 and Matplotlib
        3.11.2; a rerun with NumPy 2.4.4 and Matplotlib 3.10.7 writes the same
        counts, means and standard deviations). Cultivar 1, the dashed outline,
        sits toward lower alcohol, with mean 12.279; cultivar 0 is highest at
        13.745 and cultivar 2 lies between at 13.154. Each has a sample SD
        near 0.5, and the cultivar 2 bar below the outlines overlaps both of
        the others. The shifted
        distributions show an association in this dataset; their overlap
        explains why one alcohol threshold is not a complete cultivar
        classifier. One-dimensional summaries cannot capture the relationships
        among thirteen measurements. The next program adds a second measurement
        without pretending to estimate a causal effect.
      </Prose>
      <H2>7. Matplotlib, seaborn and Plotly are different layers of control</H2>
      <Prose>
        Matplotlib&apos;s Figure is the complete canvas; an Axes is a plotting
        region with scales, labels and artists such as lines. An axis is one
        coordinate direction, so “Axes” does not mean only the x and y tick
        marks. Keep explicit <code>fig, ax</code> references when building
        multi-panel figures; it avoids accidentally drawing into whichever plot
        happens to be current.
      </Prose>
      <Prose>
        seaborn maps table columns to visual roles and supplies statistical
        plotting conventions. Its <code>histplot</code> example declares edges,
        density and <code>common_norm=False</code> so each cultivar is
        normalized independently. Otherwise a grouped density may represent each
        group&apos;s contribution to the combined sample. Inspect defaults for
        estimators and error bars on other plot types; an API call can include
        an analysis choice.
      </Prose>
      <Prose>
        Plotly provides interactive traces, hover and browser export. Here each
        trace keeps a cultivar, row ID, alcohol value and colour-intensity
        value. Hover adds inspection but does not replace visible axis labels or
        a static description. The complete program exports a self-contained HTML
        file with its JavaScript bundled; a CDN-backed file is smaller but needs
        network access. The example does not upload the data.
      </Prose>
      <RemoteCodeBlock
        source="/learn-code/visualization/visualization_library_views.py"
        filename="visualization_library_views.py"
        title="Explicit seaborn normalization and a local Plotly scatter export"
      />
      <CodeBlock
        language="bash"
        filename="run_visualization_libraries.sh"
      >{`python -m pip install pandas seaborn matplotlib plotly
python visualization_library_views.py --data wine.csv --output figures`}</CodeBlock>
      <H2>8. Make the exported figure a reproducible result</H2>
      <Prose>
        A figure&apos;s delivery format changes what remains usable. SVG and PDF
        keep vector geometry and are useful for lines, labels and print;
        millions of points can make them enormous. PNG fixes a pixel resolution
        and is often efficient for dense raster content. A high-DPI file does
        not repair tiny text or a misleading axis. Export at the intended
        physical size, inspect that size, and check clipped labels before
        sharing.
      </Prose>
      <Prose>
        For very large scatterplots, rendering fewer points can hide rare
        events. Use aggregation with a declared count or density interpretation,
        or a representative sampling policy with rare-event inspection. Keep the
        full numerical analysis separate from any display reduction. In a
        microscope field, for example, a handful of rare objects may be the
        scientific result: replacing all pixels with a smooth average destroys
        precisely the evidence that matters.
      </Prose>
      <Prose>
        Keep the figure-generation code, input identity, transformations, seeds
        where used, scale and normalization settings and software versions with
        the result. Include a caption stating observation unit, sample sizes and
        interval meaning. Check a monochrome view and a narrow display. A
        beautiful figure becomes research evidence only when another person can
        recover what each mark represents and reproduce the important
        calculation.
      </Prose>
      <section
        className="lesson-ending lesson-ending--practice"
        data-lesson-ending="practice"
      >
        <H2>9. Practice: defend the figure, not just its style</H2>
        <div className="lesson-exercise" data-lesson-exercise="">
          <H3>1. Another library&apos;s edge rule</H3>
          <Prose>
            A colleague bins five values [1, 3, 3, 6, 9] with{" "}
            <code>pandas.cut(values, [0, 3, 9])</code>, whose default intervals
            are closed on the right: (0, 3] and (3, 9]. Find the counts, density
            heights and areas, and say which bin contains 3. Then recount with this
            lesson&apos;s left-closed rule on the same edges.
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              Divide each count by both n and the bin width. Only the values on
              an edge can change bins when the convention changes.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              Closed on the right, both 3s belong to (0, 3]: counts [3, 2], widths
              [3, 6], densities 3/(5 × 3) = 1/5 and 2/(5 × 6) = 1/15, areas 3/5
              and 2/5. With the left-closed rule, [0, 3) holds only the 1 and
              [3, 9] holds 3, 3, 6, 9: counts [1, 4], densities 1/15 and 2/15, areas
              1/5 and 4/5. The data did not change; the edge convention moved
              two observations, so a caption should name it.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise" data-lesson-exercise="">
          <H3>2. Repair a compelling exaggeration</H3>
          <Prose>
            A report draws counts 10 and 1000 as bars on a logarithmic y axis,
            with both bars starting at 1. Measure each bar&apos;s length in
            decades, compare the length ratio with the data ratio, and propose a
            better figure.
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              On a logarithmic axis, length from 1 to a value v is log₁₀(v)
              decades. Ask what happens if the bars start at 0.1 instead.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              The bars are 1 and 3 decades long, a length ratio of 3 for a data
              ratio of 100. The baseline 1 is arbitrary: starting at 0.1 gives
              lengths 2 and 4, a ratio of 2, and a logarithmic axis has no zero
              to start from. Bar length on a logarithmic axis therefore encodes
              nothing about amount. Draw the two counts as points on the
              logarithmic axis, where position compares ratios, or as bars from
              0 on a linear axis with the values printed; state that 1000 is 100
              times 10.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise" data-lesson-exercise="">
          <H3>3. Name the interval that was drawn</H3>
          <Prose>
            Twenty-five measurements have sample standard deviation 10. A figure
            shows the mean with a bar of ± 2 and the caption “mean ± SD”. What
            was actually drawn, and what caption fits it?
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              Compare 2 with 10 and with 10 divided by the square root of the
              sample size.
            </Prose>
          </details>
          <details>
            <summary>Solution</summary>
            <Prose>
              10/√25 = 2, so the bar is ± one standard error of the mean, not ±
              one SD; a spread bar would be ± 10, five times wider. Caption it
              “mean ± 1 standard error (SD/√n, n = 25)” and say it describes the
              uncertainty of the mean, not where individual measurements lie.
              Even ± 1 standard error is not a 95% interval: under the usual
              independent, roughly normal assumptions that needs about
              t(0.975, 24) × 2 ≈ 2.064 × 2 ≈ 4.13 on either side.
            </Prose>
          </details>
        </div>
        <div className="lesson-exercise" data-lesson-exercise="">
          <H3>4. Make a figure somebody else can reproduce</H3>
          <Prose>
            Change the Wine workflow to <code>malic_acid</code>. Compare an ECDF and a
            common-edge histogram by cultivar. Include row counts, a numerical
            table and one deliberate bin-width change. Explain which conclusion
            survives the change.
          </Prose>
          <details>
            <summary>Hint</summary>
            <Prose>
              An ECDF sorts observations and increments cumulative mass by 1/n.
              Repeated observations jump together.
            </Prose>
          </details>
          <details>
            <summary>Acceptance criteria</summary>
            <Prose>
              Each ECDF reaches 1, is nondecreasing and keeps duplicate-value
              mass; every histogram uses declared edges covering its data or
              reports exclusions. Group normalizations and labels agree between
              code and caption. Outputs include source identity and reproducible
              commands; conclusions remain descriptive rather than causal.
            </Prose>
          </details>
        </div>
      </section>
      <section
        className="lesson-ending lesson-ending--next"
        data-lesson-ending="next"
      >
        <H2>10. Carry the evidence contract into performance work</H2>
        <Prose>
          You can now trace a mark to observations, statistics and scales;
          implement binning and coordinate mapping; use plotting libraries
          deliberately; and defend an exported figure. Next,{" "}
          <a href="/learn/path/full-curriculum/gpu-accelerated-computing?module=core-frameworks">
            GPU-Accelerated Computing
          </a>{" "}
          applies the same discipline to work, memory traffic and measured
          timing. A convincing speed curve needs an explicit measurement
          boundary just as a histogram needs explicit bins.
        </Prose>
      </section>
      <Sources
        alternatives={
          <ul>
            <li>
              <a href="https://clauswilke.com/dataviz/histograms-density-plots.html">
                Claus Wilke, Fundamentals of Data Visualization: distributions
              </a>{" "}
              — illustrated book chapter for comparing binning, density and
              grouped distributions after section 2; combine its count-histogram
              discussion with our explicit unequal-width density convention.
            </li>
            <li>
              <a href="https://matplotlib.org/stable/users/explain/quick_start.html">
                Matplotlib quick start
              </a>{" "}
              — worked guide to Figures, Axes, artists, scales and labels after
              your first export.
            </li>
            <li>
              <a href="https://seaborn.pydata.org/tutorial/error_bars.html">
                seaborn: statistical estimation and error bars
              </a>{" "}
              — visual explanation distinguishing spread and uncertainty; use
              after section 4.
            </li>
          </ul>
        }
      >
        <li>
          <a href="https://numpy.org/doc/stable/reference/generated/numpy.histogram.html">
            NumPy histogram
          </a>{" "}
          — interval endpoints, exclusion and density conventions.
        </li>
        <li>
          <a href="https://clauswilke.com/dataviz/coordinate-systems-axes.html">
            Wilke: coordinate systems and axes
          </a>{" "}
          — linear and logarithmic mappings and aspect ratios;{" "}
          <a href="https://clauswilke.com/dataviz/visualizing-uncertainty.html">
            uncertainty chapter
          </a>{" "}
          — interval interpretations.
        </li>
        <li>
          <a href="https://plotly.com/python/interactive-html-export/">
            Plotly HTML export
          </a>{" "}
          — offline bundling versus CDN dependencies.
        </li>
        <li>
          <a href="https://archive.ics.uci.edu/dataset/109/wine">UCI Wine</a> —
          dataset provenance, task and licence.
        </li>
      </Sources>
    </div>
  ),
};
