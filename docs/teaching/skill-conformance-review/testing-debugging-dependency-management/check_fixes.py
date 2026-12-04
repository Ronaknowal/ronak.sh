"""Checks for the testing lesson corrections. Run with: python -B check_fixes.py <page-text.txt>

1. The debug lab's line trace (testing-models.js meanLineTrace) matches sys.settrace on this CPython.
2. report.py's traceback matches the drawn frames and the printed text in TestingFigures.jsx.
3. pdb post-mortem: u lands in report, where kept is [].
4. Practice answers recompute (count_above, kelvin tolerances, header-row file).
5. pytest side-by-side: two functions pass; with the unittest file present pytest reports 6 passed.
6. Leak scan of the rendered lesson body before section 8.
"""
import json, os, re, subprocess, sys, tempfile, textwrap
from math import isclose
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
results = {}

def node(js):
    out = subprocess.run(["node", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    assert out.returncode == 0, out.stderr
    return json.loads(out.stdout)

# 1. Line trace
model = node("import {meanLineTrace, meanCode} from './src/learn/data/testing-models.js';"
             "const r={};for(const v of [[18,24],[18],[0,24]])for(const e of [true,false])r[JSON.stringify(v)+e]=meanLineTrace(v,e);"
             "console.log(JSON.stringify({r,meanCode}))")
traces = {}
for early in (True, False):
    src = "\n".join(model["meanCode"]["early" if early else "fixed"]) + "\n"
    ns = {}; exec(compile(src, "trace", "exec"), ns)
    fn = ns["wrong_mean" if early else "mean"]
    for values in ([18, 24], [18], [0, 24]):
        lines = []
        def tracer(frame, event, arg):
            if frame.f_code.co_filename == "trace" and event == "line":
                lines.append(frame.f_lineno)
            return tracer
        sys.settrace(tracer); result = fn(values); sys.settrace(None)
        states = model["r"][json.dumps(values, separators=(",", ":")) + ("true" if early else "false")]
        js_lines = [s["line"] for s in states if not s["done"]]
        assert js_lines == lines, (values, early, js_lines, lines)
        assert states[-1]["result"] == result, (values, early)
        traces[f"{values} early={early}"] = {"lines": lines, "result": result}
results["line_trace"] = traces

# 2-3. Traceback and pdb
src = (ROOT / "src/learn/components/lesson-labs/TestingFigures.jsx").read_text(encoding="utf-8")
report_code = re.search(r"export const reportCode = `(.*?)`;", src, re.S).group(1)
drawn_tb = re.search(r"export const reportTraceback = `(.*?)`;", src, re.S).group(1)
with tempfile.TemporaryDirectory() as d:
    p = Path(d) / "report.py"; p.write_text(report_code + "\n", encoding="utf-8")
    run = subprocess.run([sys.executable, "-B", "report.py"], cwd=d, capture_output=True, text=True)
    assert run.returncode == 1
    real = re.sub(r'File ".*?report\.py"', 'File ".../report.py"', run.stderr).strip()
    assert real == drawn_tb.strip(), real
    for fragment in ["report.py, line 12", "report.py, line 10", "report.py, line 5", "print(report([140, 150]))", 'raise ValueError(\\"no readings\\")' if False else 'raise ValueError("no readings")']:
        assert fragment in src, fragment
    pdb = subprocess.run([sys.executable, "-B", "-m", "pdb", "report.py"], cwd=d, input="c\nw\nu\np kept\nq\n", capture_output=True, text=True)
    out = pdb.stdout
    assert "Uncaught exception. Entering post mortem debugging" in out
    after_u = out.split("(Pdb) ")
    assert any("report.py(10)report()" in chunk for chunk in after_u) and "\n[]\n" in out.replace("(Pdb) []", "\n[]\n")
results["traceback"] = "matches drawn text; pdb post-mortem u -> report, p kept -> []"

# 4. Practice answers
old = lambda r, l: sum(1 for x in r if x >= l)
new = lambda r, l: sum(1 for x in r if x > l)
assert (old([5, 7, 7, 9], 7), new([5, 7, 7, 9], 7), old([5, 9], 7), new([5, 9], 7)) == (3, 1, 1, 1)
k = lambda c: c + 273
assert (k(10) - k(0)) == 10
assert isclose(k(0), 273.15, rel_tol=0, abs_tol=0.5) and not isclose(k(0), 273.15, rel_tol=0, abs_tol=1e-9)
def load_readings(path):
    with open(path, encoding="utf-8") as file:
        return [float(line) for line in file if line.strip()]
with tempfile.TemporaryDirectory() as d:
    p = Path(d) / "export.txt"; p.write_text("celsius\n18\n24\n", encoding="utf-8")
    try:
        load_readings(p); raise AssertionError("header should fail")
    except ValueError as e:
        assert str(e) == "could not convert string to float: 'celsius\\n'", str(e)
results["practice"] = "count_above 3/1 and 1/1; kelvin (a) pass (b) pass (c) fail; header ValueError message matches"

# 5. pytest side-by-side
topic = (ROOT / "src/learn/data/topics/testing-debugging-dependency-management.jsx").read_text(encoding="utf-8")
pytest_code = re.search(r'filename="test_metrics_pytest.py">\{`(.*?)`\}', topic, re.S).group(1)
suite = node("import {testingExamples as t} from './src/learn/data/testing-examples.js';console.log(JSON.stringify(t.testingSuite))")
with tempfile.TemporaryDirectory() as d:
    Path(d, "metrics.py").write_text(suite["files"]["metrics.py"], encoding="utf-8")
    Path(d, "test_metrics_pytest.py").write_text(pytest_code + "\n", encoding="utf-8")
    one = subprocess.run([sys.executable, "-B", "-m", "pytest", "-q", "-p", "no:cacheprovider", "test_metrics_pytest.py"], cwd=d, capture_output=True, text=True)
    assert one.returncode == 0 and "2 passed" in one.stdout, one.stdout
    Path(d, "test_metrics.py").write_text(suite["code"], encoding="utf-8")
    both = subprocess.run([sys.executable, "-B", "-m", "pytest", "-q", "-p", "no:cacheprovider"], cwd=d, capture_output=True, text=True)
    assert both.returncode == 0 and "6 passed" in both.stdout, both.stdout
    import pytest as _p
results["pytest"] = f"pytest {_p.__version__}: 2 passed alone, 6 passed with test_metrics.py"

# 6. Leak scan (rendered text captured by fix-evidence/browser-check.cjs)
if len(sys.argv) > 1:
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    body = text.split("8. Practise and check")[0]
    leaks = ["count_above", "[5, 7, 7, 9]", "273", "kelvin", "abs_tol=0.5", "header line", "could not convert",
             "Find which check detects", "constant offset bug", "decoding are bypassed", "existing ordinary test", "UTF-8 file. What"]
    found = [w for w in leaks if w.lower() in body.lower()]
    assert not found, found
    for word in ["undefined", "NaN", "null", "Infinity"]:
        assert not re.search(rf"\b{word}\b", body.replace("NaN, infinity", "")), word
    results["leak_scan"] = f"none of {len(leaks)} phrases before section 8"
print(json.dumps(results, indent=1))
