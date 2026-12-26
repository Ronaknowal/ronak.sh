# Where the numbers come from

**The print shop is made up.** No real paper was measured. A colour is 3 numbers and a data sheet 4 numbers, all drawn evenly between -1 and 1. A paper's table is M (I + 1.4 (t1 A1 + ... + t4 A4)); M and the four spill tables A are drawn once for each shop (its seed), and the A have zeros on their diagonal. The ink is tanh(colour times table), without noise. On bleed papers t is the sheet itself, on odd papers t = sin(pi s). Each draw (shop, papers, colours, start weights, exam) has a random generator of its own, so a shop gives the same numbers alone and in a group.

**Error.** Squared miss on new papers divided by the squared miss of the best rule that ignores the paper (the mean ink of 400 new papers for each of 64 colours). 1 = the sheet was of no use, 0 = perfect. In the test with a strip there are 100 new papers in each shop.

**Exact numbers.** Everything in `hand.py`. The law for the start size is a formula; `start_size.py` checks it on 4,000 starts for each line.

**Settings.** Chosen on shops 200, 201, 202 with 1,500 steps, 32 new papers and 16 colours in each step, no decay; the lowest mean won. Every way: at most 3,000 trained weights. All tries stand in `runs/settings.jsonl`. First, for every way: two splits of the weights times step sizes .015, .04, .1; one split further at the best step size; step size .2 where .1 was best. Then, for the written nets, one and three hidden layers (`settings.py depths`): two writer widths at step .04; a depth more than 1.5 times as bad as the best so far was dropped; otherwise on along the widths 3, 5, 8, 12, 16, 20, 24, 28, 34, 40 until the error rose, and the step sizes on both sides. On odd papers all tables with one and three layers were also tried at step .015. Five widths that this walk had passed over were added (`settings.py wider`).

| Way | Hidden layers tried | Chosen, bleed | Chosen, odd |
|---|---|---|---|
| joined | 1 to 3 (bleed), 2 to 4 (odd) | 2 layers of 49, step .1 | 3 layers of 35, step .04 |
| products | 1 to 3 (bleed), 2 to 4 (odd) | 1 layer of 130, step .1 | 3 layers of 32, step .04 |
| curves | 1 to 3; degree 3, 5, 7 | not run | degree 5, 2 layers of 26, step .04 |
| shifts | 1 to 3 | writer 14, net 37-37, step .04 | not run |
| scales and shifts | 1 to 3 | writer 8, net 37-37, step .04 | writer 20, net 15-15-15, step .04 |
| first table | 1 to 3 | writer 12, net 31-31, step .04 | writer 28, net 15-15, step .04 |
| all tables | 1 to 3 | writer 8, net 45, step .04 | writer 20, net 16, step .04 |

For shifts, one layer of 192 was a hair better on the setting shops (.0087 against .0091). Its scored run was left out for time; shifts are last in any case.

**A setting that broke down.** For all tables on bleed papers the lowest mean on the three setting shops (.0019) belonged to a writer of 5. On the ten scored shops it failed in three (.027, .012, .039; `runs/final_not_used.jsonl`, mean .0090). After that we compared writers of 8 and 12 on seven more setting shops, 203 to 209 (`runs/settings_more_shops.jsonl`), and took 8 to the scored shops. So this one choice was made after a look at scored shops, but not on them.

**Runs of the tables.** Shops 0 to 9 with the chosen settings (`runs/final.jsonl`). Three times the steps: shops 0 to 4 (`runs/long.jsonl`). The small products net keeps the settings of the large one (`runs/small.jsonl`).

**An earlier round.** At first the written nets were only allowed two hidden layers, and curves were not among the ways. All tables then looked no better than joined on bleed papers (.0060 against .0066). A reviewer found that one layer changes this. The old rows are kept in `runs/final_round1.jsonl`, `runs/long_round1.jsonl` and `runs/few_round1.jsonl`.

**Few past papers** (`runs/few_settings.jsonl`, `runs/few.jsonl`). The past papers are drawn once; the colours on them stay new in each step. Decay .1 or 1 was chosen with 10 papers on shops 200 to 202 and kept for 30; joined was also tried with decay 3 and was worse; a reviewer found the same for the first table (.272) and for all tables (.419). The table uses all tables with one layer; with two layers it was .159 and .052. The moment to stop is the best of 15 looks at 100 other papers. Tables: shops 0 to 4.

**Start values** (`runs/starts.jsonl`). All tables written, width 64, writer 8, 41,611 weights, 600 steps, step sizes .01 and .03, for the usual start also .1, shops 0 to 2. A reviewer tried .1 for all three starts and .3 for the usual one on shops 200 to 202: the order was the same.

**The strip** (`runs/strip_settings.jsonl`, `runs/strip_final.jsonl`, `runs/strip_rivals.jsonl`). The reader has 1,544 weights on top of the 3,000. Step sizes .015 and .04 for every way, .005 also for joined and products. The largest, .04, was best; a reviewer tried .1 on the setting shops and it was worse for all three (.042, .032, .149). Tables: shops 0 to 4, 3,000 steps. The nets trained on the strip have two layers of 11; step size (.003, .01, .03) and number of steps (10, 30, 100, 300, 1,000) were chosen on other papers of shops 200 to 202, as were degree (1 to 3) and penalty (.001 to 1) of the polynomial. The net of the average paper is trained on new papers for 1,500 steps without seeing which paper it is.

**Ink curve known** (`runs/rivals.json`). The ink is turned back with arctanh, then least squares in the colour and its products with the sheet (or with its powers), on 16 patches for each of 10, 30 or 1,500 past papers.

**Seen before the final runs.** Trial runs with an older version of the programs on shops 100 to 102, which led to the comparison with products and to the odd papers.

**Published numbers.** MetaNet, HyperLSTM, HyperTransformer and Text-to-LoRA are quoted from their papers. We did not repeat those runs.

An interval is a 95% t interval over the shops. It covers other shops of the same kind, not other kinds of papers.
