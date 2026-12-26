"""python -B check_practice.py : the paper answers of the practice block and the hand numbers of the text."""
from math import sqrt
told = lambda p, N: (p - 1/N)**2 * (1 - p) / p
print("2:", round(told(.98, 10), 4), round(told(.55, 10), 4), round(told(.55, 10) / told(.98, 10), 1))
print("3:", 88 - 20, 91 - 20, "share of mistakes removed", (12 - 9) / 12)
P, Q = (90, 40, 62, 58), (72, 48, 66, 60); print("5:", sum(P) / 4, sum(Q) / 4, [a - b for a, b in zip(P, Q)])
rows = ((.9952, .9998), (.8489, .9568), (.4484, .5892), (.2962, .3534), (.2198, .2229))
print("8:", [round((q - p) / sqrt((p*(1-p) + q*(1-q)) / 200), 1) for p, q in rows])
need = lambda p, q: 1.96**2 * (p*(1-p) + q*(1-q)) / (q - p)**2
print("98 to 99:", round(need(.98, .99)), " 98.7 to 98.8:", round(need(.987, .988)))
print("spread, 20 against 160 of 800 signs without replacement:", round(sqrt((1/20 - 1/800) / (1/160 - 1/800)), 2))
