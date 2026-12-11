"""Three small calculations used early in the lesson.

Run:  python routing_basics.py
1. How a mix of long and short requests raises the mean wait of one queue.
2. Why counting requests can pick the busier instance.
3. How retries multiply the attempts an unhealthy pool receives.
"""


def mix_variability(p_long, long_s, short_s):
    """Mean, coefficient of variation and the (1 + C_s^2) / 2 wait factor of a two-point mix."""
    mean = p_long * long_s + (1 - p_long) * short_s
    second = p_long * long_s ** 2 + (1 - p_long) * short_s ** 2
    cv = (second - mean ** 2) ** 0.5 / mean
    return mean, cv, (1 + cv ** 2) / 2


def mg1_wait(utilisation, mean, factor):
    """Pollaczek-Khinchine mean wait of one FCFS server with Poisson arrivals."""
    return utilisation / (1 - utilisation) * factor * mean


def pick(queues, new_work):
    """Choice by request count versus by queued work, and the new request's finish time on each."""
    by_count = min(queues, key=lambda name: len(queues[name]))
    by_work = min(queues, key=lambda name: sum(queues[name]))
    finish = {name: sum(work) + new_work for name, work in queues.items()}
    return by_count, by_work, finish


def expected_attempts(fail, retries):
    """Attempts per request when each attempt fails independently with probability `fail`."""
    return sum(fail ** k for k in range(retries + 1))


def main():
    mean, cv, factor = mix_variability(0.3, 10.0, 0.5)
    print(f"mix 30% x 10 s, 70% x 0.5 s: mean {mean:.2f} s, C_s {cv:.3f}, factor {factor:.3f}")
    print(f"mean wait at utilisation 0.8: {mg1_wait(0.8, mean, factor):.2f} s "
          f"(exponential service with the same mean: {mg1_wait(0.8, mean, 1.0):.2f} s)")
    queues = {"A": [6.0, 5.0], "B": [0.5, 0.8, 0.6, 0.7]}
    by_count, by_work, finish = pick(queues, 1.2)
    print(f"count picks {by_count}, work picks {by_work}; new request finishes at "
          + ", ".join(f"{k} {v:.1f} s" for k, v in finish.items()))
    for fail in [0.1, 0.5, 0.9]:
        print(f"failure {fail:.0%}, 3 retries: {expected_attempts(fail, 3):.3f} attempts per request")


if __name__ == "__main__":
    main()
