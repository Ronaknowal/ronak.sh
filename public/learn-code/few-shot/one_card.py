"""One card, scored by hand and by the computer. Run: python -B one_card.py"""
import numpy as np
from glyphs import make_glyphs, split_signs, sample_episodes

# ---- three signs on a 3 x 3 grid; the cells are numbered 1 to 9 row by row
def picture(cells):
    grid = np.zeros(9, int)
    grid[np.array(cells) - 1] = 1
    return grid


card = {"A": [2, 5, 8], "B": [4, 5, 6], "C": [1, 4, 7, 8, 9]}
queries = [("A", [2, 5]), ("B", [4, 5]), ("C", [2, 5, 8, 9])]

right = 0
for truth, cells in queries:
    distance = {name: int(((picture(cells) - picture(example)) ** 2).sum()) for name, example in card.items()}
    answer = min(distance, key=distance.get)
    right += answer == truth
    print(f"query {truth} {cells}: distances {distance} -> {answer}")
print(f"{right} of {len(queries)} right\n")

# ---- the same rule on a real card: 5 signs, 1 example of each, 15 queries of each
world = make_glyphs(203)
test = split_signs(world)["test"]
episode = sample_episodes(world, np.random.default_rng(203), test, episodes=1, way=5, shot=1, query=15)
pixels = world.flat()
examples = pixels[episode.support[0, :, 0]]            # [5, 400]
asked = pixels[episode.query[0]]                       # [5, 15, 400]
distance = ((asked[:, :, None] - examples[None, None]) ** 2).sum(-1)      # [true sign, query, sign on the card]
answers = distance.argmin(-1)
print("signs on the card:", episode.signs[0])
for label in range(5):
    print(f"label {label + 1}: the 15 queries were called", np.bincount(answers[label], minlength=5))
print(f"accuracy {(answers == np.arange(5)[:, None]).mean():.3f}")
