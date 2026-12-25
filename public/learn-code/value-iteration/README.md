# Programs of the value iteration and policy iteration lesson

Every program runs on a laptop processor and needs no download. Run them from this folder.

| File | What it does | Needs |
| --- | --- | --- |
| `solvers.py` | The methods: evaluation, policy iteration, value iteration with two stopping rules, and the bounds. The other files import it. | NumPy |
| `courier_grid.py` | The courier grid, copied from the lesson on MDPs. | NumPy |
| `trace_policy.py` | Policy iteration on the grid, the action values at one cell, and the staircase of the proof. | NumPy |
| `trace_values.py` | Value iteration on the grid, sweep by sweep, with true loss and bounds. | NumPy |
| `cash_or_contract.py` | The contract from the opening. | NumPy |
| `one_state.py` | One state with three jobs: sweeps against evaluations. | standard library |
| `check_bounds.py` | Both bounds on 12,000 policies in 400 random worlds, and a world in which the policy gets worse for a moment. | NumPy |
| `traps.py` | No discount, and a tie that rounding decides. | NumPy |
| `any_order.py` | Backups in two orders, and prioritised sweeping. | NumPy |
| `machine.py` | A solution of practice 7. | NumPy |
| `compare_work.py` | The comparison of section 8. Minutes per seed. Writes `work-*.json`. | NumPy, SciPy |
| `report_work.py` | Tables from the saved `work-*.json` files. | NumPy |
| `price_of_a_solve.py` | The price at which the winner changes, from the same files. | NumPy |

The `*.py.stdout.txt` files hold the output shown in the lesson, made with Python 3.12.8,
NumPy 2.4.4 and SciPy 1.16.2. Random worlds are seeded. The endless loop in `traps.py` depends on
the last digits of a linear solver; another version of NumPy may not show it. Seconds in
`work-*.json` belong to one shared computer and one evening; the counts of work do not.

`data-provenance.md` says where the worlds come from.
