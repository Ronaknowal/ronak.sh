# Where the numbers of this lesson come from

**The jam kitchen** is invented. Its numbers are worked out by hand on the page and printed again by `kitchen.py`.

**The farms for the networks** are made by `farms` in `programs.py`: three measurements of the fruit, one number to predict, and for each farm its own
rule and its own kind of fruit. No collected data is used.

| Run | Starts | Farms (seeds) |
|---|---|---|
| `checks.py` | 1 to 10 | 101 to 110, 8 farms each |
| `curves.py` | 21, 22, 23 | training: 100,000 x start + step, 8 farms, the same for all programs; exam: 900 + start, 50 farms |
| `pilot/matrix.py`, `pilot/company.py` | 0 to 9 | see the programs |

The settings (3-16-1 network, two inner steps of 0.05, momentum 0.9, dropout 0.2, Adam with 0.01 outside), the starts, the number of steps and the limit
for "noticed" were fixed before `checks.py` and `curves.py` ran. They ran once. The curves compare what each program prints with what the right
program says; three starts are too few to rank the programs.

**Times and memory** (`cost.stdout.txt`, `cost_card.stdout.txt`) were measured once, seven repeats in turn after one to warm up, on a machine that was
doing other work too; the graphics card was an RTX 2060 with 6 GB. Memory is the peak above what was in use before the step.

**Statements about learn2learn, higher, TorchOpt and Torchmeta** were read in their source code, documentation and package pages on 26 December 2026. None of
them was installed or run.
