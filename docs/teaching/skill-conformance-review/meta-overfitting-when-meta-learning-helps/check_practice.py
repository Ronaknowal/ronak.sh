"""python -B check_practice.py : works out the practice answers of the page and runs the program of task 7 with its repair.
Writes only to a temporary folder."""
import os, re, shutil, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding="utf-8"); os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-overfit")
page = open(os.path.join(ROOT, "src/learn/data/topics/meta-overfit.jsx"), encoding="utf-8").read()
body, practice = page.split('data-lesson-ending="practice"')
practice = practice.split('data-lesson-ending="further-learning"')[0]
bad = []
def ok(name, truth): print("ok " if truth else "BAD", name); bad.append(name) if not truth else None

# 2. five photos
V = np.array([300.0, 450.0]); n = 5; a = -1 / (n - 1)
var = (1 - a) ** 2 * V / n + a ** 2 * V
r = np.random.default_rng(1); b = r.normal(size=(200000, 1)); ph = b + r.normal(size=(200000, n))        # one number, unit noise
m, s, q = ph.mean(1), ph[:, 0], ph[:, 1:].mean(1)
ok("2: share -1/4 gives training score zero", np.abs(m + a * (s - m) - q).max() < 1e-9)
ok("2: variances 112.5 and 168.75, miss 15.0", np.allclose(var, [112.5, 168.75]) and abs(np.sqrt(var[0] + 2 / 3 * var[1]) - 15.0) < 1e-9)
fresh = b[:, 0] + r.normal(size=200000)
ok("2: simulated error variance 0.375", abs(np.var(m + a * (fresh - m) - b[:, 0]) - 0.375) < 0.01)
# 3. water meters
S, Vw, share = 36.0, 81 / 2, 0.85; left = (1 - share) * S
ok("3: 2.32, 4.37, 2.18, 0.14", [round(np.sqrt(x), 2) for x in (left, S * Vw / (S + Vw), left * Vw / (left + Vw))] == [2.32, 4.37, 2.18] and round(np.sqrt(left) - np.sqrt(left * Vw / (left + Vw)), 2) == 0.14)
need = left * S / (S - left)
ok("3: V below 6.35, 12.8, so 13 readings", round(need, 2) == 6.35 and round(81 / need, 1) == 12.8 and S * (81 / 13) / (S + 81 / 13) < left < S * (81 / 12) / (S + 81 / 12))
ok("3: 19.06 and 4.76", round(S * Vw / (S + Vw), 2) == 19.06 and round(left * Vw / (left + Vw), 2) == 4.76)
# 5. five names
ok("5: one in five", 1 / 5 == 0.2)
# 7. the program and its repair
env = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1"}
run = lambda folder: subprocess.run([sys.executable, "-B", "wrong_trust.py"], cwd=folder, env=env, capture_output=True, text=True, encoding="utf-8", check=True).stdout
out = run(CODE); ok("7: prints 92.7 g and a trust of 0.00", "92.7 g" in out and "0.00" in out)
with tempfile.TemporaryDirectory() as t:
    for f in ("scales.py", "advice.py", "wrong_trust.py"): shutil.copy(os.path.join(CODE, f), t)
    src = open(os.path.join(t, "wrong_trust.py"), encoding="utf-8").read()
    ok("7: the faulty line stands once in the program and in the solution", src.count("known, held = fold >= 0, fold == k") == 1 and "fold &gt;= 0, fold == k" in practice)
    open(os.path.join(t, "wrong_trust.py"), "w", encoding="utf-8").write(src.replace("fold >= 0, fold == k", "fold != k, fold == k"))
    out = run(t); ok("7: repaired, 22.2 g and a trust of 0.86", "22.2 g" in out and "0.86" in out)
# leaks: numbers that a task asks for must not stand in the body, the printed outputs or the labels of drawings
outputs = "".join(open(os.path.join(CODE, f), encoding="utf-8").read() for f in ("exact.stdout.txt", "advice.stdout.txt"))
labs = "".join(open(os.path.join(ROOT, "src/learn/components/lesson-labs/meta-overfit-reading-flow", f), encoding="utf-8").read() for f in ("MoverFigures.jsx", "MoverLabs.jsx"))
for answer in ("15.0", "112.5", "168.75", "0.375", "2.32", "4.37", "2.18", "19.06", "12.8", "92.7", "0.86", "−1/4", "-1/4", "minus one quarter"):
    found = [where for where, text in (("body", body), ("outputs", outputs), ("drawings", labs)) if re.search(r"(?<![\d.])" + re.escape(answer) + r"(?!\d)", text)]
    ok(f"no leak of {answer} {found}", not found)
print("all practice answers hold" if not bad else f"{len(bad)} BAD")
sys.exit(1 if bad else 0)
