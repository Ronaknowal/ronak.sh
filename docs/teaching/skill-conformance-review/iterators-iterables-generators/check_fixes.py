"""Checks for the iterators lesson corrections.

1. Runs every displayed program (exported by scripts/verify-iteration-decorators.mjs to
   scratch/iteration-decorators-review/fixtures.json) and compares its output.
2. Runs the behaviour behind each new practice answer and each new prose claim.
3. Recomputes the lab models' key states (generator frame, pipeline, tee buffer) natively.
4. If a rendered-text dump is given, scans the body (before section 10) for practice leaks.

Usage: python -B check_fixes.py [fixtures.json] [rendered-text.txt]
"""
import contextlib
import gc
import inspect
import io
import itertools
import json
import os
import subprocess
import sys
import tempfile

results = {"python": sys.version.split()[0], "checks": []}


def check(name, ok, detail=""):
    results["checks"].append({"name": name, "ok": bool(ok), "detail": detail})
    print(("PASS " if ok else "FAIL ") + name + (f": {detail}" if detail else ""))


def run(code):
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "lesson.py")
        with open(path, "w", encoding="utf-8") as f:
            f.write(code)
        p = subprocess.run([sys.executable, "-B", "-I", path], capture_output=True, text=True, cwd=tmp)
        return p.stdout.rstrip("\n"), p.stderr


# 1. Displayed programs.
args = sys.argv[1:]
if args and args[0].endswith(".json"):
    fixtures = json.load(open(args[0], encoding="utf-8"))
    for key, ex in fixtures["examples"]["iteration"].items():
        out, err = run(ex["code"])
        check(f"program {key}", out == ex["output"].rstrip("\n"), err.strip().splitlines()[-1] if err.strip() else "")
    args = args[1:]

