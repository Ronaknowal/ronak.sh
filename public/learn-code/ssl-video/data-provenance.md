# Where every number on the page comes from

Measured on 26 December 2026. No data set and no weights were downloaded; every
film is drawn by `films.py`. All trainings ran on one RTX 2060 through a queue,
one job at a time, with one processor thread each.

## Worlds and seeds

| Use | World | Seeds |
|---|---|---|
| pilots, first (failed) network | 0, 50, 80, 200, 280 | 1 |
| tuning: the gate and the search | 301 (pretraining), 302 (exam) | 211, 212 |
| finals | 310 (pretraining), 311 (exam) | 3001 to 3006 |
| a second person's independent check of the pilots, with a rewritten world | 8101 to 8103, 8201, 8202 | their own |

World 311 is split by window display and never otherwise: probe films from
displays 0 to 39, validation films from 40 to 59, test films from 60 to 159.
`ssl_eval.check_groups` is called on the real display numbers.

## The first network failed its own gate and was changed

The first filler used one flat table of 72 positions, raw inputs, a constant rate
of 0.001 and 100 painted backdrops. It filled 0.30 of a place-by-place hole against
the plain copying rule's 0.38, and its reading of both exams gave the same answer to
96 to 100 per cent of the films. Four things were then changed **together** — a
table of places plus a table of pictures; centred and scaled inputs; a rate that
warms up and falls to zero; 1,000 backdrops — so **none of them is named as the
cause**. The page says this where the experiment is introduced.

The swap control was mended at the same time: it had swapped in the next film of
the list, and films are listed display by display, so 95 per cent of the partners
carried the same backdrop and dust. A pure copying rule passed it. The mended
control swaps in a film of another display, and the plain copying rule is printed
under the same swap as the positive control.

The reading was mended too: the ridge penalty is now chosen on twenty separate
validation displays, not by leaving one labelled row out (twenty films share a
display), and the share of films given the most used answer is printed beside
every score.

## Settings tried, in full

**Learning rate of the fillers.** Searched on tuning worlds by each arm's own
filling error on validation films with its own kind of hole — a score that needs no
labels. First pass .001, .002, .004, .008 with two seeds; the place-by-place arm's
best came out at the end of that list, so it was widened to .016 **for both arms**
and run again. **The search ran 2,000 steps a network; the plan and the finals have
2,500.** One library warning line (a note from PyTorch about speed, which carried a
folder name of the machine) was removed from each of `runs/search.log`,
`runs/widen.log` and `runs/finals.log`; nothing else in those logs was touched.

| arm | .001 | .002 | .004 | .008 | .016 | chosen |
|---|---|---|---|---|---|---|
| place by place | .2732 | .2634 | .3166 | .2344 | .2526 | .008 |
| tube | .7337 | .7257 | .7240 | .7344 | .7391 | .004 |

The .3166 at .004 is one bad run, not a trend: .3945 on seed 211 against .2387 on
seed 212. **Blocks through time takes the tube's rate and was not searched
separately**; it is a tube too. Both chosen values are now inside the list.

The search also printed both exams beside every filling error (tuning world 302,
the film's average removed, mean of the two seeds; in brackets the largest share of
films given the most used answer). They chose nothing, and the page prints them:

| rate | place by place: engine | timetable | tube: engine | timetable |
|---|---|---|---|---|
| .001 | .5700 (.33) | .3440 (.30) | .5740 (.34) | .2820 (.98) |
| .002 | .6310 (.33) | .3435 (.32) | .7035 (.34) | .3085 (.38) |
| .004 | .5585 (.34) | .3575 (.31) | .6340 (.40) | .2970 (.91) |
| .008 | .6560 (.31) | .4785 (.28) | .4050 (.45) | .2910 (1.00) |
| .016 | .5515 (.30) | .5150 (.30) | .3135 (.39) | .2860 (1.00) |

The best rules on that world are 0.656 (engine) and 0.963 (timetable):
`rivals302.stdout.txt`. The tube arm's engine score runs from .70 to .31 along the
list, so what it reads of the engine at the frozen rate .004 belongs to that rate;
its timetable score is at chance at every rate.

**Learning rate of the supervised rival.** First .002 and .004 with three seeds;
.004 won at the top of that two-value list, so the list was widened to .008 and
.016 and run again: .3088, .3727, .3613, .3057. The minimum is now interior at
.004. This is the second list in this lesson whose widening changed what could be
claimed.

