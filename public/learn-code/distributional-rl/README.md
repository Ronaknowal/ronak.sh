# Distributional RL: programs

You need Python 3.10 or later and NumPy. `four_heads.py` and `test_all.py` also need PyTorch (any 2.x; a processor is enough). Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `kiln.py` | The potter's kiln with `reset` and `step`, its exact return distribution, and distances between distributions | 2 s |
| `backup_and_project.py` | Exact distributional backups, the C51 and quantile projections, and where each of them settles | 5 s |
| `sampled_updates.py` | The quantile update, all pairs and rank by rank | 20 s |
| `sampled_updates.py matched` | C51 and Q-learning in a table, fed the same steps | 5 minutes |
| `sampled_updates.py means` | TD and quantile learning as estimators of a mean | 5 minutes |
| `sampled_updates.py climb` | Error of the learned mean with one long tail, with sign and size | 1 minute |
| `tail_choice.py` | Best rule for the worst share of returns, by trying all rules and with a budget | 5 s |
| `four_heads.py` | One small network with four output heads, ten seeds each | 10 minutes |
| `test_all.py` | Checks of everything above against slow or exact versions | 1 minute |

Times are rough: they were taken on a shared computer with one processor thread.

The `.txt` files hold the printed output. `means.json` and `four-heads.json` hold the result of every single run.

The environment returns `terminated` and `truncated` separately. A sale terminates. The optional `limit` truncates, and a target must then keep the next state's law.
