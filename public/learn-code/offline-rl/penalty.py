"""The penalty of CQL by hand, its two forms, and what its lower bound covers.

    python penalty.py          everything (300 notebooks for the last table)
    python penalty.py 20       fewer notebooks, for a quick look
"""
import sys

import numpy as np

SHARES, REWARDS = np.array([0.8, 0.2]), np.array([2.0, 3.0])      # one decision, two logged actions


def pushed(target, shares, p_push, c_cql, push_up=True):
    """Q that minimises c_cql * (mean Q under p_push - mean Q under the logged shares)
    + half the squared error on the logged tries. Needs shares above 0."""
    return target - c_cql * (p_push / shares - (1 if push_up else 0))


def softmax(q):
    e = np.exp(q - q.max())
    return e / e.sum()


def log_sum_form(target, shares, c_cql):
    """The form that is used: p_push is the softmax of Q itself. Two actions, solved by bisection."""
    low, high, middle = -60.0, 60.0, shares @ target              # the mean under the shares never moves
    for _ in range(100):
        gap = (low + high) / 2                                    # Q[1] - Q[0]
        q = middle + gap * np.array([-shares[1], shares[0]])
        slope = c_cql * (softmax(q)[1] - shares[1]) + shares[1] * (q[1] - target[1])
        low, high = (low, gap) if slope > 0 else (gap, high)
    return q


def every_day(c_cql, gamma=0.9, target="largest"):
    """The same decision every day, solved to its end."""
    q = np.zeros(2)
    for _ in range(600):
        after = q.max() if target == "largest" else softmax(q) @ q
        q = log_sum_form(REWARDS + gamma * after, SHARES, c_cql)
    return q


def untried(steps, size=0.1):
    """Third action without any try, log-sum-exp form, c_cql = 1, plain gradient steps."""
    shares, target, q = np.array([0.8, 0.2, 0]), np.array([2.0, 3.0, 0]), np.array([2.0, 3.0, 0])
    for _ in range(steps):
        q = q - size * (softmax(q) - shares + shares * (q - target))
    return q


def bound_on_notebooks(notebooks, hours=3000):
    """Value a fixed policy with the penalty in sampled notebooks of the sail cart."""
    import make_notebooks as m
    from sail_cart import BEST, EVEN, GAMMA, START, STATES, values_of
    behaviour = 0.9 * m.CAREFUL + 0.1 * EVEN
    m.DRIVERS["loose"], m.NOTEBOOKS["loose"] = behaviour, ["loose"]

    def learned(policy, shares, r, T, c_cql):
        push = np.where(shares > 0, policy / np.where(shares > 0, shares, 1) - 1, 0)
        reward = r - c_cql * push
        v = np.linalg.solve(np.eye(STATES) - GAMMA * np.einsum("sa,sat->st", policy, T), (policy * reward).sum(1))
        return reward + GAMMA * T @ v, v

    from sail_cart import P, R
    print("\nSail cart, exact targets, driver = 0.9 careful + 0.1 random")
    for name, policy in (("best policy", BEST), ("the driver", behaviour)):
        q, v = values_of(policy, P, R)
        for c in (0.01, 0.1, 1.0):
            Q, V = learned(policy, behaviour, R, P, c)
            print(f"{name:12s} c_cql {c:4}: states above truth {(V > v + 1e-9).sum()} of 40, pairs above truth "
                  f"{(Q > q + 1e-9).sum()} of 200, start: true {START @ v:.2f}, learned {START @ V:.2f}")

    sizes, above, states, gaps = (0, 0.03, 0.1, 0.3), {}, {}, {}
    for seed in range(notebooks):
        N, r, T = m.count_table(m.make_notebook("loose", hours, seed))
        shares = N / np.maximum(N.sum(1, keepdims=True), 1)
        policy = np.where(N > 0, 0.8 * BEST + 0.2 * EVEN, 0)      # only sails with a try
        total = policy.sum(1, keepdims=True)
        policy = np.where(total > 0, policy / np.where(total > 0, total, 1), EVEN)
        q, v = values_of(policy, P, R)
        seen = N.sum(1) > 0
        for c in sizes:
            Q, V = learned(policy, shares, r, T, c)
            above.setdefault(c, []).append(START @ V > START @ v)
            states.setdefault(c, []).append((V > v)[seen].mean())
            gaps.setdefault(c, []).append(START @ (V - v))
    print(f"\nSampled targets: {notebooks} notebooks of {hours} hours, policy 0.8 best + 0.2 random on tried sails")
    for c in sizes:
        k = int(np.sum(above[c]))
        print(f"c_cql {c:4}: start value above the truth in {k} of {notebooks} notebooks; states above the truth "
              f"{100 * np.mean(states[c]):.1f}%; mean gap at the start {np.mean(gaps[c]):.1f}")


if __name__ == "__main__":
    pi = np.array([0.3, 0.7])
    print("logged shares", SHARES, "targets", REWARDS, "policy", pi, "c_cql 1")
    for push_up in (True, False):
        q = pushed(REWARDS, SHARES, pi, 1, push_up)
        print(f"push up {push_up}: Q {q.round(4)}, value of the policy {pi @ q:.4f}, true {pi @ REWARDS:.2f}")
    print(f"gap factor: {(pi ** 2 / SHARES).sum() - 1:.4f}")
    print("every day, gamma 0.9: true", round(pi @ REWARDS / 0.1, 2),
          "learned at c_cql 0.1 and 1:", [round(float((pi @ pushed(REWARDS, SHARES, pi, c)) / 0.1), 2) for c in (0.1, 1)])

    print("\nLuck: share 0.9 with truth 2, share 0.1 with truth 0 and one lucky try of 10")
    shares, seen, truth = np.array([0.9, 0.1]), np.array([2.0, 10]), np.array([2.0, 0])
    for policy in ([0, 1.0], [0.5, 0.5]):
        policy = np.array(policy)
        factor = (policy ** 2 / shares).sum() - 1
        print("policy", policy, "gap factor", round(factor, 3), "c_cql needed", round((policy @ (seen - truth)) / factor, 3),
              "learned at c_cql 1:", round(policy @ pushed(seen, shares, policy, 1), 3), "true", policy @ truth)

    print("\nLog-sum-exp form. One decision, then the same every day with gamma 0.9")
    for c in (0, 0.1, 0.5, 8 / 15, 0.6, 1, 5, 1000):
        q, big, soft = log_sum_form(REWARDS, SHARES, c), every_day(c), every_day(c, target="soft")
        choice = "tie" if abs(big[1] - big[0]) < 1e-6 else ("common", "rare")[int(big.argmax())]
        print(f"c_cql {c:8.4f}: Q {q[0]:.3f} {q[1]:.3f} | largest in target: choice {choice}, promise {big.max():.2f}, "
              f"true {REWARDS[big.argmax()] / 0.1:.0f} | softmax policy: learned {softmax(soft) @ soft:.2f}, true {softmax(soft) @ REWARDS / 0.1:.2f}")
    limit = SHARES @ REWARDS + np.log(SHARES) - SHARES @ np.log(SHARES)
    print("limit for a very large c_cql:", limit.round(3))
    print("\nAn action without any try, after 100, 1,000, 10,000, 100,000 steps:", [round(float(untried(n)[2]), 2) for n in (100, 1000, 10000, 100000)])
    bound_on_notebooks(int(sys.argv[1]) if len(sys.argv) > 1 else 300)
