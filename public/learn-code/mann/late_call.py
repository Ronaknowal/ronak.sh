import numpy as np
from laundry import PIECES, SIGNS, by_sight, choose_dials, days, likeness, world_table

def late_list(table, day, dial, late):
    (a, b, c), power = dial
    like, basket = likeness(table, day[0]), day[1]
    say, right, lot = a + b * like + c * like ** 2, np.zeros(basket.shape, bool), np.random.default_rng(0)
    for t in range(PIECES):
        heard = max(0, t + 1 - late)                      # so many baskets have been called by now
        total = np.zeros((len(basket), 5))
        for k in range(5):
            lines = basket[:, :heard] == k
            total[:, k] = np.where(lines, say[:, t, :heard], 0).sum(1) / np.maximum(lines.sum(1), 1) ** power
        right[:, t] = (total + 1e-9 * lot.random(total.shape)).argmax(1) == basket[:, t]
    return right

table = world_table(2090)
dial, day = choose_dials(table)["dial"], days(np.random.default_rng(77), SIGNS["val"], 600)
for late in (1, 2, 5, 10):
    right = late_list(table, day, dial, late)
    print(late, "late:", *(f"{x:.2f}" for x in by_sight(right, day[2], 5)), " all pieces", f"{right.mean():.2f}")
