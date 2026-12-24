# Programs of the lesson “Self-Supervised Vision: An Overview”

Python 3.12, NumPy 2.4 and scikit-learn 1.7. No graphics card is needed, and nothing is downloaded. Copy all files into one folder.

| Command | What it does | Time on a laptop processor |
| --- | --- | --- |
| `python fruit.py` | checks the drawn pictures: can one simple number give a property away? | seconds |
| `python by_hand.py` | every small calculation of the lesson | a second |
| `python agree.py colour 0` | trains one network without labels and saves its features; the change list is `plain`, `mirror` or `colour`, the number is the seed | about a minute, 70 MB |
| `python agree.py untrained 0` | saves the features of the same network without training | seconds |
| `python agree.py colour 0 4` | the same training with 4 processor threads; saved as `colour-0-threads4.npz` | about a minute |
| `python compare.py` | scores all 22 saved feature files next to raw pixels | a few minutes |
| `python compare.py --saved` | prints the same tables from `answers.npz`, without any training | seconds |

`compare.py` without `--saved` expects `plain` and `mirror` with seeds 0 to 3, and `colour` and `untrained` with seeds 0 to 6.
`answers.npz` says for every model, test, property, draw of labels and test picture whether the answer was right.
`test-plan.md` was written before the test pictures were drawn. `data-provenance.md` describes the pictures.

**Threads matter.** `agree.py` uses two processor threads unless you give another number, because the results in the lesson were made with two. With another count the additions happen in another order, so rounding differs, and after some dozens of steps the trainings drift apart. `colour` with seed 0 is the clearest case; the numbers are in `recheck.py.stdout.txt`. Another processor or another version of NumPy can have the same effect. Judge by the spread over seeds, not by one row.

`python recheck.py --saved` prints these reruns and a tuned simple baseline from `recheck-threads.npz` and `recheck-baseline.npz`. `python recheck.py baseline` makes the second file in under a minute. `python recheck.py threads` makes the first; it needs `colour` with seeds 0 to 6, `plain` seed 1 and `mirror` seed 3, each with 1 thread, and `colour` seed 0 with 4 threads.
