# Where the pencils, the signs and the numbers come from

**The pencils are made up.** Morning length evenly spread from 6 to 18 cm, darkness from 0 to 10; wear of a day exponential with mean 2 cm; every length read with an error of 0.1 cm, the evening's darkness with an error of 0.7. Nobody measured real pencils. Because the world is made up, the best possible answer is known: "knows the law" uses the density of the wear, and "best score" also uses how likely the found pencil is with an unknown owner. The law ignores the ends of the range of lengths, which costs it next to nothing.

**The drawings of signs are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A world has 600 signs, each drawn by 20 writers: signs 0 to 359 are past signs, 360 to 439 are for choosing settings, 440 to 599 are for the test.

**Descriptions.** 40 numbers of a linear map fitted to past signs, or 200 stroke directions; less the mean of the past drawings, scaled to length 1.

**Runs.** Pencils: seeds 11 to 14, each with its own 4,000 test cards (20,000 questions). Signs: worlds 1100 to 1103, test signs, 1,000 cards with 5 classes and 400 cards with 20 classes in each exam, five questions for each class, scored once, except for the two rulers trained again (below). Six seeds and six worlds were planned. Timing before the first final run showed that they would not fit the computing time, so both were cut to four, for all rulers alike.

**Training, the same for every ruler.** 1,000 steps of AdamW with weight decay 0.01; the step size warms up over 50 steps and then falls along a cosine. Pencils: 64 cards of five children a step, squared error unless named otherwise. Signs: 8 cards of 10 past signs a step, one example and two questions for each, line-up training.

**Step sizes tried on pencils**, seed 1, twelve arms (nine rulers, and three with another way of training). First list: 0.003, 0.01, 0.03. The weights for two sides won at its end and were still climbing, so after the first final runs the list was made longer, by one rule for all twelve: everyone also gets 0.001, 0.1 and 0.3; who is best at the largest step, by more than 0.1 point over the step before, goes on with 1, 3, 10. The choice of the first list stays unless a new step is better by more than 0.1 point; then it is the smallest step within 0.1 point of the best. Only one choice changed: weights for two sides, from 0.03 (85.2%) to 1 (86.4%; 86.4% at 3). They were trained again on the same final seeds. The first final result, 85.5%, is still in `runs/` and on the page.

**Step sizes tried on signs**, validation signs of world 1190: 0.001, 0.004, 0.012 for each ruler in each exam, best mean over the exams. For weights with a shift in the control the same rule as above added 0.036, 0.1 and 0.3; the choice went from 0.012 to 0.1, and they were trained again on the same final worlds. For the other rulers longer lists were tried in a separate check on worlds 1190 and 1191. No comparison changed there, so their choices stay; several lie at an end of the first list (`settings.json`).

Nothing else was searched: size of the network, decay and number of steps are the same everywhere.

**The control.** The first 8 of the 40 numbers of every question fall by an exponential amount whose mean is 2 times the spread between the centres of past signs. In a first pilot (world 1190, validation signs) the factor was 1. Our ruler passed there too, 60.0% against 57.1% for the full matrix with 20 classes (`runs/pilots/control-wear-1-world-1190.txt`). We took 2 to have more room between the rulers, before the final worlds were opened.

**Pilots.** Trials on seeds 1 and 2 and on validation signs of worlds 1190 and 1191 shaped the design. Those on signs are in `runs/pilots/`, as printed by a first form of the programs (there `diagonal` is one weight for each number, `map` each thing described alone, `help` our ruler with difference and product, `both` a form that was dropped, `5w1s` five classes with one example). They showed that the network with question and example side by side does not pass the control with 360 past signs, and that three times as many steps do not help our ruler. The page quotes one pilot result and names it as such: the full matrix on stroke directions with five examples, 84.4% against 78.7% for our ruler (`usual-and-strokes-world-1190.txt`, 300 cards). The fitted line on the same kind of description, 80.4% and 82.4%, comes from a separate check of 400 cards of world 1190 and of world 1191 (ridge regression on the 100 examples of a card, penalty 1, the best of .1, .3, 1 and 3, chosen on the same cards, which favours the line slightly); its program is not in this folder.

**Our ruler is not the network of the paper.** Sung and colleagues join the descriptions of whole pictures and train the image network together with the ruler. Ours sits on fixed numbers, and on signs it also gets the size of the difference and the product.

**Intervals** are 95% t intervals of differences taken within each seed or world. An interval that contains 0 is called "not settled". With four runs they are wide.

**Numbers from papers** are quoted from the papers named in the references. None was run again here.
