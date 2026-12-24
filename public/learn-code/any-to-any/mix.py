"""Three shares of one training mix: of the examples, of the codes, of the loss.

python -B mix.py     (under a second; no packages)
"""


def three_shares(kinds):
    """kinds: name -> (examples, codes to write per example, weight in the loss)."""
    total = [sum(n for n, _, _ in kinds.values()), sum(n * k for n, k, _ in kinds.values()), sum(n * k * w for n, k, w in kinds.values())]
    return {name: [100 * v / t for v, t in zip((n, n * k, n * k * w), total)] for name, (n, k, w) in kinds.items()}


def show(title, kinds):
    print(title)
    print(f"  {'':<12}examples   codes    loss")
    for name, row in three_shares(kinds).items():
        print(f"  {name:<12}" + "".join(f"{v:7.1f}%" for v in row))


if __name__ == "__main__":
    show("Harbour, equal numbers of examples, plain mean over all codes", {"words": (1, 7, 1), "board": (1, 48, 1), "horn": (1, 14.5, 1)})
    show("Harbour, each code of the words counts 5 times", {"words": (1, 7, 5), "board": (1, 48, 1), "horn": (1, 14.5, 1)})
    show("Speech of 7 seconds at 40 codes a second, 20 word codes", {"words": (1, 20, 1), "speech": (1, 280, 1)})
    show("The same, words count 10 times", {"words": (1, 20, 10), "speech": (1, 280, 1)})
    show("Caption of 15 codes, picture of 1,024 codes", {"words": (1, 15, 1), "picture": (1, 1024, 1)})
    show("The same, words count 10 times", {"words": (1, 15, 10), "picture": (1, 1024, 1)})
