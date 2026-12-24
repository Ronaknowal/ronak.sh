"""A method without training for the drawing: lay the six known sign shapes over every corner and keep the best fit.

It is told the exact shapes. Then the note picks a corner, or a table by one word and place gives the answer."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
import numpy as np
from compare import table
from draw_notes import KINDS, SHAPES, SIGNS, make


def read_signs(drawings):
    """The best fitting of the six shapes (0 to 5) in each of the four corners, over all positions."""
    best, fit = np.zeros((len(drawings), 4), int), np.full((len(drawings), 4), -np.inf)
    for corner in range(4):
        top, left = 8 * (corner // 2), 8 * (corner % 2)
        part = drawings[:, top:top + 8, left:left + 8]
        part = part - part.mean((1, 2), keepdims=True)          # background and contrast must not count
        for number, name in enumerate(SIGNS):
            h, w = SHAPES[name].shape
            for y in range(9 - h):
                for x in range(9 - w):
                    mask = np.zeros((8, 8))
                    mask[y:y + h, x:x + w] = SHAPES[name]
                    mask -= mask.mean()
                    value = (part * mask).sum((1, 2)) / np.linalg.norm(mask)
                    ahead = value > fit[:, corner]
                    best[ahead, corner], fit[ahead, corner] = number, value[ahead]
    return best


if __name__ == "__main__":
    train, test = make("train", 72, 11), make("test", 56, 13)
    signs = read_signs(test["drawing"])
    print(f"corners read rightly: {100 * (signs == 3 * test['place'][:, None] + test['signs']).mean():.1f}%")
    for kind, name in enumerate(KINDS):
        a, b = train["kind"] == kind, test["kind"] == kind
        if name == "Look up":
            said = signs[b][np.arange(b.sum()), test["claim"][b]]
        else:
            word = "noun" if name == "Add up" else "claim"
            rule = table(list(zip(train[word][a].tolist(), train["place"][a].tolist())), train["answer"][a])
            said = rule(list(zip(test[word][b].tolist(), (signs[b][:, 0] // 3).tolist())))
        print(f"{name:8s}{100 * (said == test['answer'][b]).mean():6.1f}%")
