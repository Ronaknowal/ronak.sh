"""Recompute the revised practice answers and new figure numbers, and scan for leaks.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/computational-geometry-robust-predicates-convex-hulls/check_practice.py
The lesson's own displayed functions are executed (via Node, from computational-geometry-examples.js);
independent brute-force checks sit beside them. Writes check_practice.json next to this file.
"""
import contextlib
import io
import json
import re
import struct
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
TOPIC = ROOT / "src/learn/data/topics/computational-geometry-robust-predicates-convex-hulls.jsx"
LABS = ROOT / "src/learn/components/lesson-labs/ComputationalGeometryLabs.jsx"
BRIDGE = ROOT / "src/learn/components/lesson-labs/GeometryLibraryBridge.jsx"
EXAMPLES = ROOT / "src/learn/data/computational-geometry-examples.js"
OUTPUT = ROOT / "src/learn/data/computational-geometry-library-output.json"

examples = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {computationalGeometryExamples as e} from './src/learn/data/computational-geometry-examples.js'; console.log(JSON.stringify(e));"
], cwd=ROOT, text=True))
ns = {}
for name in ["segments", "rationalIntersection", "monotoneHull", "polygonQuery"]:
    space = {}
    code = examples[name]["code"]
    # Keep the definitions; silence the demonstration prints at the bottom of each program.
    with contextlib.redirect_stdout(io.StringIO()):
        exec(compile(code, name, "exec"), space)
    ns[name] = space
classify = ns["segments"]["classify_segments"]
proper = ns["rationalIntersection"]["proper_intersection"]
hull = ns["monotoneHull"]["convex_hull"]
area2 = ns["polygonQuery"]["signed_area_twice"]
locate = ns["polygonQuery"]["locate"]

def orient(a, b, c):
    return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])

results = {}
# Exercise 1 (unchanged).
assert orient((-2, 1), (4, 4), (1, 5)) == 15
# Exercise 2: closed classifications and the exact construction.
first = ((-3, 1), (5, 1))
assert classify(*first, (2, 1), (9, 1)) == ("overlap", ((2, 1), (5, 1)))
assert classify(*first, (5, 1), (5, -4)) == ("touch", (5, 1))
assert classify(*first, (7, 1), (7, 1)) == ("disjoint", None)
pipe, cable = ((-1, 0), (9, 4)), ((2, 7), (5, -2))
assert classify(*pipe, *cable)[0] == "proper crossing"
crossing = proper(*pipe, *cable)
assert crossing == (Fraction(63, 17), Fraction(32, 17)), crossing
r = (10, 4); s = (3, -9); offset = (3, 7)
t = Fraction(offset[0]*s[1] - offset[1]*s[0], r[0]*s[1] - r[1]*s[0])
assert t == Fraction(8, 17)
u = (crossing[0] - 2) / 3
assert (Fraction(7) - 9*u) == Fraction(32, 17) and 0 < u < 1
results["exercise2"] = {"crossing": [str(v) for v in crossing], "t": str(t), "u": str(u)}
# Exercise 3: float32 input collapse and a unit change under a fixed determinant tolerance.
as_float32 = lambda v: struct.unpack("f", struct.pack("f", float(v)))[0]
assert as_float32(2**24 + 1) == 2**24 and as_float32(2**24) == 2**24
assert as_float32(2**24 - 1) == 2**24 - 1
km = orient((Fraction(0), Fraction(0)), (Fraction(2, 1000), Fraction(0)), (Fraction(0), Fraction(5, 10000)))
m = orient((0, 0), (2, 0), (0, Fraction(1, 2)))
assert km == Fraction(1, 10**6) and m == 1 and abs(km) <= Fraction(1, 1000) < abs(m)
results["exercise3"] = {"float32(2**24+1)": as_float32(2**24 + 1), "D_km2": str(km), "D_m2": str(m)}
# Exercise 4: a triangle with edge, interior and repeated records; then a collinear set.
stakes = [(-3, -2), (3, -2), (9, -2), (3, 4), (-3, 10), (-3, 4), (0, 1), (9, -2)]
corners = hull(stakes)
assert corners == [(-3, -2), (9, -2), (-3, 10)], corners
boundary = hull(stakes, True)
assert boundary == [(-3, -2), (3, -2), (9, -2), (3, 4), (-3, 10), (-3, 4)], boundary
line = [(-3, 9), (-1, 5), (1, 1), (-1, 5)]
assert hull(line) == [(-3, 9), (1, 1)] and hull(line, True) == [(-3, 9), (-1, 5), (1, 1)]
# Independent supporting-line oracle: boundary records lie on a directed pair with every point left or on.
distinct = sorted(set(stakes))
supporting = [(p, q) for p in distinct for q in distinct
              if p != q and all(orient(p, q, z) >= 0 for z in distinct)]
on_boundary = {z for p, q in supporting for z in distinct
               if orient(p, q, z) == 0 and min(p, q) <= z <= max(p, q)}
oracle_corners = {z for z in on_boundary if not any(
    orient(a, b, z) == 0 and min(a, b) < z < max(a, b) for a in on_boundary for b in on_boundary)}
