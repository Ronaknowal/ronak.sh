"""python -B check_practice.py : the faulty function fails both tests, the repaired one passes, each fault alone fails its own test; numbers of the other tasks."""
import os, sys, types
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda f: open(f, encoding="utf-8").read()
faulty, repaired, tests = read("faulty.py"), read("repaired.py"), read("tests.py")
only_T = repaired.replace('net["T"]\n', 'net["T"].copy()\n').replace("        W -= step * x.T @ miss @ T.T / len(x)\n", "        W, T = W - step * x.T @ miss @ T.T / len(x), T - step * (x @ W).T @ miss / len(x)\n")
only_start = repaired.replace('net["W"].copy()', 'net["W"]')
assert only_T != repaired != only_start
def run(code):
    module = types.ModuleType("adapt"); exec(code, module.__dict__); sys.modules["adapt"] = module      # the page saves it as adapt.py
    space = {}; exec(tests, space); out = []
    for t in ("test_shared_layer_stays", "test_next_task_begins_at_the_same_start"):
        try: space[t](); out.append(True)
        except AssertionError: out.append(False)
    return out
print("faulty", run(faulty), "repaired", run(repaired), "only T moves", run(only_T), "only the start is overwritten", run(only_start))
assert run(faulty) == [False, False] and run(repaired) == [True, True] and run(only_T) == [False, True] and run(only_start) == [True, False]
G = np.array([[3., 1], [1, 3]]); H = G.T @ G; P = np.linalg.inv(H); g = -G.T @ np.array([8., 0]); print("ovens", H.tolist(), np.round(64 * P, 9).tolist(), g, -P @ g, "bakery", np.linalg.eigvalsh(12 * P))
T = np.array([[1., 1], [0, 1]]); s = np.array([1., -3]); print("box", (T @ T.T).tolist(), -.1 * T @ T.T @ s, s @ (-.1 * T @ T.T @ s))
