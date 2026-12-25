"""One state, three jobs: value iteration and policy iteration on the same simple picture."""

JOBS = ((5.0, 0.2), (3.0, 0.7), (1.2, 0.95))    # pay now, chance that the work goes on


def lines(V, gamma):
    return [pay + gamma * go_on * V for pay, go_on in JOBS]


def value_iteration(gamma, small=0.01):
    V = [0.0]
    while len(V) < 2 or V[-1] - V[-2] >= small:
        V.append(max(lines(V[-1], gamma)))
    return V


def policy_iteration(gamma):
    job, visited = 0, []
    while True:
        pay, go_on = JOBS[job]
        v = pay / (1 - gamma * go_on)            # where the line of this job meets the diagonal
        visited.append((job + 1, v))
        Q = lines(v, gamma)
        if max(Q) <= Q[job] + 1e-9:
            return visited
        job = Q.index(max(Q))


if __name__ == "__main__":
    for gamma in (0.95, 0.5):
        V, visited = value_iteration(gamma), policy_iteration(gamma)
        print(f"gamma {gamma}")
        print("  value iteration: " + " ".join(f"{x:.2f}" for x in V[:6]) + f" ...  {len(V) - 1} sweeps until one changes less than 0.01")
        print("  policy iteration: " + ", ".join(f"job {j} worth {v:.2f}" for j, v in visited))
