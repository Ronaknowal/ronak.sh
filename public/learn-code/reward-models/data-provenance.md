# About the numbers

## The world

The pool, its callers, their taste, the clerks' 100 notes and all scorers are invented. No person was asked and no language model was trained.
Callers choose with exactly the noise that the fit assumes; real people need not.

The page gives rewards as gains over the clerks. In the files, `received` values of single runs are on the absolute scale. The clerks' average there is **1.360**;
subtract it to get the numbers of the page. (`tables.py` does this.)

## What was known before the final runs

- We chose a taste in which "until eight" must stand together and a first scorer that cannot hear order, so we expected trouble. We did not choose the answer it would
  run to or the place of the turn. Taste and words were not changed after any result.
- Pilots with other seeds (20000 to 22039 and earlier ones) had shown the rise and fall for all word counters. The final runs repeat it with fresh callers.
- The scorers "words and repeats" and "present, repeated, length" were added after a pilot by an independent reviewer. In it the leash went down to 0.1 only,
  and one extra number seemed to remove almost every fall. A second pilot went on to "no leash", and there the same scorer fell in most runs. So all final
  curves go on to no leash, and "falls" compares the best leash with no leash. Counted at leash 0.1, the falls of 100 are 100, 100, 15, 5, 81, 100, 40 and 8,
  in the order of the table on the page.
- Marks set before the final runs: with 10,000 comparisons, "words" and "words and repeats" fall in at least 90 of 100 (found: 100 and 100), "hears more" in at most 10
  (found: 10). Learners: within 0.05 of the best goal after 200 updates in at least 27 of 30 runs (found: 29 or 30).

## Seeds

| Runs | Seeds |
|---|---|
| 100 scorers of each kind, best of n | 8000 to 8099 |
| What numbers for length do (`lengths.py`) | 8000 to 8099, the same comparisons |
| Asking again; more repetitions, word counter at leash 0.1 | 9000 to 9099; 9100 to 9299 |
| Learners: step sizes; final | 3000 to 3009; 10000 to 10029 |
| Clerks' even share and pull varied | 11000 to 11029 |
| Practice task 7 | 12000 to 12029 |

The scorer of the story is seed 8000, fixed before it was run. Callers A to E in the labs are seeds 8000 to 8004.

## Reading the numbers

- Everything about a policy (promised, received, KL, agreement) is exact: all answers are listed. Chance enters only through the comparisons, and in `learners.py`
  through the drawn answers. Intervals come from resampling runs. They cover the luck of the comparisons, not the choice of taste, words or settings.
- "Without a leash" is the scorer's favourite answer; ties are shared as the clerks share them.
- Best leash: the best of 113 leashes from 5 to 0.01 for each scorer, chosen with the true taste. A real team cannot do that.
- "Near best from leash": the first of these leashes, coming from 5, at which a scorer receives at most 0.01 less than its own best. The best leash itself says little
  where the curve is flat, as for "hears more": it then depends on the last decimals.
- Rounding. The saved runs keep five decimals. Without a rule for ties this moves two kinds of numbers. For "hears more" the median best leash would be 0.07 and 0.04 after
  rounding, but clearly smaller before. And agreement with choices ends within a hair of one half when the machine gives one answer only, so "below 0.5" would count
  such cases by their last decimals. We therefore use "near best" as above, and count agreement as below one half only under 0.499.
- `lengths.py` and the 200 further repetitions were added after all other results were known, at the wish of a reviewer who had seen both effects in runs of their own.
- Stopping rule: every eighth of these leashes, 15 notches. The callers' answers in it are drawn (`tables.py`, seed 0).
- Learners: 64 answers per update. Step sizes were chosen from five; the critic's step (0.5) and lambda (0.95) were set once and not tuned.
- In the first round of `ask_again.py` all four kinds share the same 300 comparisons.
