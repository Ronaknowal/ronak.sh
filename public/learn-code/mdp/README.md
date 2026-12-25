# Programs of the MDP lesson

Every program runs on a laptop processor and needs no download. Run them from this folder.

| File | What it does | Needs |
| --- | --- | --- |
| `two_hours.py` | Lists every plan for the battery world in exact fractions and compares the best with the backward recursion. | standard library |
| `hours_left.py` | The backward recursion on tables, for 1 to 6 hours. | NumPy |
| `blank_light.py` | Two hours with a broken light, a working light and a forecast. | standard library |
| `courier_grid.py` | The courier grid as tables and as an environment with `reset` and `step`. | NumPy |
| `value_of_a_policy.py` | Solves for the value of three policies and checks two of them by simulation. Imports `courier_grid.py`. About 15 seconds. | NumPy |
| `best_policy.py` | Solves all 262,144 policies, checks the optimality equation, then uses a linear program. Imports `courier_grid.py`. About 6 seconds. | NumPy, SciPy |
| `bicycle.py` | A solution of practice 6. | standard library |

The `*.py.stdout.txt` files hold the output shown in the lesson, made with Python 3.12.8,
NumPy 2.4.4 and SciPy 1.16.2. Simulations are seeded. Other versions can change the last digits
and the size of rounding gaps such as 9e-16.

`data-provenance.md` says where the numbers of the two worlds come from.
