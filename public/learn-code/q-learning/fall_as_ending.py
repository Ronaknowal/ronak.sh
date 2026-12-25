"""The cliff with a faulty target: the next value is dropped after a fall (solution of practice 3)."""
from cliff import NAME, best_q, build, follow, number

correct = build()
after, reward, ends = build()
faulty = (after, reward, ends | (reward == -100))
edge, down = number((2, 3)), 1

for name, world in (("correct", correct), ("faulty", faulty)):
    print(f"{name:8s} value of stepping off the edge: {best_q(0.0, world)[edge, down]:.0f}")
    for epsilon in (0.1, 0.0078):
        # The table comes from the (faulty) targets; the cart still drives in the real world.
        score = follow(best_q(epsilon, world), correct)[1]
        print(f"         best road at epsilon {epsilon}: {NAME[score]}")
