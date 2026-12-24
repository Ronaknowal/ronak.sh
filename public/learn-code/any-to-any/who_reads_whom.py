"""Which place may read which, when a picture block is cleaned of noise inside a model that also writes words.

python -B who_reads_whom.py     (seconds; needs NumPy)
"""
import numpy as np


def may_read(row):
    """row: one letter per place, p = picture. Backwards everywhere, both ways inside one picture block."""
    n = len(row)
    allowed = np.tril(np.ones((n, n), bool))
    block = np.cumsum([i == 0 or row[i] != row[i - 1] for i in range(n)])      # number of the stretch each place is in
    inside = (block[:, None] == block[None]) & (np.array(list(row)) == "p")
    return allowed | inside


row = "wwopppew"            # two words, opening mark, three picture rows, end mark, a word
grid = may_read(row)
print("    " + " ".join(row))
for letter, line in zip(row, grid):
    print(f"  {letter} " + " ".join("x" if v else "." for v in line))
assert (grid[~(np.array(list(row)) == "p")] == np.tril(np.ones((8, 8), bool))[~(np.array(list(row)) == "p")]).all()
