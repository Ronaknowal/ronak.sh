# Recurrent Meta-Learners: programs

You need Python 3.10 or later with NumPy. The programs that train a network also need PyTorch. We used one thread of a processor and no graphics card. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `cats.py` | Exact values: the best plan by counting backwards, the one-line rule, UCB, greedy, Thompson sampling, the best rule that remembers one meal, plans made with a discount, plans used on the other family | ten seconds |
| `measure_cats.py` | The simple rival: measure 10, 30 or 100 past cats, plan with that list, 500 times each | one to two minutes |
| `sitter.py` | The network with a memory, the credit for earlier choices, one training step | (imported) |
| `train_sitter.py` | Trains five sitters side by side and scores them exactly: `python train_sitter.py fish`, `plain`, `by-meal` or `no-action`. Writes the weights to a `.pt` file | one to two minutes each |
| `compare.py` | Looks closely at the trained sitters: memory emptied, untrained, other cats, same choices as a rule, forced stories, 100 meals. Run `train_sitter.py fish` and `plain` first | a minute |
| `hiding_cat.py` | The cat that hides in one of four rooms, with the memory kept or emptied every day | one to two minutes |
| `boarding.py` | Four cats at once. `python boarding.py conv+attention 0.01`, or `gru`, or `attention`; add `named` to tell the network the last cat's name | two to five minutes for each |
| `long_stay.py` | The rules again, for a stay of 100 meals | a minute |
| `another_town.py` | Solution of practice 4 | seconds |
| `test_all.py` | Eleven checks, among them the plan against a plain recursion and the switch that empties the memory | a minute |

The files ending in `.stdout.txt` hold what the programs printed; `results.json` holds the final runs, `pilot-runs.json` every earlier run that the page counts or names, with its settings (the runs that chose the settings, and three runs of a reviewer). The step-size runs of the boarding house at 0.01 to 0.04 that came later are in `boarding.stdout.txt`. The pilots were played by earlier versions of the programs, which are not kept here.

Two words in the programs differ from the page: `push` is the weight of the entropy, the push to keep trying; `trace` is lambda, how far back a good meal gives credit.
