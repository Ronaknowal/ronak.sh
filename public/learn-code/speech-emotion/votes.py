"""Six invented calls, five invented listeners. A = angry, N = neutral, O = other."""
from collections import Counter
from itertools import combinations

CALLS = ["AAAAA", "AAANN", "AANNN", "NNNNA", "NNNNN", "AANNO"]

print("votes   majority   share A   agreeing pairs")
agreement = []
for votes in CALLS:
    label, most = Counter(votes).most_common(1)[0]
    pairs = [a == b for a, b in combinations(votes, 2)]
    agreement.append(sum(pairs) / len(pairs))
    print(f"{votes}   {label if most > len(votes) / 2 else 'none':8s} {votes.count('A') / 5:8.1f} {sum(pairs):10d} of {len(pairs)}")

seen = sum(agreement) / len(agreement)
shares = [n / (5 * len(CALLS)) for n in Counter("".join(CALLS)).values()]
chance = sum(p * p for p in shares)
print(f"mean agreement {seen:.2f}, by chance {chance:.3f}, Fleiss' kappa {(seen - chance) / (1 - chance):.2f}")
