# Where the numbers come from

**The world is made up.** A face is 32 random numbers; each visit adds noise with half their spread. There are 8 drinks and 9 orders an evening. No data about real people is used. The networks know nothing but these evenings.

**The network.** Two layers, width 64, four heads, 104,328 weights. 128 evenings a step, Adam (0.9, 0.99), the step size grows over the first 200 steps, gradients are cut at length 1, no pull of the weights towards zero. Networks with the same seed start from the same weights in every kind of town, and their towns have the same regulars.

**First trials** (`runs/pilot-1.json`, `runs/pilot-2.json`; towns 0 to 3). 34 networks in 11 kinds of town, stopped by a time limit after 2,750 and 2,250 steps. After them we chose the eight kinds of town, the readings "returning regular" and "empty list", and the limit of 0.10 for "fades". In the trials all networks with 4,096 regulars and fixed usuals had faded for strangers.

**Search** (`runs/search.json`, `runs/search03.json`; town 21). Step sizes 0.0003, 0.001, 0.003 and 0.01 for every kind of town. Chosen by the training cost of the last 300 steps. Because 0.01 won three times at the edge of the list, 0.03 was added for all; it was worse everywhere.

| Town | 0.0003 | 0.001 | 0.003 | 0.01 | 0.03 |
|---|---|---|---|---|---|
| 1,024 regulars | 0.095 (0.13) | 0.033 (0.15) | **0.026 (0.14)** | 0.027 (0.14) | 0.036 (0.13) |
| 4,096 regulars | 1.003 (0.80) | 0.509 (0.58) | 0.314 (0.50) | **0.299 (0.47)** | 0.758 (0.56) |
| 16,384 regulars | 1.203 (0.94) | 1.159 (0.99) | **1.131 (0.97)** | 1.171 (0.98) | 1.263 (0.93) |
| 4,096, no second rounds | 0.870 (0.11) | 0.438 (0.13) | 0.342 (0.13) | **0.335 (0.12)** | 0.428 (0.13) |
| 4,096, few second rounds | 1.014 (0.14) | 0.474 (0.13) | 0.350 (0.12) | **0.330 (0.12)** | 0.443 (0.13) |
| 4,096, one in five changes | 1.149 (0.90) | 0.984 (0.92) | **0.828 (0.89)** | 0.837 (0.91) | 1.822 (0.23) |
| 4,096, drawn afresh | 1.209 (0.95) | 1.184 (0.99) | **1.183 (0.99)** | 1.190 (0.99) | 1.857 (0.22) |
| 4,096, few come often | 0.385 (0.23) | 0.195 (0.41) | **0.147 (0.45)** | 0.149 (0.41) | 0.210 (0.41) |

Cost of the last 300 steps, and in brackets the score for new guests at the end. Chosen: bold. In the pair that matters most, 4,096 regulars with fixed usuals or with one order in five changed, the choice differs (0.01 and 0.003). At the same step size the picture is the same: 0.50 against 0.89 at 0.003, and 0.47 against 0.91 at 0.01 (one town each).

**Final runs** (`runs/final1.json`, `runs/final2.json`). Towns 31 to 40 for the pair, 31 to 35 for the other six; 50 networks, 3,000 steps, all of them reported. 34 marks. At each mark 256 evenings for each reading choose the best mark, 512 others are scored; 2,048 each at the last mark. *Fades* means at least 0.10 below the score at the best mark. In the town of 1,024 three of five networks also drop by 0.10, but from 0.24, which is only "any drink from the list".

**Equal memory.** For each pair the first mark at which "the usual" and "empty list" are both at least 0.5. `results.json`, `main/equal_rows`: town, step and scores for the fixed town, step and scores for the changing town. Each network is compared at its own first such mark (fixed usuals at steps 767 to 909, changing orders at 2,000 to 2,500), so that both have the same memory; this gives the smaller lead, 0.238 (0.205 to 0.271). The plan's wording also allows one common mark per pair, the first at which all four readings of both networks are at least 0.5 (in practice the mark of the changing town): there the lead is 0.366 (0.332 to 0.400). Both intervals lie above 0.

**Intervals** are 95% t intervals over towns: average, plus and minus the t value times the spread divided by the root of the number of towns.

**Heads** (`runs/heads.json`). Heads that look one step back were found on some evenings and tested on others. Switched off means: replaced by its average over the evenings, place by place.

**The drawing of the two looks** (`runs/attention.json`): town of 16,384, network 31, last step, average over 64 evenings and, for the second layer, over its four heads. The first look is that of the head that looks back most strongly.

**GPT-2** (`runs/gpt2.json`). Heads chosen on random words of seed 1001, tested on seed 1002; prompts of seed 101. The ten draws never contain a head twice, nor one of the 14 best matching heads. With eight heads off: repeating 0.167, invented countries 0.065.

**The written rules** (`runs/rivals.json`, `runs/rivals-on-towns.json`). `rivals.py` draws ten towns of its own in NumPy, by the same recipe as the networks' towns (4,096 regulars, 32 numbers a face, noise 0.5, 8 drinks, 8 orders on the list), with 1,024 evenings for each reading and town. The book is the average of four looks at every regular. The limit for "similar enough" was searched from 0.30 to 0.80 on town 21 (2,048 evenings) and is 0.55; the scores along that list are in the file and neither end wins. `rivals_on_towns.py` scores the same rules, with the same limit, on the networks' own towns 31 to 40 (the same regulars, fresh evenings from `town.py`). It was added after the final runs, as a check that the table of rules also holds on the networks' towns; nothing was tuned on it.

**Step sizes tried, for every kind of town alike:** 0.0003, 0.001, 0.003, 0.01, then 0.03. Nothing else of the training was searched: width, layers, heads, batch, warm-up and length were fixed after the first trials.

**Groups of heads.** In a network whose four first-layer heads all look one step back, the group "the other first-layer heads" is empty and the row repeats "nothing". The early mark for the town of 4,096 is step 500 in all ten networks (their best marks lie between steps 232 and 460).

**The race** is a model with three numbers, not a measurement. Its low start for the sharpness of the look (-6) was chosen so that the effect can be seen.
