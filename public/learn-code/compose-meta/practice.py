"""Checks the numbers of practice tasks 1, 3, 4 and 5.   python -B practice.py"""
import numpy as np

# 1. primers and paints: hours = primer + paint
primer, paint = np.array([2, 3, 6]), np.array([3, 5, 4, 2])
grid = primer[:, None] + paint
seen = [(0, 0), (0, 1), (1, 1), (1, 2), (0, 2), (2, 3)]
print("task 1, seen:", {s: int(grid[s]) for s in seen})
print("  second primer on first paint:", grid[1, 1] + grid[0, 0] - grid[0, 1], "=", grid[1, 0])
other = (primer + np.array([0, 0, 1]))[:, None] + (paint - np.array([0, 0, 0, 1]))
print("  other effects fit every seen square:", all(other[s] == grid[s] for s in seen), "; first primer on fourth paint:", grid[0, 3], "or", other[0, 3])

# 3. ferry and bus
ferry, bus = np.array([30, 40, 55]), np.array([25, 45, 60])
late = np.maximum(ferry[:, None], bus)
print("task 3:"); print(late)
print("  block of the first two ferries and buses:", late[0, 0] + late[1, 1], "against", late[0, 1] + late[1, 0])
print("  a sum would say for the third ferry and third bus:", late[2, 0] + late[0, 2] - late[0, 0], "or", late[2, 1] + late[1, 2] - late[1, 1], "; the later of two says", late[2, 2])

# 4. one odd square
grid = np.array([2, 4, 5, 8])[:, None] + np.array([1, 3, 6, 7])
grid[1, 2] -= 3
bad = [(i, k, j, l) for i in range(4) for k in range(i + 1, 4) for j in range(4) for l in range(j + 1, 4) if grid[i, j] + grid[k, l] != grid[i, l] + grid[k, j]]
print("task 4: blocks of four squares that fail:", len(bad), "of 36; all contain row 2, column 3:", all(1 in (i, k) and 2 in (j, l) for i, k, j, l in bad))

# 5. sauces
x, y, p, q = np.array([4, 1, 3]), np.array([2, 5, 2]), np.array([1, 3, 5]), np.array([6, 2, 1])
print("task 5: X+P", x + p, " X+Q", x + q, " Y+P", y + p, "; Y+Q from the three:", (x + q) + (y + p) - (x + p), "=", y + q)
