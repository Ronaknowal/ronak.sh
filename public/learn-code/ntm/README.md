# Neural Turing Machines & Differentiable Memory: programs

You need Python 3.10 or later with NumPy. The training programs also need JAX; the tests need JAX and SciPy. We used Python 3.12, NumPy 2.4 and JAX 0.7.2 on a processor, one thread for each run. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `one_slip.py` | One write, one read, and the slope of a soft and of a hard choice | seconds |
| `finding_holes.py` | Holes by content and by place, blur, free list, order of writing, the full rack | seconds |
| `memory_machines.py` | The night porter's tasks and all machines: NTM, plain tape, DNC, LSTM, small attention models; practising and testing | (imported) |
| `train.py` | Practises and tests runs: `python train.py copy ntm 0.003 2500 200 5 my-runs` makes five | half a minute to 7 minutes for each run |
| `summarise.py` | Counts of runs with 95% Wilson intervals. Without arguments it reads the saved runs; `python summarise.py my-runs` reads yours | seconds |
| `failed_runs.py` | Where the wrong slips of saved runs sit, and how many nights with an empty slip are lost: `python failed_runs.py <weights folder> copy ntm` | a minute |
| `traces.py` | The shares of saved runs, turn by turn, as the drawings and the lab show them | half a minute |
| `test_ntm.py` | Tests: slopes against automatic differentiation, both programs against each other, formula against play, no machine sees the future | a minute |

`failed_runs.py` and `traces.py` need the weights that `train.py` saves in `my-runs/weights`; we do not supply ours. The files ending in `.stdout.txt` hold the printed output of the programs with the same name. `runs/traces.json` holds what `traces.py` saves. The folder `runs` holds one line for every run, those that failed too, so other summaries need no new training: nights entirely right and wrong ticks at 5, 10, 20 and 40 slips, the loss during practice, the number of stored weights (1,170 of the plain tape’s 6,026 and 780 of the DNC’s 6,546 are never read; the lesson prints the rest), and the steps whose slope was not a finite number. Another version of JAX or another processor can change single runs.

Tasks: `copy` (with the line "a slip is arriving"), `copy_no_line`, `lookup`. The names of the machines stand at the top of `train.py`.