# 2a. Section 3 checkpoint: a generator function that opens a missing file in its body.
def load(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            yield line

events = []
rows = load("missing-readings.csv")
events.append("created")
try:
    for row in rows:
        events.append("row")
except FileNotFoundError:
    events.append("FileNotFoundError")
check("s3 load(missing) raises only when the loop starts", events == ["created", "FileNotFoundError"], str(events))
check("s3 after the error the generator is closed", inspect.getgeneratorstate(rows) == "GEN_CLOSED")

# 2b. Practice: a generator expression whose leftmost iterable opens a missing file raises at construction.
try:
    lines = (line.strip() for line in open("missing-readings.csv", encoding="utf-8"))
    raised = False
except FileNotFoundError:
    raised = True
check("genexp leftmost open(missing) raises at construction", raised)

# 2c. Practice: batches(range(10), 4) and a negative size passed to zip.
def batches(iterable, size):
    if isinstance(size, bool) or not isinstance(size, int) or size <= 0:
        raise ValueError("size must be a positive integer")
    cursor = iter(iterable)
    while True:
        batch = tuple(islice(cursor, size))
        if not batch:
            return
        yield batch

from itertools import islice
b10 = list(batches(range(10), 4))
check("batches(range(10), 4)", b10 == [(0, 1, 2, 3), (4, 5, 6, 7), (8, 9)], str(b10))
stage = []
try:
    pairs = zip(batches(range(10), -1), "ab")
    stage.append("zip built")
    first = next(pairs)
    stage.append("next ok")
except ValueError:
    stage.append("ValueError")
check("zip(batches(..., -1), 'ab') raises at the first next, not at zip()", stage == ["zip built", "ValueError"], str(stage))

# 2d. Practice: a generator that owns its file in a with block, abandoned after one next.
tmp = tempfile.NamedTemporaryFile("w", delete=False, suffix=".txt", encoding="utf-8")
tmp.write("first\nsecond\n")
tmp.close()

def log_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            yield line.rstrip("\n")

stream = log_lines(tmp.name)
first = next(stream)
f = stream.gi_frame.f_locals["file"]
open_after_next = not f.closed
stream.close()
check("with inside a generator: file still open after one next", open_after_next and first == "first")
check("with inside a generator: close() closes the file", f.closed)
stream2 = log_lines(tmp.name)
next(stream2)
f2 = stream2.gi_frame.f_locals["file"]
with contextlib.closing(stream2) as s:
    pass
check("contextlib.closing closes the generator and file", f2.closed and inspect.getgeneratorstate(stream2) == "GEN_CLOSED")
os.unlink(tmp.name)

# 2e. Practice: eager versus lazy validation before a side effect.
def upload_all(values, sent):
    for v in values:
        sent.append(v)

rows_in = ["18", "x", "24"]
eager_sent, lazy_sent = [], []
try:
    upload_all([float(r) for r in rows_in], eager_sent)
except ValueError:
    pass
try:
    upload_all((float(r) for r in rows_in), lazy_sent)
except ValueError:
    pass
check("eager list: nothing uploaded before ValueError", eager_sent == [], str(eager_sent))
check("lazy generator: 18.0 uploaded before ValueError", lazy_sent == [18.0], str(lazy_sent))

# 2f. Practice: tee, sum(a) then a count over b.
src = (x for x in range(1000))
a, b = itertools.tee(src)
total = sum(a)
count = sum(1 for _ in b)
check("tee sum(a) then count(b) gives both answers", (total, count) == (499500, 1000), f"{total}, {count}")
held = []
def counting():
    for i in range(1000):
        yield i
s = counting()
a, b = itertools.tee(s)
for _ in a:
    pass
# Everything a has read is still waiting for b: b can read all 1000 without the source.
check("after sum(a), b still yields all 1000 values", sum(1 for _ in b) == 1000 and inspect.getgeneratorstate(s) == "GEN_CLOSED")

# 2g. Prose claims added.
class Squares:
    def __getitem__(self, i):
        if i >= 3:
            raise IndexError
        return i * i
check("__getitem__ sequence protocol makes an object iterable", list(Squares()) == [0, 1, 4] and type(iter(Squares())).__name__ == "iterator")
from functools import partial
chunks = list(iter(partial(io.StringIO("abcdefg").read, 3), ""))
check("iter(callable, sentinel) reads chunks", chunks == ["abc", "def", "g"], str(chunks))

# 3a. Generator-frame lab: states, line positions and locals.
def countdown(start):
    remaining = start
    try:
        while remaining > 0:
            yield remaining
            remaining -= 1
    finally:
        log.append("cleanup")

log = []
g = countdown(2)
st = [(inspect.getgeneratorstate(g), dict(inspect.getgeneratorlocals(g)))]
st.append((next(g), inspect.getgeneratorstate(g), g.gi_frame.f_lineno - g.gi_code.co_firstlineno + 1, dict(inspect.getgeneratorlocals(g))))
st.append((next(g), inspect.getgeneratorstate(g), g.gi_frame.f_lineno - g.gi_code.co_firstlineno + 1, dict(inspect.getgeneratorlocals(g))))
end = next(g, "END")
check("frame lab: created state has start but not remaining", st[0] == ("GEN_CREATED", {"start": 2}), str(st[0]))
check("frame lab: suspended on line 5 (yield) with remaining 2 then 1", st[1] == (2, "GEN_SUSPENDED", 5, {"start": 2, "remaining": 2}) and st[2] == (1, "GEN_SUSPENDED", 5, {"start": 2, "remaining": 1}), str(st[1:]))
check("frame lab: cleanup not run after the last item, run on the next request", end == "END" and log == ["cleanup"])
log = []
g = countdown(2); next(g); g.close()
check("frame lab: close after start runs finally", log == ["cleanup"] and inspect.getgeneratorstate(g) == "GEN_CLOSED")
log = []
g = countdown(2); g.close()
check("frame lab: close before start skips finally", log == [] and inspect.getgeneratorstate(g) == "GEN_CLOSED")

# 3b. Tee lab: values held = produced minus the slower reader's position.
def tee_held(seq):
    produced = []
    def source():
        for v in range(18, 18 + 3 * 8, 3):
            produced.append(v)
            yield v
    a, b = itertools.tee(source())
    pos = {"a": 0, "b": 0}
    for name in seq:
        next(a if name == "a" else b)
        pos[name] += 1
    return len(produced) - min(pos.values()), len(produced)
check("tee lab opening: a reads twice, 2 held", tee_held("aa") == (2, 2))
check("tee lab: alternating holds at most 1", max(tee_held("ab" * k + "a")[0] for k in range(4)) == 1)
check("tee lab: a reads all 8, 8 held", tee_held("a" * 8) == (8, 8))

# 4. Leak scan of the rendered body.
if args:
    text = open(args[0], encoding="utf-8").read()
    body = text.split("10. Practise and check")[0]
    for phrase in ["missing-readings", "range(10)", "(8, 9)", "-1)", "zip(batches", "log_lines", "closing(", "upload", "\"x\"", "499500", "sum(a)", "1,000,000", "nsmallest"]:
        check(f"leak scan: '{phrase}' absent before section 10", phrase not in body)
    for word in ["undefined", "NaN", "null", "Infinity"]:
        check(f"rendered text has no literal {word}", f" {word} " not in f" {text} ".replace("\n", " "))

json.dump(results, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fix-evidence", f"check_fixes-{results['python']}.json"), "w"), indent=1) if os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fix-evidence")) else None
print("FAILURES:", sum(not c["ok"] for c in results["checks"]))
