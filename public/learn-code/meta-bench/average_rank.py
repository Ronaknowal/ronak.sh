"""Average rank: who leads can depend on who else entered. Run: python -B average_rank.py"""
SCORES = {"A": (62, 71, 30), "B": (60, 70, 48), "C": (55, 66, 44), "D": (40, 50, 39)}      # three sources


def average_ranks(scores):
    """Rank 1 for the best method on a source; equal scores share the mean of their ranks."""
    def rank(value, column):
        return sum(v > value for v in column) + (sum(v == value for v in column) + 1) / 2
    columns = list(zip(*scores.values()))
    return {name: sum(rank(v, column) for v, column in zip(row, columns)) / len(columns) for name, row in scores.items()}


if __name__ == "__main__":
    for names in ("AB", "ABCD"):
        ranks = average_ranks({name: SCORES[name] for name in names})
        print(f"{' '.join(names):8s}", "  ".join(f"{name} {rank:.2f}" for name, rank in ranks.items()))
    print("mean score", "  ".join(f"{name} {sum(row) / 3:.1f}" for name, row in SCORES.items()))
