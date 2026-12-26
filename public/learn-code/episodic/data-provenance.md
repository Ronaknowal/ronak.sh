# Where the drawings and the numbers come from

**The drawings are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A script is a set of six pen strokes and 20 signs built from two to four of them. A writer has steady habits; every drawing adds its own wobble. A world has 30 scripts of 20 signs: 18 scripts (360 past signs) for training, 4 for validation, 8 for the test. We drew every sign by 100 writers. Training uses writers 0 to 19, or all 100 where the page says so. Exams use writers 0 to 19, or 20 to 39 where the page says "new writers". (With all 100 writers in training, 20 to 39 are new only in name: they drew past signs too.)

**The spice stall is made up.** The places of its jars were chosen by hand to show a near, a middling and a far rival.

**Worlds.** 490, 491 and 492: choice of settings, on their validation signs only. 400 to 411: the twelve worlds on the page, test signs, scored once for each trained encoder. Each world has its own signs, writers and starting weights. World 490 also supplies the drawings printed on the page.

**Pilots.** An earlier version of these programs ran on worlds 490 and 491 and decided the design. Its numbers are not on the page. In those pilots cards packed with near signs did not do better than cards with the same signs spread out, against our expectation; the plan was changed before the final runs, not after them.

**Fixed before the final runs:** the ways of training, the numbers of steps, the twelve worlds, the main score (20-way 1-shot) and the three differences named in section 9.

**Choice of settings.** All 96 combinations of learning rate, form of the score, label smoothing, shifts and weight decay were tried once for each of the three main ways. The best eight were tried again in two more worlds, and the mean over the three worlds decided. Side experiments had twelve settings each, in two worlds. The highest learning rate, .324, was added to every list during the search, because .108 had come out best once; for "all pairs" alone .972 was tried as well. No final world had been scored by then. The settings for 3,000 steps are those chosen at 1,000.

**Scores.** One-shot scores are exact means over every possible exam of a world's test signs. Five-shot scores are means over 600 dealt exams with 10 queries for each sign, the same exams for all methods. Intervals are 95% t intervals over the twelve worlds; differences are taken within each world.

**Numbers from papers** on the page are quoted from the papers named in the references. None was run again here.
