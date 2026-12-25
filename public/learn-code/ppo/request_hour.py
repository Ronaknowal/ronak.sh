"""The request hour: one evening's notes, and how much a policy may learn from them.

One state, three styles. Everything here is exact, apart from the 20,000 random evenings.
"""
import json

import numpy as np

STYLES = ("jazz", "pop", "folk")
OLD = np.array([0.5, 0.3, 0.2])                   # the mix that made the notes
TRUE_CALLS = np.array([6.0, 5.0, 4.0])            # average calls; the host does not know these
SONG = np.array([0, 0, 0, 0, 0, 1, 1, 1, 2, 2])   # style of each of the ten songs
CALLS = np.array([6, 5, 7, 4, 6, 4, 6, 5, 9, 7], float)
ADVANTAGE = CALLS - CALLS.mean()


def kl(old, new):
    """KL(old || new)."""
    return float((old * np.log(old / new)).sum())


def silent(ratio, advantage, clip):
    """The choice has moved past the edge in the direction this sample wants."""
    return ((advantage > 0) & (ratio > 1 + clip)) | ((advantage < 0) & (ratio < 1 - clip))


def slope(theta, brake="none", strength=0.2, song=SONG, advantage=ADVANTAGE, old=OLD):
    """Slope, in the three scores theta, of the average over the songs."""
    new = np.exp(theta - theta.max())
    new /= new.sum()
    ratio = (new / old)[song]
    pull = ratio * advantage
    if brake == "clip":
        pull = pull * ~silent(ratio, advantage, strength)
    g = np.bincount(song, pull, 3) / len(song) - pull.mean() * new
    if brake == "penalty":                        # minus c_pen times the slope of the KL
        g -= strength * (new - old)
    return g, new


def climb(looks, brake="none", strength=0.2, step=0.1, theta=None):
    theta = np.log(OLD) if theta is None else theta
    for _ in range(looks):
        theta = theta + step * slope(theta, brake, strength)[0]
    return slope(theta)[1]


def one_good_action(p, clip=0.2, step=0.05, looks=400_000):
    """A good action of old chance p; every other action is worse by 1 call. p may be an array.
    theta is the score of the good action, the others share the rest. Returns both ratios."""
    p = np.asarray(p, float)
    theta = np.log(p / (1 - p))
    for _ in range(looks):
        new = 1 / (1 + np.exp(-theta))
        good, others = new / p, (1 - new) / (1 - p)
        pull = (1 - p) * (good <= 1 + clip) + p * (others >= 1 - clip)
        if not np.any(pull):
            break
        theta = theta + step * new * (1 - new) * pull
    return new / p, (1 - new) / (1 - p)


def kl_two(p, good, others):
    return -p * np.log(good) - (1 - p) * np.log(others)


def penalty_answer(c_pen, old, advantage):
    """The best new chances for the average of ratio x advantage - c_pen KL(old || new)."""
    low, high = advantage.max() + 1e-12, advantage.max() + c_pen + 1.0
    for _ in range(200):                          # halving: find nu so that the chances sum to 1
        nu = (low + high) / 2
        low, high = (nu, high) if (c_pen * old / (nu - advantage)).sum() > 1 else (low, nu)
    return c_pen * old / (nu - advantage)


def coast(kind, step, looks=60):
    """Two even actions, the first better by 1 call, clip 0.2: its ratio after each step,
    and whether anything still pulled there."""
    theta, m, v, path = 0.0, 0.0, 0.0, []
    for t in range(1, looks + 1):
        new = 1 / (1 + np.exp(-theta))
        pull = 0.5 * (new / 0.5 <= 1.2) + 0.5 * ((1 - new) / 0.5 >= 0.8)
        path.append((new / 0.5, pull > 0))
        g = new * (1 - new) * pull
        if kind == "adam":
            m, v = 0.9 * m + 0.1 * g, 0.999 * v + 0.001 * g * g
            g = m / (1 - 0.9**t) / (np.sqrt(v / (1 - 0.999**t)) + 1e-8)
        theta += step * g
    return path


def random_evenings(brake, strength, evenings=20_000, looks=(10, 300), seed=0):
    """Change of the true average after climbing on one random evening each."""
    rng = np.random.default_rng(seed)
    song = (rng.random((evenings, 10))[..., None] > np.cumsum(OLD)[:2]).sum(-1)
    calls = TRUE_CALLS[song] + 2 * rng.standard_normal(song.shape)
    advantage = calls - calls.mean(1, keepdims=True)
    theta, out = np.tile(np.log(OLD), (evenings, 1)), {}
    for look in range(1, max(looks) + 1):
        new = np.exp(theta - theta.max(1, keepdims=True))
        new /= new.sum(1, keepdims=True)
        ratio = np.take_along_axis(new / OLD, song, 1)
        pull = ratio * advantage
        if brake == "clip":
            pull = pull * ~silent(ratio, advantage, strength)
        by_style = np.stack([(pull * (song == a)).sum(1) for a in range(3)], 1) / 10
        g = by_style - pull.mean(1, keepdims=True) * new
        if brake == "penalty":
            g = g - strength * (new - OLD)
        theta = theta + 0.1 * g
        if look in looks:
            new = np.exp(theta - theta.max(1, keepdims=True))
            new /= new.sum(1, keepdims=True)
            out[look] = new @ TRUE_CALLS - OLD @ TRUE_CALLS
    return out


