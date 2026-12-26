"""A stay with one cat, two bowls: the exact value of any rule, and the best plan.

A rule sees only four counts of this stay: dry eaten, dry refused, fish eaten,
fish refused. Bowl 0 is dry food, bowl 1 is fish. NumPy only, no training.
"""
import numpy as np

MEALS = 20


# --- families of cats: what a sitter who knows the family expects ----------

def from_list(cats, shares):
    """The family is a list of possible cats, each a pair (dry chance, fish chance)."""
    p, log_share = np.clip(np.asarray(cats, float), 1e-9, 1 - 1e-9), np.log(shares)

    def chances(dry_yes, dry_no, fish_yes, fish_no):
        fit = (log_share[:, None] + np.outer(np.log(p[:, 0]), dry_yes) + np.outer(np.log(1 - p[:, 0]), dry_no)
               + np.outer(np.log(p[:, 1]), fish_yes) + np.outer(np.log(1 - p[:, 1]), fish_no))
        belief = np.exp(fit - fit.max(0))
        belief /= belief.sum(0)
        return p[:, 0] @ belief, p[:, 1] @ belief
    return chances


def plain(dry_yes, dry_no, fish_yes, fish_no):
    """Plain cats: both chances drawn evenly between 0 and 1, apart from each other."""
    return (dry_yes + 1) / (dry_yes + dry_no + 2), (fish_yes + 1) / (fish_yes + fish_no + 2)


FISH_CATS = ([[0.6, 0.95], [0.6, 0.05]], [1 / 3, 2 / 3])
fish = from_list(*FISH_CATS)


# --- the exact plan --------------------------------------------------------

def counts_after(t):
    """All ways to split t meals into dry eaten, dry refused, fish eaten, fish refused."""
    n = np.arange(t + 1)
    a, b, c = np.nonzero(n[:, None, None] + n[:, None] + n <= t)
    return np.stack([a, b, c, t - a - b - c])


def look_ahead(chance, after, a, b, c):
    """Expected meals still to be eaten if this bowl is offered now."""
    dry = chance[0] * (1 + after[a + 1, b, c]) + (1 - chance[0]) * after[a, b + 1, c]
    fish_ = chance[1] * (1 + after[a, b, c + 1]) + (1 - chance[1]) * after[a, b, c]
    return np.stack([dry, fish_])


def plan(family, meals=MEALS, discount=1.0, tie=0.0):
    """Best bowl for all counts, from the last meal backwards. On a tie: `tie`, the chance of fish."""
    after, choice = np.zeros((meals + 2,) * 3), []
    for t in range(meals - 1, -1, -1):
        a, b, c, d = counts_after(t)
        q = look_ahead(family(a, b, c, d), after, a, b, c)
        if discount != 1:
            now = np.stack(family(a, b, c, d))
            q = now + discount * (q - now)
        after = np.zeros_like(after)
        after[a, b, c] = q.max(0)
        table = np.zeros_like(after)
        table[a, b, c] = np.where(np.abs(q[1] - q[0]) < 1e-12, tie, q[1] > q[0])
        choice.append(table)
    choice.reverse()
    return lambda a, b, c, d, t: choice[t][a, b, c]


def value(family, rule, meals=MEALS):
    """Expected meals eaten in one stay; rule(...) is the chance of offering fish."""
    after = np.zeros((meals + 2,) * 3)
    for t in range(meals - 1, -1, -1):
        a, b, c, d = counts_after(t)
        q = look_ahead(family(a, b, c, d), after, a, b, c)
        x = rule(a, b, c, d, t).astype(float)
        after = np.zeros_like(after)
        after[a, b, c] = (1 - x) * q[0] + x * q[1]
    return after[0, 0, 0]


def course(family, rule, meals=MEALS):
    """Chance that meal 1, 2, 3 ... is eaten, from the first meal forwards."""
    here, eaten = np.zeros((meals + 2,) * 3), []
    here[0, 0, 0] = 1
    for t in range(meals):
        a, b, c, d = counts_after(t)
        p, q = family(a, b, c, d)
        x, w, nxt = rule(a, b, c, d, t).astype(float), here[a, b, c], np.zeros_like(here)
        eaten.append(float((w * ((1 - x) * p + x * q)).sum()))
        nxt[a + 1, b, c] += w * (1 - x) * p
        nxt[a, b + 1, c] += w * (1 - x) * (1 - p)
        nxt[a, b, c + 1] += w * x * q
        nxt[a, b, c] += w * x * (1 - q)
        here = nxt
    return eaten


# --- rules that need no training -------------------------------------------

