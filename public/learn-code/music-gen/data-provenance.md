# About the tunes

Every tune here was made by `tunes.py`. No recording was used, no existing song was copied, and no artist was imitated. The sound in
the lesson is made in the browser from the note numbers. Nobody has listened to the tunes and judged them.

## What was built in

- A phrase has eight equal notes on steps 0 to 7 (C4 to C5). A move goes at most two steps. After a move of two, the next move is one
  step back.
- Phrase A starts on 0, 2 or 4 and ends on 0. Phrase B starts on 4 to 7 and ends on 4. All allowed phrases are equally likely: 1,540 for
  A and 4,593 for B. None is in both lists.
- Every tune has the form A A B A. Phrase B does not depend on phrase A.
- Two phrases A agree at 0.281 of places 1 to 7 by chance. A writer that knows only places 1 and 5 and
  draws the rest from the exact chances gets 0.539 on average. Always taking the likeliest note gives more: 0.369 without a plan, 0.605
  with this one.

Real music is nothing like this. The results show how the methods behave, and say nothing about scores on real songs.

## How the tunes were used (seed 20261224)

The 1,540 phrases A were divided first, so no opening is in two groups.

| Tunes | Openings | Use |
| --- | --- | --- |
| 2,970 | drawn from 1,050 | training |
| 30, each 20 times | 30 others | training; group "trained 20 times" |
| 30, each once | 30 others | training; group "trained once" |
| 30 | 30 others | never trained |
| 300 | drawn from 200 others | development: choice of table settings, network setting and best checkpoint |
| 200 openings | 200 others | test: one continuation each |

## The networks

Two transformer blocks with 4 heads. Two settings: width 32 with learning rate 0.003, width 64 with 0.001. AdamW, weight decay 0.01,
24 tunes in a step, 4,000 steps, processor, 1 thread. Each kind was trained with both settings on seed 0; the setting with the lower
best development loss was repeated on seed 1. Width and learning rate were not tried separately.

Continuations of test openings are drawn from the predicted chances, one per opening. In the copy check the likeliest note is always taken. The data, settings, seeds, steps and
measures were written down before the first training. Before that, a reviewer had tried an own table with one far note on other
tunes of this kind (return score 0.999), so that result was expected. The first plan had 4 threads. On the busy computer one thread was
much faster, so this was changed before any run had begun.

Intervals are 95% intervals from 10,000 draws of the 200 openings with replacement. They cover the choice of openings, not the seed of the training.
