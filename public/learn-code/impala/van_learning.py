"""Learning the van plan while the vans drive by an old copy of it.   python van_learning.py

Tabular actor-critic, 4 vans, pieces of 5 steps, 400 updates, starting from even chances.
Score of a run: exact value at the depot of the CURRENT plan, averaged over the updates.
The step size of every arm at every lag is chosen on 100 other runs.
"""
import numpy as np

from van import GAMMA, NEXT, REWARD, values
from vtrace import policy_advantage, v_trace

BEST = 36.5658
VANS, PIECE, UPDATES = 4, 5, 400
REACH = NEXT.cumsum(2)


def chances(theta):
    e = np.exp(theta - theta.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def depot_value(plan):                            # plan: [run, stop, action]
    step = np.einsum("rsa,sax->rsx", plan, NEXT)
    return np.linalg.solve(np.eye(3) - GAMMA * step, np.einsum("rsa,sa->rs", plan, REWARD)[..., None])[:, 2, 0]


def learn(correction, lag, alpha, runs, seed):
    rng, r = np.random.default_rng(seed), np.arange(runs)[:, None]
    theta, V, s = np.zeros((runs, 3, 2)), np.zeros((runs, 3)), np.full((runs, VANS), 2)
    old, scores = [theta.copy()] * (lag + 1), []
    no_end = np.zeros((PIECE, runs, VANS), bool)
    for _ in range(UPDATES):
        beta, rows = chances(old[0]), []
        for _ in range(PIECE):
            a = (rng.random((runs, VANS)) >= beta[r, s, 0]).astype(int)
            after = (rng.random((runs, VANS))[..., None] > REACH[s, a]).sum(-1)
            rows.append((s, a, beta[r, s, a], REWARD[s, a], after))
            s = after
        S, A, stored, reward, after = map(np.array, zip(*rows))
        plan = chances(theta)
        rho = plan[r, S, A] / stored              # the chance stored when the van acted
        one = np.ones_like(rho)
        rest = (reward, V[r, S], V[r, after], no_end, no_end, GAMMA)
        target = v_trace(rho if correction == "vtrace" else one, *rest)
        advantage = policy_advantage(target, one if correction == "none" else rho, *rest)
        dV, dtheta = np.zeros_like(V), np.zeros_like(theta)
        np.add.at(dV, (r, S), target - V[r, S])
        score = np.stack([A == 0, A == 1], -1) - plan[r, S]
        np.add.at(dtheta, (r, S), advantage[..., None] * score)
        V, theta = V + alpha * dV / (VANS * PIECE), theta + alpha * dtheta / (VANS * PIECE)
        old = old[1:] + [theta.copy()]
        scores.append(depot_value(chances(theta)))
    return np.mean(scores, 0), scores[-1]


def interval(x, seed=0):
    pick = np.random.default_rng(seed).integers(0, len(x), (10_000, len(x)))
    return np.percentile(x[pick].mean(1), [2.5, 97.5])


def difference(a, b):
    return f"{(a - b).mean():+.2f} [{interval(a - b)[0]:+.2f}, {interval(a - b)[1]:+.2f}]"


if __name__ == "__main__":
    print(f"best possible {values(np.array([[0, 1], [1, 0], [0, 1]], float))[2]:.2f}; the even starting plan {values(np.full((3, 2), .5))[2]:.2f}")
    steps = (0.2, 0.4, 0.8, 1.6, 3.2, 6.4)
    arms = [(lag, c) for lag in (0, 4, 16, 64) for c in (("none", "policy", "vtrace") if lag else ("none",))]
    print("\nmean score of 100 tuning runs by step size (* = chosen)")
    print("lag  correction", " ".join(f"{a:7}" for a in steps))
    chosen = {}
    for lag, correction in arms:
        tuned = [learn(correction, lag, a, 100, 5000)[0].mean() for a in steps]
        chosen[lag, correction] = steps[int(np.argmax(tuned))]
        print(f"{lag:3d}  {correction:10s}", " ".join(f"{v:6.2f}{'*' if a == chosen[lag, correction] else ' '}" for a, v in zip(steps, tuned)))
    print("\n200 fresh runs")
    print("lag  correction  alpha   score    lowest run   runs that end within 5% of the best")
    kept = {}
    for lag, correction in arms:
        alpha = chosen[lag, correction]
        score, last = learn(correction, lag, alpha, 200, 0)
        kept[correction, lag] = score
        print(f"{lag:3d}  {correction:10s} {alpha:5} {score.mean():8.2f} {score.min():10.2f} {(last >= .95 * BEST).sum():10d} of 200")
    print("\ndifferences of the mean score, with 95% intervals over runs")
    for lag in (4, 16, 64):
        for a, b in (("vtrace", "none"), ("policy", "none"), ("vtrace", "policy")):
            print(f"lag {lag:2d}  {a} minus {b:7s} {difference(kept[a, lag], kept[b, lag])}")
    print("lag 64  vtrace minus learning without lag", difference(kept["vtrace", 64], kept["none", 0]))
