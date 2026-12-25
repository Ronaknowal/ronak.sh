"""python -B practice_check.py : the numbers and the code of the practice solutions."""
import os, re
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open("src/learn/data/topics/reward-shaping.jsx", encoding="utf8").read()


def solve(step, states, g):
    """step(s) -> list of (reward, next state or None)"""
    v = dict.fromkeys(states, 0.0)
    for _ in range(3000):
        v = {s: max(r + g * (v[n] if n else 0) for r, n in step(s)) for s in states}
    return {s: [r + g * (v[n] if n else 0) for r, n in step(s)] for s in states}


# 1. runner: actions train, rest, race at level 3
def runner(c=0.0, phi=None):
    def step(s):
        out = [(c * (s < 3), min(3, s + 1)), (0.0, max(1, s - 1))] + ([(1.0, None)] if s == 3 else [])
        return [(r + (0.9 * phi(n) * (n is not None) - phi(s) if phi else 0), n) for r, n in out] if phi else out
    return solve(step, (1, 2, 3), 0.9)
phi = lambda s: 0.4 * s if s else 0.0
q = runner(0.4)[3]; assert q[2] == 1 and np.isclose(q[1], 0.4 * 0.9 / 0.19) and round(q[1], 2) == 1.89
assert runner(0.21)[3][2] > runner(0.21)[3][1] and runner(0.212)[3][2] < runner(0.212)[3][1] and round(0.19 / 0.9, 3) == 0.211
q = runner(phi=phi)[3]; assert np.isclose(q[2], -0.2) and int(np.argmax(q)) == 2
# 2. two exits
assert np.isclose(1 + .9 - 2, -.1) and np.isclose(.5 + 2.7 - 2, 1.2) and np.isclose(.9 * 2 - 1.5 - .9, -.6) and np.isclose(-1.5 - .9, -2.4)
# 3. forgotten factor
for score in (0.5, 0.99, 1.01, 2.0):
    assert (0 > 1 - score) == (score > 1)
assert np.isclose((.9 * 2 - 2) / (1 - .9), -2)
# 4. the wrapper: run the code printed on the page
codes = re.findall(r'filename="(wrapper|test_wrapper)\.py">\{`(.*?)`\}', page, re.S)
wrapper, test = codes[0][1], codes[1][1]
def passes(source):
    try:
        exec(source + "\n" + test, {}); return True
    except AssertionError:
        return False
assert not passes(wrapper) and passes(wrapper.replace("if truncated else", "if terminated else"))
space = {}; exec(wrapper + "\n" + test.split("assert")[0], space)
assert np.isclose(space["shaped_reward"](True, False), .7) and np.isclose(space["shaped_reward"](False, True), -2)
# 6. codes
assert 16 ** -.5 == .25 and round(9 ** -.5, 2) == .33
print("practice: all checks passed")
