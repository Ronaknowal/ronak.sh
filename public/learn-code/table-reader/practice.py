"""Numbers for the practice questions. Try them by hand first."""
import numpy as np

share, sweet = np.array([.4, .6]), np.array([.8, .25])
weight = share * sweet ** 2 * (1 - sweet)
print("question 1: weights", weight.round(4), "after:", (weight / weight.sum()).round(3), "next one sweet:", round(weight @ sweet / weight.sum(), 3))

truth, says = .7, np.linspace(.05, .95, 19)
print("question 2: best answer for squared error", says[np.argmin(truth * (1 - says) ** 2 + (1 - truth) * says ** 2)].round(2),
      "for the log score", says[np.argmax(truth * np.log(says) + (1 - truth) * np.log(1 - says))].round(2),
      "for the absolute error", says[np.argmin(truth * (1 - says) + (1 - truth) * says)].round(2))

low = 1 - np.log(.5 / .2) / np.log(.8 / .2)
print("question 5: 'says nothing' wins between", round(low, 3), "and", round(1 - low, 3))
