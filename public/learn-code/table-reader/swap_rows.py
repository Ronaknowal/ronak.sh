"""One asked melon looks at two known ones: attention by hand."""
import numpy as np

fit = np.array([np.log(3), 0.])         # how well each known row fits the question
message = np.array([1., -1.])           # what each row says: sweet, not sweet


def answer(fit, message):
    share = np.exp(fit) / np.exp(fit).sum()
    return share.round(3).tolist(), round(float(share @ message), 3)


print("as written        ", answer(fit, message))
print("rows swapped      ", answer(fit[::-1], message[::-1]))
place = np.array([0., np.log(2)])       # a number for "first row" and one for "second row"
print("with place numbers", answer(fit + place, message))
print("swapped           ", answer(fit[::-1] + place, message[::-1]))
print()
for copies in (1, 2, 6):
    rows, says = np.full(copies, np.log(3)), np.ones(copies)
    print(copies, "equal rows:", answer(rows, says)[1], " with a blank row beside them:", answer(np.r_[0, rows], np.r_[0, says])[1])
