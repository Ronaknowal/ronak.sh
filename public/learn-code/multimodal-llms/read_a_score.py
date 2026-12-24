"""What does a score on multiple-choice questions say? Arithmetic, a simulation and three published rows."""
import random


def one_pass(v, c, k=4):
    """v: answered from the picture, c: from the text or memory, the rest guessed among k choices."""
    return v + c + (1 - v - c) / k


def no_picture(v, c, k=4):
    return c + (1 - c) / k


def all_orders(v, c, k=4):
    """Right in every one of the k orders. Each guess is made anew."""
    return v + c + (1 - v - c) / k ** k


def known(score, k=4):
    """The share known, if every other answer were a blind guess."""
    return (score - 1 / k) / (1 - 1 / k)


v, c = 0.30, 0.40
print(f"picture {v:.2f}, text or memory {c:.2f}, guessed {1 - v - c:.2f}, four choices")
print(f"  one pass {one_pass(v, c):.3f}   without the picture {no_picture(v, c):.3f}   all four orders {all_orders(v, c):.3f}")

rng, scores = random.Random(5), []
for _ in range(2000):
    kinds = rng.choices(["picture", "text", "guess"], [v, c, 1 - v - c], k=1000)
    scores.append((sum(q != "guess" or rng.random() < 1 / 4 for q in kinds) / 1000,
                   sum(q == "text" or rng.random() < 1 / 4 for q in kinds) / 1000,
                   sum(q != "guess" or all(rng.random() < 1 / 4 for _ in range(4)) for q in kinds) / 1000))
for name, values in zip(("one pass", "without the picture", "all four orders"), zip(*scores)):
    values = sorted(values)
    print(f"  1,000 questions, 2,000 tries, {name}: middle 95% from {values[50]:.3f} to {values[1949]:.3f}")

print("MMBench-dev, table 2 of its paper. One pass = all orders + the printed drop. k = 4 is an approximation.")
for name, circular, drop in (("GPT-4v", 74.3, 10.8), ("LLaVA-v1.5-13B", 67.2, 8.6), ("OpenFlamingo v2", 2.6, 34.1)):
    first = circular + drop
    know = known(first / 100)
    print(f"  {name:16s} one pass {first:.1f}   all orders {circular:.1f}   'know or guess' expects {100 * (know + (1 - know) / 256):.1f}")
