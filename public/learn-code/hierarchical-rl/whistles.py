"""Q-learning in the four fields: better values or better steps?

    python whistles.py same trough 9001 100          one stream of random steps per seed, four learners on it
    python whistles.py own trough moves 0.6 9001 100 one arm that makes its own steps with epsilon-greedy choices
Every run is saved in results/. whistle_tables.py prints the tables.
"""
import json
import os
import random
import sys
from fields import CUT, GAMMA, GATE, NEXT, S, START, TROUGH, corner_whistles, distances, gate_whistles, keep_going

STEPS, CHECK = 60_000, 50
GOALS = {"trough": TROUGH, "gate": GATE}
WHISTLES = {"none": lambda: [], "gates": gate_whistles, "corners": corner_whistles, "keep": keep_going}
# arm: (whistles among the choices, values learned for the whistles, replay the walk backwards)
ARMS = {"moves": ("none", None, False), "moves, replay": ("none", None, True),
        "gates": ("gates", None, False), "gates, replay": ("gates", None, True), "gates, whole": ("gates", "whole", False),
        "corners": ("corners", None, False), "keep": ("keep", None, False)}
MOVE = [[int(z) for z in row] for row in NEXT]


class Learner:
    """Tables for the moves (columns 0 to 3) and, if asked, for the whistles (columns 4 on). Step size 1: no move is random."""

    def __init__(self, goal, options, mode=None, replay=False):
        self.goal, self.mode, self.replay, self.walk = goal, mode, replay, []
        self.options = options if mode else []
        self.q = [[0.0] * (4 + len(self.options)) for _ in range(S)]
        self.choices = [[0, 1, 2, 3] + [4 + i for i, o in enumerate(self.options) if s in o.start] for s in range(S)]
        self.agree = [[[i for i, o in enumerate(self.options) if s in o.start and o.policy[s] == a] for a in range(4)] for s in range(S)]

    def best(self, s):
        return max(self.q[s][c] for c in self.choices[s])

    def step(self, s, a, z, terminated, truncated):
        """One step from s to z. The reward is 1 on reaching the goal, which ends the walk."""
        r = 1.0 if terminated else 0.0
        ahead = 0.0 if terminated else self.best(z)
        self.q[s][a] = r + GAMMA * ahead
        if self.mode == "inside":
            for i in self.agree[s][a]:                 # every whistle that would have made this move
                running = not self.options[i].ends[z] and not terminated
                self.q[s][4 + i] = r + GAMMA * (self.q[z][4 + i] if running else ahead)
        if self.replay:
            self.walk.append((s, a, z, r, terminated))
            if terminated or truncated:
                for s_, a_, z_, r_, ended in reversed(self.walk):
                    self.q[s_][a_] = r_ + GAMMA * (0.0 if ended else self.best(z_))
                self.walk = []

    def whole(self, s, i, k, z, terminated, stopped):
        """Whistle i ran for k steps from s to z. If the walk was cut while it ran, its own value follows."""
        if self.mode == "whole":
            ahead = 0.0 if terminated else self.best(z) if stopped else self.q[z][4 + i]
            self.q[s][4 + i] = GAMMA ** (k - 1) * terminated + GAMMA ** k * ahead

    def greedy_path(self, limit):
        """Steps of the greedy path from D, or None if it does not arrive within the limit."""
        s, n = START, 0
        while n < limit:
            values = [self.q[s][c] for c in self.choices[s]]
            if max(values) == 0:
                return None
            c = self.choices[s][values.index(max(values))]
            if c < 4:
                s, n = MOVE[s][c], n + 1
            else:
                s, k = self.options[c - 4].run(s, self.goal)
                n += k
            if s == self.goal:
                return n if n <= limit else None
        return None


def run(goal, seed, options, learners, epsilon, steps=STEPS):
    """The first learner makes the choices. All learners see the same steps.

    Tie rule: while all learned values of a cell are 0, draw among all choices, whistles included. Otherwise take the best
    learned choice, ties at random. With chance epsilon draw among all choices.
    """
    rng, goal = random.Random(seed), GOALS[goal]
    good = int(1.1 * distances(goal)[START])
    here = [[4 + i for i, o in enumerate(options) if s in o.start] for s in range(S)]
    leader, s, tick, option, first = learners[0], START, 0, None, None
    solved, explored = [None] * len(learners), 0
    for t in range(1, steps + 1):
        if option is None:
            values = [leader.q[s][c] for c in leader.choices[s]]
            top = max(values)
            random_choice = rng.random() < epsilon
            if random_choice or top == 0:
                c = rng.choice([0, 1, 2, 3] + here[s])
            else:
                c = rng.choice([c for c, v in zip(leader.choices[s], values) if v == top])
            if c >= 4:
                option, begun, k = c - 4, s, 0
        explored += random_choice
        a = c if option is None else options[option].policy[s]
        z, tick = MOVE[s][a], tick + 1
        terminated = z == goal
        truncated = not terminated and tick >= CUT
        if terminated and first is None:
            first = t
        for x in learners:
            x.step(s, a, z, terminated, truncated)
        if option is not None:
            k, stopped = k + 1, options[option].ends[z]
            if stopped or terminated or truncated:
                for x in learners:
                    x.whole(begun, option, k, z, terminated, stopped)
                option = None
        s = z
        if terminated or truncated:
            s, tick, option = START, 0, None
        if t % CHECK == 0:
            for i, x in enumerate(learners):
                if solved[i] is None and x.greedy_path(good):
                    solved[i] = t
            if None not in solved:
                break
    return {"seed": seed, "first": first, "solved": solved, "explored": round(explored / t, 3),
            "path": [None if done else x.greedy_path(10 * CUT) for done, x in zip(solved, learners)]}


SAME = {"moves": (None, False), "looking inside": ("inside", False), "whole": ("whole", False), "backward replay": (None, True)}


def same_steps(goal, seed):
    options = gate_whistles()
    return run(goal, seed, options, [Learner(GOALS[goal], options, *x) for x in SAME.values()], epsilon=1.0)


def own_steps(goal, arm, epsilon, seed):
    kind, mode, replay = ARMS[arm]
    options = WHISTLES[kind]()
    return run(goal, seed, options, [Learner(GOALS[goal], options, mode, replay)], epsilon)


if __name__ == "__main__":
    kind, goal, *rest = sys.argv[1:]
    seed, runs = int(rest[-2]), int(rest[-1])
    if kind == "same":
        name, rows = f"same-{goal}", [same_steps(goal, s) for s in range(seed, seed + runs)]
    else:
        arm, epsilon = rest[0], float(rest[1])
        name, rows = f"own-{goal}-{arm.replace(', ', '-')}-{epsilon}", [own_steps(goal, arm, epsilon, s) for s in range(seed, seed + runs)]
    folder = os.environ.get("RESULTS", "results")
    os.makedirs(folder, exist_ok=True)
    with open(f"{folder}/{name}-{seed}.json", "w") as f:
        json.dump(rows, f, separators=(",", ":"))
    for i in range(len(rows[0]["solved"])):
        x = sorted(r["solved"][i] or STEPS + 1 for r in rows)
        print(name, list(SAME)[i] if kind == "same" else "", "median", x[len(x) // 2], "unsolved", sum(v > STEPS for v in x), flush=True)