**Not searched, and said on the page:** the masked share (frozen at three quarters
for every arm), the number of steps (frozen at 2,500 for every arm, read at the
end), the size of the network, and the pooling rule.

## What was cut, and why

The comparisons were numbered E1 to E10 in the plan written before the final seeds
were opened, and `report.py` keeps those numbers: E1 the leak table, E2 and E3 the
two main arms on each kind of hole, E4 every arm against the plain copying rule, E5
the swap, E6 the timetable exam, E7 the engine exam, E8 a filler asked for features
instead of pixels, E9 scattered tubes against blocks through time, E10 whole
pictures as a fourth arm.

- **Whole pictures as a fourth arm (E10)** — the declared first cut; the processor
  budget ran out. The page says so in section 5, says nothing of its own about frame
  masking, and quotes the two papers instead.
- **The feature-target arm (E8)** — not implemented. The page says in its opening
  that the half of the lesson about asking for a description rests on V-JEPA's
  published tables, and that our own mask-shape comparison is the pixel-target
  form of their question.
- **Measurements along the training** — the six seeds were measured at 2,500 steps
  only, not every 500, to fit the budget. The page's fourth lab therefore compares
  arms at the end of training rather than showing a curve.

## Published numbers, and how they were read

Every paper was opened in arXiv's HTML of the exact arXiv number named (v1, v2 or v3), and no PDF was
downloaded. Every quoted table row was then checked on the rendered PDF page in a
browser. Known inconsistencies inside those papers, all printed on the page or
left out: VideoMAE gives no accuracy for a 95 per cent share (only a sentence), and
the asterisk on 87.5 in its table 1(b) is explained in that table's caption (14 of
the 16 frames hidden); V-JEPA's
text calls its table 1 "table 2", its table 3 caption says +17.3 where its own
numbers give +17.0, and its tables 12 and 14 give 80.8 and 80.9 for the same row;
V-JEPA 2's main table gives 77.3 on Something-Something where an appendix ablation
of the same model size gives 76.5 without stating how many clips it was scored on,
and its "+9.7" is
"average" in the text and "up to" in the caption. MAE-ST's table 12(a) has no block
row, so no block number is quoted for Something-Something.

## Verifying the lanes

24 networks are trained in one job. `test_lanes.py` trains one lane and the
readable one-network code of `filler.py` for five steps from the same seed, the
same films and the same holes, and compares every weight: the largest difference is
1.75e-06, which is single-precision rounding. Measured speed on the card: 63.3 ms a
step for one lane, 141.3 ms for 24, so 5.9 ms a network-step.

## Both readings

Every encoder was read twice, plain and with the film's own average over its
pictures taken off. `runs/finals.json` holds both for every arm and seed, and
`report.py` prints both. An earlier state of the page printed only the second and
said of the tube arms that they had beaten their untrained start on neither exam.
That was false for the engine exam: the scattered-tube arm is above its untrained
start by 0.0355 with the average removed and by 0.1023 plain, and the blocks arm by
0.0567 plain. The page now prints both readings in every table that has one and
limits "bought nothing" to the timetable.

## Processor time

**The allowance was passed twice and raised twice: from 35 minutes to 45, and then
to 55.** What is measured and what is not:

- **Measured, 30 min 33 s:** the design pilots, the gate, the lane test, the search
  and its widening, the finals, the supervised rival and the reports. Each of these
  programmes prints its own processor seconds, and this is their sum. It was inside
  the first allowance of 35.
- **Not measured:** everything after that — writing the page, running the checker
  with its repeat of every saved output, the builds, and the browser passes. The
  browser's own processes are not counted by the shell at all. Both limits were
  passed in this part. One long browser call that checked six window sizes in a
  single run, with no stopping point inside it, is known to have carried the
  work past a limit; what else was running when each limit was passed was not
  written down.
- **Best estimate of the total:** between 45 and 55 minutes. No closer figure can
  be given honestly, because the later calls were not timed.
- **The later corrections** used NumPy only and no card:
  about 10 seconds of counted processor time (`leak.py`, `rivals.py 302`,
  `report.py`, `make_results.py`, the checker), plus browser passes that are again
  not counted.

The six seeds of the two main comparisons were never cut. What was cut is listed
above.
