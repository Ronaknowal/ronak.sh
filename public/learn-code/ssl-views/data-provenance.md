# Where the numbers come from

**Buttons.** Every photograph is drawn by `buttons.py` from a tin number; the same number always gives the same tin.
Tins 200 to 202 were used to choose settings, tins 1000 to 1009 for the tables of sections 7 and 8, tin 1 for the
example program. No photograph of a real button is used.

**Trainings.** Ten tins, one training for each tin and setting: 800 steps (`longer`: 2,400), 128 photographs a step, learning rate 0.002,
temperature 0.2. All trainings of one table ran on the same graphics card, an NVIDIA GeForce RTX 2060. On a processor
the numbers differ a little, because the random changes come from another generator. The settings of the network
trained only on labels, and of the tuned one, were chosen on tins 200 to 202 with their validation labels. Both had the
same search: five learning rates and four numbers of steps (`tune.stdout.txt`). For the network trained only on labels
the best pair was the smallest rate and the most steps of that search. Its “first try” was rate 0.001 and 300 steps. The scores
on tins 1000 to 1009 used none of those labels.

**Intervals.** Mean and 95% t interval of ten paired differences. They describe other tins and other trainings of the
same kind. They say nothing about other encoders, other losses or real photographs.

**Digits.** UCI Machine Learning Repository, Optical Recognition of Handwritten Digits, E. Alpaydin and C. Kaynak,
https://doi.org/10.24432/C50P49, CC BY 4.0. 3,823 digits from 30 writers and 1,797 from 13 other writers, 8 by 8
pixels. The rows do not say who wrote them, so labelled digits and those that choose the penalty share writers. The
second file, used here only for scores, is also the test file of the Image Classification lesson.

**Keys.** Drawn by `keys.py` for practice 5; `keys_start.py` was run once, on a processor (`keys_start.stdout.txt`).

`results.json` holds every score of every tin, `answers.npz` whether each single photograph was answered rightly.
