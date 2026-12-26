# Where the drawings and the numbers come from

**The drawings are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A script is a set of six pen strokes and 20 signs built from two to four of them, in groups of four that differ in one stroke. A writer has a steady slant, width, tilt, roundness and pen; every drawing adds its own wobble. How strongly drawings vary was set by hand, so the scores describe this made-up family only.

**Ruled paper** is added by `dials.py`: each script gets its own angle and distance of lines, drawn at random; where the lines fall is new for each drawing.

**Worlds.** 0, 1 and 2: development, all choices. 300 to 309: the overlaps, the opening, the traces, and the drawings shown on the page (300). 300 to 305: the network. 320 to 329: past writers and past scripts. 330 to 339: choosing. Each final world was scored once, after the plan had been written down in the lesson's research record; the exception is the repair below.

**What was fixed beforehand:** the six past sets, the ridges 0.01 to 30, 40 numbers, the rule that picks the ridge on held-back scripts of the clean past set, ridge 0.1 for the dials, the 36 settings, the network's settings (those of `net.py`), and the words "raises the score", "harmless here" and "not settled".

**What changed after pilots:** an earlier ruler did not scale its numbers to length 1 and used ridges set by hand. It scored 3 to 4 points lower, and with it two findings appeared that vanished with a proper ridge; they are not on the page. A planned check with writers who have a single habit was dropped in the pilots, because it did not test what it was meant to test.

**Computing time.** 26 minutes had been planned. On 25 December 2026 the final worlds had taken about 70 minutes of one processor thread by the clock when the work was stopped: overlaps 33, choosing 31, dials 11. Three calls had also run longer than the ten minutes allowed for one (choosing 32, dials 13, the overlaps up to 20). At that point worlds 339 and 324 to 329 were missing. The rest was approved and completed as planned; arms, settings and outcome words were not changed in between. The network's first world took 85 seconds and its one call stayed under nine minutes; world 339 took 4 minutes and the three dials calls 6 to 7 minutes each. A planned check with 72 passes for the network was dropped.

**Repair of the choosing worlds, 26 December 2026.** In the first version writers 15 to 19 drew for choosing and for the exam as well. That is a leak by the page's own rule. The exam, the price of the middle group and the peeking test were done again in all ten worlds with writers 20 to 24, who had drawn nothing before; the rule was written down first. The scores that choose were kept, and with them the three chosen settings. New signs minus past drawings was +5.5 points with the old exam and is +5.8 with the new one. "Best of 36 on the exam" was dropped, and peeking is now measured against the setting chosen beforehand. At the same time `people.py` was added: worlds 320 to 328, not 329, because the limit of 14 minutes, set beforehand, was reached. Both together took 14 minutes of processor time.

**Seen afterwards, without a rule announced:** the clean network against the simple rule (section 5), and narrow pasts below nothing learned (section 6). The page says so in both places.

**Intervals** are 95% t intervals of the difference within each world, over the worlds.

**Numbers from papers** on the page are quoted from the papers named in the references. None was run again here.
