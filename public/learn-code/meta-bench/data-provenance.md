# Where the drawings and the numbers come from

**The drawings are made by `glyphs.py`.** They are not Omniglot, not handwriting, and not taken from any collected data set. A script is a set of six pen strokes and 20 signs built from two to four of them, in families of four that differ in one stroke. Every writer has a steady slant, width, tilt, roundness and pen; every drawing adds its own wobble. Every writer draws every sign once.

**One world of this lesson** has 62 scripts, 1,240 signs and 20 writers. The signs of 18 scripts are the past signs, 40 scripts (800 signs) are new. The 4 scripts between them are not used.

**Strength of the habits.** The signs and the writers stay the same; slant, width, wobble and the other habits are multiplied by 0.25, 0.5, 1 or 1.5. How strong "1" is was set by hand when the drawings were designed, so that simple rules land between guessing and perfect.

**Other paper.** Specks: 8 pixels in 100 get a spot of ink. Negative: ink and paper change places. Pale: contrast 0.4, a grey ground and grain. These are changes to finished drawings and stand for no particular scanner or camera.

**The readers** are made once in each world, from the past signs with habits of strength 1 on ordinary paper. The network is trained for 1 or 8 passes, and once more for 8 passes from another starting point. The linear map takes 40 weighted sums of the stroke directions; its one setting is chosen on the last 4 past scripts. All answer with the nearest class mean. A tie counts as wrong.

**Worlds.** 710 to 719 for every number on the page. The plan, with its bars, was written down before any of them was made. One step of it was not followed: world 710 took longer than the time limit in the plan, and the plan then said to leave out the linear map's scores on charts of 160 signs. We kept them, because they define the order against which the far pair is judged and leaving them out would have saved less than a twentieth of the time. This was decided after world 710 and before the other nine. Worlds 700 to 705 served for trying things out and appear nowhere on the page. The 600 episodes of a world are the same for all readers and all charts.

**Scores on separate charts** (20 or 160 signs) are means over every possible 5-way 1-shot episode, worked out and not sampled. "The order of all 800 signs" is the order of the mean over the five charts of 160 signs of that world.

**Made-up numbers** on the page are marked as such: the three candidates for the museum, the average ranks, and the practice tasks. **Numbers from papers** are quoted from the papers named in the references. None was run again here.
