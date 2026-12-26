# Where the numbers of the painter lesson come from

The painter, the clients and all practice cases are invented. Scores of published methods are quoted from their papers.

## The world

A colour is eight amounts, drawn from a normal distribution. Three hidden qualities have mean 0 and variance 1 and are uncorrelated. A client's
likes are `sqrt(a) m + sqrt((1 - a)/3) e`: `m` the common direction, `e` three standard normal numbers, `a` the share of taste in common
(0: clients contradict each other; 1: they agree). A mark is liking plus a slip of size 0.3. Each past client gives 20 marks.
The error is the mean squared error over 100 other colours, against liking without slips. Liking has variance 1 on average, so saying 0 leaves about 1.

Client from outside: half of the variance of taste comes from a fourth quality, for or against, that no past client was marked on.

## Worlds

| Use | Worlds | Clients |
|---|---|---|
| Search | 901, 902, 904 | group `choose` |
| Results | 920 to 924, one training run each | 300 of group `score`, never used for a setting |

## Settings that were tried (step size : decay)

In this first search the decay of the corrections was the same as the decay of the eye. That was a fault, repaired below.

| Case | One answer | Shared plus correction | Practising |
|---|---|---|---|
| a = 0, 200 clients, world 901 | .003, .01, .03 with .3, 1, 3, 10; .1 with .3, 1, 3 | the same | the same |
| the best two again, world 902 | .03:3, .01:10 | .1:1, .03:1 | .03:.3, .01:1 |
| a = .9, 200 clients, world 901 | .01, .03 with .3, 1, 3, 10; .1 with .3, 1, 3 | the same | the same |
| the best two again, world 902 | .01:1, .03:1 | .03:1, .01:3 | .03:1, .01:1 |
| a = 0, 20 clients, world 901, stops after 150, 500, 1,000, 1,500 steps | not run | .003, .01, .03 with .3, 1, 3, 10 and 30; .1 with 1, 3, 10 | the same |
| the best again, worlds 902 and 904 | not run | .1:3, .03:3, .1:1, .3:3 | .01:10, .003:10, .03:3, .01:3, .3:3 |

- Chosen: a = 0, 200 clients: .03:3, .1:1, .03:.3. a = .9: .03:1 for all three. 20 clients: .1:3 and .01:10. No earlier stop won.
- Criterion: mean error over 1, 3, 5 and 10 marks with the learned habit. The final choice used the `again` worlds.
- a = 1 was not searched: it uses the settings of a = .9.
- Judged on the same ten marks: with 200 clients the settings of practising; with 20 clients .01:10, .03:10, .03:3 with the four stops on world 902 (.01:10, stopped after 500 steps, won).
- Learned habit: its spread may be moved towards an equal spread by 0, .1, .3 or 1. No trained eye wanted that; the ready products with 20 clients took .3, and with a = .9 they and the untrained eye took 1.
- Own rule: one pull for each number of marks, 16 values from .001 to 10,000 and "marks do not count". For practising with 20 clients the smallest won from 3 marks on, so that row could be a little better.
- For 200 clients the best step size for the corrections, .1, was the largest of the list. After the finals we tried .3 (decays .3, 1, 3) on world 901: best .465 against .427, so .1 was not an edge that hid something.
- Practising with 200 clients chose .3, the smallest decay of the first list. Later .1 was tried on world 902: .313 against .309, so the edge hid nothing.

### Second search, after the first results had been seen

A reviewer found that one decay drove two things: the eye and the corrections of the past clients. The corrections got a decay of their own, chosen on tuning
worlds by the same criterion (mean error in brackets).

| Case | Eye, and decays tried for the corrections | Taken |
|---|---|---|
| a = 0, 20 clients, worlds 902 and 904, stops as above | .1:3 with .1 (.539), .3 (.515), 1 (.493), 3 (.531); .03:3 with .3, 1; .1:10 with 1 (all worse) | .1:3, corrections 1, stopped after 1,000 steps; with all 1,500 steps .511 |
| a = 0, 200 clients, world 902 | .1:1 with .1 (.334), .3 (.334), 1 (.328), 3 (.330) | 1, as before |
| a = .9, 200 clients, world 902 (used for a = 1) | .03:1 with .3 (.088), 1 (.082), 3 (.072), 10 (.0705), 30 (.081) | 10 |

- Judged on the same ten marks, 200 clients, world 902: .03:.3 (.394), .01:1 (.380), .01:3 (.364, taken), .03:3 (.532). With the first setting, .03:.3, this arm left .277 on the final worlds, now .259.
- Practising with three marks, 200 clients, world 902: .03:.3, .01:1, .03:1; chosen by its own rule at three marks (.662, .701, .879), since that is the only question it answers.

`settings.json` holds the settings of now, `runs/settings-first.json` those of the first results. `runs/final.jsonl` holds the first results, `runs/more.jsonl` the
arms that were scored again. `results.py` uses the new ones and keeps the old corrections for 20 clients as "corrections, one decay".

## What changed on the way

1. **The rival with 20 past clients.** Earlier trials (`runs/earlier-trials.txt`), all with step size .01, had transfer at .95 to 1.07 after five marks and
   practising at .31 to .57. The search above, wider for all plans, brought transfer to .45 and .38 (worlds 902, 904) and practising to .33 and .34.
   This was before any final world was opened.
2. **Fewer final worlds.** Eight were planned. The computing time agreed beforehand, 20 processor minutes, ended after five. The decision to stop looked at time only.
3. **Parts left out for the same reason**, before their scores were seen: 50 past clients, practising with mixed numbers of marks, judged on the same twenty marks, and a = .9 (run in world 920 only; that row is in the file and not on the page).
4. **Longer training** was tried in one earlier trial (world 905, 4,500 steps, step size .01): .981, .235, .176 after five marks. Not repeated with the final settings.
5. **The rival once more, after the final worlds had been seen.** With the first settings the corrections left .590 with 20 past clients, and practising led in all five
   worlds (+.167, interval -.029 to .363). With a decay of their own they leave .386 and the lead is gone. The setting was chosen on the tuning worlds, but the same
   five final worlds were used twice, and the reviewer's scores on them (with 1,500 steps: .432) were known at the time.
6. **Practising with three marks and the test of the one pull** (`runs/control.jsonl`) were added after the first results, to test a reason that turned out wrong:
   we had blamed the ten marks of practice for the weak own rule.
7. That the arm judged on the same marks does best for the client from outside with 100 marks was seen after the finals. No reason was tested. How much of the new quality each eye holds (`runs/gloss.jsonl`) was measured later.

## Reading the intervals

A 95% t interval over five worlds covers the luck of the world and of one training run in it. It does not cover other kinds of worlds, networks or settings.
Several comparisons are printed; an interval that only just leaves out 0 is a hint, not a proof.
