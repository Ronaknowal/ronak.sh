import { Code, CodeBlock, H2, H3, Prose } from "../../components/content";
import { Checkpoint, LessonIntro, LessonTable, Sources } from "../../components/lesson-labs/LessonElements";
import PythonExample from "../../components/lesson-labs/PythonExample";
import { DebugExecutionLab, TestDiscriminationLab, DependencyConstraintsLab } from "../../components/lesson-labs/TestingLabs.jsx";
import { TestRunFigure, TracebackStackFigure, EnvironmentFigure, reportCode } from "../../components/lesson-labs/TestingFigures.jsx";
import { TestingBoundaryFigure } from "../../components/lesson-labs/TestingBoundaryFigure.jsx";
import { LearningResources } from "../../components/lesson-labs/LessonInvestigation.jsx";
import { testingPracticeExamples } from "../testing-practice-examples.js";
import { testingExamples } from "../testing-examples.js";
import { softBreaks } from "../../components/lesson-labs/LessonTextBreaks.jsx";

export default {
  title: "Testing, Debugging & Dependency Management",
  readTime: "~40 min read + 80 min practice",
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot testing-lesson">
    <LessonIntro prerequisites="Functions, exceptions, imports and simple context managers. The executable tests use only Python's standard library."
      sections={[["1-turn-an-expectation-into-evidence", "Find a bug"], ["2-build-a-test-suite-that-actually-runs", "Run tests"], ["4-debug-with-a-specific-question", "Debug"], ["6-choose-the-interpreter-before-the-packages", "Environments"], ["8-practise-and-check", "Practise"]]}>
      Reproduce a failure, fix its cause, run regression and edge-case tests, and record enough environment information for another person to repeat the result.
    </LessonIntro>
    <Prose>On a first pass, read sections 1–4 and run their examples: they need nothing beyond Python itself. Sections 5–7 matter once you set up a project with installed packages, so you can return to them before the next lesson on NumPy.</Prose>
    <H2>1. Turn an expectation into evidence</H2>
    <Prose>You change a function, get an answer, and wonder whether the answer is right. Start with a case whose answer you can work out without the program. A <strong>test</strong> records that expectation as an executable check. A <strong>bug</strong> is a mismatch between the promised behaviour and what the program actually does; a crash is only one possible symptom.</Prose>
    <Prose>A script that ran once proves only that one execution completed. A test makes a particular claim about behaviour: given these inputs, the program should return this result or raise this error. Debugging investigates a failed claim. Dependency management controls part of the environment in which that claim is evaluated.</Prose>
    <Prose>To run a standalone example, create a new folder in your editor, save the complete code under the file name shown above it, and open the editor's terminal in that folder. A terminal accepts commands that launch programs; type <Code>python early_return.py</Code> and press Enter. Use <Code>py</Code> on Windows or <Code>python3</Code> on macOS/Linux in place of <Code>python</Code> if that is your installed Python command. Code blocks contain Python unless labelled as terminal commands. The examples need Python 3.12 and its included standard library; no testing package is required.</Prose>
    <Prose>Start with a mean function for a nonempty sequence of ordinary finite numbers. The mean of 18 and 24 must be 21. You can calculate that independently before writing the test. Here is a deliberately incorrect implementation:</Prose>
    <PythonExample example={testingExamples.testingRed}><Prose>Return is inside the loop, so only 18 contributes before the function exits. Dividing 18 by the original length 2 gives 9. Changing the expected value to 9 would make the assertion pass while preserving the bug.</Prose></PythonExample>
    <Prose>Which readings actually reach the return? Below, <Code>wrong_mean</Code> is shown line by line beside the values its names refer to. The marked line is the one about to run, and the amber indentation guide marks the lines that belong to the loop body.</Prose>
    <DebugExecutionLab />
    <Prose>The trace opens finished. Step back to the start and forward again with [18, 24]: line 4 adds 18, and the very next line is 5, because <Code>return</Code> is indented as part of the loop body. The function exits before the <Code>for</Code> line can take 24, so 24 is marked “never read” and the result is 18 / 2 = 9.0. Switch the placement to “After the loop”: now the <Code>for</Code> line runs again for 24 and once more to discover that nothing is left, and only then does line 5 run, once, giving 42 / 2 = 21.0. Then try the other two inputs with both placements.</Prose>
    <Checkpoint prompt="Why would a test with the single input [18] pass even with the early-return bug? Choose a better regression case."><Prose>The first value is also the last, so both versions return 18/1. Two nonzero readings expose missing accumulation: [18,24] should produce 21. A regression test protects a previously observed failure; it is valuable because of the behaviour it distinguishes, not the number of lines it executes.</Prose></Checkpoint>
    <Prose>A useful cycle is red → green → refactor: demonstrate a failure, make the smallest correct change, then improve structure while keeping the test passing. “Red” here means the assertion really failed. The example above catches the <Code>AssertionError</Code> only so that it can print a short message; a test runner records the failure and reports it instead of hiding it.</Prose>

    <H2>2. Build a test suite that actually runs</H2>
    <Prose>A <strong>test case</strong> is one checked situation. A <strong>suite</strong> collects cases, and a <strong>runner</strong> executes them and reports failure. Unittest supplies a <Code>TestCase</Code> base class: each method whose name starts with <Code>test_</Code> becomes a check the runner can discover. A fixture is the starting data or resource arrangement for a test. These names describe roles; they are not additional algorithms to learn.</Prose>
    <Prose>Here is what a runner does with the two files you are about to save, followed from the folder down to the exit status.</Prose>
    <TestRunFigure />
    <Prose>Start at the folder. The runner imports <Code>test_metrics.py</Code>; with discovery it looks for files whose names match <Code>test_*.py</Code>. Inside the module it finds <Code>MeanTests</Code> because the class inherits from <Code>TestCase</Code>, and it collects the four methods whose names start with <Code>test_</Code>. If the class also had a helper called <Code>check_mean</Code>, the runner would not collect it: a misnamed test does not fail, it simply never runs.</Prose>
    <Prose>Each collected method follows the same three steps, shown for <Code>test_ordinary</Code>. <strong>Arrange</strong> chooses the input [18, 24] and the independently calculated answer 21.0. <strong>Act</strong> calls <Code>mean</Code> once. <strong>Assert</strong> compares the result with the expectation and produces a visible failure if the claim is false. The runner then counts the results: a test that fails an assertion is a failure, one that raises an unexpected exception is an error, and either makes the process exit with status 1 instead of 0.</Prose>
    <Prose>Save the following two files in the same folder. The implementation uses fsum for more accurate floating-point summation and gives empty and non-finite inputs explicit error behaviour. The contract assumes a sized collection of numeric readings, not arbitrary text, generators or numbers outside the practical range of float calculations.</Prose>
    <PythonExample example={testingExamples.testingSuite}><Prose>This script loads the four methods of <Code>MeanTests</Code> and executes them. subTest lets a method try several labelled inputs without hiding later cases after one assertion failure. The output says four test methods ran, not merely that four functions were defined. The script exits unsuccessfully if the suite fails.</Prose></PythonExample>
    <Prose>For normal development, run <Code>python -m unittest discover -s . -p "test_*.py" -v</Code> from that folder. Unittest imports matching modules, discovers test cases, and reports individual names and tracebacks, with timings that change from run to run. The script above runs the same class with its own runner and prints only a short summary, so its output is the same every time. The main guard keeps the tests from running merely because another module imports the file.</Prose>
    <Prose>Use equality for exact discrete results, assertAlmostEqual or an explicit tolerance for appropriate floating-point results, and assertRaises for an error contract. Unittest assertion methods remain active under optimised Python; plain assert statements can be removed with optimisation. Neither kind of assertion should replace runtime input validation in production code.</Prose>
    <Prose>If discovery reports zero tests, inspect the directory, filename pattern, TestCase inheritance and test_ method names: these are the four places in the drawing where the runner can miss a test. A successful process exit with zero discovered tests is not evidence that your implementation works.</Prose>

    <H2>3. Test boundaries, properties and interactions</H2>
    <Prose>Some answers are known directly: water's standard temperature reference points give 0°C → 32°F and 100°C → 212°F under the conversion formula. Other checks express a relationship: adding 10°C must add 18°F. Such a relationship can check many inputs without independently knowing every complete answer, but it may fail to distinguish particular bugs.</Prose>
    <Prose>Which bugs can a set of checks tell apart? Below are the correct conversion and three deliberately changed versions of it, called <strong>mutants</strong>. Choose the checks to run under the list. A mutant that passes every selected check <em>survives</em>: your evidence cannot tell it from the correct function.</Prose>
    <TestDiscriminationLab />
    <Prose>With the property alone, one mutant survives. Add reference cases one at a time and watch which mutants each one catches, and notice that the correct function passes every combination. A good set of checks is one under which no mutant you can imagine survives; mutation-testing tools automate this by making many such small changes to your code and rerunning your tests.</Prose>
    <PythonExample example={testingExamples.testingTolerance}><Prose>The three reference points check known temperatures. The translation property checks that adding 10°C changes Fahrenheit by 18°F at several starting values. The property checks how the output changes; the references check where the output sits. Use both kinds.</Prose></PythonExample>
    <Prose>An absolute tolerance is in the output's units; a relative tolerance scales with magnitude. Near zero, an appropriate absolute tolerance matters. Choose values based on the task's precision needs instead of increasing tolerances until a test stops failing. Tests that reimplement the same algorithm often repeat the same mistake; use known examples and independent properties.</Prose>
    <LessonTable caption="Build a small but deliberate case set" headers={["Case", "Question", "Example for a mean"]} rows={[
      ["Ordinary", "Does the usual path work?", "[18, 24] → 21"],
      ["Boundary", "What is the smallest valid input?", "[0] → 0"],
      ["Invalid", "Is failure explicit?", "[] raises ValueError"],
      ["Numerical", "Are special values handled on purpose?", "NaN, infinity rejected"],
      ["Regression", "Can the old bug return unnoticed?", "Two unequal readings"],
      ["Property", "What relationship holds for many inputs?", "Shift every input, shift the mean"],
    ]} />
    <H3>Mock a boundary, then test the real boundary too</H3>
    <Prose>Suppose the mean comes from a reader that normally fetches text. To ask “does my calculation handle this text?”, supply a small substitute reader returning a fixed string. This is <strong>dependency injection</strong>: the caller supplies the collaborator. A <strong>mock</strong> is a controllable substitute that can also record how it was used. It changes the question the test can answer, so keep a separate check of the real file boundary.</Prose>
    <Prose>The chain below runs from a file on disk to the printed report. The brackets on its left mark the part of the chain each kind of test exercises.</Prose>
    <TestingBoundaryFigure />
    <Prose>Read the brackets from the inside out. A <strong>unit test</strong> (amber) exercises a small behaviour: here the line conversion and the calculation, with a mock standing in for the file and the reader (dashed). An <strong>integration test</strong> connects real components: it writes a real file and reads it through <Code>open</Code>. An <strong>end-to-end test</strong> exercises the whole workflow a user would run, up to the printed report. The two programs below are the unit and integration brackets, with the same readings 18 and 24.</Prose>
    <PythonExample example={testingExamples.testingIsolation}><Prose>The injected reader returns known text without touching a disk or network. Mock records that it was called once without arguments. Setting side_effect exercises an unavailable-reader path. This verifies the calculation's interaction contract; it does not prove that opening a real file works.</Prose></PythonExample>
    <PythonExample example={testingExamples.testingIntegration}><Prose>The integration example writes an actual UTF-8 file inside a dedicated temporary directory and reads it through the real file API. Blank lines are skipped. The directory is removed when its context exits; nothing is written over a user's existing dataset.</Prose></PythonExample>
    <Prose>Mock only dependencies you need to control, not every internal method; otherwise tests can pass because the implementation has effectively been replaced. With patch, patch the name where the code looks it up, and undo changes after the test. Prefer dependency injection when it makes that boundary clearer.</Prose>
    <Prose>Unittest fixtures such as setUp and tearDown prepare and release per-test state; addCleanup can register cleanup even when later setup fails. Tests should not depend on execution order. Keep clocks, randomness, files and external services controlled where possible. A mock should not become your only evidence about a real integration.</Prose>

    <H2>4. Debug with a specific question</H2>
    <Prose>When a program crashes, Python prints a <strong>traceback</strong>: the list of function calls that were active when the exception happened. Save this program as report.py and run it. It filters out readings above 100 before averaging, and both readings it is given are above 100.</Prose>
    <CodeBlock language="python" filename="report.py">{reportCode}</CodeBlock>
    <Prose>Each active call has its own <strong>frame</strong>, which holds that call's local variables and the line it has reached. Here is the stack of frames at the moment of the error, with the traceback Python prints underneath.</Prose>
    <TracebackStackFigure />
    <Prose>Start with the last line, the exception and its message: <Code>ValueError: no readings</Code>. Then read upwards. The bottom frame, <Code>mean</Code> at line 5, is where the exception was raised; its <Code>values</Code> is an empty list. The frame above it, <Code>report</Code> at line 10, is the call that passed that empty list, and its <Code>kept</Code> shows why: the filter removed both readings. The top frame is the module level, where the program started. The traceback lists the same frames in the same order, outermost first, with the line each frame had reached.</Prose>
    <Prose>A debugger lets you stand inside those frames. Run <Code>python -m pdb report.py</Code>; pdb stops before the first line. Type <Code>c</Code> to continue: the program runs until the exception, and pdb stops inside <Code>mean</Code>. Now <Code>w</Code> prints the stack, with <Code>{">"}</Code> beside the current frame (a few frames belonging to pdb itself appear above the module level). <Code>u</Code> moves one frame up to the caller, where <Code>p kept</Code> prints <Code>[]</Code>; <Code>d</Code> moves back down. In a paused program, <Code>n</Code> runs the current line, including any call it makes, and stops at the next line of the same frame, while <Code>s</Code> follows the call into the callee's new frame.</Prose>
    <Prose>The general method: read a traceback from the final exception message back to the relevant line in your code. Reduce the input until the failure is easy to reproduce. Then ask one question: was this branch taken, is this value missing, did this array have the expected shape, or did this loop stop early?</Prose>
    <Prose>For the early-return bug in section 1, put <Code>breakpoint()</Code> just before the return in early_return.py and run the file in a terminal, or use <Code>python -m pdb early_return.py</Code>. The debugger pauses execution so you can inspect state. Remove or disable diagnostic breakpoints before unattended test or production runs.</Prose>
    <LessonTable caption="A focused pdb session" headers={["Command", "What it does", "Question it answers"]} rows={[
      ["l", "List nearby source", "Is return inside the loop?"],
      ["p values; p total", "Print an expression (one p command at a time)", "What is in memory here?"],
      ["n", "Run the next line, stepping over calls", "Does the loop run again?"],
      ["s", "Step into a function call", "Where does this value come from?"],
      ["w", "Show the call stack", "Who called this function?"],
      ["u / d", "Move to the caller / back to the callee", "What did the caller pass?"],
      ["c / q", "Continue / quit", "Resume or end the session."],
    ]} />
    <Prose>Debuggers can execute expressions, so avoid evaluating state-changing functions just to inspect them. When a notebook behaves differently from a fresh script, restart and run cells in order. For intermittent issues, record context and timestamps with logging, but avoid secrets and sensitive payloads. A print statement is evidence only for the exact state and run where it was observed.</Prose>

    <H2>5. What passing tests do not prove</H2>
    <Prose>Passing examples do not establish correctness for every input, numerical scale, operating system or dependency version. Code coverage measures which code executed, not whether the assertions were meaningful. A test that calls a function without checking anything may increase coverage while proving little.</Prose>
    <Prose>Use slow or external tests separately when they make rapid feedback impractical. Keep regression cases after fixing a bug. Run a clean, noninteractive test command in continuous integration and honour its exit status. Property-based testing can generate many boundary cases; it still needs a correct property and a realistic input domain.</Prose>
    <Prose>Many projects use pytest, a test framework installed as a package. This lesson uses unittest so every executable example runs without installing anything, and the ideas map directly. In pytest a test is a plain function whose name starts with <Code>test_</Code>, a plain <Code>assert</Code> replaces the assertion methods, <Code>pytest.approx</Code> plays the role of assertAlmostEqual, and <Code>pytest.raises</Code> the role of assertRaises. Saved beside metrics.py, these two tests mirror two of the unittest methods:</Prose>
    <CodeBlock language="python" filename="test_metrics_pytest.py">{`import pytest
from metrics import mean

def test_ordinary():
    assert mean([18, 24]) == pytest.approx(21.0)

def test_empty():
    with pytest.raises(ValueError, match="no readings"):
        mean([])`}</CodeBlock>
    <CodeBlock language="shell" filename="run-pytest.sh">{`python -m pip install pytest
python -m pytest -q`}</CodeBlock>
    <Prose>Run from the folder that also holds test_metrics.py, pytest collects both files: the two functions above and the four unittest methods, so its summary line ends in “6 passed”. Pytest also has fixtures and parametrisation that go beyond unittest's; more tests are useful when they cover new behaviour, not merely more lines.</Prose>

    <H2>6. Choose the interpreter before the packages</H2>
    <Prose>A <strong>dependency</strong> is another package your code needs. A direct dependency is one you request; a transitive dependency is requested by another package. The interpreter is the Python program executing your code. Installing a package adds it to a particular environment; it does not make every Python on the machine see it.</Prose>
    <Prose>A <strong>virtual environment</strong> is a separate interpreter setup for one project, with its own folder of installed packages. The drawing shows one machine with two of them: the system Python and a project's .venv.</Prose>
    <EnvironmentFigure />
    <Prose>Each interpreter owns its own <Code>site-packages</Code> folder, and installing puts a package into exactly one of them. The command in the middle runs the .venv interpreter's own pip, so NumPy 2.3.5 lands on the lower shelf and <Code>import numpy</Code> works whenever that interpreter runs the code. A notebook kernel or a bare <Code>pip</Code> that belongs to the system Python looks at, and installs into, the upper folder, where NumPy is missing: that is where <Code>ModuleNotFoundError</Code> comes from even though NumPy “is installed”. <Code>sys.executable</Code> tells you which interpreter is running, so it is the first thing to print.</Prose>
    <Prose>A virtual environment isolates Python package installations for a project. It is not a security sandbox and does not automatically reproduce operating-system libraries, drivers or data. Use <Code>python -m pip</Code> with the intended interpreter so installation and execution refer to the same Python.</Prose>
    <Prose>The following are terminal recipes, not Python source or fixed-output examples. Create the environment once in a project folder. The next lesson records NumPy 2.3.5, which supports Python 3.11 and newer.</Prose>
    <H3>Windows PowerShell: activation is optional</H3>
    <CodeBlock language="powershell" filename="create-venv.ps1">{String.raw`python -m venv .venv
.\.venv\Scripts\python.exe -m pip install numpy==2.3.5
.\.venv\Scripts\python.exe -c "import sys, numpy; print(sys.executable); print(numpy.__version__)"
.\.venv\Scripts\python.exe -m pip check`}</CodeBlock>
    <Prose>Calling the environment's interpreter directly avoids changing PowerShell's execution policy to activate it. If the system command is py rather than python, use that to create the environment. Do not copy another machine's executable path from an example.</Prose>
    <H3>macOS/Linux: the same idea, a different path</H3>
    <CodeBlock language="shell" filename="create-venv.sh">{String.raw`python3 -m venv .venv
.venv/bin/python -m pip install numpy==2.3.5
.venv/bin/python -c "import sys, numpy; print(sys.executable); print(numpy.__version__)"
.venv/bin/python -m pip check`}</CodeBlock>
    <Prose>These installation commands need package-index access and a compatible interpreter and platform. The exact path and pip messages vary; verify that sys.executable points inside your environment. Pinning 2.3.5 makes the next lesson's output repeatable; it is not a claim that this release is the newest or right forever. No installation is needed for the earlier standard-library examples.</Prose>
    <LessonTable caption="Diagnose environment errors by checking the boundary" headers={["Symptom", "Check", "Likely action"]} rows={[
      ["Works in terminal, fails in notebook", "The kernel's sys.executable", "Choose a kernel that uses the project environment."],
      ["Installed, still ModuleNotFoundError", "Which Python ran pip, and which runs the code", "Install with that interpreter's -m pip."],
      ["No matching distribution", "Python version, platform, requested version", "Choose a supported combination."],
      ["Unexpected module behaviour", "Local file names and module __file__", "Rename files that shadow packages, such as numpy.py."],
    ]} />

    <H2>7. Record and recreate an environment</H2>
    <Prose>Why can installing two packages fail when each installs fine on its own? In the lab, your project requests Plotter and Reader, and both of them depend on a third package, Core. Plotter accepts Core 2 and 3. Choose the range of Core versions Reader accepts and see which versions are left for both. The package names and versions are made up.</Prose>
    <DependencyConstraintsLab />
    <Prose>At the start, Reader accepts only Core 1 and Plotter only Core 2 and 3, so no column says yes in both rows and the install fails. Widening or moving Reader's range until the rows overlap gives an amber cell, and pip installs the newest version in the overlap. In a real project you cannot simply choose the range: it is written in the metadata of each Reader release, so the fix is to find a Reader release whose range overlaps.</Prose>
    <Prose>The resolver searches for a set of releases whose requirements agree. Trying another candidate after a conflict is called backtracking. If no set works, inspect the reported requirements and supported Python versions; select compatible releases or separate genuinely independent applications into environments. Forcing an install without dependencies suppresses part of the check and can leave imports or APIs broken.</Prose>
    <Prose>The two files under the lab are different records. A dependency <strong>declaration</strong> records what your project asks for: Plotter and Reader. A resolved <strong>snapshot</strong> records what is installed, including the transitive Core and any tool you installed by hand into the same environment, such as a linter or pytest. A lock workflow additionally resolves and records exact artifacts and versions according to its tool. These are related but not interchangeable.</Prose>
    <CodeBlock language="text" filename="requirements.txt">{`# requirements.txt — minimal declaration for this numerical example
numpy==2.3.5`}</CodeBlock>
    <Prose>Save that file, then install from it with the environment's Python and save a snapshot of the result to a separate file:</Prose>
    <CodeBlock language="powershell" filename="install-and-snapshot.ps1">{String.raw`.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pip freeze > requirements.snapshot.txt`}</CodeBlock>
    <Prose>On macOS/Linux, use <Code>.venv/bin/python</Code> in place of the Windows path. Freeze reports installed distributions; it is not a solver-generated, cross-platform lockfile. Keep direct requirements distinct from a snapshot so accidental local tools do not become permanent project dependencies.</Prose>
    <Prose>For a reusable package, pyproject.toml can declare project metadata, supported Python versions and dependencies. Exact pins suit a reproducible application snapshot; libraries often declare tested compatibility ranges. Neither approach justifies ignoring upgrades: update deliberately, rerun tests and review results.</Prose>
    <Prose>To check reproducibility, create a fresh environment, install from the recorded file, run pip check, then run the test command. Pip check detects dependency-metadata inconsistencies, not every API incompatibility. Record the Python version, operating system, required system libraries, data version and relevant random seeds too. Do not commit the .venv directory, credentials or machine-specific absolute paths. Only install packages from sources you trust.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>8. Practise and check</H2>
    <div className="lesson-exercise" data-lesson-exercise=""><H3>Independent investigation: test a filtered measurement report</H3>
    <Prose>Write positive_mean(text) before opening the solution. Text contains one reading per line. Skip blank lines, reject invalid or non-finite numbers, and average only strictly positive readings. Reject when no positive readings remain. For -3, 0, 6, 12 on separate lines, the answer is 9, because only 6 and 12 count in the denominator. Use ordinary finite magnitudes; arbitrary-precision and overflow policies are outside this exercise.</Prose>
    <Prose>Write tests for mixed values, one positive value, whitespace, no positive values, and a malformed/non-finite value appearing after a good value. Introduce two deliberate bugs in scratch copies: divide by the original line count, then change the selection to ≥0. Demonstrate a failing test for each, restore the correction, and run the suite again.</Prose>
    <details><summary>Hint: separate input validity from selection</summary><Prose>Parse and validate each nonblank field before deciding whether it enters the positive list. Use the selected list's length as the denominator. The [0,6,12] case catches accidental inclusion of zero: 6 would be wrong, 9 is correct.</Prose></details>
    <details><summary>One complete solution and executable suite</summary><PythonExample example={testingPracticeExamples.testingRepair}/><Prose>The four methods include multiple subcases and return a nonzero process status on failure. Change the input to 2, -4, 8: only 2 and 8 contribute, giving 5. A suite that merely checks “some number returned” would miss both introduced bugs.</Prose></details>
    <Checkpoint prompt={softBreaks("A bug report says count_above(readings, limit) also counted readings equal to the limit: count_above([5, 7, 7, 9], 7) returned 3. Write a regression test, show that it fails against the old comparison and passes after the fix, and explain why a test using [5, 9] with limit 7 would not protect this fix.")}>
      <Prose>Assert the reported case: <Code>self.assertEqual(count_above([5, 7, 7, 9], 7), 1)</Code>. With the old comparison, <Code>value {">="} limit</Code>, both 7s and the 9 count, so the function returns 3 and the test fails. With <Code>value {">"} limit</Code> only 9 counts and the test passes. The list [5, 9] contains no reading equal to the limit, so both versions return 1 and the test cannot tell them apart. A regression test must contain the feature of the input that triggered the failure.</Prose>
    </Checkpoint>
    <Checkpoint prompt="A Celsius-to-kelvin function adds 273 instead of 273.15. Which of these checks fails on it: (a) adding 10 °C adds 10 K; (b) 0 °C → 273.15 K with abs_tol=0.5; (c) the same reference case with abs_tol=1e-9? What does the answer say about choosing a tolerance?">
      <Prose>Only (c). The slope is still 1, so the difference property (a) passes: (10 + 273) − (0 + 273) = 10. The reference case sees the error, 0.15 K, but under (b) it is inside the 0.5 K tolerance, so that check passes too. Under (c) the same 0.15 K is far larger than 10<sup>−9</sup>, so it fails. Choose a tolerance smaller than the smallest error that would matter for the task, here hundredths of a kelvin, not one large enough to make the test pass.</Prose>
    </Checkpoint>
    <Checkpoint prompt={String.raw`Tests that give load_mean a Mock returning "18\n24\n" pass. The real export file starts with a header line, celsius, followed by one reading per line. What does the passing mock test not tell you, and which test would show the problem?`}>
      <Prose>The mock's text was written by the test author, so the test shows only that the calculation works on text shaped the way the author imagined; nothing in it comes from the real file format. An integration test that writes <Code>{String.raw`"celsius\n18\n24\n"`}</Code> to a temporary file and reads it with load_readings fails with <Code>{String.raw`ValueError: could not convert string to float: 'celsius\n'`}</Code> (the line still ends in its newline, because load_readings converts each line without stripping it). Decide the contract (skip one header line, or reject the file with a clear message), test it against a real file, and copy the mock's text from a real export so the fast tests keep matching the format.</Prose>
    </Checkpoint>
    <Checkpoint prompt="Write a short reproducibility hand-off for another learner.">
      <Prose>Include the required Python version, the dependency file, how to create/select the environment, the exact test command, expected test count, data assumptions and any platform limitations. Ask them to run it from a fresh environment, not your existing notebook session.</Prose>
    </Checkpoint>
    <Prose>Continue to <a href="/learn/topic/numpy-arrays-broadcasting-vectorization">NumPy</a>, where shape assertions, numerical tolerances and environment checks become especially useful.</Prose></div></section>
    <Sources alternatives={<LearningResources>
      <li><a href="https://www.youtube.com/watch?v=tIrcxwLqzjQ">CS50P, David Malan: Unit Tests</a> — beginner video with <a href="https://cs50.harvard.edu/python/notes/5/">written examples</a> for assertions, deliberately broken code and boundary cases. It uses pytest; section 5 maps its vocabulary onto the unittest examples here. The notes' folder advice is simplified: modern pytest also collects tests outside packages; consult its current import documentation.</li>
      <li><a href="https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/">PyPA: environments and installation walkthrough</a> — follow after the interpreter explanation to practise choosing the environment on your own platform.</li>
    </LearningResources>}>
      <li><a href="https://pip.pypa.io/en/stable/topics/dependency-resolution/">pip: constraints, backtracking and resolution failures</a></li>
      <li><a href="https://docs.pytest.org/en/stable/explanation/pythonpath.html">pytest: package and standalone test import behaviour</a></li>
      <li><a href="https://docs.python.org/3/library/unittest.html">Python: unittest discovery, assertions and fixtures</a></li>
      <li><a href="https://docs.python.org/3/library/unittest.mock.html">Python: mocks, patching and interaction checks</a></li>
      <li><a href="https://docs.python.org/3/library/pdb.html">Python: debugger commands</a></li>
      <li><a href="https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/">Python Packaging Guide: pip and virtual environments</a></li>
      <li><a href="https://pip.pypa.io/en/stable/cli/pip_freeze/">pip: what freeze does and does not record</a></li>
      <li><a href="https://pypi.org/project/numpy/2.3.5/">NumPy 2.3.5: recorded example version and supported Python versions</a></li>
    </Sources>
  </div>,
};
