# MAML (Model-Agnostic Meta-Learning): the programs

Python 3 with NumPy and PyTorch. No graphics card and no download is needed. We used Python 3.12, NumPy 2.4 and PyTorch 2.6 on one processor
thread. Run everything from this folder. Times are for a laptop that was also doing other work.

| Program | What it does | Time |
|---|---|---|
| `dial.py` | The two cafes: every number of sections 1 to 5. | seconds |
| `maml_torch_func.py` | One outer slope with `torch.func`, compared with ours. | seconds |
| `sine_tasks.py` | The sine tasks, the network, the inner loop, the fixed task lists and the simple rivals. Other lessons use the same file. | imported |
| `test_sine_tasks.py` | Tests of that file, among them a hand value and finite differences for the slope through the step. | seconds |
| `train_sine.py` | Trains MAML, its first-order version or joint training: `python train_sine.py maml --outer 0.003 --seeds 0 1 2`. `--quick` stops after 1,000 outer steps. | 4 to 11 minutes for ten runs |
| `results.py` | `settings` chooses every setting on the validation tasks, `final` scores the final runs, `show` prints the tables from the saved results. | `settings` about 20 minutes, `final` a minute on a graphics card and longer without; `show` seconds |
| `second_world.py` | The family with a third unknown. | minutes |

`*.stdout.txt` holds what the programs printed for us. `settings.json`, `results.json` and `second_world.json` hold every number behind the page.
The trained weights are not included: `results.py final` needs the ten runs of each learner from `train_sine.py` first, `results.py show` does not.
`data-provenance.md` says where the tasks come from and what had been seen before the final runs.
