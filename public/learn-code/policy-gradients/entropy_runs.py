"""One decision, learned from single draws, with and without an entropy bonus."""
import numpy as np

REWARD = np.array([1.0, 2.0, 6.0])
START = np.array([0.6, 0.3, 0.1])


def softmax(theta):
    e = np.exp(theta - theta.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def train(alpha, c_ent, runs=1000, updates=2000, seed=5):
    """`runs` independent learners side by side. Returns their final chances."""
    rng = np.random.default_rng(seed)
    theta = np.tile(np.log(START), (runs, 1))
    for _ in range(updates):
        pi = softmax(theta)
        a = np.minimum((pi.cumsum(1) < rng.random((runs, 1))).sum(1), 2)
        score = np.eye(3)[a] - pi
        log_pi = np.log(pi + 1e-300)
        H = -(pi * log_pi).sum(1, keepdims=True)
        slope_H = -pi * (log_pi + H)
        theta += alpha * (REWARD[a][:, None] * score + c_ent * slope_H)
    return softmax(theta)


if __name__ == "__main__":
    print("1,000 runs of 2,000 updates: share that ended on a wrong pattern, mean reward")
    print(("step size " + "".join(f"     c_ent {c:<8g}" for c in (0, 0.1, 0.3, 1))).rstrip())
    for alpha in (0.1, 0.3, 1.0):
        cells = []
        for c_ent in (0, 0.1, 0.3, 1):
            pi = train(alpha, c_ent)
            cells.append(f"{(pi.argmax(1) != 2).mean():8.1%} {(pi @ REWARD).mean():8.3f}")
        print(f"{alpha:9g} " + "  ".join(cells))
    print("\nwhere the exact climb ends: chances in proportion to exp(reward / c_ent)")
    for c_ent in (0.3, 1, 2):
        pi = softmax(REWARD / c_ent)
        print(f"  c_ent {c_ent:<4g} chances {np.round(pi, 3)}   mean reward {pi @ REWARD:.3f}")
