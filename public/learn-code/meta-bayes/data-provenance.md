# Where the numbers come from

**The clocks are invented.** One maker: habits from a bell with centre 0 and spread 2 minutes a day. Two makers, equally common: centres -1.92 and 1.92, spread 0.56 inside each, so that centre and spread of all habits are again 0 and 2. A day wobbles by 2 minutes. A new clock has three readings; the question is the result after 30 more days. The kilns, wards and colleagues of the practice are invented too.

**Exact numbers.** Each rule turns the readings into a belief about the result. Its coverage, width and log score are sums over all possible means of three readings (cells of 0.05 minutes) and, for the score, over the result (24 points for each bell). No test clocks are drawn. Only the past book is random.

**What each method saw.** Every method read the whole book: three readings and the month result of each past clock. The habit of a past clock is (sum of readings + month result)/33. The bells, the crowd and the particles use the formula of the shop with the wobble estimated from the book. The networks were handed the mean and the spread of the three readings and the estimated wobble.

**Settings that were tried,** on books with seeds 1 to 4 only:
- *Networks:* 16 units, Adam with rate 0.01, at most 1,500 steps. Pull to zero first from 0, 0.03, 0.3, 1.0, then from 0, 0.1, 1.0. The strongest was often chosen, so the final list is 0, 0.3, 1, 3. Pull and number of steps are chosen inside each book, on hidden fifths (all five in turn at 100 clocks, one at 1,000). An early version with 600 steps and neither pull nor stopping did far worse at 100 clocks and is not used.
- *Particles on the fitted slope:* 5, step size 0.1, 100 and 300 steps. Starts at evenly spaced places of the fitted belief before.
- *Particles with learned starts:* 5, three steps, 400 rounds, rate 0.05 falling to 0; starts, step size, pull and one extra width are learned on the log score. One setting only.
- *Two bells:* fitted from three starting points; squared spreads at least 0.01.
- *Averaging over spreads:* 60 spreads from 0 to 12 minutes with even weights, any centre; the wobble is taken as known at its estimate.

**Final runs.** Seeds were written down before the runs: 7000 to 7009 for books of 100 clocks, 7100 to 7109 for 1,000, and 8000 + size for the books with one maker. Intervals are paired 95% t intervals over the ten books. `longer.py` repeats the networks of the first three books of 1,000 with up to 4,500 steps.

**The drawing of twenty clocks** uses seed 12, the first that we drew. The labs draw their clocks in the browser from fixed seeds; the book behind "the book itself" there has 100 clocks (seed 7000).

**Published numbers** were read in the papers on 25 December 2026; nothing was rerun.

**Added after the final runs.** In five of the twenty choices at 100 clocks the strongest pull on the list (3) had been taken. `wider.py` repeats the network with two bells on the same ten books with 10 and 30 added. They were never chosen; the mean log score was -4.66 (-4.69 before).
