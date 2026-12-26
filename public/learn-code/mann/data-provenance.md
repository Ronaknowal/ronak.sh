# Where the numbers come from

**The laundry is made up, and a program drew the marks.** `glyphs.py` makes a world of 600 signs, each drawn 20 times with the slips of different hands. These are not photographs and not a published set of characters. Each number of a world gives other signs and other hands.

**Who may see what.** Signs 0 to 359 are for learning: the map from a drawing to 40 numbers, the say of a likeness, the dials of the lists, and the training of the networks. Signs 360 to 439 of world 2090 chose the rates and lengths of the networks. Signs 440 to 599 of worlds 2000 to 2003 give the numbers on the page. The strength of smoothing in the map (0.3) was chosen on world 2090 and kept.

**Settings.** One run each on world 2090: the memory network with rates 0.002, 0.004, 0.008 for 1,200 steps and 0.004 for 2,400 steps; the LSTM with rates 0.001, 0.002, 0.004, 0.008, 0.016 for 3,000 steps and 0.004 for 6,000; attention over a ready list with 0.002, 0.004, 0.008. A step is 32 days. The run of the LSTM with rate 0.002 is from an earlier version of the program with the same formulas; its raw line, with all other first trials, is in `runs/settings/pilots.jsonl` (among them networks for ten customers, trained as such, and two networks with only six lines, `lru6` and `ring6`; the page uses no score of theirs). For the smoothing we kept the choice, not the scores of the eight candidates: `fit_linear_map` without `ridge` repeats it. The LSTM's settings runs up to rate 0.008 used JAX, the others PyTorch.

**Final runs.** Four worlds, one network of each kind in each world, training seed 1 to 4. Plan, rates and lengths were written down before the first of these worlds was scored. An interval is a 95% t interval over the four worlds. It covers other signs, other hands and other starting weights, not other kinds of days. The plans of the 600 test days (who comes when, which basket, the lots of the lists) are the same in all four worlds, so the luck of these plans is not in the interval either. One sees it at first sight of the plain list: 0.033 in every world, where 0.040 is expected.

**Perfect eyes.** The simulation in `slate.py` draws no marks. The lab on the page runs the same rules in your browser, on 120 days for each setting; the program uses 1,000, so the last digit differs.

**Published numbers.** The table with Omniglot is quoted from Santoro and colleagues (2016), Table 1. We did not repeat those runs.
