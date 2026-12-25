"""Exact answers: what a look-up by the number asked for would do with an endless notebook.

No learning and no drawing of lots: every chance is computed from the writers' habits.
"""
from collections import defaultdict
from fractions import Fraction
import numpy as np
from street import *

T = HALF_HOURS


class AskTable:
    """P(action | what is seen, number asked for), from the exact law of the notebook.

    sees = "now":     place and half-hour (and the poster while it can be read)
    sees = "poster":  the same, and what the poster said in half-hour 0
    sees = "history": everything seen so far this evening
    """

    def __init__(self, name, sees="now", with_number=True):
        self.shares, self.lucky, self.poster = NOTEBOOKS[name]
        self.nights = (False, True) if self.poster else (False,)
        self.kinds = [(w, n) for w in self.shares for n in self.nights]
        self.sees, self.with_number = sees, with_number
        self.start = {k: self.shares[k[0]] / len(self.nights) for k in self.kinds}
        self.law = {}        # (kind, t, place) -> {coins still to come: chance}
        self.law_after = {}  # the same after a given action
        self.visit = {}
        for k in self.kinds:
            w, n = k
            for t in reversed(range(T + 1)):
                for s in range(3):
                    if t == T:
                        self.law[k, t, s] = {0: 1.0}; continue
                    total = defaultdict(float)
                    for a in range(4):
                        after = defaultdict(float)
                        for p, r in pay(t, s, a, n, self.lucky):
                            for g, q in self.law[k, t + 1, walk(s, a)].items():
                                after[g + r] += p * q
                        self.law_after[k, t, s, a] = after
                        for g, q in after.items():
                            total[g] += beta(w, t, s, n)[a] * q
                    self.law[k, t, s] = total
            v = np.zeros((T + 1, 3)); v[0, STATION] = 1
            for t in range(T):
                for s in range(3):
                    for a in range(4):
                        v[t + 1, walk(s, a)] += v[t, s] * beta(w, t, s, n)[a]
            self.visit[k] = v

    def joint(self, t, s, ask, weights):
        """Chance of each action together with this number."""
        out = np.zeros(4)
        for k, m in weights.items():
            if m == 0: continue
            b = beta(k[0], t, s, k[1])
            for a in range(4):
                like = self.law_after[k, t, s, a].get(ask, 0.0) if self.with_number else 1.0
                out[a] += m * b[a] * like
        return out

    def logged(self, t, s, weights):
        return sorted({g for k, m in weights.items() if m > 0 for g, p in self.law[k, t, s].items() if p > 0})

    def policy(self, t, s, ask, weights):
        out = self.joint(t, s, ask, weights)
        if out.sum() < 1e-15:       # nobody has this number: our rule takes the nearest one that was logged
            near = [g for g in self.logged(t, s, weights) if self.joint(t, s, g, weights).sum() > 1e-15]
            if not near: return None
            out = self.joint(t, s, min(near, key=lambda g: (abs(g - ask), g)), weights)
        return out / out.sum()

    def weigh(self, t, s, night, seen):
        if self.sees == "history": return seen
        w = {k: self.start[k] * self.visit[k][t, s] for k in self.kinds}
        if self.poster and (t == 0 or self.sees == "poster"):
            w = {k: (m if k[1] == night else 0.0) for k, m in w.items()}
        return w

    def received(self, ask, sample=False):
        """True mean coins when this number is asked for at the start."""
        def go(t, s, g, night, seen):
            if t == T: return 0.0
            p = self.policy(t, s, g, self.weigh(t, s, night, seen))
            choices = [(a, p[a]) for a in range(4) if p[a] > 0] if sample else [(int(p.argmax()), 1.0)]
            total = 0.0
            for a, q in choices:
                later = {k: m * beta(k[0], t, s, k[1])[a] for k, m in seen.items()} if self.sees == "history" else seen
                for chance, r in pay(t, s, a, night, self.lucky):
                    total += q * chance * (r + memo_go(t + 1, walk(s, a), g - r, night, later))
            return total
        memo = {}
        def memo_go(t, s, g, night, seen):
            if self.sees == "history": return go(t, s, g, night, seen)
            if (t, s, g, night) not in memo: memo[t, s, g, night] = go(t, s, g, night, seen)
            return memo[t, s, g, night]
        out = 0.0
        for night in self.nights:
            seen = {k: (m if k[1] == night else 0.0) for k, m in self.start.items()}
            out += memo_go(0, STATION, ask, night, seen) / len(self.nights)
        return out

    def pages_with(self, least):
        return sum(m * sum(p for g, p in self.law[k, 0, STATION].items() if g >= least) for k, m in self.start.items())


def best_inside(name):
    """Best plan that uses only steps which stand in the notebook."""
    table = AskTable(name); value = np.zeros((T + 1, 3))
    for t in reversed(range(T)):
        for s in range(3):
            logged = [a for a in range(4) if sum(m * table.visit[k][t, s] * beta(k[0], t, s, k[1])[a] for k, m in table.start.items()) > 0]
            value[t, s] = max([sum(p * r for p, r in pay(t, s, a, False, table.lucky)) + value[t + 1, walk(s, a)] for a in logged], default=-99)
    return value[0, STATION]


def best_at_poster(sees_number):
    """Best average of the two nights for a rule that can read the poster in half-hour 0 only.

    The two nights are played side by side. While the rule sees the same thing on both, it must act the same.
    """
    memo = {}
    def go(t, s1, s2, gap):
        if t == T: return 0.0, ()
        key = (t, s1, s2, gap)
        if key not in memo:
            same = t > 0 and s1 == s2 and (gap == 0 or not sees_number)
            best = None
            for a in range(4):
                for b in range(4):
                    if same and a != b: continue
                    r1, r2 = pay(t, s1, a, False, False)[0][1], pay(t, s2, b, True, False)[0][1]
                    later, path = go(t + 1, walk(s1, a), walk(s2, b), gap + r1 - r2)
                    if best is None or (r1 + r2) / 2 + later > best[0]:
                        best = ((r1 + r2) / 2 + later, ((ACTIONS[a], ACTIONS[b]),) + path)
            memo[key] = best
        return memo[key]
    return go(0, STATION, STATION, 0)


