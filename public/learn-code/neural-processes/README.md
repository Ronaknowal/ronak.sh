# Programs for "Conditional Neural Processes (CNP) & Neural Processes"

Python 3.12, NumPy 1.26 or later, SciPy, PyTorch 2.6. No graphics card is used and nothing is downloaded. Run every program inside this folder.

| Program | What it does | Time on one processor thread |
| --- | --- | --- |
| `by_hand.py` | the sums of sections 3 and 4, the chances of section 7 | seconds |
| `tonight.py` | the night of the opening story | seconds |
| `small_cnp.py` | a complete small CNP | about a minute |
| `van.py` | the nights and their exact answers (used by all others) | |
| `rivals.py` | one kernel, kinds of night, similar nights, average night | |
| `networks.py KIND WORLD RUNS [STEPS] [WIDTH]` | trains the networks, for example `python networks.py attentive fault 5` | 2.5 to 7.5 minutes for five runs |
| `score.py WORLD RUN` | one examination for all methods, writes `runs/` | about 35 (steady) to 80 (fault) seconds |
| `whole.py RUN` | feeds guesses back | about a minute |
| `same_nights.py` | place by place on the nights of `whole.py` | half a minute |
| `outside.py` | nights that change twice as fast | seconds |
| `practice_longest_spell.py` | solution of practice 7 | seconds |
| `practice_steps.py` | solution of practice 5 | seconds |
| `test_neural_processes.py` | checks | seconds |

Make the folders `saved` and `runs` first if you start from nothing. The order is: `networks.py` for `cnp`, `attentive` and `latent` on `fault`, for `cnp` and `attentive` on `steady` (5 runs, 8000 steps, width 64), for `cnp` on `steady` with 3 runs and widths 16 and 256; then `score.py` for both worlds and runs 0 to 4; then `whole.py` 0 to 2, `same_nights.py` and `outside.py`. The trained weights are not published here; the lesson page holds rounded copies of the four networks that its labs use.

The folder `pilot` holds the programs and outputs of the early runs that the page quotes: the first fault nights with the small wobble (there called `switch`), and the waves of the MAML lesson. They are kept as they were run, except that `sine.py` now takes `sine_tasks.py` from the folder of the MAML lesson, `../../maml`. Networks are called `cnp`, `acnp` (attentive) and `lnp` (one draw for the night). Run them inside `pilot`; `sine.py` and `nets2.py` take several minutes for one network; `base.py` takes much longer, because it tries many widths.
