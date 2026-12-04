"""Checks for the conformance fixes: recompute the numbers the corrected text states, and
confirm practice answers are not printed in the lesson body (rendered text before section 8).

Usage: python -B check_fixes.py <rendered-text.txt>
The rendered text is the lesson's innerText captured from the built page.
"""
import math
import sys
import tempfile
import pathlib
import subprocess

READINGS_PY = '''from math import isfinite

def parse_readings(raw_values):
    values = []
    for raw in raw_values:
        text = raw.strip()
        if text == "":
            continue
        try:
            value = float(text)
        except ValueError:
            raise ValueError(f"invalid reading: {text!r}") from None
        if not isfinite(value):
            raise ValueError(f"reading must be finite: {text!r}")
        values.append(value)
    return values

def summarize(raw_values):
    values = parse_readings(raw_values)
    if not values:
        raise ValueError("no readings")
    return {"count": len(values), "mean": sum(values) / len(values)}
'''

sys.stdout.reconfigure(encoding="utf-8")
failures = []


def check(cond, message):
    print(("ok   " if cond else "FAIL ") + message)
    if not cond:
        failures.append(message)


def outcome(summarize, raw):
    try:
        return summarize(raw)
    except ValueError as error:
        return str(error)


with tempfile.TemporaryDirectory() as d:
    pathlib.Path(d, "readings.py").write_text(READINGS_PY)
    sys.path.insert(0, d)
    from readings import summarize  # noqa: E402

    check(outcome(summarize, [" -0.5", "", "3"]) == {"count": 2, "mean": 1.25}, 'checkpoint: [" -0.5", "", "3"] gives count 2, mean 1.25')
    check(outcome(summarize, ["\t"]) == "no readings", 'checkpoint: ["\\t"] gives "no readings"')
    check(outcome(summarize, ["1e400"]) == "reading must be finite: '1e400'", "practice: 1e400 rejected as not finite")
    check(outcome(summarize, ["-inf"]) == "reading must be finite: '-inf'", "practice: -inf rejected as not finite")
    check(outcome(summarize, ["twenty one"]) == "invalid reading: 'twenty one'", "practice: 'twenty one' is invalid")
    check(outcome(summarize, ["-6", "0", " ", "12"]) == {"count": 3, "mean": 2.0}, "practice: mission mean 2.0")

check(float("1e400") == math.inf, 'float("1e400") is inf')
check(f"{sys.float_info.max:.1e}" == "1.8e+308", "largest float is about 1.8 x 10^308")
readings = [18, 21, 24, 27]
check(readings[-3:] == [21, 24, 27] and readings[1:3] == [21, 24], "slice answers")
check(sum([18, 22, 24, 27, 30]) == 121, "indexing example sum 121")
check((-0.5 + 3) / 2 == 1.25, "1.25 recomputes")

# Traceback line numbers drawn in the figure: run the lesson's exact files with an uncaught bad reading.
repo = pathlib.Path(__file__).resolve().parents[4]
dump = subprocess.run(["node", "--input-type=module", "-e", "import { pythonFoundationsExamples as e } from './src/learn/data/python-foundations-examples.js'; console.log(JSON.stringify({ readings: e.project.files['readings.py'].trim(), report: e.project.code }))"], cwd=repo, capture_output=True, text=True, check=True)
import json, re  # noqa: E401
files = json.loads(dump.stdout)
with tempfile.TemporaryDirectory() as d:
    pathlib.Path(d, "readings.py").write_text(files["readings"])
    pathlib.Path(d, "report.py").write_text(files["report"].replace('raw = ["18", " ", "21", "24"]', 'raw = ["18", "bad"]'))
    run = subprocess.run([sys.executable, "-B", "report.py"], cwd=d, capture_output=True, text=True)
    frames = re.findall(r'File ".*?([a-z_]+\.py)", line (\d+), in (\S+)', run.stderr)
    check(frames == [("report.py", "15", "<module>"), ("report.py", "5", "main"), ("readings.py", "21", "summarize"), ("readings.py", "13", "parse_readings")], f"traceback frames match the figure: {frames}")
    check(run.stderr.strip().splitlines()[-1] == "ValueError: invalid reading: 'bad'", "traceback last line")

if len(sys.argv) > 1:
    text = pathlib.Path(sys.argv[1]).read_text(encoding="utf8")
    body = text.split("8. Practise and check")[0]
    for phrase in ["1.25", "1e400", "twenty one", "-inf", "−inf", "[21, 24, 27]", "-0.5", "−0.5", "steady", "[-6.0, 0.0, 12.0]", "[−6.0, 0.0, 12.0]", "mean 2.0", "'mean': 2.0"]:
        check(phrase not in body, f"practice phrase not in body: {phrase!r}")
    for word in ["undefined", "NaN", "Infinity", "null"]:
        hits = [line for line in text.splitlines() if f" {word}" in f" {line}"]
        print(f"info {word!r}: {len(hits)} line(s) {hits[:2]}")
    for stale in ["python-generator-output.txt", "INVESTIGATION", "Readings[1:3]", "Type(value)", "Parse_readings", "Items() provides", "Enumerate provides", "Range excludes", "Len counts", "Repr makes", "Strip returns", "First first", "Else runs"]:
        check(stale not in text, f"removed text absent: {stale!r}")

print("FAILURES:", len(failures))
sys.exit(1 if failures else 0)
