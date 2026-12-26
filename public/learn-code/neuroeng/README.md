# Neural Engineering: From Biological Questions to Engineered Systems

Programs and raw scores of the lesson. NumPy only, one processor thread.

    OMP_NUM_THREADS=1 python ladder.py        # the decade chart (instant)
    OMP_NUM_THREADS=1 python clinic.py        # the clinic on five pilot worlds (seconds)
    OMP_NUM_THREADS=1 python clinic.py share  # the sweep of faked replies, means only
    OMP_NUM_THREADS=1 python clinic.py speed  # the sweep of speed between people, means only
    OMP_NUM_THREADS=1 python sweeps.py        # both sweeps with every world (about 45 s)
    OMP_NUM_THREADS=1 python clinic2.py       # the two fitted rivals on five pilot worlds (about 30 s)
    OMP_NUM_THREADS=1 python final_run.py     # the finals: 20 worlds (about 2 minutes)
    OMP_NUM_THREADS=1 python worlds.py        # the finals again, every world saved (about 2 minutes)

The times are processor time on one thread of a laptop.

## Which file holds which numbers of the page

| file | what it is | numbers of the page |
|---|---|---|
| `clinic.py` | the simulated clinic and the ways of answering | the rules in section 1 |
| `clinic2.py` | the walk with one learned cut, the fitted line, the record counts, the rule for refusing | none directly |
| `final_run.py`, `finals.txt` | the final run on seeds 7680 to 7699 and exactly what it printed | means, intervals and ranges of sections 2 and 3; the three rules judged |
| `worlds.py`, `worlds.stdout.txt`, `worlds.json` | the same 20 worlds again, every world saved, plus two rows added after the finals | every world behind those means; the paired differences; the settings each world kept; the rows marked * |
| `sweeps.py`, `sweeps.stdout.txt`, `sweeps.json` | the two sweeps on seeds 101 to 105, every world saved | the two sweep tables and drawings |
| `ladder.py`, `ladder.stdout.txt` | the arithmetic of the decade chart | section 4 |
| `pilot_chain.py`, `pilot_chain.stdout.txt` | the FIRST clinic, kept unchanged but for the first line of its description, because it was wrong | the three scores quoted under “The first clinic we built was wrong” |
| `wrong_world_round3.py`, `wrong_world_round3.stdout.txt` | the THIRD clinic, wrong in another way | the validation scores that stay at 1.000 as the window widens |

`worlds.py` asserts that it meets exactly the cases of `final_run.py` before it scores
anything, and its means agree with `finals.txt` to the last printed digit.

## The two rows added after the finals

`final_run.py` was written and its three rules fixed before seeds 7680 to 7699 were opened.
Two rows of the page were scored afterwards, on the same cases, and the page marks them with *:

* **walk the chain, yes/no**: the walking rule with its cut at 0 ms. It has no setting.
* **look-up on yes/no with its own neighbours**: in `final_run.py` the yes/no chart used the
  number of neighbours chosen for the chart on times; here it chooses its own on the same
  200 validation cases.

## Where each number comes from

Each value is marked in the programs and on the page:

* `[source]` read from a paper, with its conditions. The papers are listed on the page.
* `[choice]` a number the page picks, and says it picks.
* `[ours]` arithmetic or simulation of ours.

## The earlier clinics

The clinic of the page is the fifth one built. Clinics one and two gave back one time per
shock, that of the larger reply; the rule that used the time was no better than the rule
that did not (`pilot_chain.py`). Clinics three and four wrote the faked reply and the real
reply into separate columns, so the rule read a label instead of a clock
(`wrong_world_round3.py`). In `clinic.py` a record holds nothing but arrival times.
