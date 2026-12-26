# Where the drawings and the numbers come from

**The drawings are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A script is a set of six pen strokes and 20 signs built from two to four of them, in families of four that differ in one stroke. A writer has a steady slant, width, tilt, roundness and pen; every drawing adds its own wobble. A world has 30 scripts, 600 signs, 20 writers and one drawing of each sign by each writer. Whole scripts go to training (18), validation (4) or test (8).

**The difficulty was set by hand.** We tried several strengths of the writers' habits and of the wobble and kept one at which simple rules land between guessing and perfect, with room above them. So the scores describe this made-up family, not handwriting. The settings were fixed before the runs on the page.

**Worlds.** World 0: choice of settings. 203: the 600 cards, the ways, the labs, practice 4 and 7. 204: causes of the spread, with the encoder trained in world 0. 220 to 229: the comparison of descriptions, one training each. The linear map was added after the plan for this comparison was fixed and its numbers seen; it was scored on the same worlds and the same cards, and nothing else was run again. 20000 to 20199: the 200 boxes. 20400 to 20404 and 20500 to 20504: new writers, and new scripts and signs. Worlds 200, 201 and 202 had been looked at while the drawings were being designed, so they are left out.

**A family that finds no room.** Two clean signs must differ by at least 2.0 (root of the summed squared differences of their blurred pictures). In the first version of `glyphs.py` a family could leave no room for its last signs, and the world could not be made: this happened in 9 of 334 worlds of 30 scripts (5 of the first 154). Now the family is dropped and a new one is drawn from the same random stream. All 61 other worlds that we compared byte for byte stayed the same.

**Choices made on validation signs of world 0 only:** the learning rate of the encoder and the penalty of the logistic regression (`tune.py`).

**Ties** (a wrong sign exactly as far away as the right one) count as wrong.

**Numbers from papers** on the page are quoted from the papers named in the references. None was run again here.
