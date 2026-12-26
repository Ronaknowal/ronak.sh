# Where the numbers come from

**The world is invented.** `henhouse.py` draws hens, readings and faults. No hen was weighed. The score of a rule is calculated from the averages of 400,000 drawn hens, not measured on a few. Seeds stand in the programs.

| On the page | File |
| --- | --- |
| Section 2, step by hand | `one_step.stdout.txt` |
| Section 2, small heaps of ten | `results-weights.json`, rows "walk: ..." |
| Section 3, drawing with four judges | `results-weights.json`, "new judge" (500 flocks) |
| Section 3, both tables, 20% and 0% wrong | `results-weights.json` (1,000 flocks for each) |
| Section 3, 24 and 48 checked hens | `results-weights.json`, "judge size" (500 flocks) |
| Section 3, ten past flocks | `results-past.json` |
| Section 5, drawing and table | `results-copies.json` (1,000 flocks) |
| Section 6, table and teacher | `results-order.json` (1,000 flocks) |

Intervals are 95% intervals of the mean difference on the same flocks.

## Every setting that was tried

- One weight for a checked hen: 20 values from 0.3 to 300, evenly spaced on a log scale; the short list has 10 from 1 to 30.
- Learned weights: 0, 2, 4, 6, 8, 10, 13, 16, 20 or 30 learning steps, and a checked hen counted 1, 3, 6 or 12 times. Step size of the learning 0.1.
- Dropping: ten shares from 0 to 0.72, and the same four counts.
- Checked hens only: 20 penalties from 0.0003 to 0.3.
- Small heaps: rates 0.1, 0.2, 0.4, 0.8 with 300, 1,000 or 2,000 steps. Rate 0.8 ran away for all three ways of weighing.
- Copies, two dials: strengths 0.1, 0.25, 0.5, 0.75, 1 and 0, 1, 2, 4, 8 or 16 copies for each slip.
- Copies, twelve or sixteen dials: the same strengths, and 0, 0.25, 0.5, 1 or 2 copies of each kind.
- Orders: rates 0.7, 1.2, 1.6, 1.9 and four falls of the rate. A rate of 2 is where a step no longer shrinks the miss, so the list ends just below it.

## Where a best value lies at the end of its list

- How often a checked hen counts, for "learned" and "drop": the list is 1, 3, 6, 12. With 60% wrong slips, and for "drop" also in the basket-only flocks, the best is 12, the last value. We do not think that it cuts the methods off: the one dial, which has 20 finer values up to 300, has its best at 11.4 in the same two columns. A larger count was not tried for the two methods.
- Share to drop: the best is 0 in the same places. That is a natural end.
- Small heaps: equal, random and learned weights each use their own best rate and length (0.4 with 2,000 steps, 0.2 with 2,000, 0.4 with 1,000). At one common setting, 0.4 with 1,000 steps, the practice flocks gave 249, 254 and 239 g, the same order (`weights-practice.stdout.txt`).

## Good to know

- Rows "set before" were set by the exact score on 900 practice flocks (300 for orders). `past_flocks.py` shows what happens if only the checked hens of past flocks may choose: ten flocks come within 3 g.
- The first version of the study had one fault only, the basket. The second was added after a look at first results. The page prints both.
- `past_flocks.py` was written after the other results were known.
- Program output for the orders and copies shows some numbers in NumPy's own notation.