assert on_boundary == set(boundary) and oracle_corners == set(corners)
results["exercise4"] = {"corners": corners, "boundary": boundary, "line": [hull(line), hull(line, True)]}
# Exercise 5 (unchanged polygon).
poly5 = [(0, 0), (6, 0), (6, 4), (4, 4), (4, 2), (2, 2), (2, 4), (0, 4)]
assert area2(poly5) == 40 and [locate(poly5, q) for q in [(3, 3), (1, 3), (3, 2), (6, 4)]] == ["outside", "inside", "boundary", "boundary"]
# Exercise 6: report on exercise 4's triangle.
assert Fraction(area2(corners), 2) == 72
path = ((-4, 2), (8, 2))
contacts = [classify(a, b, *path)[0] for a, b in zip(corners, corners[1:] + corners[:1])]
assert contacts == ["disjoint", "proper crossing", "proper crossing"], contacts
supports = {}
for w in [(2, 1), (-1, -3)]:
    score = lambda p: p[0]*w[0] + p[1]*w[1]
    best = max(map(score, corners))
    assert best == max(map(score, stakes))
    supports[str(w)] = [best, [p for p in corners if score(p) == best]]
assert supports == {"(2, 1)": [16, [(9, -2)]], "(-1, -3)": [9, [(-3, -2)]]}, supports
results["exercise6"] = {"area": 72, "contacts": contacts, "supports": supports}
# Figure numbers: shoelace fan terms, exact crossing construction, ray-through-vertex counts.
courtyard = [(1, 1), (7, 1), (7, 6), (5, 6), (5, 3), (3, 3), (3, 6), (1, 6)]
terms = [a[0]*b[1] - a[1]*b[0] for a, b in zip(courtyard, courtyard[1:] + courtyard[:1])]
assert terms == [-6, 35, 12, -15, 6, 9, 12, -5] and sum(terms) == 48
t_fig = Fraction(0*(-2) - 2*3, 3*(-2) - 3*3)
assert t_fig == Fraction(2, 5) and proper((0, 0), (3, 3), (0, 2), (3, 0)) == (Fraction(6, 5), Fraction(6, 5))
assert ns["segments"]["on_segment"]((0, 0), (3, 3), (1, 1)) and not ns["segments"]["on_segment"]((0, 2), (3, 0), (1, 1))
assert 2*1 + 3*1 == 5
def counted(above):
    return sum(a != b for a, b in above)
assert counted([(False, False), (False, True)]) == 1
assert counted([(False, False), (False, False)]) == 0
assert counted([(True, False), (False, True)]) == 2
# Precision lab products (exact BigInt path versus binary64 value), exponent 27 and 30.
for e in (27, 30):
    n = 2**e
    exact = ((n + 1) * (n - 1), n * n)
    floats = (float(n + 1) * float(n - 1), float(n) * float(n))
    results[f"precision_{e}"] = {"exact": exact, "binary64_exact_values": [int(v) for v in floats]}
assert results["precision_27"]["exact"] == (18014398509481983, 18014398509481984)
assert results["precision_27"]["binary64_exact_values"] == [18014398509481984, 18014398509481984]

# Leak scan: answer and setup phrases must not appear outside the practice section.
def outside_practice(text):
    start = text.find('data-lesson-ending="practice"')
    end = text.find("</section>", start)
    return text[:start] + text[end:] if start >= 0 else text
body = outside_practice(TOPIC.read_text(encoding="utf-8")) + LABS.read_text(encoding="utf-8") + BRIDGE.read_text(encoding="utf-8")
body += json.dumps(examples, ensure_ascii=False) + OUTPUT.read_text(encoding="utf-8")
# Two known non-answers are removed first: the ray figure's vertex screen coordinate in code
# ("[72, rayY]"), and the §3 direction vector s = D − C = (3, −2), which shares its numbers with a
# stake in exercise 4 but names a different object (a vector of the worked crossing, not a hull record).
body = body.replace("[72, rayY]", "").replace("s = D − C = (3, −2)", "")
norm = lambda s: re.sub(r"\s+", "", s.replace("−", "-"))
flat = norm(body)
phrases = ["63/17", "32/17", "8/17", "29/51", "(-1,0)", "(9,4)", "(2,7)", "(5,-2)", "(-3,1)", "(9,1)", "(5,-4)",
           "2**24", "2²⁴", "16777217", "16 777 217", "0.002", "0.0005", "kilometre",
           "(9,-2)", "(-3,10)", "(-3,-2)", "(-3,4)", "(3,-2)", "(-3,9)", "(-1,5)", "(-4,2)", "(2,1)", "(-1,-3)", "area72", "72"]
leaks = [p for p in phrases if norm(p) in flat and not (p == "72" and not re.search(r"(?<![0-9.])72(?![0-9])", body))]
# "(2,1)" also appears as an ordinary grid point; keep it flagged only if a support or score context is present.
leaks = [p for p in leaks if p != "(2,1)" or re.search(r"(direction|w=)\s*\(2,\s*1\)", body)]
# Lab reachability: every typed or slid coordinate is an integer from 0 through 8.
labs_src = LABS.read_text(encoding="utf-8") + (ROOT / "src/learn/data/computational-geometry-models.js").read_text(encoding="utf-8")
assert 'min="0" max="8"' in labs_src and "[0-8]" in labs_src
def in_lab_range(points):
    return all(0 <= c <= 8 for p in points for c in p)
reachable = {
    "exercise2_segments": in_lab_range([(-3, 1), (5, 1), (2, 1), (9, 1), (5, -4), (7, 1)]),
    "exercise2_crossing": in_lab_range([*pipe, *cable]),
    "exercise4_stakes": in_lab_range(stakes),
    "exercise4_line": in_lab_range(line),
}
assert not any(reachable.values()), reachable
results.update({"status": "passed" if not leaks else "leak", "leaks": leaks, "lab_reachable": reachable,
                "python": sys.version.split()[0]})
(HERE / "check_practice.json").write_text(json.dumps(results, indent=2, default=str) + "\n", encoding="utf-8")
print(json.dumps({k: results[k] for k in ("status", "leaks", "lab_reachable")}, indent=2))
if leaks:
    sys.exit(1)