def even(p, q):
    """1 where fish looks better, 0.5 on a tie."""
    return np.where(np.abs(q - p) < 1e-12, 0.5, (q > p).astype(float))


def one_line(a, b, c, d, t):
    """Fish as long as this cat has eaten it at least as often as refused it."""
    return c >= d


def always_dry(a, b, c, d, t):
    return 0 * a


def greedy(a, b, c, d, t):
    return even(*plain(a, b, c, d))


def ucb(width):
    def rule(a, b, c, d, t):
        p, q = plain(a, b, c, d)
        bonus = width * np.sqrt(np.log(t + 4))
        return even(p + bonus / np.sqrt(a + b + 2), q + bonus / np.sqrt(c + d + 2))
    return rule


GRID = (np.arange(400) + 0.5) / 400


def thompson(a, b, c, d, t):
    """Chance that a draw for fish beats a draw for dry, both beliefs starting even."""
    def density(yes, no):
        log = np.outer(yes, np.log(GRID)) + np.outer(no, np.log(1 - GRID))
        w = np.exp(log - log.max(1, keepdims=True))
        return w / w.sum(1, keepdims=True)
    dry, fish_ = density(a, b), density(c, d)
    return (fish_ * (np.cumsum(dry, 1) - dry / 2)).sum(1)


def last_meal_only(first, after_meal):
    """Expected meals for a rule that remembers one meal: after_meal[bowl][eaten]."""
    def score(cats, shares, meals=MEALS):
        cats, now, total = np.asarray(cats, float), np.zeros((len(cats), 2)), 0
        now[:, first] = 1
        for _ in range(meals):
            total = total + (now * cats).sum(1)
            nxt = np.zeros_like(now)
            for bowl in (0, 1):
                nxt[:, after_meal[bowl][1]] += now[:, bowl] * cats[:, bowl]
                nxt[:, after_meal[bowl][0]] += now[:, bowl] * (1 - cats[:, bowl])
            now = nxt
        return total @ np.asarray(shares)
    return score


def best_with_one_meal(cats, shares):
    from itertools import product
    return max(last_meal_only(f, ((w, x), (y, z)))(cats, shares) for f, w, x, y, z in product((0, 1), repeat=5))


WIDTHS = (0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.7, 1)


if __name__ == "__main__":
    side = (np.arange(200) + 0.5) / 200
    square = np.array([(x, y) for x in side for y in side])
    lists = {"fish cats": FISH_CATS, "plain cats": (square, np.full(len(square), 1 / len(square)))}
    families = {"fish cats": fish, "plain cats": plain}
    best = {name: plan(f) for name, f in families.items()}

    print("Expected meals eaten out of", MEALS, "(exact)")
    print(f"{'rule':<44}{'fish cats':>10}{'plain cats':>12}")
    widths = {n: max(WIDTHS, key=lambda w: value(f, ucb(w))) for n, f in families.items()}
    rows = [("best plan for its own family", [value(f, best[n]) for n, f in families.items()]),
            ("fish while eaten at least as often as refused", [value(f, one_line) for f in families.values()]),
            (f"UCB, best width ({widths['fish cats']} and {widths['plain cats']})", [value(f, ucb(widths[n])) for n, f in families.items()]),
            ("greedy", [value(f, greedy) for f in families.values()]),
            ("Thompson sampling", [value(f, thompson) for f in families.values()]),
            ("best rule that remembers one meal", [best_with_one_meal(*lists[n]) for n in families]),
            ("always dry", [value(f, always_dry) for f in families.values()])]
    for name, v in rows:
        print(f"{name:<44}{v[0]:>10.3f}{v[1]:>12.3f}")

    print("\nFirst bowl of the best plan, fish cats, by length of the stay")
    zero = np.zeros(1, int)
    for meals in range(1, 6):
        rule = plan(fish, meals)
        print(f"  stay of {meals}: {'fish' if rule(zero, zero, zero, zero, 0)[0] else 'dry '}  {value(fish, rule, meals):.3f} eaten")

    print("\nPlanned with a discount, scored over the whole stay (fish cats)")
    for g in (0, 0.5, 0.7, 0.72, 0.9, 0.99, 1):
        print(f"  discount {g:<5} {value(fish, plan(fish, discount=g)):.3f}")

    print("\nBest plan of one family used on the other")
    print(f"  fish plan on plain cats  {value(plain, best['fish cats']):.3f}")
    print(f"  plain plan on fish cats  {value(fish, best['plain cats']):.3f}  (ties to dry)")
    print(f"  plain plan on fish cats  {value(fish, plan(plain, tie=1)):.3f}  (ties to fish)")
