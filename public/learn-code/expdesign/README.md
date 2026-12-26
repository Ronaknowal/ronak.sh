# Neuroscience Experimental Design, Pseudoreplication and Statistical Power

Programs and saved runs of the lesson. NumPy, SciPy and, for one check, statsmodels; one
processor thread. Everything here is a simulation of an invented study (coated and bare
probes in rats): no number is a measurement of an animal, a cell or a device.

    OMP_NUM_THREADS=1 python study.py          # one study analysed two ways (instant)
    OMP_NUM_THREADS=1 python finals.py F1      # one part of the final runs; parts F1 to F6
    OMP_NUM_THREADS=1 python finals.py F5-anchor

The final runs took about 33 minutes of processor time on one thread, counting one timing run
that was stopped before it gave a result; F1 and F2 take most of it, because statsmodels
refits 200 studies per setting as a check.

## Which file holds which numbers of the page

| file | what it is | numbers of the page |
|---|---|---|
| `world.py` | the model, the five analyses, the exact power formulas, the hand rule, the counting trap | the exact values (ceiling, planner, counting trap) |
| `study.py`, `study.stdout.txt` | one study without an effect, cell-level test against animal-means test | the printout in section 2 |
| `finals.py` | the final runs, part by part | writes `runs/` |
| `runs/F1.json` | false positives of five analyses, 18 settings, 1,000 studies each. Its first 12 settings were checked against statsmodels under an earlier failure rule (only fits returning no number set aside); `finals.py` now holds the later rule, so rerunning F1 reproduces every rate but not the check columns of those 12 settings | the first table of section 3, section 8 |
| `runs/F2.json` | power at the 5% line and at an equal false-positive rate, 3 to 12 rats per arm | the power table of section 3 |
| `runs/F3.json` | exact power against 20,000 simulated studies, 20 settings | section 4 |
| `runs/F4.json` | both arms per rat against split arms, exact and simulated | the table of section 5 |
| `runs/F5.json` | unequal cells per rat: false positives and power, with the statsmodels check | the unequal-cells table of section 3 |
| `runs/F5-anchor.json` | the numpy fit against the closed form on balanced studies | section 3, deeper part |
| `runs/F6.json` | the counting trap, exact and on a million simulated cells | section 6 |
| `runs/F*.stdout.txt` | what each part printed. F1 ran in two calls: the first was stopped by the queue's time limit after 12 settings (each setting is saved as soon as it is done), which printed “Terminated”, and the second ran the last 6; “done” marks the end of the first call | — |

## Seeds

Part F*k*, setting *i*, uses seed `1300 + 100*k + i` (F1 1400 onwards, F6 1900, the anchor
1890). The total variance of an amplitude is 2,000 µV², split between the rat and the cell
by the ICC, so ICC .2 gives an animal SD of 20 µV and a cell SD of 40 µV.