def bridge_table():
    """64 pages at the Bridge with two half-hours left. (first action, coins from here on, pages)"""
    pages = [("play", 6, 18), ("play", 3, 12), ("rest", 3, 4), ("on", 30, 1), ("on", 0, 29)]
    every = sum(n for *_, n in pages)
    print("64 pages at the Bridge, two half-hours left")
    for ask in (3, 6, 30, 9):
        row = {a: sum(n for b, g, n in pages if b == a and g == ask) for a in ("play", "rest", "on")}
        have = sum(row.values())
        if not have:
            print(f"  ask {ask:2d}: 0 pages, no answer"); continue
        counted = {a: Fraction(n, have) for a, n in row.items()}
        for a in row:              # the same through Bayes
            first = sum(n for b, _, n in pages if b == a)
            assert Fraction(first, every) * Fraction(row[a], first) / Fraction(have, every) == counted[a]
        print(f"  ask {ask:2d}: {have:2d} pages, " + ", ".join(f"{a} {p}" for a, p in counted.items() if p))
    print("  true mean: play twice 6, on and one play at the Opera door", Fraction(1, 30) * 30)


if __name__ == "__main__":
    bridge_table()
    asks = (3, 6, 9, 12, 15, 18, 21, 30, 60)
    print("\nAsked, received on average (endless notebook, commonest action)")
    print(" " * 14 + "".join(f"{k:5d} " for k in asks) + "  clone  writers' mean  best inside logged steps")
    for name in ("steady-whole", "lucky-whole", "steady-halves", "lucky-halves", "few-lucky"):
        table = AskTable(name)
        mean = sum(m * sum(g * p for g, p in table.law[k, 0, STATION].items()) for k, m in table.start.items())
        clone = AskTable(name, with_number=False).received(0)
        marks = [" " if g in table.logged(0, STATION, table.start) else "*" for g in asks]
        print(f"{name:14s}" + "".join(f"{table.received(g):5.4g}{m}" for g, m in zip(asks, marks)) + f"{clone:7.4g}{mean:15.2f}{best_inside(name):12.4g}")
    print("* no page has this number: our rule takes the nearest one that was logged")
    gaps = [abs(AskTable(n).received(g) - AskTable(n).received(g, sample=True)) for n in ("steady-whole", "lucky-whole", "steady-halves", "lucky-halves") for g in asks]
    print("largest change when actions are drawn instead of taking the commonest:", round(max(gaps), 2))

    print("\nWriters on the lucky street, mean coins; and the share of the notebook")
    table = AskTable("lucky-whole")
    for k, m in table.start.items():
        print(f"  {k[0]:6s}{sum(g * p for g, p in table.law[k, 0, STATION].items()):6.1f}   share {m}")
    print("of 300 pages, expected with 21:", round(300 * (table.pages_with(21) - table.pages_with(22)), 1), " with 30 or more:", round(300 * table.pages_with(30), 1), " with 60 or more:", round(300 * table.pages_with(60), 1))
    print("few-lucky, expected with 30 or more:", round(300 * AskTable("few-lucky").pages_with(30), 2))

    print("\nSteady halves: ask 9, then ask 12 again in half-hour 3")
    for sees in ("now", "history"):
        table = AskTable("steady-halves", sees); s, g, got, seen, did = STATION, 9, 0, dict(table.start), []
        for t in range(T):
            if t == 3: g = 12
            a = int(table.policy(t, s, g, table.weigh(t, s, False, seen)).argmax()); did.append(ACTIONS[a])
            r = pay(t, s, a, False, False)[0][1]; got += r; g -= r
            seen = {k: m * beta(k[0], t, s, k[1])[a] for k, m in seen.items()}; s = walk(s, a)
        print(f"  sees {sees:8s}", ", ".join(did), "->", got)

    print("\nThe poster, asked 21: exact, commonest action")
    for name in ("poster", "poster-many"):
        for sees in ("now", "history"):
            for number in (False, True):
                print(f"  {name:12s} past steps {'yes' if sees == 'history' else 'no ':3s} number {'yes' if number else 'no ':3s} received {AskTable(name, sees, number).received(21):.4g}")
    print("  poster       remembers the poster only, no number: received", f"{AskTable('poster', 'poster', False).received(21):.4g}")
    for number in (False, True):
        value, path = best_at_poster(number)
        print("  best possible without past steps,", "number seen:" if number else "place and half-hour only:", value)
        for i, night in enumerate(("Bridge night ", "Station night")): print("    ", night, ", ".join(p[i] for p in path))

    print("\nAsk 21, steady whole: what stands before each choice")
    table, s, g = AskTable("steady-whole", "history"), STATION, 21
    seen = dict(table.start)
    for t in range(T):
        p = table.policy(t, s, g, table.weigh(t, s, False, seen)); a = int(p.argmax()); r = pay(t, s, a, False, False)[0][1]
        print(f"  {t}  asked {g:2d}  {PLACES[s]:8s} tokens before the choice {3 * t + 2:2d}  {ACTIONS[a]:5s} {p[a]:.2f}  coins {r}  next number {g - r}")
        seen = {k: m * beta(k[0], t, s, k[1])[a] for k, m in seen.items()}; s, g = walk(s, a), g - r
