"""Estimate the value of pi from episodes that beta produced."""
import numpy as np

from pump_world import ACTION, BETA, GOOD, MORNINGS, PI, REWARD, RUN, SERVICE, STATE, PumpWorld, values


def record_log(number_of_episodes, rng):
    """Run beta. Keep what a real log must keep: state, action, chance of that action, reward."""
    env, log = PumpWorld(), []
    beta = [[float(chance) for chance in row] for row in BETA]
    env.reset(seed=int(rng.integers(2**32)))
    for _ in range(number_of_episodes):
        (morning, state), _ = env.reset()
        episode, terminated, truncated = [], False, False
        while not (terminated or truncated):
            action = RUN if rng.random() < beta[state][RUN] else SERVICE
            (_, next_state), reward, terminated, truncated, _ = env.step(action)
            episode.append((state, action, beta[state][action], reward))
            state = next_state
        log.append(episode)
    return log


def to_arrays(log, pi):
    """reward[i, t] and ratio[i, t] = pi / beta for episode i, morning t."""
    pi = [[float(chance) for chance in row] for row in pi]
    reward = np.array([[r for _, _, _, r in episode] for episode in log], float)
    ratio = np.array([[pi[s][a] / chance for s, a, chance, _ in episode] for episode in log])
    return reward, ratio


# Each estimator accepts arrays whose last two axes are (episode, morning), so it can score many logs at once.
def ordinary(reward, ratio):
    episode_ratio = ratio.prod(-1)
    return (episode_ratio * reward.sum(-1)).mean(-1)


def weighted(reward, ratio):
    episode_ratio = ratio.prod(-1)
    return (episode_ratio * reward.sum(-1)).sum(-1) / episode_ratio.sum(-1)


def per_decision(reward, ratio):
    ratio_so_far = ratio.cumprod(-1)            # the reward of morning t carries ratios 0 .. t only
    return (ratio_so_far * reward).sum(-1).mean(-1)


def weighted_per_decision(reward, ratio):
    ratio_so_far = ratio.cumprod(-1)
    return ((ratio_so_far * reward).sum(-2) / ratio_so_far.sum(-2)).sum(-1)  # one division per morning


def doubly_robust(reward, ratio, Q_taken, V_here):
    """Q_taken[i, t], V_here[i, t]: guesses made without looking at this log."""
    value_after = np.zeros(reward.shape[:-1])   # nothing follows the last morning
    for t in reversed(range(reward.shape[-1])):
        surprise = reward[..., t] + value_after - Q_taken[..., t]
        value_after = V_here[..., t] + ratio[..., t] * surprise
    return value_after.mean(-1)


def effective_sample_size(ratio):
    episode_ratio = ratio.prod(-1)
    return episode_ratio.sum(-1) ** 2 / (episode_ratio ** 2).sum(-1)


def rough_guess():
    """Q guess: this morning's reward, repeated for every morning left. V guess: its average under pi."""
    Q = [{sa: r * (MORNINGS - t) for sa, r in REWARD.items()} for t in range(MORNINGS)]
    V = [{s: sum(float(PI[s][a]) * Q[t][s, a] for a in (RUN, SERVICE)) for s in (0, 1)} for t in range(MORNINGS)]
    return Q, V


def look_up(log, Q, V):
    Q = [{sa: float(q) for sa, q in table.items()} for table in Q]
    V = [{s: float(v) for s, v in table.items()} for table in V]
    Q_taken = np.array([[Q[t][s, a] for t, (s, a, _, _) in enumerate(e)] for e in log])
    V_here = np.array([[V[t][s] for t, (s, _, _, _) in enumerate(e)] for e in log])
    return Q_taken, V_here


if __name__ == "__main__":
    truth = float(values(PI)[1][0][GOOD])
    guess, exact = rough_guess(), values(PI)

    log = record_log(5, np.random.default_rng(505))
    reward, ratio = to_arrays(log, PI)
    print("a log of five episodes")
    for episode, r, W in zip(log, reward, ratio.prod(1)):
        path = " ".join(f"{STATE[s]}:{ACTION[a]}" for s, a, _, _ in episode)
        print(f"  {path:<39} G = {r.sum():4.0f}  W = {W:.3f}  W * G = {W * r.sum():.3f}")
    print(f"  plain average {reward.sum(1).mean():.3f}, ordinary {ordinary(reward, ratio):.3f}, "
          f"weighted {weighted(reward, ratio):.3f}, per-decision {per_decision(reward, ratio):.3f}, "
          f"effective sample size {effective_sample_size(ratio):.2f}\n")

    pool = record_log(400_000, np.random.default_rng(506))   # cut into separate logs of N below
    reward, ratio = to_arrays(pool, PI)
    rough_taken, rough_here = look_up(pool, *guess)
    exact_taken, exact_here = look_up(pool, *exact)
    print(f"value of pi: {truth}.  The rough guess alone says {float(guess[1][0][GOOD]):.1f}")
    for N in (5, 20, 100):
        logs = min(20_000, 400_000 // N)
        cut = lambda x: x[:logs * N].reshape(logs, N, MORNINGS)
        R, rho = cut(reward), cut(ratio)
        print(f"\n{logs} logs of {N} episodes        mean     spread   typical error")
        for name, estimate in (
            ("plain average of the log", R.sum(-1).mean(-1)),
            ("ordinary", ordinary(R, rho)),
            ("weighted", weighted(R, rho)),
            ("per-decision", per_decision(R, rho)),
            ("weighted per-decision", weighted_per_decision(R, rho)),
            ("doubly robust, rough guess", doubly_robust(R, rho, cut(rough_taken), cut(rough_here))),
            ("doubly robust, exact values", doubly_robust(R, rho, cut(exact_taken), cut(exact_here))),
        ):
            error = np.sqrt(((estimate - truth) ** 2).mean())
            print(f"  {name:<28}{estimate.mean():8.3f}{estimate.std():10.3f}{error:12.3f}")
        print(f"  mean ratio {rho.prod(-1).mean():.3f}, effective sample size {effective_sample_size(rho).mean():.1f} of {N}")
