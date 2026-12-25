"""The pond: a duck looks for a berry. The world, its pictures, its exact values and an exact score.

Rows and columns are counted from 0. A state is one number: duck row, duck column, berry row, berry column.
"""
import numpy as np

WIDTH, PICTURE, MARGIN = 5, 9, 2                 # squares, pixels, first pixel of the pond
BUTTONS = ("up", "down", "left", "right")
MOVES = ((-1, 0), (1, 0), (0, -1), (0, 1))
GAMMA, LIMIT = 0.95, 40
SHORE, DUCK, BERRY = (0.25, 0.25, 0.25), (1.0, 0.7, 0.0), (0.0, 0.5, 1.0)

STATES = np.arange(WIDTH ** 4)                   # 625, of which 25 have the duck on the berry
DUCK_ROW, DUCK_COL = STATES // WIDTH ** 3, STATES // WIDTH ** 2 % WIDTH
BERRY_ROW, BERRY_COL = STATES // WIDTH % WIDTH, STATES % WIDTH


def number(duck, berry):
    return ((duck[0] * WIDTH + duck[1]) * WIDTH + berry[0]) * WIDTH + berry[1]


def all_moves():
    """Table (state, button) -> next state. A move into the shore leaves the duck in place."""
    table = []
    for down, right in MOVES:
        row = np.clip(DUCK_ROW + down, 0, WIDTH - 1)
        col = np.clip(DUCK_COL + right, 0, WIDTH - 1)
        table.append(number((row, col), (BERRY_ROW, BERRY_COL)))
    return np.stack(table, 1)


NEXT = all_moves()
DISTANCE = abs(DUCK_ROW - BERRY_ROW) + abs(DUCK_COL - BERRY_COL)
STARTS = STATES[DISTANCE > 0]                    # the 600 pictures
V = np.where(DISTANCE > 0, GAMMA ** (DISTANCE - 1.0), 0)
Q = np.where(DISTANCE[NEXT] == 0, 1.0, GAMMA * V[NEXT])
BEST = Q > Q.max(1, keepdims=True) - 1e-9        # every truly best button


def picture(state):
    """9 x 9 x 3 numbers: pond in the middle, a shore line round it, one pixel of margin."""
    pixels = np.zeros((PICTURE, PICTURE, 3), np.float32)
    low, high = MARGIN - 1, MARGIN + WIDTH
    pixels[[low, high], low:high + 1] = SHORE
    pixels[low:high + 1, [low, high]] = SHORE
    pixels[MARGIN + BERRY_ROW[state], MARGIN + BERRY_COL[state]] = BERRY
    pixels[MARGIN + DUCK_ROW[state], MARGIN + DUCK_COL[state]] = DUCK
    return pixels


class Pond:
    """One pond with reset and step. The learner sees the picture only."""

    def reset(self, seed=None):
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.state, self.clock = int(self.rng.choice(STARTS)), 0
        return picture(self.state), {"state": self.state}

    def step(self, button):
        self.state, self.clock = int(NEXT[self.state, button]), self.clock + 1
        terminated = bool(DISTANCE[self.state] == 0)             # the duck has the berry
        truncated = not terminated and self.clock >= LIMIT       # only our patience has ended
        return picture(self.state), float(terminated), terminated, truncated, {"state": self.state}


def share_of_best_return(button_of):
    """Exact score without exploration, over all 600 starts. button_of: (625,) or (runs, 625)."""
    button_of = np.atleast_2d(button_of)
    runs = np.arange(len(button_of))[:, None]
    state = np.tile(STARTS, (len(button_of), 1))
    total, swimming = np.zeros(state.shape), np.ones(state.shape, bool)
    for t in range(LIMIT):
        state = np.where(swimming, NEXT[state, button_of[runs, state]], state)
        arrived = swimming & (DISTANCE[state] == 0)
        total[arrived] = GAMMA ** t
        swimming &= ~arrived
    return total.mean(1) / V[STARTS].mean()


def random_duck():
    """Exact: share of the best return, and share of starts that reach the berry in 40 steps."""
    value, reach = np.zeros(len(STATES)), np.zeros(len(STATES))
    here = DISTANCE == 0
    for _ in range(LIMIT):
        value = np.where(here[NEXT], 1.0, GAMMA * value[NEXT]).mean(1)
        reach = np.where(here[NEXT], 1.0, reach[NEXT]).mean(1)
    return value[STARTS].mean() / V[STARTS].mean(), reach[STARTS].mean()


def half_blind(row, col):
    """Sees only one animal and presses the button that is right most often there."""
    button = np.zeros(len(STATES), int)
    for square in range(WIDTH ** 2):
        here = row * WIDTH + col == square
        button[here] = BEST[here & (DISTANCE > 0)].mean(0).argmax()
    return BEST[STARTS, button[STARTS]].mean(), share_of_best_return(button)[0]


if __name__ == "__main__":
    s = number((2, 1), (2, 4))
    print("duck (2,1), berry (2,4): " + "  ".join(f"{b} {q:.4f}" for b, q in zip(BUTTONS, Q[s])))
    print(f"mean best return over {len(STARTS)} starts: {V[STARTS].mean():.3f}")
    share, reach = random_duck()
    print(f"random buttons: {share:.3f} of the best return, {reach:.0%} of starts reach the berry in {LIMIT} steps")
    print(f"a guessed button is a best one with chance {BEST[STARTS].mean():.3f}")
    for name, square in (("duck", (DUCK_ROW, DUCK_COL)), ("berry", (BERRY_ROW, BERRY_COL))):
        right, score = half_blind(*square)
        print(f"a chooser that sees only the {name} is right in {right:.1%} of pictures and earns {score:.3f}")
