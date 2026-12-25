"""Average each learning target over what beta would do next, and compare with the value it should have."""
import numpy as np

from pump_world import BETA, GOOD, NEXT, PI, REWARD, RUN, SERVICE, WORN, PumpWorld, values

ACTIONS = (RUN, SERVICE)
Q_pi, V_pi = values(PI)
Q_best, V_best = values(None, best=True)


def state_value_target(correct):
    """R + V(S') on the first morning: beta draws the action."""
    return sum(BETA[GOOD][a] * (PI[GOOD][a] / BETA[GOOD][a] if correct else 1) * p * (REWARD[GOOD, a] + V_pi[1][s])
               for a in ACTIONS for s, p in NEXT[GOOD, a].items())


def one_step_best(action):
    """R + max of Q(S', a'): the action is given, the next one is computed."""
    return sum(p * (REWARD[GOOD, action] + max(Q_best[1][s, a] for a in ACTIONS)) for s, p in NEXT[GOOD, action].items())


def two_step(action, correct):
    """R + ratio * (R' + V(S'')): beta draws the second action."""
    total = 0
    for s, p in NEXT[GOOD, action].items():
        for a in ACTIONS:
            ratio = PI[s][a] / BETA[s][a] if correct else 1
            for s2, p2 in NEXT[s, a].items():
                total += p * BETA[s][a] * p2 * (REWARD[GOOD, action] + ratio * (REWARD[s, a] + V_pi[2][s2]))
    return total


def sampled_two_step(correct, tries=200_000):
    """The same average from played steps instead of known chances."""
    env, rng, total = PumpWorld(), np.random.default_rng(507), 0.0
    beta_run = [float(BETA[s][RUN]) for s in (GOOD, WORN)]
    rho = [[float(PI[s][a] / BETA[s][a]) if correct else 1.0 for a in ACTIONS] for s in (GOOD, WORN)]
    V = [float(V_pi[2][s]) for s in (GOOD, WORN)]
    env.reset(seed=508)
    for _ in range(tries):
        env.reset()
        (_, s), r1, *_ = env.step(RUN)
        a = RUN if rng.random() < beta_run[s] else SERVICE
        (_, s2), r2, *_ = env.step(a)
        total += r1 + rho[s][a] * (r2 + V[s2])
    return total / tries


if __name__ == "__main__":
    print("first morning, pump good                       average   should be")
    def show(name, got, want):
        print(f"{name:<46}{float(got):8.4f}{float(want):10.4f}")
    show("value of the state, no ratio", state_value_target(False), V_pi[0][GOOD])
    show("value of the state, with ratio", state_value_target(True), V_pi[0][GOOD])
    show("run, one step, then the best next action", one_step_best(RUN), Q_best[0][GOOD, RUN])
    show("service, one step, then the best next action", one_step_best(SERVICE), Q_best[0][GOOD, SERVICE])
    show("run, two steps under pi, no ratio", two_step(RUN, False), Q_pi[0][GOOD, RUN])
    show("run, two steps under pi, with ratio", two_step(RUN, True), Q_pi[0][GOOD, RUN])
    print(f"\nfrom 200,000 played starts: {sampled_two_step(False):.3f} without the ratio, {sampled_two_step(True):.3f} with it")
