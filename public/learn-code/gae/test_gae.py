"""Tests for gae.py. Each wrong way of handling a boundary must fail one of them."""
import numpy as np

from gae import gae, gae_as_mix, td_errors


def random_rollout(rng, T):
    kind = rng.choice(4, size=T, p=[0.6, 0.15, 0.15, 0.1])      # goes on, ended, cut, both flags
    value, next_value = rng.normal(size=T), rng.normal(size=T)
    goes_on = kind[:-1] == 0
    next_value[:-1][goes_on] = value[1:][goes_on]        # inside an episode, "next" is the next row
    return dict(reward=rng.normal(size=T), value=value, next_value=next_value,
                terminated=(kind == 1) | (kind == 3), truncated=(kind == 2) | (kind == 3))


def one_flag(reward, value, next_value, terminated, truncated, gamma, lam):
    """The form some libraries use: one flag, with gamma * V(last observation) added to the reward at a cut."""
    done = terminated | truncated
    paid = reward + gamma * next_value * (truncated & ~terminated)
    later, out = 0.0, np.zeros(len(reward))
    for t in reversed(range(len(reward))):
        delta = paid[t] + gamma * next_value[t] * (not done[t]) - value[t]
        later = delta + gamma * lam * (not done[t]) * later
        out[t] = later
    return out


rng = np.random.default_rng(0)
for trial in range(500):
    x = random_rollout(rng, int(rng.integers(1, 12)))
    gamma, lam = rng.random(2)
    A, target = gae(**x, gamma=gamma, lam=lam)
    assert np.allclose(A, gae_as_mix(**x, gamma=gamma, lam=lam))              # mix = backward pass
    assert np.allclose(A, one_flag(**x, gamma=gamma, lam=lam))                # the library form
    assert np.allclose(target, A + x["value"])
    delta = td_errors(x["reward"], x["value"], x["next_value"], x["terminated"], gamma)
    assert np.allclose(gae(**x, gamma=gamma, lam=0.0)[0], delta)              # lambda 0
print("500 random rollouts: backward pass = mix = one-flag form; lambda 0 gives the TD error")

# Lambda 1 on a finished episode is the return minus the value.
reward, value = rng.normal(size=6), rng.normal(size=6)
end, no = np.arange(6) == 5, np.zeros(6, bool)
returns = np.cumsum(reward[::-1])[::-1]
assert np.allclose(gae(reward, value, np.append(value[1:], 9.9), end, no, 1.0, 1.0)[0], returns - value)

# Both flags true: terminated decides, so the value after the step must not matter.
flag = np.array([True])
for guess in (0.0, 100.0):
    assert gae([3.0], [1.0], [guess], flag, flag, 0.9, 0.95)[0][0] == 2.0
print("both flags true: the value after the step is ignored")

# Many environments at once give the same as one at a time.
parts = [random_rollout(rng, 9) for _ in range(5)]
stacked = {key: np.stack([p[key] for p in parts], axis=1) for key in parts[0]}
together = gae(**stacked, gamma=0.97, lam=0.9)[0]
assert np.allclose(together, np.stack([gae(**p, gamma=0.97, lam=0.9)[0] for p in parts], axis=1))
print("five environments together = one at a time")

# The rollout of the lesson, and four wrong versions of it.
R, V, N = [2, 1, 4, 6, 1, 0], [5, 6, 3, 4, 5, 7], [6, 8, 4, 0, 7, 6]
ended, cut = np.array([0, 0, 0, 1, 0, 0], bool), np.array([0, 1, 0, 0, 0, 0], bool)
last, none = np.arange(6) == 5, np.zeros(6, bool)
right = [4.5, 3, 6, 2, 2.5, -1]
rows = {
    "correct": gae(R, V, N, ended, cut, 1.0, 0.5)[0],
    "cut read as an end": gae(R, V, N, ended | cut, none, 1.0, 0.5)[0],
    "value of the new episode": gae(R, V, [6, 3, 4, 0, 7, 6], ended, cut, 1.0, 0.5)[0],
    "sum runs across the cut": gae(R, V, N, ended, none, 1.0, 0.5)[0],
    "running out read as an end": gae(R, V, N, ended | last, cut, 1.0, 0.5)[0],
}
for name, A in rows.items():
    print(f"{name:27s}", *(f"{a:5.1f}" for a in A))
    assert np.allclose(A, right) == (name == "correct")
print("all tests passed")
