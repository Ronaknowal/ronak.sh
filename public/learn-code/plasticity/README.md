# Plasticity, Sensory Systems & Motor Systems

Programs and raw runs of the lesson. NumPy only, one processor thread. Everything here is a
simulation of an invented world (a thumb and a keyboard): no number is a measurement of a
person, an animal or a phone.

    OMP_NUM_THREADS=1 python loop.py          # one record, written out plainly (instant)
    OMP_NUM_THREADS=1 python finals.py all    # the final runs (about 50 s of processor time)
    OMP_NUM_THREADS=1 python finals.py E4     # one experiment
    OMP_NUM_THREADS=1 python judge.py         # every table of the page, and the ten success lines

## Which file holds which numbers of the page

| file | what it is | numbers of the page |
|---|---|---|
| `loop.py`, `loop.stdout.txt` | the toy loop for one record; checks itself against `world.py` | the printout under "Run it yourself" |
| `world.py` | the loop for many runs and cells at once (`run`), the second toy with a slope (`run_gain`), the two learners alone (`linear_loop`) | none directly |
| `finals.py` | the final runs, experiment by experiment | writes `runs/` |
| `runs/E*.json` | the cells and settings of each experiment, its seed, and for E6 every arm's whole list on the choosing seed | the settings named in section 6 |
| `runs/E*.npz` | for every cell and run, the count of wrong letters on day 1, days 2 to 10, day 11 and days 12 to 20; the mean share per day; detector fires | every simulated number of sections 5 to 7 |
| `runs/E3.json` | the two learners alone: spreads, first trial past one million | the rates tables of section 5, practice 7 |
| `judge.py`, `judge.stdout.txt` | reads `runs/`, prints the tables, judges the success lines | the success lines; the page's data module is built from `judge.summary()` |

## Experiments and seeds

Experiment E uses seed `20000 + 100*E`; settings are chosen on `20050 + 100*E`. 200 runs a
cell. None of these seeds was used before the final runs.

| name | what | cells |
|---|---|---|
| E1 | one change on day 11, no drift: frozen, top-up, slow nudge, two detectors, at allowances 1, 2, 3 | 100 |
| E2 | the bill: refit (user not learning / learning in the block) and top-up at blocks 1 to 40, offsets 0 to 1.6 | 76 |
| E3 | the two learners alone, under the five conditions and with each dropped | — |
| E4 | never-fitted devices at offsets .80 and .20, allowances 2, 2.5, 4 and none (E5 is the last three) | 8 |
| E6 | the one policy table; each arm's list on the choosing seed first | 47 + 16 |
| E7 | a second world: the offset moves as a sine | 16 |
| E8 | the user's forgetting at nine pairs of values | 54 |
| E10 | where the toy stops: refit along its blocks at two allowances, and in the second toy | 12 + 10 |
| E11 | one day: never-fitted devices at six offsets | 6 |

## What was fixed beforehand, and what was not

The cells, the lists and the ten success lines were written into the lesson's `research.md`
("Stage 2: the plan, frozen before any final run") before `finals.py` touched a final seed.
All ten lines hold. Four of them (1, 2, 7 and 9) restate what the program was written to do
and could hardly fail; the page says so.

The page's main form of a calibration block is "device off, letters count, the user does not
learn during it". The other form, in which the user learns during the block, is run in E2
and printed beside it: it changes the bill at a 20-trial block about five-fold.

Processor time used for this lesson: 5.7 minutes for the pilots, 16 s for a check run, 47 s for
the final runs.

Where each figure from a paper was read, and how, is in `data-provenance.md`.
