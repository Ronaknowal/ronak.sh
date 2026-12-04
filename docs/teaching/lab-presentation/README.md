# Shared lab presentation

27 November 2026. This is a presentation follow-up to two shared lab wrappers. It is not
a lesson rewrite or a scientific re-review. The teaching skill says a lab is a drawing in
the reading flow with a small control row under it, with no card frame, banner or separate
heading ([visuals and labs](../../../skills/lesson-authoring/references/visuals-and-labs.md#figures-and-labs-belong-to-the-reading-flow)).
The skill-conformance reviews of the programming lessons found every lab framed as a card
with an eyebrow banner and its own title, and lab text that ignored the reader's text size.
No prose, program, control, control order or numerical evidence changed, and no topic file
was edited.

## Which component

The request named `Investigation` in `AnomalyDetectionShared.jsx` (`ad-investigation`).
That component is used only by the anomaly-detection lesson, and its text sizes are
already in rem. The shared `Investigation` the reviews describe is the one in
`LessonInvestigation.jsx`: `.lesson-lab nt-lab`, an 11 px eyebrow (`kicker`) and an h3
title, with Reset in the shared `Stepper` row. It renders 34 investigations in 12
published lessons: arrays and hash maps, API design, decorators, Git, iterators, linked
lists, matplotlib, OS processes, pandas, notebooks and testing. Bash and threads import the
same module for `Stepper`, and the ledger binds it in those 14 rows. This change targets it.
After the browser checks ran, other agents rewrote the decorators and iterators labs
(`DecoratorContextLabs.jsx`, `IteratorLabs.jsx`, uncommitted), which no longer use
`Investigation`. Their checks below describe the earlier topic source that both builds
contained. `AnomalyDetectionShared.jsx` is a topic-owned copy and is unchanged (see
"Other card-frame wrappers"). No math lesson uses either component.

The coordinator then added `MechanismLab` (`MechanismLab.jsx`, `workflow-labs.css`) and
`workflow-figures.css`. `MechanismLab` frames 6 labs in bash and threads.
`workflow-figures.css` styles the `.wv-figure` drawings of the API-design, bash, Git,
notebook and thread lessons.

## What changed

Five files ([source changes](source-changes.json) has hashes and the exact diff):

- **`LessonInvestigation.jsx` and `lesson-investigations.css`.**
  - `Investigation` keeps the same DOM: the kicker `p` and the title `h3` stay first.
    Both get the class `nt-lab-label`, which hides them visually (the usual clip
    pattern). The `h3` still carries the id that the section's `aria-labelledby` points
    to, so each section keeps its accessible name and its heading in the outline. The
    kicker text stays available to screen readers.
  - `.lesson-lab.nt-lab` removes the frame from `.lesson-lab` in `lessons.css`: no
    border, radius, padding or fill. The section keeps its 28 px vertical margin.
    `.lesson-lab` itself is unchanged.
  - `Stepper` is unchanged. Reset stays in the step row (Back, Step n of m, Next step,
    Reset) below the drawing.
  - Every HTML text size in `lesson-investigations.css` is in rem: control labels and
    the stepper row 0.875rem, records, chips and table cells 0.875rem (0.75rem on narrow
    screens), code and flow notes 0.8125rem, the large value 1.75rem and the deeper-section
    summary 1.125rem. Each equals the old px value at 16 px. The 620 px breakpoint is now
    38.75em. SVG text in `.nt-diagram` stays in px, because it scales with the drawing.
  - The unused `.nt-lab h3` margin rule was removed. No lab places another h3 inside an
    investigation.
- **`MechanismLab.jsx` and `workflow-labs.css`.**
  - The same pattern: the `h3` title gets `wc-lab-label` (visually hidden; still the
    `aria-labelledby` target). `.wc-lab` loses its border, radius, fill and padding.
  - Green/olive colours become the neutral charcoal/amber used by `lesson-investigations.css`:

    | Element | Before | After |
    |---|---|---|
    | Lab select/button fill, border | `#22291f`, `#5c634a` | `#191711`, `#726345` |
    | State panel border, fill | `#343830`, `#131612` | `#39332a`, `#14130f` |
    | State panel code | `#a5d3ac` (green) | `#e0c685` (the code colour of the workflow figures) |
    | Feedback bar, fill | `#afbf80`, `#1c2319` | `#ac8b48`, `#1a1812` |
    | Execution-log rule, text | `#69754e`, `#bfc8b4` | `#726345`, `#c9c3b5` |
    | Lab paragraph text | `#bebfb6` | `#c9c3b5` |

  - The lab had no px text sizes; it inherits the reader's size.
- **`workflow-figures.css`.**
  - 36 green, olive or green-grey values became neutral values of the same lightness
    (borders, fills and secondary text). Where green carried meaning:
    - **Thread operation done** (`li[data-phase="done"]`): green `#90ac81` → muted amber
      `#726345`, the control-border colour. Next stays bright amber `#d6b468` with a fill,
      and pending is the dark neutral rule `#3a362e`. The three states stay distinct.
    - **Thread-local value** (`.wv-local-value output`): green `#b2cca5` → warm white
      `#e7deca`. The shared counter stays amber `#e5c875`, so private versus shared is still
      shown by colour.
    - **Worker lane**: the solid green top rule `#82916d` → neutral `#8a8272`. Waiting is
      still the dashed amber rule `#c0a162`.
    - **Notebook values** (saved output and kernel memory): green `#b7d5ac` on `#1b251b` →
      warm white `#e7deca` on `#1c1a15`. Both were the same green before; changed values
      are still the amber `mark`.
    - **Bash producer/consumer and pipe**: green `#89996f`/`#c7d4ae` → neutral
      `#8a8272`/`#d9d1c2`. Exit statuses stay amber.
    - **Git remote and local repositories**: both were green-greys and stay neutral
      (`#7d7566` with fill `#1a1814`; `#555149`). Active fetch/integrate links stay amber.
  - All 23 px font sizes are in rem (12→0.75, 13→0.8125, 14→0.875, 20→1.25, 22→1.375,
    24→1.5, 25→1.5625, 28→1.75, 38→2.375rem). The 650 px breakpoint is 40.625em.

## Evidence

[Browser checks](browser-checks.json), using Edge with reduced motion. "Before" is
`dist-shared-investigation-before`, built from the working tree before any edit. "After"
is `dist-shared-investigation`, built from all five final files. While these builds ran,
other agents changed only the object-oriented programming and Python-basics lessons, which
use neither component. Those lessons are not in the sample.

- **Default size: 13 lessons × 1280/768/390** (39 page pairs, 93 investigations).
  - **Lessons.** Ten use the components: bash and threads (`MechanismLab`), notebooks, Git, decorators, pandas, API design, iterators, testing
    and linked lists. Three are controls that use neither: Linux basics, anomaly detection
    and algebra.
  - **What changes.** Each investigation loses its border, 24 px padding and `#0d0d0d`
    fill (`#101410` for `MechanismLab`). Its eyebrow and title are no longer visible.
    Content moves out to the column edge and up by the removed header, so each
    investigation gets 88–185 px shorter at 1280, 110–326 px at 768 and 115–218 px at 390.
    The section box keeps the column width. Pages get 291–923 px shorter. The
    workflow-figure colours change as above
    ([thread lab, before](images/before-thread-race-default-768.png) /
    [after](images/after-thread-race-default-768.png);
    [Git, before](images/before-git-branches-default-1280.png) /
    [after](images/after-git-branches-default-1280.png);
    [pandas at 390, before](images/before-pandas-alignment-default-390.png) /
    [after](images/after-pandas-alignment-default-390.png)).
  - **Nothing else moves.** Outside the investigations, every element keeps its x, width
    and height. Each moves down by exactly the height lost above it. One exception has an
    unrelated cause: on the anomaly control at 1280, one remote program block was still
    loading in one build. A re-run reversed which build it was.
  - **Controls and article.** Inside each investigation the ordered list of visible
    controls is unchanged, with no overlapping controls and nothing past the section edge.
    Article text length is identical. No page overflows, and there are no console errors.
    The three control lessons are identical.
- **Accessibility.**
  - All 93 investigations keep an accessible name. It is their title, through
    `aria-labelledby` on an `h3`. The heading and kicker are no longer visible.
  - Tabbing from just before each section reaches the same controls in the same order
    before and after, matching DOM order.
  - Reset is reached by keyboard in all 90 investigations that have one. The bash
    `bash-status` lab has no Reset in either build; that belongs to the topic.
- **Real 32 px default font, 390 and 768** (13 lessons: the ten above plus arrays,
  OS processes and matplotlib). Every page reported a 32 px html font size.
  - Control labels and the stepper row go from a fixed 14 px to 28 px.
  - **Workflow figures.** Body text goes from 14 to 28 px and labels from 12 to 24 px.
    No figure descendant passes its figure, and no figure passes the column.
  - **Investigations.** No control overlaps and no element passes its section. No section
    passes the column. Tab order is unchanged, and every focused control is on screen.
  - **Page overflow.** It is identical before and after. Notebooks overflows by 110 px and
    testing by 48 px at 390 in both builds, from content outside these components; every
    other page is 0.
  - **Images.** [Thread lab](images/after-thread-race-real32-390.png),
    [notebook figure](images/after-notebook-figure-real32-390.png),
    [Git staging at 768, before](images/before-git-staging-real32-768.png) /
    [after](images/after-git-staging-real32-768.png).
  - **Limit.** At 390 px the thread protocol select truncates its long option text when
    closed. The two worker lanes stay side by side and narrow, but fit.
- **Reduced motion.** Nothing involves motion. All checks ran with reduced motion.
- **CI.** `npm run check:repository && npm run check:content && npm run build &&
  npm run check:site-build` passed on the final source. The esbuild warnings about `>`
  in `convex-optimization.jsx` and `numerical-pdes-…jsx` come from those topics and are
  not related to this change.

## Teaching follow-ups for topic owners

Hiding the titles means each lab's question must be stated in the prose just before it,
as the skill requires. Several reviews found no such lead sentence (for example API
design §5). These are topic files and were not edited:

- arrays-strings-hash-maps, bash-scripting-command-line-automation,
  code-documentation-type-hints-api-design, decorators-context-managers,
  git-github-collaborative-version-control, iterators-iterables-generators,
  linked-lists-stacks-queues, matplotlib-scientific-plotting,
  os-processes-virtual-memory-isolation, pandas-data-wrangling-joins-grouping,
  reproducible-notebooks-experiment-structure, testing-debugging-dependency-management
  and threads-concurrency-locks-deadlocks. The coordinator should check that each lab
  now has its lead sentence.
- Some kickers carry a caveat that is now screen-reader-only. One example is "A
  MATHEMATICAL MODEL, NOT A BENCHMARK" in `DecisionTreeLabs.jsx`, which is not currently
  imported by any lesson.
- Pandas and Linux basics also contain labs that use `.lesson-lab` directly. These still
  have a frame: `PandasJoinLab`, `LinuxPathLab`, `LinuxProcessLab`, `LinuxStreamsLab` and
  `PermissionLab`.

## Other card-frame wrappers (not changed)

- **`.lesson-lab` in `lessons.css`.** It has a border, `#0d0d0d` fill and padding. Labs
  in 18 files render it directly with their own `h3`: BayesLab, BroadcastLab,
  ComplexityRecursionLabs, ConfidenceLab, ConvexOptimizationLabs, GitIndexLab,
  LinuxPathLab, LinuxProcessLab, LinuxStreamsLab, NotebookStateLab, OrderedPatternLabs,
  PandasJoinLab, PermissionLab, PythonTrace, ScientificFileLabs, SpectralLab, SqlLabs and
  numpy-foundations-labs. These include math lessons. Removing the frame from the class
  would change all of them at once, and each owns its own title. `LessonElements.jsx`
  has no lab wrapper.
- **Topic-owned `Investigation` copies with their own framed section and heading** (for
  example `ad-investigation` and `rad-investigation`): AnomalyDetectionShared,
  AutomlShared, BayesNetShared, BayesianInferenceLabs, BiasVarianceShared,
  CalibrationShared, ClusteringEvaluationLabs, DbscanLabs, EndToEndShared,
  FormulationShared, GmmShared, HeapTrieLabs, HmmShared, IcaShared, ImbalanceShared,
  KMeansHierarchicalLabs, ManifoldShared, MatrixCalculusFlowLabs, MultioutputLabs,
  MultivariateCalculusLabs, NmfShared, NumericalPdeLabs, NumericalPdeReadingPrimitives,
  OptimalTransportLabs, PacShared, PcaLabs, RademacherShared, RealAnalysisLabs,
  RecommenderLabs, RegularizationShared, ScalingShared, SelectionShared, StateSpaceLabs,
  TimeSeriesShared and ValidationShared. Each serves one topic or one module.
- **Orphaned users of `LessonInvestigation`.** `DecisionTreeLabs`, `EnsembleMethodsLabs`,
  `KnnLabs`, `NumericalMethodsLabs` and `RandomMatrixLabs` are imported by no lesson.

## Ledger

`python -B docs/teaching/lab-presentation/update-ledger-bindings.py` writes the plan
([ledger-update-plan.json](ledger-update-plan.json)). `--apply` applies it. It follows
[the reader text-size script](../reader-text-size/update-ledger-bindings.py), with one
change: it uses the ledger's own line ending, because the ledger is now checked out with
LF.

The dry run refreshes **0** rows and leaves **14** unchanged. The 14 rows are the lessons
that bind `LessonInvestigation.jsx`/`lesson-investigations.css`; five also bind
`workflow-figures.css` and two bind all five files. Each was already stale for other files
(its topic file, `Prose.jsx`, `Headings.jsx`, `Code.jsx` and others). Their bindings for
these five files are the LF Git blob hashes, while the working tree is CRLF. Applying
would therefore change no row and append no record. The plan is kept so the reviewer can
check it. Revisions, phase dates and user acceptance are not edited. Apply it only after
the independent UI review has passed.

## Outcome (27 November 2026)

The independent UI review passed ([independent-ui-review.md](independent-ui-review.md)). The ledger plan refreshes no rows: all 14 rows that bind these files were already stale on other files, and each is re-bound when its topic is revamped under `docs/teaching/skill-conformance-review/`. Open notes: `update-ledger-bindings.py` compares CRLF working-tree hashes while the ledger stores LF hashes, so normalise line endings before reusing it to refresh rows; the thread "done" rule is quieter than before (the check mark and word still carry the state).
