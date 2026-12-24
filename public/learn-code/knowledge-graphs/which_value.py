"""Which report should we believe? Four rules in six drawn worlds. Standard library, about 40 seconds.

One person changes jobs at random over 1,000 days. Ten texts, on random days, name the employer; some are wrong
(half of the wrong ones name the job before). No text gives a start date. Everything here is drawn, nothing is real.
"""
import random
from collections import Counter

DAYS, TEXTS, FIRMS = 1000, 10, 8
WINDOWS = [0, 30, 60, 120, 240, 480, 1000]
WORLDS = [(changes, wrong) for changes in (0, 1, 3) for wrong in (0.1, 0.3)]


def person(rng, changes, wrong, copies=0.0):
    jobs, day = [], 0.0
    while day < DAYS:
        length = rng.expovariate(changes / DAYS) if changes else DAYS + 1
        firm = rng.choice([f for f in range(FIRMS) if not jobs or f != jobs[-1][2]])
        jobs.append((day, day + length, firm))
        day += length
    reports = []
    for day in sorted(rng.uniform(0, DAYS) for _ in range(TEXTS)):
        recent = [r for r in reports if day - r[0] < 60]
        if recent and rng.random() < copies:
            reports.append((day, *rng.choice(recent)[1:]))
            continue
        place = next(i for i, job in enumerate(jobs) if job[0] <= day < job[1])
        firm = jobs[place][2]
        if rng.random() < wrong:
            firm = jobs[place - 1][2] if place and rng.random() < 0.5 else rng.choice(
                [f for f in range(FIRMS) if f != firm])
        reports.append((day, firm, len(reports)))
    return jobs, reports


def newest(reports, day):
    return reports[-1][1]


def newest_before(reports, day):
    earlier = [r for r in reports if r[0] <= day]
    return (earlier[-1] if earlier else reports[0])[1]


def near(reports, day, window, once=False):
    """Most reported within `window` days; ties and empty windows go to the nearest report."""
    votes, distance, seen = Counter(), {}, set()
    for when, firm, origin in reports:
        gap = abs(when - day)
        distance[firm] = min(gap, distance.get(firm, gap))
        if gap <= window and not (once and origin in seen):
            votes[firm] += 1
            seen.add(origin)
    return min(distance, key=lambda firm: (-votes[firm], distance[firm]))


def share_right(people, days, rule):
    good = 0
    for (jobs, reports), day in zip(people, days):
        good += rule(reports, day) == next(f for a, b, f in jobs if a <= day < b)
    return good / len(people)


def draw(seed, n, changes, wrong, past, copies=0.0):
    rng = random.Random(seed)
    people = [person(rng, changes, wrong, copies) for _ in range(n)]
    return people, [rng.uniform(0, DAYS) if past else DAYS - 1e-6 for _ in people]


def best_window(people, days):
    return max(WINDOWS, key=lambda w: share_right(people, days, lambda r, d: near(r, d, w)))


def main(draws=10, tune=500, test=1500, base=41000):
    print("share right, mean of", draws, "draws of", test, "people; window chosen on", tune, "other people")
    print("changes wrong asked     newest  up to day  most reported  near the day (window, spread over draws)")
    for number, (changes, wrong) in enumerate(WORLDS):
        for past in (False, True):
            rows = []
            for k in range(draws):
                seed = base + 1000 * number + 100 * past + 2 * k
                window = best_window(*draw(seed, tune, changes, wrong, past))
                people, days = draw(seed + 1, test, changes, wrong, past)
                rows.append([share_right(people, days, rule) for rule in (
                    newest, newest_before, lambda r, d: near(r, d, DAYS), lambda r, d: near(r, d, window))] + [window])
            mean = [sum(r[i] for r in rows) / draws for i in range(4)]
            windows = Counter(r[4] for r in rows)
            print(f"{changes:^7} {wrong:.0%}  {'past day' if past else 'last day'}  {mean[0]:.2f}    {mean[1]:.2f}"
                  f"       {mean[2]:.2f}           {mean[3]:.2f}  ({', '.join(f'{w}: {n}x' for w, n in sorted(windows.items()))};"
                  f" {min(r[3] for r in rows):.2f} to {max(r[3] for r in rows):.2f})", flush=True)


if __name__ == "__main__":
    main()
