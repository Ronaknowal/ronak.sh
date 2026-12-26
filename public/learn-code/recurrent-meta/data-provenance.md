# Where the numbers come from

**The cats are made up.** No measured animals. Fish cats: dry food is eaten with chance 0.6 by every cat; fish with chance 0.95 by one cat in three and 0.05 by the others. Plain cats: both chances are drawn evenly between 0 and 1, apart from each other. Every meal is an independent draw with the cat's chance.

**Exact numbers.** All values of rules (best plan, one-line rule, UCB, greedy, Thompson sampling, one meal of memory) are computed, not simulated. The 20-meal scores of the trained networks are exact too: a network always takes its likelier bowl, and the program follows every sequence of eaten and refused bowls with its chance. When two bowls are worth the same, the plan takes dry food; greedy and UCB split half and half; in "same bowl as", a tie agrees with both.

**Drawn numbers.** 100 meals: 4,000 stays for each network. Hiding cat: 2,000 stays. Boarding house: 1,000 stays, error about 0.004. Measured cats: 500 repeats.

**Training.** Settings were chosen in pilot runs with other random seeds. Then five new networks (one stacked run, seed 100) were trained for each arm; none was left out. The plan was written down before. Networks of one arm differ in their starting weights and in the cats they met. They share one random stream, so a range over five shows how much training varies, and no more.

**The table of settings** counts pilot runs; their scores and settings are in `pilot-runs.json`. The "first" program judged a choice against the mean over all meals of the stay, and its critic guessed one total for all meals; the "final" one compares with other stays at the same meal and guesses per meal left. Batch sizes were 128 to 384.

**Boarding house.** Step sizes tried, three runs each: convolution + attention 0.005, 0.01, 0.02; attention, 0.005, 0.01, 0.02; attention with the last cat named, the same; GRU 0.001, 0.005, 0.01, 0.015, 0.03; GRU with the last cat named 0.003, 0.005, 0.01, 0.02, 0.04. The runs at 0.005 and below, and those of the GRUs at 0.01 to 0.02, come from pilots, some with another number of steps, a smaller batch or a weaker push to keep trying; all are in `pilot-runs.json`, with 300 drawn stays for each score. The runs of the GRU at 0.015, and with the name at 0.01 and 0.02, were made by a reviewer. To stay within the computing time that was planned, attention alone was not trained again with new seeds: the page shows the three search runs.

**The network in the lab** is run 1 of the five for fish cats, chosen before the runs, with weights rounded to seven decimals. Compared with Python on every sequence of up to ten meals and on 3,000 random stories, it offers the same bowl and gives the same chance to four decimals.

**Published numbers.** The table in the last deeper part is quoted from Mishra and colleagues (2018), Table 3. Its nine numbers were compared with a picture of the page; the recurrent column was also compared with the first paper's own table. We did not repeat those runs.
