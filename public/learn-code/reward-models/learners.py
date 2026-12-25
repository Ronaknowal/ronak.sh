"""Three policy-gradient learners against the exact best policy. Goal: E[score] - tau_ref KL(pi || pi_ref).

A state is (how many words so far, the last word): 25 states. That is enough here, because the word counter adds up
over the words and the reference looks one word back, so the best policy depends on nothing else.
python learners.py tune LEASH | final LEASH
"""
import json
import sys

import numpy as np

from phone import ANSWERS, COUNT, K, LIMIT, LOG_REF, R, REF, TABLE, as_gain, ask, fit, rounded, tilt

END, STATES = K, 1 + (LIMIT - 1) * K


def state(t, last):
    return np.where(t == 0, 0, 1 + (t - 1) * K + last)


LOG_REF_STATE = np.log(np.array([TABLE[K]] + [TABLE[u] for t in range(1, LIMIT) for u in range(K)]))
# For exact scores: which (state, choice) pairs does each answer use?
USED = np.zeros((len(ANSWERS), STATES * (K + 1)), np.float32)
for row, answer in enumerate(ANSWERS):
    last = 0
    for t, word in enumerate(answer):
        USED[row, state(t, last) * (K + 1) + word] = 1
        last = word
    if len(answer) < LIMIT:
        USED[row, state(len(answer), last) * (K + 1) + END] = 1


def log_softmax(x):
    x = x - x.max(-1, keepdims=True)
    return x - np.log(np.exp(x).sum(-1, keepdims=True))


def exact(theta, score, tau_ref):
    """(goal, promised, received, KL) of the present policy, over all answers."""
    logs = USED @ log_softmax(theta).ravel()
    p = np.exp(logs)
    p /= p.sum()
    spent = p @ (np.log(p) - LOG_REF)
    return [p @ score - tau_ref * spent, p @ score, p @ R, spent]


def train(psi, score, tau_ref, learner, step, rng, updates=200, batch=64, lam=0.95, every=5):
    """learner: 'whole' (one choice, mean of the other answers), 'critic' (GAE), 'ppo' (GAE, 4 clipped passes)."""
    theta, V = LOG_REF_STATE.copy(), np.zeros(STATES)
    zero = score[0]                                             # score of silence: the constant that as_gain removed
    m, v, k, log = np.zeros_like(theta), np.zeros_like(theta), 0, [exact(theta, score, tau_ref)]
    rows = np.arange(batch)
    for u in range(1, updates + 1):
        # 64 answers from the present policy
        chances = np.exp(log_softmax(theta)).cumsum(-1)
        s, a, on = (np.zeros((batch, LIMIT), int) for _ in range(3))
        alive, last, reward = np.ones(batch, bool), np.zeros(batch, int), np.full(batch, zero)
        for t in range(LIMIT):
            s[:, t] = state(t, last)
            a[:, t] = (rng.random(batch)[:, None] > chances[s[:, t]]).sum(-1).clip(0, K)
            on[:, t] = alive
            alive = alive & (a[:, t] != END)
            reward += np.where(alive, psi[np.minimum(a[:, t], K - 1)], 0.0)
            last = np.where(alive, a[:, t], last)
        old = log_softmax(theta)[s, a]
        r = -tau_ref * (old - LOG_REF_STATE[s, a]) * on         # the KL is paid word by word ...
        r[rows, on.sum(1) - 1] += reward                        # ... and the score once, at the end
        if learner == "whole":
            G = r.sum(1)
            advantage = (G - (G.sum() - G) / (batch - 1))[:, None] * on
        else:
            values = V[s] * on                                  # after the last choice the answer has ended: value 0
            following = np.hstack([values[:, 1:], np.zeros((batch, 1))])
            delta, advantage, c = (r + following - values) * on, np.zeros_like(r), 0.0
            for t in reversed(range(LIMIT)):
                c = delta[:, t] + lam * c
                advantage[:, t] = c
            total, seen = np.zeros(STATES), np.zeros(STATES)
            np.add.at(total, s, advantage * on)
            np.add.at(seen, s, on)
            V += 0.5 * total / np.maximum(seen, 1)              # half-way to the mean of the lambda returns
        for _ in range(4 if learner == "ppo" else 1):
            logs = log_softmax(theta)
            ratio = np.exp(logs[s, a] - old)
            use = advantage * ratio
            if learner == "ppo":
                use = np.where(((advantage > 0) & (ratio > 1.2)) | ((advantage < 0) & (ratio < 0.8)), 0.0, use)
            use = use * on / batch
            slope, sums = np.zeros_like(theta), np.zeros(STATES)
            np.add.at(slope, (s, a), use)
            np.add.at(sums, s, use)
            slope -= sums[:, None] * np.exp(logs)
            k += 1                                              # Adam
            m, v = 0.9 * m + 0.1 * slope, 0.999 * v + 0.001 * slope ** 2
            theta += step * (m / (1 - 0.9 ** k)) / (np.sqrt(v / (1 - 0.999 ** k)) + 1e-8)
        if u % every == 0:
            log.append(exact(theta, score, tau_ref))
    return log


STEPS = {"whole": 0.1, "critic": 0.1, "ppo": 0.03}              # chosen by `tune`

if __name__ == "__main__":
    mode, tau_ref = sys.argv[1], float(sys.argv[2])
    seeds, grid = (range(3000, 3010), [0.003, 0.01, 0.03, 0.1, 0.3]) if mode == "tune" else (range(10000, 10030), None)
    out = []
    for seed in seeds:
        psi = fit(COUNT, *ask(np.random.default_rng(seed), REF, 1000))
        score = as_gain(COUNT @ psi)
        best, goal = tilt(score, tau_ref)
        out.append(dict(seed=seed, goal=goal, received=float(best @ R), learners={
            f"{name} {step}": train(psi, score, tau_ref, name, step, np.random.default_rng([seed, 1]), every=200 if grid else 5)
            for name in STEPS for step in (grid or [STEPS[name]])}))
    with open(f"results/learners-{mode}-{tau_ref}.json", "w") as f:
        json.dump(rounded(out), f)
    for key in out[0]["learners"]:
        gap = np.array([o["goal"] - o["learners"][key][-1][0] for o in out])
        print(mode, tau_ref, key, "mean gap after 200 updates", gap.mean().round(4), "largest", gap.max().round(4))