def words(p):
    return ", ".join(f"{x:.3f}" for x in p)


if __name__ == "__main__":
    print("One evening. Average", CALLS.mean(), "calls. Average advantage by style:",
          ", ".join(f"{s} {ADVANTAGE[SONG == i].mean():+.1f}" for i, s in enumerate(STYLES)))
    print("\nLooks at the same notes      jazz, pop, folk     true calls      KL   folk's ratio")
    for brake, strength in (("none", 0), ("clip", 0.2), ("penalty", 2), ("penalty", 5)):
        for looks in (0, 10, 40, 300, 5000):
            p = climb(looks, brake, strength)
            print(f"{brake:8s}{strength or '':>4} {looks:6d}   {words(p)}   {p @ TRUE_CALLS:6.2f}"
                  f"   {kl(OLD, p):8.3f}   {p[2] / OLD[2]:6.2f}")

    print("\n20,000 random evenings: change of the true average")
    print("brake         10 looks  300 looks   worse   average of the worst 5%")
    counts = {}
    for brake, strength in (("none", 0), ("clip", 0.2), ("penalty", 2), ("penalty", 5)):
        out = random_evenings(brake, strength)
        end = np.sort(out[300])
        print(f"{brake:8s}{strength or '':>4} {out[10].mean():+9.3f}  {end.mean():+9.3f}  "
              f"{(end < 0).mean():6.0%}   {end[:1000].mean():+7.2f}")
        counts[f"{brake} {strength}"] = np.histogram(end, np.linspace(-1.3, 0.7, 21))[0].tolist()
    with open("evenings.json", "w", encoding="utf8") as file:      # for the drawing: bars 0.1 wide
        json.dump(counts, file)

    print("\nOne good action of old chance p, the rest bad, clip 0.2: where it comes to rest")
    chances = np.array([0.01, 0.05, 0.1, 0.2, 0.5, 0.7])
    for p, good, others in zip(chances, *one_good_action(chances)):
        print(f"p {p:4.2f}   ratio {good:5.2f}   the others {others:.2f}   KL {kl_two(p, good, others):.3f}")
    for looks in (100, 1000, 10_000):
        good, others = one_good_action(0.9, step=1.0, looks=looks)
        print(f"p 0.90 after {looks:6,d} looks of size 1: chance {0.9 * good:.4f}, ratio {good:.3f}, "
              f"the other's ratio {others:.3f}, KL {kl_two(0.9, good, others):.3f}: still moving")

    print("\nThe first step, from fresh notes, with clip 0.2")
    for step in (1, 3, 10):
        p = climb(1, "clip", 0.2, step=step)
        print(f"step {step:2d}: folk's ratio {p[2] / OLD[2]:.2f}, KL {kl(OLD, p):.3f}")
    for kind, step in (("plain", 0.5), ("adam", 0.05)):
        path = coast(kind, step)
        first = next(i for i, (r, _) in enumerate(path) if r > 1.2)
        print(f"{kind} steps of {step}: past 1.2 after {first} steps, highest ratio "
              f"{max(r for r, _ in path):.2f}, nothing pulls from step {first} on")

    print("\nThe penalty, solved exactly for this evening")
    by_style = np.array([ADVANTAGE[SONG == i].mean() for i in range(3)])
    for c_pen in (1, 2, 5, 10):
        p = penalty_answer(c_pen, OLD, by_style)
        print(f"c_pen {c_pen:2d}: {words(p)}   KL {kl(OLD, p):.3f}   true calls {p @ TRUE_CALLS:.2f}")

    print("\nThree ways to estimate the KL from samples, new mix 0.40, 0.24, 0.36")
    new = np.array([0.4, 0.24, 0.36])
    ratio = new / OLD
    log_ratio = np.log(ratio)
    for name, x in (("-log ratio", -log_ratio), ("(ratio - 1) - log ratio", ratio - 1 - log_ratio),
                    ("half of log ratio squared", log_ratio**2 / 2)):
        mean = OLD @ x
        print(f"{name:26s} per draw {words(x)}   average {mean:.4f}   spread {np.sqrt(OLD @ (x - mean)**2):.3f}")
    print(f"KL(old || new) = {kl(OLD, new):.4f}")

    print("\nExplained variance of one critic, rewards 3, -1, 2, 0, values 8, 6, 4, 2")
    reward, value = np.array([3.0, -1, 2, 0]), np.array([8.0, 6, 4, 2])
    delta = reward + np.append(value[1:], 0) - value
    for lam in (0, 0.5, 0.95, 1):
        advantage, running = np.zeros(4), 0.0
        for t in reversed(range(4)):
            advantage[t] = running = delta[t] + lam * running
        target = advantage + value
        score = lambda v: 1 - (target - v).var() / target.var()
        print(f"lambda {lam:4.2f}: targets {words(target)}   {score(value):.2f}"
              f"   with 100 added to every value {score(value + 100):.2f}")
