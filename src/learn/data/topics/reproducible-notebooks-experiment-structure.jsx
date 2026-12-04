import { Code, CodeBlock, H2, H3, Prose } from "../../components/content";
import { Checkpoint, LessonIntro, LessonTable, Sources } from "../../components/lesson-labs/LessonElements";
import PythonExample from "../../components/lesson-labs/PythonExample";
import { NotebookKernelLab, RandomStreamLab, ProvenanceLab } from "../../components/lesson-labs/NotebookLabs.jsx";
import { LearningResources } from "../../components/lesson-labs/LessonInvestigation.jsx";
import { notebookExamples } from "../notebook-examples.js";
import { notebookPracticeExamples } from "../notebook-practice-examples.js";
import { NotebookStatePicture, HiddenStateFigure, DataLineageFigure, EvaluationBoundaryFigure, ManifestIdentityFigure } from "../../components/lesson-labs/NotebookDrawings.jsx";

export default {
  title: "Reproducible Notebooks & Experiment Structure",
  readTime: "~40 min read + 90 min practice",
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot">
    <LessonIntro prerequisites="Python functions, files and environments; NumPy for the randomness and preprocessing examples."
      sections={[["1-define-what-must-be-repeatable", "The goal"], ["2-expose-hidden-notebook-state", "Kernel state"], ["3-move-calculations-into-explicit-functions", "Pure functions"], ["4-separate-inputs-code-and-results", "Project layout"], ["5-identify-the-actual-execution-environment", "Environment"], ["6-randomness-is-state-too", "Randomness"], ["7-preserve-the-experimental-boundary", "Evaluation boundary"], ["8-record-a-run-you-can-replay", "Run record"], ["9-execute-a-real-notebook-from-a-clean-kernel", "Notebook project"], ["10-review-the-handoff-not-just-the-final-cell", "Handoff review"], ["11-practise-a-handoff", "Practise"]]}>
      Make an experiment another person can rerun without inheriting your open notebook. Follow the path from hidden state to explicit inputs, checked transformations, recorded results and a fresh-kernel execution.
    </LessonIntro>
    <H2>1. Define what must be repeatable</H2>
    <Prose>You send a colleague a chart showing an adjusted mean of 18 ms. They rerun the notebook and get 28 ms—or a NameError. The chart is not enough to tell which data, offset, cell order or package environment produced 18. Reproducibility means making those dependencies visible and checking the outcome against a stated target.</Prose>
    <LessonTable caption="Choose the agreement you need" headers={["Target", "Example", "Evidence"]} rows={[
      ["Exact values or bytes", "An integer count; a content checksum", "Exact comparison under a specified contract."],
      ["Numerical agreement", "Floating-point model predictions", "A justified absolute/relative tolerance; shapes and labels checked too."],
      ["Comparable conclusions", "Variation across repeated training runs", "A defined protocol and uncertainty, not one lucky seed."],
    ]} />
    <Prose>These targets are not interchangeable. Two CSV files can contain equivalent tables but different line endings and therefore different hashes. Two GPU runs can differ numerically while supporting the same conclusion. State which result should agree and how you will decide, instead of promising universal bit-for-bit identity.</Prose>

    <H2>2. Expose hidden notebook state</H2>
    <Prose>A <strong>cell</strong> is one editable block: code executes, while Markdown explains the question, choices and result. The frontend is the editor you see. It sends code to a <strong>kernel</strong>, a running Python process, and displays the returned output. Saving the document stores the source and selected outputs; it does not save every live object in that process. Those three places can disagree.</Prose>
    <Prose>Editing a cell changes the document; it does not run the code. Running one cell updates only the names assigned there. A variable computed earlier does not become a formula that recalculates when an input changes. The drawing shows one notebook straight after an edit, with all three places on one page.</Prose>
    <NotebookStatePicture />
    <Prose>Read it from the top. The input cell has been edited from offset 2 to 5 but not run, so it carries a rose dashed outline. The calculation cell and the saved output below it still describe the earlier run. Below the dashed line, the kernel still holds the names that run wrote: offset 2 and mean 18.0. Each place is internally consistent; together they disagree.</Prose>
    <Prose>Cells are connected through the names they write and read. The inputs cell writes <Code>values</Code> and <Code>offset</Code> into the kernel. The calculation reads both and writes <Code>mean</Code>. The display reads <Code>mean</Code>. A cell's position on the screen does not make that dependency execute automatically. The lab draws this chain for the same three cells, starting right after the edit. Which cells must rerun before the saved output agrees with the source?</Prose>
    <NotebookKernelLab />
    <Prose>Each cell carries its execution count and a tag comparing it with the current source. A hatched left edge and dashed outline mark a cell whose last result came from older inputs. Try Run display first: it prints the stored 18.0 again, and the output stays stale. Run inputs and the kernel's offset becomes 5, but <Code>mean</Code> keeps 18.0 until the calculation runs. Then restart the kernel and run the calculation before anything else. Python stops with <Code>NameError: name 'values' is not defined</Code>, because a new process holds no names until a cell writes them.</Prose>
    <Prose>A short notebook with a visible chain like this is easier to inspect than a long notebook whose dependencies are spread across hidden global variables. Now check the same mechanism in Python with a second small calculation: rate × 10 gives cost. Here rate plays the role of the changed input, and cost plays the role of the previously calculated mean.</Prose>
    <PythonExample example={notebookExamples.state}><Prose>The second 20 is stale: rate changed to 3 but cost still stores 20. A fresh namespace cannot display cost at all. Executing the complete dependency chain with rate 3 produces 30. Exec is used only to model these fixed cells; it must not be used to execute untrusted user strings.</Prose></PythonExample>
    <Prose>Execution counts are clues about order, not proof that saved results match the current source. The drawing shows two ways they mislead: counts out of order, and a cell that no longer exists.</Prose>
    <HiddenStateFigure />
    <Prose>In the upper panel the counts read 6, 3, 7 from the top, so the calculation ran before the latest run of the inputs cell. A cell that set <Code>scale = 1000</Code> ran as In [2] and was then deleted. Its name is still in the kernel, so <Code>print(mean * scale)</Code> prints 18000.0, and “Run all” in this kernel would find <Code>scale</Code> again. The lower panel restarts first. The counts become 1, 2, 3, nothing defines <Code>scale</Code>, and the display stops with <Code>NameError: name 'scale' is not defined</Code>. That error is the useful result: it exposes a dependency the document no longer contains.</Prose>
    <Prose>Restart and run all clears hidden memory before executing the visible cells in order. It does not undo written files, restore a changed database, refresh a cached download or recreate your package environment.</Prose>
    <Checkpoint prompt="A saved notebook shows, from top to bottom, In [2] on the inputs cell, In [9] on the calculation and In [4] on the display. Is the saved output from the current calculation?">
      <Prose>Not necessarily. The display last ran at step 4, before the calculation's latest run at step 9, so its printed value came from whatever mean the kernel held at step 4. The counts record only the last run of each visible cell; they say nothing about deleted cells or about the values used earlier. Restart and run all, then compare.</Prose>
    </Checkpoint>

    <H2>3. Move calculations into explicit functions</H2>
    <Prose>How can a calculation stop depending on names that happen to be in the kernel? Make it a <strong>pure calculation</strong>: a function whose result depends only on its arguments and which changes nothing outside itself. The function below receives the readings and the offset explicitly.</Prose>
    <PythonExample example={notebookExamples.pure}><Prose>The offset is an explicit keyword-only argument. The function builds a new list rather than changing raw. Running the same call twice returns the same small result dictionary. Repeating a plotting cell or file write has different side effects; this example isolates computation from those effects.</Prose></PythonExample>
    <Prose>Because nothing outside the arguments matters, the function is easy to test, reuse in a script and call from a notebook. Purity is a useful boundary, not a requirement that the whole application avoid IO. Keep reading, computing and writing separate so an accidental rerun does not append duplicate results or silently overwrite evidence.</Prose>
    <Prose>Document the input contract. This tiny function assumes finite numeric measurements in a common unit; it only demonstrates an empty-input check. Real input needs schema validation, including missing values and units. The <a href="/learn/topic/code-documentation-type-hints-api-design">next lesson</a> develops that contract and its validation explicitly.</Prose>

    <H2>4. Separate inputs, code and results</H2>
    <Prose>Where should each of those pieces live on disk? One workable project layout keeps inputs, code and results in separate places:</Prose>
    <CodeBlock language="text">{`experiment/
  README.md                 # exact setup and rerun command
  requirements.txt          # recorded package environment
  data/raw/                 # original inputs or retrieval manifest
  data/processed/           # derived tables, reproducible from raw
  analysis.py               # reusable transformations
  run.py                    # explicit command-line entry point
  notebooks/01_analysis.ipynb
  tests/                    # contracts and small known examples
  runs/run-001/
    config.json
    manifest.json
    metrics.json
    figures/`}</CodeBlock>
    <Prose>The tree lists folders. The drawing shows how data moves between them, with one shape each for data files, code and run results.</Prose>
    <DataLineageFigure />
    <Prose>Follow the arrows from the top. Raw data is read-only, marked by the padlock. <Code>analysis.py</Code> reads it and writes a derived table, which can always be rebuilt from raw. <Code>run.py</Code> reads that table and writes one run folder. The notebook sits to the side and imports <Code>analysis.py</Code> to explain a run, instead of becoming the only copy of the algorithm. Give each run an explicit identifier and refuse collisions, as the lower drawing does, or document an intentional replace policy. A file called “latest.csv” alone hides which experiment a chart belongs to. This is a proposed layout; the next snippet does not require you to create these files.</Prose>
    <H3>Paths are inputs, not guesses</H3>
    <Prose>A relative path is resolved against the process working directory, not necessarily the notebook's directory. <Code>Path.cwd()</Code> helps inspect that context. A normal script can anchor resources with <Code>Path(__file__).resolve().parent</Code>; notebook cells do not normally define <Code>__file__</Code>. For automation, choose a project root or data path explicitly and check it exists. Avoid silently changing directories in a late cell just to make a read succeed.</Prose>
    <Prose>Do not overwrite original data to “clean it once.” Save the cleaning logic and a derived output. For private or very large inputs, record access instructions, schema, immutable version and checksum rather than checking the data into source control. A checksum identifies bytes; it neither grants access nor proves the data is truthful.</Prose>

    <H2>5. Identify the actual execution environment</H2>
    <Prose>The Python selected in a terminal can differ from the kernel selected in a notebook. Check <Code>sys.executable</Code> and <Code>sys.version</Code> inside the notebook, and read package versions there. Install into the intended environment with that interpreter's <Code>-m pip</Code> rather than assuming a bare <Code>pip</Code> command targets it.</Prose>
    <CodeBlock language="bash">{`python -m pip install numpy==2.3.5 nbconvert==7.17.1 nbformat==5.11.1 ipykernel==7.3.0
python -m ipykernel install --sys-prefix --name python3 --display-name "Experiment Python"`}</CodeBlock>
    <Prose>These commands are for a dedicated Python 3.12 environment; registration sets that environment's python3 kernel entry. Select the matching kernel in your notebook frontend. The examples expect Python 3.12 with these package versions. The notebook frontend itself can be installed separately; the final project below needs an execution kernel, not a browser UI.</Prose>
    <Prose>A pip freeze snapshot can record installed packages, but it is not a portable, fully specified environment by itself. Also record Python, platform and relevant native libraries; distinguish direct dependencies from transitive resolutions. GPU work adds drivers, accelerator libraries and hardware. A lockfile or container narrows uncertainty but does not capture an external dataset or every hardware-dependent operation.</Prose>

    <H2>6. Randomness is state too</H2>
    <Prose>A pseudorandom generator stores a state and advances it as you request values. A <strong>seed</strong> initializes that state; it is not attached separately to every future result. If two parts of an experiment share a generator, a new request in one part can change which values the other receives.</Prose>
    <Prose>The lab draws a generator as a short tape of values with a cursor; each request takes the next value. The tape values are invented for the picture, not NumPy output. If preprocessing asks for one more draw, which value reaches the model?</Prose>
    <RandomStreamLab />
    <Prose>With one shared stream, preprocessing and the model take turns on one cursor, so a second preprocessing draw moves the model from 8 to 1. Switch to spawned child streams: <Code>SeedSequence(7).spawn(2)</Code> derives two independent child seeds from the root seed, one per consumer. Each child stream has its own cursor, so the model's first value stays 7 however many values preprocessing takes. The NumPy programme checks the same mechanism on real generator state.</Prose>
    <PythonExample example={notebookExamples.random}><Prose>Constructing two generators from seed 7 repeats the same draws in this checked environment. Reusing one generator advances its state, so successive arrays differ in this example. Child streams keep an extra data-splitting draw from consuming the model's random sequence.</Prose></PythonExample>
    <Prose>Equal random samples are not logically impossible: chance can produce repeats. In this example the two five-integer draws happen to differ. The important rule is state advancement, not a promise that every pair of draws must be different.</Prose>
    <Prose>Put generator construction at a deliberate run boundary. Reseeding every batch can repeat samples accidentally; using one global generator makes unrelated cells affect future draws. Record how streams are allocated as well as the root seed. Standard-library random, NumPy and model frameworks have distinct random-state systems.</Prose>
    <Prose>A seed alone does not guarantee identical results across library versions, algorithms, hardware, thread scheduling or nondeterministic kernels. NumPy's generator compatibility has environment and call-sequence qualifications. Record relevant versions and use exact saved split IDs when membership is important. If an algorithm is stochastic, evaluate multiple runs under a fixed protocol rather than selecting a favourable seed.</Prose>

    <H2>7. Preserve the experimental boundary</H2>
    <Prose>A preprocessing statistic, such as the mean used to centre values, must come from training data only. Take training values 10, 20 and 30, one validation value 100, and centre each value by subtracting a fitted mean. The drawing compares a correct fit with a leaky one.</Prose>
    <EvaluationBoundaryFigure />
    <Prose>In the upper panel the bracket covers only the three training values, so the fitted mean is 20 and the validation value is centred to 100 − 20 = 80. In the lower panel the bracket also covers 100. The mean moves to 40 and the same validation value becomes 60: the evaluation now depends on the row it is supposed to test. The programme computes both pipelines.</Prose>
    <PythonExample example={notebookExamples.leakage}><Prose>The four printed numbers are the drawing's: training mean 20, centred value 80, leaked mean 40, incorrect centred value 60. The second pipeline is perfectly repeatable and still an invalid evaluation.</Prose></PythonExample>
    <Prose>Split before learning preprocessing statistics. Fit imputation, scaling and feature selection on training data, then reuse the fitted transformation. Record row identifiers and split rules. Time forecasting needs chronological boundaries; repeated users or patients may need group separation. A random row split is not universally appropriate.</Prose>
    <Prose>Keep a record of hypotheses and evaluation choices before inspecting the final test set. Track failed runs as failures, not missing rows in a summary that only includes successes. Reproducibility lets someone repeat your procedure; validity asks whether that procedure answers the scientific question. You need both.</Prose>

    <H2>8. Record a run you can replay</H2>
    <Prose>A <strong>manifest</strong> is a small record connecting an output to its inputs and decisions. <strong>Provenance</strong> means the account of where that output came from. The drawing shows the manifest that the programme later in this section writes.</Prose>
    <ManifestIdentityFigure />
    <Prose>Each ingredient on the left has an arrow to the result, because changing any of them can change it: the exact data bytes (identified by their sha256 digest), the configuration, the code revision and the environment. A <strong>cache key</strong> is the value a later run looks up to decide whether a saved result can be reused. A trustworthy key is the whole tuple at the bottom, not the file name.</Prose>
    <Prose>The lab places a saved manifest beside a new run. Each row is one ingredient; a rose row differs from the saved one, and “in key” marks the ingredients the cache key compares. Does the same file name mean the same experiment?</Prose>
    <ProvenanceLab />
    <Prose>The lab opens on a new data file with the old name: the bytes and their digest differ, but a file-name key matches and reuses 18. Here the reused number happens to be right. Choose data [10,20,60] and the same key reports 18 while a fresh run gives 28. Switch the key to all ingredients and every change triggers a recalculation, including the one whose answer would have agreed. The environment is held fixed in this lab; external services, nondeterminism and undeclared inputs need their own policies.</Prose>
    <PythonExample example={notebookExamples.manifest}><Prose>The manifest connects exact input bytes, configuration, environment and result. Reloading its config reconstructs the calculation and returns count 3 / mean 18. The temporary directory is deleted after the example; a real run should save to a persistent, uniquely named run folder.</Prose></PythonExample>
    <Prose>The seed is recorded for consistency with a broader experiment schema, but this particular mean calculation uses no randomness. A frozen dataclass prevents field reassignment, not recursive mutation of nested lists. Here the configuration contains only scalar values. Its field names make choices explicit; they do not validate arbitrary input JSON automatically.</Prose>
    <LessonTable caption="A run record should answer these questions" headers={["Question", "Record", "Limit"]} rows={[
      ["Which data?", "Version, checksum, schema, split IDs", "A local path alone may later point to different bytes."],
      ["Which code?", "Commit plus any uncommitted patch, or archived source", "The example's lesson-example-v1 label is illustrative, not a Git hash."],
      ["Which settings?", "Serialised configuration and seed/stream policy", "Defaults can change between releases."],
      ["Which environment?", "Interpreter, dependencies, platform, relevant hardware", "A single package version is not the whole environment."],
      ["What happened?", "Metrics, output paths, warnings, status and failure details", "Do not label a partially completed run successful."],
    ]} />
    <Prose>The helper reads trusted inline numeric JSON, not arbitrary uploaded data; a production entry point needs validation. A data hash detects byte changes, not whether changed data gives the same mean. Cache keys must include all inputs that affect a result—data, config, code and relevant environment—not just the filename.</Prose>

    <H2>9. Execute a real notebook from a clean kernel</H2>
    <Prose>This project creates an actual notebook and executes its three code cells through nbconvert. Run it in a new scratch directory with the python3 kernel configured above. It refuses to replace either named notebook if it already exists. The source notebook is saved before execution; a separate file records executed outputs.</Prose>
    <PythonExample example={notebookExamples.execute}><Prose>The fresh kernel defines inputs, calculates adjusted values, then checks and prints 18.0. The executed notebook records execution counts 1, 2 and 3. The meaningful acceptance criteria are the assertions and successful execution, not the appearance of sequential counts alone.</Prose></PythonExample>
    <Prose>Download the generated <a href="/learn-assets/notebooks/offset-analysis.ipynb" download>source notebook</a> or <a href="/learn-assets/notebooks/offset-analysis.executed.ipynb" download>executed notebook</a>. Inspect code before running any downloaded notebook: notebook execution has the same access to files and services as ordinary Python.</Prose>
    <Prose>Timeout is a per-cell bound in seconds. The execution path is explicit. <Code>allow_errors=False</Code> stops on an unexpected failing cell instead of creating an apparently successful analysis containing errors. Deliberate teaching failures can be caught and explained inside a cell; do not suppress every error just to reach the final plot.</Prose>
    <CodeBlock language="bash">{`jupyter nbconvert --to notebook --execute offset-analysis.ipynb --output offset-analysis.checked.ipynb --ExecutePreprocessor.timeout=60`}</CodeBlock>
    <Prose>This is the command-line equivalent for an existing trusted source notebook. Use a fresh output name if preserving prior evidence. Headless execution is especially valuable in continuous integration because it tests a clean process rather than your interactive session. It does not automatically check network inputs, scientific assumptions or outputs without assertions.</Prose>

    <H2>10. Review the handoff, not just the final cell</H2>
    <LessonTable caption="Ready-to-share checks" headers={["Check", "Concrete action", "Failure to catch"]} rows={[
      ["Fresh execution", "Restart and run all; run automation from the declared directory", "Hidden variables or wrong paths."],
      ["Inputs and environment", "Follow the README in a new environment", "Undocumented packages, unavailable data or wrong kernel."],
      ["Assertions", "Check counts, schema, totals and selected known outputs", "A pipeline that runs but silently changes meaning."],
      ["Side effects", "Separate raw/derived files and protect output collisions", "Duplicate appends or overwritten evidence."],
      ["Privacy", "Inspect source, outputs, tracebacks and metadata", "Credentials, private paths or sensitive sample records."],
      ["Narrative", "Explain question, choices, evidence and limitations", "A sequence of unexplained code cells."],
    ]} />
    <Prose>Large outputs can slow notebooks and obscure meaningful changes. Keep compact representative outputs with useful captions and link large artifacts. Clearing an output may reduce noise but removes visible evidence; preserve an executed artifact separately where appropriate. If a secret was exposed, deleting the visible cell is not enough—rotate it and address stored history.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>11. Practise a handoff</H2>
    <div className="lesson-exercise" data-lesson-exercise=""><H3>Independent investigation: identical answer, different evidence</H3>
    <Prose>A greenhouse sensor logs three temperature readings in degrees Celsius, stored as the trusted JSON bytes [12,18,27]. The sensor reads high, so the analysis subtracts a calibration of 3 °C from every reading before averaging. Write a standalone program that builds a replay package for this analysis. It must preserve the raw bytes, the program's own source bytes and a JSON manifest containing their hashes, the calibration, the Python version, the result and a completion status. Recompute the identity from the saved ingredients, then rerun the calculation from the saved files. Work out the count and calibrated mean by hand first and assert them.</Prose>
    <Prose>Then construct a different three-reading file that gives exactly the same calibrated mean. Show that your comparison reports a different identity even though the two result dictionaries compare equal. A correct solution must not treat the two as the same run. Finally, explain what you would add if the calculation depended on a package, an operating-system library or an external service.</Prose>
    <details><summary>Hint: preserve evidence separately from its digest</summary><Prose>Hash exact bytes with sha256; keep the bytes too, because a digest cannot reconstruct them. Encode the ingredients with a stable key order. Read your script through <Code>__file__</Code> in this standalone program. A manifest should describe a completed result only after calculation succeeds. For the second file, remember that the mean depends only on the count and the total.</Prose></details>
    <details><summary>One complete replay package and changed-data check</summary><PythonExample example={notebookPracticeExamples.notebookTransfer}/><Prose>The temporary folder makes this exercise rerunnable; use a uniquely named persistent run directory when retaining evidence. The code stores actual source bytes, replacing the earlier illustrative revision label. It recalculates with the current function; it does not execute arbitrary archived source or prove that an untrusted manifest is truthful. Only Python is recorded because this calculation uses the standard library; broader dependencies need a broader environment record, such as pinned package versions, the operating-system library versions, and the external service's version or a saved copy of its response.</Prose></details>
    <Checkpoint prompt="Modify the generated notebook from §9 to use offset 8. Which values and checks should change?">
      <Prose>The adjusted values become [2,12,22], and the mean is 12.0. Update the assertion from 18.0 to 12.0. Use a new folder or explicit new filenames, then execute the whole notebook in a new kernel. Do not merely edit the saved output text.</Prose>
    </Checkpoint>
    <Checkpoint prompt="In your replay package, a colleague records the calibration as 3.0 instead of 3. The readings are the same bytes. Does the identity change, and should it?">
      <Prose>It changes: <Code>json.dumps</Code> writes <Code>3</Code> and <Code>3.0</Code> differently, so the encoded ingredients and their digest differ, although the calibrated mean is the same. The calculation did not change, so this is a false mismatch. Fix the configuration's type, for example by converting the calibration to float before fingerprinting, so that equal settings always encode the same way.</Prose>
    </Checkpoint>
    <Checkpoint prompt="A colleague can run every cell but gets a different random split. What should you investigate first?">
      <Prose>Check the actual kernel/interpreter, package versions, seed and generator, the call order, and the ordering of input rows before splitting. For a fixed benchmark, compare saved split IDs rather than only regenerating from a seed. Then inspect hardware or nondeterministic framework behaviour if relevant.</Prose>
    </Checkpoint>
    <Prose>You now have a small reproducible analysis, not a full experiment-tracking platform. Distributed orchestration, remote storage, dataset governance and GPU determinism need additional design. Next, <a href="/learn/topic/code-documentation-type-hints-api-design">document and type the boundaries</a> so another person can use the reusable parts correctly.</Prose></div></section>
    <Sources alternatives={<LearningResources>
      <li><a href="https://swcarpentry.github.io/python-novice-gapminder/01-run-quit.html">Software Carpentry: running Python in a notebook</a> — beginner walkthrough of cells, execution and the interface; use it if the kernel/document distinction is new.</li>
      <li><a href="https://nbconvert.readthedocs.io/en/latest/execute_api.html">nbconvert: execute notebooks programmatically</a> — hands-on follow-on for clean execution, explicit directories, errors and saved artifacts. Requires the local environment introduced in this lesson.</li>
      <li><a href="https://pyvideo.org/jupytercon-2023/five-guiding-principles-to-make-jupyter-notebooks-educational-and-reusable.html">Julia Wagemann, JupyterCon 2023: educational and reusable notebooks</a> — conference video page connecting modular code and computational narrative through Earth-observation teaching. Useful after completing your first notebook; its suggested text/code ratio is context-specific, not a requirement for your analysis.</li>
    </LearningResources>}>
      <li><a href="https://nbformat.readthedocs.io/en/latest/format_description.html">Notebook format: cells, source, execution counts and stored outputs</a></li>
      <li><a href="https://jupyterlab.readthedocs.io/en/stable/user/commands.html">JupyterLab kernel and execution commands</a></li>
      <li><a href="https://nbconvert.readthedocs.io/en/latest/execute_api.html">nbconvert: execution, working directory, timeouts and errors</a></li>
      <li><a href="https://numpy.org/doc/stable/reference/random/compatibility.html">NumPy random-stream compatibility qualifications</a></li>
      <li><a href="https://numpy.org/doc/stable/reference/random/parallel.html">NumPy: spawned random streams</a></li>
      <li><a href="https://ipython.readthedocs.io/en/stable/install/kernel_install.html">Registering a kernel for the intended environment</a></li>
      <li><a href="https://docs.python.org/3.12/library/pathlib.html">Python: explicit filesystem paths</a></li>
      <li><a href="https://docs.python.org/3.12/library/dataclasses.html">Python: configuration dataclasses and frozen fields</a></li>
    </Sources>
  </div>,
};
