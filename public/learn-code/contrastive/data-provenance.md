# Where the numbers come from

**Socks.** Every photograph is drawn by `socks.py` from a drawer number. Drawers 110 to 112 were used to choose
learning rates, temperatures and training lengths, drawers 1000 to 1009 for every table and drawing of the lesson.
A drawer has 3,000 pairs for training without labels, 1,200 other pairs that lend their labels to the probe, 600 that
choose the penalty of the probe, and 1,500 for the test. No photograph of a real sock is used.

**Trainings.** Ten drawers, one training for each drawer and setting, all on one graphics card, an NVIDIA GeForce
RTX 2060. On another card, or on a processor, the numbers differ a little.

**What was searched.** Settings were chosen on drawers 110 to 112, with their labels, as published methods use labelled
validation pictures; `settings.json` holds the choice. The search was not the same for every row:

| Training | Learning rates tried | Temperatures tried |
|---|---|---|
| 1, 4, 16, 64 and 254 strangers; look-alikes out; as many out at random; linear head | 0.0003, 0.001, 0.003, 0.01 (look-alikes out also 0.03) | 0.05, 0.1, 0.2, 0.5 (one stranger also 1) |
| no head | the same, and 0.0001 at low temperatures | the same, and 0.02, 0.03 at the lower rates |
| list of 32 and list of 1,024, both m = 0.99 | the same, and 0.0001 at some temperatures | 0.05, 0.1, 0.2, 0.5 |
| list of 1,024, m = 0, 0.9 and 0.999 | 0.0001, 0.0003, 0.001, 0.003, 0.01 | 0.1 only |
| 31 strangers from the batch, keys trained or not | 0.0003, 0.001, 0.003, 0.01 | 0.1 only |
| all keys computed anew | 0.001 and 0.003 only; the lesson shows it at the setting of m = 0.99 | 0.1 only |
| labels alone, 5 of each design | 0.0003, 0.001, 0.003, 0.01, 0.03, with 500 to 8,000 steps (not every pair) | none |
| digits: 254 strangers, look-alikes out, as many out at random | 0.0003, 0.001, 0.003, 0.01, and 0.03 at some temperatures | 0.05, 0.1, 0.2, 0.5, 1 |
| digits, labels alone, 1 or 5 of each kind | 0.0003, 0.001, 0.003, 0.01, each with 500, 1,000 and 2,000 steps | none |

The two rows with 31 strangers from the batch chose 0.0003, the lowest rate they were given. A lower one might suit them
better, so the lesson does not rank them against the list. The same holds for m = 0 and 0.9, which chose 0.0001. The
table of the lesson shows those two at the setting of m = 0.99, and its text gives their own best. Training on the labels
alone chose 8,000 steps, the most it was offered. In the temperature table the learning rate is 0.003 in every row. Both SimCLR rows
for the digits ran at 0.01.

**The same setting twice.** 254 strangers at temperature 0.1 were trained in two calls (`k0` and `tau0.1` in
`results.json`). Only the random choices of pairs and photographs differ. The means are 0.692 and 0.688; one drawer went
from 0.697 to 0.570.

**Probes.** 5 labelled pairs of each design are drawn five times and the scores averaged; "50" uses all 1,200 pairs
(about 50 of each design). Each labelled pair shows its ten photographs. The penalty is chosen on the 600 validation
pairs, which have labels too; so "5 labels" means that the probe itself was fitted on 5 pairs of each design.

**Intervals.** Mean and 95% t interval of ten paired differences. They describe other drawers and other trainings of
the same kind. They say nothing about other encoders or real photographs.

**Digits.** The copy that comes with scikit-learn (1,797 digits, 8 by 8 pixels) of: E. Alpaydin and C. Kaynak, Optical
Recognition of Handwritten Digits, UCI Machine Learning Repository, https://doi.org/10.24432/C50P49, CC BY 4.0. Digits
0 to 1,199 train, 1,200 to 1,399 choose, 1,400 to 1,796 test. The rows do not say who wrote them, so the same hand may
appear on both sides. The ten repetitions change the views, the starting weights and the labelled digits, not the test
digits; their interval says nothing about other digits.
