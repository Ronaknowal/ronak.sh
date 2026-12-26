# Where the kiosks and the numbers come from

**The kiosks are invented.** `kiosks.py` draws them. No sales of any real kiosk were used.

**A park kiosk** uses `base + height / (1 + exp(-(x - middle)/0.09))` boxes at temperature x, where x runs from 0 to 1 and stands for 0 to 30 degrees. The base is normal with mean 4 and spread 1, the height 10 and 2.5, the middle 0.45 and 0.09. One noted day adds chance with a spread of 1.5 boxes. Temperatures of noted days are drawn evenly from the whole range.

**A changed kiosk** is a park kiosk with a curve added. Busier: more of its own S-curve. New on cold days: a straight line that falls to zero at 12 degrees. New on hot days: its mirror image from 18 degrees on. Each is scaled so that the root of its mean square over 41 temperatures is the size, 1, 2 or 3 boxes.

**The drill** adds a bump at a random temperature, with a random width between 3 and 9 degrees and size 2. In the warm drill the middle lies at 12 degrees or more and everything below 12 degrees is cut to zero.

**Two farther drills** were added after the test, to check whether the warm drill was far enough from the hill. In the far drill the middle lies between 21 and 30 degrees and everything below 18 degrees is cut to zero. The lake drill is the change "new on hot days". Both have size 2. Their settings were chosen on worlds 1 to 3 with the same lists, and scored on worlds 101 to 120, for the learned habit and the pull to the average, after five noted days. For the lake drill the habit picks the broadest bumps of the list (width 0.5); with 0.7 and 1 allowed as well it picks 0.7 and does worse at the hill. Both results are in `runs/far_drill.txt`.

**One world** has 120 past kiosks with 20 noted days each, and 400 new ones. All methods and all kinds of change use the same 400 kiosks, days and chance. Worlds 1 to 3 chose the settings. Worlds 4 to 9 checked the program. Worlds 101 to 120 are the test, and every measured number on the page comes from them. The expectations of section 4 and the methods were written down before any of those 20 was made.

**The first form of the world** had kiosks that use fewer boxes on hot days. At size 6 some of them would use less than nothing, so the kind was changed to more boxes on cold days, after a trial and before the test. The old kind is still in the test, at sizes 3, 4 and 6 ("less when hot").

**The typical miss** compares a forecast with the true curve at 41 temperatures, without chance. "Harmed" means a larger typical miss than the average kiosk has for the same kiosk. Shares are over kiosks; an interval is a 95% t interval over the 20 worlds.

**The alarm** uses six noted days: the cold ones between 0 and 9 degrees, the others between 15 and 30. Its limit is the 95th percentile of the surprise of 1,000 other park kiosks of the same world.

**The lab "Move the kiosk"** draws one kiosk of world 101: the one in the middle of the 400 when they are sorted by the miss of the learned habit at the hill. Its bars are the means of the test.

**The numbers in the hand calculation and the practice tasks** are made up. **Numbers from papers** are quoted from the papers named in the references.
